const GROUPS = ["FRUITS ZIPPER", "CANDY TUNE", "SWEET STEADY", "CUTIE STREET", "MORE STAR"];
const TYPE_LABELS = { goods: "굿즈 판매", online_event: "온라인 특전회", live: "공연·티켓", ticket: "공연·티켓", broadcast: "방송·출연", release: "신곡·음반", event: "이벤트·특전", news: "기타 공식 소식", video: "영상" };
let events = [];
let selectedGroup = "all";

const filterRoot = document.querySelector("#group-filters");
const listRoot = document.querySelector("#schedule-list");
const countRoot = document.querySelector("#result-count");
const searchInput = document.querySelector("#search-input");
const typeFilter = document.querySelector("#type-filter");

function renderGroupFilters() {
  const items = [{ id: "all", label: "전체" }, ...GROUPS.map(name => ({ id: name, label: name }))];
  filterRoot.innerHTML = items.map(item =>
    `<button class="chip ${selectedGroup === item.id ? "active" : ""}" data-group="${item.id}">${item.label}</button>`
  ).join("");
}
function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function formatDate(dateString) {
  const date = new Date(`${dateString}T12:00:00+09:00`);
  if (Number.isNaN(date.getTime())) return null;
  return { month: date.toLocaleDateString("ja-JP", { month:"short", timeZone:"Asia/Tokyo" }), day: date.toLocaleDateString("ja-JP", { day:"2-digit", timeZone:"Asia/Tokyo" }), weekday: date.toLocaleDateString("ja-JP", { weekday:"short", timeZone:"Asia/Tokyo" }) };
}
function renderVideoRecommendations(query = "") {
  const root = document.querySelector("#video-recommendations");
  if (!root) return;
  const videos = events.filter(event => {
    if (event.type !== "video" || !GROUPS.includes(event.group)) return false;
    if (selectedGroup !== "all" && event.group !== selectedGroup) return false;
    const haystack = [event.title, event.group].join(" ").toLocaleLowerCase();
    return !query || haystack.includes(query);
  }).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  if (!videos.length) {
    root.innerHTML = '<div class="empty-state">새로운 추천 영상이 아직 없어요 ♡</div>';
    return;
  }

  root.innerHTML = videos.map(video => {
    const url = /^https:\/\//i.test(video.url || "") ? video.url : "";
    const idMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([A-Za-z0-9_-]{6,})/);
    const thumbnail = idMatch ? `https://i.ytimg.com/vi/${idMatch[1]}/hqdefault.jpg` : "";
    const date = safeText(video.date || "");
    return `<a class="video-card" href="${safeText(url)}" target="_blank" rel="noopener noreferrer">
      <div class="video-thumb">
        ${thumbnail ? `<img src="${thumbnail}" alt="" loading="lazy">` : '<span class="video-placeholder">▶</span>'}
        <span class="play-mark">▶</span>
      </div>
      <div class="video-info">
        <span class="video-group">${safeText(video.group)} · ${date}</span>
        <h3>${safeText(video.title)}</h3>
        <span class="video-open">YouTube에서 보기 ↗</span>
      </div>
    </a>`;
  }).join("");
}

function render() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  renderVideoRecommendations(query);
  const type = typeFilter.value;
  const visible = events.filter(event => {
    if (event.type === "video") return false;
    if (!GROUPS.includes(event.group)) return false;
    if (selectedGroup !== "all" && event.group !== selectedGroup) return false;
    if (type !== "all" && event.type !== type) return false;
    const haystack = [event.title, event.group, event.detail, event.venue].join(" ").toLocaleLowerCase();
    return !query || haystack.includes(query);
  }).sort((a,b) => a.date.localeCompare(b.date));
  countRoot.textContent = `${visible.length}건`;
  if (!visible.length) {
    listRoot.innerHTML = '<div class="empty-state">표시할 일정이 없어요. 공식 일정이 등록되면 여기에 나타납니다 ♡</div>';
    return;
  }
  listRoot.innerHTML = visible.map(event => {
    const date = formatDate(event.date);
    if (!date) return "";
    const dateLabel = event.date_kind === "announcement" ? "공지" : event.date_kind === "published" ? "공개" : date.month;
    const link = /^https:\/\//i.test(event.url || "") ? event.url : "";
    return `<article class="event-card">
      <div class="event-date"><span class="event-month">${safeText(dateLabel)}</span><span class="event-day">${safeText(date.day)}</span><span class="event-weekday">${safeText(date.weekday)}</span></div>
      <div><div class="event-meta"><span class="group-name">${safeText(event.group)}</span><span class="type-label">${safeText(TYPE_LABELS[event.type] || "일정")}</span></div><h3 class="event-title">${safeText(event.title)}</h3><p class="event-detail">${safeText([event.venue,event.detail].filter(Boolean).join(" · "))}</p></div>
      ${link ? `<a class="event-link" href="${safeText(link)}" target="_blank" rel="noopener noreferrer">공식 정보 ↗</a>` : ""}
    </article>`;
  }).join("");
}
filterRoot.addEventListener("click", event => {
  const button = event.target.closest("button[data-group]");
  if (!button) return;
  selectedGroup = button.dataset.group;
  renderGroupFilters();
  render();
});
searchInput.addEventListener("input", render);
typeFilter.addEventListener("change", render);

async function init() {
  renderGroupFilters();
  try {
    const response = await fetch("data/events.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    events = Array.isArray(data.events) ? data.events : [];
  } catch (error) {
    listRoot.innerHTML = '<div class="empty-state">일정을 불러오지 못했어요. 잠시 후 다시 확인해 주세요.</div>';
    countRoot.textContent = "오류";
    console.error(error);
    return;
  }
  render();
}
init();
