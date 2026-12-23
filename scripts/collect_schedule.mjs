import fs from "node:fs/promises";
import * as cheerio from "cheerio";
const groups=[
{name:"FRUITS ZIPPER",base:"https://fruitszipper.asobisystem.com/live_information/schedule/list/"},
{name:"CANDY TUNE",base:"https://candytune.asobisystem.com/live_information/schedule/list/"},
{name:"SWEET STEADY",base:"https://sweetsteady.asobisystem.com/live_information/schedule/list/"},
{name:"CUTIE STREET",base:"https://cutiestreet.asobisystem.com/live_information/schedule/list/"},
{name:"MORE STAR",base:"https://morestar.asobisystem.com/live_information/schedule/list/"}
];
const now=new Date();const months=[new Date(now.getFullYear(),now.getMonth(),1),new Date(now.getFullYear(),now.getMonth()+1,1)];const found=new Map();
for(const group of groups){for(const month of months){const year=month.getFullYear(),m=month.getMonth()+1,url=group.base+"?viewMode=default&year="+year+"&month="+m;
try{const response=await fetch(url,{headers:{"user-agent":"KAWAII-DAYS schedule collector/1.0"}});if(!response.ok)throw new Error("HTTP "+response.status);const html=await response.text();const $=cheerio.load(html);
$("a").each((_,a)=>{const titleText=$(a).text().replace(/\s+/g," ").trim();const match=titleText.match(/^(\d{1,2})\s+(\d{1,2})\s+\[[A-Z]{3}\]\s+(LIVE|EVENT|TV|RADIO|MAGAZINE|WEB|OTHER)\s+(.+)$/i);if(!match)return;const [,mm,dd,cat,title]=match;const date=new Date(Number(year),Number(mm)-1,Number(dd));if(date.getMonth()!==Number(mm)-1)return;const href=$(a).attr("href");const eventUrl=href?new URL(href,url).href:url;const key=date.toISOString().slice(0,10)+"|"+title.trim().toLowerCase();const prev=found.get(key);if(prev){if(!prev.groups.includes(group.name))prev.groups.push(group.name);}else found.set(key,{date:date.toISOString().slice(0,10),title:title.trim(),category:cat.toUpperCase(),groups:[group.name],url:eventUrl,venue:""});});
}catch(error){console.error(group.name,year,m,error.message);}}
}
const events=[...found.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));if(!events.length)throw new Error("No schedule events collected; keeping previous data.");await fs.mkdir("data",{recursive:true});await fs.writeFile("data/events.json",JSON.stringify(events,null,2)+"\n");console.log("Collected",events.length,"events.");