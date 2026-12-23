const GROUPS = ["FRUITS ZIPPER", "CANDY TUNE", "SWEET STEADY", "CUTIE STREET", "MORE STAR"];
let videos = [];
let selectedGroup = "all";
let searchQuery = "";
const featuredRoot = document.querySelector("#featured-video");
const gridRoot = document.querySelector("#all-videos");
const filtersRoot = document.querySelector("#video-filters");
const countRoot = document.querySelector("#video-count");
const searchInput = document.querySelector("#video-search");

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function videoId(url) {
  const match = String(url || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([A-Za-z0-9_-]{6,})/);
  return match ? match[1] : "";
}
function videoCard(video, featured = false) {
  const id = videoId(video.url);
  const thumb = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "";
  const url = /^https:\/\//i.test(video.url || "") ? video.url : "https://www.youtube.com/";
  return `<a class="${featured ? "featured-video-card" : "video-card"}" href="${safeText(url)}" target="_blank" rel="noopener noreferrer">
    <div class="video-thumb">${thumb ? `<img src="${thumb}" alt="" loading="lazy">` : '<span class="video-placeholder">▶</span>'}<span class="play-mark">▶</span></div>
    <div class="video-info"><span class="video-group">${safeText(video.group)} · ${safeText(video.date || "")}</span><h3>${safeText(video.title)}</h3><span class="video-open">YouTube에서 보기 ↗</span></div>
  </a>`;
}
function renderFilters() {
  const options = [{id:"all",label:"전체"}, ...GROUPS.map(group => ({id:group,label:group}))];
  filtersRoot.innerHTML = options.map(item => `<button class="chip ${selectedGroup === item.id ? "active" : ""}" data-group="${safeText(item.id)}" aria-pressed="${selectedGroup === item.id}">${safeText(item.label)}</button>`).join("");
}
function render() {
  const query = searchQuery.trim().toLocaleLowerCase();
  const filtered = videos.filter(video => {
    const groupMatch = selectedGroup === "all" || video.group === selectedGroup;
    const textMatch = !query || `${video.title || ""} ${video.group || ""}`.toLocaleLowerCase().includes(query);
    return groupMatch && textMatch;
  });
  countRoot.textContent = `${filtered.length}개 영상`;
  const featured = query ? null : filtered[0];
  featuredRoot.innerHTML = searchQuery.trim() ? "" : (featured ? videoCard(featured, true) : '<div class="empty-state">추천할 영상이 아직 없어요 ♡</div>');
  const rest = featured ? filtered.slice(1) : filtered;
  gridRoot.innerHTML = rest.length ? rest.map(video => videoCard(video)).join("") : '<div class="empty-state">더 보여드릴 영상이 아직 없어요 ♡</div>';
}
searchInput?.addEventListener("input", event => {
  searchQuery = event.target.value;
  render();
});
filtersRoot.addEventListener("click", event => {
  const button = event.target.closest("button[data-group]");
  if (!button) return;
  selectedGroup = button.dataset.group;
  renderFilters();
  render();
});
async function init() {
  renderFilters();
  try {
    const response = await fetch("data/events.json", {cache:"no-store"});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    videos = (Array.isArray(data.events) ? data.events : [])
      .filter(item => item.type === "video" && GROUPS.includes(item.group) && /^https:\/\//i.test(item.url || ""))
      .sort((a,b) => String(b.date || "").localeCompare(String(a.date || "")));
    render();
  } catch (error) {
    featuredRoot.innerHTML = '<div class="empty-state">추천 영상을 불러오지 못했어요. 잠시 후 다시 확인해 주세요.</div>';
    gridRoot.innerHTML = "";
    countRoot.textContent = "오류";
    console.error(error);
  }
}
init();
