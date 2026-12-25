#!/usr/bin/env node
/**
 * LocalMedia247 newsroom updater.
 * Pulls publisher RSS feeds, keeps reports published in the previous 24 hours,
 * removes duplicate URLs/headlines, and writes the single live-edition data file.
 * The existing museum archive is deliberately not modified.
 */
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUTPUT = path.join(ROOT, "museum/data/lm247-news.js");
const WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_STORIES = 10;
const MIN_STORIES = 8;
const FEEDS = [
  { name: "Punch", url: "https://punchng.com/feed/" },
  { name: "Vanguard", url: "https://www.vanguardngr.com/feed/" },
  { name: "Channels Television", url: "https://www.channelstv.com/feed/" },
  { name: "BBC News", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
  { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" }
];

const CATEGORY_IMAGES = {
  politics: "https://voicesofhumanity.world/museum/images/news/lm247-courts-justice.svg",
  economy: "https://voicesofhumanity.world/museum/images/news/lm247-economy-illustration.svg",
  business: "https://voicesofhumanity.world/museum/images/news/lm247-economy-illustration.svg",
  security: "https://voicesofhumanity.world/museum/images/news/lm247-national-security.svg",
  crime: "https://voicesofhumanity.world/museum/images/news/lm247-national-security.svg",
  health: "https://voicesofhumanity.world/museum/images/news/lm247-energy.svg",
  education: "https://voicesofhumanity.world/museum/images/news/lm247-daily-briefing.jpg",
  culture: "https://voicesofhumanity.world/museum/images/news/lm247-daily-briefing.jpg",
  sports: "https://voicesofhumanity.world/museum/images/news/lm247-daily-briefing.jpg",
  default: "https://voicesofhumanity.world/museum/images/news/lm247-daily-briefing.jpg"
};

function decodeXml(value = "") {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
function tag(block, name) {
  const re = new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + name + ">", "i");
  return decodeXml((block.match(re) || [,""])[1]);
}
function imageFrom(block) {
  const matches = [
    block.match(/<media:content[^>]*(?:url|href)=["']([^"']+)["'][^>]*>/i),
    block.match(/<media:thumbnail[^>]*(?:url|href)=["']([^"']+)["'][^>]*>/i),
    block.match(/<enclosure[^>]*url=["']([^"']+)["'][^>]*>/i),
    block.match(/<img[^>]*src=["']([^"']+)["']/i)
  ];
  const url = (matches.find(Boolean) || [,""])[1];
  return /^https?:\/\//i.test(url) ? url : "";
}
function categoryFor(text) {
  const s = text.toLowerCase();
  if (/election|president|govern|minister|senate|parliament|politic|party/.test(s)) return ["POLITICS & GOVERNANCE", "politics"];
  if (/econom|business|market|bank|naira|trade|company|industry|oil|energy|inflation/.test(s)) return ["BUSINESS & ECONOMY", "economy"];
  if (/security|army|police|terror|attack|military|kidnap|court|crime/.test(s)) return ["SECURITY & JUSTICE", "security"];
  if (/health|hospital|disease|doctor|medical/.test(s)) return ["HEALTH", "health"];
  if (/school|university|education|student|teacher/.test(s)) return ["EDUCATION", "education"];
  if (/sport|football|soccer|league|match|athlete/.test(s)) return ["SPORTS", "sports"];
  if (/music|film|culture|artist|entertainment|heritage/.test(s)) return ["CULTURE & ENTERTAINMENT", "culture"];
  return ["GENERAL NEWS", "default"];
}
function slug(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 76);
}
function safeUrl(value) {
  try {
    const u = new URL(value);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "";
  } catch { return ""; }
}
async function fetchFeed(feed) {
  const response = await fetch(feed.url, {
    headers: { "User-Agent": "LocalMedia247-Newsroom/1.0 (+https://voicesofhumanity.world)" },
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(feed.name + " RSS returned HTTP " + response.status);
  const xml = await response.text();
  const blocks = xml.match(/<(item|entry)(?:\s[^>]*)?>[\s\S]*?<\/\1>/gi) || [];
  return blocks.map(block => {
    const title = tag(block, "title");
    const description = tag(block, "description") || tag(block, "summary") || tag(block, "content:encoded");
    let link = tag(block, "link");
    if (!link) {
      const href = block.match(/<link[^>]+href=["']([^"']+)["']/i);
      link = href ? href[1] : "";
    }
    const published = tag(block, "pubDate") || tag(block, "published") || tag(block, "updated") || tag(block, "dc:date");
    const timestamp = Date.parse(published);
    const url = safeUrl(link);
    if (!title || !url || !Number.isFinite(timestamp)) return null;
    const [section, imageKey] = categoryFor(title + " " + description);
    const publisherImage = imageFrom(block);
    return {
      timestamp, title, description: description.slice(0, 420), url,
      category: section, imageKey, publisherImage, source: feed.name
    };
  }).filter(Boolean);
}

const now = new Date();
const cutoff = now.getTime() - WINDOW_MS;
const settled = await Promise.allSettled(FEEDS.map(fetchFeed));
const candidates = [];
const feedFailures = [];
settled.forEach((result, index) => {
  if (result.status === "fulfilled") candidates.push(...result.value);
  else feedFailures.push(FEEDS[index].name + ": " + result.reason.message);
});

const seenUrls = new Set();
const seenTitles = new Set();
const selected = candidates
  .filter(item => item.timestamp >= cutoff && item.timestamp <= now.getTime() + 5 * 60 * 1000)
  .sort((a, b) => b.timestamp - a.timestamp)
  .filter(item => {
    const normalizedUrl = item.url.split("#")[0].replace(/\/$/, "").toLowerCase();
    const normalizedTitle = item.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seenUrls.has(normalizedUrl) || seenTitles.has(normalizedTitle)) return false;
    seenUrls.add(normalizedUrl);
    seenTitles.add(normalizedTitle);
    return true;
  })
  .slice(0, MAX_STORIES);

if (selected.length < MIN_STORIES) {
  console.error("Only " + selected.length + " qualifying reports found; at least " + MIN_STORIES + " are required. Existing live edition has been preserved.");
  if (feedFailures.length) console.error(feedFailures.join("\n"));
  process.exit(1);
}

const editionDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit"
}).format(now);
const dateLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos", weekday: "long", day: "2-digit", month: "long", year: "numeric"
}).format(now).toUpperCase();
const stories = selected.map((item, index) => {
  const publishedLabel = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos", day: "2-digit", month: "short", year: "numeric"
  }).format(new Date(item.timestamp));
  const location = /Nigeria|Lagos|Abuja|Kano|Benue|Cross River|Osun|Enugu|Kaduna|Borno|Rivers|Delta/i.test(item.title + " " + item.description)
    ? "Nigeria" : "World";
  const imageUrl = item.publisherImage || CATEGORY_IMAGES[item.imageKey] || CATEGORY_IMAGES.default;
  return {
    id: "lm247-" + slug(item.title) + "-" + editionDate.replace(/-/g, ""),
    category: (location === "Nigeria" ? "NIGERIA · " : "WORLD · ") + item.category,
    location,
    headline: item.title,
    summary: item.description || "Read the publisher's report for further details.",
    source: item.source + " · " + publishedLabel,
    url: item.url,
    visual: "📰",
    featured: index < 3,
    imageUrl,
    imageAlt: item.publisherImage ? "Image supplied by " + item.source : "LocalMedia247 editorial illustration",
    imageCredit: item.publisherImage ? item.source + " RSS image; publisher terms should be checked before reuse" : "LocalMedia247 editorial illustration"
  };
});
const data = {
  date: editionDate,
  updatedLabel: dateLabel + " · " + stories.length + " STORIES · AUTOMATED RSS EDITION",
  updateMode: "AUTOMATIC",
  editionStatus: "FULL",
  storyCount: stories.length,
  cadenceLabel: "MORNING · AFTERNOON · EVENING",
  stories
};
const output = "/*\n  LocalMedia247 — Living News Wall\n" +
  "  Automatically assembled: " + dateLabel + "\n" +
  "  Publisher-supplied RSS headlines and descriptions; not an independent fact-check.\n" +
  "  Rolling previous-24-hour filter and duplicate-link/headline removal applied.\n" +
  "  Updated by the scheduled LocalMedia247 newsroom workflow.\n*/\n" +
  "window.LocalMedia247News = " + JSON.stringify(data, null, 2) + ";\n";
await fs.mkdir(path.dirname(OUTPUT), { recursive: true });
await fs.writeFile(OUTPUT, output, "utf8");
console.log("Published " + stories.length + " stories for " + editionDate + ".");
if (feedFailures.length) console.warn("Feed warnings:\n" + feedFailures.join("\n"));
