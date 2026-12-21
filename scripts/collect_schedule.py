#!/usr/bin/env python3
"""Collect official KAWAII LAB group schedules, notices and YouTube uploads."""
import json
import re
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta
from pathlib import Path
from urllib.parse import urljoin, urlparse, parse_qs

import requests
from bs4 import BeautifulSoup

JST = timezone(timedelta(hours=9))
GROUPS = {
    "FRUITS ZIPPER": {
        "site": "https://fruitszipper.asobisystem.com/",
        "schedule": "https://fruitszipper.asobisystem.com/live_information/schedule/list/",
        "youtube": "fruitszipper3040",
        "youtube_id": "UCQG8tNnV4hKetLhMb4MopHQ",
    },
    "CANDY TUNE": {
        "site": "https://candytune.asobisystem.com/",
        "schedule": "https://candytune.asobisystem.com/live_information/schedule/list/",
        "youtube": "candy_tune",
        "youtube_id": "UCU0PgOXf0lxzVxN2TLzMJkw",
    },
    "SWEET STEADY": {
        "site": "https://sweetsteady.asobisystem.com/",
        "schedule": "https://sweetsteady.asobisystem.com/live_information/schedule/list/",
        "youtube": "SWEET_STEADY",
        "youtube_id": "UC5s_kUbxX3P1q6lmDgygD-w",
    },
    "CUTIE STREET": {
        "site": "https://cutiestreet.asobisystem.com/",
        "schedule": "https://cutiestreet.asobisystem.com/live_information/schedule/list/",
        "youtube": "cutie_street",
        "youtube_id": "UCEz-AFAg3EUKsxraad1puQA",
    },
    "MORE STAR": {
        "site": "https://morestar.asobisystem.com/",
        "schedule": "https://morestar.asobisystem.com/live_information/schedule/list/",
        "youtube": "MORE_STAR1212",
        "youtube_id": "UCBkLxz038AbxBA8CMw6o9oA",
    },
}
SESSION = requests.Session()
SESSION.headers.update({"User-Agent": "Mozilla/5.0 (compatible; KAWAII-DAYS/1.0; public fan schedule index)"})
DATE_RE = re.compile(r"(?<!\d)(1[0-2]|0?[1-9])\s+(3[01]|[12]?\d)\s+\[([A-Z]{3})\]")
FULL_DATE_RE = re.compile(r"(20\d{2})[./年-](1[0-2]|0?[1-9])[./月-](3[01]|[12]?\d)")
TYPE_MAP = {"LIVE": "live", "EVENT": "event", "TV": "broadcast", "RADIO": "broadcast",
            "MAGAZINE": "broadcast", "WEB": "broadcast", "OTHER": "news"}

def clean(value):
    return re.sub(r"\s+", " ", value or "").strip()

def valid_date(year, month, day):
    try:
        return datetime(int(year), int(month), int(day)).date().isoformat()
    except ValueError:
        return None

def page_month_year(text, url):
    query = parse_qs(urlparse(url).query)
    if "year" in query and "month" in query:
        return int(query["month"][0]), int(query["year"][0])
    match = re.search(r"(1[0-2]|0?[1-9])\s+(20\d{2})", text)
    if match:
        return int(match.group(1)), int(match.group(2))
    now = datetime.now(JST)
    return now.month, now.year

def parse_official_event_date(text, default_year):
    """Read an actual event date, preferably from the detail page's date field."""
    text = clean(text)
    weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]
    label = re.search(r"(?:公演日|開催日|開催日時|日時|日程)\s*[:：]?\s*(.{0,120})", text)
    if not label:
        return None
    tail = label.group(1)
    patterns = [
        re.compile(r"(?:(20\d{2})[./年-])?(1[0-2]|0?[1-9])[./月-](3[01]|[12]?\d)日?(?:\s*\[([A-Z]{3})\])?", re.I),
        re.compile(r"(?:(20\d{2})年)?(1[0-2]|0?[1-9])月(3[01]|[12]?\d)日", re.I),
    ]
    for pattern in patterns:
        match = pattern.search(tail)
        if match:
            year = int(match.group(1)) if match.group(1) else int(default_year)
            result = valid_date(year, int(match.group(2)), int(match.group(3)))
            weekday = (match.group(4) if match.lastindex and match.lastindex >= 4 else "").upper()
            if result and (not weekday or weekdays[datetime.fromisoformat(result).weekday()] == weekday):
                return result
            return None
    return None


