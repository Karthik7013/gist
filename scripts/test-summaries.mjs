#!/usr/bin/env node
/**
 * Gist - content quality test
 *
 * 1. Fetches Wikipedia articles (plain text)
 * 2. Summarizes each with Gemini, using ONLY the source text
 * 3. Runs automatic checks (length, numbers, names, AI verifier pass)
 * 4. Writes results.md (to read) and results.json
 *
 * Needs Node 18+ (built-in fetch, no dependencies).
 *
 * Run:
 *   export GEMINI_API_KEY="your-key"
 *   export CONTACT_EMAIL="you@example.com"
 *   node scripts/test-summaries.mjs                      # 10 default topics
 *   node scripts/test-summaries.mjs "Black hole" "Penicillin"
 *
 * Optional env: GEMINI_MODEL, DELAY_MS (pause between calls, default 6000)
 */

import { writeFile } from "node:fs/promises";

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const CONTACT = process.env.CONTACT_EMAIL || "your-email@example.com";
const DELAY_MS = Number(process.env.DELAY_MS || 6000);
const MAX_SOURCE_WORDS = 3000;
const MIN_SUMMARY_WORDS = 150;
const MAX_SUMMARY_WORDS = 450;

const DEFAULT_TOPICS = [
  "Black hole",
  "Photosynthesis",
  "Penicillin",
  "Octopus",
  "Great Barrier Reef",
  "Sleep",
  "Printing press",
  "Volcano",
  "Honey",
  "Immune system",
];

const TOPICS = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_TOPICS;

let apiCalls = 0;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const words = (t) => t.trim().split(/\s+/).filter(Boolean);

function parseJson(text) {
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}

function trimSource(text) {
  const body = text.split(
    /\n==+ *(?:See also|References|External links|Notes|Further reading|Citations|Bibliography) *==+/i
  )[0];
  return words(body).slice(0, MAX_SOURCE_WORDS).join(" ");
}

async function fetchWikipedia(title) {
  const url =
    "https://en.wikipedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      format: "json",
      prop: "extracts|info",
      explaintext: "1",
      redirects: "1",
      inprop: "url",
      titles: title,
    });

  const res = await fetch(url, {
    headers: { "User-Agent": `GistContentTest/0.1 (${CONTACT})` },
  });
  if (!res.ok) throw new Error(`Wikipedia HTTP ${res.status}`);

  const data = await res.json();
  const page = Object.values(data.query.pages)[0];
  if (page.missing !== undefined || !page.extract) throw new Error("Article not found");
  return {
    title: page.title,
    url: page.fullurl,
    license: "CC BY-SA 4.0",
    text: trimSource(page.extract),
  };
}

