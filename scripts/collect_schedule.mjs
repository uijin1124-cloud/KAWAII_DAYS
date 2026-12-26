// KAWAII DAYS 일정 수집기 v3
// Yahoo! JAPAN 단독 검색, 예매 페이지 검증, 미연결 사유 기록.
// 6개월 일정 수집, 실패 범위의 기존 일정 보존, 뉴스 일정 및 예매 링크 승계.

import fs from "node:fs/promises";
import * as cheerio from "cheerio";

const GROUPS = [
  { name: "FRUITS ZIPPER", base: "https://fruitszipper.asobisystem.com/live_information/schedule/list/" },
  { name: "CANDY TUNE", base: "https://candytune.asobisystem.com/live_information/schedule/list/" },
  { name: "SWEET STEADY", base: "https://sweetsteady.asobisystem.com/live_information/schedule/list/" },
  { name: "CUTIE STREET", base: "https://cutiestreet.asobisystem.com/live_information/schedule/list/" },
  { name: "MORE STAR", base: "https://morestar.asobisystem.com/live_information/schedule/list/" },
];
const MONTHS_AHEAD = 6;
const NEWS_PAGES = 3;
const USER_AGENT = "Mozilla/5.0 (compatible; KAWAII-DAYS fan calendar; +https://uijin1124-cloud.github.io/KAWAII_DAYS/)";
const now = new Date();
const todayISO = toISODate(now);
const status = { updatedAt: now.toISOString(), schedule: {}, news: {}, failures: [] };

function toISODate(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
function toISO(y, m, d) {
  const dt = new Date(Number(y), Number(m) - 1, Number(d));
  if (dt.getFullYear() !== Number(y) || dt.getMonth() !== Number(m) - 1 || dt.getDate() !== Number(d)) return null;
  return [y, String(Number(m)).padStart(2, "0"), String(Number(d)).padStart(2, "0")].join("-");
}
const normalize = (s) => String(s || "").normalize("NFKC").toLocaleLowerCase().replace(/[\s・･.,，。:：;；!！?？「」『』［］()（）\-_〜～☆★♡♥]/g, "");
function commonRun(a, b) {
  const prev = new Array(b.length + 1).fill(0);
  let best = 0;
  for (let i = 1; i <= a.length; i++) {
    let diagonal = 0;
    for (let j = 1; j <= b.length; j++) {
      const old = prev[j];
      prev[j] = a[i - 1] === b[j - 1] ? diagonal + 1 : 0;
      if (prev[j] > best) best = prev[j];
      diagonal = old;
    }
  }
  return best;
}
function sameEvent(a, b) {
  if (a.date !== b.date) return false;
  const na = normalize(a.title), nb = normalize(b.title);
  if (na === nb) return true;
  const run = commonRun(na, nb);
  return run >= 10 && run >= Math.min(na.length, nb.length) * 0.6;
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function fetchText(url, tries = 3) {
  let lastError;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { "user-agent": USER_AGENT, "accept-language": "ja,en;q=0.8" },
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      return await response.text();
    } catch (error) {
      lastError = error;
      if (attempt < tries) await sleep(800 * attempt);
    }
  }
  throw lastError;
}

let previousEvents = [];
try {
  previousEvents = JSON.parse(await fs.readFile("data/events.json", "utf8"));
  if (!Array.isArray(previousEvents)) previousEvents = [];
} catch { previousEvents = []; }

const found = [];
const failedRanges = [];
const CATEGORIES = "LIVE|EVENT|TV|RADIO|MAGAZINE|WEB|OTHER|RELEASE|STREAMING";

