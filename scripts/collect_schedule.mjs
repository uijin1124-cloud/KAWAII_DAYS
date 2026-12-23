#!/usr/bin/env node
/**
 * KAWAII DAYS official data collector.
 * Node.js + Cheerio. Each schedule entry is read from its own official anchor,
 * so dates are never borrowed from a neighbouring card.
 */
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { load } from "cheerio";

const JST = "Asia/Tokyo";
const GROUPS = {
  "FRUITS ZIPPER": { site:"https://fruitszipper.asobisystem.com/", schedule:"https://fruitszipper.asobisystem.com/live_information/schedule/list/", youtubeId:"UCQG8tNnV4hKetLhMb4MopHQ" },
  "CANDY TUNE": { site:"https://candytune.asobisystem.com/", schedule:"https://candytune.asobisystem.com/live_information/schedule/list/", youtubeId:"UCU0PgOXf0lxzVxN2TLzMJkw" },
  "SWEET STEADY": { site:"https://sweetsteady.asobisystem.com/", schedule:"https://sweetsteady.asobisystem.com/live_information/schedule/list/", youtubeId:"UC5s_kUbxX3P1q6lmDgygD-w" },
  "CUTIE STREET": { site:"https://cutiestreet.asobisystem.com/", schedule:"https://cutiestreet.asobisystem.com/live_information/schedule/list/", youtubeId:"UCEz-AFAg3EUKsxraad1puQA" },
  "MORE STAR": { site:"https://morestar.asobisystem.com/", schedule:"https://morestar.asobisystem.com/live_information/schedule/list/", youtubeId:"UCBkLxz038AbxBA8CMw6o9oA" }
};
const WEEKDAYS = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
const clean = s => String(s ?? "").replace(/\s+/g, " ").trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(url) {
  const response = await fetch(url, {
    headers: { "user-agent":"Mozilla/5.0 (compatible; KAWAII-DAYS/2.0; public fan schedule index)", "accept-language":"ja,en;q=0.8" },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return await response.text();
}
function validDate(y,m,d) {
  const date = new Date(Date.UTC(y,m-1,d));
  if (date.getUTCFullYear()!==y || date.getUTCMonth()!==m-1 || date.getUTCDate()!==d) return null;
  return `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
}
function monthParts(date) { return {year:date.getFullYear(), month:date.getMonth()+1}; }
function eventDateFromAnchor(text, requestedYear, requestedMonth) {
  // Fan-visible date + weekday are present together in the official schedule link text.
  const match = clean(text).match(/(?:^|\s)(1[0-2]|0?[1-9])\s+(3[01]|[12][0-9]|0?[1-9])\s+\[([A-Z]{3})\]/i);
  if (!match) return null;
  const month=Number(match[1]), day=Number(match[2]), weekday=match[3].toUpperCase();
  let year=requestedYear;
  if (requestedMonth===12 && month===1) year++;
  if (requestedMonth===1 && month===12) year--;
  const date=validDate(year,month,day);
  if (!date || WEEKDAYS[new Date(date+"T00:00:00Z").getUTCDay()]!==weekday) {
    console.warn(`DATE MISMATCH: anchor="${clean(text)}" requested=${requestedYear}-${requestedMonth}`);
    return null;
  }
  return date;
}
function parseDetailDate(text, defaultYear) {
  const value=clean(text);
  const label=value.match(/(?:公演日|開催日|開催日時|日時|日程)\s*[:：]?\s*(.{0,140})/);
  if (!label) return null;
  const tail=label[1];
  const patterns=[
    /(?:(20\d{2})[./年-])?(1[0-2]|0?[1-9])[./月-](3[01]|[12]?\d)日?(?:\s*\[([A-Z]{3})\])?/i,
    /(?:(20\d{2})年)?(1[0-2]|0?[1-9])月(3[01]|[12]?\d)日/i
  ];
  for (const re of patterns) {
    const m=tail.match(re);
    if (!m) continue;
    const year=Number(m[1]||defaultYear), date=validDate(year,Number(m[2]),Number(m[3]));
    if (!date) return null;
    if (m[4] && WEEKDAYS[new Date(date+"T00:00:00Z").getUTCDay()]!==m[4].toUpperCase()) return null;
    return date;
  }
  return null;
}
function extractTicketUrl($, baseUrl) {
  const candidates = [];
  $("a[href]").each((_, el) => {
    const a = $(el), raw = a.attr("href");
    if (!raw) return;
    let url;
    try { url = new URL(raw, baseUrl); } catch { return; }
    if (url.protocol !== "https:") return;
    const host = url.hostname.toLowerCase();
    const label = clean(a.text() + " " + a.attr("aria-label") + " " + a.attr("title")).toLowerCase();
    const ticketHost = /(ticket\.pia\.jp|t\.pia\.jp|eplus\.jp|l-tike\.com|lawson\.co\.jp|ticketboard\.site|ticketpay\.jp|asobiticket2\.com|livepocket\.jp|zaiko\.io|peatix\.com|passmarket\.yahoo\.co\.jp|red-hot\.ne\.jp|hotstuff-ticket\.com|kyodotokyo\.com|diskgarage\.com|rakuten-tickets\.com|ticket\.rakuten\.co\.jp|cnplayguide\.com|pia\.jp)/i.test(host);
    const ticketPath = /ticket|\bentry\b|\bapply\b|\breserv/i.test(url.pathname + url.search);
    const ticketLabel = /チケット|ticket|申込|申し込み|購入|受付|プレイガイド|予約/i.test(label);
    if (ticketHost || (ticketLabel && (host !== new URL(baseUrl).hostname || ticketPath))) {
      candidates.push({ url: url.href, score: (ticketHost ? 4 : 0) + (ticketLabel ? 2 : 0) + (ticketPath ? 1 : 0) });
    }
  });
  candidates.sort((a,b) => b.score-a.score);
  return candidates[0]?.url || "";
}

// Some official schedule pages link to a separate official announcement where
// the actual ticket vendor is listed. Follow only a small number of relevant
// same-domain announcement links; never guess a vendor URL from event text.
async function extractTicketFromOfficialAnnouncements(detail$, detailUrl) {
  const origin = new URL(detailUrl).origin;
  const candidates = [];
  detail$('a[href]').each((_, el) => {
    const a = detail$(el), raw = a.attr("href");
    if (!raw) return;
    let url;
    try { url = new URL(raw, detailUrl); } catch { return; }
    if (url.protocol !== "https:" || url.origin !== origin) return;
    const path = url.pathname.toLowerCase();
    const label = clean(a.text() + " " + a.attr("aria-label") + " " + a.attr("title"));
    const relevant = /news|information|topics|notice|detail/.test(path) &&
      /チケット|ticket|先行|一般発売|受付|販売|生誕|birthday|live|公演|詳細/i.test(label + " " + path);
    if (relevant && url.href !== detailUrl) candidates.push(url.href);
  });
  for (const url of [...new Set(candidates)].slice(0, 4)) {
    try {
      const html = await get(url);
      const $ = load(html);
      const ticket = extractTicketUrl($, url);
      if (ticket) return ticket;
      await sleep(100);
    } catch (e) {
      console.warn(`TICKET ANNOUNCEMENT CHECK: ${url}: ${e.message}`);
    }
  }
  return "";
}
// Search the group's own news index as well as links embedded in the schedule detail.
// A ticket URL is attached only when the announcement itself matches both the
// event title and the scheduled date; otherwise we leave the ticket URL empty.
function normalizeMatchText(value) {
  return String(value ?? "").normalize("NFKC").toLowerCase().replace(/[\s　・･「」『』【】［］()（）［］［］.,，。:：!！?？〜～‐–—_]/g, "");
}
function dateVariants(isoDate) {
  const [y,m,d] = isoDate.split("-").map(Number);
  return [
    `${y}年${m}月${d}日`, `${m}月${d}日`,
    `${y}/${m}/${d}`, `${m}/${d}`,
    `${y}.${m}.${d}`, `${m}.${d}`
  ].map(normalizeMatchText);
}
async function findTicketFromGroupAnnouncements(cfg, title, date, venue) {
  let html;
  try { html = await get(cfg.site); } catch { return ""; }
  const $ = load(html), origin = new URL(cfg.site).origin;
  const target = normalizeMatchText(title);
  const variants = dateVariants(date);
  const candidates = [];
  $("a[href]").each((_, el) => {
    const a = $(el), raw = a.attr("href");
    if (!raw) return;
    let u; try { u = new URL(raw, cfg.site); } catch { return; }
    if (u.protocol !== "https:" || u.origin !== origin || u.href === cfg.site) return;
    const path = u.pathname.toLowerCase();
    if (!/news|information|topics|notice|detail/.test(path) || /live_information/.test(path)) return;
    const label = clean(a.text());
    if (!label || label.length < 3) return;
    candidates.push({url:u.href,label});
  });
  const unique = [...new Map(candidates.map(x=>[x.url,x])).values()].slice(0, 30);
  for (const candidate of unique) {
    try {
      const page = load(await get(candidate.url));
      const body = normalizeMatchText(page.root().text());
      const label = normalizeMatchText(candidate.label);
      const titleMatch = target.length >= 5 && (body.includes(target) || label.includes(target));
      const dateMatch = variants.some(v => v.length >= 5 && body.includes(v));
      const venueText = normalizeMatchText(venue);
      const venueMatch = !venueText || body.includes(venueText);
      if (!titleMatch || !dateMatch) continue;
      const ticket = extractTicketUrl(page, candidate.url);
      if (ticket) {
        console.log(`TICKET MATCH: ${title} | ${date} | ${candidate.url}`);
        return ticket;
      }
      // Follow only links on a confirmed matching official announcement.
      const linked = await extractTicketFromOfficialAnnouncements(page, candidate.url);
      if (linked) return linked;
      await sleep(100);
    } catch (e) {
      console.warn(`GROUP ANNOUNCEMENT CHECK: ${candidate.url}: ${e.message}`);
    }
  }
  return "";
}

function classifySchedule(text) {
  const v=text.toLocaleLowerCase();
  if (["グッズ","goods","物販","オンラインストア","受注販売"].some(x=>v.includes(x))) return "goods";
  if (["オンライン特典会","オンラインお話し会","オンラインサイン会","オンラインミート","オンラインミーグリ","withlive","talkport"].some(x=>v.includes(x))) return "event";
  if (["テレビ","tv","ラジオ","radio","放送","番組","雑誌"].some(x=>v.includes(x))) return "broadcast";
  if (["新曲","楽曲","リリース","配信開始","アルバム","シングル","音源"].some(x=>v.includes(x))) return "release";
  if (["特典会","リリースイベント","お渡し会","握手会","撮影会"].some(x=>v.includes(x))) return "event";
  if (/\b(LIVE|チケット|先行受付|一般発売|当日券)\b/i.test(v)) return "live";
  if (/\bEVENT\b/i.test(v)) return "event";
  if (/\b(TV|RADIO|MAGAZINE|WEB)\b/i.test(v)) return "broadcast";
  return "news";
}
function classifyNotice(title, href, context="") {
  const t=(title+" "+context+" "+href).toLocaleLowerCase();
  if (["グッズ","goods","official store","オフィシャルストア","オンラインストア","受注販売","商品販売","物販"].some(x=>t.includes(x))) return "goods";
  if (["オンライン特典会","オンラインお話し会","オンラインサイン会","オンラインミート","オンラインミーグリ","withlive","talkport","個別トーク","オンラインイベント"].some(x=>t.includes(x))) return "online_event";
  if (["チケット","先行受付","一般発売","当日券","抽選受付","ライブ","公演","ツアー","live"].some(x=>t.includes(x))) return "live";
  if (["テレビ","tv","ラジオ","radio","放送","出演情報","番組","生配信","web番組","雑誌"].some(x=>t.includes(x))) return "broadcast";
  if (["新曲","楽曲","リリース","配信開始","アルバム","シングル","cd発売","音源","music video","mv公開"].some(x=>t.includes(x))) return "release";
  if (["特典会","リリースイベント","お渡し会","握手会","撮影会","ミニライブ","イベント"].some(x=>t.includes(x))) return "event";
  return "news";
}
async function collectSchedule(group, cfg, out) {
  const now=new Date(new Date().toLocaleString("en-US",{timeZone:JST}));
  const first=monthParts(now);
  const nextDate=new Date(Date.UTC(first.year,first.month,1));
  const months=[first,{year:nextDate.getUTCFullYear(),month:nextDate.getUTCMonth()+1}];
  let added=0;
  for (const requested of months) {
    const url=new URL(cfg.schedule);
    url.searchParams.set("year",String(requested.year));
    url.searchParams.set("month",String(requested.month));
    url.searchParams.set("viewMode","default");
    const html=await get(url);
    const $=load(html);
    const anchors=$('a[href*="/live_information/detail/"]').toArray();
    for (const el of anchors) {
      const anchor=$(el), href=new URL(anchor.attr("href"),cfg.site).href;
      // Crucial: take date and title from THIS link only, never from a parent/sibling card.
      const anchorText=clean(anchor.text());
      const date=eventDateFromAnchor(anchorText,requested.year,requested.month);
      if (!date) { console.warn(`DATE SKIPPED ${group}: no valid date in schedule entry: ${href} | ${anchorText}`); continue; }
      const title=anchorText.replace(/^\d{1,2}\s+\d{1,2}\s+\[[A-Z]{3}\]\s*/i,"").trim();
      if (!title) { console.warn(`TITLE SKIPPED ${group}: ${href}`); continue; }
      let detailText="", detailDate=null, ticketUrl="";
      try {
        const detailHtml=await get(href), detail$=load(detailHtml);
        detailText=clean(detail$.root().text());
        detailDate=parseDetailDate(detailText,requested.year);
        ticketUrl=extractTicketUrl(detail$,href);
        if (!ticketUrl) ticketUrl=await extractTicketFromOfficialAnnouncements(detail$,href);
        if (!ticketUrl && /生誕|バースデー|birthday|live|ライブ|公演|concert|ツアー/i.test(title)) ticketUrl=await findTicketFromGroupAnnouncements(cfg,title,date,venueMatch?.[1]||"");
      } catch(e) { console.warn(`DETAIL CHECK ${group}: ${href}: ${e.message}`); }
      if (detailDate && date!==detailDate) {
        console.warn(`DATE CONFLICT ${group}: schedule=${date}, detail=${detailDate}; excluded ${href}`);
        continue;
      }
      const venueMatch=title.match(/(?:＠|@)\s*([^@＠]+)/);
      out.push({date,date_kind:"event",group,type:classifySchedule(title+" "+detailText),title,detail:"",venue:venueMatch?clean(venueMatch[1]):"",url:href,...(ticketUrl?{ticket_url:ticketUrl}:{}),source:"OFFICIAL SCHEDULE",date_verification:detailDate?"schedule+detail":"schedule"});
      added++;
      await sleep(80);
    }
  }
  console.log(`${group}: ${added} verified schedule entries`);
  return added;
}
async function collectHomepage(group,cfg,out) {
  const html=await get(cfg.site), $=load(html), seen=new Set(); let added=0;
  $('a[href]').each((_,el)=>{
    const a=$(el), href=new URL(a.attr("href"),cfg.site).href, path=new URL(href).pathname.toLowerCase();
    if (!["/information/","/news/","/topics/","/discography/","/video/"].some(x=>path.includes(x)) || path.includes("/live_information/") || seen.has(href)) return;
    const title=clean(a.text()); if (title.length<3) return;
    seen.add(href);
    let node=a, context="";
    for(let i=0;i<5&&node.length;i++,node=node.parent()){
      context=clean(node.text());
      if(/20\d{2}[./年-](?:1[0-2]|0?[1-9])[./月-](?:3[01]|[12]?\d)/.test(context)) break;
    }
    const m=context.match(/(20\d{2})[./年-](1[0-2]|0?[1-9])[./月-](3[01]|[12]?\d)/);
    if(!m) return;
    const date=validDate(+m[1],+m[2],+m[3]); if(!date) return;
    out.push({date,date_kind:"announcement",group,type:classifyNotice(title,href,context),title,detail:"공식 홈페이지 공지일 · 상세 페이지에서 일정/판매 기간 확인",venue:"",url:href,source:"OFFICIAL WEBSITE"});
    added++;
  });
  console.log(`${group}: ${added} homepage notices`);
  return added;
}
async function collectYoutube(group,cfg,out) {
  // yt-dlp reads the channel's complete /videos playlist, not just the
  // small recent window exposed by YouTube's RSS feed.
  const channelUrl=`https://www.youtube.com/channel/${cfg.youtubeId}/videos`;
  const result=spawnSync("yt-dlp",[
    "--flat-playlist",
    "--dump-single-json",
    "--skip-download",
    "--no-warnings",
    "--ignore-errors",
    "--extractor-args","youtube:player_client=web",
    channelUrl
  ],{encoding:"utf8",maxBuffer:80*1024*1024,timeout:240000});
  if(result.error) throw new Error(`yt-dlp failed for ${group}: ${result.error.message}`);
  if(result.status!==0 && !result.stdout) throw new Error(`yt-dlp exited ${result.status} for ${group}: ${clean(result.stderr).slice(0,500)}`);
  let playlist;
  try { playlist=JSON.parse(result.stdout); }
  catch { throw new Error(`Could not parse yt-dlp playlist for ${group}: ${clean(result.stderr).slice(0,500)}`); }
  const entries=Array.isArray(playlist.entries)?playlist.entries:[];
  let added=0;
  for(const video of entries) {
    if(!video || video.is_live || video.was_live) continue;
    const id=clean(video.id);
    const title=clean(video.title);
    if(!id || !title) continue;
    const rawDate=clean(video.upload_date||"");
    let published=null;
    if(/^\\d{8}$/.test(rawDate)) published=new Date(`${rawDate.slice(0,4)}-${rawDate.slice(4,6)}-${rawDate.slice(6,8)}T12:00:00Z`);
    else if(Number.isFinite(video.release_timestamp)) published=new Date(video.release_timestamp*1000);
    else if(Number.isFinite(video.timestamp)) published=new Date(video.timestamp*1000);
    if(!published || Number.isNaN(published.getTime())) continue;
    const date=new Intl.DateTimeFormat("en-CA",{timeZone:JST,year:"numeric",month:"2-digit",day:"2-digit"}).format(published);
    const url=`https://www.youtube.com/watch?v=${id}`;
    out.push({date,date_kind:"published",group,type:"video",title,detail:"공식 YouTube 채널 업로드 영상",venue:"",url,source:"OFFICIAL YOUTUBE"});
    added++;
  }
  if(!added) throw new Error(`No dated videos found for ${group}; refusing to replace its existing archive.`);
  console.log(`${group}: ${added} videos found in channel upload playlist`);
  return added;
}
async function main() {
  const mode=process.argv[2]||"all";
  if(!["official","youtube","all"].includes(mode)) throw new Error("mode must be official, youtube, or all");
  const path="data/events.json";
  const previous=fs.existsSync(path)?JSON.parse(fs.readFileSync(path,"utf8")):{events:[]};
  const collected=[], failures=[], failedGroups=new Set();
  for(const [group,cfg] of Object.entries(GROUPS)) {
    if(mode==="official"||mode==="all") {
      const before=collected.length;
      try { await collectSchedule(group,cfg,collected); await collectHomepage(group,cfg,collected); }
      catch(e) { failedGroups.add(group); collected.splice(before); failures.push(`${group} official: ${e.message}`); console.error(`WARNING ${group} official: ${e.stack||e}`); }
    }
    if(mode==="youtube"||mode==="all") {
      const before=collected.length;
      try { await collectYoutube(group,cfg,collected); }
      catch(e) { failedGroups.add(group); collected.splice(before); failures.push(`${group} youtube: ${e.message}`); console.error(`WARNING ${group} youtube: ${e.stack||e}`); }
    }
  }
  let retained=[];
  if(mode==="official") retained=previous.events.filter(e=>e.type==="video"||e.source==="OFFICIAL YOUTUBE"||failedGroups.has(e.group));
  if(mode==="youtube") retained=previous.events.filter(e=>(e.type!=="video"&&e.source!=="OFFICIAL YOUTUBE")||failedGroups.has(e.group));
  if(mode==="all") retained=previous.events.filter(e=>failedGroups.has(e.group));
  // Preserve verified/manual ticket links when a later official refresh cannot
  // see the vendor link (for example, a ticket page not yet published).
  const previousByKey = new Map(previous.events.map(item => [[item.group,item.url,item.type].join("|"),item]));
  const unique=new Map();
  for(const raw of [...retained,...collected]) {
    const key=[raw.group,raw.url,raw.type].join("|");
    const old=previousByKey.get(key);
    const item={...old,...raw};
    if (!raw.ticket_url && old?.ticket_url) {
      item.ticket_url=old.ticket_url;
      if (!raw.ticket_label && old.ticket_label) item.ticket_label=old.ticket_label;
    }
    unique.set(key,item);
  }
  const events=[...unique.values()].sort((a,b)=>(a.date||"").localeCompare(b.date||"")||a.group.localeCompare(b.group)||a.title.localeCompare(b.title));
  if(!collected.length || !events.length) throw new Error(`No fresh items collected in ${mode}; refusing to overwrite data.`);
  const warnings=[...(mode==="official"? (previous.collection_warnings||[]).filter(x=>x.toLowerCase().includes("youtube")):mode==="youtube"?(previous.collection_warnings||[]).filter(x=>!x.toLowerCase().includes("youtube")):[]),...failures];
  const now=new Date().toISOString();
  const payload={updated_at:now,official_updated_at:mode==="youtube"?previous.official_updated_at:now,youtube_updated_at:mode==="official"?previous.youtube_updated_at:now,sources:{schedules:"Five individual KAWAII LAB. official schedule pages (JavaScript collector)",notices:"Five individual KAWAII LAB. official websites",videos:"Official YouTube channel upload playlists (yt-dlp)"},collection_warnings:warnings,events};
  fs.mkdirSync("data",{recursive:true});
  const temp=path+".tmp"; fs.writeFileSync(temp,JSON.stringify(payload,null,2)+"\n");
  JSON.parse(fs.readFileSync(temp,"utf8"));
  fs.renameSync(temp,path);
  console.log(`Mode=${mode}: saved ${events.length} unique items; ${failures.length} source warnings.`);
}
main().catch(e=>{console.error(e.stack||e);process.exit(1);});
