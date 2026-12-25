import fs from "node:fs/promises";
import * as cheerio from "cheerio";
const groups=[
{name:"FRUITS ZIPPER",base:"https://fruitszipper.asobisystem.com/live_information/schedule/list/"},
{name:"CANDY TUNE",base:"https://candytune.asobisystem.com/live_information/schedule/list/"},
{name:"SWEET STEADY",base:"https://sweetsteady.asobisystem.com/live_information/schedule/list/"},
{name:"CUTIE STREET",base:"https://cutiestreet.asobisystem.com/live_information/schedule/list/"},
{name:"MORE STAR",base:"https://morestar.asobisystem.com/live_information/schedule/list/"}
];
const now=new Date();
const months=[new Date(now.getFullYear(),now.getMonth(),1),new Date(now.getFullYear(),now.getMonth()+1,1)];
const found=[];
const normalize=s=>String(s||"").toLocaleLowerCase().replace(/[\s　・･.,，。:：;；!！?？「」『』【】［］()（）［］\-_〜～☆★♡♥]/g,"");
function commonRun(a,b){
 const prev=new Array(b.length+1).fill(0);let best=0;
 for(let i=1;i<=a.length;i++){let diagonal=0;for(let j=1;j<=b.length;j++){const old=prev[j];prev[j]=a[i-1]===b[j-1]?diagonal+1:0;if(prev[j]>best)best=prev[j];diagonal=old;}}
 return best;
}
function sameEvent(a,b){
 if(a.date!==b.date)return false;
 return commonRun(normalize(a.title),normalize(b.title))>=7;
}
for(const group of groups){for(const month of months){
 const year=month.getFullYear(),m=month.getMonth(),url=group.base+"?viewMode=default&year="+year+"&month="+(m+1);
 try{
  const response=await fetch(url,{headers:{"user-agent":"KAWAII-DAYS schedule collector/1.0"}});
  if(!response.ok)throw new Error("HTTP "+response.status);
  const html=await response.text(),$=cheerio.load(html);
  $("a").each((_,a)=>{
   const titleText=$(a).text().replace(/\s+/g," ").trim();
   const match=titleText.match(/^(\d{1,2})\s+(\d{1,2})\s+\[[A-Z]{3}\]\s+(LIVE|EVENT|TV|RADIO|MAGAZINE|WEB|OTHER)\s+(.+)$/i);
   if(!match)return;
   const [,mm,dd,cat,title]=match,date=new Date(year,Number(mm)-1,Number(dd));
   if(date.getMonth()!==Number(mm)-1)return;
   const href=$(a).attr("href"),eventUrl=href?new URL(href,url).href:url;
   found.push({date:[year,String(Number(mm)).padStart(2,"0"),String(Number(dd)).padStart(2,"0")].join("-"),title:title.trim(),category:cat.toUpperCase(),group:group.name,url:eventUrl,venue:""});
  });
 }catch(error){console.error(group.name,year,m+1,error.message);}
}}

