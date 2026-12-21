const GROUPS = ["FRUITS ZIPPER", "CANDY TUNE", "SWEET STEADY", "CUTIE STREET", "MORE STAR"];
const TYPE_LABELS = { goods: "굿즈", live: "공연(티켓)", ticket: "공연(티켓)", broadcast: "방송", release: "신곡", event: "이벤트", news: "기타", video: "영상" };
let events = [];
let selectedGroups = new Set(GROUPS);
const now = new Date();
let calendarYear = now.getFullYear();
let calendarMonth = now.getMonth();
let selectedDate = toISO(now);

const filterRoot = document.querySelector("#group-filters");
const listRoot = document.querySelector("#schedule-list");
const countRoot = document.querySelector("#result-count");
const searchInput = document.querySelector("#search-input");
const typeFilter = document.querySelector("#type-filter");
const calendarRoot = document.querySelector("#calendar-grid");
const monthLabel = document.querySelector("#calendar-month");
const selectedDayLabel = document.querySelector("#selected-day-label");
const scheduleDetails = document.querySelector("#schedule-details");

function toISO(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
function renderGroupFilters() {
  const items = [{ id: "all", label: "전체" }, ...GROUPS.map(name => ({ id: name, label: name }))];
  filterRoot.innerHTML = items.map(item => {
    const active = item.id === "all" ? selectedGroups.size === GROUPS.length : selectedGroups.has(item.id);
    return `<button class="chip ${active ? "active" : ""}" data-group="${safeText(item.id)}" aria-pressed="${active}">${safeText(item.label)}</button>`;
  }).join("");
}
function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function formatDate(dateString) {
  const date = new Date(`${dateString}T12:00:00+09:00`);
  if (Number.isNaN(date.getTime())) return null;
  return { month: date.toLocaleDateString("ko-KR", { month:"long", timeZone:"Asia/Seoul" }), day: date.toLocaleDateString("ko-KR", { day:"numeric", timeZone:"Asia/Seoul" }), weekday: date.toLocaleDateString("ko-KR", { weekday:"short", timeZone:"Asia/Seoul" }) };
}
function sharedEventKey(event) {
  // Normalize the common tour title while ignoring group-specific venue/day suffixes.
  const raw = event.title || "";
  if (!/KAWAII\s*LAB\./i.test(raw)) return "";
  const normalized = raw
    .replace(/^.*?KAWAII\s*LAB\./i, "KAWAII LAB.")
    .replace(/\([^)]*\)|（[^）]*）/g, " ")
    .replace(/[@＠].*$/, "")
    .replace(/\bDAY\s*[１２12]\b/ig, "")
    .replace(/\bDAY[１２12]\b/ig, "")
    .replace(/宮城公演|宮城セキスイハイムスーパーアリーナ|セキスイハイムスーパーアリーナ/g, " ")
    .replace(/[「」『』【】《》［］\[\]（）()'"`]/g, " ")
    .replace(/[：:・,，。！!？?]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase();
  // These listings all refer to the same official tour, despite different suffixes.
  if (/kawaii lab\.\s*5th anniversary tour/i.test(normalized)) {
    return `${event.date}|kawaii lab. 5th anniversary tour`;
  }
  return normalized ? `${event.date}|${normalized}` : "";
}
function eventOfficialLinks(event) {
  if (Array.isArray(event.officialLinks) && event.officialLinks.length) return event.officialLinks;
  return event.url ? [{ group: event.group, url: event.url }] : [];
}
function getFilteredEvents() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const type = typeFilter.value;

  // First merge shared events across all groups. Filtering beforehand could
  // hide some groups' official links when their source records use different types.
  const candidates = events.filter(event => event.type !== "video" && event.date_kind === "event");
  const unique = new Map();

  for (const event of candidates) {
    const eventGroups = Array.isArray(event.groups) ? event.groups : [event.group];
    const links = eventOfficialLinks(event);
    const key = sharedEventKey(event);

    if (!key) {
      unique.set(`single:${event.url || event.group + event.date + event.title}`, {
        ...event,
        groups: eventGroups,
        officialLinks: [...links]
      });
      continue;
    }

    const existing = unique.get(key);
    if (!existing) {
      unique.set(key, {
        ...event,
        groups: [...eventGroups],
        officialLinks: [...links]
      });
      continue;
    }

    const mergedGroups = new Set([...existing.groups, ...eventGroups]);
    existing.groups = GROUPS.filter(group => mergedGroups.has(group));

    const linkKeys = new Set(existing.officialLinks.map(item => `${item.group}|${item.url}`));
    for (const item of links) {
      const linkKey = `${item.group}|${item.url}`;
      if (!linkKeys.has(linkKey)) {
        existing.officialLinks.push(item);
        linkKeys.add(linkKey);
      }
    }

    if (!existing.venue && event.venue) existing.venue = event.venue;
    if ((event.title || "").length > (existing.title || "").length) existing.title = event.title;
    // Prefer a more specific event category if group source pages disagree.
    const typePriority = { live: 6, ticket: 5, broadcast: 4, release: 3, goods: 2, event: 1, news: 0 };
    if ((typePriority[event.type] ?? 0) > (typePriority[existing.type] ?? 0)) existing.type = event.type;
  }

  return [...unique.values()]
    .filter(event => {
      const eventGroups = event.groups || [event.group];
      if (!eventGroups.some(group => selectedGroups.has(group))) return false;
      if (type !== "all" && event.type !== type && !(type === "live" && event.type === "ticket")) return false;
      const haystack = [event.title, ...eventGroups, event.detail, event.venue].join(" ").toLocaleLowerCase();
      return !query || haystack.includes(query);
    })
    .sort((a,b) => a.date.localeCompare(b.date) || (a.groups?.[0] || "").localeCompare(b.groups?.[0] || ""));
}
function renderCalendar() {
  const visible = getFilteredEvents();
  const first = new Date(calendarYear, calendarMonth, 1);
  const offset = first.getDay();
  const days = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const previousDays = new Date(calendarYear, calendarMonth, 0).getDate();
  monthLabel.textContent = `${calendarYear}년 ${calendarMonth + 1}월`;
  const cells = [];
  for (let i=0; i<42; i++) {
    const dayNumber = i - offset + 1;
    let date, outside = false;
    if (dayNumber < 1) { date = new Date(calendarYear, calendarMonth - 1, previousDays + dayNumber); outside = true; }
    else if (dayNumber > days) { date = new Date(calendarYear, calendarMonth + 1, dayNumber - days); outside = true; }
    else date = new Date(calendarYear, calendarMonth, dayNumber);
    const iso = toISO(date);
    const dayEvents = visible.filter(event => event.date === iso);
    const classes = ["calendar-day", outside ? "outside" : "", iso === selectedDate ? "selected" : "", iso === toISO(now) ? "today" : ""].filter(Boolean).join(" ");
    const markers = dayEvents.slice(0,3).map(event => `<i class="calendar-dot type-${safeText(event.type)}"></i>`).join("");
    cells.push(`<button class="${classes}" data-date="${iso}" aria-label="${iso}, 일정 ${dayEvents.length}개">
      <span class="calendar-number">${date.getDate()}</span>
      <span class="calendar-markers">${markers}</span>
      ${dayEvents.length ? `<span class="calendar-count">${dayEvents.length}</span>` : ""}
    </button>`);
  }
  calendarRoot.innerHTML = cells.join("");
  const selectedEvents = visible.filter(event => event.date === selectedDate);
  const labelDate = new Date(`${selectedDate}T12:00:00`);
  selectedDayLabel.textContent = labelDate.toLocaleDateString("ko-KR", {year:"numeric",month:"long",day:"numeric",weekday:"long"});
  countRoot.textContent = `${visible.length}개 일정`;
  if (!selectedEvents.length) {
    listRoot.innerHTML = '<div class="empty-state">이 날짜에는 등록된 일정이 없어요 ♡ 다른 날짜를 눌러보세요.</div>';
    return;
  }
  listRoot.innerHTML = selectedEvents.map(event => {
    const links = eventOfficialLinks(event).filter(item => /^https:\\/\\//i.test(item.url || ""));
    const linkMarkup = links.map(item => `<a class="event-link" href="${safeText(item.url)}" target="_blank" rel="noopener noreferrer">${safeText(item.group)} 공식 ↗</a>`).join("");
    return `<article class="event-card">
      <div class="event-date"><span class="event-month">${safeText(TYPE_LABELS[event.type] || "일정")}</span><span class="event-day">${safeText(new Date(`${event.date}T12:00:00`).getDate())}</span><span class="event-weekday">${safeText(formatDate(event.date)?.weekday || "")}</span></div>
      <div><div class="event-meta"><span class="group-name">${safeText((event.groups || [event.group]).join(" · "))}</span><span class="type-label type-${safeText(event.type)}">${safeText(TYPE_LABELS[event.type] || "기타")}</span></div><h3 class="event-title">${safeText(event.title)}</h3><p class="event-detail">${safeText([event.venue,event.detail].filter(Boolean).join(" · "))}</p></div>
      <div class="event-links">${linkMarkup}</div>
    </article>`;
  }).join("");
}
function renderVideoRecommendations() {
  const root = document.querySelector("#video-recommendations");
  if (!root) return;
  const query = searchInput.value.trim().toLocaleLowerCase();
  const videos = events.filter(event => {
    if (event.type !== "video" || !GROUPS.includes(event.group)) return false;
    if (!selectedGroups.has(event.group)) return false;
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
    return `<a class="video-card" href="${safeText(url)}" target="_blank" rel="noopener noreferrer">
      <div class="video-thumb">${thumbnail ? `<img src="${thumbnail}" alt="" loading="lazy">` : '<span class="video-placeholder">▶</span>'}<span class="play-mark">▶</span></div>
      <div class="video-info"><span class="video-group">${safeText(video.group)} · ${safeText(video.date || "")}</span><h3>${safeText(video.title)}</h3><span class="video-open">YouTube에서 보기 ↗</span></div>
    </a>`;
  }).join("");
}
function render() { renderCalendar(); renderVideoRecommendations(); }

filterRoot.addEventListener("click", event => {
  const button = event.target.closest("button[data-group]");
  if (!button) return;
  const group = button.dataset.group;
  if (group === "all") {
    selectedGroups = selectedGroups.size === GROUPS.length ? new Set() : new Set(GROUPS);
  } else {
    // Start from the current full selection, then toggle only the tapped group.
    if (selectedGroups.has(group)) selectedGroups.delete(group);
    else selectedGroups.add(group);
  }
  renderGroupFilters();
  render();
});
calendarRoot.addEventListener("click", event => {
  const button = event.target.closest("button[data-date]");
  if (!button) return;
  selectedDate = button.dataset.date;
  scheduleDetails.open = true;
  const date = new Date(`${selectedDate}T12:00:00`);
  calendarYear = date.getFullYear();
  calendarMonth = date.getMonth();
  render();
});
document.querySelector("#prev-month").addEventListener("click", () => {
  calendarMonth--; if (calendarMonth < 0) { calendarMonth=11; calendarYear--; }
  selectedDate = toISO(new Date(calendarYear, calendarMonth, 1)); render();
});
document.querySelector("#next-month").addEventListener("click", () => {
  calendarMonth++; if (calendarMonth > 11) { calendarMonth=0; calendarYear++; }
  selectedDate = toISO(new Date(calendarYear, calendarMonth, 1)); render();
});
document.querySelector("#today-button").addEventListener("click", () => {
  calendarYear=now.getFullYear(); calendarMonth=now.getMonth(); selectedDate=toISO(now); render();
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