async function gemini(system, user, retries = 3) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

  for (let attempt = 0; attempt <= retries; attempt++) {
    apiCalls++;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
      }),
    });

    if (res.status === 429 || res.status >= 500) {
      const wait = DELAY_MS * (attempt + 1) * 2;
      console.log(`  rate limited or server error (${res.status}), waiting ${wait / 1000}s...`);
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${await res.text()}`);

    const data = await res.json();
    const text = (data?.candidates?.[0]?.content?.parts ?? []).map((p) => p.text || "").join("");
    return parseJson(text);
  }
  throw new Error("Gemini retries exhausted (rate limit)");
}

const SUMMARY_SYSTEM = `You write short, accurate summaries for a learning app.
Rules:
- Use ONLY the SOURCE TEXT. Never add facts from your own knowledge.
- If something is not in the source text, leave it out.
- Do not invent numbers, dates, or names.
- Plain, friendly language. Short sentences. No jargon without explanation.
Return JSON only, in this shape:
{"title": string, "hook": string (one sentence), "paragraphs": string[] (3 to 4 paragraphs), "key_points": string[] (3 to 5 items)}
Total length of the paragraphs: about 200 to 350 words.`;

const VERIFIER_SYSTEM = `You are a strict fact-checker.
Compare the SUMMARY with the SOURCE. Return JSON only:
{"supported": boolean, "unsupported_claims": string[]}
"supported" is true only if EVERY claim in the summary is supported by the source text.`;

async function summarize(article) {
  return gemini(SUMMARY_SYSTEM, `Topic: ${article.title}\n\nSOURCE TEXT:\n${article.text}`);
}

async function verify(article, summary) {
  const summaryText = [summary.hook, ...summary.paragraphs, ...summary.key_points].join("\n");
  return gemini(VERIFIER_SYSTEM, `SOURCE:\n${article.text}\n\nSUMMARY:\n${summaryText}`);
}

const NAME_STOPWORDS = new Set([
  "The", "This", "These", "Those", "They", "Their", "It", "Its", "For", "With", "When",
  "While", "Because", "However", "Also", "One", "Many", "Some", "Most", "Over", "Since",
  "From", "About", "Today", "Key", "What", "Why", "How", "Scientists", "People",
]);

function runChecks(article, summary) {
  const body = summary.paragraphs.join(" ");
  const all = [summary.hook, body, ...summary.key_points].join(" ");
  const sourceNorm = article.text.replace(/(\d),(?=\d)/g, "$1");
  const sourceLower = article.text.toLowerCase();

  const wc = words(body).length;
  const lengthOk = wc >= MIN_SUMMARY_WORDS && wc <= MAX_SUMMARY_WORDS;

  const numbers = [
    ...new Set((all.match(/\d[\d,]*\.?\d*/g) || []).map((n) => n.replace(/,/g, "").replace(/\.$/, ""))),
  ];
  const missingNumbers = numbers.filter((n) => {
    const re = new RegExp(`(?<![\\d.])${n.replace(/\./g, "\\.")}(?!\\d)`);
    return !re.test(sourceNorm);
  });

  const caps = [...new Set(all.match(/\b[A-Z][a-z]{2,}\b/g) || [])].filter((w) => !NAME_STOPWORDS.has(w));
  const missingNames = caps.filter((w) => !sourceLower.includes(w.toLowerCase()));

  const sourceOk = Boolean(article.url && article.license);

  return { wordCount: wc, lengthOk, missingNumbers, missingNames, sourceOk };
}

function decideStatus(checks, verdict) {
  const hardFail =
    !checks.lengthOk || checks.missingNumbers.length > 0 || !checks.sourceOk || verdict.supported !== true;
  if (hardFail) return "REJECTED";
  if (checks.missingNames.length > 3) return "NEEDS REVIEW";
  return "PASS";
}

async function main() {
  if (!API_KEY) {
    console.error("Missing GEMINI_API_KEY. Get a free key in Google AI Studio and export it.");
    process.exit(1);
  }

  console.log(`Model: ${MODEL} | Topics: ${TOPICS.length} | Delay: ${DELAY_MS}ms\n`);
  const results = [];

  for (const topic of TOPICS) {
    console.log(`> ${topic}`);
    try {
      const article = await fetchWikipedia(topic);
      await sleep(DELAY_MS);

      const summary = await summarize(article);
      await sleep(DELAY_MS);

      const verdict = await verify(article, summary);
      await sleep(DELAY_MS);

      const checks = runChecks(article, summary);
      const status = decideStatus(checks, verdict);
      console.log(`  ${status} | ${checks.wordCount} words`);

      results.push({ topic, status, article: { ...article, text: undefined }, summary, checks, verdict });
    } catch (err) {
      console.log(`  ERROR: ${err.message}`);
      results.push({ topic, status: "ERROR", error: err.message });
    }
  }

  await writeReport(results);
}

async function writeReport(results) {
  const count = (s) => results.filter((r) => r.status === s).length;

  let md = `# Gist content test\n\n`;
  md += `Model: ${MODEL}  \nTopics: ${results.length}  \nAPI calls used: ${apiCalls}\n\n`;
  md += `| Result | Count |\n|---|---|\n`;
  for (const s of ["PASS", "NEEDS REVIEW", "REJECTED", "ERROR"]) md += `| ${s} | ${count(s)} |\n`;
  md += `\nRead each summary below. The question to answer: **would you trust this and enjoy reading it?**\n\n---\n\n`;

  for (const r of results) {
    md += `## ${r.topic}: ${r.status}\n\n`;
    if (r.status === "ERROR") {
      md += `Error: ${r.error}\n\n---\n\n`;
      continue;
    }
    const { summary, checks, verdict, article } = r;
    md += `**${summary.title}**\n\n_${summary.hook}_\n\n`;
    md += summary.paragraphs.join("\n\n") + "\n\n";
    md += `**Key points**\n` + summary.key_points.map((k) => `- ${k}`).join("\n") + "\n\n";
    md += `> Source: [${article.title}](${article.url}) (${article.license}). Summarized with AI. Changes were made.\n\n`;
    md += `**Checks**\n`;
    md += `- Length: ${checks.wordCount} words (${checks.lengthOk ? "ok" : "OUT OF RANGE"})\n`;
    md += `- Numbers not found in source: ${checks.missingNumbers.join(", ") || "none"}\n`;
    md += `- Capitalized words not found in source (may be false alarms): ${checks.missingNames.join(", ") || "none"}\n`;
    md += `- Verifier says supported: ${verdict.supported}\n`;
    if (verdict.unsupported_claims?.length) {
      md += `- Unsupported claims: ${verdict.unsupported_claims.join(" | ")}\n`;
    }
    md += `\n---\n\n`;
  }

  await writeFile("results.md", md);
  await writeFile("results.json", JSON.stringify(results, null, 2));

  console.log(
    `\nDone. PASS ${count("PASS")}, NEEDS REVIEW ${count("NEEDS REVIEW")}, REJECTED ${count("REJECTED")}, ERROR ${count("ERROR")}`
  );
  console.log(`API calls used: ${apiCalls}`);
  console.log("Open results.md to read the summaries.");
}

main();