// 1. 공식 일정 목록: 이번 달부터 6개월
for (const group of GROUPS) {
  status.schedule[group.name] = 0;
  for (let offset = 0; offset < MONTHS_AHEAD; offset++) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const year = monthDate.getFullYear(), month = monthDate.getMonth() + 1;
    const url = `${group.base}?viewMode=default&year=${year}&month=${month}`;
    try {
      const html = await fetchText(url);
      const $ = cheerio.load(html);
      let count = 0;
      $("a[href]").each((_, a) => {
        const text = $(a).text().replace(/\s+/g, " ").trim();
        const match =
          text.match(new RegExp(`^(\\d{1,2})\\s+(\\d{1,2})\\s+\\[[A-Z]{3}\\]\\s+(${CATEGORIES})\\s+(.+)$`, "i")) ||
          text.match(new RegExp(`^(?:\\d{4}[./-])?(\\d{1,2})[./](\\d{1,2})(?:\\s*\\([^)]*\\))?\\s+(${CATEGORIES})\\s+(.+)$`, "i"));
        if (!match) return;
        const [, mm, dd, cat, title] = match;
        const date = toISO(year, mm, dd);
        if (!date) return;
        const href = $(a).attr("href");
        found.push({ date, title: title.trim(), category: cat.toUpperCase(), group: group.name, url: href ? new URL(href, url).href : url, venue: "" });
        count++;
      });
      status.schedule[group.name] += count;
      if (count === 0) console.warn(`[schedule] ${group.name} ${year}-${month}: 0건 (형식 변경 가능성)`);
    } catch (error) {
      console.error(`[schedule] ${group.name} ${year}-${month} 실패:`, error.message);
      status.failures.push({ where: "schedule", group: group.name, year, month, error: error.message });
      failedRanges.push({ group: group.name, year, month });
    }
  }
}

// 수집 실패한 그룹·월은 기존 데이터에서 복원
for (const range of failedRanges) {
  const prefix = `${range.year}-${String(range.month).padStart(2, "0")}-`;
  for (const event of previousEvents) {
    if (!event.date?.startsWith(prefix)) continue;
    if (!(event.groups || []).includes(range.group)) continue;
    const source = (event.sources || []).find((s) => s.group === range.group);
    found.push({
      date: event.date, title: source?.title || event.title, category: event.category || "OTHER",
      group: range.group, url: source?.url || event.url, venue: event.venue || "",
    });
  }
}

// 2. 공식 뉴스에서 공연일 추출
function extractEventDate(text, title) {
  const labeled = [
    /(?:開催日時|公演日時|開催日|公演日|日程|日時)\s*[:：]?\s*(20\d{2})年\s*(\d{1,2})月\s*(\d{1,2})日/,
    /(?:開催日時|公演日時|開催日|公演日|日程|日時)[^\n]{0,40}?(20\d{2})[年./-]\s*(\d{1,2})[月./-]\s*(\d{1,2})日?/,
  ];
  for (const re of labeled) {
    const m = text.match(re);
    if (m) { const iso = toISO(m[1], m[2], m[3]); if (iso) return iso; }
  }
  const titleMatch = title.match(/(20\d{2})年\s*(\d{1,2})月\s*(\d{1,2})日/);
  if (titleMatch) return toISO(titleMatch[1], titleMatch[2], titleMatch[3]);
  const dateRe = /(20\d{2})年\s*(\d{1,2})月\s*(\d{1,2})日/g;
  let m;
  while ((m = dateRe.exec(text)) !== null) {
    const around = text.slice(Math.max(0, m.index - 40), m.index + 40);
    if (/(受付|発売|申込|販売|抽選|入金|締切)/.test(around)) continue;
    const iso = toISO(m[1], m[2], m[3]);
    if (iso) return iso;
  }
  return null;
}
const NEWS_TITLE_RE = /(生誕祭|BIRTHDAY\s*(LIVE|EVENT)|バースデー|単独ライブ|ワンマン|\bLIVE\b|ライブ|ツアー|TOUR|公演|フェス|FES|イベント|出演|開催決定)/i;
const newsSources = [
  ...GROUPS.map((g) => ({ group: g.name, url: g.base.replace("/live_information/schedule/list/", "/news/list/") })),
  { group: "KAWAII LAB.", url: "https://kawaiilab.asobisystem.com/news/list/" },
];
const detailSeen = new Set();
for (const source of newsSources) {
  status.news[source.group] = 0;
  for (let page = 1; page <= NEWS_PAGES; page++) {
    const listUrl = source.url + (page === 1 ? "" : "?page=" + page);
    let urls;
    try {
      const html = await fetchText(listUrl);
      const $ = cheerio.load(html);
      urls = new Set();
      $("a[href]").each((_, a) => {
        try {
          const u = new URL($(a).attr("href"), listUrl);
          if (u.pathname.includes("/news/detail/")) urls.add(u.href.split("?")[0]);
        } catch {}
      });
    } catch (error) {
      console.error(`[news] ${source.group} 목록 실패:`, error.message);
      status.failures.push({ where: "news-list", group: source.group, page, error: error.message });
      break;
    }
    if (!urls.size && page > 1) break;
    for (const detailUrl of urls) {
      if (detailSeen.has(detailUrl)) continue;
      detailSeen.add(detailUrl);
      try {
        const detailHtml = await fetchText(detailUrl, 2);
        const d$ = cheerio.load(detailHtml);
        const title = (d$("h1").first().text() || d$("meta[property='og:title']").attr("content") || d$("title").text()).replace(/\s+/g, " ").trim();
        if (!NEWS_TITLE_RE.test(title)) continue;
        const body = d$("body").text().replace(/\s+/g, " ").trim();
        const date = extractEventDate(body, title);
        if (!date || date < todayISO) continue;
        const combined = title + " " + body;
        const matchedGroups = source.group !== "KAWAII LAB."
          ? [source.group]
          : GROUPS.map((g) => g.name).filter((name) => combined.includes(name));
        for (const group of matchedGroups) {
          found.push({ date, title, category: "LIVE", group, url: detailUrl, venue: "" });
          status.news[source.group]++;
        }
      } catch (error) { console.log("[news] 상세 실패:", detailUrl, error.message); }
    }
  }
}

