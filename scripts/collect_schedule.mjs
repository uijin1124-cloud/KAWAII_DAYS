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
const ticketHosts=/(^|\\.)((eplus\\.jp)|(l-tike\\.com)|(pia\\.jp)|(t\\.pia\\.jp)|(livepocket\\.jp)|(tiget\\.net)|(asobistage\\.com)|(tixplus\\.jp)|(ticket\\.tickebo\\.jp)|(ticket\\.rakuten\\.co\\.jp)|(teket\\.jp)|(zaiko\\.io)|(passmarket\\.yahoo\\.co\\.jp)|(cnplayguide\\.com)|(ticket\\.dmm\\.com))$/i;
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
    const label=$(a).text().replace(/\\s+/g," ").trim()||parsed.hostname;
    if(!links.some(x=>x.url===parsed.href))links.push({label:label.slice(0,60),url:parsed.href});
   });
   return links;
  }catch{return [];}
 })();
 ticketCache.set(source.url,task);return task;
}
for(const event of merged){
 const foundLinks=[];
 for(const source of event.sources){
  for(const link of await getTicketLinks(source)){
   if(!foundLinks.some(x=>x.url===link.url))foundLinks.push({...link,group:source.group});
  }
 }
 event.ticketLinks=foundLinks;
}
const events=merged.sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));
if(!events.length)throw new Error("No schedule events collected; keeping previous data.");
await fs.mkdir("data",{recursive:true});
await fs.writeFile("data/events.json",JSON.stringify(events,null,2)+"\n");
console.log("Collected",found.length,"source entries into",events.length,"calendar events.");
