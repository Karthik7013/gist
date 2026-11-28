const CONTACT = process.env.CONTACT_EMAIL || "your-email@example.com";
const MAX_SOURCE_WORDS = 3000;

function trimSource(text) {
  const body = text.split(
    /\n==+ *(?:See also|References|External links|Notes|Further reading|Citations|Bibliography) *==+/i
  )[0];
  return text.trim().split(/\s+/).filter(Boolean).slice(0, MAX_SOURCE_WORDS).join(" ");
}

export async function fetchWikipedia(title) {
  const url =
    "https://en.wikipedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      format: "json",
      prop: "extracts|info|pageimages",
      explaintext: "1",
      redirects: "1",
      inprop: "url",
      piprop: "original",
      titles: title,
    });

  const res = await fetch(url, {
    headers: { "User-Agent": `GistBatch/0.1 (${CONTACT})` },
  });

  if (!res.ok) throw new Error(`Wikipedia HTTP ${res.status}`);

  const data = await res.json();
  const page = Object.values(data.query.pages)[0];

  if (page.missing !== undefined || !page.extract) {
    throw new Error(`Article not found: ${title}`);
  }

  // Get image if available
  let image_url = null;
  let image_credit = null;
  if (page.original?.source) {
    image_url = page.original.source;
    // Wikimedia Commons images need attribution
    image_credit = `Wikimedia Commons`;
  }

  return {
    title: page.title,
    url: page.fullurl,
    license: "CC BY-SA 4.0",
    text: trimSource(page.extract),
    image_url,
    image_credit,
  };
}