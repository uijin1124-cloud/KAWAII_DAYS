#!/usr/bin/env node
/**
 * KAWAII DAYS Instagram public-post candidate collector.
 *
 * Uses Meta Instagram Graph API Business Discovery. This is deliberately
 * separate from the official schedule collector and never writes events.json.
 *
 * Required environment:
 *   IG_ACCESS_TOKEN - access token for an authorized Instagram professional account
 *   IG_USER_ID      - Instagram professional account ID for the API caller
 * Optional:
 *   IG_GRAPH_VERSION - defaults to v25.0
 */
import fs from "node:fs";

const SOURCES_PATH = "data/instagram_sources.json";
const OUTPUT_PATH = "data/instagram_candidates.json";
const API_VERSION = process.env.IG_GRAPH_VERSION || "v25.0";
const GROUPS = JSON.parse(fs.readFileSync(SOURCES_PATH, "utf8")).groups;

function clean(value) {
  return String(value || "").replace(/\\s+/g, " ").trim();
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
    /(?:20\\d{2})[年./-](?:0?[1-9]|1[0-2])[月./-](?:0?[1-9]|[12]\\d|3[01])日?/g,
    /(?:20\\d{2})年(?:0?[1-9]|1[0-2])月(?:0?[1-9]|[12]\\d|3[01])日/g,
    /(?:0?[1-9]|1[0-2])月(?:0?[1-9]|[12]\\d|3[01])日/g
  ];
  for (const re of patterns) for (const m of text.matchAll(re)) found.add(m[0]);
  return [...found];
}
async function fetchMedia(username, token, igUserId) {
  const fields = "business_discovery.username(" + username + "){username,media.limit(25){id,caption,media_type,permalink,timestamp}}";
  const url = new URL("https://graph.facebook.com/" + API_VERSION + "/" + igUserId);
  url.searchParams.set("fields", fields);
  url.searchParams.set("access_token", token);
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  const body = await response.json();
  if (!response.ok || body.error) {
    throw new Error(body.error?.message || "Meta API HTTP " + response.status);
  }
  return body.business_discovery?.media?.data || [];
}
async function main() {
  const token = process.env.IG_ACCESS_TOKEN;
  const igUserId = process.env.IG_USER_ID;
  if (!token || !igUserId) {
    console.log("Instagram collection skipped: IG_ACCESS_TOKEN and IG_USER_ID secrets are not configured.");
    return;
  }
  const previous = fs.existsSync(OUTPUT_PATH)
    ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8"))
    : { items: [] };
  const oldById = new Map((previous.items || []).map(x => [x.id, x]));
  const fetched = [];
  const warnings = [];
  for (const [group, source] of Object.entries(GROUPS)) {
    try {
      const media = await fetchMedia(source.username, token, igUserId);
      for (const post of media) {
        if (!post.id || !post.permalink || !post.timestamp) continue;
        const caption = clean(post.caption);
        const item = {
          id: post.id,
          group,
          username: source.username,
          media_type: post.media_type || "UNKNOWN",
          published_at: post.timestamp,
          url: post.permalink,
          caption,
          category_candidate: classify(caption),
          date_candidates: extractDates(caption),
          status: "needs_review"
        };
        fetched.push({ ...oldById.get(item.id), ...item });
      }
      console.log(group + ": " + media.length + " recent media items");
    } catch (error) {
      const message = group + " (" + source.username + "): " + error.message;
      warnings.push(message);
      console.warn("INSTAGRAM WARNING: " + message);
    }
  }
  const combined = new Map((previous.items || []).map(x => [x.id, x]));
  for (const item of fetched) combined.set(item.id, { ...combined.get(item.id), ...item });
  const items = [...combined.values()].sort((a,b) => String(b.published_at).localeCompare(String(a.published_at)));
  fs.mkdirSync("data", { recursive: true });
  const payload = {
    updated_at: new Date().toISOString(),
    source: "Meta Instagram Graph API Business Discovery",
    note: "Candidate data only. Review before adding to data/events.json.",
    warnings,
    items
  };
  const temp = OUTPUT_PATH + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(payload, null, 2) + "\n");
  JSON.parse(fs.readFileSync(temp, "utf8"));
  fs.renameSync(temp, OUTPUT_PATH);
  console.log("Instagram candidates saved: " + items.length + "; warnings: " + warnings.length);
}
main().catch(error => { console.error(error.stack || error); process.exit(1); });
