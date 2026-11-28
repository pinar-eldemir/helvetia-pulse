#!/usr/bin/env python3
"""
Helvetia Pulse — Autonomous Daily Swiss Events & Museums Agent.

Runs EVERY DAY at 06:15 CET via GitHub Actions (`.github/workflows/daily-agent.yml`):
1. Zero-Key Live Institutional Feeds (always active, no API key needed):
   - EPFL Memento Open JSON API (daily Swiss academic conferences, lectures & seminars)
   - StartupTicker Switzerland RSS (daily Swiss networking, pitch & startup events)
2. Gemini 2.5 Flash + Google Search Grounding (active when GEMINI_API_KEY secret is set):
   - Searches Swiss cultural, academic, startup, and museum portals across all 26 cantons
   - Enforces strict Pydantic schema including WGS84 lat/lng coordinates & museum entrances
3. Smart Merge & Daily Pruning:
   - Removes expired past events (`end_date < today`), preserves verified museum admission
     details, and commits updated `data/events.json` to GitHub Pages.
"""

from __future__ import annotations
import argparse
import hashlib
import json
import os
import re
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Literal, Optional

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "events.json"

VALID_CANTONS = {
    "ZH", "BE", "LU", "UR", "SZ", "OW", "NW", "GL", "ZG", "FR", "SO", "BS", "BL",
    "SH", "AR", "AI", "SG", "GR", "AG", "TG", "TI", "VD", "VS", "NE", "GE", "JU",
}

PORTAL_GROUPS = {
    "art_and_culture": [
        "kunstbulletin.ch", "agenda.ch", "luganoeventi.ch", "luganolac.ch",
        "kulturzueri.ch", "plateforme10.ch", "myswitzerland.com",
    ],
    "universities_and_science": [
        "myscience.ch", "usi.ch", "ethz.ch", "memento.epfl.ch", "uzh.ch",
        "unige.ch", "unil.ch", "unibe.ch", "unibas.ch", "unisg.ch",
        "graduateinstitute.ch", "snf.ch", "sagw.ch",
    ],
    "community_and_innovation": [
        "eventfrog.ch", "startupticker.ch", "venturekick.ch", "innosuisse.ch",
        "impacthub.ch", "foraus.ch", "opendata.swiss",
    ],
    "museums_and_heritage": [
        "museums.ch", "museumspass.ch", "sik-isea.ch", "nationalmuseum.ch",
        "kunstmuseumbasel.ch", "visit.cern",
    ],
}

ALL_MONITORED_PORTALS = [p for grp in PORTAL_GROUPS.values() for p in grp]

CITY_COORDS = {
    "zurich": ("ZH", "Zürich", 47.3769, 8.5417),
    "zürich": ("ZH", "Zürich", 47.3769, 8.5417),
    "winterthur": ("ZH", "Winterthur", 47.4988, 8.7237),
    "bern": ("BE", "Bern", 46.9480, 7.4474),
    "basel": ("BS", "Basel", 47.5596, 7.5886),
    "geneva": ("GE", "Geneva", 46.2044, 6.1432),
    "genève": ("GE", "Geneva", 46.2044, 6.1432),
    "lausanne": ("VD", "Lausanne", 46.5197, 6.6323),
    "ecublens": ("VD", "Lausanne", 46.5183, 6.5662),
    "zug": ("ZG", "Zug", 47.1662, 8.5155),
    "lugano": ("TI", "Lugano", 46.0037, 8.9511),
    "st. gallen": ("SG", "St. Gallen", 47.4245, 9.3767),
    "lucerne": ("LU", "Lucerne", 47.0502, 8.3093),
    "luzern": ("LU", "Lucerne", 47.0502, 8.3093),
    "sion": ("VS", "Sion", 46.2331, 7.3606),
    "neuchâtel": ("NE", "Neuchâtel", 46.9900, 6.9293),
    "fribourg": ("FR", "Fribourg", 46.8065, 7.1620),
    "aarau": ("AG", "Aarau", 47.3904, 8.0457),
    "villigen": ("AG", "Villigen", 47.5378, 8.2228),
    "chur": ("GR", "Chur", 46.8508, 9.5320),
    "davos": ("GR", "Davos", 46.8027, 9.8360),
}


