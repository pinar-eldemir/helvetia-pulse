#!/usr/bin/env python3
"""
Helvetia Pulse — Autonomous Daily Swiss Events & Museums Agent.

Runs daily via GitHub Actions (or locally) to refresh `data/events.json`:
1. Fetches structured academic events from open Swiss institutional APIs (e.g. EPFL Memento).
2. Uses Gemini 2.5 Flash with Google Search Grounding + Pydantic Structured Output
   to discover upcoming artistic events, academic colloquia, networking meetups,
   and current museum exhibitions + general entrance info across Switzerland's 26 cantons.
3. Deduplicates, prunes expired one-off events, preserves verified museum admission
   metadata, and writes deterministic JSON for GitHub Pages.
"""

from __future__ import annotations
import argparse
import hashlib
import json
import os
import re
import sys
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Literal, Optional

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "events.json"

VALID_CANTONS = {
    "ZH", "BE", "LU", "UR", "SZ", "OW", "NW", "GL", "ZG", "FR", "SO", "BS", "BL",
    "SH", "AR", "AI", "SG", "GR", "AG", "TG", "TI", "VD", "VS", "NE", "GE", "JU",
}


def _build_schemas():
    """Lazily builds Pydantic response schemas when running the Gemini Search pass."""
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


def fetch_epfl_public_events(today: date) -> list[dict]:
    """Pulls upcoming public academic events from EPFL Memento open JSON API (no API key needed)."""
    url = "https://memento.epfl.ch/api/v1/mementos/epfl/events/?format=json&period=upcoming&limit=6"
    results: list[dict] = []
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "HelvetiaPulseAgent/1.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        entries = payload.get("results", payload if isinstance(payload, list) else [])
        for ev in entries[:4]:
            title = (ev.get("title_en") or ev.get("title_fr") or ev.get("title") or "").strip()
            if not title:
                continue
            start_iso = str(ev.get("start_date") or today.isoformat())[:10]
            end_iso = str(ev.get("end_date") or start_iso)[:10]
            place = (ev.get("place_and_room") or "EPFL Campus, Lausanne").strip()
            link = ev.get("absolute_url") or "https://memento.epfl.ch/"
            desc = re.sub(r"<[^>]+>", "", str(ev.get("description_en") or ev.get("description_fr") or ""))
            desc = re.sub(r"\s+", " ", desc).strip()[:210] or "Public academic seminar hosted at EPFL Lausanne."
            results.append(
                {
                    "id": slugify("VD", title),
                    "canton": "VD",
                    "city": "Lausanne",
                    "category": "academic",
                    "title": title,
                    "venue": place,
                    "date_label": start_iso,
                    "start_date": start_iso,
                    "end_date": end_iso,
                    "summary": desc,
                    "price": "Free Entry",
                    "is_free": True,
                    "tags": ["EPFL", "Academic Seminar", "Romandy"],
                    "url": link if link.startswith("http") else "https://memento.epfl.ch/",
                }
            )
    except Exception as exc:
        print(f"[public-feed] EPFL Memento skipped ({exc})")
    return results


