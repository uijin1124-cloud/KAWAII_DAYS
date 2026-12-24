const GROUPS=[
 {name:"FRUITS ZIPPER",url:"https://www.youtube.com/@fruitszipper3040",color:"#f5afc8",tint:"#fce8f0"},
 {name:"CANDY TUNE",url:"https://www.youtube.com/@candy_tune",color:"#f5c56b",tint:"#fff4d9"},
 {name:"SWEET STEADY",url:"https://www.youtube.com/@SWEET_STEADY",color:"#a9dccb",tint:"#e5f5ef"},
 {name:"CUTIE STREET",url:"https://www.youtube.com/@cutie_street",color:"#b8c7f2",tint:"#e9edfc"},
 {name:"MORE STAR",url:"https://www.youtube.com/@MORE_STAR1212",color:"#d6b8ea",tint:"#f2e8f8"}
];
const VIDEOS=[{"id":"NQUo3vITjgY","group":"FRUITS ZIPPER","title":"わたしの一番かわいいところ","pubDate":"2022-06-22","thumbnail":"https://i.ytimg.com/vi/NQUo3vITjgY/hqdefault.jpg","link":"https://www.youtube.com/watch?v=NQUo3vITjgY"},{"id":"9HKbo1FstOE","group":"CANDY TUNE","title":"倍倍FIGHT!","pubDate":"2025-03-08","thumbnail":"https://i.ytimg.com/vi/9HKbo1FstOE/hqdefault.jpg","link":"https://www.youtube.com/watch?v=9HKbo1FstOE"},{"id":"FRAAHGDBppI","group":"SWEET STEADY","title":"ぱじゃまぱーてぃー！","pubDate":"2024-06-18","thumbnail":"https://i.ytimg.com/vi/FRAAHGDBppI/hqdefault.jpg","link":"https://www.youtube.com/watch?v=FRAAHGDBppI"},{"id":"jZqTz1G8G04","group":"CUTIE STREET","title":"かわいいだけじゃだめですか？","pubDate":"2024-10-15","thumbnail":"https://i.ytimg.com/vi/jZqTz1G8G04/hqdefault.jpg","link":"https://www.youtube.com/watch?v=jZqTz1G8G04"},{"id":"uBqr5peAiGo","group":"MORE STAR","title":"KAKUMEI","pubDate":"2026-09-25","thumbnail":"https://i.ytimg.com/vi/uBqr5peAiGo/hqdefault.jpg","link":"https://www.youtube.com/watch?v=uBqr5peAiGo"}];
let selected=new Set(GROUPS.map(g=>g.name)),displayed=[];
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function renderGroups(){$("video-groups").innerHTML=GROUPS.map(g=>'<button class="video-group '+(selected.has(g.name)?"active":"")+'" data-group="'+g.name+'" style="--group-color:'+g.color+';--group-tint:'+g.tint+'">'+g.name+'</button>').join("");}
function renderChannels(){$("channels").innerHTML=GROUPS.map(g=>'<a class="channel-card" href="'+g.url+'" target="_blank" rel="noopener" style="--card-color:'+g.color+';--card-tint:'+g.tint+'"><span><strong>'+g.name+'</strong><br><span>공식 유튜브 채널</span></span><span class="channel-arrow">↗</span></a>').join("");}
function renderVideos(){
 displayed=shuffle(VIDEOS.filter(v=>selected.has(v.group)));
 $("feed-status").textContent=displayed.length+"개 공식 MV · 무작위 표시";
 if(!displayed.length){$("video-list").innerHTML='<div class="video-empty">선택한 그룹의 MV가 없어요.</div>';return;}
 $("video-list").innerHTML=displayed.map(v=>{const g=GROUPS.find(x=>x.name===v.group);return '<article class="official-video-card" style="--card-color:'+g.color+';--card-tint:'+g.tint+'"><button class="video-thumb" data-play="'+v.id+'" aria-label="뮤직비디오 재생: '+esc(v.title)+'"><img src="'+v.thumbnail+'" alt="" loading="lazy"><span class="play-mark">▶</span></button><div class="official-video-info"><span class="video-source">'+esc(v.group)+' · OFFICIAL MV</span><strong>'+esc(v.title)+'</strong><span class="video-date">'+new Date(v.pubDate).toLocaleDateString("ko-KR")+'</span><a href="'+v.link+'" target="_blank" rel="noopener">YouTube에서 보기 ↗</a></div></article>';}).join("");
}
$("video-groups").addEventListener("click",e=>{const b=e.target.closest("[data-group]");if(!b)return;const n=b.dataset.group;selected.has(n)?selected.delete(n):selected.add(n);renderGroups();renderVideos();});
$("video-list").addEventListener("click",e=>{const b=e.target.closest("[data-play]");if(!b)return;const id=b.dataset.play;const frame=document.createElement("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1";frame.title="Official music video";frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";frame.allowFullscreen=true;b.replaceWith(frame);});
$("refresh-videos").addEventListener("click",renderVideos);
$("random-video").addEventListener("click",()=>{const list=VIDEOS.filter(v=>selected.has(v.group));if(!list.length){alert("그룹을 하나 이상 선택해 주세요.");return;}const v=list[Math.floor(Math.random()*list.length)];window.open(v.link,"_blank","noopener");});
renderGroups();renderChannels();renderVideos();