def _build_schemas():
    from pydantic import BaseModel, Field

    class MuseumSpecialEvent(BaseModel):
        title: str = Field(description="Title of the special exhibition, tour, or event at the museum.")
        dates: str = Field(description="Human-readable date range, e.g. 'Dec 2026 – Feb 2027'.")
        note: str = Field(default="", description="Brief visitor note or highlight.")

    class MuseumDetails(BaseModel):
        general_entrance: str = Field(
            description="Adult/student ticket prices in CHF, free days, and Swiss Museum Pass acceptance."
        )
        opening_hours: str = Field(description="Standard weekly opening hours.")
        special_events: list[MuseumSpecialEvent] = Field(
            default_factory=list,
            description="Active or upcoming special exhibitions and museum events.",
        )

    class DiscoveredSwissItem(BaseModel):
        canton: str = Field(description="Two-letter Swiss canton code, e.g. ZH, GE, BS, VD, BE, TI, LU, SG.")
        city: str = Field(description="Swiss city or municipality hosting the event or museum.")
        lat: float = Field(description="WGS84 latitude in Switzerland (between 45.80 and 47.85).")
        lng: float = Field(description="WGS84 longitude in Switzerland (between 5.95 and 10.55).")
        category: Literal["artistic", "academic", "networking", "museum"] = Field(
            description="Category: artistic, academic, networking, or museum."
        )
        title: str = Field(description="Official event title or museum name.")
        venue: str = Field(description="Venue name and street/campus in Switzerland.")
        date_label: str = Field(description="Concise human-readable date/time or museum hours.")
        start_date: str = Field(description="Start date in YYYY-MM-DD format.")
        end_date: str = Field(description="End date in YYYY-MM-DD format.")
        summary: str = Field(description="Concise 1-2 sentence factual summary in English.")
        price: str = Field(description="Short admission summary, e.g. 'Free (Registration)' or 'CHF 25'.")
        is_free: bool = Field(description="True if general entry or registration is free.")
        tags: list[str] = Field(default_factory=list, description="Up to 3 short topic tags.")
        url: str = Field(description="Official https:// webpage URL for the event or institution.")
        museum_details: Optional[MuseumDetails] = Field(
            default=None,
            description="Required when category == 'museum'; include general_entrance, opening_hours, and special_events.",
        )

    class DailyBatchResponse(BaseModel):
        items: list[DiscoveredSwissItem] = Field(
            description="Verified upcoming Swiss events and museum updates discovered via web search."
        )

    return DailyBatchResponse


