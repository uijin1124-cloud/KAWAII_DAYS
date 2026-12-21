#!/usr/bin/env python3
"""Collect public KAWAII LAB. official schedule entries into data/events.json."""
import json
import re
from datetime import datetime, timezone, timedelta
from pathlib import Path
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

BASE = "https://kawaiilab.asobisystem.com"
SCHEDULE_URL = BASE + "/live_information/schedule/list/"
GROUPS = [
    "FRUITS ZIPPER",
    "CANDY TUNE",
    "SWEET STEADY",
    "CUTIE STREET",
    "MORE STAR",
]
JST = timezone(timedelta(hours=9))
TYPE_MAP = {
    "LIVE": "live",
    "EVENT": "live",
    "TV": "broadcast",
    "RADIO": "broadcast",
    "WEB": "broadcast",
    "MAGAZINE": "news",
    "OTHER": "news",
}


def clean(value):
    return re.sub(r"\\s+", " ", value or "").strip()


def get_month_year(text):
    match = re.search(r"(?<!\\d)(1[0-2]|0?[1-9])\\s+(20\\d{2})(?!\\d)", text)
    if match:
        return int(match.group(1)), int(match.group(2))
    now = datetime.now(JST)
    return now.month, now.year


def parse_date(text, default_month, default_year):
    # Schedule cards commonly display: 12 22 [TUE]
    match = re.search(r"(?<!\\d)(1[0-2]|0?[1-9])\\s+(3[01]|[12]?\\d)\\s+\\[[A-Z]{3}\\]", text)
    if match:
        month, day = int(match.group(1)), int(match.group(2))
        year = default_year + (1 if default_month == 12 and month == 1 else 0)
        try:
            return f"{year:04d}-{month:02d}-{day:02d}"
        except ValueError:
            return None
    match = re.search(r"(20\\d{2})[./年-](1[0-2]|0?[1-9])[./月-](3[01]|[12]?\\d)", text)
    if match:
        return f"{int(match.group(1)):04d}-{int(match.group(2)):02d}-{int(match.group(3)):02d}"
    return None


def main():
    response = requests.get(
        SCHEDULE_URL,
        headers={"User-Agent": "KAWAII-DAYS/1.0 (public fan schedule index)"},
        timeout=30,
    )
    response.raise_for_status()
    soup = BeautifulSoup(response.text, "html.parser")
    page_text = clean(soup.get_text(" ", strip=True))
    month, year = get_month_year(page_text)

    collected = {}
    anchors = soup.select('a[href*="/live_information/detail/"]')
    for anchor in anchors:
        href = urljoin(BASE, anchor.get("href", ""))
        card = anchor
        # Include nearby date/category labels without swallowing the whole page.
        for _ in range(3):
            if card.parent:
                card = card.parent
        context = clean(card.get_text(" ", strip=True))
        title = clean(anchor.get_text(" ", strip=True))
        combined = clean(context + " " + title)

        event_date = parse_date(combined, month, year)
        if not event_date:
            continue

        category_match = re.search(r"\\b(LIVE|EVENT|TV|RADIO|MAGAZINE|WEB|OTHER)\\b", combined)
        event_type = TYPE_MAP.get(category_match.group(1), "news") if category_match else "news"

        matched_groups = [group for group in GROUPS if group.casefold() in combined.casefold()]
        if not matched_groups:
            continue

        # Use the visible title, removing date/category prefixes where possible.
        display_title = re.sub(
            r"^.*?\\[[A-Z]{3}\\]\\s*(?:LIVE|EVENT|TV|RADIO|MAGAZINE|WEB|OTHER)?\\s*",
            "",
            title,
        ).strip(" ·|")
        if not display_title:
            display_title = title or "공식 일정"

        venue_match = re.search(r"(?:＠|@)\\s*([^@＠]+)", display_title)
        venue = clean(venue_match.group(1)) if venue_match else ""
        key_base = href
        for group in matched_groups:
            key = f"{key_base}|{group}"
            collected[key] = {
                "date": event_date,
                "group": group,
                "type": event_type,
                "title": display_title,
                "detail": "",
                "venue": venue,
                "url": href,
                "source": "KAWAII LAB. OFFICIAL",
            }

    output = {
        "updated_at": datetime.now(JST).isoformat(timespec="seconds"),
        "source": SCHEDULE_URL,
        "events": sorted(
            collected.values(),
            key=lambda item: (item["date"], item["group"], item["title"]),
        ),
    }
    path = Path("data/events.json")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\\n", encoding="utf-8")
    print(f"Collected {len(output['events'])} official schedule entries.")


if __name__ == "__main__":
    main()
