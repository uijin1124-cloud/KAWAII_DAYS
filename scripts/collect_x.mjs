#!/usr/bin/env node
/**
 * KAWAII DAYS X collector.
 * Tries a free public FxEmbed RSS feed, then the public X profile HTML.
 * No X API, credentials, cookies, paid services, private endpoints, or bypass.
 * Dated schedule-like posts are automatically published to data/events.json.
 */
import fs from "node:fs";
import { load } from "cheerio";

const SOURCES_PATH = "data/x_sources.json";
const OUTPUT_PATH = "data/x_candidates.json";
const EVENTS_PATH = "data/events.json";
const GROUPS = JSON.parse(fs.readFileSync(SOURCES_PATH, "utf8")).groups;
const LIMIT = 30;
const HEADERS = {
  "user-agent": "KAWAII-DAYS public feed reader (+https://github.com/uijin1124-cloud/KAWAII_DAYS)",
  "accept": "application/rss+xml, application/xml, text/xml, text/html;q=0.8"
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
function ticketLinks(text) {
  const found = new Set();
  for (const m of text.matchAll(/https?:\/\/[^\s<>「」"'&]+/g)) {
    const url = m[0].replace(/[),，。]+$/, "");
    if (/ticket|eplus|pia|l-tike|tiget|livepocket|passmarket|zaiko|asobiticket|tixplus/i.test(url)) found.add(url);
  }
  return [...found];
}
function candidate({id, group, username, published, url, caption, method}) {
  return {id:"x_"+username+"_"+id,group,username,published_at:published||null,
    url:url||"https://x.com/"+username+"/status/"+id,caption,
    category_candidate:classify(caption),date_candidates:dates(caption),
    ticket_url_candidates:ticketLinks(caption),collection_method:method,status:"collected"};
}
function fromRss(xml, username, group) {
  const $ = load(xml,{xmlMode:true}), found=[];
  $("item").each((_,el)=>{
    const item=$(el);
    const url=clean(item.find("link").first().text()||item.find("guid").first().text());
    const match=url.match(/(?:x\.com|twitter\.com)\/([^/]+)\/status\/(\d+)/i);
    if(!match || match[1].toLowerCase()!==username.toLowerCase()) return;
    const html=item.find("description").first().text() || item.find("content\\\\:encoded").first().text() || "";
    const body=load(html);
    body("script,style").remove();
    const caption=clean(body("body").text()||body.root().text());
    if(!caption || /^RT\s*@/i.test(caption)) return;
    const published=clean(item.find("pubDate").first().text());
    const parsed=published && !Number.isNaN(Date.parse(published)) ? new Date(published).toISOString() : null;
    found.push(candidate({id:match[2],group,username,published:parsed,url:"https://x.com/"+username+"/status/"+match[2],caption,method:"fxembed_public_rss"}));
  });
  return found.slice(0,LIMIT);
}
function fromHtml(html, username, group) {
  const $ = load(html), found = new Map();
  $('[data-testid="tweet"]').each((_, el) => {
    const node = $(el);
    const status = node.find('a[href*="/status/"]').toArray()
      .map(a => $(a).attr("href") || "").find(h => new RegExp("^/" + username + "/status/\\d+","i").test(h));
    if (!status) return;
    const id = status.match(/status\/(\d+)/i)?.[1];
    const caption = clean(node.find('[data-testid="tweetText"]').text());
    if (!id || !caption || found.has(id)) return;
    const published = node.find("time").attr("datetime") || null;
    found.set(id,candidate({id,group,username,published,url:"https://x.com/"+username+"/status/"+id,caption,method:"public_profile_html"}));
  });
  return [...found.values()].slice(0,LIMIT);
}
function toIsoDate(value, publishedAt) {
  const full = value.match(/^(20\d{2})[年./-](0?\d{1,2})[月./-](0?\d{1,2})日?$/);
  if (full) return `${full[1]}-${String(Number(full[2])).padStart(2,"0")}-${String(Number(full[3])).padStart(2,"0")}`;
  const short = value.match(/^(0?\d{1,2})月(0?\d{1,2})日$/);
  if (!short || !publishedAt) return null;
  const published = new Date(publishedAt);
  if (Number.isNaN(published.getTime())) return null;
  let year = published.getUTCFullYear();
  const month = Number(short[1]), day = Number(short[2]);
  if (month < published.getUTCMonth() + 1 - 2) year += 1;
  return `${year}-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
}
function publishToCalendar(items) {
  const data = JSON.parse(fs.readFileSync(EVENTS_PATH,"utf8"));
  if (!Array.isArray(data.events)) throw new Error("events.json has no events array");
  let added = 0;
  for (const item of items) {
    if (!item.date_candidates?.length || item.category_candidate === "news") continue;
    const title = clean(item.caption).slice(0,180);
    for (const rawDate of item.date_candidates) {
      const date = toIsoDate(rawDate,item.published_at);
      if (!date) continue;
      const duplicate = data.events.some(event =>
        event.group === item.group && event.date === date &&
        (event.source_post_url === item.url || clean(event.title).toLowerCase() === title.toLowerCase())
      );
      if (duplicate) continue;
      const event = {
        date, date_kind:"event", group:item.group, type:item.category_candidate,
        title, detail:item.caption, venue:"", url:item.url, source:"OFFICIAL X",
        date_verification:"x_post_explicit_date", source_post_url:item.url
      };
      if (item.ticket_url_candidates?.length) event.ticket_url = item.ticket_url_candidates[0];
      data.events.push(event);
      added++;
    }
    item.status = "published_to_calendar";
  }
  data.events.sort((a,b) => String(a.date||"").localeCompare(String(b.date||"")));
  data.x_updated_at = new Date().toISOString();
  fs.writeFileSync(EVENTS_PATH,JSON.stringify(data,null,2)+"\n");
  console.log(`Automatically published ${added} X-derived calendar events.`);
  return added;
}
async function fetchText(url) {
  const response=await fetch(url,{headers:HEADERS,redirect:"follow",signal:AbortSignal.timeout(25000)});
  const body=await response.text();
  if(!response.ok) throw new Error("HTTP "+response.status+" at "+response.url);
  return {body,url:response.url};
}
async function collect(group, source) {
  const errors=[];
  const feeds = [...new Set([...(source.feed_urls || []), source.feed_url].filter(Boolean))];
  for (const feed of feeds) {
    try {
      const {body,url}=await fetchText(feed);
      if(!/<rss[\\s>]|<feed[\\s>]/i.test(body)) throw new Error("Response was not RSS/Atom XML ("+url+")");
      const items=fromRss(body,source.username,group);
      if(items.length) return {items,method:new URL(feed).hostname+"_public_rss",warning:null};
      errors.push(new URL(feed).hostname+": feed loaded but contained no parseable posts.");
    } catch(error) { errors.push(new URL(feed).hostname+": "+error.message); }
  }
  try {
    const {body,url}=await fetchText(source.url);
    if(/\/(login|i\/flow\/login)/i.test(new URL(url).pathname)) throw new Error("redirected to login");
    const items=fromHtml(body,source.username,group);
    if(items.length) return {items,method:"public_profile_html",warning:null};
    errors.push("X public HTML exposed no post records.");
  } catch(error) { errors.push("X HTML: "+error.message); }
  return {items:[],method:null,warning:errors.join(" ")};
}
async function main() {
  const previous=fs.existsSync(OUTPUT_PATH)?JSON.parse(fs.readFileSync(OUTPUT_PATH,"utf8")):{items:[]};
  const combined=new Map((previous.items||[]).map(x=>[x.id,x]));
  const warnings=[],accounts=[];
  let extracted=0;
  for(const [group,source] of Object.entries(GROUPS)) {
    try {
      const result=await collect(group,source);
      for(const item of result.items) combined.set(item.id,{...combined.get(item.id),...item});
      extracted+=result.items.length;
      accounts.push({group,username:source.username,method:result.method,extracted_posts:result.items.length});
      if(result.warning){warnings.push(group+" (@"+source.username+"): "+result.warning);console.log("WARNING "+group+": "+result.warning);}
      console.log(group+": "+result.items.length+" public posts extracted via "+(result.method||"no route"));
    } catch(error) {
      accounts.push({group,username:source.username,method:null,extracted_posts:0});
      warnings.push(group+" (@"+source.username+"): "+error.message);
      console.log("WARNING "+group+": "+error.message);
    }
  }
  const items=[...combined.values()].sort((a,b)=>String(b.published_at||"").localeCompare(String(a.published_at||"")));
  const publishedEvents = publishToCalendar(items);
  const payload={updated_at:new Date().toISOString(),source:"Free public RSS/HTML feeds; automatic calendar publishing enabled",
    collection_scope:"Five official group accounts; public posts only; replies disabled on RSS request; reposts without original text excluded where identifiable",
    latest_fetch:{accounts,newly_extracted_posts:extracted},
    note:"Dated schedule-like posts are automatically merged into data/events.json; unclear or undated posts remain collected only.",
    calendar_events_published:publishedEvents,
    warnings,items};
  fs.mkdirSync("data",{recursive:true});
  const temp=OUTPUT_PATH+".tmp";
  fs.writeFileSync(temp,JSON.stringify(payload,null,2)+"\n");
  JSON.parse(fs.readFileSync(temp,"utf8"));
  fs.renameSync(temp,OUTPUT_PATH);
  console.log("X candidate file saved. Total retained: "+items.length+"; extracted this run: "+extracted+"; warnings: "+warnings.length);
}
main().catch(error=>{console.error(error.stack||error);process.exit(1);});
