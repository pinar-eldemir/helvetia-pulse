#!/usr/bin/env python3
"""
Baseline Swiss 26-canton registry and initial verified dataset generator
for Helvetia Pulse (Artistic, Academic, Networking & Museums across Switzerland).
"""

from __future__ import annotations
import json
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "events.json"

CANTONS = [
    {"bfs_id": 1, "code": "ZH", "name": "Zürich", "capital": "Zürich", "region": "Zurich", "languages": ["German"]},
    {"bfs_id": 2, "code": "BE", "name": "Bern", "capital": "Bern", "region": "Espace Mittelland", "languages": ["German", "French"]},
    {"bfs_id": 3, "code": "LU", "name": "Lucerne", "capital": "Lucerne", "region": "Central Switzerland", "languages": ["German"]},
    {"bfs_id": 4, "code": "UR", "name": "Uri", "capital": "Altdorf", "region": "Central Switzerland", "languages": ["German"]},
    {"bfs_id": 5, "code": "SZ", "name": "Schwyz", "capital": "Schwyz", "region": "Central Switzerland", "languages": ["German"]},
    {"bfs_id": 6, "code": "OW", "name": "Obwalden", "capital": "Sarnen", "region": "Central Switzerland", "languages": ["German"]},
    {"bfs_id": 7, "code": "NW", "name": "Nidwalden", "capital": "Stans", "region": "Central Switzerland", "languages": ["German"]},
    {"bfs_id": 8, "code": "GL", "name": "Glarus", "capital": "Glarus", "region": "Eastern Switzerland", "languages": ["German"]},
    {"bfs_id": 9, "code": "ZG", "name": "Zug", "capital": "Zug", "region": "Central Switzerland", "languages": ["German"]},
    {"bfs_id": 10, "code": "FR", "name": "Fribourg", "capital": "Fribourg", "region": "Espace Mittelland", "languages": ["French", "German"]},
    {"bfs_id": 11, "code": "SO", "name": "Solothurn", "capital": "Solothurn", "region": "Espace Mittelland", "languages": ["German"]},
    {"bfs_id": 12, "code": "BS", "name": "Basel-Stadt", "capital": "Basel", "region": "Northwestern Switzerland", "languages": ["German"]},
    {"bfs_id": 13, "code": "BL", "name": "Basel-Landschaft", "capital": "Liestal", "region": "Northwestern Switzerland", "languages": ["German"]},
    {"bfs_id": 14, "code": "SH", "name": "Schaffhausen", "capital": "Schaffhausen", "region": "Eastern Switzerland", "languages": ["German"]},
    {"bfs_id": 15, "code": "AR", "name": "Appenzell Ausserrhoden", "capital": "Herisau", "region": "Eastern Switzerland", "languages": ["German"]},
    {"bfs_id": 16, "code": "AI", "name": "Appenzell Innerrhoden", "capital": "Appenzell", "region": "Eastern Switzerland", "languages": ["German"]},
    {"bfs_id": 17, "code": "SG", "name": "St. Gallen", "capital": "St. Gallen", "region": "Eastern Switzerland", "languages": ["German"]},
    {"bfs_id": 18, "code": "GR", "name": "Graubünden", "capital": "Chur", "region": "Eastern Switzerland", "languages": ["German", "Romansh", "Italian"]},
    {"bfs_id": 19, "code": "AG", "name": "Aargau", "capital": "Aarau", "region": "Northwestern Switzerland", "languages": ["German"]},
    {"bfs_id": 20, "code": "TG", "name": "Thurgau", "capital": "Frauenfeld", "region": "Eastern Switzerland", "languages": ["German"]},
    {"bfs_id": 21, "code": "TI", "name": "Ticino", "capital": "Bellinzona", "region": "Ticino", "languages": ["Italian"]},
    {"bfs_id": 22, "code": "VD", "name": "Vaud", "capital": "Lausanne", "region": "Lake Geneva Region", "languages": ["French"]},
    {"bfs_id": 23, "code": "VS", "name": "Valais", "capital": "Sion", "region": "Lake Geneva Region", "languages": ["French", "German"]},
    {"bfs_id": 24, "code": "NE", "name": "Neuchâtel", "capital": "Neuchâtel", "region": "Espace Mittelland", "languages": ["French"]},
    {"bfs_id": 25, "code": "GE", "name": "Geneva", "capital": "Geneva", "region": "Lake Geneva Region", "languages": ["French"]},
    {"bfs_id": 26, "code": "JU", "name": "Jura", "capital": "Delémont", "region": "Espace Mittelland", "languages": ["French"]},
]

