#!/usr/bin/env node
/**
 * Gist - content quality test
 *
 * Run with GEMINI_API_KEY and CONTACT_EMAIL set. Pass topics as arguments, or
 * use the defaults, then read the generated results.md.
 */

import { writeFile } from "node:fs/promises";

if (!process.env.GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY. Get a free key in Google AI Studio and export it.");
  process.exit(1);
}

const [{ fetchWikipedia }, { summarize, verify, getApiCalls }, { runChecks, decideStatus }] =
  await Promise.all([
    import("./lib/wikipedia.mjs"),
    import("./lib/gemini.mjs"),
    import("./lib/checks.mjs"),
  ]);

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const DELAY_MS = Number(process.env.DELAY_MS || 6000);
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
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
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
      const status = decideStatus(checks, verdict).replace("_", " ");
      console.log(`  ${status} | ${checks.wordCount} words`);
      results.push({
        topic,
        status,
        article: { title: article.title, url: article.url, license: article.license },
        summary,
        checks,
        verdict,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.log(`  ERROR: ${message}`);
      results.push({ topic, status: "ERROR", error: message });
    }
  }

  await writeReport(results);
}

async function writeReport(results) {
  const count = (status) => results.filter((result) => result.status === status).length;

  let markdown = `# Gist content test\n\n`;
  markdown += `Model: ${MODEL}  \nTopics: ${results.length}  \nAPI calls used: ${getApiCalls()}\n\n`;
  markdown += `| Result | Count |\n|---|---|\n`;
  for (const status of ["PASS", "NEEDS REVIEW", "REJECTED", "ERROR"]) {
    markdown += `| ${status} | ${count(status)} |\n`;
  }
  markdown += `\nRead each summary below. The question to answer: **would you trust this and enjoy reading it?**\n\n---\n\n`;

  for (const result of results) {
    markdown += `## ${result.topic}: ${result.status}\n\n`;
    if (result.status === "ERROR") {
      markdown += `Error: ${result.error}\n\n---\n\n`;
      continue;
    }

    const { summary, checks, verdict, article } = result;
    markdown += `**${summary.title}**\n\n_${summary.hook}_\n\n`;
    markdown += `${summary.paragraphs.join("\n\n")}\n\n`;
    markdown += `**Key points**\n${summary.key_points.map((point) => `- ${point}`).join("\n")}\n\n`;
    markdown += `> Source: [${article.title}](${article.url}) (${article.license}). Summarized with AI. Changes were made.\n\n`;
    markdown += `**Checks**\n`;
    markdown += `- Length: ${checks.wordCount} words (${checks.lengthOk ? "ok" : "OUT OF RANGE"})\n`;
    markdown += `- Numbers not found in source: ${checks.missingNumbers.join(", ") || "none"}\n`;
    markdown += `- Capitalized words not found in source (may be false alarms): ${checks.missingNames.join(", ") || "none"}\n`;
    markdown += `- Verifier says supported: ${verdict.supported}\n`;
    if (verdict.unsupported_claims?.length) {
      markdown += `- Unsupported claims: ${verdict.unsupported_claims.join(" | ")}\n`;
    }
    markdown += `\n---\n\n`;
  }

  await writeFile("results.md", markdown);
  await writeFile("results.json", JSON.stringify(results, null, 2));
  console.log(
    `\nDone. PASS ${count("PASS")}, NEEDS REVIEW ${count("NEEDS REVIEW")}, REJECTED ${count("REJECTED")}, ERROR ${count("ERROR")}`
  );
  console.log(`API calls used: ${getApiCalls()}`);
  console.log("Open results.md to read the summaries.");
}

main();
