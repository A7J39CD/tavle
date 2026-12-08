// Henter RSS-feeds og skriver data/news.json. Kjøres av GitHub Action.
// Ingen avhengigheter – krever Node 18+ (innebygd fetch).
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const feeds = JSON.parse(await readFile(join(root, "scripts/feeds.json"), "utf8"));
const outFile = join(root, "data/news.json");
const MAX_ITEMS = 20;

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? decode(m[1]) : "";
}

function parse(xml) {
  // RSS <item> eller Atom <entry>
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocks.map((b) => {
    let link = tag(b, "link");
    if (!link) link = (b.match(/<link[^>]*href="([^"]+)"/i) || [])[1] || "";
    const rawDate = tag(b, "pubDate") || tag(b, "dc:date") || tag(b, "published") || tag(b, "updated");
    const d = rawDate ? new Date(rawDate) : null;
    return {
      title: tag(b, "title"),
      link: link.trim(),
      date: d && !isNaN(d) ? d.toISOString() : null,
    };
  }).filter((i) => i.title && /^https?:\/\//.test(i.link));
}

async function fetchFeed(feed) {
  const res = await fetch(feed.url, {
    headers: { "User-Agent": "Mozilla/5.0 (personal-dashboard RSS reader)", Accept: "application/rss+xml, application/xml, text/xml, */*" },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const items = parse(await res.text());
  if (!items.length) throw new Error("ingen saker funnet");
  items.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  return items.slice(0, MAX_ITEMS);
}

let previous = { sources: [] };
try { previous = JSON.parse(await readFile(outFile, "utf8")); } catch {}

const sources = await Promise.all(feeds.map(async (feed) => {
  try {
    const items = await fetchFeed(feed);
    console.log(`✓ ${feed.name}: ${items.length} saker`);
    return { id: feed.id, name: feed.name, items };
  } catch (err) {
    console.error(`✗ ${feed.name}: ${err.message}`);
    // Behold forrige versjon hvis henting feiler
    const old = previous.sources?.find((s) => s.id === feed.id);
    return { id: feed.id, name: feed.name, items: old?.items || [], error: err.message };
  }
}));

// Ikke skriv ny fil hvis innholdet er uendret (unngår unødvendige commits)
const strip = (s) => JSON.stringify(s.map(({ error, ...rest }) => rest));
if (previous.sources && strip(previous.sources) === strip(sources)) {
  console.log("Ingen endringer.");
} else {
  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, JSON.stringify({ updated: new Date().toISOString(), sources }, null, 2) + "\n");
  console.log(`Skrev ${outFile}`);
}