def find_card(anchor, pattern):
    node = anchor
    for _ in range(7):
        if node is None:
            break
        text = clean(node.get_text(" ", strip=True)) if hasattr(node, "get_text") else ""
        if pattern.search(text):
            return node, text
        node = node.parent
    return anchor, clean(anchor.get_text(" ", strip=True))

def classify_schedule(text):
    value = text.casefold()
    if any(word in value for word in ["グッズ", "goods", "物販", "オンラインストア", "受注販売"]):
        return "goods"
    if any(word in value for word in ["オンライン特典会", "オンラインお話し会", "オンラインサイン会",
                                      "オンラインミート", "オンラインミーグリ", "withlive", "talkport"]):
        return "event"
    if any(word in value for word in ["テレビ", "tv", "ラジオ", "radio", "放送", "番組", "雑誌"]):
        return "broadcast"
    if any(word in value for word in ["新曲", "楽曲", "リリース", "配信開始", "アルバム", "シングル", "音源"]):
        return "release"
    if any(word in value for word in ["特典会", "リリースイベント", "お渡し会", "握手会", "撮影会"]):
        return "event"
    if re.search(r"\b(LIVE|チケット|先行受付|一般発売|当日券)\b", value, re.I):
        return "live"
    if re.search(r"\bEVENT\b", value, re.I):
        return "event"
    if re.search(r"\b(TV|RADIO|MAGAZINE|WEB)\b", value, re.I):
        return "broadcast"
    return "news"

def collect_schedule(group, config, output):
    now = datetime.now(JST)
    months = [(now.year, now.month)]
    next_month = 1 if now.month == 12 else now.month + 1
    next_year = now.year + (1 if now.month == 12 else 0)
    months.append((next_year, next_month))
    added = 0
    for requested_year, requested_month in months:
        response = SESSION.get(
            config["schedule"],
            params={"year": requested_year, "month": requested_month, "viewMode": "default"},
            timeout=30
        )
        response.raise_for_status()
        soup = BeautifulSoup(response.text, "html.parser")
        for anchor in soup.select('a[href*="/live_information/detail/"]'):
            href = urljoin(config["site"], anchor.get("href", ""))
            if not href:
                continue

            # The official monthly schedule card is the primary source:
            # its date is the date shown to fans for this event.
            card, card_text = find_card(anchor, DATE_RE)
            title = clean(anchor.get_text(" ", strip=True))
            if not title or title.casefold() in {"view more", "more", "詳細はこちら", "詳しくはこちら"}:
                title = DATE_RE.sub("", card_text, count=1)
                title = re.sub(r"^\\s*(LIVE|EVENT|TV|RADIO|MAGAZINE|WEB|OTHER)\\s+", "", title, flags=re.I)
                title = re.sub(r"\\bVIEW MORE\\b", "", title, flags=re.I)
                title = clean(title)

            # Parse the date from the schedule card, including its weekday.
            schedule_date = None
            date_match = DATE_RE.search(card_text) or DATE_RE.search(clean(anchor.get_text(" ", strip=True)))
            if date_match:
                event_month, day = int(date_match.group(1)), int(date_match.group(2))
                event_year = requested_year
                if requested_month == 12 and event_month == 1:
                    event_year += 1
                elif requested_month == 1 and event_month == 12:
                    event_year -= 1
                candidate = valid_date(event_year, event_month, day)
                weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]
                if candidate and weekdays[datetime.fromisoformat(candidate).weekday()] == date_match.group(3):
                    schedule_date = candidate
                else:
                    print(f"DATE MISMATCH {group}: schedule card {date_match.group(0)} in {href}")

            # Compare the card date against the event's own detail page.
            detail_date = None
            detail_text = ""
            try:
                detail_response = SESSION.get(href, timeout=25)
                detail_response.raise_for_status()
                detail_soup = BeautifulSoup(detail_response.text, "html.parser")
                detail_text = clean(detail_soup.get_text(" ", strip=True))
                detail_date = parse_official_event_date(detail_text, requested_year)
            except Exception as exc:
                print(f"DETAIL CHECK {group}: detail unavailable for {href}: {exc}")

            if schedule_date and detail_date and schedule_date != detail_date:
                print(f"DATE CONFLICT {group}: schedule={schedule_date}, detail={detail_date}; excluded: {href}")
                continue

            # The monthly schedule card is primary. If its date is absent,
            # accept only an explicitly labeled event date from the detail page.
            event_date = schedule_date or detail_date
            if not event_date:
                print(f"DATE SKIPPED {group}: no verified schedule/detail date: {href}")
                continue
            if not title:
                print(f"TITLE SKIPPED {group}: no usable title: {href}")
                continue

            category = classify_schedule(title + " " + detail_text)
            venue_match = re.search(r"(?:＠|@)\s*([^@＠]+)", title)
            venue = clean(venue_match.group(1)) if venue_match else ""
            output.append({
                "date": event_date, "date_kind": "event", "group": group,
                "type": category, "title": title, "detail": "",
                "venue": venue, "url": href, "source": "OFFICIAL SCHEDULE",\n                "date_verification": "schedule+detail" if schedule_date and detail_date else ("schedule" if schedule_date else "detail")
            })
            added += 1
    print(f"{group}: {added} verified schedule entries")
    return added