def run_gemini_search_agent(today: date) -> tuple[list[dict], list[str]]:
    """Queries Gemini 2.5 Flash with Google Search Grounding for all 4 Swiss categories."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("[gemini-agent] GEMINI_API_KEY not set — skipping live LLM search pass.")
        return [], []

    from google import genai
    from google.genai import types

    DailyBatchResponse = _build_schemas()
    client = genai.Client(api_key=api_key)
    end_window = today + timedelta(days=35)

    regional_prompts = [
        (
            "German-speaking Switzerland (ZH, BS, BL, BE, LU, SG, ZG, AG, GR, SH, TG, SO, SZ, UR, OW, NW, GL, AR, AI)",
            f"Today is {today.isoformat()}. Search the web for real, verified upcoming events in German-speaking Switzerland "
            f"between {today.isoformat()} and {end_window.isoformat()} across ALL 4 categories:\n"
            "1. 'artistic' (art exhibitions, concerts, design/light festivals, vernissages)\n"
            "2. 'academic' (ETH Zürich, Uni Basel, Uni Bern, HSG St. Gallen, PSI public lectures, symposia, congresses)\n"
            "3. 'networking' (Startupticker, Venture Kick, Impact Hub, tech/founder/industry meetups)\n"
            "4. 'museum' (notable Swiss museums with BOTH CHF general entrance details/opening hours AND current special exhibitions).\n"
            "Return 10 to 14 diverse, factual items with official https:// URLs and valid 2-letter Swiss canton codes.",
        ),
        (
            "French- & Italian-speaking Switzerland (GE, VD, TI, VS, NE, FR, JU)",
            f"Today is {today.isoformat()}. Search the web for real, verified upcoming events in Romandy and Ticino "
            f"(cantons GE, VD, TI, VS, NE, FR, JU) between {today.isoformat()} and {end_window.isoformat()} across ALL 4 categories:\n"
            "1. 'artistic' (exhibitions, festivals, cultural performances)\n"
            "2. 'academic' (EPFL, UNIGE, IHEID Geneva, UNIL, UniFR, USI Lugano, CSEM conferences & lectures)\n"
            "3. 'networking' (startup pitches, FONGIT, Impact Hub, Venturelab, innovation apéros)\n"
            "4. 'museum' (museums showing general admission prices in CHF, opening hours, and current exhibitions).\n"
            "Return 8 to 12 diverse, factual items with official https:// URLs and valid 2-letter Swiss canton codes.",
        ),
    ]

    discovered: list[dict] = []
    cited_domains: set[str] = set()

    config = types.GenerateContentConfig(
        tools=[types.Tool(google_search=types.GoogleSearch())],
        response_mime_type="application/json",
        response_schema=DailyBatchResponse,
        temperature=0.15,
    )

    for label, prompt in regional_prompts:
        print(f"[gemini-agent] Querying Google Search Grounding for {label}...")
        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=config,
            )
            batch = DailyBatchResponse.model_validate_json(response.text)
            for item in batch.items:
                code = item.canton.upper().strip()
                if code not in VALID_CANTONS:
                    continue
                if not item.url.startswith("http"):
                    continue
                record = item.model_dump(exclude_none=True)
                record["canton"] = code
                record["id"] = slugify(code, item.title)
                discovered.append(record)

            if response.candidates and response.candidates[0].grounding_metadata:
                gm = response.candidates[0].grounding_metadata
                for chunk in gm.grounding_chunks or []:
                    if chunk.web and chunk.web.title:
                        cited_domains.add(chunk.web.title)
        except Exception as exc:
            print(f"[gemini-agent] Warning on {label}: {exc}")

    return discovered, sorted(cited_domains)


def merge_and_prune(existing_payload: dict, fresh_items: list[dict], today: date, new_sources: list[str]) -> dict:
    existing_items: list[dict] = existing_payload.get("items", [])

    # Index by normalized (canton, lowercase title) for clean deduplication
    by_key: dict[tuple[str, str], dict] = {}

    for item in existing_items:
        end_str = item.get("end_date") or today.isoformat()
        try:
            end_dt = date.fromisoformat(end_str[:10])
        except ValueError:
            end_dt = today + timedelta(days=30)

        # Keep museums year-round; prune non-museum events that ended before today
        if item.get("category") != "museum" and end_dt < today:
            continue

        key = (item["canton"], item["title"].strip().lower())
        by_key[key] = item

    # Overlay fresh items (updating museum special_events while preserving rich general_entrance fallback)
    for item in fresh_items:
        key = (item["canton"], item["title"].strip().lower())
        if key in by_key and item["category"] == "museum":
            prev = by_key[key]
            if "museum_details" not in item and "museum_details" in prev:
                item["museum_details"] = prev["museum_details"]
            item["id"] = prev["id"]
        by_key[key] = item

    merged_list = sorted(by_key.values(), key=lambda x: (x["canton"], x["category"], x.get("start_date", "")))

    sources = list(dict.fromkeys((existing_payload.get("meta", {}).get("sources_checked") or []) + new_sources))[:18]
    now_cet = datetime.now(timezone(timedelta(hours=1))).isoformat(timespec="seconds")

    return {
        "meta": {
            "project": "Helvetia Pulse",
            "last_updated": now_cet,
            "agent_name": "Helvetia Pulse Daily Web Agent",
            "agent_mode": "Gemini 2.5 Flash + Google Search Grounding + Public Feeds",
            "schedule": "Daily at 06:15 CET via GitHub Actions",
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
        if i["category"] == "museum":
            assert "museum_details" in i and i["museum_details"].get("general_entrance"), (
                f"Museum missing general_entrance: {i['title']}"
            )


def main() -> int:
    parser = argparse.ArgumentParser(description="Helvetia Pulse Daily Event & Museum Agent")
    parser.add_argument("--dry-run", action="store_true", help="Run without writing changes to disk")
    parser.add_argument("--offline-validate", action="store_true", help="Validate data/events.json offline without network calls")
    args = parser.parse_args()

    if not DATA_PATH.exists():
        print(f"Error: {DATA_PATH} not found. Run seed_initial_data.py first.", file=sys.stderr)
        return 1

    existing = json.loads(DATA_PATH.read_text(encoding="utf-8"))

    if args.offline_validate:
        validate_payload(existing)
        covered = {i["canton"] for i in existing["items"]}
        print(
            f"[ok] Offline validation passed: {len(existing['items'])} items across "
            f"{len(covered)}/26 cantons, all 4 categories & museum entrances verified."
        )
        return 0

    today = datetime.now(timezone(timedelta(hours=1))).date()
    epfl_items = fetch_epfl_public_events(today)
    gemini_items, cited_domains = run_gemini_search_agent(today)

    fresh = epfl_items + gemini_items
    updated = merge_and_prune(existing, fresh, today, cited_domains)
    validate_payload(updated)

    if args.dry_run:
        print(f"[dry-run] Would write {len(updated['items'])} total items ({len(fresh)} fetched today).")
        return 0

    DATA_PATH.write_text(json.dumps(updated, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[done] Updated {DATA_PATH} with {len(updated['items'])} items ({len(fresh)} fetched today).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
