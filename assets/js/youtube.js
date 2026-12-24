const GROUPS=[
 {name:"FRUITS ZIPPER",url:"https://www.youtube.com/@fruitszipper3040",id:"UCQG8tNnV4hKetLhMb4MopHQ",color:"#f5afc8",tint:"#fce8f0"},
 {name:"CANDY TUNE",url:"https://www.youtube.com/@candy_tune",id:"UCU0PgOXf0lxzVxN2TLzMJkw",color:"#f5c56b",tint:"#fff4d9"},
 {name:"SWEET STEADY",url:"https://www.youtube.com/@SWEET_STEADY",id:"UC5s_kUbxX3P1q6lmDgygD-w",color:"#a9dccb",tint:"#e5f5ef"},
 {name:"CUTIE STREET",url:"https://www.youtube.com/@cutie_street",id:"UCEz-AFAg3EUKsxraad1puQA",color:"#b8c7f2",tint:"#e9edfc"},
 {name:"MORE STAR",url:"https://www.youtube.com/@MORE_STAR1212",id:"UCBkLxz038AbxBA8CMw6o9oA",color:"#d6b8ea",tint:"#f2e8f8"}
];
const TYPES=[{id:"all",label:"전체"},{id:"mv",label:"뮤직비디오"},{id:"live",label:"라이브"},{id:"dance",label:"댄스"},{id:"shorts",label:"쇼츠"},{id:"behind",label:"비하인드"}];
let selected=new Set(GROUPS.map(g=>g.name)),type="all",videos=[],loading=false;
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderGroups(){$("video-groups").innerHTML=GROUPS.map(g=>'<button class="video-group '+(selected.has(g.name)?"active":"")+'" data-group="'+g.name+'" style="--group-color:'+g.color+';--group-tint:'+g.tint+'">'+g.name+'</button>').join("");}
function renderTypes(){$("video-types").innerHTML=TYPES.map(t=>'<button class="video-type '+(type===t.id?"active":"")+'" data-type="'+t.id+'">'+t.label+'</button>').join("");}
function videoId(v){const s=String(v.link||v.guid||"");return s.match(/[?&]v=([^&]+)/)?.[1]||s.match(/youtu\.be\/([^?&]+)/)?.[1]||String(v.guid||"").match(/yt:video:([^\s]+)/)?.[1]||"";}
function classify(v){const s=(v.title+" "+v.description).toLowerCase();if(/shorts|ショート|#shorts/.test(s))return"shorts";if(/dance practice|dance video|choreography|ダンスプラクティス|ダンス動画/.test(s))return"dance";if(/live|ライブ|live映像|初披露/.test(s))return"live";if(/behind|making|メイキング|裏側|密着|ビハインド/.test(s))return"behind";if(/\bmv\b|music video|ミュージックビデオ|〖mv〗|【mv】/.test(s))return"mv";return"other";}
function formatDate(s){const d=new Date(s);return Number.isNaN(d.getTime())?"":d.toLocaleDateString("ko-KR",{year:"numeric",month:"2-digit",day:"2-digit"});}
function visibleVideos(){return videos.filter(v=>selected.has(v.group)&&(type==="all"||classify(v)===type));}
function renderVideos(){
 const list=visibleVideos().sort((a,b)=>new Date(b.pubDate)-new Date(a.pubDate));
 $("feed-status").textContent=loading?"최신 영상 확인 중…":list.length+"개 표시 · 공식 채널 출처";
 if(!list.length){$("video-list").innerHTML='<div class="video-empty">표시할 공식 영상이 없어요.<br><span>다른 그룹이나 영상 종류를 선택해 보세요.</span></div>';return;}
 $("video-list").innerHTML=list.map(v=>{const id=videoId(v);const thumb=v.thumbnail||"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg";const group=GROUPS.find(g=>g.name===v.group);return '<article class="official-video-card" style="--card-color:'+group.color+';--card-tint:'+group.tint+'"><button class="video-thumb" data-play="'+esc(id)+'" aria-label="영상 재생: '+esc(v.title)+'"><img src="'+esc(thumb)+'" alt="" loading="lazy"><span class="play-mark">▶</span></button><div class="official-video-info"><span class="video-source">'+esc(v.group)+' · 공식</span><strong>'+esc(v.title)+'</strong><span class="video-date">'+formatDate(v.pubDate)+'</span><a href="'+esc(v.link)+'" target="_blank" rel="noopener">YouTube에서 보기 ↗</a></div></article>';}).join("");
}
async function loadVideos(){
 if(loading)return;loading=true;$("feed-status").textContent="공식 채널에서 영상 불러오는 중…";
 const results=await Promise.all(GROUPS.map(async g=>{
  const feed="https://www.youtube.com/feeds/videos.xml?channel_id="+g.id;
  const endpoint="https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(feed);
  try{const res=await fetch(endpoint,{cache:"no-store"});if(!res.ok)throw new Error("HTTP "+res.status);const data=await res.json();if(data.status!=="ok")throw new Error(data.message||"RSS error");return (data.items||[]).map(v=>({...v,group:g.name}));}
  catch(e){return {group:g.name,error:String(e)};}
 }));
 videos=results.flatMap(x=>Array.isArray(x)?x:[]);
 const failed=results.filter(x=>!Array.isArray(x));
 loading=false;renderVideos();
 if(failed.length){$("feed-status").textContent=videos.length+"개 표시 · 일부 채널 불러오기 실패";console.warn("Official feed errors",failed);}
}
function renderChannels(){$("channels").innerHTML=GROUPS.map(g=>'<a class="channel-card" href="'+g.url+'" target="_blank" rel="noopener" style="--card-color:'+g.color+';--card-tint:'+g.tint+'"><span><strong>'+g.name+'</strong><br><span>공식 유튜브 채널</span></span><span class="channel-arrow">↗</span></a>').join("");}
$("video-groups").addEventListener("click",e=>{const b=e.target.closest("[data-group]");if(!b)return;const n=b.dataset.group;selected.has(n)?selected.delete(n):selected.add(n);renderGroups();renderVideos();});
$("video-types").addEventListener("click",e=>{const b=e.target.closest("[data-type]");if(!b)return;type=b.dataset.type;renderTypes();renderVideos();});
$("video-list").addEventListener("click",e=>{const b=e.target.closest("[data-play]");if(!b)return;const id=b.dataset.play;if(!id)return;const frame=document.createElement("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id)+"?autoplay=1";frame.title="YouTube video player";frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";frame.allowFullscreen=true;b.replaceWith(frame);});
$("refresh-videos").addEventListener("click",loadVideos);
$("random-video").addEventListener("click",()=>{const list=visibleVideos();if(!list.length){alert("먼저 공식 영상을 불러오거나 다른 필터를 선택해 주세요.");return;}const v=list[Math.floor(Math.random()*list.length)];const id=videoId(v);if(id)window.open("https://www.youtube.com/watch?v="+id,"_blank","noopener");});
renderGroups();renderTypes();renderChannels();loadVideos();