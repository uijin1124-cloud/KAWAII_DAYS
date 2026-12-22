#!/usr/bin/env node
/**
 * KAWAII DAYS Instagram candidate collector.
 *
 * First tries ordinary public profile HTML (no login, cookies, private APIs,
 * browser automation, or access-control bypass). If Instagram serves a login
 * wall or does not expose post data, it records a warning and optionally uses
 * the official Meta Graph API when credentials are configured.
 *
 * Output is review-only: data/instagram_candidates.json.
 * Never writes data/events.json.
 */
import fs from "node:fs";

const SOURCES_PATH = "data/instagram_sources.json";
const OUTPUT_PATH = "data/instagram_candidates.json";
const API_VERSION = process.env.IG_GRAPH_VERSION || "v25.0";
const GROUPS = JSON.parse(fs.readFileSync(SOURCES_PATH, "utf8")).groups;
const LIMIT = 25;
const HEADERS = {
  "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "accept": "text/html,application/xhtml+xml,application/json"
};

function clean(value) {
  return decodeEntities(String(value || "")
    .replace(/\\u0026/g, "&").replace(/\\u003C/gi, "<").replace(/\\u003E/gi, ">")
    .replace(/\\n/g, " ").replace(/\\r/g, " ").replace(/\\t/g, " ")
    .replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\+/g, " ")).replace(/\s+/g, " ").trim();
}
function decodeEntities(s) {
  return s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, " ");
}
function classify(text) {
  const t = text.toLowerCase();
  if (/グッズ|goods|物販|オンラインストア|受注販売|販売グッズ/.test(t)) return "goods";
  if (/生誕|birthday|バースデー|誕生日/.test(t)) return "birthday";
  if (/チケット|ticket|先行受付|一般発売|抽選受付|ライブ|公演|ツアー|live|concert/.test(t)) return "live";
  if (/テレビ|tv|ラジオ|radio|放送|出演|番組|雑誌/.test(t)) return "broadcast";
  if (/新曲|リリース|配信開始|アルバム|シングル|music video|mv公開/.test(t)) return "release";
  if (/イベント|event|特典会|お渡し会|握手会|撮影会/.test(t)) return "event";
  return "news";
}
function extractDates(text) {
  const found = new Set();
  const patterns = [
    /(?:20\d{2})[年./-](?:0?[1-9]|1[0-2])[月./-](?:0?[1-9]|[12]\d|3[01])日?/g,
    /(?:0?[1-9]|1[0-2])月(?:0?[1-9]|[12]\d|3[01])日/g
  ];
  for (const re of patterns) for (const m of text.matchAll(re)) found.add(m[0]);
  return [...found];
}
function extractLinks(text) {
  const links = new Set();
  const re = /https?:\\?\/\\?\/[^\\s"'<>\\\\]+/g;
  for (const m of text.matchAll(re)) {
    const url = m[0].replace(/\\\//g, "/").replace(/[),，。]+$/, "");
    if (/ticket|eplus|pia|l-tike|tiget|livepocket|passmarket|zaiko|asobiticket|tixplus/i.test(url)) links.add(url);
  }
  return [...links];
}
function parseJsonObjects(html) {
  const results = [];
  const patterns = [
    /"edge_media_to_caption"\s*:\s*\{\s*"edges"\s*:\s*\[\s*\{\s*"node"\s*:\s*\{\s*"text"\s*:\s*"((?:\\.|[^"\\])*)"/g,
    /"caption"\s*:\s*"((?:\\.|[^"\\])*)"/g
  ];
  const captions = [];
  for (const re of patterns) for (const m of html.matchAll(re)) {
    try { captions.push(JSON.parse('"' + m[1] + '"')); } catch {}
  }
  const shortcodeRe = /"(?:shortcode|code)"\s*:\s*"([A-Za-z0-9_-]{5,})"/g;
  const shortcodes = [...html.matchAll(shortcodeRe)].map(m => m[1]);
  const taken = new Set();
  for (let i = 0; i < Math.min(shortcodes.length, captions.length, LIMIT); i++) {
    const shortcode = shortcodes[i];
    if (taken.has(shortcode)) continue;
    taken.add(shortcode);
    results.push({ shortcode, caption: clean(captions[i]) });
  }
  return results;
}
function parseJsonLd(html) {
  const out = [];
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1]);
      const nodes = Array.isArray(data) ? data : [data];
      for (const node of nodes) {
        const caption = clean(node.caption || node.articleBody || node.description);
        const url = node.url || node.mainEntityOfPage;
        const shortcode = String(url || "").match(/\/(?:p|reel)\/([A-Za-z0-9_-]+)/)?.[1];
        if (caption && shortcode) out.push({ shortcode, caption });
      }
    } catch {}
  }
  return out;
}
async function fetchPublicProfile(group, source) {
  const url = source.url || "https://www.instagram.com/" + source.username + "/";
  const response = await fetch(url, { headers: HEADERS, redirect: "follow", signal: AbortSignal.timeout(25000) });
  const html = await response.text();
  const loginWall = /accounts\/login/.test(response.url) || /login_required|ログインして.*Instagram/i.test(html);
  if (!response.ok || loginWall) {
    return { items: [], warning: "Public profile unavailable without login (HTTP " + response.status + (loginWall ? ", login redirect/wall" : "") + ")." };
  }
  const parsed = [...parseJsonObjects(html), ...parseJsonLd(html)];
  const unique = new Map();
  for (const p of parsed) if (p.shortcode && p.caption && !unique.has(p.shortcode)) unique.set(p.shortcode, p);
  const items = [...unique.values()].slice(0, LIMIT).map((p, index) => ({
    id: "ig_" + source.username + "_" + p.shortcode,
    group,
    username: source.username,
    media_type: /\/reel\//.test(html) ? "POST_OR_REEL" : "POST_OR_REEL",
    published_at: null,
    url: "https://www.instagram.com/p/" + p.shortcode + "/",
    caption: p.caption,
    category_candidate: classify(p.caption),
    date_candidates: extractDates(p.caption),
    ticket_url_candidates: extractLinks(p.caption),
    collection_method: "public_profile_html",
    status: "needs_review"
  }));
  return { items, warning: items.length ? null : "Profile HTML was accessible, but no reliable post-caption records were parsed." };
}
async function fetchMeta(username, token, igUserId) {
  const fields = "business_discovery.username(" + username + "){username,media.limit(" + LIMIT + "){id,caption,media_type,permalink,timestamp}}";
  const url = new URL("https://graph.facebook.com/" + API_VERSION + "/" + igUserId);
  url.searchParams.set("fields", fields);
  url.searchParams.set("access_token", token);
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  const body = await response.json();
  if (!response.ok || body.error) throw new Error(body.error?.message || "Meta API HTTP " + response.status);
  return (body.business_discovery?.media?.data || []).map(post => {
    const caption = clean(post.caption);
    return {
      id: post.id, username, media_type: post.media_type || "UNKNOWN",
      published_at: post.timestamp || null, url: post.permalink, caption,
      category_candidate: classify(caption), date_candidates: extractDates(caption),
      ticket_url_candidates: extractLinks(caption), collection_method: "meta_graph_api",
      status: "needs_review"
    };
  });
}
async function main() {
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : { items: [] };
  const oldById = new Map((previous.items || []).map(x => [x.id, x]));
  const token = process.env.IG_ACCESS_TOKEN;
  const igUserId = process.env.IG_USER_ID;
  const fetched = [];
  const warnings = [];
  const accountResults = [];
  for (const [group, source] of Object.entries(GROUPS)) {
    let items = [];
    let method = "public_profile_html";
    try {
      const result = await fetchPublicProfile(group, source);
      items = result.items;
      if (result.warning) warnings.push(group + " (@" + source.username + "): " + result.warning);
    } catch (error) {
      warnings.push(group + " (@" + source.username + "): public fetch failed: " + error.message);
    }
    if (!items.length && token && igUserId) {
      try {
        items = await fetchMeta(source.username, token, igUserId);
        method = "meta_graph_api";
      } catch (error) {
        warnings.push(group + " (@" + source.username + "): Meta API fallback failed: " + error.message);
      }
    }
    fetched.push(...items);
    accountResults.push({ group, username: source.username, method: items.length ? method : "unavailable", extracted_posts: items.length });
    console.log(group + ": " + items.length + " post captions extracted (" + (items.length ? method : "none") + ")");
  }
  const combined = new Map((previous.items || []).map(x => [x.id, x]));
  for (const item of fetched) combined.set(item.id, { ...combined.get(item.id), ...item });
  const items = [...combined.values()].sort((a,b) => String(b.published_at || "").localeCompare(String(a.published_at || "")));
  const payload = {
    updated_at: new Date().toISOString(),
    source: "Public Instagram profile HTML; Meta Graph API fallback only when configured",
    collection_scope: "Five official group accounts; posts and Reels; Stories excluded",
    latest_fetch: { accounts: accountResults, newly_extracted_posts: fetched.length },
    note: "Review-only candidates. Existing historical candidates are retained. Never automatically merged into data/events.json.",
    warnings,
    items
  };
  fs.mkdirSync("data", { recursive: true });
  const temp = OUTPUT_PATH + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(payload, null, 2) + "\n");
  JSON.parse(fs.readFileSync(temp, "utf8"));
  fs.renameSync(temp, OUTPUT_PATH);
  console.log("Instagram candidate file saved. Total retained candidates: " + items.length + "; extracted this run: " + fetched.length + "; warnings: " + warnings.length);
}
main().catch(error => { console.error(error.stack || error); process.exit(1); });
