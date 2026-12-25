const GROUPS=["FRUITS ZIPPER","CANDY TUNE","SWEET STEADY","CUTIE STREET","MORE STAR"];
const groupIndex=g=>GROUPS.indexOf(g);
const NOTE_KEY="kawaii-days-notes-v1";
const FAVORITE_KEY="kawaii-days-favorites-v1";
const BIRTHDAY_THEME_KEY="kawaii-days-birthday-theme-v1";
const OSHI_THEME_KEY="kawaii-days-oshi-theme-v1";
const OSHI_MEMBER_KEY="kawaii-days-oshi-member-v1";
let oshiThemeEnabled=false,oshiMember="";
try{oshiThemeEnabled=localStorage.getItem(OSHI_THEME_KEY)==="on";oshiMember=localStorage.getItem(OSHI_MEMBER_KEY)||"";}catch(e){}
let birthdayThemeEnabled=true;try{birthdayThemeEnabled=localStorage.getItem(BIRTHDAY_THEME_KEY)!=="off";}catch(e){}
if(oshiThemeEnabled&&birthdayThemeEnabled)birthdayThemeEnabled=false;
let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem(FAVORITE_KEY)||"[]"));}catch(e){favorites=new Set();}
let favoritesOnly=false,oshiGroupOnly=false;
const eventKey=e=>String(e.date||"")+"|"+String(e.title||"").normalize("NFKC").replace(/\s+/g," ").trim();
function saveFavorites(){try{localStorage.setItem(FAVORITE_KEY,JSON.stringify([...favorites]));}catch(e){}}
let notes={};try{notes=JSON.parse(localStorage.getItem(NOTE_KEY)||"{}");if(!notes||typeof notes!=="object"||Array.isArray(notes))notes={};}catch(e){notes={};}
let selected=new Set(GROUPS);let cursor=new Date();cursor.setDate(1);let chosen=new Date();let all=[];
const $=id=>document.getElementById(id);const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
function saveNote(){const key=iso(chosen),value=$("day-note").value;if(value.trim())notes[key]=value;else delete notes[key];try{localStorage.setItem(NOTE_KEY,JSON.stringify(notes));$("note-status").textContent="저장됨 · 이 기기에 보관돼요.";}catch(e){$("note-status").textContent="저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.";}}
function renderNote(){$("day-note").value=notes[iso(chosen)]||"";$("note-status").textContent="이 기기에 자동 저장돼요.";}

