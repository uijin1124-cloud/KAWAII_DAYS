const GROUPS=["FRUITS ZIPPER","CANDY TUNE","SWEET STEADY","CUTIE STREET","MORE STAR"];
const groupIndex=g=>GROUPS.indexOf(g);
const NOTE_KEY="kawaii-days-notes-v1";
const FAVORITE_KEY="kawaii-days-favorites-v1";
let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem(FAVORITE_KEY)||"[]"));}catch(e){favorites=new Set();}
let favoritesOnly=false;
const eventKey=e=>String(e.date||"")+"|"+String(e.title||"").normalize("NFKC").replace(/\s+/g," ").trim();
function saveFavorites(){try{localStorage.setItem(FAVORITE_KEY,JSON.stringify([...favorites]));}catch(e){}}
let notes={};try{notes=JSON.parse(localStorage.getItem(NOTE_KEY)||"{}");if(!notes||typeof notes!=="object"||Array.isArray(notes))notes={};}catch(e){notes={};}
let selected=new Set(GROUPS);let cursor=new Date();cursor.setDate(1);let chosen=new Date();let all=[];
const $=id=>document.getElementById(id);const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
function saveNote(){const key=iso(chosen),value=$("day-note").value;if(value.trim())notes[key]=value;else delete notes[key];try{localStorage.setItem(NOTE_KEY,JSON.stringify(notes));$("note-status").textContent="저장됨 · 이 기기에 보관돼요.";}catch(e){$("note-status").textContent="저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.";}}
function renderNote(){$("day-note").value=notes[iso(chosen)]||"";$("note-status").textContent="이 기기에 자동 저장돼요.";}
function renderGroups(){$("groups").innerHTML='<button class="favorite-filter" id="favorites-toggle" type="button" aria-pressed="false">♡ 오시만 보기</button>'+GROUPS.map((g,i)=>'<button class="group g'+i+' active" data-group="'+g+'">'+g+'</button>').join("");$("groups").addEventListener("click",e=>{if(e.target.closest("#favorites-toggle")){favoritesOnly=!favoritesOnly;const b=$("favorites-toggle");b.classList.toggle("active",favoritesOnly);b.setAttribute("aria-pressed",String(favoritesOnly));b.textContent=favoritesOnly?"♥ 오시만 보는 중":"♡ 오시만 보기";renderCalendar();renderEvents();return;}const b=e.target.closest("[data-group]");if(!b)return;const g=b.dataset.group;selected.has(g)?selected.delete(g):selected.add(g);b.classList.toggle("active",selected.has(g));renderCalendar();renderEvents();});}
function visible(){return all.map(e=>({...e,groups:(e.groups||[]).filter(g=>selected.has(g)),sources:(e.sources||[{group:(e.groups||[])[0],url:e.url,title:e.title}]).filter(s=>selected.has(s.group))})).filter(e=>e.groups.length&&(!favoritesOnly||favorites.has(eventKey(e))));}
function renderCalendar(){const y=cursor.getFullYear(),m=cursor.getMonth(),todayKey=iso(new Date());$("month").textContent=y+"년 "+(m+1)+"월";const first=new Date(y,m,1),start=new Date(y,m,1-first.getDay()),days=[];for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);days.push(d);}const events=visible();$("calendar").innerHTML=days.map(d=>{const key=iso(d),items=events.filter(e=>e.date===key),dayGroups=[...new Set(items.flatMap(e=>e.groups))],statuses=items.flatMap(e=>(e.ticketLinks||[]).map(t=>t.status)).filter(Boolean),status=statuses.includes("예매 가능")?"예매 가능":statuses.includes("예매 예정")?"예매 예정":statuses.includes("매진")?"매진":statuses.includes("예매 종료")?"예매 종료":"";return '<button class="day '+(d.getMonth()!==m?'muted ':'')+(key===todayKey?'today ':'')+(key===iso(chosen)?'selected':'')+'" data-date="'+key+'" aria-label="'+key+(items.length?', 일정 '+items.length+'개':'')+(status?', 티켓 '+status:'')+'"><span class="daynum">'+d.getDate()+'</span><span class="dotline">'+dayGroups.slice(0,5).map(g=>{const gi=groupIndex(g);return '<i class="dot '+(gi>=0?'g'+gi:'')+'"></i>';}).join("")+'</span>'+(status?'<span class="ticket-day-mark '+(status==="예매 가능"?"available":status==="예매 예정"?"upcoming":status==="매진"?"soldout":"ended")+'">'+(status==="예매 가능"?"예매가능":status==="예매 예정"?"예매예정":status)+'</span>':'')+(items.length?'<span class="more">'+items.length+'개</span>':'')+(notes[key]?' <span class="note-mark" title="메모 있음">✎</span>':'')+'</button>';}).join("");$("calendar").onclick=e=>{const b=e.target.closest("[data-date]");if(!b)return;chosen=new Date(b.dataset.date+"T12:00:00");cursor=new Date(chosen.getFullYear(),chosen.getMonth(),1);$("date-jump").value=iso(chosen);renderCalendar();renderEvents();};}

