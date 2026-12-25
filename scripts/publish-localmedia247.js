#!/usr/bin/env node
/**
 * LocalMedia247 RSS publisher.
 * Stale editions are never retained when fresh feed volume is low.
 * Publisher-supplied headlines/descriptions only; no invented reporting.
 * Only the previous 24 hours qualify. If fewer than eight distinct items are
 * available, the existing edition is preserved and the workflow fails.
 */
const fs = require("fs");
const path = require("path");
const OUTPUT = path.join(process.cwd(), "museum", "data", "lm247-news.js");
const WINDOW_MS = 24 * 60 * 60 * 1000;
const MIN_STORIES = 8;
const MAX_STORIES = 10;
const FEEDS = [
  { name: "Vanguard", url: "https://www.vanguardngr.com/feed/", region: "Nigeria" },
  { name: "PUNCH", url: "https://punchng.com/feed/", region: "Nigeria" },
  { name: "The Nation", url: "https://thenationonlineng.net/feed/", region: "Nigeria" },
  { name: "Channels Television", url: "https://www.channelstv.com/feed/", region: "Nigeria" },
  { name: "BBC News", url: "https://feeds.bbci.co.uk/news/world/rss.xml", region: "World" },
  { name: "CNN", url: "https://rss.cnn.com/rss/edition.rss", region: "World" },
  { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml", region: "World" },
  { name: "Reuters", url: "https://www.reutersagency.com/feed/?best-topics=world&post_type=best", region: "World" }
];

function lagosParts(date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const p = Object.fromEntries(parts.filter(x => x.type !== "literal").map(x => [x.type, x.value]));
  return { iso: p.year + "-" + p.month + "-" + p.day, label: new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Lagos", weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(date).toUpperCase() };
}
function decodeEntities(s) {
  return String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}
function tag(block, name) {
  const re = new RegExp("<(?:[\\w.-]+:)?" + name + "\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + name + "\\s*>", "i");
  const m = block.match(re); return m ? decodeEntities(m[1]).trim() : "";
}
function attribute(block, tagName, attr) {
  const re = new RegExp("<(?:[\\w.-]+:)?" + tagName + "\\b[^>]*\\b" + attr + "=[\\x22\\x27]([^\\x22\\x27]+)[\\x22\\x27][^>]*>", "i");
  const m = block.match(re); return m ? decodeEntities(m[1]).trim() : "";
}
function cleanText(html) {
  return decodeEntities(html).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 900);
}
function categoryFor(title, description, region) {
  const t = title.toLowerCase();
  const s = (title + " " + description).toLowerCase();
  // The international RSS feed must never be labelled as Nigerian news
  // merely because its headline contains a topic such as football or politics.
  if (region === "World" || /\b(uk|united kingdom|britain|british|london)\b/i.test(t)) return "WORLD · INTERNATIONAL NEWS";
  if (/avengers|marvel|hollywood|north american box office|box office record|disney|warner bros/i.test(t) && !/nigeria|nigerian|nollywood/i.test(t)) return "CULTURE & ENTERTAINMENT · INTERNATIONAL";
  const internationalSports = /manchester united|man utd|arsenal|chelsea|liverpool|manchester city|real madrid|barcelona|premier league|la liga|serie a|bundesliga|champions league|nba|wnba|miami heat|messi|tevez|argentina|nfl|formula one|formula 1/i;
  const nigeriaSports = /super eagles|nigeria|nigerian|npfl|nff|d'tigress|d'tigers|flying eagles|falconets/i;
  if (internationalSports.test(t) && !nigeriaSports.test(t)) return "SPORTS · INTERNATIONAL";
  const titleRules = [
    ["NIGERIA · SPORTS", /football|soccer|caf |fifa|premier league|champions league|player of the year|match|tournament|athlete|sport/],
    ["NIGERIA · POLITICS & GOVERNANCE", /president|governor|minister|senate|house of representatives|election|government|politic|assembly|apc |pdp |labour party/],
    ["NIGERIA · ECONOMY & BUSINESS", /econom|business|market|naira|bank|tax|trade|inflation|budget|oil price|investment/],
    ["NIGERIA · EDUCATION & SKILLS", /school|university|education|student|teacher|exam|admission|utme|jamb|training|skills|vocational/],
    ["NIGERIA · HEALTH", /health|hospital|disease|doctor|vaccine|medical|outbreak/],
    ["NIGERIA · CULTURE & ENTERTAINMENT", /bobrisky|actor|actress|singer|musician|celebrity|nollywood|film|movie|music|album|concert/],
    ["NIGERIA · SECURITY", /security|attack|police|army|military|kidnap|terror|bandit|dss|ipob|suspect|abduct|arrest|detain/],
    ["NIGERIA · ENVIRONMENT & CLIMATE", /flood|climate|environment|rainfall|erosion|pollution/],
    ["NIGERIA · INFRASTRUCTURE & TRANSPORT", /road|rail|airport|aviation|transport|electricity|power supply/],
    ["NIGERIA · SOCIETY & PEOPLE", /community|worker|labour|women|children|youth|culture|humanitarian|mourns|tribute/]
  ];
  for (const [label, re] of titleRules) if (re.test(t)) return label;
  if (region === "World") return "WORLD · INTERNATIONAL NEWS";
  for (const [label, re] of titleRules) if (re.test(s)) return label;
  return "NIGERIA · GENERAL NEWS";
}
function locationFor(title, description, region) {
  const s = (title + " " + description);
  const states = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];
  for (const state of states) {
    const re = new RegExp("\\b" + state + "\\s+State\\b", "i");
    if (re.test(s)) return state + " State, Nigeria";
  }
  if (/avengers|marvel|hollywood|north american box office|box office record|disney|warner bros/i.test(title) && !/nigeria|nigerian|nollywood/i.test(title)) return "International";
  if (/manchester united|man utd|arsenal|chelsea|liverpool|manchester city|real madrid|barcelona|premier league|la liga|serie a|bundesliga|champions league|nba|wnba|miami heat|messi|tevez|argentina|nfl|formula one|formula 1/i.test(title) && !/super eagles|nigeria|nigerian|npfl|nff/i.test(title)) return "International";
  if (/\b(Oyo|Kano|Bauchi|Gombe)\b/i.test(s)) { const match = s.match(/\b(Oyo|Kano|Bauchi|Gombe)\b/i); return match[1][0].toUpperCase() + match[1].slice(1).toLowerCase() + " State, Nigeria"; }
  if (/\b(uk|london|united kingdom|uk parliament|britain|british)\b/i.test(s)) return "United Kingdom";
  if (/\b(united states|u\.s\.|washington dc|new york)\b/i.test(s)) return "United States";
  if (/\b(ghana|accra)\b/i.test(s)) return "Ghana";
  if (/\b(kenya|nairobi)\b/i.test(s)) return "Kenya";
  if (/\b(south africa|johannesburg|pretoria)\b/i.test(s)) return "South Africa";
  return region === "World" ? "International" : "Nigeria";
}
function slug(s) { return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 58); }
async function fetchFeed(feed) {
  const response = await fetch(feed.url, { headers: { "user-agent": "LocalMedia247-NewsBot/1.0 (+https://voicesofhumanity.world/museum/)", "accept": "application/rss+xml, application/xml, text/xml", "cache-control": "no-cache", "pragma": "no-cache" }, cache: "no-store", signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(feed.name + " RSS returned HTTP " + response.status);
  const xml = await response.text();
  let blocks = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(m => m[1]);
  if (!blocks.length) blocks = [...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)].map(m => m[1]);
  return blocks.map(block => {
    const title = cleanText(tag(block, "title"));
    const link = tag(block, "link") || attribute(block, "link", "href");
    const description = cleanText(tag(block, "description") || tag(block, "encoded") || tag(block, "summary") || tag(block, "content"));
    const date = new Date(tag(block, "pubDate") || tag(block, "published") || tag(block, "updated") || tag(block, "date"));
    let imageUrl = attribute(block, "thumbnail", "url") || attribute(block, "content", "url") || attribute(block, "enclosure", "url");
    if (/logo|avatar|icon|placeholder|sprite/i.test(imageUrl)) imageUrl = "";
    return { title, url: link, description, date, imageUrl, source: feed.name, region: feed.region };
  }).filter(x => x.title && /^https?:\/\//i.test(x.url) && !Number.isNaN(x.date.getTime()));
}
function fallbackImage(item) {
  const s = (item.title + " " + item.description).toLowerCase();
  const base = "https://voicesofhumanity.world/museum/images/news/";
  if (item.region === "World") return base + "lm247-world-brief.svg";
  if (/court|justice|law|judge/.test(s)) return base + "lm247-courts-justice.svg";
  if (/bobrisky|actor|actress|singer|musician|celebrity|nollywood|film|movie|music|album|concert|avengers|marvel|hollywood|box office/.test(s)) return base + "lm247-daily-briefing.jpg";
  if (/health|hospital|disease|doctor|vaccine|medical|outbreak/.test(s)) return base + "lm247-public-health.svg";
  if (/school|university|education|student|teacher|exam|admission|utme|jamb/.test(s)) return base + "lm247-education.svg";
  if (/electricity|power supply|energy|grid|solar|gas|pipeline|fuel/.test(s)) return base + "lm247-energy.svg";
  if (/road|rail|airport|aviation|transport|traffic|crash/.test(s)) return base + "lm247-road-safety.svg";
  if (/security|attack|police|army|military|kidnap|terror|bandit|troops/.test(s)) return base + "lm247-national-security.svg";
  if (/water|river|flood|climate|environment|erosion|pollution/.test(s)) return base + "lm247-niger-delta-waterways.svg";
  if (/econom|business|market|naira|bank|tax|trade|budget|investment/.test(s)) return base + "lm247-economy-illustration.svg";
  // Use a neutral briefing image instead of reusing a security graphic for unrelated stories.
  return base + "lm247-daily-briefing.jpg";
}
async function main() {
  const now = new Date(); const today = lagosParts(now);
  const settled = await Promise.allSettled(FEEDS.map(fetchFeed));
  const failed = settled.filter(x => x.status === "rejected").map(x => x.reason.message);
  const entries = settled.filter(x => x.status === "fulfilled").flatMap(x => x.value);
  const seen = new Set();
  const seenTitles = [];
  const stopWords = new Set(["after","about","amid","ahead","against","among","announces","announce","announced","been","before","could","during","from","gets","into","more","news","nigeria","nigerian","over","plans","says","said","state","than","that","their","there","these","this","those","through","under","urges","urged","were","while","with","will","would","2026","2027"]);
  const eligible = entries.sort((a, b) => b.date - a.date).filter(item => {
    const age = now.getTime() - item.date.getTime();
    if (age < 0 || age > WINDOW_MS) return false;
    const key = item.url.replace(/\/$/, "").toLowerCase();
    const titleKey = item.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const tokens = new Set(titleKey.split(/\s+/).filter(word => word.length > 3 && !stopWords.has(word)));
    const nearDuplicate = seenTitles.some(previous => {
      const overlap = [...tokens].filter(word => previous.has(word)).length;
      const similarity = overlap / Math.max(1, Math.min(tokens.size, previous.size));
      return overlap >= 4 && similarity >= 0.4;
    });
    if (seen.has(key) || seen.has(titleKey) || nearDuplicate) return false;
    seen.add(key); seen.add(titleKey); seenTitles.push(tokens); return true;
  }).slice(0, MAX_STORIES);
  const limitedEdition = eligible.length < MIN_STORIES;
  const stories = eligible.map((item, i) => {
    let summary = item.description || (item.title + ". Read the original report for details.");
    summary = summary.replace(/\s*(?:Read More|Read more):?\s*https?:\/\/\S+/gi, "")
      .replace(/\s*The post .+? appeared first on .+?\.?$/i, "")
      .replace(/\s+/g, " ").trim();
    if (/^this is a breaking news story\.?$/i.test(summary)) {
      summary = item.title + ". Read the original report for details.";
    }
    if (summary.length > 520) {
      const shortened = summary.slice(0, 520);
      const boundary = shortened.lastIndexOf(". ");
      summary = (boundary > 260 ? shortened.slice(0, boundary + 1) : shortened.trimEnd()) + "…";
    } else if (summary.length > 120 && !/[.!?…]$/.test(summary)) {
      const boundary = summary.lastIndexOf(" ");
      if (boundary > 80) summary = summary.slice(0, boundary).trimEnd() + "…";
    }
    const sourceDate = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "long", year: "numeric" }).format(item.date);
    return {
      id: "lm247-" + slug(item.title) + "-" + today.iso.replace(/-/g, ""),
      category: categoryFor(item.title, summary, item.region),
      location: locationFor(item.title, summary, item.region),
      headline: item.title, summary, source: item.source + " · " + sourceDate, url: item.url,
      visual: "📰", featured: i < 4,
      imageUrl: item.imageUrl || fallbackImage(item),
      imageAlt: item.imageUrl ? "Image supplied by " + item.source : "LocalMedia247 editorial illustration",
      imageCredit: item.imageUrl ? item.source + " RSS image; publisher terms should be checked before reuse" : "LocalMedia247 editorial illustration"
    };
  });
  if (!stories.length) {
    stories.push({ id: "lm247-no-verified-stories-" + today.iso.replace(/-/g, ""), category: "EDITORIAL UPDATE", location: "Nigeria", headline: "No new stories passed the freshness check", summary: "LocalMedia247 checked its configured news feeds, but no distinct, date-verified reports were available in the previous 24 hours. We are not carrying forward yesterday's headlines. Please check again at the next scheduled update.", source: "LocalMedia247 · Automated status notice", url: "", visual: "📰", featured: true, imageUrl: "https://voicesofhumanity.world/museum/images/news/lm247-daily-briefing.jpg", imageAlt: "LocalMedia247 editorial briefing illustration", imageCredit: "LocalMedia247 editorial illustration" });
  }
  const payload = {
    date: today.iso,
    updatedLabel: today.label + " · " + (eligible.length ? eligible.length + " STORIES" : "NO VERIFIED STORIES") + (limitedEdition ? " · LIMITED EDITION" : " · AUTOMATED RSS EDITION"),
    updateMode: eligible.length ? (limitedEdition ? "LIMITED" : "AUTOMATIC") : "STATUS_ONLY",
    editionStatus: eligible.length ? (limitedEdition ? "LIMITED" : "FULL") : "NO_VERIFIED_STORIES",
    storyCount: eligible.length,
    cadenceLabel: "MORNING · AFTERNOON · EVENING", stories
  };
  const output = "/*\n  LocalMedia247 — Living News Wall\n  Automatically assembled: " + today.label + "\n  Publisher-supplied RSS headlines and descriptions; not an independent fact-check.\n  Previous-24-hour filter and duplicate-link removal applied.\n*/\nwindow.LocalMedia247News = " + JSON.stringify(payload, null, 2) + ";\n";
  fs.writeFileSync(OUTPUT, output, "utf8");
  console.log("Published " + eligible.length + " verified LocalMedia247 stories for " + today.iso + (limitedEdition ? " (limited edition)." : "."));
  if (!eligible.length) console.log("Published a status notice instead of carrying forward stale headlines.");
  console.log("Successful feeds: " + settled.filter(x => x.status === "fulfilled").length + "/" + FEEDS.length + ".");
  if (failed.length) console.log("Feed warnings: " + failed.join(" | "));
}
main().catch(error => { console.error(error.stack || error); process.exit(1); });