const ANNIVERSARY_GROUPS=GROUPS;
let anniversaries=[];
let anniversaryPage=0;
const ANNIVERSARIES_PER_PAGE=5;
function nextAnniversary(item,now=new Date()){
 const baseYear=now.getFullYear();
 for(let y=baseYear;y<=baseYear+8;y++){
  const d=new Date(y,item.month-1,item.day,0,0,0,0);
  if(d.getMonth()!==item.month-1||d.getDate()!==item.day)continue;
  const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const diff=Math.round((d-today)/86400000);
  if(diff>=0)return {date:d,diff};
 }
 return null;
}
function applyBirthdayTheme(){
 const today=new Date();
 const todaysBirthdays=anniversaries.filter(a=>a.type==="birthday"&&a.month===today.getMonth()+1&&a.day===today.getDate()&&selected.has(a.group));
 const birthdayActive=birthdayThemeEnabled&&todaysBirthdays.length>0;
 const oshi=anniversaries.find(a=>a.type==="birthday"&&a.group+"|"+a.name===oshiMember);
 const oshiActive=!birthdayActive&&oshiThemeEnabled&&!!oshi;
 const activeItem=birthdayActive?([...todaysBirthdays].sort((a,b)=>GROUPS.indexOf(a.group)-GROUPS.indexOf(b.group)||a.name.localeCompare(b.name))[0]):(oshiActive?oshi:null);
 const root=document.documentElement,body=document.body;
 const valid=c=>/^#[0-9a-f]{6}$/i.test(c||"");
 const activeColor=activeItem&&valid(activeItem.color)?activeItem.color:"";
 const selectedColor=oshi&&valid(oshi.color)?oshi.color:"";
 // Active palette and selected-member pale identity are deliberately separate.
 ["--birthday-theme-color","--birthday-theme-tint","--theme-strong","--theme-tint","--theme-border","--selected-member-color","--selected-member-tint","--selected-member-border"].forEach(k=>root.style.removeProperty(k));
 if(activeColor){
  root.style.setProperty("--birthday-theme-color",activeColor);
  root.style.setProperty("--birthday-theme-tint",activeColor+"20");
  root.style.setProperty("--theme-strong",activeColor);
  root.style.setProperty("--theme-tint",activeColor+"20");
  root.style.setProperty("--theme-border",activeColor+"80");
 }
 if(selectedColor){
  root.style.setProperty("--selected-member-color",selectedColor);
  root.style.setProperty("--selected-member-tint",selectedColor+"20");
  root.style.setProperty("--selected-member-border",selectedColor+"80");
 }
 body.classList.toggle("birthday-theme",birthdayActive);
 body.classList.toggle("oshi-theme",oshiActive);
 body.classList.toggle("member-theme-muted",!birthdayActive&&!oshiActive&&!!selectedColor);
 if(birthdayActive)body.dataset.birthdayNames=todaysBirthdays.map(a=>a.name).join(", ");else delete body.dataset.birthdayNames;
 const birthdayButton=$("birthday-theme-toggle");
 if(birthdayButton){
  birthdayButton.setAttribute("aria-pressed",String(birthdayThemeEnabled));
  birthdayButton.classList.toggle("active",birthdayActive);
  birthdayButton.textContent=birthdayThemeEnabled?"🎂 생일 테마 ON":"🎂 생일 테마 OFF";
  birthdayButton.title=todaysBirthdays.length?(birthdayThemeEnabled?"오늘 생일: "+todaysBirthdays.map(a=>a.name).join(", "):"오늘 생일 테마가 꺼져 있어요"):"생일 당일 멤버 상징색으로 사이트 테마를 바꿔요";
 }
 const oshiFilterButton=$("oshi-filter-toggle");
 if(oshiFilterButton){
  oshiFilterButton.disabled=!oshi;
  oshiFilterButton.classList.toggle("active",oshiGroupOnly);
  oshiFilterButton.setAttribute("aria-pressed",String(oshiGroupOnly));
  oshiFilterButton.textContent=oshiGroupOnly?"♥ "+oshi.group+" 일정 보는 중":"♡ 오시만 보기";
  oshiFilterButton.title=oshi?oshi.group+" 일정만 표시":"먼저 대표 오시를 선택해 주세요";
 }
 const oshiButton=$("oshi-theme-toggle");
 if(oshiButton){
  oshiButton.disabled=!oshi;
  oshiButton.setAttribute("aria-pressed",String(oshiThemeEnabled));
  oshiButton.classList.toggle("active",oshiThemeEnabled);
  oshiButton.textContent=oshiThemeEnabled?"💗 오시 테마 ON":"💗 오시 테마 OFF";
  oshiButton.title=oshi?oshi.group+" · "+oshi.name+" 테마":"먼저 대표 오시를 선택해 주세요";
 }
}
function initOshiTheme(){
 const select=$("oshi-member-select"),button=$("oshi-theme-toggle");
 if(!select||!button)return;
 const members=anniversaries.filter(a=>a.type==="birthday").sort((a,b)=>a.year-b.year||a.month-b.month||a.day-b.day);
 select.innerHTML='<option value="">멤버 선택</option>'+GROUPS.map(group=>{
  const opts=members.filter(a=>a.group===group).map(a=>'<option value="'+escapeHtml(a.group+"|"+a.name)+'">'+escapeHtml(a.name)+'</option>').join("");
  return opts?'<optgroup label="'+escapeHtml(group)+'">'+opts+'</optgroup>':"";
 }).join("");
 if(members.some(a=>a.group+"|"+a.name===oshiMember))select.value=oshiMember;else oshiMember="";
 select.addEventListener("change",()=>{
  oshiMember=select.value;oshiThemeEnabled=!!oshiMember&&oshiThemeEnabled;
  try{localStorage.setItem(OSHI_MEMBER_KEY,oshiMember);}catch(e){}
  if(oshiGroupOnly){renderCalendar();renderEvents();renderAnniversaries();}
  applyBirthdayTheme();
 });
 button.addEventListener("click",()=>{
  if(!oshiMember)return;
  oshiThemeEnabled=!oshiThemeEnabled;
  if(oshiThemeEnabled){birthdayThemeEnabled=false;try{localStorage.setItem(BIRTHDAY_THEME_KEY,"off");}catch(e){}}
  try{localStorage.setItem(OSHI_THEME_KEY,oshiThemeEnabled?"on":"off");}catch(e){}
  applyBirthdayTheme();
 });
}

