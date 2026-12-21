// KAWAII DAYS — Scriptable iPhone Widget
// Widget parameter (optional): FRUITS ZIPPER,CANDY TUNE
// Leave empty to show all five groups.

const DATA_URL = "https://raw.githubusercontent.com/uijin1124-cloud/KAWAII_DAYS/main/data/events.json";
const GROUPS = ["FRUITS ZIPPER", "CANDY TUNE", "SWEET STEADY", "CUTIE STREET", "MORE STAR"];
const BG = new Color("#FFF7FB");
const INK = new Color("#493443");
const MUTED = new Color("#9B8794");
const PINK = new Color("#E879A8");
const GROUP_SHORT = {
  "FRUITS ZIPPER": "FZ",
  "CANDY TUNE": "CT",
  "SWEET STEADY": "SS",
  "CUTIE STREET": "CS",
  "MORE STAR": "MS"
};

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function parseLocalDate(value) {
  const m = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2])-1, Number(m[3]), 12, 0, 0);
}
function dateLabel(value) {
  const d = parseLocalDate(value);
  if (!d) return value || "";
  const days = ["일","월","화","수","목","금","토"];
  return `${d.getMonth()+1}/${d.getDate()} (${days[d.getDay()]})`;
}
function normalizeGroup(value) {
  const name = String(value || "").trim().toUpperCase();
  if (GROUPS.includes(name)) return name;
  const alias = Object.entries(GROUP_SHORT).find(([full, short]) =>
    short === name || full.replace(/[^A-Z]/g, "") === name
  );
  return alias ? alias[0] : String(value || "");
}
function groupLabel(value) {
  return normalizeGroup(value);
}
function selectedGroups() {
  const raw = (args.widgetParameter || "").trim();
  if (!raw) return GROUPS;
  const wanted = raw.split(",").map(x => normalizeGroup(x)).filter(Boolean);
  const selected = GROUPS.filter(g => wanted.includes(g));
  return selected.length ? selected : GROUPS;
}
function addText(parent, value, size, color, bold=false) {
  const t = parent.addText(String(value || ""));
  t.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size);
  t.textColor = color;
  t.lineLimit = 1;
  return t;
}
function addEventRow(parent, event, compact=false) {
  const row = parent.addStack();
  row.centerAlignContent();
  row.spacing = 7;
  const date = row.addText(dateLabel(event.date));
  date.font = Font.semiboldSystemFont(compact ? 10 : 11);
  date.textColor = PINK;
  date.minimumScaleFactor = 0.8;
  const body = row.addStack();
  body.layoutVertically();
  body.spacing = 2;
  const title = body.addText(event.title || "공식 일정");
  title.font = Font.semiboldSystemFont(compact ? 11 : 12);
  title.textColor = INK;
  title.lineLimit = 1;
  title.minimumScaleFactor = 0.75;
  const meta = body.addText(groupLabel(event.group));
  meta.font = Font.systemFont(9);
  meta.textColor = MUTED;
  meta.lineLimit = 1;
  if (event.ticket_url) {
    const ticket = body.addText("티켓 예매 ↗");
    ticket.font = Font.semiboldSystemFont(9);
    ticket.textColor = PINK;
    ticket.lineLimit = 1;
    ticket.url = event.ticket_url;
  }
  row.url = event.url || "https://uijin1124-cloud.github.io/KAWAII_DAYS/";
}
function makeHeader(widget, subtitle) {
  const header = widget.addStack();
  header.centerAlignContent();
  const brand = header.addText("KAWAII DAYS ♡");
  brand.font = Font.boldSystemFont(13);
  brand.textColor = INK;
  header.addSpacer();
  const sub = header.addText(subtitle);
  sub.font = Font.systemFont(9);
  sub.textColor = MUTED;
}
function makeWidget(events, size, updatedAt) {
  const w = new ListWidget();
  w.backgroundColor = BG;
  w.setPadding(13, 14, 12, 14);
  w.url = "https://github.com/uijin1124-cloud/KAWAII_DAYS";
  const next = events[0];
  if (size === "small") {
    makeHeader(w, "NEXT SCHEDULE");
    w.addSpacer(9);
    if (!next) {
      addText(w, "예정된 일정이 없어요 ♡", 12, INK, true);
    } else {
      const d = w.addText(dateLabel(next.date));
      d.font = Font.boldSystemFont(17);
      d.textColor = PINK;
      d.lineLimit = 1;
      w.addSpacer(5);
      const title = w.addText(next.title || "공식 일정");
      title.font = Font.semiboldSystemFont(13);
      title.textColor = INK;
      title.lineLimit = 3;
      const group = w.addText(groupLabel(next.group));
      group.font = Font.systemFont(10);
      group.textColor = MUTED;
      if (next.ticket_url) {
        w.addSpacer(4);
        const ticket = w.addText("티켓 예매 바로가기 ↗");
        ticket.font = Font.semiboldSystemFont(10);
        ticket.textColor = PINK;
        ticket.url = next.ticket_url;
      }
      w.addSpacer();
      addText(w, "탭하여 공식 일정 보기 ↗", 9, MUTED);
      if (next.url) w.url = next.url;
    }
    return w;
  }
  makeHeader(w, size === "large" ? "UPCOMING SCHEDULES" : "UP NEXT");
  w.addSpacer(8);
  if (!events.length) {
    addText(w, "예정된 일정이 없어요 ♡", 12, INK, true);
  } else {
    const limit = size === "large" ? 7 : 4;
    for (const event of events.slice(0, limit)) {
      addEventRow(w, event, size !== "large");
      w.addSpacer(size === "large" ? 7 : 6);
    }
  }
  w.addSpacer();
  const footer = w.addStack();
  const updated = footer.addText("공식 일정 데이터");
  updated.font = Font.systemFont(8);
  updated.textColor = MUTED;
  footer.addSpacer();
  const count = footer.addText(`${Math.min(events.length, size === "large" ? 7 : 4)}건 표시`);
  count.font = Font.systemFont(8);
  count.textColor = MUTED;
  if (updatedAt) {
    const stamp = footer.addText(` · ${String(updatedAt).slice(5,16).replace("T"," ")}`);
    stamp.font = Font.systemFont(8);
    stamp.textColor = MUTED;
  }
  return w;
}

let widget;
try {
  const req = new Request(DATA_URL);
  req.timeoutInterval = 20;
  const data = await req.loadJSON();
  const groups = selectedGroups();
  const today = todayKey();
  const events = (Array.isArray(data.events) ? data.events : [])
    .filter(e => e && e.date_kind === "event" && e.type !== "video")
    .filter(e => groups.includes(normalizeGroup(e.group)))
    .filter(e => e.date >= today && parseLocalDate(e.date))
    .sort((a,b) => a.date.localeCompare(b.date) || String(a.group).localeCompare(String(b.group)) || String(a.title).localeCompare(String(b.title)));
  widget = makeWidget(events, config.widgetFamily || "medium", data.updated_at);
  widget.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
} catch (error) {
  widget = new ListWidget();
  widget.backgroundColor = BG;
  widget.setPadding(14, 14, 14, 14);
  addText(widget, "KAWAII DAYS ♡", 14, INK, true);
  widget.addSpacer(8);
  addText(widget, "일정을 불러오지 못했어요.", 12, INK);
  addText(widget, "네트워크 연결 후 다시 확인해 주세요.", 9, MUTED);
  widget.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);
}

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