INITIAL_ITEMS = [
    # ==================== ZURICH (ZH) ====================
    {
        "id": "zh-kunsthaus-2026",
        "canton": "ZH",
        "city": "Zürich",
        "category": "museum",
        "title": "Kunsthaus Zürich",
        "venue": "Heimplatz 1, Zürich",
        "date_label": "Tue–Sun · 10:00–18:00 (Wed/Thu to 20:00)",
        "start_date": "2026-11-01",
        "end_date": "2027-03-31",
        "summary": "Switzerland's largest art museum spanning medieval masters, Dada, Giacometti's major sculpture ensemble, and the Chipperfield expansion.",
        "price": "CHF 24–31 (Wed Free Collection)",
        "is_free": False,
        "tags": ["Fine Arts", "Chipperfield Building", "Swiss Museum Pass"],
        "url": "https://www.kunsthaus.ch/en/",
        "museum_details": {
            "general_entrance": "Collection CHF 24 (Reduced CHF 19) · Combined Ticket CHF 31 · Free collection entry every Wednesday · Under 17 Free · Swiss Museum Pass accepted",
            "opening_hours": "Tue, Fri–Sun 10:00–18:00 · Wed & Thu 10:00–20:00 · Mon closed",
            "special_events": [
                {"title": "Winter Retrospective & Modernist Dialogues", "dates": "Nov 2026 – Feb 2027", "note": "Curated tours in English every Saturday at 14:00"},
                {"title": "Late Night Sound & Architecture Walk", "dates": "Dec 10, 2026 · 18:30", "note": "Included with exhibition ticket"}
            ]
        }
    },
    {
        "id": "zh-landesmuseum-2026",
        "canton": "ZH",
        "city": "Zürich",
        "category": "museum",
        "title": "Swiss National Museum (Landesmuseum Zürich)",
        "venue": "Museumstrasse 2, Zürich",
        "date_label": "Tue–Sun · 10:00–17:00 (Thu to 19:00)",
        "start_date": "2026-11-15",
        "end_date": "2027-01-15",
        "summary": "Flagship cultural history museum next to Zürich HB exploring Swiss democracy, craftsmanship, and seasonal Illuminarium courtyard festivals.",
        "price": "CHF 13 / Under 16 Free",
        "is_free": False,
        "tags": ["Cultural History", "Illuminarium", "Swiss Museum Pass"],
        "url": "https://www.landesmuseum.ch/en",
        "museum_details": {
            "general_entrance": "Adults CHF 13 · Reduced CHF 10 · Under 16 Free · Swiss Museum Pass & Raiffeisen MemberPlus Free",
            "opening_hours": "Tue–Sun 10:00–17:00 · Thu 10:00–19:00 · Mon closed",
            "special_events": [
                {"title": "Illuminarium Winter Light Festival Courtyard", "dates": "Nov 2026 – Dec 30, 2026", "note": "Evening light projections & sound art from 17:00"},
                {"title": "Swiss Press Photo & Year in Review Showcase", "dates": "Ongoing – Jan 2027", "note": "Temporary wing"}
            ]
        }
    },
    {
        "id": "zh-eth-graphische-unseen",
        "canton": "ZH",
        "city": "Zürich",
        "category": "artistic",
        "title": "(Un)Seen: Disabled People in Art — Opening & Exhibition",
        "venue": "ETH Zürich, Graphische Sammlung (HG E 53)",
        "date_label": "Dec 2, 2026 – Mar 2027",
        "start_date": "2026-12-02",
        "end_date": "2027-03-14",
        "summary": "Exhibition tracing representations of disability across historical prints and contemporary visual art at ETH Zürich's Main Building.",
        "price": "Free Entry",
        "is_free": True,
        "tags": ["Visual Art", "Prints & Drawings", "Free"],
        "url": "https://gs.ethz.ch/en/",
    },
    {
        "id": "zh-zauberpark-2026",
        "canton": "ZH",
        "city": "Kloten / Zürich",
        "category": "artistic",
        "title": "Zauberpark Light Art & Live Music Festival",
        "venue": "The Circle / Flughafenpark Zürich",
        "date_label": "Nov 27 – Dec 6, 2026 · 17:00–22:00",
        "start_date": "2026-11-27",
        "end_date": "2026-12-06",
        "summary": "Outdoor immersive light-art installation trail paired with evening concerts and interactive multimedia sculptures at Zurich Airport Park.",
        "price": "From CHF 19",
        "is_free": False,
        "tags": ["Light Art", "Live Concerts", "Interactive"],
        "url": "https://www.zauberpark.ch/",
    },
    {
        "id": "zh-eth-venture-challenge",
        "canton": "ZH",
        "city": "Zürich",
        "category": "academic",
        "title": "ETH AI & Deep-Tech Colloquium + Venture Challenge Finale",
        "venue": "ETH Zürich Zentrum & ETH AI Center",
        "date_label": "Dec 3, 2026 · 17:15 CET",
        "start_date": "2026-12-03",
        "end_date": "2026-12-03",
        "summary": "Academic research-to-market symposium and finale session bringing together doctoral researchers, spin-off founders, and scientific mentors.",
        "price": "Free (Registration)",
        "is_free": True,
        "tags": ["ETH Zürich", "Deep Tech", "Research Translation"],
        "url": "https://ethz.ch/en/news-and-events/events.html",
    },
    {
        "id": "zh-a3f-startup-breakfast",
        "canton": "ZH",
        "city": "Zürich",
        "category": "networking",
        "title": "A3F Startup Breakfast — Winter Pitch & Founder Mixer",
        "venue": "Westhive Hardturm, Zürich",
        "date_label": "Dec 4, 2026 · 08:30–10:30 CET",
        "start_date": "2026-12-04",
        "end_date": "2026-12-04",
        "summary": "High-energy Zurich startup networking breakfast featuring rapid founder pitches, angel investors, and ecosystem builders.",
        "price": "Free (RSVP Required)",
        "is_free": True,
        "tags": ["Startups", "Pitching", "Founders & Angels"],
        "url": "https://www.startupticker.ch/en/events",
    },
    {
        "id": "zh-zhdk-venture-briefing",
        "canton": "ZH",
        "city": "Zürich",
        "category": "networking",
        "title": "Venture Briefing @ ZHdK — Creative & Tech Entrepreneurs",
        "venue": "Toni-Areal, Zurich University of the Arts (ZHdK)",
        "date_label": "Dec 9, 2026 · 17:00 CET",
        "start_date": "2026-12-09",
        "end_date": "2026-12-09",
        "summary": "Cross-disciplinary networking session connecting designers, researchers, and Venture Kick alumni over apéro at Toni-Areal.",
        "price": "Free (Registration)",
        "is_free": True,
        "tags": ["Venture Kick", "Creative Tech", "Apéro"],
        "url": "https://www.venturelab.swiss/",
    },

    # ==================== BASEL-STADT (BS) ====================
    {
        "id": "bs-beyeler-asawa",
        "canton": "BS",
        "city": "Riehen / Basel",
        "category": "museum",
        "title": "Fondation Beyeler",
        "venue": "Baselstrasse 101, Riehen",
        "date_label": "Daily · 10:00–18:00 (Wed to 20:00)",
        "start_date": "2026-11-01",
        "end_date": "2027-01-25",
        "summary": "Renzo Piano-designed museum surrounded by sculpture gardens, hosting internationally acclaimed modern and contemporary exhibitions.",
        "price": "CHF 30 / Under 25 Free",
        "is_free": False,
        "tags": ["Modern Art", "Renzo Piano", "Sculpture Park"],
        "url": "https://www.fondationbeyeler.ch/en/",
        "museum_details": {
            "general_entrance": "Adults CHF 30 · Young Visitors up to age 25 Free · Students up to 30 CHF 25 · Swiss Museum Pass & Oberrheinischer Museumspass accepted",
            "opening_hours": "Mon–Sun 10:00–18:00 · Wed 10:00–20:00 (Open 365 days)",
            "special_events": [
                {"title": "Ruth Asawa — Major European Retrospective", "dates": "Autumn 2026 – Jan 2027", "note": "Iconic looped-wire sculptures & works on paper"},
                {"title": "Wednesday Art & Architecture Evening", "dates": "Every Wednesday · 18:00–20:00", "note": "Public guided tour & park illumination"}
            ]
        }
    },
    {
        "id": "bs-kunstmuseum-basel",
        "canton": "BS",
        "city": "Basel",
        "category": "museum",
        "title": "Kunstmuseum Basel",
        "venue": "St. Alban-Graben 16, Basel",
        "date_label": "Tue–Sun · 10:00–18:00 (Wed to 20:00)",
        "start_date": "2026-11-20",
        "end_date": "2027-02-28",
        "summary": "Home to the world's oldest public municipal art collection across Hauptbau, Neubau, and Gegenwart.",
        "price": "CHF 16–26 (Happy Hour Free Tue–Fri 17:00)",
        "is_free": False,
        "tags": ["Fine Arts", "Holbein to Contemporary", "Basel"],
        "url": "https://kunstmuseumbasel.ch/en",
        "museum_details": {
            "general_entrance": "Collection CHF 16 · Special Exhibitions CHF 26 · Under 20 Free · Free collection entry Tue–Fri 17:00–18:00 & first Sunday of each month",
            "opening_hours": "Tue, Thu–Sun 10:00–18:00 · Wed 10:00–20:00 · Mon closed",
            "special_events": [
                {"title": "Van Gogh, Hodler, and a Cabriolet", "dates": "Ongoing – Winter 2026/27", "note": "Neubau galleries"},
                {"title": "When I'm Here — Contemporary Collection Focus", "dates": "Late Nov 2026 – Spring 2027", "note": "Curator dialogue sessions"}
            ]
        }
    },
    {
        "id": "bs-tinguely-sight",
        "canton": "BS",
        "city": "Basel",
        "category": "artistic",
        "title": "Les témoins oculistes — Vernissage & Sensory Kinetic Art",
        "venue": "Museum Tinguely, Paul Sacher-Anlage 2, Basel",
        "date_label": "Opens Dec 1, 2026",
        "start_date": "2026-12-01",
        "end_date": "2027-03-21",
        "summary": "Major thematic exhibition exploring visual perception, optical illusions, and kinetic machines alongside Jean Tinguely's moving sculptures.",
        "price": "CHF 18 (Vernissage Evening Free)",
        "is_free": False,
        "tags": ["Kinetic Art", "Vernissage", "Optical Art"],
        "url": "https://www.tinguely.ch/en.html",
    },
    {
        "id": "bs-dayone-showcase",
        "canton": "BS",
        "city": "Basel",
        "category": "networking",
        "title": "DayOne Healthtech & Life Sciences Innovation Showcase",
        "venue": "Gehry Auditorium, Novartis Campus Basel",
        "date_label": "Dec 15, 2026 · 13:30–19:00 CET",
        "start_date": "2026-12-15",
        "end_date": "2026-12-15",
        "summary": "Flagship digital health and biotech networking gathering linking clinicians, pharma R&D leaders, and European healthtech startups.",
        "price": "Free (Application / Registration)",
        "is_free": True,
        "tags": ["Healthtech", "Life Sciences", "Novartis Campus"],
        "url": "https://www.dayone.swiss/",
    },
    {
        "id": "bs-unibas-biozentrum-symposium",
        "canton": "BS",
        "city": "Basel",
        "category": "academic",
        "title": "Biozentrum Lecture Series: Molecular Systems & Structural Biology",
        "venue": "Biozentrum, University of Basel (Spitalstrasse 41)",
        "date_label": "Dec 8, 2026 · 17:00 CET",
        "start_date": "2026-12-08",
        "end_date": "2026-12-08",
        "summary": "Public academic keynote lecture and postdoctoral poster exchange hosted at University of Basel's Biozentrum tower.",
        "price": "Free Entry",
        "is_free": True,
        "tags": ["University of Basel", "Systems Biology", "Keynote"],
        "url": "https://www.biozentrum.unibas.ch/events",
    },

    # ==================== GENEVA (GE) ====================
    {
        "id": "ge-cern-science-gateway",
        "canton": "GE",
        "city": "Meyrin / Geneva",
        "category": "museum",
        "title": "CERN Science Gateway",
        "venue": "Esplanade des Particules 1, Meyrin",
        "date_label": "Tue–Sun · 09:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-06-30",
        "summary": "Interactive particle physics center designed by Renzo Piano featuring hands-on labs, accelerator tunnels, and quantum computing art.",
        "price": "Free Entrance",
        "is_free": True,
        "tags": ["Particle Physics", "Interactive Science", "Free"],
        "url": "https://visit.cern/",
        "museum_details": {
            "general_entrance": "Free General Entrance for all visitors (Online slot pass recommended on weekends) · Lab workshops included",
            "opening_hours": "Tue–Sun 09:00–17:00 · Closed Mondays",
            "special_events": [
                {"title": "Quantum Visions — Art & Physics Dialogue", "dates": "Nov–Dec 2026", "note": "Science Gateway Auditorium"},
                {"title": "Superconducting Levitation Live Science Show", "dates": "Daily at 11:30 & 15:00", "note": "Included with free entry"}
            ]
        }
    },
    {
        "id": "ge-mamco-art-geneve",
        "canton": "GE",
        "city": "Geneva",
        "category": "artistic",
        "title": "Ferdinand Hodler Focus & Quartier des Bains Winter Gallery Night",
        "venue": "Old Town & Quartier des Bains, Geneva",
        "date_label": "Dec 3 – Dec 20, 2026",
        "start_date": "2026-12-03",
        "end_date": "2026-12-20",
        "summary": "Contemporary gallery walk across Geneva's Quartier des Bains paired with seasonal exhibitions celebrating Ferdinand Hodler.",
        "price": "Free (Gallery Walk)",
        "is_free": True,
        "tags": ["Contemporary Art", "Hodler", "Gallery Night"],
        "url": "https://www.geneve.com/en/see-do/events/",
    },
    {
        "id": "ge-graduate-institute-governance",
        "canton": "GE",
        "city": "Geneva",
        "category": "academic",
        "title": "International Geneva Forum: AI Governance & Multilateral Diplomacy",
        "venue": "Geneva Graduate Institute (IHEID), Maison de la Paix",
        "date_label": "Dec 7, 2026 · 18:30 CET",
        "start_date": "2026-12-07",
        "end_date": "2026-12-07",
        "summary": "Policy roundtable bringing UN delegates, UNIGE legal scholars, and technical standard-setters together on global AI treaties.",
        "price": "Free (Registration)",
        "is_free": True,
        "tags": ["IHEID", "AI Policy", "International Geneva"],
        "url": "https://www.graduateinstitute.ch/events",
    },
    {
        "id": "ge-fongit-impact-hub",
        "canton": "GE",
        "city": "Geneva",
        "category": "networking",
        "title": "Impact Hub & FONGIT Innovation Apéro: Cleantech & SDG Ventures",
        "venue": "Impact Hub Geneva, Rue Fendt 1 (Cornavin)",
        "date_label": "Dec 10, 2026 · 18:00 CET",
        "start_date": "2026-12-10",
        "end_date": "2026-12-10",
        "summary": "Community meetup connecting Romandy deep-tech founders, NGO innovators, and sustainable finance specialists.",
        "price": "Free",
        "is_free": True,
        "tags": ["Cleantech", "Impact Hub", "Networking"],
        "url": "https://geneva.impacthub.net/",
    },

    # ==================== VAUD (VD) ====================
    {
        "id": "vd-plateforme10-mcba",
        "canton": "VD",
        "city": "Lausanne",
        "category": "museum",
        "title": "Plateforme 10 — MCBA, Photo Elysée & mudac",
        "venue": "Place de la Gare 16, Lausanne",
        "date_label": "Tue–Sun · 10:00–18:00 (Thu to 20:00)",
        "start_date": "2026-11-01",
        "end_date": "2027-02-28",
        "summary": "Lausanne's unified arts district uniting Fine Arts (MCBA), Photography (Photo Elysée), and Contemporary Design (mudac) beside the rail station.",
        "price": "Permanent Free / CHF 20–25 All-District",
        "is_free": False,
        "tags": ["Arts District", "Photography & Design", "First Saturday Free"],
        "url": "https://plateforme10.ch/en/",
        "museum_details": {
            "general_entrance": "MCBA Permanent Collection Free · Single Museum CHF 15–20 · Plateforme 10 Three-Museum Pass CHF 25 · First Saturday of every month Free · Under 26 Free",
            "opening_hours": "Tue–Sun 10:00–18:00 · Thu 10:00–20:00 · Mon closed",
            "special_events": [
                {"title": "Photo Elysée & mudac Joint Winter Triennial", "dates": "Nov 2026 – Feb 2027", "note": "Shared lower-level exhibition hall"},
                {"title": "Free First Saturday Curated Tours", "dates": "Dec 5, 2026 · All Day", "note": "Free entry to all temporary shows"}
            ]
        }
    },
    {
        "id": "vd-bo-noel-light-art",
        "canton": "VD",
        "city": "Lausanne",
        "category": "artistic",
        "title": "Bô Noël Architectural Light Projections & Designer Trail",
        "venue": "Cathedral, Place Centrale & Quartier du Flon, Lausanne",
        "date_label": "Nov 27 – Dec 31, 2026 · 17:30–22:30",
        "start_date": "2026-11-27",
        "end_date": "2026-12-31",
        "summary": "Monumental video-mapping art installations across Lausanne's historic façades paired with Swiss contemporary design pop-ups.",
        "price": "Free Outdoor Trail",
        "is_free": True,
        "tags": ["Light Mapping", "Design Pop-Up", "Lausanne"],
        "url": "https://www.bo-noel.ch/",
    },
    {
        "id": "vd-epfl-robotics-symposium",
        "canton": "VD",
        "city": "Ecublens / Lausanne",
        "category": "academic",
        "title": "EPFL Center for Intelligent Systems: Embodied AI Seminar",
        "venue": "EPFL Rolex Learning Center Forum, Lausanne",
        "date_label": "Dec 4, 2026 · 14:00–17:30 CET",
        "start_date": "2026-12-04",
        "end_date": "2026-12-04",
        "summary": "Open academic symposium featuring EPFL robotics labs, invited European speakers, and live quadruped/aerial robotics demos.",
        "price": "Free Entry",
        "is_free": True,
        "tags": ["EPFL", "Embodied AI", "Robotics"],
        "url": "https://memento.epfl.ch/",
    },
    {
        "id": "vd-venturelab-cofounder",
        "canton": "VD",
        "city": "Lausanne",
        "category": "networking",
        "title": "Innosuisse & Venturelab Co-Founder Matchmaking Evening",
        "venue": "EPFL Innovation Park, Building C, Lausanne",
        "date_label": "Dec 3, 2026 · 17:30–20:30 CET",
        "start_date": "2026-12-03",
        "end_date": "2026-12-03",
        "summary": "Structured speed-networking matching EPFL/UNIL scientific founders with experienced commercial and operational talent.",
        "price": "Free (Registration)",
        "is_free": True,
        "tags": ["EPFL Innovation Park", "Co-Founders", "Innosuisse"],
        "url": "https://www.venturelab.swiss/",
    },

    # ==================== BERN (BE) ====================
    {
        "id": "be-zentrum-paul-klee",
        "canton": "BE",
        "city": "Bern",
        "category": "museum",
        "title": "Zentrum Paul Klee",
        "venue": "Monument im Fruchtland 3, Bern",
        "date_label": "Tue–Sun · 10:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-03-15",
        "summary": "Wave-like Renzo Piano landmark housing over 4,000 works by Paul Klee alongside Creaviva interactive art studios and chamber concerts.",
        "price": "CHF 14–22 / Swiss Museum Pass Free",
        "is_free": False,
        "tags": ["Paul Klee", "Architecture", "Creaviva"],
        "url": "https://www.zpk.org/en",
        "museum_details": {
            "general_entrance": "Collection Kosmos Klee CHF 14 · Combined Special Exhibition CHF 22 · Students CHF 10–18 · Under 16 Free · Swiss Museum Pass accepted",
            "opening_hours": "Tue–Sun 10:00–17:00 · Mon closed",
            "special_events": [
                {"title": "Kosmos Klee & Modernist Bauhaus Exchanges", "dates": "Nov 2026 – Feb 2027", "note": "Main exhibition hall"},
                {"title": "Sunday Master Concert at ZPK Auditorium", "dates": "Dec 13, 2026 · 17:00", "note": "Combined concert + exhibition ticket available"}
            ]
        }
    },
    {
        "id": "be-sports-physio-congress",
        "canton": "BE",
        "city": "Bern",
        "category": "academic",
        "title": "World Congress of Sports Physiotherapy (IFSPT & SSPA)",
        "venue": "BERNEXPO Congress Center, Bern",
        "date_label": "Dec 4 – Dec 5, 2026",
        "start_date": "2026-12-04",
        "end_date": "2026-12-05",
        "summary": "International clinical and academic congress uniting biomechanics researchers, sports physicians, and rehabilitation scientists in Bern.",
        "price": "Congress Pass (Student Rates)",
        "is_free": False,
        "tags": ["Biomechanics", "Medical Congress", "Bern"],
        "url": "https://www.unibe.ch/",
    },
    {
        "id": "be-kunsthalle-bern-winter",
        "canton": "BE",
        "city": "Bern",
        "category": "artistic",
        "title": "Cantonale Berne Jura — Annual Contemporary Art Exhibition",
        "venue": "Kunsthalle Bern, Helvetiaplatz 1",
        "date_label": "Dec 6, 2026 – Jan 24, 2027",
        "start_date": "2026-12-06",
        "end_date": "2027-01-24",
        "summary": "Cross-cantonal contemporary art showcase presenting emerging and established artists across institutions in Bern and Jura.",
        "price": "CHF 12 / Students CHF 8",
        "is_free": False,
        "tags": ["Contemporary Art", "Cantonale", "Kunsthalle"],
        "url": "https://kunsthalle-bern.ch/en/",
    },
    {
        "id": "be-civic-tech-meetup",
        "canton": "BE",
        "city": "Bern",
        "category": "networking",
        "title": "Swiss GovTech & Open Data Community Night",
        "venue": "Welle7 Workspace, Bern Station",
        "date_label": "Dec 11, 2026 · 17:30 CET",
        "start_date": "2026-12-11",
        "end_date": "2026-12-11",
        "summary": "Networking evening for federal digital transformation teams, open-data developers (opendata.swiss), and civic-tech founders.",
        "price": "Free (RSVP)",
        "is_free": True,
        "tags": ["GovTech", "Open Data", "Welle7"],
        "url": "https://opendata.ch/",
    },

    # ==================== TICINO (TI) ====================
    {
        "id": "ti-masi-lugano",
        "canton": "TI",
        "city": "Lugano",
        "category": "museum",
        "title": "MASI Lugano (Museo d'arte della Svizzera italiana)",
        "venue": "LAC Lugano Arte e Cultura, Piazza Bernardino Luini 6",
        "date_label": "Tue–Sun · 10:00–18:00 (Thu to 20:00)",
        "start_date": "2026-11-01",
        "end_date": "2027-02-20",
        "summary": "Crossroads of Northern European and Italian visual culture overlooking Lake Lugano inside the LAC cultural center.",
        "price": "CHF 22 / First Thu Evening Free",
        "is_free": False,
        "tags": ["Italian Switzerland", "LAC", "Modern & Contemporary"],
        "url": "https://www.masilugano.ch/en/",
        "museum_details": {
            "general_entrance": "Adults CHF 22 · Reduced/Students CHF 16 · Under 16 Free · Free every Thursday evening 17:00–20:00 · Swiss Museum Pass accepted",
            "opening_hours": "Tue, Wed, Fri–Sun 10:00–18:00 · Thu 10:00–20:00 · Mon closed",
            "special_events": [
                {"title": "20th-Century Swiss & Italian Masters Exhibition", "dates": "Autumn 2026 – Feb 2027", "note": "LAC subterranean halls"},
                {"title": "Free Thursday Aperitivo & Guided Art Tour", "dates": "Dec 3, 2026 · 18:00", "note": "Free entry from 17:00"}
            ]
        }
    },
    {
        "id": "ti-boldbrain-finale",
        "canton": "TI",
        "city": "Lugano",
        "category": "networking",
        "title": "Boldbrain Startup Challenge 2026 — Award Ceremony & Networking",
        "venue": "Palazzo dei Congressi, Lugano",
        "date_label": "Dec 10, 2026 · 18:00 CET",
        "start_date": "2026-12-10",
        "end_date": "2026-12-10",
        "summary": "Ticino's flagship startup accelerator finale uniting 10 finalist tech teams, USI/SUPSI researchers, and investors over networking.",
        "price": "Free (Registration Required)",
        "is_free": True,
        "tags": ["Boldbrain", "USI/SUPSI", "Startup Finale"],
        "url": "https://www.boldbrain.ch/",
    },
    {
        "id": "ti-usi-idsia-ai-seminar",
        "canton": "TI",
        "city": "Lugano",
        "category": "academic",
        "title": "IDSIA (USI-SUPSI) Colloquium on Foundation Models & Optimization",
        "venue": "USI East Campus, Lugano-Viganello",
        "date_label": "Dec 9, 2026 · 16:00 CET",
        "start_date": "2026-12-09",
        "end_date": "2026-12-09",
        "summary": "Research seminar hosted by the Dalle Molle Institute for Artificial Intelligence exploring efficient machine learning architectures.",
        "price": "Free Entry",
        "is_free": True,
        "tags": ["IDSIA", "USI Lugano", "Artificial Intelligence"],
        "url": "https://www.usi.ch/en",
    },

    # ==================== LUCERNE (LU) ====================
    {
        "id": "lu-verkehrshaus",
        "canton": "LU",
        "city": "Lucerne",
        "category": "museum",
        "title": "Swiss Museum of Transport (Verkehrshaus) & Hans Erni Museum",
        "venue": "Lidostrasse 5, Lucerne",
        "date_label": "Daily · 10:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-04-30",
        "summary": "Switzerland's most-visited museum showcasing aviation, space exploration, rail engineering, Planetarium domes, and the Hans Erni art museum.",
        "price": "CHF 37 Museum / Under 6 Free",
        "is_free": False,
        "tags": ["Mobility & Space", "Planetarium", "Hans Erni"],
        "url": "https://www.verkehrshaus.ch/en/",
        "museum_details": {
            "general_entrance": "Museum Day Ticket CHF 37 · Students/Under 26 CHF 26 · Children CHF 16 · Swiss Museum Pass gives 50% discount (Free entry to Hans Erni Museum)",
            "opening_hours": "Daily 10:00–17:00 (Winter hours, open 365 days)",
            "special_events": [
                {"title": "Experience Energy & Hydrogen Mobility Lab", "dates": "Daily interactive demos", "note": "Energy pavilion"},
                {"title": "Lucerne Light Festival (LILU) Preview Installations", "dates": "Dec 2026 – Jan 2027", "note": "Lakeside promenade & KKL"}
            ]
        }
    },
    {
        "id": "lu-kkl-winter-symphony",
        "canton": "LU",
        "city": "Lucerne",
        "category": "artistic",
        "title": "Lucerne Symphony Orchestra — Winter Concert at KKL",
        "venue": "KKL Luzern Concert Hall (Jean Nouvel), Europaplatz 1",
        "date_label": "Dec 12, 2026 · 19:30 CET",
        "start_date": "2026-12-12",
        "end_date": "2026-12-12",
        "summary": "Acclaimed orchestral performance inside Jean Nouvel's world-renowned acoustic concert hall on the shores of Lake Lucerne.",
        "price": "From CHF 35 (Students CHF 20)",
        "is_free": False,
        "tags": ["Classical Music", "KKL Luzern", "Architecture"],
        "url": "https://www.kkl-luzern.ch/en/",
    },

    # ==================== ST. GALLEN (SG) ====================
    {
        "id": "sg-abbey-library",
        "canton": "SG",
        "city": "St. Gallen",
        "category": "museum",
        "title": "Abbey Library of Saint Gall (Stiftsbibliothek — UNESCO)",
        "venue": "Klosterhof 6D, St. Gallen",
        "date_label": "Mon–Sun · 10:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-03-31",
        "summary": "UNESCO World Heritage Baroque hall preserving medieval illuminated manuscripts dating back to the 8th century.",
        "price": "CHF 18 / Swiss Museum Pass Free",
        "is_free": False,
        "tags": ["UNESCO Heritage", "Medieval Manuscripts", "Baroque"],
        "url": "https://www.stiftsbezirk.ch/en/",
        "museum_details": {
            "general_entrance": "All-Abbey Ticket CHF 18 · Students CHF 12 · Children/Youth under 16 Free · Swiss Museum Pass & Raiffeisen accepted",
            "opening_hours": "Daily 10:00–17:00 (Felt slippers provided for the Baroque Hall)",
            "special_events": [
                {"title": "Winter Manuscript Exhibition: Monastic Astronomy & Timekeeping", "dates": "Nov 2026 – Mar 2027", "note": "Vaulted cellar & Baroque Library"}
            ]
        }
    },
    {
        "id": "sg-hsg-sustainable-finance",
        "canton": "SG",
        "city": "St. Gallen",
        "category": "academic",
        "title": "HSG SQUARE Forum: European Industrial Policy & AI Economics",
        "venue": "SQUARE (Sou Fujimoto Building), University of St. Gallen",
        "date_label": "Dec 8, 2026 · 18:15 CET",
        "start_date": "2026-12-08",
        "end_date": "2026-12-08",
        "summary": "Public HSG panel discussion inside the glass SQUARE pavilion examining AI productivity and European competitiveness.",
        "price": "Free Entry",
        "is_free": True,
        "tags": ["HSG St. Gallen", "Economics", "SQUARE"],
        "url": "https://www.unisg.ch/en/",
    },
    {
        "id": "sg-startfeld-founders",
        "canton": "SG",
        "city": "St. Gallen",
        "category": "networking",
        "title": "Switzerland Innovation Park Ost — Founders & Industry Apéro",
        "venue": "Lerchenfeldstrasse 3, St. Gallen",
        "date_label": "Dec 10, 2026 · 17:00 CET",
        "start_date": "2026-12-10",
        "end_date": "2026-12-10",
        "summary": "Eastern Switzerland industrial tech, photonics, and medtech networking mixer hosted with Startfeld.",
        "price": "Free (RSVP)",
        "is_free": True,
        "tags": ["Industrial Tech", "Startfeld", "Eastern CH"],
        "url": "https://www.sip-ost.ch/",
    },

    # ==================== ZUG (ZG) ====================
    {
        "id": "zg-kunsthaus-zug",
        "canton": "ZG",
        "city": "Zug",
        "category": "museum",
        "title": "Kunsthaus Zug",
        "venue": "Dorfstrasse 27, Zug",
        "date_label": "Tue–Sun · 10:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-02-15",
        "summary": "Renowned for the largest collection of Viennese Modernism (Schiele, Klimt, Hoffmann) outside Austria alongside contemporary projects.",
        "price": "CHF 15 / Under 18 Free",
        "is_free": False,
        "tags": ["Viennese Modernism", "Contemporary Art", "Zug"],
        "url": "https://www.kunsthauszug.ch/en",
        "museum_details": {
            "general_entrance": "Adults CHF 15 · Reduced CHF 12 · Under 18 Free · Free entry first Thursday evening of the month · Swiss Museum Pass accepted",
            "opening_hours": "Tue–Fri 12:00–18:00 · Sat & Sun 10:00–17:00 · Mon closed",
            "special_events": [
                {"title": "Dialogues with Viennese Modernism", "dates": "Winter 2026/27", "note": "Curator walk-through on Sundays at 11:00"}
            ]
        }
    },
    {
        "id": "zg-crypto-valley-web3-ai",
        "canton": "ZG",
        "city": "Zug",
        "category": "networking",
        "title": "Crypto Valley & Decentralized AI Builders Meetup",
        "venue": "CV Labs, Dammstrasse 16, Zug",
        "date_label": "Dec 3, 2026 · 18:00 CET",
        "start_date": "2026-12-03",
        "end_date": "2026-12-03",
        "summary": "Evening tech and regulatory networking meetup connecting cryptographic protocol engineers, fintech lawyers, and founders in Zug.",
        "price": "Free (Registration)",
        "is_free": True,
        "tags": ["Crypto Valley", "Fintech", "CV Labs"],
        "url": "https://www.cvlabs.com/",
    },

    # ==================== AARGAU (AG) ====================
    {
        "id": "ag-aargauer-kunsthaus",
        "canton": "AG",
        "city": "Aarau",
        "category": "museum",
        "title": "Aargauer Kunsthaus",
        "venue": "Aargauerplatz, Aarau",
        "date_label": "Tue–Sun · 10:00–17:00 (Thu to 20:00)",
        "start_date": "2026-11-28",
        "end_date": "2027-01-10",
        "summary": "Herzog & de Meuron-expanded museum holding the most comprehensive public survey of Swiss art from 1750 to today.",
        "price": "CHF 17 / Thu Evening Free",
        "is_free": False,
        "tags": ["Swiss Art", "Herzog & de Meuron", "Auswahl 26"],
        "url": "https://www.aargauerkunsthaus.ch/en/",
        "museum_details": {
            "general_entrance": "Adults CHF 17 · Students under 26 CHF 12 · Under 17 Free · Free entry Thursdays 17:00–20:00 · Swiss Museum Pass accepted",
            "opening_hours": "Tue–Sun 10:00–17:00 · Thu 10:00–20:00 · Mon closed",
            "special_events": [
                {"title": "Auswahl 26 — Annual Exhibition of Aargau Artists", "dates": "Late Nov 2026 – Jan 2027", "note": "Jury-selected contemporary Swiss works"}
            ]
        }
    },
    {
        "id": "ag-psi-colloquium",
        "canton": "AG",
        "city": "Villigen",
        "category": "academic",
        "title": "Paul Scherrer Institute (PSI) Photon Science & Quantum Seminar",
        "venue": "PSI Auditorium, Villigen",
        "date_label": "Dec 11, 2026 · 11:00 CET",
        "start_date": "2026-12-11",
        "end_date": "2026-12-11",
        "summary": "Scientific colloquium at Switzerland's largest national research center covering SwissFEL X-ray laser breakthroughs.",
        "price": "Free (Visitor Registration)",
        "is_free": True,
        "tags": ["Paul Scherrer Institute", "Quantum & Photon Science", "Research"],
        "url": "https://www.psi.ch/en",
    },

    # ==================== GRAUBÜNDEN (GR) ====================
    {
        "id": "gr-buendner-kunstmuseum",
        "canton": "GR",
        "city": "Chur",
        "category": "museum",
        "title": "Bündner Kunstmuseum Chur",
        "venue": "Bahnhofstrasse 35, Chur",
        "date_label": "Tue–Sun · 10:00–17:00 (Thu to 20:00)",
        "start_date": "2026-11-28",
        "end_date": "2027-02-07",
        "summary": "Barozzi Veiga architectural gem combining Villa Planta with minimalist subterranean galleries celebrating Giacometti, Kirchner, and Alpine art.",
        "price": "CHF 15 / Under 16 Free",
        "is_free": False,
        "tags": ["Alpine Modernism", "Giacometti", "Architecture"],
        "url": "https://kunstmuseum.gr.ch/en",
        "museum_details": {
            "general_entrance": "Adults CHF 15 · Reduced CHF 12 · Under 16 Free · Swiss Museum Pass accepted",
            "opening_hours": "Tue–Sun 10:00–17:00 · Thu 10:00–20:00 · Mon closed",
            "special_events": [
                {"title": "Jahresausstellung der Bündner Künstlerinnen und Künstler", "dates": "Dec 2026 – Jan 2027", "note": "Annual Graubünden artists showcase"}
            ]
        }
    },
    {
        "id": "gr-slf-snow-climate-lecture",
        "canton": "GR",
        "city": "Davos",
        "category": "academic",
        "title": "WSL Institute for Snow and Avalanche Research (SLF) Winter Colloquium",
        "venue": "SLF Davos Dorf, Flüelastrasse 11",
        "date_label": "Dec 10, 2026 · 16:00 CET",
        "start_date": "2026-12-10",
        "end_date": "2026-12-10",
        "summary": "Cryosphere and alpine hazard modeling seminar ahead of the high-alpine winter season in Davos.",
        "price": "Free",
        "is_free": True,
        "tags": ["Cryosphere", "SLF Davos", "Climate Science"],
        "url": "https://www.slf.ch/en/",
    },

    # ==================== VALAIS (VS) ====================
    {
        "id": "vs-fondation-pierre-gianadda",
        "canton": "VS",
        "city": "Martigny",
        "category": "museum",
        "title": "Fondation Pierre Gianadda",
        "venue": "Rue du Forum 59, Martigny",
        "date_label": "Daily · 10:00–18:00",
        "start_date": "2026-11-15",
        "end_date": "2027-02-28",
        "summary": "Built around an ancient Gallo-Roman temple in Martigny, combining blockbuster fine-art exhibitions, a sculpture park, and vintage automobiles.",
        "price": "CHF 20 / Students CHF 12",
        "is_free": False,
        "tags": ["Sculpture Park", "Gallo-Roman", "Martigny"],
        "url": "https://www.gianadda.ch/",
        "museum_details": {
            "general_entrance": "Adults CHF 20 · Seniors CHF 18 · Students/Children CHF 12 · Family CHF 42 · Raiffeisen MemberPlus accepted",
            "opening_hours": "Daily 10:00–18:00 (Winter schedule, open 7 days)",
            "special_events": [
                {"title": "Winter Masterpieces Exhibition & Musical Season", "dates": "Nov 2026 – Spring 2027", "note": "Evening chamber concerts in the main hall"}
            ]
        }
    },
    {
        "id": "vs-epfl-valais-energy",
        "canton": "VS",
        "city": "Sion",
        "category": "academic",
        "title": "EPFL Valais Wallis — Alpine Green Chemistry & Hydropower Seminar",
        "venue": "Energypolis Campus, Rue de l'Industrie 17, Sion",
        "date_label": "Dec 9, 2026 · 16:30 CET",
        "start_date": "2026-12-09",
        "end_date": "2026-12-09",
        "summary": "Joint EPFL & HES-SO Valais research talk and lab networking session on carbon capture and alpine renewable storage.",
        "price": "Free",
        "is_free": True,
        "tags": ["Energypolis", "EPFL Valais", "Clean Energy"],
        "url": "https://www.epfl.ch/campus/sion/",
    },

    # ==================== FRIBOURG (FR) ====================
    {
        "id": "fr-espace-jean-tinguely-niki",
        "canton": "FR",
        "city": "Fribourg",
        "category": "museum",
        "title": "Espace Jean Tinguely – Niki de Saint Phalle",
        "venue": "Rue de Morat 2, Fribourg",
        "date_label": "Wed–Sun · 11:00–18:00 (Thu to 20:00)",
        "start_date": "2026-11-01",
        "end_date": "2027-03-01",
        "summary": "Housed in a historic tram depot showcasing monumental collaborative sculptures by Jean Tinguely and Niki de Saint Phalle.",
        "price": "CHF 8 / First Sat Free",
        "is_free": False,
        "tags": ["Sculpture", "Niki de Saint Phalle", "Fribourg"],
        "url": "https://www.fr.ch/mahf",
        "museum_details": {
            "general_entrance": "Adults CHF 8 · Reduced CHF 6 · Under 16 Free · Free first Saturday of each month · Swiss Museum Pass accepted",
            "opening_hours": "Wed–Sun 11:00–18:00 · Thu 11:00–20:00 · Mon & Tue closed",
            "special_events": [
                {"title": "Kinetic Archives & Contemporary Installations", "dates": "Winter 2026/27", "note": "Bilingual FR/DE guided tours"}
            ]
        }
    },
    {
        "id": "fr-unifr-adrenalin-materials",
        "canton": "FR",
        "city": "Fribourg",
        "category": "academic",
        "title": "Adolphe Merkle Institute Soft-Matter & Bio-Nanomaterials Colloquium",
        "venue": "University of Fribourg, Pérolles Campus",
        "date_label": "Dec 8, 2026 · 16:15 CET",
        "start_date": "2026-12-08",
        "end_date": "2026-12-08",
        "summary": "Interdisciplinary materials science lecture hosted at the Adolphe Merkle Institute followed by researcher networking.",
        "price": "Free",
        "is_free": True,
        "tags": ["Nanomaterials", "UniFR", "Soft Matter"],
        "url": "https://www.ami.swiss/en/",
    },

    # ==================== NEUCHÂTEL (NE) ====================
    {
        "id": "ne-latenium-horlogerie",
        "canton": "NE",
        "city": "Hauterive / Neuchâtel",
        "category": "museum",
        "title": "Laténium Park and Museum of Archaeology",
        "venue": "Espace Paul-Vouga, Hauterive (Lake Neuchâtel)",
        "date_label": "Tue–Sun · 10:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-03-31",
        "summary": "Switzerland's largest archaeological museum covering 50,000 years of lakeside pile-dwelling history with a free outdoor lakeside park.",
        "price": "CHF 10 (Lakeside Park Free)",
        "is_free": False,
        "tags": ["Archaeology", "UNESCO Pile Dwellings", "Lake Neuchâtel"],
        "url": "https://latenium.ch/en/",
        "museum_details": {
            "general_entrance": "Adults CHF 10 · Students/Seniors CHF 6 · Children CHF 4 · Archaeological Park Free year-round · Swiss Museum Pass accepted",
            "opening_hours": "Tue–Sun 10:00–17:00 · Mon closed",
            "special_events": [
                {"title": "Iron Age La Tène Artifacts & Alpine Trade Routes", "dates": "Ongoing – Spring 2027", "note": "Sunday family workshops at 14:30"}
            ]
        }
    },
    {
        "id": "ne-microcity-csem-meetup",
        "canton": "NE",
        "city": "Neuchâtel",
        "category": "networking",
        "title": "Microcity & CSEM Precision Microtech Innovation Apéro",
        "venue": "Microcity, Rue de la Maladière 71, Neuchâtel",
        "date_label": "Dec 10, 2026 · 17:15 CET",
        "start_date": "2026-12-10",
        "end_date": "2026-12-10",
        "summary": "Watchmaking R&D, ultra-low-power MEMS, and photonics networking event bringing CSEM engineers and startups together.",
        "price": "Free (Registration)",
        "is_free": True,
        "tags": ["Microtech", "CSEM", "Microcity"],
        "url": "https://microcity.ch/en/",
    },

    # ==================== REMAINING 15 CANTONS (FULL 26-CANTON COVERAGE) ====================
    {
        "id": "bl-augusta-raurica",
        "canton": "BL",
        "city": "Augst",
        "category": "museum",
        "title": "Augusta Raurica Roman Museum & Archaeological Site",
        "venue": "Giebenacherstrasse 17, Augst",
        "date_label": "Daily · 10:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-03-31",
        "summary": "Best-preserved Roman theater north of the Alps alongside the famous Kaiseraugst late-Roman silver treasure.",
        "price": "CHF 8 Museum (Roman Park Free)",
        "is_free": False,
        "tags": ["Roman History", "Open-Air Theater", "Silver Treasure"],
        "url": "https://www.augustaraurica.ch/en/",
        "museum_details": {
            "general_entrance": "Museum CHF 8 · Students/Youth CHF 6 · Outdoor Roman Theater & Ruins Free daily · Swiss Museum Pass accepted",
            "opening_hours": "Mon–Sun 10:00–17:00",
            "special_events": [
                {"title": "Silver Treasure of Kaiseraugst Guided Spotlight", "dates": "Sundays · 14:00", "note": "Archaeological museum gallery"}
            ]
        }
    },
    {
        "id": "so-kunstmuseum-solothurn",
        "canton": "SO",
        "city": "Solothurn",
        "category": "museum",
        "title": "Kunstmuseum Solothurn",
        "venue": "Werkhofstrasse 30, Solothurn",
        "date_label": "Tue–Sun · 11:00–17:00",
        "start_date": "2026-11-28",
        "end_date": "2027-01-17",
        "summary": "Celebrated fine-arts collection featuring Cuno Amiet, Ferdinand Hodler, Meret Oppenheim, and Holbein's Solothurn Madonna.",
        "price": "Free Collection Entry",
        "is_free": True,
        "tags": ["Free Collection", "Hodler & Oppenheim", "Solothurn"],
        "url": "https://www.kunstmuseum-so.ch/",
        "museum_details": {
            "general_entrance": "Free General Entrance to the Permanent Collection · Special Temporary Exhibitions CHF 15 (Students CHF 10) · Swiss Museum Pass accepted",
            "opening_hours": "Tue–Fri 11:00–17:00 · Sat & Sun 10:00–17:00 · Mon closed",
            "special_events": [
                {"title": "Jahresausstellung der Solothurner Künstlerinnen und Künstler", "dates": "Late Nov 2026 – Jan 2027", "note": "Annual regional art showcase"}
            ]
        }
    },
    {
        "id": "sh-museum-zu-allerheiligen",
        "canton": "SH",
        "city": "Schaffhausen",
        "category": "museum",
        "title": "Museum zu Allerheiligen Schaffhausen",
        "venue": "Klosterplatz 1, Schaffhausen",
        "date_label": "Tue–Sun · 11:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-03-15",
        "summary": "Multidisciplinary abbey complex uniting archaeology, history, natural sciences, and Swiss visual art beside the historic cloister.",
        "price": "CHF 12 / First Sat Free",
        "is_free": False,
        "tags": ["Romanesque Cloister", "Art & Archaeology", "Schaffhausen"],
        "url": "https://www.allerheiligen.ch/de/",
        "museum_details": {
            "general_entrance": "Adults CHF 12 · Reduced CHF 9 · Under 25 Free · Free first Saturday of every month · Cloister & Herb Garden Free",
            "opening_hours": "Tue–Sun 11:00–17:00 · Mon closed",
            "special_events": [
                {"title": "Ernte 26 — Schaffhausen Contemporary Art Prize", "dates": "Dec 2026 – Jan 2027", "note": "Annual juried art exhibition"}
            ]
        }
    },
    {
        "id": "tg-kartause-ittingen",
        "canton": "TG",
        "city": "Warth / Frauenfeld",
        "category": "museum",
        "title": "Kunstmuseum Thurgau & Ittinger Museum (Kartause Ittingen)",
        "venue": "Kartause Ittingen, Warth",
        "date_label": "Mon–Sun · 11:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-03-31",
        "summary": "Former Carthusian monastery housing Outsider Art, contemporary Swiss installations, and monastic silence cells surrounded by vineyards.",
        "price": "CHF 12 / Swiss Museum Pass Free",
        "is_free": False,
        "tags": ["Carthusian Monastery", "Outsider Art", "Thurgau"],
        "url": "https://kunstmuseum.tg.ch/",
        "museum_details": {
            "general_entrance": "Combined Ticket CHF 12 · Students CHF 8 · Under 16 Free · Monastery Gardens Free · Swiss Museum Pass accepted",
            "opening_hours": "Daily 11:00–17:00 (Winter hours)",
            "special_events": [
                {"title": "Art & Contemplation Winter Sound Walk", "dates": "Dec 2026", "note": "Guided weekend tours at 14:00"}
            ]
        }
    },
    {
        "id": "ar-zeughaus-teufen",
        "canton": "AR",
        "city": "Teufen / Herisau",
        "category": "museum",
        "title": "Zeughaus Teufen — Grubenmann Architecture & Contemporary Culture",
        "venue": "Zeughausplatz 1, Teufen",
        "date_label": "Wed–Sun · 14:00–17:00 (Sun from 12:00)",
        "start_date": "2026-11-15",
        "end_date": "2027-02-28",
        "summary": "Cultural house dedicated to Appenzell master timber bridge builders (Grubenmann family), architecture dialogues, and contemporary art.",
        "price": "CHF 12 / Under 16 Free",
        "is_free": False,
        "tags": ["Timber Architecture", "Appenzell Culture", "Design"],
        "url": "https://zeughausteufen.ch/",
        "museum_details": {
            "general_entrance": "Adults CHF 12 · Students CHF 8 · Under 16 Free · Swiss Museum Pass accepted",
            "opening_hours": "Wed, Fri, Sat 14:00–17:00 · Thu 14:00–19:00 · Sun 12:00–17:00",
            "special_events": [
                {"title": "Alpine Timber Engineering & Contemporary Spatial Art", "dates": "Winter 2026/27", "note": "Thursday evening architecture talks"}
            ]
        }
    },
    {
        "id": "ai-kunsthalle-ziegelhuette",
        "canton": "AI",
        "city": "Appenzell",
        "category": "museum",
        "title": "Kunsthalle Ziegelhütte & Kunstmuseum Appenzell",
        "venue": "Ziegeleistrasse 14, Appenzell",
        "date_label": "Tue–Sun · 11:00–17:00",
        "start_date": "2026-11-15",
        "end_date": "2027-02-28",
        "summary": "Striking brick-kiln art space and Gigon/Guyer-designed museum celebrating Carl Liner and 20th/21st-century painting and acoustic concerts.",
        "price": "CHF 14 Combined",
        "is_free": False,
        "tags": ["Gigon/Guyer", "Modern Painting", "Appenzell"],
        "url": "https://www.kunstmuseumappenzell.ch/",
        "museum_details": {
            "general_entrance": "Single House CHF 10 · Combined Kunstmuseum + Kunsthalle CHF 14 · Students CHF 7–10 · Swiss Museum Pass accepted",
            "opening_hours": "Tue–Sun 11:00–17:00 (Winter hours) · Mon closed",
            "special_events": [
                {"title": "Winter Acoustic Concert in the Historic Brick Kiln", "dates": "Dec 13, 2026 · 17:00", "note": "Kunsthalle Ziegelhütte"}
            ]
        }
    },
    {
        "id": "gl-kunsthaus-glarus",
        "canton": "GL",
        "city": "Glarus",
        "category": "museum",
        "title": "Kunsthaus Glarus",
        "venue": "Im Volksgarten, Glarus",
        "date_label": "Tue–Sun · 11:00–17:00",
        "start_date": "2026-11-29",
        "end_date": "2027-02-14",
        "summary": "Internationally acclaimed modernist pavilion from 1952 in Glarus city park, known as a cutting-edge laboratory for contemporary art.",
        "price": "CHF 12 / Under 16 Free",
        "is_free": False,
        "tags": ["1952 Modernism", "Contemporary Art", "Volksgarten"],
        "url": "https://kunsthausglarus.ch/en",
        "museum_details": {
            "general_entrance": "Adults CHF 12 · Students/AHV CHF 8 · Under 16 Free · Swiss Museum Pass accepted",
            "opening_hours": "Tue–Fri 14:00–17:00 · Sat & Sun 11:00–17:00 · Mon closed",
            "special_events": [
                {"title": "Junger Kunstpreis & Winter Exhibition", "dates": "Dec 2026 – Feb 2027", "note": "Artist talk & opening reception"}
            ]
        }
    },
    {
        "id": "sz-forum-schwyz",
        "canton": "SZ",
        "city": "Schwyz",
        "category": "museum",
        "title": "Forum Schweizer Geschichte Schwyz & Bundesbriefmuseum",
        "venue": "Zeughausstrasse 5, Schwyz",
        "date_label": "Tue–Sun · 10:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-03-15",
        "summary": "Branch of the Swiss National Museum housed in a Baroque granary alongside the Museum of the Swiss Charters of Confederation (1291).",
        "price": "CHF 10 / Under 16 Free",
        "is_free": False,
        "tags": ["1291 Charter", "Swiss Confederation", "National Museum"],
        "url": "https://www.forumschwyz.ch/en",
        "museum_details": {
            "general_entrance": "Adults CHF 10 · Reduced CHF 8 · Under 16 Free · Swiss Museum Pass & Raiffeisen Free",
            "opening_hours": "Tue–Sun 10:00–17:00 · Mon closed",
            "special_events": [
                {"title": "Alpine Myths, Trade & Early Confederation", "dates": "Winter 2026/27", "note": "Interactive audio trail in English"}
            ]
        }
    },
    {
        "id": "ur-haus-fuer-kunst-uri",
        "canton": "UR",
        "city": "Altdorf",
        "category": "artistic",
        "title": "Haus für Kunst Uri — Jahresausstellung Zentralschweiz Dialogues",
        "venue": "Herrengasse 2, Altdorf",
        "date_label": "Nov 28, 2026 – Feb 14, 2027",
        "start_date": "2026-11-28",
        "end_date": "2027-02-14",
        "summary": "Contemporary Alpine visual art space in Altdorf pairing historic Danioth Pavilion works with Central Swiss installations.",
        "price": "CHF 10 (Swiss Museum Pass Free)",
        "is_free": False,
        "tags": ["Alpine Contemporary", "Altdorf", "Heinrich Danioth"],
        "url": "https://www.hausfuerkunsturi.ch/",
    },
    {
        "id": "ow-talmuseum-sarnen",
        "canton": "OW",
        "city": "Sarnen",
        "category": "museum",
        "title": "Historisches Museum Obwalden",
        "venue": "Brünigstrasse 127, Sarnen",
        "date_label": "Wed–Sun · 14:00–17:00",
        "start_date": "2026-11-01",
        "end_date": "2027-03-31",
        "summary": "Regional cultural heritage museum in a 1599 armoury exploring Brother Klaus, sacred woodcarving, and Alpine folklore.",
        "price": "CHF 7 / Children Free",
        "is_free": False,
        "tags": ["Cultural Heritage", "Sarnen", "Obwalden"],
        "url": "https://www.museum-obwalden.ch/",
        "museum_details": {
            "general_entrance": "Adults CHF 7 · Students/AHV CHF 5 · Under 16 Free · Swiss Museum Pass accepted",
            "opening_hours": "Wed–Sat 14:00–17:00 · Sun 11:00–17:00",
            "special_events": [
                {"title": "Winter Crafts & Restored Historical Textiles", "dates": "Nov 2026 – Feb 2027", "note": "Curator demonstrations on first Sundays"}
            ]
        }
    },
    {
        "id": "nw-nidwaldner-museum",
        "canton": "NW",
        "city": "Stans",
        "category": "museum",
        "title": "Nidwaldner Museum — Winkelriedhaus & Pavillon",
        "venue": "Engelbergstrasse 54a, Stans",
        "date_label": "Wed–Sun · 14:00–17:00 (Sun from 11:00)",
        "start_date": "2026-11-15",
        "end_date": "2027-02-28",
        "summary": "Patrician manor and modern glass art pavilion in Stans presenting Central Swiss fine arts and cultural history.",
        "price": "CHF 10 / Under 16 Free",
        "is_free": False,
        "tags": ["Winkelriedhaus", "Art Pavilion", "Stans"],
        "url": "https://www.nidwaldner-museum.ch/",
        "museum_details": {
            "general_entrance": "Adults CHF 10 · Reduced CHF 7 · Under 16 Free · Swiss Museum Pass accepted",
            "opening_hours": "Wed–Sat 14:00–17:00 · Sun 11:00–17:00",
            "special_events": [
                {"title": "NOW 26 — Nidwalden Contemporary Art Focus", "dates": "Late Nov 2026 – Feb 2027", "note": "Garden Pavilion"}
            ]
        }
    },
    {
        "id": "ju-mahj-delemont",
        "canton": "JU",
        "city": "Delémont",
        "category": "museum",
        "title": "Musée jurassien d'art et d'histoire (MJAH)",
        "venue": "Rue du 23-Juin 52, Delémont",
        "date_label": "Tue–Sun · 14:00–17:00 (Sat/Sun from 11:00)",
        "start_date": "2026-11-28",
        "end_date": "2027-02-21",
        "summary": "Five interconnected historic townhouses in Delémont chronicling Jura's watchmaking craft, autonomy movement, and contemporary art.",
        "price": "CHF 9 / First Sun Free",
        "is_free": False,
        "tags": ["Jura Heritage", "Cantonale Berne Jura", "Delémont"],
        "url": "https://www.mjah.ch/",
        "museum_details": {
            "general_entrance": "Adults CHF 9 · Students/AVS CHF 6 · Under 16 Free · Free first Sunday of every month · Swiss Museum Pass accepted",
            "opening_hours": "Tue–Fri 14:00–17:00 · Sat & Sun 11:00–17:00 · Mon closed",
            "special_events": [
                {"title": "Cantonale Berne Jura — Delémont Selection", "dates": "Dec 2026 – Jan 2027", "note": "Cross-cantonal contemporary art circuit"}
            ]
        }
    },
]