function initBirthdayThemeToggle(){
 const button=$("birthday-theme-toggle");if(!button)return;
 button.addEventListener("click",()=>{
  birthdayThemeEnabled=!birthdayThemeEnabled;
  if(birthdayThemeEnabled){oshiThemeEnabled=false;try{localStorage.setItem(OSHI_THEME_KEY,"off");}catch(e){}}
  try{localStorage.setItem(BIRTHDAY_THEME_KEY,birthdayThemeEnabled?"on":"off");}catch(e){}
  applyBirthdayTheme();
 });
}
function renderAnniversaries(){
 const host=$("anniversaries");if(!host)return;
 const now=new Date();
 const items=anniversaries.filter(x=>selected.has(x.group)).map(x=>({...x,next:nextAnniversary(x,now)})).filter(x=>x.next).sort((a,b)=>a.next.diff-b.next.diff||a.group.localeCompare(b.group)||a.name.localeCompare(b.name));
 const pages=Math.max(1,Math.ceil(items.length/ANNIVERSARIES_PER_PAGE));
 anniversaryPage=Math.min(anniversaryPage,pages-1);
 const visibleItems=items.slice(anniversaryPage*ANNIVERSARIES_PER_PAGE,(anniversaryPage+1)*ANNIVERSARIES_PER_PAGE);
 host.innerHTML=visibleItems.map(x=>{
  const date=(x.next.date.getMonth()+1)+"."+String(x.next.date.getDate()).padStart(2,"0");
  const dday=x.next.diff===0?"TODAY!":"D-"+x.next.diff;
  const kind=x.type==="birthday"?"BIRTHDAY":"DEBUT";
  const color=x.type==="birthday"&&/^#[0-9a-f]{6}$/i.test(x.color||"")?x.color:null;
  const style=color?' style="--member-color:'+color+';--member-tint:'+color+'22"':"";
  return '<a class="anniversary-card '+(x.type==="debut"?"debut-card":"")+(color?" birthday-card":"")+'"'+style+' href="'+escapeHtml(x.source)+'" target="_blank" rel="noopener"><span class="anniversary-kind">'+kind+'</span><strong>'+escapeHtml(x.name)+'</strong><span class="anniversary-meta">'+escapeHtml(x.group)+' · '+date+'</span><span class="anniversary-dday">'+dday+'</span></a>';
 }).join("")||'<p class="anniversary-empty">선택한 그룹의 예정된 기념일이 없어요.</p>';
 const nav=$("anniversary-nav");
 if(nav){
  nav.innerHTML='<button type="button" id="anniversary-prev" '+(anniversaryPage===0?"disabled":"")+' aria-label="이전 기념일">‹</button><span>'+(anniversaryPage+1)+' / '+pages+'</span><button type="button" id="anniversary-next" '+(anniversaryPage>=pages-1?"disabled":"")+' aria-label="다음 기념일">›</button>';
  const prev=$("anniversary-prev"),next=$("anniversary-next");
  if(prev)prev.onclick=()=>{if(anniversaryPage>0){anniversaryPage--;renderAnniversaries();}};
  if(next)next.onclick=()=>{if(anniversaryPage<pages-1){anniversaryPage++;renderAnniversaries();}};
 }
}