// 3. 일정 병합
const merged = [];
for (const item of found) {
  const existing = merged.find((event) => sameEvent(event, item));
  if (existing) {
    if (!existing.sources.some((s) => s.group === item.group)) existing.sources.push({ group: item.group, url: item.url, title: item.title });
    existing.groups = [...new Set(existing.sources.map((s) => s.group))];
    if (!existing.venue && item.venue) existing.venue = item.venue;
  } else {
    merged.push({
      date: item.date, title: item.title, category: item.category, groups: [item.group],
      sources: [{ group: item.group, url: item.url, title: item.title }], url: item.url, venue: item.venue || "",
    });
  }
}

// 3.5. 공동 일정 출연 그룹 보완
// 같은 날짜·제목으로 두 그룹 이상 등록된 일정은 공동 출연 일정으로 보고,
// 공식 상세 페이지에서 연결된 행사·방송 공식 페이지를 확인함.
const lineupPageCache = new Map();
async function fetchPageText(url) {
  if (!lineupPageCache.has(url)) {
    lineupPageCache.set(url, (async () => {
      try {
        const html = await fetchText(url, 2);
        const $ = cheerio.load(html);
        return { html, text: $("body").text().replace(/\s+/g, " ") };
      } catch {
        return null;
      }
    })());
  }
  return lineupPageCache.get(url);
}

