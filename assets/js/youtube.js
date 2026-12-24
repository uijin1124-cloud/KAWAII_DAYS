const GROUPS=[
 {name:"FRUITS ZIPPER",url:"https://www.youtube.com/@fruitszipper3040",color:"#f5afc8",tint:"#fce8f0",search:"FRUITS ZIPPER"},
 {name:"CANDY TUNE",url:"https://www.youtube.com/@candy_tune",color:"#f5c56b",tint:"#fff4d9",search:"CANDY TUNE"},
 {name:"SWEET STEADY",url:"https://www.youtube.com/@sweet_steady",color:"#a9dccb",tint:"#e5f5ef",search:"SWEET STEADY"},
 {name:"CUTIE STREET",url:"https://www.youtube.com/@cutie_street",color:"#b8c7f2",tint:"#e9edfc",search:"CUTIE STREET"},
 {name:"MORE STAR",url:"https://www.youtube.com/@more_star1212",color:"#d6b8ea",tint:"#f2e8f8",search:"MORE STAR"}
];
const TYPES=[{id:"mv",label:"뮤직비디오",query:"MV"},{id:"live",label:"라이브",query:"LIVE"},{id:"dance",label:"댄스 영상",query:"Choreography"},{id:"shorts",label:"쇼츠",query:"Shorts"},{id:"variety",label:"비하인드·예능",query:"Behind the scenes"}];
let selected=new Set(GROUPS.map(g=>g.name)),type="mv";
const $=id=>document.getElementById(id);
function renderGroups(){$("video-groups").innerHTML=GROUPS.map(g=>'<button class="video-group '+(selected.has(g.name)?"active":"")+'" data-group="'+g.name+'" style="--group-color:'+g.color+';--group-tint:'+g.tint+'">'+g.name+'</button>').join("");}
function renderTypes(){$("video-types").innerHTML=TYPES.map(t=>'<button class="video-type '+(type===t.id?"active":"")+'" data-type="'+t.id+'">'+t.label+'</button>').join("");}
function searchUrl(group,kind){return "https://www.youtube.com/results?search_query="+encodeURIComponent(group+" "+kind+" official");}
function openSearch(){const groups=GROUPS.filter(g=>selected.has(g.name));if(!groups.length){alert("그룹을 하나 이상 선택해 주세요.");return;}window.open(searchUrl(groups.map(g=>g.search).join(" "),TYPES.find(t=>t.id===type).query)," _blank","noopener");}
function renderRecommendations(){
 const picks=[
  {group:"FRUITS ZIPPER",type:"MV PICK",title:"秘密のアティチュード",desc:"FRUITS ZIPPER의 상큼한 뮤직비디오"},
  {group:"CANDY TUNE",type:"MV PICK",title:"総意♡So Free",desc:"CANDY TUNE 공식 뮤직비디오"},
  {group:"SWEET STEADY",type:"LIVE & MV",title:"ちょーだいHAPPY！",desc:"노래와 퍼포먼스를 함께 즐겨봐요"},
  {group:"CUTIE STREET",type:"MV PICK",title:"PARTY TIME",desc:"CUTIE STREET의 에너지 넘치는 무대"},
  {group:"MORE STAR",type:"NEW MUSIC",title:"ひゃくまんぱーせんと！",desc:"MORE STAR의 최신 뮤직비디오"},
  {group:"KAWAII LAB.",type:"SPECIAL",title:"KAWAII LAB. SESSION",desc:"그룹을 넘나드는 합동 무대"}
 ];
 $("recommendations").innerHTML=picks.filter(p=>p.group==="KAWAII LAB."||selected.has(p.group)).map(p=>{const group=GROUPS.find(g=>g.name===p.group);const color=group?group.color:"#d6b8ea";const tint=group?group.tint:"#f5effb";return '<a class="recommend-card" href="'+searchUrl(p.group==="KAWAII LAB."?"KAWAII LAB.":p.group,p.title)+'" target="_blank" rel="noopener" style="--card-color:'+color+';--card-tint:'+tint+'"><span class="recommend-tag">'+p.type+'</span><strong>'+p.title+'</strong><span>'+p.group+' · '+p.desc+'</span></a>';}).join("");
}
function renderChannels(){$("channels").innerHTML=GROUPS.map(g=>'<a class="channel-card" href="'+g.url+'" target="_blank" rel="noopener" style="--card-color:'+g.color+';--card-tint:'+g.tint+'"><span><strong>'+g.name+'</strong><br><span>공식 유튜브 채널</span></span><span class="channel-arrow">↗</span></a>').join("");}
$("video-groups").addEventListener("click",e=>{const b=e.target.closest("[data-group]");if(!b)return;const n=b.dataset.group;selected.has(n)?selected.delete(n):selected.add(n);renderGroups();renderRecommendations();});
$("video-types").addEventListener("click",e=>{const b=e.target.closest("[data-type]");if(!b)return;type=b.dataset.type;renderTypes();});
$("search-videos").addEventListener("click",openSearch);
$("random-video").addEventListener("click",()=>{const available=GROUPS.filter(g=>selected.has(g.name));if(!available.length){alert("그룹을 하나 이상 선택해 주세요.");return;}const group=available[Math.floor(Math.random()*available.length)];const kind=TYPES[Math.floor(Math.random()*TYPES.length)];window.open(searchUrl(group.search,kind.query)," _blank","noopener");});
renderGroups();renderTypes();renderRecommendations();renderChannels();