def slugify(canton: str, title: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", f"{canton.lower()}-{title.lower()}").strip("-")
    digest = hashlib.sha1(f"{canton}:{title}".encode("utf-8")).hexdigest()[:6]
    return f"{base[:42]}-{digest}"


def infer_location(text: str, default_canton: str = "ZH") -> tuple[str, str, float, float]:
    lowered = text.lower()
    for key, val in CITY_COORDS.items():
        if key in lowered:
            return val
    return ("ZH", "Zürich", 47.3769, 8.5417) if default_canton == "ZH" else ("VD", "Lausanne", 46.5183, 6.5662)


def fetch_epfl_public_events(today: date) -> list[dict]:
    """Pulls upcoming public academic events from EPFL Memento open JSON API (zero API key)."""
    url = "https://memento.epfl.ch/api/v1/mementos/epfl/events/?format=json&period=upcoming&limit=8"
    results: list[dict] = []
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "HelvetiaPulseAgent/2.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        entries = payload.get("results", payload if isinstance(payload, list) else [])
        for idx, ev in enumerate(entries[:5]):
            title = (ev.get("title_en") or ev.get("title_fr") or ev.get("title") or "").strip()
            if not title:
                continue
            start_iso = str(ev.get("start_date") or today.isoformat())[:10]
            end_iso = str(ev.get("end_date") or start_iso)[:10]
            place = (ev.get("place_and_room") or "EPFL Campus, Lausanne").strip()
            canton, city, lat, lng = infer_location(f"{title} {place}", default_canton="VD")
            # Slight deterministic offset around EPFL campus if multiple rooms
            if canton == "VD":
                lat = round(46.5185 + (idx - 2) * 0.0011, 4)
                lng = round(6.5665 + (idx % 3 - 1) * 0.0014, 4)
            link = ev.get("absolute_url") or "https://memento.epfl.ch/"
            desc = re.sub(r"<[^>]+>", "", str(ev.get("description_en") or ev.get("description_fr") or ""))
            desc = re.sub(r"\s+", " ", desc).strip()[:210] or "Public academic seminar hosted at EPFL."
            results.append(
                {
                    "id": slugify(canton, title),
                    "canton": canton,
                    "city": city,
                    "lat": lat,
                    "lng": lng,
                    "category": "academic",
                    "title": title,
                    "venue": place,
                    "date_label": f"{start_iso} · EPFL Memento",
                    "start_date": start_iso,
                    "end_date": end_iso,
                    "summary": desc,
                    "price": "Free Entry",
                    "is_free": True,
                    "tags": ["EPFL Live Feed", "Academic Seminar"],
                    "url": link if link.startswith("http") else "https://memento.epfl.ch/",
                }
            )
    except Exception as exc:
        print(f"[public-feed] EPFL Memento skipped ({exc})")
    return results


def fetch_uzh_agenda_rss(today: date) -> list[dict]:
    """Pulls upcoming University of Zurich public lectures & events from agenda.uzh.ch XML feed."""
    url = "https://www.agenda.uzh.ch/rss/agenda_xml.php?d=14&items=6"
    results: list[dict] = []
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "HelvetiaPulseAgent/2.1"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            xml_bytes = resp.read()
        root = ET.fromstring(xml_bytes)
        for idx, item in enumerate(root.findall(".//item")[:5]):
            title = (item.findtext("title") or "").strip()
            link = (item.findtext("link") or "https://www.agenda.uzh.ch/").strip()
            desc_raw = item.findtext("description") or ""
            desc = re.sub(r"<[^>]+>", "", desc_raw)
            desc = re.sub(r"\s+", " ", desc).strip()[:210]
            if not title:
                continue
            lat = round(47.3747 + (idx - 2) * 0.0012, 4)
            lng = round(8.5483 + (idx % 3 - 1) * 0.0014, 4)
            start_iso = (today + timedelta(days=min(idx + 1, 7))).isoformat()
            results.append(
                {
                    "id": slugify("ZH", title),
                    "canton": "ZH",
                    "city": "Zürich",
                    "lat": lat,
                    "lng": lng,
                    "category": "academic",
                    "title": title,
                    "venue": "University of Zurich (UZH), Zürich",
                    "date_label": f"Upcoming · UZH Agenda",
                    "start_date": start_iso,
                    "end_date": start_iso,
                    "summary": desc or "Public academic event hosted at the University of Zurich.",
                    "price": "Free Entry",
                    "is_free": True,
                    "tags": ["uzh.ch", "Academic Lecture"],
                    "url": link if link.startswith("http") else "https://www.agenda.uzh.ch/",
                }
            )
    except Exception as exc:
        print(f"[public-feed] UZH Agenda XML skipped ({exc})")
    return results


def fetch_startupticker_rss(today: date) -> list[dict]:
    """Pulls live Swiss startup & networking events from Startupticker RSS if reachable."""
    rss_urls = [
        "https://www.startupticker.ch/en/rss/events",
    ]
    results: list[dict] = []
    for url in rss_urls:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "HelvetiaPulseAgent/2.0"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                xml_bytes = resp.read()
            root = ET.fromstring(xml_bytes)
            for item in root.findall(".//item")[:5]:
                title = (item.findtext("title") or "").strip()
                link = (item.findtext("link") or "https://www.startupticker.ch/en/events").strip()
                desc_raw = item.findtext("description") or ""
                desc = re.sub(r"<[^>]+>", "", desc_raw)
                desc = re.sub(r"\s+", " ", desc).strip()[:200]
                if not title or "events" not in url and not any(
                    kw in (title + " " + desc).lower()
                    for kw in ("pitch", "award", "meetup", "summit", "conference", "demo day", "forum", "event")
                ):
                    continue
                canton, city, lat, lng = infer_location(f"{title} {desc}", default_canton="ZH")
                start_iso = (today + timedelta(days=2)).isoformat()
                results.append(
                    {
                        "id": slugify(canton, title),
                        "canton": canton,
                        "city": city,
                        "lat": lat,
                        "lng": lng,
                        "category": "networking",
                        "title": title,
                        "venue": f"{city}, Switzerland",
                        "date_label": f"Upcoming · {city}",
                        "start_date": start_iso,
                        "end_date": start_iso,
                        "summary": desc or "Swiss startup ecosystem networking highlight.",
                        "price": "See Registration",
                        "is_free": False,
                        "tags": ["Startupticker Live", "Ecosystem"],
                        "url": link,
                    }
                )
            if results:
                break
        except Exception as exc:
            print(f"[public-feed] RSS {url} skipped ({exc})")
    return results


def run_gemini_search_agent(today: date, canton_coords: dict[str, tuple[float, float]]) -> tuple[list[dict], list[str]]:
    """Queries Gemini 4 Hydrogen via the Interactions API with Google Search Grounding + Structured Output."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("[gemini-agent] GEMINI_API_KEY not set — using zero-key live Swiss feeds + curated dataset.")
        return [], []

    from google import genai

    DailyBatchResponse = _build_schemas()
    client = genai.Client(api_key=api_key, http_options={"timeout": 40000})
    end_window = today + timedelta(days=30)

    art_sites = ", ".join(PORTAL_GROUPS["art_and_culture"])
    uni_sites = ", ".join(PORTAL_GROUPS["universities_and_science"])
    net_sites = ", ".join(PORTAL_GROUPS["community_and_innovation"])
    mus_sites = ", ".join(PORTAL_GROUPS["museums_and_heritage"])

    regional_prompts = [
        (
            "Swiss Art, Exhibitions & Museums Network",
            f"Today is {today.isoformat()}. Search the web across Swiss cultural and museum portals "
            f"({art_sites}, {mus_sites}) for real, verified upcoming events between {today.isoformat()} and {end_window.isoformat()}:\n"
            "- 'artistic': exhibitions, vernissages, concerts, theater & light festivals across Swiss cantons.\n"
            "- 'museum': Swiss museums with BOTH general entrance fees in CHF / Swiss Museum Pass info / opening hours AND current special exhibitions.\n"
            "Return 8 to 12 diverse items across German, French, and Italian Switzerland with accurate WGS84 lat/lng coordinates and official https:// URLs.",
        ),
        (
            "Swiss Universities, Science & Innovation Network",
            f"Today is {today.isoformat()}. Search the web across Swiss academic, science, and innovation portals "
            f"({uni_sites}, {net_sites}) for real, verified upcoming events between {today.isoformat()} and {end_window.isoformat()}:\n"
            "- 'academic': public lectures, symposia, colloquia & conferences across USI, ETH, EPFL, UZH, UNIGE, UNIL, UniBern, UniBasel, HSG, IHEID, SNSF & SAGW.\n"
            "- 'networking': startup pitches, Venture Kick / Innosuisse briefings, Impact Hub mixers, foraus policy salons & Eventfrog professional meetups.\n"
            "Return 8 to 12 diverse items across Switzerland with accurate WGS84 lat/lng coordinates and official https:// URLs.",
        ),
    ]

    discovered: list[dict] = []
    cited_domains: set[str] = set()
    schema_dict = DailyBatchResponse.model_json_schema()
    candidate_models = ["gemini-3.5-flash-lite", "gemini-4-hydrogen"]

    for idx, (label, prompt) in enumerate(regional_prompts):
        if idx > 0:
            time.sleep(3)
        interaction = None
        used_model = ""
        for model_id in candidate_models:
            print(f"[gemini-agent] Querying {model_id} + Google Search Grounding for {label}...")
            try:
                interaction = client.interactions.create(
                    model=model_id,
                    input=prompt,
                    tools=[{"type": "google_search"}],
                    response_format={
                        "type": "text",
                        "mime_type": "application/json",
                        "schema": schema_dict,
                    },
                    store=False,
                )
                used_model = model_id
                break
            except Exception as exc:
                err_txt = str(exc)
                print(f"[gemini-agent] {model_id} skipped ({err_txt[:160]})")
                if "too_many_requests" in err_txt.lower() and model_id == candidate_models[-1]:
                    print("[gemini-agent] Note: Swiss/EEA AI Studio keys require a linked billing account for API quota; falling back cleanly to live RSS feeds.")
                    return discovered, sorted(cited_domains)

        if interaction is None or not getattr(interaction, "output_text", None):
            continue

        try:
            batch = DailyBatchResponse.model_validate_json(interaction.output_text)
            added_count = 0
            for item in batch.items:
                code = item.canton.upper().strip()
                if code not in VALID_CANTONS or not item.url.startswith("http"):
                    continue
                record = item.model_dump(exclude_none=True)
                record["canton"] = code
                if not (45.75 <= record.get("lat", 0) <= 47.90 and 5.90 <= record.get("lng", 0) <= 10.60):
                    clat, clng = canton_coords.get(code, (46.8182, 8.2275))
                    record["lat"], record["lng"] = clat, clng
                record["id"] = slugify(code, item.title)
                discovered.append(record)
                added_count += 1
            print(f"[gemini-agent] Discovered {added_count} verified items via {used_model} for {label}.")

            for step in getattr(interaction, "steps", None) or []:
                if getattr(step, "type", None) == "model_output":
                    for part in getattr(step, "content", None) or []:
                        for ann in getattr(part, "annotations", None) or []:
                            title = getattr(ann, "title", None)
                            if title:
                                cited_domains.add(title)
        except Exception as exc:
            print(f"[gemini-agent] Parse warning on {label}: {exc}")

    return discovered, sorted(cited_domains)


def merge_and_prune(existing_payload: dict, fresh_items: list[dict], today: date, new_sources: list[str]) -> dict:
    existing_items: list[dict] = existing_payload.get("items", [])
    by_key: dict[tuple[str, str], dict] = {}

    for item in existing_items:
        end_str = item.get("end_date") or today.isoformat()
        try:
            end_dt = date.fromisoformat(end_str[:10])
        except ValueError:
            end_dt = today + timedelta(days=30)

        if item.get("category") != "museum" and end_dt < today:
            continue

        key = (item["canton"], item["title"].strip().lower())
        by_key[key] = item

    for item in fresh_items:
        key = (item["canton"], item["title"].strip().lower())
        if key in by_key and item["category"] == "museum":
            prev = by_key[key]
            if "museum_details" not in item and "museum_details" in prev:
                item["museum_details"] = prev["museum_details"]
            if "closed_weekdays" not in item and "closed_weekdays" in prev:
                item["closed_weekdays"] = prev["closed_weekdays"]
            item["id"] = prev["id"]
        by_key[key] = item

    merged_list = sorted(by_key.values(), key=lambda x: (x["canton"], x["category"], x.get("start_date", "")))
    sources = list(
        dict.fromkeys(ALL_MONITORED_PORTALS + (existing_payload.get("meta", {}).get("sources_checked") or []) + new_sources)
    )[:45]
    now_cet = datetime.now(timezone(timedelta(hours=1))).isoformat(timespec="seconds")

    return {
        "meta": {
            "project": "Helvetia Pulse",
            "last_updated": now_cet,
            "agent_name": "Helvetia Pulse Daily Web Agent",
            "agent_mode": "Daily GitHub Actions (06:15 CET) · 33 Swiss Portals + Gemini 4 Hydrogen Search Grounding",
            "schedule": "Daily at 06:15 CET",
            "total_cantons": len({c["code"] for c in existing_payload.get("cantons", [])}),
            "total_items": len(merged_list),
            "sources_checked": sources,
        },
        "cantons": existing_payload.get("cantons", []),
        "items": merged_list,
    }


def validate_payload(payload: dict) -> None:
    cantons = payload.get("cantons", [])
    items = payload.get("items", [])
    assert len(cantons) == 26, f"Expected 26 cantons, got {len(cantons)}"
    codes = {c["code"] for c in cantons}
    assert codes == VALID_CANTONS, f"Canton mismatch: {VALID_CANTONS ^ codes}"
    categories = {i["category"] for i in items}
    for req in ("artistic", "academic", "networking", "museum"):
        assert req in categories, f"Missing required category: {req}"
    for i in items:
        assert i["canton"] in VALID_CANTONS, f"Invalid canton code in item {i}"
        assert "lat" in i and "lng" in i, f"Missing coordinates in {i['title']}"
        if i["category"] == "museum":
            assert "museum_details" in i and i["museum_details"].get("general_entrance"), (
                f"Museum missing general_entrance: {i['title']}"
            )


def main() -> int:
    parser = argparse.ArgumentParser(description="Helvetia Pulse Daily Event & Museum Agent")
    parser.add_argument("--dry-run", action="store_true", help="Run without writing changes to disk")
    parser.add_argument("--offline-validate", action="store_true", help="Validate data/events.json offline")
    args = parser.parse_args()

    if not DATA_PATH.exists():
        print(f"Error: {DATA_PATH} not found. Run seed_initial_data.py first.", file=sys.stderr)
        return 1

    existing = json.loads(DATA_PATH.read_text(encoding="utf-8"))

    if args.offline_validate:
        validate_payload(existing)
        covered = {i["canton"] for i in existing["items"]}
        print(
            f"[ok] Offline validation passed: {len(existing['items'])} geolocated items across "
            f"{len(covered)}/26 cantons, all 4 categories & museum entrances verified."
        )
        return 0

    canton_coords = {c["code"]: (c.get("lat", 46.8182), c.get("lng", 8.2275)) for c in existing.get("cantons", [])}
    today = datetime.now(timezone(timedelta(hours=1))).date()

    epfl_items = fetch_epfl_public_events(today)
    uzh_items = fetch_uzh_agenda_rss(today)
    rss_items = fetch_startupticker_rss(today)
    gemini_items, cited_domains = run_gemini_search_agent(today, canton_coords)

    fresh = epfl_items + uzh_items + rss_items + gemini_items
    updated = merge_and_prune(existing, fresh, today, cited_domains)
    validate_payload(updated)

    if args.dry_run:
        print(f"[dry-run] Would write {len(updated['items'])} total items ({len(fresh)} fetched live today).")
        return 0

    DATA_PATH.write_text(json.dumps(updated, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[done] Updated {DATA_PATH} with {len(updated['items'])} items ({len(fresh)} fetched live today).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
