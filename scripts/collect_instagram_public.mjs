#!/usr/bin/env node
import fs from "node:fs";
const groups = JSON.parse(fs.readFileSync("data/instagram_sources.json","utf8")).groups;
const output = "data/instagram_candidates.json";
const headers = {"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36","Accept":"text/html,application/xhtml+xml"};
const sleep = ms => new Promise(r => setTimeout(r,ms));
function clean(v) { return String(v || "").replace(/\\\\u([\\da-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\\\\\//g,"/").replace(/&quot;/g,'"').replace(/&amp;/g,"&").replace(/<[^>]*>/g," ").replace(/\\s+/g," ").trim(); }
function category(t) {
 if (/グッズ|goods|物販|オンラインストア|受注販売/i.test(t)) return "goods";
 if (/生誕|birthday|バースデー|誕生日/i.test(t)) return "birthday";
 if (/チケット|ticket|先行受付|一般発売|抽選受付|ライブ|公演|ツアー|live|concert/i.test(t)) return "live";
 if (/テレビ|tv|ラジオ|radio|放送|出演|番組|雑誌/i.test(t)) return "broadcast";
 if (/新曲|リリース|配信開始|アルバム|シングル|music video|mv公開/i.test(t)) return "release";
 if (/イベント|event|特典会|お渡し会|握手会|撮影会/i.test(t)) return "event";
 return "news";
}
function dateCandidates(t) {
 const s = new Set();
 const re = /(?:20\\d{2}[年./-])?(?:0?[1-9]|1[0-2])[月./-](?:0?[1-9]|[12]\\d|3[01])日?/g;
 for (const m of t.matchAll(re)) s.add(m[0]);
 return [...s];
}
function walk(v, found, seen=new Set()) {
 if (!v || typeof v !== "object" || seen.has(v)) return;
 seen.add(v);
 if (Array.isArray(v)) { for (const x of v) walk(x,found,seen); return; }
 const shortcode = v.shortcode || v.code;
 const caption = v.edge_media_to_caption?.edges?.[0]?.node?.text || v.caption?.text || (typeof v.caption === "string" ? v.caption : "");
 const ts = v.taken_at_timestamp || v.taken_at || v.timestamp;
 if (shortcode && (caption || ts)) {
  const id = String(v.id || shortcode);
  found.set(id,{id,shortcode,caption:clean(caption),published_at:ts ? new Date(Number(ts)*1000).toISOString() : null,url:"https://www.instagram.com/p/"+shortcode+"/",media_type:v.is_video ? "VIDEO" : "IMAGE"});
 }
 for (const x of Object.values(v)) walk(x,found,seen);
}
async function collect(group, source) {
 const res = await fetch(source.url,{headers,redirect:"follow",signal:AbortSignal.timeout(25000)});
 const html = await res.text();
 if (/accounts\\/login/.test(res.url) || /login_required|Login • Instagram/i.test(html)) throw new Error("login wall / login redirect");
 if (!res.ok) throw new Error("HTTP "+res.status);
 const found = new Map();
 const re = /<script[^>]*>([\\s\\S]*?)<\\/script>/gi;
 for (const m of html.matchAll(re)) {
  const raw=m[1];
  if (!/(shortcode|edge_owner_to_timeline_media)/i.test(raw)) continue;
  try { walk(JSON.parse(raw),found); } catch {}
 }
 const items=[...found.values()].slice(0,10).map(p=>({
  id:p.id,group,username:source.username,media_type:p.media_type,published_at:p.published_at,url:p.url,caption:p.caption,
  category_candidate:category(p.caption),date_candidates:dateCandidates(p.caption),status:"needs_review",collection_method:"public_profile_html"
 }));
 if (!items.length) throw new Error("profile HTML returned but no post records exposed");
 return items;
}
async function main() {
 const previous=fs.existsSync(output)?JSON.parse(fs.readFileSync(output,"utf8")):{items:[]};
 const merged=new Map((previous.items||[]).map(x=>[x.id,x]));
 const stats={},warnings=[];
 for (const [group,source] of Object.entries(groups)) {
  try { const items=await collect(group,source); for (const x of items) merged.set(x.id,{...merged.get(x.id),...x}); stats[group]={status:"ok",fetched:items.length}; console.log(group+": "+items.length); }
  catch(e) { stats[group]={status:"unavailable",fetched:0,reason:e.message}; warnings.push(group+" ("+source.username+"): "+e.message); console.warn(warnings[warnings.length-1]); }
  await sleep(1200);
 }
 const items=[...merged.values()].sort((a,b)=>String(b.published_at||"").localeCompare(String(a.published_at||"")));
 const payload={updated_at:new Date().toISOString(),source:"Public Instagram profile HTML; no authentication",note:"Review candidates before adding to events.json. Existing candidates are retained if Instagram blocks access.",stats,warnings,items};
 fs.writeFileSync(output+".tmp",JSON.stringify(payload,null,2)+"\\n"); JSON.parse(fs.readFileSync(output+".tmp","utf8")); fs.renameSync(output+".tmp",output);
 console.log("Saved "+items.length+" retained candidates.");
}
main().catch(e=>{console.error(e.stack||e);process.exit(1);});
