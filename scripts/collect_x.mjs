#!/usr/bin/env node
/**
 * KAWAII DAYS X public-post candidate collector.
 * Free, unauthenticated public HTML only. No API keys, cookies, paid services,
 * private endpoints, or access-control bypass. Review-only output.
 */
import fs from "node:fs";
import { load } from "cheerio";

const SOURCES_PATH = "data/x_sources.json";
const OUTPUT_PATH = "data/x_candidates.json";
const GROUPS = JSON.parse(fs.readFileSync(SOURCES_PATH, "utf8")).groups;
const LIMIT = 30;
const HEADERS = {
  "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "accept": "text/html,application/xhtml+xml"
};
const clean = value => String(value || "").replace(/\s+/g, " ").trim();
function classify(text) {
  if (/グッズ|goods|物販|オンラインストア|受注販売/.test(text)) return "goods";
  if (/生誕|birthday|バースデー|誕生日/.test(text)) return "birthday";
  if (/チケット|ticket|先行受付|一般発売|抽選受付|ライブ|公演|ツアー|live|concert/i.test(text)) return "live";
  if (/テレビ|tv|ラジオ|radio|放送|出演|番組|雑誌/i.test(text)) return "broadcast";
  if (/新曲|リリース|配信開始|アルバム|シングル|music video|mv公開/i.test(text)) return "release";
  if (/イベント|event|特典会|お渡し会|握手会|撮影会/i.test(text)) return "event";
  return "news";
}
function dates(text) {
  const found = new Set();
  for (const re of [
    /(?:20\d{2})[年./-](?:0?[1-9]|1[0-2])[月./-](?:0?[1-9]|[12]\d|3[01])日?/g,
    /(?:0?[1-9]|1[0-2])月(?:0?[1-9]|[12]\d|3[01])日/g
  ]) for (const m of text.matchAll(re)) found.add(m[0]);
  return [...found];
}
function links(text) {
  const found = new Set();
  for (const m of text.matchAll(/https?:\/\/[^\s<>「」]+/g)) {
    const url = m[0].replace(/[),，。]+$/, "");
    if (/ticket|eplus|pia|l-tike|tiget|livepocket|passmarket|zaiko|asobiticket|tixplus/i.test(url)) found.add(url);
  }
  return [...found];
}
function fromHtml(html, username, group) {
  const $ = load(html), found = new Map();
  $('[data-testid="tweet"]').each((_, el) => {
    const node = $(el);
    const status = node.find('a[href*="/status/"]').toArray()
      .map(a => $(a).attr("href") || "").find(h => new RegExp("^/" + username + "/status/\\d+").test(h));
    if (!status) return;
    const id = status.match(/status\/(\d+)/)?.[1];
    const caption = clean(node.find('[data-testid="tweetText"]').text());
    if (!id || !caption || found.has(id)) return;
    const published = node.find("time").attr("datetime") || null;
    found.set(id, {id:"x_" + username + "_" + id, group, username, published_at:published,
      url:"https://x.com/" + username + "/status/" + id, caption,
      category_candidate:classify(caption), date_candidates:dates(caption),
      ticket_url_candidates:links(caption), collection_method:"public_profile_html", status:"needs_review"});
  });
  // Parse only tweet objects already embedded in the publicly served profile HTML.
  const jsonRe = /"tweet_results"\s*:\s*\{\s*"result"\s*:\s*\{[\s\S]{0,120000}?"rest_id"\s*:\s*"(\d+)"[\s\S]{0,30000}?"full_text"\s*:\s*"((?:\\.|[^"\\])*)"/g;
  for (const m of html.matchAll(jsonRe)) {
    try {
      const caption = clean(JSON.parse('"' + m[2] + '"'));
      if (!caption || found.has(m[1])) continue;
      found.set(m[1], {id:"x_" + username + "_" + m[1], group, username, published_at:null,
        url:"https://x.com/" + username + "/status/" + m[1], caption,
        category_candidate:classify(caption), date_candidates:dates(caption),
        ticket_url_candidates:links(caption), collection_method:"public_profile_embedded_json", status:"needs_review"});
    } catch {}
  }
  return [...found.values()].slice(0, LIMIT);
}
async function collect(group, source) {
  const response = await fetch(source.url, {headers:HEADERS, redirect:"follow", signal:AbortSignal.timeout(25000)});
  const html = await response.text();
  const finalUrl = response.url || source.url;
  const blocked = /login|i\/flow\/login/i.test(new URL(finalUrl).pathname) ||
    (/Sign in to X|Log in to X|ログイン.*X/i.test(html) && !html.includes('data-testid="tweet"'));
  if (!response.ok || blocked) return {items:[], warning:"Public page blocked or redirected (HTTP " + response.status + ", " + finalUrl + ")."};
  const items = fromHtml(html, source.username, group);
  return {items, warning:items.length ? null : "Page loaded, but no public post records were exposed in its HTML."};
}
async function main() {
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH,"utf8")) : {items:[]};
  const combined = new Map((previous.items || []).map(x=>[x.id,x]));
  const warnings=[], accounts=[];
  let extracted=0;
  for (const [group, source] of Object.entries(GROUPS)) {
    try {
      const result = await collect(group, source);
      for (const item of result.items) combined.set(item.id,{...combined.get(item.id),...item});
      extracted += result.items.length;
      accounts.push({group,username:source.username,extracted_posts:result.items.length});
      if (result.warning) { warnings.push(group + " (@" + source.username + "): " + result.warning); console.log("WARNING " + group + ": " + result.warning); }
      console.log(group + ": " + result.items.length + " public posts extracted");
    } catch (error) {
      accounts.push({group,username:source.username,extracted_posts:0});
      warnings.push(group + " (@" + source.username + "): " + error.message);
      console.log("WARNING " + group + ": " + error.message);
      console.log(group + ": 0 public posts extracted (" + error.message + ")");
    }
  }
  const items=[...combined.values()].sort((a,b)=>String(b.published_at||"").localeCompare(String(a.published_at||"")));
  const payload={updated_at:new Date().toISOString(),source:"Free unauthenticated X public profile HTML only",
    collection_scope:"Five official group accounts; public posts only; replies/reposts without original text excluded where identifiable",
    latest_fetch:{accounts,newly_extracted_posts:extracted},
    note:"Review-only candidates. Historical candidates are retained. Never automatically merged into data/events.json.",
    warnings,items};
  fs.mkdirSync("data",{recursive:true});
  const temp=OUTPUT_PATH+".tmp";
  fs.writeFileSync(temp,JSON.stringify(payload,null,2)+"\n");
  JSON.parse(fs.readFileSync(temp,"utf8"));
  fs.renameSync(temp,OUTPUT_PATH);
  console.log("X candidate file saved. Total retained: "+items.length+"; extracted this run: "+extracted+"; warnings: "+warnings.length);
}
main().catch(error=>{console.error(error.stack||error);process.exit(1);});
