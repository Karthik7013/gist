const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const DELAY_MS = Number(process.env.DELAY_MS || 6000);

if (!API_KEY) {
  throw new Error("Missing GEMINI_API_KEY");
}

let apiCalls = 0;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseJson(text) {
  return JSON.parse(text.replace(/```json|```/g, "").trim());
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

export async function gemini(system, user, retries = 3) {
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
      console.log(`  Rate limited or server error (${res.status}), waiting ${wait / 1000}s...`);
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

export async function summarize(article) {
  return gemini(SUMMARY_SYSTEM, `Topic: ${article.title}\n\nSOURCE TEXT:\n${article.text}`);
}

export async function verify(article, summary) {
  const summaryText = [summary.hook, ...summary.paragraphs, ...summary.key_points].join("\n");
  return gemini(VERIFIER_SYSTEM, `SOURCE:\n${article.text}\n\nSUMMARY:\n${summaryText}`);
}

export function getApiCalls() {
  return apiCalls;
}