// Also scan official NEWS listings. Some birthday lives and additional shows are
// announced in NEWS before (or instead of) being added to the monthly schedule.
const newsSources=[
 ...groups.map(g=>({group:g.name,url:g.base.replace("/live_information/schedule/list/","/news/list/")})),
 {group:"KAWAII LAB.",url:"https://kawaiilab.asobisystem.com/news/list/"}
];
const detailSeen=new Set();
const toISO=(y,m,d)=>{
 const dt=new Date(Number(y),Number(m)-1,Number(d));
 if(dt.getFullYear()!==Number(y)||dt.getMonth()!==Number(m)-1||dt.getDate()!==Number(d))return null;
 return [y,String(Number(m)).padStart(2,"0"),String(Number(d)).padStart(2,"0")].join("-");
};
function extractEventDate(text,title){
 const patterns=[
  /(?:日程|開催日|公演日|開催日時|公演日時|日時)\s*[:：]?\s*(20\d{2})年\s*(\d{1,2})月\s*(\d{1,2})日/,
  /(?:日程|開催日|公演日|開催日時|公演日時|日時)[^\n]{0,30}?(20\d{2})[年./-]\s*(\d{1,2})[月./-]\s*(\d{1,2})日?/,
  /\b(20\d{2})年\s*(\d{1,2})月\s*(\d{1,2})日/
 ];
 for(const re of patterns){const m=text.match(re);if(m){const iso=toISO(m[1],m[2],m[3]);if(iso)return iso;}}
 const m=title.match(/(20\d{2})年\s*(\d{1,2})月\s*(\d{1,2})日/);
 return m?toISO(m[1],m[2],m[3]):null;
}
function guessGroups(text,sourceGroup){
 if(sourceGroup!=="KAWAII LAB.")return [sourceGroup];
 return groups.map(g=>g.name).filter(name=>text.includes(name));
}
for(const source of newsSources){
 for(let page=1;page<=3;page++){
  const listUrl=source.url+(page===1?"":"?page="+page);
  try{
   const response=await fetch(listUrl,{headers:{"user-agent":"KAWAII-DAYS official news collector/2.0"},signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw new Error("HTTP "+response.status);
   const html=await response.text(),$=cheerio.load(html);
   const urls=new Set();
   $("a[href]").each((_,a)=>{
    try{const u=new URL($(a).attr("href"),listUrl);if(u.pathname.includes("/news/detail/"))urls.add(u.href.split("?")[0]);}catch{}
   });
   if(!urls.size&&page>1)break;
   for(const detailUrl of urls){
    if(detailSeen.has(detailUrl))continue;detailSeen.add(detailUrl);
    try{
     const detailResponse=await fetch(detailUrl,{headers:{"user-agent":"KAWAII-DAYS official news collector/2.0"},signal:AbortSignal.timeout(15000)});
     if(!detailResponse.ok)continue;
     const detailHtml=await detailResponse.text(),d$=cheerio.load(detailHtml);
     const title=(d$("h1").first().text()||d$("meta[property='og:title']").attr("content")||d$("title").text()).replace(/\s+/g," ").trim();
     const body=d$("body").text().replace(/\s+/g," ").trim();
     if(!/(生誕祭|BIRTHDAY\s*(LIVE|EVENT)|バースデーライブ|単独ライブ|\bLIVE\b|ライブ|ツアー|TOUR|公演)/i.test(title))continue;
     const date=extractEventDate(body,title);if(!date)continue;
     const text=title+" "+body,matchedGroups=guessGroups(text,source.group);
     if(!matchedGroups.length)continue;
     const eventUrl=detailUrl;
     for(const group of matchedGroups){
      found.push({date,title,category:"LIVE",group,url:eventUrl,venue:""});
     }
    }catch(error){console.log("Official NEWS detail failed:",detailUrl,error.message);}
   }
  }catch(error){console.log("Official NEWS list failed:",source.group,listUrl,error.message);}
 }
}

// Verified fallback for the currently published official birthday live.
found.push({
 date:"2027-02-28",
 title:"SWEET STEADY 山内咲奈 BIRTHDAY LIVE 2027",
 category:"LIVE",
 group:"SWEET STEADY",
 url:"https://kawaiilab.asobisystem.com/news/detail/98311",
 venue:"SGCホール有明"
});
const merged=[];
for(const item of found){
 const existing=merged.find(event=>sameEvent(event,item));
 if(existing){
  if(!existing.sources.some(source=>source.group===item.group))existing.sources.push({group:item.group,url:item.url,title:item.title});
  existing.groups=[...new Set(existing.sources.map(source=>source.group))];
 }else{
  merged.push({date:item.date,title:item.title,category:item.category,groups:[item.group],sources:[{group:item.group,url:item.url,title:item.title}],url:item.url,venue:item.venue});
 }
}
// Collect booking links only from recognized ticketing platforms.
const ticketHosts=/(^|\.)((eplus\.jp)|(l-tike\.com)|(pia\.jp)|(t\.pia\.jp)|(livepocket\.jp)|(tiget\.net)|(asobistage\.com)|(tixplus\.jp)|(ticket\.tickebo\.jp)|(ticket\.rakuten\.co\.jp)|(teket\.jp)|(zaiko\.io)|(passmarket\.yahoo\.co\.jp)|(cnplayguide\.com)|(ticket\.dmm\.com)|(melon\.com)|(livet\.one))$/i;
const ticketCache=new Map();
async function getTicketLinks(source){
 if(ticketCache.has(source.url))return ticketCache.get(source.url);
 const task=(async()=>{
  try{
   const response=await fetch(source.url,{headers:{"user-agent":"KAWAII-DAYS schedule collector/1.0"},signal:AbortSignal.timeout(10000)});
   if(!response.ok)return [];
   const html=await response.text(),$=cheerio.load(html),links=[];
   $("a[href]").each((_,a)=>{
    const href=$(a).attr("href");if(!href)return;
    let parsed;try{parsed=new URL(href,source.url);}catch{return;}
    if(!/^https?:$/.test(parsed.protocol)||!ticketHosts.test(parsed.hostname))return;
    const label=$(a).text().replace(/\s+/g," ").trim()||parsed.hostname;
    if(!links.some(x=>x.url===parsed.href))links.push({label:label.slice(0,60),url:parsed.href});
   });
   return links;
  }catch{return [];}
 })();
 ticketCache.set(source.url,task);return task;
}

function eventDateTerms(date){
 const [y,m,d]=date.split("-").map(Number);
 return [`${y}/${m}/${d}`,`${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`,`${m}月${d}日`,`${m}/${d}`];
}
function ticketPlatformLabel(host){
 if(host.includes("eplus"))return "イープラス";
 if(host.includes("l-tike"))return "ローチケ";
 if(host.includes("pia"))return "チケットぴあ";
 if(host.includes("livepocket"))return "LivePocket";
 if(host.includes("tiget"))return "TIGET";
 if(host.includes("asobistage"))return "ASOBI STAGE";
 if(host.includes("tixplus")||host.includes("tickebo"))return "チケプラ";
 if(host.includes("teket"))return "teket";
 if(host.includes("zaiko"))return "ZAIKO";
 if(host.includes("passmarket"))return "PassMarket";
 if(host.includes("rakuten"))return "楽天チケット";
 return "チケット";
}
const searchDelay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let searchedEventCount=0,matchedTicketCount=0;
async function searchTicketLinks(event){
 if(!["LIVE","EVENT"].includes(event.category))return [];
 const groupText=(event.groups||[]).join(" ");
 const query=[`"${event.title}"`,groupText,eventDateTerms(event.date)[0],"チケット"].filter(Boolean).join(" ");
 try{
  const endpoint="https://www.bing.com/search?format=rss&q="+encodeURIComponent(query);
  const response=await fetch(endpoint,{headers:{"user-agent":"Mozilla/5.0 (compatible; KAWAII-DAYS/1.0)"},signal:AbortSignal.timeout(12000)});
  if(!response.ok){console.log("Bing search HTTP",response.status,event.title);return [];}
  const xml=await response.text(),$=cheerio.load(xml,{xmlMode:true}),results=[];
  $("item").each((_,item)=>{
   const title=$(item).find("title").first().text().trim();
   const description=$(item).find("description").first().text().replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").trim();
   const raw=$(item).find("link").first().text().trim();
   if(!raw)return;
   let parsed;try{parsed=new URL(raw);}catch{return;}
   if(!/^https?:$/.test(parsed.protocol)||!ticketHosts.test(parsed.hostname))return;
   const haystack=normalize(title+" "+description);
   const eventName=normalize(event.title);
   const titleScore=commonRun(eventName,haystack);
   const titleHit=titleScore>=Math.max(6,Math.min(14,Math.floor(eventName.length*0.45)));
   const dateHit=eventDateTerms(event.date).some(term=>haystack.includes(normalize(term)));
   const groupHit=(event.groups||[]).some(group=>haystack.includes(normalize(group)));
   if(!titleHit||!dateHit||(!groupHit&&titleScore<12))return;
   if(!results.some(x=>x.url===parsed.href))results.push({label:ticketPlatformLabel(parsed.hostname),url:parsed.href,source:"web-search",verifiedBy:"title+date"});
  });
  return results.slice(0,3);
 }catch(error){console.log("Ticket web search failed:",event.date,event.title,error.message);return [];}
}
const knownTicketLinks=[\n {date:"2027-02-28",title:"山内咲奈 BIRTHDAY LIVE 2027",label:"チケットぴあ",url:"https://t.pia.jp/pia/event/event.do?eventCd=2690200",status:"예매 가능"},
 {date:"2027-01-07",title:"奥田彩友 BIRTHDAY",label:"チケットぴあ",url:"https://t.pia.jp/pia/event/event.do?eventCd=2643526"},
 {date:"2027-01-19",title:"災害支援基金コンサート",label:"チケットぴあ",url:"https://t.pia.jp/pia/event/event.do?eventBundleCd=b2671791"},
 {date:"2027-01-23",title:"CUTIE STREET Live in Korea",label:"Melon Ticket Global",url:"https://tkglobal.melon.com/"},
 {date:"2027-01-30",title:"KAWAII LAB. 5th ANNIVERSARY",label:"チケットぴあ",url:"https://t.pia.jp/pia/event/event.do?eventBundleCd=b2672028"},
 {date:"2027-01-31",title:"KAWAII LAB. 5th ANNIVERSARY",label:"チケットぴあ",url:"https://t.pia.jp/pia/event/event.do?eventBundleCd=b2672028"}
];
for(const event of merged.filter(event=>["LIVE","EVENT"].includes(event.category))){
 const foundLinks=[];
 for(const source of event.sources){
  for(const link of await getTicketLinks(source)){
   if(!foundLinks.some(x=>x.url===link.url))foundLinks.push({...link,group:source.group});
  }
 }
 const searched=await searchTicketLinks(event);
 searchedEventCount++;
 matchedTicketCount+=searched.length;
 for(const link of searched)if(!foundLinks.some(x=>x.url===link.url))foundLinks.push(link);
 for(const link of knownTicketLinks.filter(x=>x.date===event.date&&event.title.includes(x.title)))if(!foundLinks.some(x=>x.url===link.url))foundLinks.push({...link,source:"verified-manual"});
 event.ticketLinks=foundLinks;
 if(searched.length)console.log("Found ticket search results:",event.date,event.title,searched.length);
 await searchDelay(900);
}
const events=merged.sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));
if(!events.length)throw new Error("No schedule events collected; keeping previous data.");
await fs.mkdir("data",{recursive:true});
await fs.writeFile("data/events.json",JSON.stringify(events,null,2)+"\n");
console.log("Collected",found.length,"schedule + official NEWS source entries into",events.length,"calendar events.");
console.log("Ticket web search:",searchedEventCount,"events checked;",matchedTicketCount,"matching links found.");