def classify_notice(title, href, context=""):
    # Japanese official notice titles are the primary signal. Check specific
    # categories before broad words such as 販売 or 配信.
    text = (title + " " + context + " " + href).casefold()
    if any(word in text for word in [
        "グッズ", "goods", "official store", "オフィシャルストア",
        "オンラインストア", "受注販売", "商品販売", "物販"
    ]):
        return "goods"
    if any(word in text for word in [
        "オンライン特典会", "オンラインお話し会", "オンラインサイン会",
        "オンラインミート", "オンラインミーグリ", "withlive", "talkport",
        "個別トーク", "オンラインイベント"
    ]):
        return "online_event"
    if any(word in text for word in [
        "チケット", "先行受付", "一般発売", "当日券", "抽選受付",
        "ライブ", "公演", "ツアー", "live"
    ]):
        return "live"
    if any(word in text for word in [
        "テレビ", "tv", "ラジオ", "radio", "放送", "出演情報",
        "番組", "生配信", "web番組", "雑誌"
    ]):
        return "broadcast"
    if any(word in text for word in [
        "新曲", "楽曲", "リリース", "配信開始", "アルバム",
        "シングル", "cd発売", "音源", "music video", "mv公開"
    ]):
        return "release"
    if any(word in text for word in [
        "特典会", "リリースイベント", "お渡し会", "握手会",
        "撮影会", "ミニライブ", "イベント"
    ]):
        return "event"
    return "news"

def collect_homepage(group, config, output):
    response = SESSION.get(config["site"], timeout=30)
    response.raise_for_status()
    soup = BeautifulSoup(response.text, "html.parser")
    added = 0
    seen = set()
    for anchor in soup.select("a[href]"):
        href = urljoin(config["site"], anchor.get("href", ""))
        path = urlparse(href).path.casefold()
        if not any(part in path for part in ["/information/", "/news/", "/topics/", "/discography/", "/video/"]):
            continue
        if "/live_information/" in path or href in seen:
            continue
        title = clean(anchor.get_text(" ", strip=True))
        if not title or len(title) < 3:
            continue
        seen.add(href)
        card, context = find_card(anchor, FULL_DATE_RE)
        date_match = FULL_DATE_RE.search(context)
        if not date_match:
            continue
        date = valid_date(*date_match.groups())
        if not date:
            continue
        kind = classify_notice(title, href, context)
        output.append({
            "date": date, "date_kind": "announcement", "group": group,
            "type": kind, "title": title,
            "detail": "공식 홈페이지 공지일 · 상세 페이지에서 일정/판매 기간 확인",
            "venue": "", "url": href, "source": "OFFICIAL WEBSITE"
        })
        added += 1
    print(f"{group}: {added} homepage notices")
    return added

def discover_channel_id(handle):
    response = SESSION.get("https://www.youtube.com/@" + handle, timeout=30)
    response.raise_for_status()
    match = re.search(r'"channelId"\s*:\s*"(UC[\w-]{20,})"', response.text)
    if not match:
        match = re.search(r'<meta itemprop="channelId" content="(UC[\w-]+)"', response.text)
    return match.group(1) if match else None

