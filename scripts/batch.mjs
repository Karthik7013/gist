#!/usr/bin/env node
/**
 * Gist - Daily Batch Pipeline
 *
 * 1. Fetches pending topics from requested_topics
 * 2. Fetches Wikipedia articles
 * 3. Summarizes with Gemini (source-grounded)
 * 4. Runs quality checks + AI verification
 * 5. Inserts draft summaries via service role
 *
 * Run: node scripts/batch.mjs
 * Env: GEMINI_API_KEY, CONTACT_EMAIL, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

const MAX_TOPICS_PER_RUN = 10;
const DELAY_MS = Number(process.env.DELAY_MS || 6000);

const required = [
  "GEMINI_API_KEY",
  "CONTACT_EMAIL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`❌ Missing required env: ${key}`);
    process.exit(1);
  }
}

const [
  { fetchWikipedia },
  { summarize, verify, getApiCalls },
  { runChecks, decideStatus },
  {
    getPendingTopics,
    markTopicProcessed,
    markTopicError,
    insertDraft,
    incrementUsage,
    getCategoryId,
    getSourceId,
  },
] = await Promise.all([
  import("./lib/wikipedia.mjs"),
  import("./lib/gemini.mjs"),
  import("./lib/checks.mjs"),
  import("./lib/supabase-batch.mjs"),
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function main() {
  console.log("🚀 Gist Batch Pipeline Starting");
  console.log(`Model: ${process.env.GEMINI_MODEL || "gemini-2.5-flash"}`);
  console.log(`Max topics: ${MAX_TOPICS_PER_RUN}`);
  console.log(`Delay: ${DELAY_MS}ms\n`);

  // Pre-fetch category and source IDs
  const categoryMap = {};
  for (const slug of ["science", "health", "life", "history", "nature", "space", "technology"]) {
    categoryMap[slug] = await getCategoryId(slug);
  }
  const sourceId = await getSourceId("Wikipedia");

  const topics = await getPendingTopics(MAX_TOPICS_PER_RUN);
  console.log(`📋 Found ${topics.length} pending topics`);

  if (topics.length === 0) {
    console.log("✅ No topics to process");
    return;
  }

  let processed = 0;
  let passed = 0;
  let rejected = 0;
  let needsReview = 0;
  let errors = 0;

  for (const [index, topic] of topics.entries()) {
    console.log(`\n📝 Processing: "${topic.term}" (requested ${topic.request_count}x)`);
    const apiCallsBeforeTopic = getApiCalls();

    try {
      // 1. Fetch Wikipedia article
      const article = await fetchWikipedia(topic.term);
      console.log(`  ✓ Fetched: ${article.title} (${article.text.split(" ").length} words)`);
      await sleep(DELAY_MS);

      // 2. Summarize with Gemini
      const summary = await summarize(article);
      console.log(`  ✓ Summarized: ${summary.title}`);
      await sleep(DELAY_MS);

      // 3. Verify with AI
      const verdict = await verify(article, summary);
      console.log(`  ✓ Verified: ${verdict.supported ? "Supported" : "UNSUPPORTED"}`);
      if (verdict.unsupported_claims?.length) {
        console.log(`    Unsupported: ${verdict.unsupported_claims.join("; ")}`);
      }
      await sleep(DELAY_MS);

      // 4. Run deterministic checks
      const checks = runChecks(article, summary);
      console.log(`  ✓ Checks: ${checks.wordCount} words, ${checks.missingNumbers.length} missing numbers, ${checks.missingNames.length} missing names`);

      // 5. Decide status
      const status = decideStatus(checks, verdict);
      console.log(`  📊 Status: ${status}`);

      // 6. Determine category from topic (simple heuristic)
      const categorySlug = guessCategory(topic.term, article.text);
      const categoryId = categoryMap[categorySlug] || null;

      // 7. Insert draft
      const draft = await insertDraft({
        slug: slugify(summary.title),
        title: summary.title,
        hook: summary.hook,
        paragraphs: summary.paragraphs,
        key_points: summary.key_points,
        category_id: categoryId,
        source_id: sourceId,
        source_title: article.title,
        source_url: article.url,
        license: article.license,
        author: null,
        image_url: article.image_url,
        image_credit: article.image_credit,
        status: status === "REJECTED" ? "rejected" : "draft",
      });

      console.log(`  ✅ Inserted draft #${draft.id} (${status})`);

      // 8. Mark topic processed
      await markTopicProcessed(topic.term);

      if (status === "PASS") passed++;
      else if (status === "REJECTED") rejected++;
      else needsReview++;
      processed++;

    } catch (err) {
      console.error(`  ❌ Error: ${err.message}`);
      await markTopicError(topic.term, err.message);
      errors++;
    }

    // Log actual API calls for this topic, including calls from failed attempts
    const apiCallsForTopic = getApiCalls() - apiCallsBeforeTopic;
    if (apiCallsForTopic > 0) {
      await incrementUsage("gemini", "batch", apiCallsForTopic);
    }

    // Rate limit between topics
    if (index < topics.length - 1) {
      await sleep(DELAY_MS);
    }
  }

  console.log("\n📈 Batch Complete");
  console.log(`   Processed: ${processed}`);
  console.log(`   Passed:    ${passed}`);
  console.log(`   Needs review: ${needsReview}`);
  console.log(`   Rejected:  ${rejected}`);
  console.log(`   Errors:    ${errors}`);
  console.log(`   API calls: ${getApiCalls()}`);
}

function guessCategory(term, text) {
  const lower = (term + " " + text.slice(0, 500)).toLowerCase();
  const categories = {
    science: ["physics", "chemistry", "biology", "molecule", "atom", "cell", "gene", "dna", "evolution", "theory", "experiment", "scientific"],
    health: ["disease", "virus", "bacteria", "immune", "medicine", "treatment", "symptom", "diagnosis", "health", "medical", "patient", "drug", "therapy", "vaccine"],
    life: ["psychology", "behavior", "culture", "society", "human", "brain", "mind", "sleep", "memory", "learning", "emotion", "relationship"],
    history: ["war", "century", "ancient", "empire", "king", "queen", "battle", "revolution", "civilization", "historical", "archaeology", "artifact"],
    nature: ["animal", "plant", "species", "ecosystem", "forest", "ocean", "climate", "environment", "wildlife", "conservation", "habitat", "nature"],
    space: ["planet", "star", "galaxy", "universe", "space", "astronomy", "nasa", "rocket", "satellite", "orbit", "solar", "cosmic", "telescope"],
    technology: ["computer", "software", "algorithm", "internet", "digital", "technology", "ai", "machine learning", "robot", "programming", "data", "network"],
  };

  for (const [slug, keywords] of Object.entries(categories)) {
    if (keywords.some((k) => lower.includes(k))) return slug;
  }
  return "science"; // default
}

main().catch((err) => {
  console.error("💥 Fatal error:", err);
  process.exit(1);
});