function renderEvents(){
 const key=iso(chosen),items=visible().filter(e=>e.date===key);
 $("selected-date").textContent=chosen.getFullYear()+"년 "+(chosen.getMonth()+1)+"월 "+chosen.getDate()+"일";
 $("count").textContent=items.length+"개 행사";
 $("events").innerHTML=items.length?items.map(e=>{
  const sources=e.sources||[{group:(e.groups||[])[0],url:e.url,title:e.title}],fav=favorites.has(eventKey(e));
  const official=sources.map(s=>'<a class="event-group-link official-link" href="'+escapeHtml(s.url||e.url||"#")+'" target="_blank" rel="noopener">'+escapeHtml(s.group||"공식")+' 공식 사이트 ↗</a>').join("");
  const tickets=(e.ticketLinks||[]).map(t=>'<span class="ticket-entry">'+(t.status?'<span class="ticket-status '+(t.status==="예매 가능"?"available":t.status==="매진"?"soldout":t.status==="예매 예정"?"upcoming":"unknown")+'">'+escapeHtml(t.status)+'</span>':'')+'<a class="event-group-link ticket-link" href="'+escapeHtml(t.url)+'" target="_blank" rel="noopener">티켓 예매 · '+escapeHtml(t.label||"바로가기")+' ↗</a></span>').join("");
  return '<article class="event"><button class="favorite-button'+(fav?' active':'')+'" data-favorite="'+escapeHtml(eventKey(e))+'" type="button" aria-label="'+(fav?'즐겨찾기 해제':'오시 일정으로 등록')+'">'+(fav?'♥':'♡')+'</button><div class="event-main"><div class="event-title">'+escapeHtml(e.title)+'</div><div class="event-meta">'+escapeHtml(e.category)+'</div><div class="event-links">'+official+tickets+'</div></div></article>';
 }).join(""):'<p class="empty">'+(favoritesOnly?'오시로 등록한 일정이 없어요. 일정 옆 ♡를 눌러 등록해 보세요.':'등록된 일정이 없어요.')+'</p>';
 renderNote();
}
$("events").addEventListener("click",e=>{const b=e.target.closest("[data-favorite]");if(!b)return;const key=b.dataset.favorite;favorites.has(key)?favorites.delete(key):favorites.add(key);saveFavorites();renderCalendar();renderEvents();});
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("day-note").addEventListener("input",()=>{saveNote();renderCalendar();});
$("clear-note").addEventListener("click",()=>{$("day-note").value="";saveNote();renderCalendar();});
$("prev").onclick=()=>{cursor.setMonth(cursor.getMonth()-1);renderCalendar();};$("next").onclick=()=>{cursor.setMonth(cursor.getMonth()+1);renderCalendar();};
$("today").onclick=()=>{chosen=new Date();cursor=new Date(chosen.getFullYear(),chosen.getMonth(),1);renderCalendar();renderEvents();$("date-jump").value=iso(chosen);};
$("date-jump").addEventListener("change",e=>{if(!e.target.value)return;chosen=new Date(e.target.value+"T12:00:00");cursor=new Date(chosen.getFullYear(),chosen.getMonth(),1);renderCalendar();renderEvents();});
async function init(){renderGroups();try{const r=await fetch("data/events.json",{cache:"no-store"});all=await r.json();}catch(e){all=[];}renderCalendar();renderEvents();$("date-jump").value=iso(chosen);}init();
