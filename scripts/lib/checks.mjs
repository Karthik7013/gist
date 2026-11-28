const MIN_SUMMARY_WORDS = 150;
const MAX_SUMMARY_WORDS = 450;

const NAME_STOPWORDS = new Set([
  "The", "This", "These", "Those", "They", "Their", "It", "Its", "For", "With", "When",
  "While", "Because", "However", "Also", "One", "Many", "Some", "Most", "Over", "Since",
  "From", "About", "Today", "Key", "What", "Why", "How", "Scientists", "People",
]);

function words(t) {
  return t.trim().split(/\s+/).filter(Boolean);
}

export function runChecks(article, summary) {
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

export function decideStatus(checks, verdict) {
  const hardFail =
    !checks.lengthOk ||
    checks.missingNumbers.length > 0 ||
    !checks.sourceOk ||
    verdict.supported !== true;

  if (hardFail) return "REJECTED";
  if (checks.missingNames.length > 3) return "NEEDS_REVIEW";
  return "PASS";
}