def collect_youtube(group, config, output):
    # Prefer verified channel IDs because YouTube may omit channel metadata
    # from HTML responses served to automated runners.
    channel_id = config.get("youtube_id") or discover_channel_id(config["youtube"])
    if not channel_id:
        print(f"{group}: YouTube channel ID not found")
        return 0
    feed_url = f"https://www.youtube.com/feeds/videos.xml?channel_id={channel_id}"
    response = SESSION.get(feed_url, timeout=30)
    response.raise_for_status()
    root = ET.fromstring(response.content)
    ns = {"atom": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
    added = 0
    for entry in root.findall("atom:entry", ns):
        title_node = entry.find("atom:title", ns)
        link_node = entry.find("atom:link", ns)
        published_node = entry.find("atom:published", ns)
        if title_node is None or link_node is None or published_node is None:
            continue
        try:
            published = datetime.fromisoformat(published_node.text.replace("Z", "+00:00")).astimezone(JST).date().isoformat()
        except Exception:
            continue
        output.append({
            "date": published, "date_kind": "published", "group": group,
            "type": "video", "title": clean(title_node.text),
            "detail": "공식 YouTube 채널 공개 영상",
            "venue": "", "url": link_node.get("href", ""),
            "source": "OFFICIAL YOUTUBE"
        })
        added += 1
    print(f"{group}: {added} YouTube uploads")
    return added

def main():
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["official", "youtube", "all"], default="all")
    mode = parser.parse_args().mode

    path = Path("data/events.json")
    previous = {"events": []}
    if path.exists():
        try:
            previous = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            previous = {"events": []}

    collected = []
    failures = []
    for group, config in GROUPS.items():
        tasks = []
        if mode in ("official", "all"):
            tasks.extend([
                ("schedule", lambda g=group, c=config: collect_schedule(g, c, collected)),
                ("homepage", lambda g=group, c=config: collect_homepage(g, c, collected)),
            ])
        if mode in ("youtube", "all"):
            tasks.append(("youtube", lambda g=group, c=config: collect_youtube(g, c, collected)))
        for label, collector in tasks:
            try:
                collector()
            except Exception as exc:
                failures.append(f"{group} {label}: {exc}")
                print(f"WARNING {group} {label}: {exc}")

    # Preserve the other feed when either independent schedule runs.
    if mode == "official":
        retained = [e for e in previous.get("events", []) if e.get("type") == "video" or e.get("source") == "OFFICIAL YOUTUBE"]
    elif mode == "youtube":
        retained = [e for e in previous.get("events", []) if e.get("type") != "video" and e.get("source") != "OFFICIAL YOUTUBE"]
    else:
        retained = []

    merged = retained + collected
    unique = {}
    for item in merged:
        key = (item.get("group"), item.get("url"), item.get("type"))
        unique[key] = item
    events = sorted(unique.values(), key=lambda item: (item.get("date", ""), item.get("group", ""), item.get("title", "")))

    # A failed source must not erase the last known data for that feed.
    if not collected and mode != "all":
        raise RuntimeError(f"No items collected in {mode} mode; refusing to replace data.")
    if not events:
        raise RuntimeError("No official items collected; refusing to overwrite events.json.")

    prior_warnings = previous.get("collection_warnings", [])
    if mode == "official":
        warnings = [w for w in prior_warnings if "youtube" in w.casefold()] + failures
    elif mode == "youtube":
        warnings = [w for w in prior_warnings if "youtube" not in w.casefold()] + failures
    else:
        warnings = failures

    payload = {
        "updated_at": datetime.now(JST).isoformat(timespec="seconds"),
        "official_updated_at": datetime.now(JST).isoformat(timespec="seconds") if mode in ("official", "all") else previous.get("official_updated_at"),
        "youtube_updated_at": datetime.now(JST).isoformat(timespec="seconds") if mode in ("youtube", "all") else previous.get("youtube_updated_at"),
        "sources": {
            "schedules": "Five individual KAWAII LAB. official schedule pages",
            "notices": "Five individual KAWAII LAB. official websites",
            "videos": "Official YouTube channel RSS feeds",
        },
        "collection_warnings": warnings,
        "events": events,
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Mode={mode}: saved {len(events)} unique items; {len(failures)} source warnings.")

if __name__ == "__main__":
    main()