function renderGroups(){
 $("groups").innerHTML='<button class="favorite-filter" id="oshi-filter-toggle" type="button" aria-pressed="false" disabled>♡ 오시만 보기</button><button class="favorite-filter" id="favorites-toggle" type="button" aria-pressed="false">☆ 즐겨찾기만 보기</button>'+GROUPS.map((g,i)=>'<button class="group g'+i+' active" data-group="'+g+'">'+g+'</button>').join("");
 $("groups").addEventListener("click",e=>{
  if(e.target.closest("#oshi-filter-toggle")){
   const oshi=anniversaries.find(a=>a.type==="birthday"&&a.group+"|"+a.name===oshiMember);if(!oshi)return;
   oshiGroupOnly=!oshiGroupOnly;const b=$("oshi-filter-toggle");b.classList.toggle("active",oshiGroupOnly);b.setAttribute("aria-pressed",String(oshiGroupOnly));b.textContent=oshiGroupOnly?"♥ "+oshi.group+" 일정 보는 중":"♡ 오시만 보기";renderCalendar();renderEvents();return;
  }
  if(e.target.closest("#favorites-toggle")){
   favoritesOnly=!favoritesOnly;const b=$("favorites-toggle");b.classList.toggle("active",favoritesOnly);b.setAttribute("aria-pressed",String(favoritesOnly));b.textContent=favoritesOnly?"★ 즐겨찾기 보는 중":"☆ 즐겨찾기만 보기";renderCalendar();renderEvents();return;
  }
  const b=e.target.closest("[data-group]");if(!b)return;const g=b.dataset.group;selected.has(g)?selected.delete(g):selected.add(g);anniversaryPage=0;b.classList.toggle("active",selected.has(g));applyBirthdayTheme();renderCalendar();renderEvents();renderAnniversaries();
 });
}
function visible(){const oshi=anniversaries.find(a=>a.type==="birthday"&&a.group+"|"+a.name===oshiMember);return all.map(e=>({...e,groups:(e.groups||[]).filter(g=>oshiGroupOnly?(!!oshi&&g===oshi.group):selected.has(g)),sources:(e.sources||[{group:(e.groups||[])[0],url:e.url,title:e.title}]).filter(s=>oshiGroupOnly?(!!oshi&&s.group===oshi.group):selected.has(s.group))})).filter(e=>e.groups.length&&(!favoritesOnly||favorites.has(eventKey(e))));}
function renderCalendar(){
 const y=cursor.getFullYear(),m=cursor.getMonth(),todayKey=iso(new Date());
 $("month").textContent=y+"년 "+(m+1)+"월";
 const first=new Date(y,m,1),start=new Date(y,m,1-first.getDay()),days=[];
 for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);days.push(d);}
 const events=visible();
 $("calendar").innerHTML=days.map(d=>{
  const key=iso(d),items=events.filter(e=>e.date===key),dayGroups=[...new Set(items.flatMap(e=>e.groups))],hasTicket=items.some(e=>(e.ticketLinks||[]).length>0);
  const birthdayItems=anniversaries.filter(a=>a.type==="birthday"&&a.month===d.getMonth()+1&&a.day===d.getDate()&&selected.has(a.group));
  const birthdayColors=birthdayItems.map(a=>a.color).filter(c=>/^#[0-9a-f]{6}$/i.test(c||""));
  const birthdayStyle=birthdayColors.length?' style="--birthday-color:'+birthdayColors[0]+'"':"";
  const birthdayMarkup=birthdayItems.map(a=>'<span class="birthday-day-mark" style="--member-color:'+(/^#[0-9a-f]{6}$/i.test(a.color||"")?a.color:"#d98bab")+'" title="'+escapeHtml(a.group+" · "+a.name)+'">🎂 '+escapeHtml(a.name)+'</span>').join("");
  return '<button class="day '+(d.getMonth()!==m?'muted ':'')+(key===todayKey?'today ':'')+(key===iso(chosen)?'selected ':'')+(birthdayItems.length?'has-birthday':'')+'"'+birthdayStyle+' data-date="'+key+'" aria-label="'+key+(items.length?', 일정 '+items.length+'개':'')+(birthdayItems.length?', 생일: '+birthdayItems.map(a=>a.name).join(", "):'')+(hasTicket?', 티켓 예매 링크 있음':'')+'"><span class="daynum">'+d.getDate()+'</span>'+birthdayMarkup+'<span class="dotline">'+dayGroups.slice(0,5).map(g=>{const gi=groupIndex(g);return '<i class="dot '+(gi>=0?'g'+gi:'')+'"></i>';}).join("")+'</span>'+(hasTicket?'<span class="ticket-day-mark">티켓</span>':'')+(items.length?'<span class="more">'+items.length+'개</span>':'')+(notes[key]?' <span class="note-mark" title="메모 있음">✎</span>':'')+'</button>';
 }).join("");
 $("calendar").onclick=e=>{const b=e.target.closest("[data-date]");if(!b)return;chosen=new Date(b.dataset.date+"T12:00:00");cursor=new Date(chosen.getFullYear(),chosen.getMonth(),1);$("date-jump").value=iso(chosen);renderCalendar();renderEvents();};
}

function renderEvents(){
 const key=iso(chosen),items=visible().filter(e=>e.date===key);
 $("selected-date").textContent=chosen.getFullYear()+"년 "+(chosen.getMonth()+1)+"월 "+chosen.getDate()+"일";
 $("count").textContent=items.length+"개 행사";
 $("events").innerHTML=items.length?items.map(e=>{
  const sources=e.sources||[{group:(e.groups||[])[0],url:e.url,title:e.title}],fav=favorites.has(eventKey(e));
  const official=sources.map(s=>'<a class="event-group-link official-link" href="'+escapeHtml(s.url||e.url||"#")+'" target="_blank" rel="noopener">'+escapeHtml(s.group||"공식")+' 공식 사이트 ↗</a>').join("");
  const tickets=(e.ticketLinks||[]).map(t=>'<span class="ticket-entry">'+(t.status?'<span class="ticket-status '+(t.status==="예매 가능"?"available":t.status==="매진"?"soldout":t.status==="예매 예정"?"upcoming":"unknown")+'">'+escapeHtml(t.status)+'</span>':'')+'<a class="event-group-link ticket-link" href="'+escapeHtml(t.url)+'" target="_blank" rel="noopener">티켓 예매 · '+escapeHtml(t.label||"바로가기")+' ↗</a></span>').join("");
  return '<article class="event"><button class="favorite-button'+(fav?' active':'')+'" data-favorite="'+escapeHtml(eventKey(e))+'" type="button" aria-label="'+(fav?'즐겨찾기 해제':'즐겨찾기 등록')+'">'+(fav?'★':'☆')+'</button><div class="event-main"><div class="event-title">'+escapeHtml(e.title)+'</div><div class="event-meta">'+escapeHtml(e.category)+'</div><div class="event-links">'+official+tickets+'</div></div></article>';
 }).join(""):'<p class="empty">'+(favoritesOnly?'즐겨찾기한 일정이 없어요. 일정 옆 ☆를 눌러 등록해 보세요.':'등록된 일정이 없어요.')+'</p>';
 renderNote();
}
$("events").addEventListener("click",e=>{const b=e.target.closest("[data-favorite]");if(!b)return;const key=b.dataset.favorite;favorites.has(key)?favorites.delete(key):favorites.add(key);saveFavorites();renderCalendar();renderEvents();});
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("day-note").addEventListener("input",()=>{saveNote();renderCalendar();});
$("clear-note").addEventListener("click",()=>{$("day-note").value="";saveNote();renderCalendar();});
$("prev").onclick=()=>{cursor.setMonth(cursor.getMonth()-1);renderCalendar();};$("next").onclick=()=>{cursor.setMonth(cursor.getMonth()+1);renderCalendar();};
$("today").onclick=()=>{chosen=new Date();cursor=new Date(chosen.getFullYear(),chosen.getMonth(),1);renderCalendar();renderEvents();$("date-jump").value=iso(chosen);};
$("date-jump").addEventListener("change",e=>{if(!e.target.value)return;chosen=new Date(e.target.value+"T12:00:00");cursor=new Date(chosen.getFullYear(),chosen.getMonth(),1);renderCalendar();renderEvents();});
async function init(){renderGroups();initBirthdayThemeToggle();try{const r=await fetch("data/events.json",{cache:"no-store"});all=await r.json();}catch(e){all=[];}try{const r=await fetch("data/anniversaries.json",{cache:"no-store"});anniversaries=await r.json();}catch(e){anniversaries=[];}initOshiTheme();applyBirthdayTheme();renderCalendar();renderEvents();renderAnniversaries();$("date-jump").value=iso(chosen);}init();


// Measure the actual wrapped header height so fixed page views never overlap it.
(()=>{
 const header=document.querySelector('body.integrated-page>header.top');
 if(!header)return;
 const sync=()=>{const height=Math.ceil(header.getBoundingClientRect().height);if(height>0)document.documentElement.style.setProperty('--header-h',height+'px');};
 sync();
 if('ResizeObserver' in window){const observer=new ResizeObserver(sync);observer.observe(header);}
 window.addEventListener('resize',sync,{passive:true});
})();