let lineupCompletions = 0;
for (const event of merged) {
  if ((event.groups || []).length < 2 || event.date < todayISO) continue;
  const missing = GROUPS.map((g) => g.name).filter((name) => !event.groups.includes(name));
  if (!missing.length) continue;

  const candidates = new Set();
  for (const source of event.sources) {
    const page = await fetchPageText(source.url);
    if (!page) continue;
    const $ = cheerio.load(page.html);
    $("a[href]").each((_, a) => {
      const label = $(a).text().replace(/\s+/g, " ").trim();
      let parsed;
      try {
        parsed = new URL($(a).attr("href"), source.url);
      } catch {
        return;
      }
      if (!/^https?:$/.test(parsed.protocol)) return;
      if (parsed.hostname.endsWith("asobisystem.com")) return;
      if (/(twitter\.com|x\.com|instagram\.com|youtube\.com|tiktok\.com|facebook\.com|asobisystem\.shop|fanpla\.jp|line\.me)/i.test(parsed.hostname)) return;
      if (!/(詳細|こちら|公式|番組|イベント)/.test(label) && !/^https?:\/\//.test(label)) return;
      candidates.add(parsed.href);
    });
  }

  for (const candidateUrl of [...candidates].slice(0, 3)) {
    const page = await fetchPageText(candidateUrl);
    if (!page) continue;
    const titleCore = normalize(event.title.replace(/^(TBS|NHK|フジテレビ|テレビ朝日|日本テレビ|テレビ東京)[テレビ系]*[「『]?/, ""));
    if (commonRun(titleCore, normalize(page.text)) < 8) continue;
    const presentExisting = event.groups.filter((name) => page.text.includes(name));
    if (presentExisting.length < 2) continue;
    for (const name of missing) {
      if (!page.text.includes(name)) continue;
      event.sources.push({ group: name, url: candidateUrl, title: event.title });
      event.groups = [...new Set(event.sources.map((src) => src.group))];
      lineupCompletions++;
      console.log("[lineup] " + event.date + " " + event.title + " ← " + name + " 보완 (" + candidateUrl + ")");
    }
    if (event.groups.length >= GROUPS.length) break;
  }
}
status.lineupCompletions = lineupCompletions;

// 4. 예매 링크 수집 및 이전 링크 승계
const TICKET_HOSTS = /(^|\.)(eplus\.jp|l-tike\.com|lawson\.co\.jp|pia\.jp|livepocket\.jp|tiget\.net|asobistage\.com|tixplus\.jp|tickebo\.jp|ticket\.rakuten\.co\.jp|teket\.jp|zaiko\.io|passmarket\.yahoo\.co\.jp|cnplayguide\.com|ticket\.dmm\.com|melon\.com|livet\.one|ticketboard\.jp|ticketbook\.jp|tixee\.jp|eventernote\.com)$/i;
function ticketPlatformLabel(host) {
  if (host.includes("eplus")) return "イープラス";
  if (host.includes("l-tike") || host.includes("lawson")) return "ローチケ";
  if (host.includes("pia")) return "チケットぴあ";
  if (host.includes("livepocket")) return "LivePocket";
  if (host.includes("tiget")) return "TIGET";
  if (host.includes("asobistage")) return "ASOBI STAGE";
  if (host.includes("tixplus") || host.includes("tickebo")) return "チケプラ";
  if (host.includes("ticketboard")) return "TicketBoard";
  if (host.includes("teket")) return "teket";
  if (host.includes("zaiko")) return "ZAIKO";
  if (host.includes("passmarket")) return "PassMarket";
  if (host.includes("rakuten")) return "楽天チケット";
  if (host.includes("melon")) return "Melon Ticket";
  return "チケット";
}
const previousTicketLinks = new Map();
for (const event of previousEvents) {
  if (Array.isArray(event.ticketLinks) && event.ticketLinks.length) previousTicketLinks.set(event.date + "|" + normalize(event.title), event.ticketLinks);
}
let ticketOverrides = [];
try {
  ticketOverrides = JSON.parse(await fs.readFile("data/ticket-overrides.json", "utf8"));
  if (!Array.isArray(ticketOverrides)) ticketOverrides = [];
} catch { ticketOverrides = []; }
const ticketCache = new Map();
function guessTicketStatus(label) {
  if (/(受付中|発売中|販売中|申込受付)/.test(label)) return "예매 가능";
  if (/(予定|近日|まもなく)/.test(label)) return "예매 예정";
  if (/(終了|SOLD\s*OUT|完売)/i.test(label)) return "매진";
  return undefined;
}
async function getTicketLinksFromPage(source, depth = 0) {
  const cacheKey = depth + "|" + source.url;
  if (ticketCache.has(cacheKey)) return ticketCache.get(cacheKey);
  const task = (async () => {
    try {
      const html = await fetchText(source.url, 2);
      const $ = cheerio.load(html);
      const links = [], followUps = [];
      const addLink = (rawUrl, label) => {
        let parsed;
        try { parsed = new URL(rawUrl, source.url); } catch { return; }
        if (!/^https?:$/.test(parsed.protocol) || /^(support|faq|help)\./i.test(parsed.hostname)) return;
        if (parsed.pathname === "/" || parsed.href.length > 200) return;
        if (/\/(info|help|support|faq|guide|login|forgot|mypage|register|entry)(\/|_|\.|$)/i.test(parsed.pathname)) return;
        if (TICKET_HOSTS.test(parsed.hostname)) {
          if (!links.some((x) => x.url === parsed.href)) {
            const entry = { label: ticketPlatformLabel(parsed.hostname), url: parsed.href };
            const ticketStatus = guessTicketStatus(label || "");
            if (ticketStatus) entry.status = ticketStatus;
            links.push(entry);
          }
          return;
        }
        const isOfficial = parsed.hostname.endsWith("asobisystem.com");
        const isEventSite = !/(twitter\.com|x\.com|instagram\.com|youtube\.com|tiktok\.com|facebook\.com|asobisystem\.shop|fanpla\.jp|line\.me)/i.test(parsed.hostname) && parsed.pathname.length <= 60;
        if (depth < 2 && (isOfficial || isEventSite) &&
          (/(チケット|ticket|申込|受付|販売|詳細|こちら|公式サイト|特設|イベント)/i.test(label || "") ||
           /\/(feature|news\/detail)\//.test(parsed.pathname) || (!isOfficial && /^https?:\/\//.test(label || ""))) &&
          !/(ログイン|会員登録|login|entry)/i.test((label || "") + parsed.pathname) && parsed.href !== source.url) followUps.push(parsed.href);
      };
      $("a[href]").each((_, a) => addLink($(a).attr("href"), $(a).text().replace(/\s+/g, " ").trim()));
      for (const m of html.matchAll(/https?:\/\/[a-z0-9.-]+\/[a-z0-9\-._~%\/]*/gi)) addLink(m[0], "");
      for (const followUrl of [...new Set(followUps)].slice(0, 4)) {
        for (const link of await getTicketLinksFromPage({ url: followUrl }, depth + 1)) if (!links.some((x) => x.url === link.url)) links.push(link);
      }
      return links;
    } catch { return []; }
  })();
  ticketCache.set(cacheKey, task);
  return task;
}
function eventDateTerms(date) {
  const [y, m, d] = date.split("-").map(Number);
  return [`${y}/${m}/${d}`, `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, `${m}月${d}日`, `${m}/${d}`];
}
function ticketSearchScore(event, result) {
  const haystack = normalize((result.title || "") + " " + (result.description || ""));
  const eventTitle = normalize(event.title);
  const run = commonRun(eventTitle, haystack);
  const ratio = run / Math.max(1, Math.min(eventTitle.length, haystack.length));
  const dateHit = eventDateTerms(event.date).some((term) => haystack.includes(normalize(term)));
  const groupHit = (event.groups || []).some((group) => haystack.includes(normalize(group)));
  const venue = normalize(event.venue || "");
  const venueHit = venue.length >= 3 && haystack.includes(venue);
  let score = 0;
  if (run >= 6) score += Math.min(5, run / 3);
  if (ratio >= 0.35) score += 2;
  if (dateHit) score += 4;
  if (groupHit) score += 2;
  if (venueHit) score += 2;
  return { score, run, ratio, dateHit, groupHit, venueHit };
}
function unwrapSearchUrl(raw) {
  try {
    const u = new URL(raw, "https://duckduckgo.com");
    const target = u.searchParams.get("uddg") || u.searchParams.get("url");
    return target ? decodeURIComponent(target) : u.href;
  } catch { return ""; }
}
async function searchTicketLinks(event) {
  const groupText = (event.groups || []).join(" ");
  const coreTitle = event.title.replace(/【[^】]*】|\[[^\]]*\]|@.+$/g, "").trim().slice(0, 70);
  const date = event.date.replace(/-/g, "/");
  const queries = [
    '"' + coreTitle + '" ' + date + ' チケット',
    '"' + groupText + '" "' + coreTitle + '" チケット 先行',
    groupText.split(" ").slice(0, 2).join(" ") + ' ' + coreTitle + ' チケット',
  ];
  const candidates = new Map();
  const addCandidate = (url, title, description, engine) => {
    let parsed;
    try { parsed = new URL(unwrapSearchUrl(url) || url); } catch { return; }
    if (!/^https?:$/.test(parsed.protocol) || !TICKET_HOSTS.test(parsed.hostname)) return;
    if (/^(support|faq|help|lp)\./i.test(parsed.hostname)) return;
    if (parsed.pathname === "/" || parsed.pathname === "") return;
    if (/\/(artist|artists|sf\/word|word|search|info|help|support|faq|guide|login|forgot|mypage|register|entry)(\/|_|\.|$)/i.test(parsed.pathname)) return;
    if (/artists\.do/i.test(parsed.pathname)) return;
    const key = parsed.origin + parsed.pathname.replace(/\/$/, "");
    const previous = candidates.get(key);
    const item = { url: parsed.href, title: title || "", description: description || "", engine };
    if (!previous || (item.title + item.description).length > (previous.title + previous.description).length) candidates.set(key, item);
  };

  // Yahoo! JAPANのみ検索: 他エンジンは実測で有効な結果が得られなかったため使用しない
  for (const query of queries) {
    try {
      const endpoint = "https://search.yahoo.co.jp/search?p=" + encodeURIComponent(query);
      const html = await fetchText(endpoint, 2);
      const $ = cheerio.load(html);
      $("a[href]").each((_, anchor) => {
        const href = $(anchor).attr("href");
        const title = $(anchor).text().replace(/\s+/g, " ").trim();
        const context = $(anchor).closest("section, article, li, div").first().text().replace(/\s+/g, " ").trim().slice(0, 1200);
        addCandidate(href, title, context, "yahoo-japan");
      });
      await sleep(250);
    } catch (error) {
      console.log("[ticket] Yahoo! JAPAN検索失敗:", event.date, error.message);
    }
  }

  const ranked = [...candidates.values()].map((candidate) => ({
    ...candidate,
    ...ticketSearchScore(event, candidate),
  })).sort((a, b) => b.score - a.score);

  const accepted = [];
  for (const candidate of ranked.slice(0, 8)) {
    let pageText = "";
    try {
      const pageHtml = await fetchText(candidate.url, 1);
      const page$ = cheerio.load(pageHtml);
      pageText = page$("title").text() + " " + page$("meta[property='og:title']").attr("content") + " " + page$("body").text().slice(0, 12000);
    } catch {
      // Access-blocked ticket pages can still be judged from search-result evidence.
    }
    const pageEvidence = ticketSearchScore(event, { title: pageText, description: "" });
    const combinedScore = Math.max(candidate.score, pageEvidence.score);
    const hasStrongTitle = Math.max(candidate.run, pageEvidence.run) >= 8;
    const hasDate = candidate.dateHit || pageEvidence.dateHit;
    const hasGroup = candidate.groupHit || pageEvidence.groupHit;
    // 日付が一致しない場合、前年の同公演ページの可能性があるため採用しない
    if (combinedScore < 8 || !hasStrongTitle || !hasDate || !hasGroup) continue;
    console.log("[ticket] 검색 채택: " + event.date + " " + event.title + " -> " + candidate.url + " (" + combinedScore.toFixed(1) + "점)");
    accepted.push({
      label: ticketPlatformLabel(new URL(candidate.url).hostname),
      url: candidate.url,
      source: "web-search",
      confidence: combinedScore >= 10 ? "high" : "medium",
    });
    if (accepted.length >= 3) break;
  }
  return accepted;
}
// 링크가 없는 미래 공연의 이유를 공식 상세 본문 근거로 분류함.
async function classifyUnlinked(event) {
  if (/(リリースイベント|特典会|MEET\s*&\s*GREET|公開収録)/i.test(event.title)) {
    return "예매 대상 아님 추정 (릴리스 이벤트·특전회 등)";
  }
  let detailText = "";
  for (const source of event.sources.slice(0, 2)) {
    const page = await fetchPageText(source.url);
    if (page) detailText += " " + page.text;
  }
  if (/(チケット[^。]{0,30}後日|詳細は後日|後日お知らせ|発売予定|受付予定|近日)/.test(detailText)) {
    return "판매 전 추정 (공식 상세에 후일 안내 표기)";
  }
  if (/(ファンクラブ会員|FC会員|会員先行|ファンクラブ先行)/.test(detailText) && !/(一般発売|一般販売|プレリザーブ)/.test(detailText)) {
    return "팬클럽 로그인 뒤 추정 (공식 상세에 회원 선행만 표기)";
  }
  const daysUntil = Math.round((new Date(event.date) - new Date(todayISO)) / 86400000);
  if (daysUntil > 90) return "판매 전 추정 (공연까지 90일 이상 남음)";
  return "미확인";
}

let searchedCount = 0, matchedCount = 0;
const unlinkedTicketEvents = [];
async function processTicketEvent(event) {
  const foundLinks = [];
  const add = (link) => { if (link?.url && !foundLinks.some((x) => x.url === link.url)) foundLinks.push(link); };
  for (const override of ticketOverrides) {
    if (override.date === event.date && event.title.includes(override.titleIncludes || "")) add({ label: override.label || "チケット", url: override.url, source: "manual" });
  }
  for (const link of previousTicketLinks.get(event.date + "|" + normalize(event.title)) || []) add(link);
  for (const source of event.sources) for (const link of await getTicketLinksFromPage(source)) add({ ...link, group: source.group });
  if (!foundLinks.length && event.date >= todayISO) {
    const searched = await searchTicketLinks(event);
    searchedCount++;
    matchedCount += searched.length;
    for (const link of searched) add(link);
    await sleep(300);
  }
  event.ticketLinks = foundLinks;
  if (!foundLinks.length && event.date >= todayISO) {
    unlinkedTicketEvents.push({ date: event.date, title: event.title, groups: event.groups, reason: await classifyUnlinked(event) });
  }
}
// 공연별 페이지 확인을 4개씩 병렬 처리해 자동 실행 제한을 줄임.
const ticketEvents = merged.filter((e) => ["LIVE", "EVENT"].includes(e.category));
let ticketIndex = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (ticketIndex < ticketEvents.length) await processTicketEvent(ticketEvents[ticketIndex++]);
}));

// 5. 저장
const events = merged.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
if (!events.length) throw new Error("수집된 일정이 없어 이전 데이터를 유지합니다.");
await fs.mkdir("data", { recursive: true });
await fs.writeFile("data/events.json", JSON.stringify(events, null, 2) + "\n");
status.totalEvents = events.length;
status.ticketSearch = { searched: searchedCount, matched: matchedCount };
status.unlinkedTicketEvents = unlinkedTicketEvents.sort((a, b) => a.date.localeCompare(b.date));
status.eventsWithTicketLinks = events.filter((e) => e.ticketLinks?.length).length;
await fs.writeFile("data/collect-status.json", JSON.stringify(status, null, 2) + "\n");
console.log(`수집 완료: 원본 ${found.length}건 → 달력 일정 ${events.length}건`);
console.log("그룹별 일정 건수:", status.schedule);
console.log(`예매 링크 있는 일정: ${status.eventsWithTicketLinks}건 (웹 검색 ${searchedCount}건 중 ${matchedCount}건 일치)`);
if (status.failures.length) console.warn("실패한 수집:", status.failures);
