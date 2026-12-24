const GROUPS=[
 {name:"FRUITS ZIPPER",url:"https://www.youtube.com/@fruitszipper3040",id:"UCQG8tNnV4hKetLhMb4MopHQ",color:"#f5afc8",tint:"#fce8f0"},
 {name:"CANDY TUNE",url:"https://www.youtube.com/@candy_tune",id:"UCU0PgOXf0lxzVxN2TLzMJkw",color:"#f5c56b",tint:"#fff4d9"},
 {name:"SWEET STEADY",url:"https://www.youtube.com/@SWEET_STEADY",id:"UC5s_kUbxX3P1q6lmDgygD-w",color:"#a9dccb",tint:"#e5f5ef"},
 {name:"CUTIE STREET",url:"https://www.youtube.com/@cutie_street",id:"UCEz-AFAg3EUKsxraad1puQA",color:"#b8c7f2",tint:"#e9edfc"},
 {name:"MORE STAR",url:"https://www.youtube.com/@MORE_STAR1212",id:"UCBkLxz038AbxBA8CMw6o9oA",color:"#d6b8ea",tint:"#f2e8f8"}
];
let selected=new Set(GROUPS.map(g=>g.name)),videos=[],loading=false;
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function renderGroups(){$("video-groups").innerHTML=GROUPS.map(g=>'<button class="video-group '+(selected.has(g.name)?"active":"")+'" data-group="'+g.name+'" style="--group-color:'+g.color+';--group-tint:'+g.tint+'">'+g.name+'</button>').join("");}
function visibleVideos(){return shuffle(videos.filter(v=>selected.has(v.group)));}
function renderVideos(){
 const list=visibleVideos();
 $("feed-status").textContent=loading?"공식 영상 목록 불러오는 중…":list.length+"개 표시 · 과거 영상 포함 · 랜덤 정렬";
 if(!list.length){$("video-list").innerHTML='<div class="video-empty">표시할 공식 영상이 없어요.<br><span>영상 보관함이 준비되면 여기에 표시돼요.</span></div>';return;}
 $("video-list").innerHTML=list.map(v=>{const group=GROUPS.find(g=>g.name===v.group);return '<article class="official-video-card" style="--card-color:'+group.color+';--card-tint:'+group.tint+'"><button class="video-thumb" data-play="'+esc(v.id)+'" aria-label="영상 재생: '+esc(v.title)+'"><img src="'+esc(v.thumbnail||"https://i.ytimg.com/vi/"+v.id+"/hqdefault.jpg")+'" alt="" loading="lazy"><span class="play-mark">▶</span></button><div class="official-video-info"><span class="video-source">'+esc(v.group)+' · 공식</span><strong>'+esc(v.title)+'</strong><span class="video-date">'+(v.pubDate?new Date(v.pubDate).toLocaleDateString("ko-KR"):"")+'</span><a href="'+esc(v.link)+'" target="_blank" rel="noopener">YouTube에서 보기 ↗</a></div></article>';}).join("");
}
async function loadVideos(){
 if(loading)return;loading=true;$("feed-status").textContent="저장된 공식 영상 보관함 불러오는 중…";
 try{
  const response=await fetch("data/youtube-videos.json?ts="+Date.now(),{cache:"no-store"});
  if(!response.ok)throw new Error("archive not found");
  const data=await response.json();videos=Array.isArray(data.videos)?data.videos:[];
  loading=false;renderVideos();
  if(data.updatedAt)$("feed-status").textContent=videos.length+"개 영상 · 보관함 갱신 "+new Date(data.updatedAt).toLocaleDateString("ko-KR")+" · 랜덤 표시";
 }catch(error){
  loading=false;videos=[];renderVideos();
  $("feed-status").textContent="영상 보관함 준비 중 · GitHub Actions 설정 필요";
  console.warn("Could not load official archive",error);
 }
}
function renderChannels(){$("channels").innerHTML=GROUPS.map(g=>'<a class="channel-card" href="'+g.url+'" target="_blank" rel="noopener" style="--card-color:'+g.color+';--card-tint:'+g.tint+'"><span><strong>'+g.name+'</strong><br><span>공식 유튜브 채널</span></span><span class="channel-arrow">↗</span></a>').join("");}
$("video-groups").addEventListener("click",e=>{const b=e.target.closest("[data-group]");if(!b)return;const n=b.dataset.group;selected.has(n)?selected.delete(n):selected.add(n);renderGroups();renderVideos();});
$("video-list").addEventListener("click",e=>{const b=e.target.closest("[data-play]");if(!b)return;const id=b.dataset.play;if(!id)return;const frame=document.createElement("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id)+"?autoplay=1";frame.title="YouTube video player";frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";frame.allowFullscreen=true;b.replaceWith(frame);});
$("refresh-videos").addEventListener("click",renderVideos);
$("random-video").addEventListener("click",()=>{const list=videos.filter(v=>selected.has(v.group));if(!list.length){alert("공식 영상 보관함이 아직 준비되지 않았어요.");return;}const v=list[Math.floor(Math.random()*list.length)];window.open(v.link,"_blank","noopener");});
renderGroups();renderChannels();loadVideos();