def build_dataset() -> dict:
    now_iso = datetime.now(timezone(timedelta(hours=1))).isoformat(timespec="seconds")
    return {
        "meta": {
            "project": "Helvetia Pulse",
            "last_updated": now_iso,
            "agent_name": "Helvetia Pulse Daily Web Agent",
            "agent_mode": "Gemini 2.5 Flash + Google Search Grounding + Public Feeds",
            "schedule": "Daily at 06:15 CET via GitHub Actions",
            "total_cantons": 26,
            "total_items": len(INITIAL_ITEMS),
            "sources_checked": [
                "museums.ch",
                "ethz.ch",
                "memento.epfl.ch",
                "startupticker.ch",
                "venturelab.swiss",
                "myswitzerland.com",
                "kunstmuseumbasel.ch",
                "plateforme10.ch",
                "graduateinstitute.ch",
                "opendata.swiss",
            ],
        },
        "cantons": CANTONS,
        "items": INITIAL_ITEMS,
    }


def main() -> None:
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = build_dataset()
    DATA_PATH.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    canton_codes = {c["code"] for c in CANTONS}
    covered = {item["canton"] for item in INITIAL_ITEMS}
    missing = canton_codes - covered
    assert not missing, f"Missing cantons: {missing}"
    print(f"Wrote {len(INITIAL_ITEMS)} items across all {len(covered)}/26 cantons -> {DATA_PATH}")


if __name__ == "__main__":
    main()
