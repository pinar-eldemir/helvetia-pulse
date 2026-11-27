# Helvetia Pulse 🇨🇭

[![Live Demo on GitHub Pages](https://img.shields.io/badge/Live_Map-GitHub_Pages-e1251b?style=for-the-badge)](https://pinar-eldemir.github.io/helvetia-pulse/)
[![Daily Gemini Web Agent](https://github.com/pinar-eldemir/helvetia-pulse/actions/workflows/daily-agent.yml/badge.svg)](https://github.com/pinar-eldemir/helvetia-pulse/actions/workflows/daily-agent.yml)

**Autonomous Daily Interactive Atlas of Switzerland's 26 Cantons — Tracking Artistic Events, Academic Colloquia, Networking Meetups & Museums.**

🌐 **Live Interactive Map:** [https://pinar-eldemir.github.io/helvetia-pulse/](https://pinar-eldemir.github.io/helvetia-pulse/)  
👩‍💻 **Made by:** [Pinar Eldemir](https://www.linkedin.com/in/p%C4%B1nar-eldemir-008362143/)

Helvetia Pulse combines a zero-build **D3 + TopoJSON interactive Swiss canton map** on **GitHub Pages** with an autonomous **GitHub Actions + Gemini 2.5 Flash Search-Grounded Agent** that refreshes `data/events.json` every morning.

---

## ✨ Four Curated Pillars Across All 26 Cantons

1. **🎨 Artistic Events:** Exhibitions, vernissages, light-art festivals, symphony & contemporary art showcases.
2. **🎓 Academic Events:** Public lectures, scientific congresses, and symposia across ETH Zürich, EPFL, UNIGE, IHEID, UniBasel, UniBern, HSG, USI, and PSI.
3. **🤝 Networking Events:** Startup pitches, Venture Kick / Venturelab briefings, Impact Hub apéros, healthtech & fintech builder meetups.
4. **🏛️ Museums (Events & General Entrances):** Dedicated dual-view cards displaying **general admission prices in CHF, Swiss Museum Pass acceptance & opening hours** alongside **current special exhibitions and guided tours**.

---

## 🤖 Agentic Architecture

```mermaid
flowchart LR
    Cron["GitHub Actions Cron\n(Daily 06:15 CET)"] --> Agent["Python Agent\nagent/fetch_daily_events.py"]
    Agent --> Feeds["Open Institutional Feeds\n(e.g. EPFL Memento API)"]
    Agent --> Gemini["Gemini 2.5 Flash\n+ Google Search Grounding\n+ Pydantic Schema"]
    Feeds --> Merge["Validate, Deduplicate &\nPreserve Museum Entrances"]
    Gemini --> Merge
    Merge --> JSON["data/events.json"]
    JSON --> Pages["GitHub Pages\nInteractive D3 Canton Map"]
```

---

## 🚀 Enabling the Daily Cloud Agent on GitHub

1. Push this repository to GitHub and enable **GitHub Pages** (**Settings → Pages → Deploy from a branch → `main` / `/ (root)`**).
2. Create a free Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey).
3. In your GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**:
   - **Name:** `GEMINI_API_KEY`
   - **Secret:** *your API key*
4. Go to the **Actions** tab, select **Daily Swiss Events & Museums Web Agent**, and click **Run workflow** to trigger an immediate live web sync (or let it run automatically every morning at 06:15 CET).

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
GEMINI_API_KEY="your_key" python agent/fetch_daily_events.py
```
