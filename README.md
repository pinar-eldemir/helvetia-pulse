# Helvetia Pulse 🇨🇭

[![Live Demo on GitHub Pages](https://img.shields.io/badge/Live_Map-GitHub_Pages-e1251b?style=for-the-badge)](https://pinar-eldemir.github.io/helvetia-pulse/)
[![Daily Gemini Web Agent](https://github.com/pinar-eldemir/helvetia-pulse/actions/workflows/daily-agent.yml/badge.svg)](https://github.com/pinar-eldemir/helvetia-pulse/actions/workflows/daily-agent.yml)

**Autonomous Daily Interactive Atlas of Switzerland's 26 Cantons — Tracking Artistic Events, Academic Colloquia, Networking Meetups & Museums.**

🌐 **Live Interactive Map:** [https://pinar-eldemir.github.io/helvetia-pulse/](https://pinar-eldemir.github.io/helvetia-pulse/)  
👩‍💻 **Made by:** [Pinar Eldemir](https://www.linkedin.com/in/p%C4%B1nar-eldemir-008362143/)

Helvetia Pulse combines an official **`swisstopo` WMTS + Leaflet 1.9.4 geographic Swiss canton atlas** on **GitHub Pages** with an autonomous **daily GitHub Actions harvester** (`Wikidata SPARQL`, `UNIGE .ics`, `UZH XML`, `Startupticker RSS/Atom`, and optional **Gemini Search Grounding**) that refreshes `data/events.json` every morning at `06:15 CET`.

---

## ✨ Key Features (v7.0)

- **🛂 Personal 26-Canton "Swiss Cultural Passport" (`✓ Visited` + PNG Export):** Stamp any museum or event card as visited, track your exploration across all 26 cantons (`X / 26 Cantons Explored`), and export a visual **My Swiss Cultural Passport PNG** (`1080×1350`).
- **⚖️ Side-by-Side "Compare 2 Cantons" Modal:** Compare any two Swiss cantons head-to-head across all 5 pillars, free-entry %, Museum Pass density, live Open-Meteo weather in both capitals, and live `transport.opendata.ch` SBB rail time between them.
- **🔥 Choropleth Density Heatmap Mode:** Toggle a live 5-tier Swiss-red choropleth heatmap directly on the `swisstopo` 26-canton map to visualize event density across Switzerland at a glance.
- **🟢 `Open Now` & 🌙 `Tonight` Real-Time Swiss Clock Filters:** Uses live `Europe/Zurich` time to filter venues open right now or evening screenings, vernissages, talks, and late museum openings tonight.
- **🚆 Live SBB Travel-Time Badges on Event Cards (`transport.opendata.ch`):** Every feed card displays real-time Swiss train travel times from your chosen hub (e.g. `🚆 1h 52m · Lugano (IC 2)`), alongside live Trip legs and QR Vector PDF export.
- **📸 1-Click Social Poster Generator (PNG Export):** Export a crisp 4:5 (`1080×1350`) Swiss-editorial PNG poster directly from any event card or from the **Weekly Top-10 Digest** modal—ready for LinkedIn or Instagram in seconds.
- **📲 Installable Mobile App (PWA) + Offline Mode:** Add Helvetia Pulse directly to your iOS, Android, or desktop home screen (`manifest.webmanifest` + offline Service Worker `sw.js`) so the Swiss canton atlas, `data/events.json`, and your saved trip stay browsable even on Alpine trains with weak signal.
- **🥾 1-Click Curated Swiss Trails (in `My Trip PDF`):** Load 5 boutique multilingual itineraries (`Ticino Art & Cinema`, `Swiss Architecture Masters`, `Swiss Science & Quantum Axis`, `Swiss Cinema & Archives`, `Alpine Hidden Gems`) in one click—automatically optimizing stop order, drawing the route on `swisstopo`, and fetching live SBB train times for QR PDF export.
- **🔗 Shareable Filter Links (`Share View`):** Bidirectional URL query sync (`?canton=GR&cat=museum&perk=free&rad=30&lang=de`) so every canton, pillar, date, weekend, or radius filter can be copied and shared as a deep link.
- **🏔️ Smaller-Canton Cultural Depth (260+ Listings):** Expanded coverage across Alpine and regional cantons (`GR`, `VS`, `UR`, `GL`, `SZ`, `OW`, `NW`, `AI`, `AR`, `JU`, `TG`, `SH`) with verified museums, independent cinemas, and cultural centers.
- **🚆 Live Real-Time SBB Train Connections (`transport.opendata.ch`) + `15 / 30 / 60 km` Radius Explorer:** Fetches live Swiss next-train departures, travel durations, and train lines (e.g. `IC 2 · 11:02 -> 12:54 · 1h 52m`) directly inside Trip legs, map popups, and your downloaded **QR Vector PDF Itinerary**, plus draws an interactive `15 / 30 / 60 km` day-trip radius circle on the map with live `km` badges and closest-first sorting.
- **⚡ `Today` & `This Weekend` Quick Pills + Smart `✦ Free Today` Badges:** Spontaneous 1-click weekend/today filters and automatic badges when a museum offers free entry or a free evening today.
- **📰 Auto-Generated `Weekly Top-10` Swiss Digest (`data/weekly_digest.json`):** Every daily run curates 10 cross-canton highlights across all 5 pillars with 1-click social copy for LinkedIn or Instagram.
- **📊 "Swiss Cultural Pulse" Insights + `☀️ Weather HUD` + `☔ Indoor Picks` + `🎲 Surprise Me` + `＋ Submit Event`:** 250+ live geolocated Swiss listings powered by Wikidata SPARQL, EPFL Memento v1, UNIGE, UZH, myScience Switzerland, and Startupticker.
- **🏔️ Official `swisstopo` Cartography:** Switch seamlessly between `swisstopo` Light, `swisstopo` Color, and Dark Atlas tiles with interactive 26-canton WGS84 boundaries and geolocated pins.
- **🌐 4-Language Swiss Interface (`EN · DE · FR · IT`):** Full interface and canton localization across English, Deutsch, Français, and Italiano.
- **🚆 SBB / CFF / FFS One-Click Train Routing:** Every card and map popup links directly to the SBB timetable (`sbb.ch/{lang}/...`) pre-filled with the venue and city in your active language.
- **🎫 Smart Swiss Admission & Pass Filters:** Multi-select filters for **Free Entry**, **Swiss Museum Pass / Raiffeisen**, **Student / Under-26**, and **Free Evening Hours**, alongside a 14-day Daily Schedule Ribbon (respecting weekly museum closing days) and `.ics` calendar export.
- **🤖 Zero-Cost Live Institutional Harvesters:** Automatically harvests verified Swiss museums via **Wikidata SPARQL** plus live academic and startup feeds (**UNIGE**, **UZH**, **Startupticker**) alongside 34 monitored Swiss cultural & scientific portals.

---

## 🏛️ Five Curated Pillars Across All 26 Cantons

1. **🎨 Artistic Events:** Exhibitions, vernissages, light-art festivals, symphony & contemporary art showcases.
2. **🎬 Film & Festivals:** Free film screenings, university ciné-clubs (ETH/UZH Filmstelle, UNIGE CCU, USI Lugano), Cinémathèque suisse, and major Swiss film festivals (Locarno, Solothurn, Winterthur Kurzfilmtage, Visions du Réel, FIFDH, FIFF, Castellinaria).
3. **🎓 Academic Events:** Public lectures, scientific congresses, and symposia across USI, ETH Zürich, EPFL, UZH, UNIGE, UNIL, UniBern, UniBasel, HSG, IHEID, SNSF, and SAGW.
4. **🤝 Networking Events:** Startup pitches, Venture Kick / Innosuisse briefings, Impact Hub apéros, foraus policy salons & builder meetups.
5. **🏛️ Museums (Events & General Entrances):** Dual-view cards displaying **general admission prices in CHF, Swiss Museum Pass acceptance & opening hours** alongside **current special exhibitions and guided tours**.

---

## 🤖 Agentic Architecture

```mermaid
flowchart LR
    Cron["GitHub Actions Cron\n(Daily 06:15 CET)"] --> Agent["Python Agent\nagent/fetch_daily_events.py"]
    Agent --> Feeds["Live Zero-Key Harvesters\n(Wikidata SPARQL · UNIGE .ics · UZH XML · Startupticker)"]
    Agent --> Gemini["Optional Gemini Interactions API\n+ Google Search Grounding"]
    Feeds --> Merge["Validate, Deduplicate &\nPreserve Museum Entrances"]
    Gemini --> Merge
    Merge --> JSON["data/events.json"]
    JSON --> Pages["GitHub Pages\nswisstopo + Leaflet Atlas"]
```

---

## 🛠️ Local Development

No build step required—serve the root folder with Python:

```bash
python -m http.server 8080
```

Validate or run the daily agent locally:

```bash
pip install -r agent/requirements.txt
python agent/fetch_daily_events.py --offline-validate
python agent/fetch_daily_events.py
```
