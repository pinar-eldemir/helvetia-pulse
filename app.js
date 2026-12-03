/* Helvetia Pulse v2.1 — Real Swisstopo Map + SBB/CFF/FFS Routing + Swiss Perks + 4-Language UI + Trip List & Vector PDF Export */

(() => {
  const SWITZERLAND_CENTER = [46.8182, 8.2275];
  const SWITZERLAND_ZOOM = 8;

  const TILE_LAYERS = {
    "swisstopo-light": {
      url: "https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg",
      options: {
        attribution: '&copy; <a href="https://www.swisstopo.admin.ch/" target="_blank">swisstopo</a>',
        minZoom: 6,
        maxZoom: 18,
      },
    },
    "swisstopo-color": {
      url: "https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/{z}/{x}/{y}.jpeg",
      options: {
        attribution: '&copy; <a href="https://www.swisstopo.admin.ch/" target="_blank">swisstopo</a>',
        minZoom: 6,
        maxZoom: 18,
      },
    },
    "dark-matter": {
      url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      options: {
        attribution: '&copy; OpenStreetMap &copy; <a href="https://carto.com/" target="_blank">CARTO</a>',
        subdomains: "abcd",
        minZoom: 6,
        maxZoom: 19,
      },
    },
  };

  // 32 Swiss Departure Stations & All 26 Canton Capitals for Trip Origin Selection
  const SWISS_HUBS = [
    { key: "lugano", label: "Lugano (TI)", sbb: "Lugano", canton: "TI", lat: 46.0037, lng: 8.9511 },
    { key: "zurich", label: "Zürich HB (ZH)", sbb: "Zürich HB", canton: "ZH", lat: 47.3779, lng: 8.5403 },
    { key: "geneva", label: "Genève Cornavin (GE)", sbb: "Genève", canton: "GE", lat: 46.2102, lng: 6.1424 },
    { key: "basel", label: "Basel SBB (BS)", sbb: "Basel SBB", canton: "BS", lat: 47.5474, lng: 7.5896 },
    { key: "bern", label: "Bern (BE)", sbb: "Bern", canton: "BE", lat: 46.9488, lng: 7.4391 },
    { key: "lausanne", label: "Lausanne (VD)", sbb: "Lausanne", canton: "VD", lat: 46.5168, lng: 6.6291 },
    { key: "lucerne", label: "Luzern (LU)", sbb: "Luzern", canton: "LU", lat: 47.0502, lng: 8.3102 },
    { key: "stgallen", label: "St. Gallen (SG)", sbb: "St. Gallen", canton: "SG", lat: 47.4232, lng: 9.3698 },
    { key: "winterthur", label: "Winterthur (ZH)", sbb: "Winterthur", canton: "ZH", lat: 47.5003, lng: 8.7241 },
    { key: "bellinzona", label: "Bellinzona (TI)", sbb: "Bellinzona", canton: "TI", lat: 46.1954, lng: 9.0297 },
    { key: "locarno", label: "Locarno (TI)", sbb: "Locarno", canton: "TI", lat: 46.1709, lng: 8.7995 },
    { key: "zug", label: "Zug (ZG)", sbb: "Zug", canton: "ZG", lat: 47.1736, lng: 8.5155 },
    { key: "fribourg", label: "Fribourg / Freiburg (FR)", sbb: "Fribourg/Freiburg", canton: "FR", lat: 46.8031, lng: 7.1512 },
    { key: "neuchatel", label: "Neuchâtel (NE)", sbb: "Neuchâtel", canton: "NE", lat: 46.9967, lng: 6.9355 },
    { key: "sion", label: "Sion (VS)", sbb: "Sion", canton: "VS", lat: 46.2274, lng: 7.3592 },
    { key: "chur", label: "Chur (GR)", sbb: "Chur", canton: "GR", lat: 46.8531, lng: 9.5297 },
    { key: "aarau", label: "Aarau (AG)", sbb: "Aarau", canton: "AG", lat: 47.3914, lng: 8.0513 },
    { key: "biel", label: "Biel / Bienne (BE)", sbb: "Biel/Bienne", canton: "BE", lat: 47.1328, lng: 7.2429 },
    { key: "solothurn", label: "Solothurn (SO)", sbb: "Solothurn", canton: "SO", lat: 47.2044, lng: 7.5426 },
    { key: "schaffhausen", label: "Schaffhausen (SH)", sbb: "Schaffhausen", canton: "SH", lat: 47.6983, lng: 8.6327 },
    { key: "frauenfeld", label: "Frauenfeld (TG)", sbb: "Frauenfeld", canton: "TG", lat: 47.5582, lng: 8.8964 },
    { key: "liestal", label: "Liestal (BL)", sbb: "Liestal", canton: "BL", lat: 47.4844, lng: 7.7314 },
    { key: "delemont", label: "Delémont (JU)", sbb: "Delémont", canton: "JU", lat: 47.3621, lng: 7.3502 },
    { key: "schwyz", label: "Schwyz (SZ)", sbb: "Schwyz", canton: "SZ", lat: 47.0207, lng: 8.6531 },
    { key: "altdorf", label: "Altdorf (UR)", sbb: "Altdorf UR", canton: "UR", lat: 46.8804, lng: 8.6444 },
    { key: "sarnen", label: "Sarnen (OW)", sbb: "Sarnen", canton: "OW", lat: 46.8961, lng: 8.2453 },
    { key: "stans", label: "Stans (NW)", sbb: "Stans", canton: "NW", lat: 46.9572, lng: 8.3661 },
    { key: "glarus", label: "Glarus (GL)", sbb: "Glarus", canton: "GL", lat: 47.0405, lng: 9.0681 },
    { key: "herisau", label: "Herisau (AR)", sbb: "Herisau", canton: "AR", lat: 47.3861, lng: 9.2791 },
    { key: "appenzell", label: "Appenzell (AI)", sbb: "Appenzell", canton: "AI", lat: 47.3311, lng: 9.4086 },
    { key: "davos", label: "Davos Platz (GR)", sbb: "Davos Platz", canton: "GR", lat: 46.7962, lng: 9.8214 },
    { key: "stmoritz", label: "St. Moritz (GR)", sbb: "St. Moritz", canton: "GR", lat: 46.4979, lng: 9.8389 },
  ];

  // Multilingual Canton Names (EN, DE, FR, IT)
  const CANTON_NAMES = {
    ZH: { en: "Zürich", de: "Zürich", fr: "Zurich", it: "Zurigo" },
    BE: { en: "Bern", de: "Bern", fr: "Berne", it: "Berna" },
    LU: { en: "Lucerne", de: "Luzern", fr: "Lucerne", it: "Lucerna" },
    UR: { en: "Uri", de: "Uri", fr: "Uri", it: "Uri" },
    SZ: { en: "Schwyz", de: "Schwyz", fr: "Schwytz", it: "Svitto" },
    OW: { en: "Obwalden", de: "Obwalden", fr: "Obwald", it: "Obvaldo" },
    NW: { en: "Nidwalden", de: "Nidwalden", fr: "Nidwald", it: "Nidvaldo" },
    GL: { en: "Glarus", de: "Glarus", fr: "Glaris", it: "Glarona" },
    ZG: { en: "Zug", de: "Zug", fr: "Zoug", it: "Zugo" },
    FR: { en: "Fribourg", de: "Freiburg", fr: "Fribourg", it: "Friburgo" },
    SO: { en: "Solothurn", de: "Solothurn", fr: "Soleure", it: "Soletta" },
    BS: { en: "Basel-Stadt", de: "Basel-Stadt", fr: "Bâle-Ville", it: "Basilea Città" },
    BL: { en: "Basel-Landschaft", de: "Basel-Landschaft", fr: "Bâle-Campagne", it: "Basilea Campagna" },
    SH: { en: "Schaffhausen", de: "Schaffhausen", fr: "Schaffhouse", it: "Sciaffusa" },
    AR: { en: "Appenzell Ausserrhoden", de: "Appenzell Ausserrhoden", fr: "Appenzell Rhodes-Ext.", it: "Appenzello Esterno" },
    AI: { en: "Appenzell Innerrhoden", de: "Appenzell Innerrhoden", fr: "Appenzell Rhodes-Int.", it: "Appenzello Interno" },
    SG: { en: "St. Gallen", de: "St. Gallen", fr: "Saint-Gall", it: "San Gallo" },
    GR: { en: "Graubünden", de: "Graubünden", fr: "Grisons", it: "Grigioni" },
    AG: { en: "Aargau", de: "Aargau", fr: "Argovie", it: "Argovia" },
    TG: { en: "Thurgau", de: "Thurgau", fr: "Thurgovie", it: "Turgovia" },
    TI: { en: "Ticino", de: "Tessin", fr: "Tessin", it: "Ticino" },
    VD: { en: "Vaud", de: "Waadt", fr: "Vaud", it: "Vaud" },
    VS: { en: "Valais", de: "Wallis", fr: "Valais", it: "Vallese" },
    NE: { en: "Neuchâtel", de: "Neuenburg", fr: "Neuchâtel", it: "Neuchâtel" },
    GE: { en: "Geneva", de: "Genf", fr: "Genève", it: "Ginevra" },
    JU: { en: "Jura", de: "Jura", fr: "Jura", it: "Giura" },
  };

  // Full 4-Language Swiss Dictionary (EN, DE, FR, IT)
  const I18N = {
    en: {
      locale: "en-GB",
      railBrand: "SBB",
      swissTag: "26 CANTONS · LIVE ATLAS",
      madeBy: "Made by",
      subtitle: "Daily Swiss Cultural, Academic, Networking & Museum Radar",
      updatedPrefix: "Updated",
      agentSub: "Auto-updates daily · How it works ↗",
      dark: "Dark",
      light: "Light",
      dailyKicker: "DAILY SCHEDULE",
      dailyAllCaption: "Showing all upcoming & ongoing listings — pick any day to see what's on",
      dailyOnDate: (d) => `Showing events & open museums on ${d}`,
      jumpDate: "📅 Jump to date",
      overview: "OVERVIEW",
      allDates: "All Dates",
      today: "TODAY",
      tomorrow: "TOMORROW",
      activeSuffix: "active",
      onSuffix: "on",
      catAll: "All Pillars",
      catArt: "Artistic Events",
      catFilm: "Film & Festivals",
      catAca: "Academic Events",
      catNet: "Networking",
      catMus: "Museums & Entrances",
      badgeArt: "Artistic Event",
      badgeFilm: "Film · Free & Festivals",
      badgeAca: "Academic Event",
      badgeNet: "Networking",
      badgeMus: "Museum · Entrance & Events",
      legArt: "Artistic",
      legFilm: "Film",
      legAca: "Academic",
      legNet: "Networking",
      legMus: "Museums",
      perkFree: "✦ Free Entry",
      perkPass: "🎫 Museum Pass",
      perkStudent: "🎓 Student / U26",
      perkEvening: "🌙 Free Evening",
      perkIndoor: "☔ Indoor Picks",
      surpriseBtn: "Surprise Me",
      installBtn: "Install App",
      shareViewBtn: "Share View",
      shareViewCopied: "✓ View Copied!",
      trailsLabel: "✨ 1-Click Curated Swiss Trails:",
      insightsBtn: "Pulse Insights",
      submitBtn: "Submit Event",
      digestBtn: "Weekly Top 10",
      qdateToday: "⚡ Today",
      qdateOpenNow: "🟢 Open Now",
      qdateTonight: "🌙 Tonight",
      qdateWeekend: "🥂 This Weekend",
      heatmapBtn: "Heatmap",
      heatLow: "Low",
      heatHigh: "High",
      btnPoster: "📸 Poster",
      btnVisit: "○ Visited",
      btnVisited: "✓ Visited",
      compareBtn: "Compare",
      passportBtn: "Passport",
      passportEyebrow: "PERSONAL 26-CANTON COLLECTOR",
      passportHeading: "My Swiss Cultural Passport",
      passportSub: "Click '○ Visited' on any event or museum card to stamp its canton",
      passportReset: "Reset Stamps",
      passportExportPng: "📸 Download Passport Card (PNG)",
      compareEyebrow: "SWISS CANTON HEAD-TO-HEAD",
      compareHeading: "Compare Two Swiss Cantons",
      compareA: "Canton A",
      compareB: "Canton B",
      digestPosterBtn: "📸 Top-10 Poster",
      openNowCaption: (hhmm) => `Showing venues & events open right now in Switzerland (${hhmm} CET)`,
      tonightCaption: "Showing evening screenings, concerts, talks & late openings tonight",
      radOff: "All CH",
      freeTodayTag: "✦ Free Today",
      freeEveningTodayTag: "🌙 Free Evening Today",
      weekendCaption: (lbl) => `Showing events, screenings & open museums this weekend (${lbl})`,
      digestEyebrow: "AUTO-CURATED WEEKLY SWISS ROUNDUP",
      digestHeading: "This Week in Switzerland — Top 10 Spotlight",
      digestAddAll: "★ Add All 10 to My Trip",
      digestCopyPost: "📋 Copy Weekly Social Digest",
      digestCopied: "✓ Weekly Digest Copied!",
      insEyebrow: "LIVE SWISS CULTURAL & SCIENTIFIC ANALYTICS",
      insHeading: "Swiss Cultural Pulse — Live Atlas Insights",
      insTotal: "Active Listings",
      insCantons: "Cantons Covered",
      insFree: "Free / Open Entry",
      insPass: "Museum Pass Venues",
      insPillarsTitle: "5-Pillar Cultural & Research Mix",
      insTopCantonsTitle: "Top Cantons (Click to Zoom)",
      insCurveTitle: "14-Day Swiss Activity Curve",
      submitEyebrow: "OPEN SWISS ART, CINEMA & RESEARCH COMMONS",
      submitHeading: "Submit an Event, Film Screening or Exhibition",
      submitIntro: "Organizing an exhibition, free film screening, university colloquium, or community meetup in Switzerland? Preview it live on your map right now or submit it to the public Helvetia Pulse queue.",
      submitPreviewBtn: "✨ Pin & Preview on My Map",
      submitGithubBtn: "🚀 Submit to Public Atlas Queue ↗",
      submitPinnedMsg: "✓ Pinned onto your live map! Flying to venue…",
      searchPlaceholder: "Search canton, city, ETH, USI, museum, CHF…",
      reset: "Reset",
      hudCountry: "SWITZERLAND · 26 CANTONS",
      hudTitle: "Interactive Canton & Venue Map",
      hudSub: "Hover or click any canton boundary or venue pin",
      hudCantonPrefix: "CANTON",
      hudCapital: "CAPITAL",
      hudClickFocus: (n) => `${n} matching listing${n === 1 ? "" : "s"} · Click to focus`,
      hudSelectedSub: (n, cap) => `${n} curated listing${n === 1 ? "" : "s"} · Capital: ${cap}`,
      backAllCh: "← All Switzerland",
      allChTitle: "All Switzerland (26 Cantons)",
      allChSub: "Save stops with '☆ Save', pick your departure city & download a PDF itinerary",
      allChDateSub: (d) => `What's happening across Switzerland on ${d}`,
      cantonSub: (name) => `Curated events & museums in ${name}`,
      cantonDateSub: (d, name) => `Listings active on ${d} in ${name}`,
      results: "results",
      museumAdmHeader: "🎟 General Entrance & Admission",
      museumExHeader: "✨ Active Exhibitions & Museum Events",
      popupEntry: "Entry",
      btnSave: "☆ Save",
      btnSaved: "★ Saved",
      btnMap: "📍 Map",
      btnCal: "+ Cal",
      btnOfficial: "Official ↗",
      emptyTitle: "No events or open museums match this filter",
      emptyBody: "Try toggling off a perk filter, picking another date, or clicking Reset.",
      footerMeta: "Helvetia Pulse · 26 Swiss Cantons · Official swisstopo Map, SBB/CFF/FFS Links & PDF Trip Builder",
      tripBtn: "My Trip PDF",
      tripEyebrow: "SWISS CULTURAL & ACADEMIC TRIP BUILDER",
      tripHeading: "My Swiss Itinerary & PDF Dossier",
      tripOriginLabel: "📍 Starting Location (Departure Station / City)",
      tripTitleLabel: "🏷️ PDF Dossier Title (Optional)",
      tripTitlePlaceholder: "My Swiss Art, Science & Museum Route",
      tripOptimize: "🧭 Optimize Route",
      tripClear: "Clear All",
      tripShare: "🔗 Copy Share Link",
      tripCopied: "✓ Link Copied!",
      tripExportIcs: "📅 Export All (.ics)",
      tripDownloadPdf: "⬇ Download PDF Itinerary",
      tripEmptyTitle: "Your Swiss Trip List is empty",
      tripEmptyBody: "Click '☆ Save' on any event card or map pin, choose your departure station above, and export a custom Swiss PDF dossier.",
      tripAddSample: "+ Add 3 Sample Highlights to Try",
      tripSummary: (n, orig, km) =>
        n === 0
          ? `0 stops · Departure: ${orig}`
          : `${n} stop${n === 1 ? "" : "s"} · Departure: ${orig} · Est. route: ~${km} km`,
      tripStartPin: "Start",
    },
    de: {
      locale: "de-CH",
      railBrand: "SBB",
      swissTag: "26 KANTONE · LIVE-ATLAS",
      madeBy: "Von",
      subtitle: "Täglicher Schweizer Radar für Kunst, Wissenschaft, Networking & Museen",
      updatedPrefix: "Aktualisiert",
      agentSub: "Tägliches KI-Update · So funktioniert's ↗",
      dark: "Dunkel",
      light: "Hell",
      dailyKicker: "TAGESPROGRAMM",
      dailyAllCaption: "Alle aktuellen & kommenden Einträge — wähle einen Tag für Details",
      dailyOnDate: (d) => `Events & geöffnete Museen am ${d}`,
      jumpDate: "📅 Datum wählen",
      overview: "ÜBERSICHT",
      allDates: "Alle Daten",
      today: "HEUTE",
      tomorrow: "MORGEN",
      activeSuffix: "aktiv",
      onSuffix: "offen",
      catAll: "Alle Bereiche",
      catArt: "Kunst & Kultur",
      catFilm: "Film & Festivals",
      catAca: "Wissenschaft",
      catNet: "Networking",
      catMus: "Museen & Eintritte",
      badgeArt: "Kunst & Kultur",
      badgeFilm: "Film · Gratis & Festival",
      badgeAca: "Wissenschaft",
      badgeNet: "Networking",
      badgeMus: "Museum · Eintritt & Schau",
      legArt: "Kunst",
      legFilm: "Film",
      legAca: "Akademisch",
      legNet: "Networking",
      legMus: "Museen",
      perkFree: "✦ Gratis",
      perkPass: "🎫 Museumspass",
      perkStudent: "🎓 Studierende / U26",
      perkEvening: "🌙 Gratis-Abend",
      perkIndoor: "☔ Indoor-Tipps",
      surpriseBtn: "Überrasch mich",
      installBtn: "App installieren",
      shareViewBtn: "Ansicht teilen",
      shareViewCopied: "✓ Link kopiert!",
      trailsLabel: "✨ 1-Klick Kuratierte Schweizer Routen:",
      insightsBtn: "Pulse-Statistik",
      submitBtn: "Event melden",
      digestBtn: "Wochen-Top-10",
      qdateToday: "⚡ Heute",
      qdateOpenNow: "🟢 Jetzt offen",
      qdateTonight: "🌙 Heute Abend",
      qdateWeekend: "🥂 Wochenende",
      heatmapBtn: "Heatmap",
      heatLow: "Wenig",
      heatHigh: "Viele",
      btnPoster: "📸 Poster",
      btnVisit: "○ Besucht",
      btnVisited: "✓ Besucht",
      compareBtn: "Vergleich",
      passportBtn: "Kulturpass",
      passportEyebrow: "PERSÖNLICHER 26-KANTONE-SAMMLER",
      passportHeading: "Mein Schweizer Kulturpass",
      passportSub: "Klicke auf '○ Besucht' bei Events oder Museen, um den Kanton abzustempeln",
      passportReset: "Stempel zurücksetzen",
      passportExportPng: "📸 Kulturpass als PNG laden",
      compareEyebrow: "SCHWEIZER KANTONS-VERGLEICH",
      compareHeading: "Zwei Schweizer Kantone vergleichen",
      compareA: "Kanton A",
      compareB: "Kanton B",
      digestPosterBtn: "📸 Top-10 Poster",
      openNowCaption: (hhmm) => `Jetzt in der Schweiz geöffnete Museen & Events (${hhmm} MEZ)`,
      tonightCaption: "Abendprogramm heute: Kino, Konzerte, Vorträge & Spätöffnungen",
      radOff: "Ganze CH",
      freeTodayTag: "✦ Heute gratis",
      freeEveningTodayTag: "🌙 Gratis-Abend heute",
      weekendCaption: (lbl) => `Events, Kino & geöffnete Museen an diesem Wochenende (${lbl})`,
      digestEyebrow: "KURATIERTE SCHWEIZER WOCHENAUSWAHL",
      digestHeading: "Diese Woche in der Schweiz — Top 10",
      digestAddAll: "★ Alle 10 zur Route",
      digestCopyPost: "📋 Wochen-Post kopieren",
      digestCopied: "✓ Kopiert!",
      insEyebrow: "SCHWEIZER KULTUR- & WISSENSCHAFTS-ANALYTIK",
      insHeading: "Swiss Cultural Pulse — Live-Einblicke",
      insTotal: "Aktive Einträge",
      insCantons: "Kantone aktiv",
      insFree: "Gratis / Offen",
      insPass: "Museumspass-Häuser",
      insPillarsTitle: "Verteilung nach 5 Bereichen",
      insTopCantonsTitle: "Top-Kantone (Klicken zum Zoomen)",
      insCurveTitle: "14-Tage-Aktivitätskurve",
      submitEyebrow: "OFFENE SCHWEIZER KULTUR- & FORSCHUNGSPLATTFORM",
      submitHeading: "Event, Filmvorführung oder Ausstellung melden",
      submitIntro: "Organisierst du eine Ausstellung, Gratis-Filmvorführung, Vorlesung oder ein Meetup in der Schweiz? Teste den Pin direkt auf deiner Karte oder reiche ihn öffentlich ein.",
      submitPreviewBtn: "✨ Auf meiner Karte testen",
      submitGithubBtn: "🚀 Öffentlich einreichen ↗",
      submitPinnedMsg: "✓ Auf deiner Karte angepinnt!",
      searchPlaceholder: "Kanton, Stadt, ETH, USI, Museum, CHF suchen…",
      reset: "Zurücksetzen",
      hudCountry: "SCHWEIZ · 26 KANTONE",
      hudTitle: "Interaktive Kantons- & Standortkarte",
      hudSub: "Kanton oder Pin anklicken zum Reinzoomen",
      hudCantonPrefix: "KANTON",
      hudCapital: "HAUPTORT",
      hudClickFocus: (n) => `${n} passende${n === 1 ? "r Eintrag" : " Einträge"} · Klicken zum Zoomen`,
      hudSelectedSub: (n, cap) => `${n} Einträge · Hauptort: ${cap}`,
      backAllCh: "← Ganze Schweiz",
      allChTitle: "Ganze Schweiz (26 Kantone)",
      allChSub: "Mit '☆ Merken' Liste erstellen, Startort wählen & als PDF herunterladen",
      allChDateSub: (d) => `Aktivitäten in der ganzen Schweiz am ${d}`,
      cantonSub: (name) => `Kuratierte Events & Museen im Kanton ${name}`,
      cantonDateSub: (d, name) => `Aktiv am ${d} in ${name}`,
      results: "Treffer",
      museumAdmHeader: "🎟 Regulärer Eintritt & Preise",
      museumExHeader: "✨ Aktuelle Ausstellungen & Programm",
      popupEntry: "Eintritt",
      btnSave: "☆ Merken",
      btnSaved: "★ Gemerkt",
      btnMap: "📍 Karte",
      btnCal: "+ Kal",
      btnOfficial: "Webseite ↗",
      emptyTitle: "Keine passenden Events oder geöffneten Museen gefunden",
      emptyBody: "Versuche einen Filter zu deaktivieren oder klicke auf Zurücksetzen.",
      footerMeta: "Helvetia Pulse · 26 Schweizer Kantone · swisstopo-Karten, SBB-Fahrplan & PDF-Reiseplaner",
      tripBtn: "Meine Route PDF",
      tripEyebrow: "SCHWEIZER KULTUR- & FORSCHUNGS-ROUTENPLANER",
      tripHeading: "Meine Schweizer Route & PDF-Dossier",
      tripOriginLabel: "📍 Startort (Abfahrtsbahnhof / Stadt)",
      tripTitleLabel: "🏷️ Titel für das PDF-Dossier (Optional)",
      tripTitlePlaceholder: "Meine Schweizer Kunst-, Uni- & Museumsroute",
      tripOptimize: "🧭 Route optimieren",
      tripClear: "Alle löschen",
      tripShare: "🔗 Link kopieren",
      tripCopied: "✓ Kopiert!",
      tripExportIcs: "📅 Alle als .ics",
      tripDownloadPdf: "⬇ PDF-Reiseplan herunterladen",
      tripEmptyTitle: "Deine Routenliste ist noch leer",
      tripEmptyBody: "Klicke bei Events oder Museen auf '☆ Merken', wähle oben deinen Startbahnhof und lade dein PDF-Dossier herunter.",
      tripAddSample: "+ 3 Beispiel-Stationen testen",
      tripSummary: (n, orig, km) =>
        n === 0 ? `0 Stationen · Start: ${orig}` : `${n} Station${n === 1 ? "" : "en"} · Start: ${orig} · Distanz: ~${km} km`,
      tripStartPin: "Start",
    },
    fr: {
      locale: "fr-CH",
      railBrand: "CFF",
      swissTag: "26 CANTONS · ATLAS EN DIRECT",
      madeBy: "Créé par",
      subtitle: "Radar quotidien suisse : arts, académie, réseautage & musées",
      updatedPrefix: "Mis à jour",
      agentSub: "Mise à jour quotidienne · Fonctionnement ↗",
      dark: "Sombre",
      light: "Clair",
      dailyKicker: "AGENDA QUOTIDIEN",
      dailyAllCaption: "Tous les événements et musées — choisissez une date pour filtrer",
      dailyOnDate: (d) => `Événements & musées ouverts le ${d}`,
      jumpDate: "📅 Choisir une date",
      overview: "APERÇU",
      allDates: "Toutes dates",
      today: "AUJOURD'HUI",
      tomorrow: "DEMAIN",
      activeSuffix: "actifs",
      onSuffix: "dispo",
      catAll: "Tous les piliers",
      catArt: "Arts & Culture",
      catFilm: "Cinéma & Festivals",
      catAca: "Académique",
      catNet: "Réseautage",
      catMus: "Musées & Entrées",
      badgeArt: "Événement artistique",
      badgeFilm: "Cinéma · Gratuit & Festival",
      badgeAca: "Événement académique",
      badgeNet: "Réseautage",
      badgeMus: "Musée · Entrée & Expos",
      legArt: "Arts",
      legFilm: "Cinéma",
      legAca: "Académique",
      legNet: "Réseautage",
      legMus: "Musées",
      perkFree: "✦ Entrée libre",
      perkPass: "🎫 Passeport Musées",
      perkStudent: "🎓 Étudiants / -26",
      perkEvening: "🌙 Nocturne gratuite",
      perkIndoor: "☔ En intérieur",
      surpriseBtn: "Surprenez-moi",
      installBtn: "Installer l'app",
      shareViewBtn: "Partager la vue",
      shareViewCopied: "✓ Lien copié !",
      trailsLabel: "✨ Parcours suisses en 1 clic :",
      insightsBtn: "Statistiques",
      submitBtn: "Proposer",
      digestBtn: "Top 10 Hebdo",
      qdateToday: "⚡ Aujourd'hui",
      qdateOpenNow: "🟢 Ouvert maintenant",
      qdateTonight: "🌙 Ce soir",
      qdateWeekend: "🥂 Ce week-end",
      heatmapBtn: "Densité",
      heatLow: "Faible",
      heatHigh: "Élevée",
      btnPoster: "📸 Affiche",
      btnVisit: "○ Visité",
      btnVisited: "✓ Visité",
      compareBtn: "Comparer",
      passportBtn: "Passeport",
      passportEyebrow: "COLLECTIONNEUR 26 CANTONS",
      passportHeading: "Mon Passeport Culturel Suisse",
      passportSub: "Cliquez sur '○ Visité' sur un lieu ou événement pour tamponner son canton",
      passportReset: "Réinitialiser",
      passportExportPng: "📸 Télécharger le Passeport (PNG)",
      compareEyebrow: "DUEL DES CANTONS SUISSES",
      compareHeading: "Comparer deux cantons suisses",
      compareA: "Canton A",
      compareB: "Canton B",
      digestPosterBtn: "📸 Affiche Top 10",
      openNowCaption: (hhmm) => `Lieux et événements ouverts maintenant en Suisse (${hhmm} CET)`,
      tonightCaption: "Programme de ce soir : cinéma, concerts, conférences & nocturnes",
      radOff: "Toute CH",
      freeTodayTag: "✦ Gratuit aujourd'hui",
      freeEveningTodayTag: "🌙 Nocturne gratuite ce soir",
      weekendCaption: (lbl) => `Événements, cinéma & musées ouverts ce week-end (${lbl})`,
      digestEyebrow: "SÉLECTION HEBDOMADAIRE SUISSE",
      digestHeading: "Cette semaine en Suisse — Top 10",
      digestAddAll: "★ Ajouter les 10 au parcours",
      digestCopyPost: "📋 Copier le post hebdo",
      digestCopied: "✓ Copié !",
      insEyebrow: "ANALYTIQUE CULTURELLE & SCIENTIFIQUE SUISSE",
      insHeading: "Swiss Cultural Pulse — Aperçu en direct",
      insTotal: "Entrées actives",
      insCantons: "Cantons couverts",
      insFree: "Entrée libre",
      insPass: "Passeport Musées",
      insPillarsTitle: "Répartition par 5 piliers",
      insTopCantonsTitle: "Principaux cantons (Cliquer pour zoomer)",
      insCurveTitle: "Courbe d'activité sur 14 jours",
      submitEyebrow: "COMMUNS SUISSES : ARTS, CINÉMA & RECHERCHE",
      submitHeading: "Proposer un événement, une projection ou une expo",
      submitIntro: "Vous organisez une exposition, une projection gratuite, un colloque ou une rencontre en Suisse ? Prévisualisez-le sur la carte ou soumettez-le à l'atlas public.",
      submitPreviewBtn: "✨ Prévisualiser sur ma carte",
      submitGithubBtn: "🚀 Soumettre à l'atlas public ↗",
      submitPinnedMsg: "✓ Ajouté sur votre carte !",
      searchPlaceholder: "Rechercher canton, ville, EPFL, UNIGE, musée…",
      reset: "Réinitialiser",
      hudCountry: "SUISSE · 26 CANTONS",
      hudTitle: "Carte interactive des cantons & lieux",
      hudSub: "Survolez ou cliquez sur un canton ou un marqueur",
      hudCantonPrefix: "CANTON",
      hudCapital: "CHEF-LIEU",
      hudClickFocus: (n) => `${n} résultat${n === 1 ? "" : "s"} · Cliquer pour cibler`,
      hudSelectedSub: (n, cap) => `${n} sélection${n === 1 ? "" : "s"} · Chef-lieu : ${cap}`,
      backAllCh: "← Toute la Suisse",
      allChTitle: "Toute la Suisse (26 cantons)",
      allChSub: "Ajoutez vos favoris ('☆ Sauver'), choisissez votre gare de départ & téléchargez le PDF",
      allChDateSub: (d) => `Au programme en Suisse le ${d}`,
      cantonSub: (name) => `Événements & musées dans le canton de ${name}`,
      cantonDateSub: (d, name) => `Au programme le ${d} (${name})`,
      results: "résultats",
      museumAdmHeader: "🎟 Tarifs d'entrée & Horaires",
      museumExHeader: "✨ Expositions & Événements en cours",
      popupEntry: "Tarif",
      btnSave: "☆ Sauver",
      btnSaved: "★ Ajouté",
      btnMap: "📍 Carte",
      btnCal: "+ Cal",
      btnOfficial: "Site officiel ↗",
      emptyTitle: "Aucun événement ou musée ouvert pour ce filtre",
      emptyBody: "Essayez une autre date ou cliquez sur Réinitialiser.",
      footerMeta: "Helvetia Pulse · 26 cantons suisses · Cartes swisstopo, horaires CFF & Itinéraire PDF",
      tripBtn: "Mon Parcours PDF",
      tripEyebrow: "PLANIFICATEUR CULTUREL & ACADÉMIQUE SUISSE",
      tripHeading: "Mon Itinéraire Suisse & Dossier PDF",
      tripOriginLabel: "📍 Lieu de départ (Gare / Ville)",
      tripTitleLabel: "🏷️ Titre du dossier PDF (Optionnel)",
      tripTitlePlaceholder: "Mon parcours suisse : arts, sciences & musées",
      tripOptimize: "🧭 Optimiser le trajet",
      tripClear: "Tout effacer",
      tripShare: "🔗 Copier le lien",
      tripCopied: "✓ Lien copié !",
      tripExportIcs: "📅 Exporter (.ics)",
      tripDownloadPdf: "⬇ Télécharger l'itinéraire PDF",
      tripEmptyTitle: "Votre liste d'itinéraire est vide",
      tripEmptyBody: "Cliquez sur '☆ Sauver' sur les événements ou musées, choisissez votre ville de départ et exportez votre PDF.",
      tripAddSample: "+ Tester avec 3 étapes suisses",
      tripSummary: (n, orig, km) =>
        n === 0 ? `0 étape · Départ : ${orig}` : `${n} étape${n === 1 ? "" : "s"} · Départ : ${orig} · Trajet : ~${km} km`,
      tripStartPin: "Départ",
    },
    it: {
      locale: "it-CH",
      railBrand: "FFS",
      swissTag: "26 CANTONI · ATLANTE LIVE",
      madeBy: "Creato da",
      subtitle: "Radar quotidiano svizzero: arte, università, networking e musei",
      updatedPrefix: "Aggiornato",
      agentSub: "Aggiornamento quotidiano · Come funziona ↗",
      dark: "Scuro",
      light: "Chiaro",
      dailyKicker: "AGENDA GIORNALIERA",
      dailyAllCaption: "Tutti gli eventi e musei — scegli un giorno per vedere cosa c'è in programma",
      dailyOnDate: (d) => `Eventi e musei aperti il ${d}`,
      jumpDate: "📅 Scegli data",
      overview: "PANORAMICA",
      allDates: "Tutte le date",
      today: "OGGI",
      tomorrow: "DOMANI",
      activeSuffix: "attivi",
      onSuffix: "attivi",
      catAll: "Tutti i pilastri",
      catArt: "Arte & Cultura",
      catFilm: "Cinema & Festival",
      catAca: "Università & Ricerca",
      catNet: "Networking",
      catMus: "Musei & Ingressi",
      badgeArt: "Evento artistico",
      badgeFilm: "Cinema · Gratis & Festival",
      badgeAca: "Evento accademico",
      badgeNet: "Networking",
      badgeMus: "Museo · Ingresso & Mostre",
      legArt: "Arte",
      legFilm: "Cinema",
      legAca: "Accademia",
      legNet: "Networking",
      legMus: "Musei",
      perkFree: "✦ Ingresso libero",
      perkPass: "🎫 Pass Musei",
      perkStudent: "🎓 Studenti / U26",
      perkEvening: "🌙 Sera gratuita",
      perkIndoor: "☔ Al coperto",
      surpriseBtn: "Sorprendimi",
      installBtn: "Installa App",
      shareViewBtn: "Condividi vista",
      shareViewCopied: "✓ Link copiato!",
      trailsLabel: "✨ Itinerari svizzeri in 1 clic:",
      insightsBtn: "Statistiche",
      submitBtn: "Proponi",
      digestBtn: "Top 10 Settimana",
      qdateToday: "⚡ Oggi",
      qdateOpenNow: "🟢 Aperto ora",
      qdateTonight: "🌙 Stasera",
      qdateWeekend: "🥂 Questo weekend",
      heatmapBtn: "Mappa densità",
      heatLow: "Bassa",
      heatHigh: "Alta",
      btnPoster: "📸 Poster",
      btnVisit: "○ Visitato",
      btnVisited: "✓ Visitato",
      compareBtn: "Confronta",
      passportBtn: "Passaporto",
      passportEyebrow: "COLLEZIONISTA 26 CANTONI",
      passportHeading: "Il Mio Passaporto Culturale Svizzero",
      passportSub: "Clicca '○ Visitato' su qualsiasi evento o museo per timbrare il suo cantone",
      passportReset: "Azzera timbri",
      passportExportPng: "📸 Scarica Passaporto (PNG)",
      compareEyebrow: "CONFRONTO TRA CANTONI SVIZZERI",
      compareHeading: "Confronta due cantoni svizzeri",
      compareA: "Cantone A",
      compareB: "Cantone B",
      digestPosterBtn: "📸 Poster Top 10",
      openNowCaption: (hhmm) => `Musei ed eventi aperti ora in Svizzera (${hhmm} CET)`,
      tonightCaption: "In programma stasera: cinema, concerti, conferenze e aperture serali",
      radOff: "Tutta CH",
      freeTodayTag: "✦ Gratis oggi",
      freeEveningTodayTag: "🌙 Sera gratuita oggi",
      weekendCaption: (lbl) => `Eventi, cinema e musei aperti questo weekend (${lbl})`,
      digestEyebrow: "SELEZIONE SETTIMANALE SVIZZERA",
      digestHeading: "Questa settimana in Svizzera — Top 10",
      digestAddAll: "★ Aggiungi tutte le 10",
      digestCopyPost: "📋 Copia post settimanale",
      digestCopied: "✓ Copiato!",
      insEyebrow: "ANALISI CULTURALE E SCIENTIFICA SVIZZERA",
      insHeading: "Swiss Cultural Pulse — Statistiche Live",
      insTotal: "Eventi e musei attivi",
      insCantons: "Cantoni coperti",
      insFree: "Ingresso libero",
      insPass: "Sedi Pass Musei",
      insPillarsTitle: "Distribuzione nei 5 pilastri",
      insTopCantonsTitle: "Cantoni principali (Clicca per ingrandire)",
      insCurveTitle: "Curva di attività (14 giorni)",
      submitEyebrow: "RETE APERTA SVIZZERA: ARTE, CINEMA E RICERCA",
      submitHeading: "Proponi un evento, rassegna film o mostra",
      submitIntro: "Organizzi una mostra, proiezione gratuita, conferenza universitaria o incontro in Svizzera? Visualizzalo subito sulla tua mappa o invialo all'atlante pubblico.",
      submitPreviewBtn: "✨ Anteprima sulla mia mappa",
      submitGithubBtn: "🚀 Invia all'atlante pubblico ↗",
      submitPinnedMsg: "✓ Aggiunto sulla tua mappa!",
      searchPlaceholder: "Cerca cantone, città, USI, MASI, museo, CHF…",
      reset: "Reimposta",
      hudCountry: "SVIZZERA · 26 CANTONI",
      hudTitle: "Mappa interattiva dei cantoni e luoghi",
      hudSub: "Clicca su un cantone o su un segnaposto per esplorare",
      hudCantonPrefix: "CANTONE",
      hudCapital: "CAPOLUOGO",
      hudClickFocus: (n) => `${n} risultat${n === 1 ? "o" : "i"} · Clicca per ingrandire`,
      hudSelectedSub: (n, cap) => `${n} risultat${n === 1 ? "o" : "i"} · Capoluogo: ${cap}`,
      backAllCh: "← Tutta la Svizzera",
      allChTitle: "Tutta la Svizzera (26 cantoni)",
      allChSub: "Salva le tappe con '☆ Salva', scegli la città di partenza e scarica il PDF",
      allChDateSub: (d) => `In programma in Svizzera il ${d}`,
      cantonSub: (name) => `Eventi e musei nel Cantone ${name}`,
      cantonDateSub: (d, name) => `Attivi il ${d} (${name})`,
      results: "risultati",
      museumAdmHeader: "🎟 Ingresso generale & Orari",
      museumExHeader: "✨ Mostre ed eventi in corso",
      popupEntry: "Ingresso",
      btnSave: "☆ Salva",
      btnSaved: "★ Salvato",
      btnMap: "📍 Mappa",
      btnCal: "+ Cal",
      btnOfficial: "Sito ufficiale ↗",
      emptyTitle: "Nessun evento o museo aperto corrisponde ai filtri",
      emptyBody: "Prova a cambiare data o clicca su Reimposta.",
      footerMeta: "Helvetia Pulse · 26 cantoni svizzeri · Mappe swisstopo, orari FFS e Itinerario PDF",
      tripBtn: "Mio Itinerario PDF",
      tripEyebrow: "PIANIFICATORE CULTURALE E ACCADEMICO SVIZZERO",
      tripHeading: "Il Mio Itinerario Svizzero & Dossier PDF",
      tripOriginLabel: "📍 Luogo di partenza (Stazione / Città)",
      tripTitleLabel: "🏷️ Titolo del dossier PDF (Opzionale)",
      tripTitlePlaceholder: "Il mio itinerario svizzero: arte, ricerca e musei",
      tripOptimize: "🧭 Ottimizza percorso",
      tripClear: "Svuota tutto",
      tripShare: "🔗 Copia link",
      tripCopied: "✓ Link copiato!",
      tripExportIcs: "📅 Esporta (.ics)",
      tripDownloadPdf: "⬇ Scarica Itinerario PDF",
      tripEmptyTitle: "La tua lista è ancora vuota",
      tripEmptyBody: "Clicca su '☆ Salva' su qualsiasi evento o museo, scegli la tua città di partenza qui sopra e scarica il dossier PDF.",
      tripAddSample: "+ Prova con 3 tappe consigliate",
      tripSummary: (n, orig, km) =>
        n === 0 ? `0 tappe · Partenza: ${orig}` : `${n} tapp${n === 1 ? "a" : "e"} · Partenza: ${orig} · Percorso: ~${km} km`,
      tripStartPin: "Partenza",
    },
  };

  const CATEGORY_STYLE = {
    artistic: { icon: "🎨", pinClass: "pin-artistic", rgb: [225, 29, 72] },
    film: { icon: "🎬", pinClass: "pin-film", rgb: [124, 58, 237] },
    academic: { icon: "🎓", pinClass: "pin-academic", rgb: [37, 99, 235] },
    networking: { icon: "🤝", pinClass: "pin-networking", rgb: [5, 150, 105] },
    museum: { icon: "🏛️", pinClass: "pin-museum", rgb: [217, 119, 6] },
  };

  // v5.0: 5 Boutique 1-Click Curated Swiss Trails (Localized EN / DE / FR / IT)
  const CURATED_TRAILS = [
    {
      key: "ticino-art-cinema",
      icon: "☀️",
      origin: "lugano",
      labels: {
        en: "Ticino Art & Cinema",
        de: "Tessin Kunst & Kino",
        fr: "Tessin Art & Cinéma",
        it: "Ticino Arte & Cinema",
      },
      ids: [
        "ti-masi-lugano",
        "ti-masi-palazzo-reali-lugano",
        "ti-usi-lugano-cineclub-2026",
        "ti-pala-cinema-locarno-2026",
        "ti-lac-early-night-modern",
      ],
    },
    {
      key: "swiss-architecture",
      icon: "🏛️",
      origin: "basel",
      labels: {
        en: "Swiss Architecture Masters",
        de: "Schweizer Architektur-Meister",
        fr: "Maîtres de l'Architecture Suisse",
        it: "Maestri dell'Architettura Svizzera",
      },
      ids: [
        "bs-beyeler-asawa",
        "be-zentrum-paul-klee",
        "zh-kunsthaus-2026",
        "lu-kkl-winter-symphony",
        "gr-muzeum-susch-engadin",
      ],
    },
    {
      key: "science-quantum",
      icon: "🔬",
      origin: "zurich",
      labels: {
        en: "Swiss Science & Quantum Axis",
        de: "Schweizer Wissenschafts-Achse",
        fr: "Axe Science & Quantique Suisse",
        it: "Asse Scienza & Quantistica",
      },
      ids: [
        "zh-eth-ai-friday-seminar",
        "ag-psi-colloquium",
        "ne-microcity-epfl-colloquium",
        "vd-epfl-robotics-symposium",
        "ge-cern-science-gateway",
      ],
    },
    {
      key: "cinema-archives",
      icon: "🎬",
      origin: "lausanne",
      labels: {
        en: "Swiss Cinema & Archives",
        de: "Schweizer Kino & Filmarchive",
        fr: "Cinéma & Archives Suisses",
        it: "Cinema & Archivi Svizzeri",
      },
      ids: [
        "vd-cinematheque-capitole",
        "be-lichtspiel-kinemathek",
        "bs-stadtkino-kunsthalle",
        "zh-filmpodium-municipal-cinema",
        "sg-kinok-lokremise",
      ],
    },
    {
      key: "alpine-hidden-gems",
      icon: "🏔️",
      origin: "chur",
      labels: {
        en: "Alpine Hidden Gems",
        de: "Alpine Geheimtipps",
        fr: "Perles Alpines Méconnues",
        it: "Gemme Alpine Nascoste",
      },
      ids: [
        "gr-kirchner-museum-davos",
        "gr-muzeum-susch-engadin",
        "vs-ferme-asile-sion",
        "ur-haus-fuer-kunst-uri",
        "gl-kunsthaus-glarus",
      ],
    },
  ];

  const state = {
    lang: "en",
    meta: {},
    cantons: [],
    cantonByCode: new Map(),
    cantonGeoJson: null,
    items: [],
    itemById: new Map(),
    selectedCanton: null,
    selectedCategory: "all",
    selectedDate: null,
    activePerks: new Set(),
    searchQuery: "",

    // Personal Trip List & Origin State
    savedIds: [],
    visitedIds: [],
    compareCantonA: "TI",
    compareCantonB: "ZH",
    originKey: "lugano",
    customGpsOrigin: null,
    tripTitle: "",
    weatherCache: new Map(),
    sbbConnCache: new Map(),
    lastSurpriseId: null,
    weeklyDigest: null,
    weekendMode: false,
    openNowMode: false,
    tonightMode: false,
    heatmapMode: false,
    radiusKm: 0,
    radiusLayer: null,
    deferredInstallPrompt: null,
    isHydratingUrl: true,

    map: null,
    activeTileKey: "swisstopo-light",
    activeTileLayer: null,
    cantonGeoLayer: null,
    cantonLayerByCode: new Map(),
    routeLayer: null,
    markersLayer: null,
    markerById: new Map(),
  };

  document.addEventListener("DOMContentLoaded", init);

  function t() {
    return I18N[state.lang] || I18N.en;
  }

  function cantonLabel(code) {
    const entry = CANTON_NAMES[code];
    if (entry && entry[state.lang]) return entry[state.lang];
    return state.cantonByCode.get(code)?.name || code;
  }

  function getActiveOrigin() {
    if (state.originKey === "gps" && state.customGpsOrigin) {
      return state.customGpsOrigin;
    }
    return SWISS_HUBS.find((h) => h.key === state.originKey) || SWISS_HUBS[0];
  }

  function cleanDestName(item) {
    const rawDest = item.city && item.city !== item.canton ? `${item.city}, ${item.venue}` : item.venue || item.city;
    return String(rawDest || "Bern").replace(/\([^)]*\)/g, "").trim();
  }

  function buildSbbUrl(item, fromStation = "") {
    const sbbLang = state.lang;
    const dest = cleanDestName(item);
    const originParam = fromStation ? `von=${encodeURIComponent(fromStation)}&` : "";
    return `https://www.sbb.ch/${sbbLang}/buying/pages/fahrplan/fahrplan.xhtml?${originParam}nach=${encodeURIComponent(dest)}`;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function matchesPerk(item, perk) {
    const textBlob = [
      item.price || "",
      ...(item.tags || []),
      item.museum_details?.general_entrance || "",
      ...(item.museum_details?.special_events?.map((e) => `${e.title} ${e.note || ""}`) || []),
    ]
      .join(" ")
      .toLowerCase();

    if (perk === "free") {
      return Boolean(item.is_free) || /\bfree\b|gratis|gratuit/i.test(item.price || "");
    }
    if (perk === "museum-pass") {
      return /museum pass|museumspass|raiffeisen/i.test(textBlob);
    }
    if (perk === "student") {
      return /student|under 25|under 26|under-25|under-26|up to age 25|reduced|avs|ahv/i.test(textBlob);
    }
    if (perk === "free-evening") {
      return /(wed|thu|fri|wednesday|thursday|friday|17:00|18:00)[^.]*free|free[^.]*(wednesday|thursday|evening|17:00)/i.test(
        textBlob
      );
    }
    if (perk === "indoor") {
      const fullBlob = `${item.title || ""} ${item.summary || ""} ${(item.tags || []).join(" ")}`.toLowerCase();
      if (/outdoor|open-air|open air|evening trail|park trail|courtyard light/i.test(fullBlob)) {
        return false;
      }
      return true;
    }
    return true;
  }

  async function init() {
    initPwa();
    initLang();
    initTheme();
    initTripState();
    initVisitedState();
    bindUI();

    try {
      const [eventsRes, geoRes] = await Promise.all([
        fetch("data/events.json", { cache: "no-cache" }),
        fetch("data/swiss-cantons.geojson", { cache: "force-cache" }).catch(() => null),
      ]);

      if (!eventsRes.ok) throw new Error(`Failed loading events.json (${eventsRes.status})`);
      const payload = await eventsRes.json();
      const geojson = geoRes && geoRes.ok ? await geoRes.json() : null;

      state.meta = payload.meta || {};
      state.weeklyDigest = payload.weekly_digest || null;
      state.cantons = payload.cantons || [];
      state.cantonGeoJson = geojson;
      const communityItems = loadCommunityItems();
      state.items = [...communityItems, ...(payload.items || [])];
      state.itemById.clear();
      for (const it of state.items) {
        state.itemById.set(it.id, it);
      }
      for (const c of state.cantons) {
        state.cantonByCode.set(c.code, c);
      }

      // Prune any stale IDs no longer in dataset
      state.savedIds = state.savedIds.filter((id) => state.itemById.has(id));
      persistTripState();

      hydrateFiltersFromUrl();
      populateOriginSelect();
      populateSubmitForm();
      populateCompareSelects();
      applyStaticTranslations();
      updatePassportBadge();
      renderCantonQuickStrip();
      initLeafletMap(geojson);
      state.isHydratingUrl = false;
      refreshAll();
      if (state.selectedCanton && state.map) {
        if (state.cantonLayerByCode.has(state.selectedCanton)) {
          state.map.fitBounds(state.cantonLayerByCode.get(state.selectedCanton).getBounds(), { padding: [45, 45], maxZoom: 11 });
        } else if (state.cantonByCode.has(state.selectedCanton)) {
          const c = state.cantonByCode.get(state.selectedCanton);
          state.map.setView([c.lat, c.lng], 10);
        }
      }
      refreshWeatherHud(state.selectedCanton);

      // Auto-open Trip Modal if shared via ?trip=... URL
      const params = new URLSearchParams(window.location.search);
      if (params.get("trip") && state.savedIds.length > 0) {
        openTripModal();
      }
    } catch (err) {
      console.error("Helvetia Pulse init error:", err);
      document.getElementById("events-list").innerHTML = `
        <div class="empty-box">
          <h3>Could not load Swiss atlas data</h3>
          <p>${escapeHtml(String(err.message || err))}</p>
        </div>`;
    }
  }

  function initLang() {
    const saved = localStorage.getItem("helvetia-lang");
    if (saved && I18N[saved]) {
      state.lang = saved;
    }
    syncLangButtons();
  }

  function syncLangButtons() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });
  }

  function initTheme() {
    const saved = localStorage.getItem("helvetia-theme-v2");
    if (saved === "dark" || saved === "light") {
      document.documentElement.setAttribute("data-theme", saved);
      state.activeTileKey = saved === "dark" ? "dark-matter" : "swisstopo-light";
    }
    syncThemeButton();

    document.getElementById("theme-toggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      const next = cur === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("helvetia-theme-v2", next);
      syncThemeButton();
      setMapTileStyle(next === "dark" ? "dark-matter" : "swisstopo-light");
      styleCantonPolygons();
    });
  }

  function syncThemeButton() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const tr = t();
    document.getElementById("theme-icon").textContent = isDark ? "☀" : "☾";
    document.getElementById("theme-label").textContent = isDark ? tr.light : tr.dark;
  }

  function initTripState() {
    try {
      const savedOrigin = localStorage.getItem("helvetia-trip-origin");
      if (savedOrigin && SWISS_HUBS.some((h) => h.key === savedOrigin)) {
        state.originKey = savedOrigin;
      }
      const savedTitle = localStorage.getItem("helvetia-trip-title");
      if (savedTitle) {
        state.tripTitle = savedTitle;
      }
      const params = new URLSearchParams(window.location.search);
      const urlTrip = params.get("trip");
      const urlOrigin = params.get("from");
      if (urlOrigin && SWISS_HUBS.some((h) => h.key === urlOrigin)) {
        state.originKey = urlOrigin;
      }
      if (urlTrip) {
        state.savedIds = [...new Set(urlTrip.split(",").map((s) => s.trim()).filter(Boolean))];
      } else {
        const raw = localStorage.getItem("helvetia-trip-ids");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            state.savedIds = [...new Set(parsed.map(String))];
          }
        }
      }
    } catch (_) {
      state.savedIds = [];
    }
  }

  function persistTripState() {
    try {
      localStorage.setItem("helvetia-trip-ids", JSON.stringify(state.savedIds));
      if (state.originKey !== "gps") {
        localStorage.setItem("helvetia-trip-origin", state.originKey);
      }
      localStorage.setItem("helvetia-trip-title", state.tripTitle || "");
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function populateOriginSelect() {
    const sel = document.getElementById("trip-origin-select");
    const radSel = document.getElementById("radius-hub-select");
    const opts = SWISS_HUBS.map(
      (h) => `<option value="${escapeHtml(h.key)}" ${state.originKey === h.key ? "selected" : ""}>${escapeHtml(h.label)}</option>`
    );
    if (state.customGpsOrigin) {
      opts.unshift(
        `<option value="gps" ${state.originKey === "gps" ? "selected" : ""}>${escapeHtml(state.customGpsOrigin.label)}</option>`
      );
    }
    const html = opts.join("");
    sel.innerHTML = html;
    if (radSel) radSel.innerHTML = html;
    document.getElementById("trip-title-input").value = state.tripTitle || "";
  }

  function toggleSavedItem(id) {
    if (!state.itemById.has(id)) return;
    const idx = state.savedIds.indexOf(id);
    if (idx >= 0) {
      state.savedIds.splice(idx, 1);
    } else {
      state.savedIds.push(id);
    }
    persistTripState();
    updateTripBadge();
    renderTripModalList();
    refreshAll();
  }

  function updateTripBadge() {
    const count = state.savedIds.length;
    document.getElementById("trip-count-badge").textContent = String(count);
    document.getElementById("open-trip-modal").classList.toggle("has-items", count > 0);
  }

  function openTripModal() {
    renderTripModalList();
    document.getElementById("trip-modal").classList.remove("hidden");
  }

  function optimizeTripOrder() {
    if (state.savedIds.length < 2) return;
    const origin = getActiveOrigin();
    const remaining = state.savedIds.map((id) => state.itemById.get(id)).filter(Boolean);
    const ordered = [];
    let curLat = origin.lat;
    let curLng = origin.lng;

    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const d = haversineKm(curLat, curLng, remaining[i].lat, remaining[i].lng);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const chosen = remaining.splice(bestIdx, 1)[0];
      ordered.push(chosen.id);
      curLat = chosen.lat;
      curLng = chosen.lng;
    }

    state.savedIds = ordered;
    persistTripState();
    renderTripModalList();
    refreshAll();
  }

  function cleanStationQuery(item) {
    if (item.city && item.city !== item.canton) {
      return String(item.city).split("/")[0].trim();
    }
    const c = state.cantonByCode.get(item.canton);
    return c ? c.capital : "Bern";
  }

  function computeTripLegs() {
    const origin = getActiveOrigin();
    const stops = state.savedIds.map((id) => state.itemById.get(id)).filter(Boolean);
    let totalKm = 0;
    let prevLat = origin.lat;
    let prevLng = origin.lng;
    let prevSbb = origin.sbb;
    let prevStation = origin.sbb;
    let prevLabel = origin.label;

    const legs = stops.map((item, idx) => {
      const airKm = haversineKm(prevLat, prevLng, item.lat, item.lng);
      const estKm = Math.max(1, Math.round(airKm * 1.24));
      totalKm += estKm;
      const toStation = cleanStationQuery(item);
      const connKey = `${prevStation}->${toStation}`;
      const leg = {
        index: idx + 1,
        item,
        fromLabel: prevLabel,
        fromSbb: prevSbb,
        fromStation: prevStation,
        toStation,
        connKey,
        estKm,
        sbbUrl: buildSbbUrl(item, prevSbb),
      };
      prevLat = item.lat;
      prevLng = item.lng;
      prevSbb = cleanDestName(item);
      prevStation = toStation;
      prevLabel = `${item.city} (${item.canton})`;
      return leg;
    });

    return { origin, legs, totalKm };
  }

  function renderTripModalList() {
    const tr = t();
    const { origin, legs, totalKm } = computeTripLegs();
    document.getElementById("trip-summary-bar").textContent = tr.tripSummary(legs.length, origin.label, totalKm);

    const hasItems = legs.length > 0;
    document.getElementById("trip-optimize-btn").disabled = legs.length < 2;
    document.getElementById("trip-clear-btn").classList.toggle("hidden", !hasItems);
    document.getElementById("share-trip-link-btn").disabled = !hasItems;
    document.getElementById("export-trip-ics-btn").disabled = !hasItems;
    document.getElementById("download-trip-pdf-btn").disabled = !hasItems;

    const listEl = document.getElementById("trip-items-list");
    if (!hasItems) {
      listEl.innerHTML = `
        <div class="trip-empty-state">
          <h4>${escapeHtml(tr.tripEmptyTitle)}</h4>
          <p>${escapeHtml(tr.tripEmptyBody)}</p>
          <button class="trip-secondary-btn trip-sample-btn" type="button">${escapeHtml(tr.tripAddSample)}</button>
        </div>
      `;
      const sampleBtn = listEl.querySelector(".trip-sample-btn");
      if (sampleBtn) {
        sampleBtn.addEventListener("click", () => {
          const picks = [];
          for (const cat of ["artistic", "film", "academic", "museum"]) {
            const candidate = state.items.find((it) => it.category === cat && !(it.tags || []).includes("wikidata.org"));
            if (candidate) picks.push(candidate.id);
          }
          state.savedIds = picks;
          optimizeTripOrder();
          updateTripBadge();
          renderTripModalList();
          refreshAll();
        });
      }
      return;
    }

    listEl.innerHTML = legs
      .map(({ index, item, fromLabel, connKey, estKm, sbbUrl }) => {
        const cached = state.sbbConnCache.get(connKey);
        const liveHtml = cached
          ? `<span class="live-sbb-chip" data-conn-key="${escapeHtml(connKey)}">🚆 ${escapeHtml(cached.summary)}</span>`
          : `<span class="live-sbb-chip" data-conn-key="${escapeHtml(connKey)}">🚆 ${escapeHtml(fromLabel)} → ${escapeHtml(item.city)} (~${estKm} km)</span>`;
        return `
        <div class="trip-stop-card">
          <div class="trip-stop-left">
            <span class="trip-step-num">${index}</span>
            <div class="trip-stop-info">
              <h4>${escapeHtml(item.title)}</h4>
              <div class="trip-stop-meta">
                <strong>${escapeHtml(item.city)} (${escapeHtml(item.canton)})</strong> · ${escapeHtml(item.venue)} · ${escapeHtml(item.date_label)}
              </div>
              <div class="trip-leg-bar">
                ${liveHtml}
                <a class="trip-leg-sbb" href="${escapeAttr(sbbUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(tr.railBrand)} ↗</a>
              </div>
            </div>
          </div>
          <div class="trip-stop-controls">
            <button class="trip-icon-btn" data-act="up" data-idx="${index - 1}" type="button" ${index === 1 ? "disabled" : ""} title="Move up">↑</button>
            <button class="trip-icon-btn" data-act="down" data-idx="${index - 1}" type="button" ${index === legs.length ? "disabled" : ""} title="Move down">↓</button>
            <button class="trip-icon-btn" data-act="remove" data-idx="${index - 1}" type="button" title="Remove">✕</button>
          </div>
        </div>
      `;
      })
      .join("");

    // Asynchronously enrich each leg with live transport.opendata.ch SBB connection times
    for (const leg of legs) {
      fetchLiveSbbConnection(leg.fromStation, leg.toStation, leg.estKm).then((conn) => {
        if (!conn) return;
        listEl.querySelectorAll(`[data-conn-key="${CSS.escape ? CSS.escape(leg.connKey) : leg.connKey}"]`).forEach((el) => {
          el.textContent = `🚆 ${conn.summary}`;
        });
      });
    }

    listEl.querySelectorAll(".trip-icon-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        const act = btn.dataset.act;
        if (act === "remove") {
          state.savedIds.splice(idx, 1);
        } else if (act === "up" && idx > 0) {
          [state.savedIds[idx - 1], state.savedIds[idx]] = [state.savedIds[idx], state.savedIds[idx - 1]];
        } else if (act === "down" && idx < state.savedIds.length - 1) {
          [state.savedIds[idx + 1], state.savedIds[idx]] = [state.savedIds[idx], state.savedIds[idx + 1]];
        }
        persistTripState();
        updateTripBadge();
        renderTripModalList();
        refreshAll();
      });
    });
  }

  function renderTripRouteOnMap() {
    if (!state.routeLayer) return;
    state.routeLayer.clearLayers();
    if (!state.savedIds.length) return;

    const tr = t();
    const { origin, legs } = computeTripLegs();
    if (!legs.length) return;

    const coords = [[origin.lat, origin.lng], ...legs.map((l) => [l.item.lat, l.item.lng])];

    // Subtle white halo + crisp Swiss-red dashed route line
    L.polyline(coords, {
      color: "#ffffff",
      weight: 5.5,
      opacity: 0.75,
      interactive: false,
    }).addTo(state.routeLayer);

    L.polyline(coords, {
      color: "#d91f18",
      weight: 3,
      dashArray: "7 6",
      opacity: 0.95,
      interactive: false,
    }).addTo(state.routeLayer);

    // Departure Station Marker
    const originIcon = L.divIcon({
      className: "pulse-marker-wrap",
      html: `<div class="origin-marker-pill">🏠 ${escapeHtml(tr.tripStartPin)}: ${escapeHtml(origin.sbb)}</div>`,
      iconSize: [120, 26],
      iconAnchor: [60, 13],
    });
    L.marker([origin.lat, origin.lng], { icon: originIcon, zIndexOffset: 900 }).addTo(state.routeLayer);
  }

  function applyStaticTranslations() {
    const tr = t();
    document.getElementById("i18n-swiss-tag").textContent = tr.swissTag;
    document.getElementById("i18n-made-by").textContent = tr.madeBy;
    document.getElementById("i18n-brand-subtitle").textContent = tr.subtitle;
    document.getElementById("i18n-agent-sub").textContent = tr.agentSub;
    document.getElementById("i18n-daily-kicker").textContent = tr.dailyKicker;
    document.getElementById("i18n-jump-date").textContent = tr.jumpDate;

    document.getElementById("i18n-cat-all").textContent = tr.catAll;
    document.getElementById("i18n-cat-artistic").textContent = tr.catArt;
    document.getElementById("i18n-cat-film").textContent = tr.catFilm;
    document.getElementById("i18n-cat-academic").textContent = tr.catAca;
    document.getElementById("i18n-cat-networking").textContent = tr.catNet;
    document.getElementById("i18n-cat-museum").textContent = tr.catMus;

    document.getElementById("i18n-perk-free").textContent = tr.perkFree;
    document.getElementById("i18n-perk-pass").textContent = tr.perkPass;
    document.getElementById("i18n-perk-student").textContent = tr.perkStudent;
    document.getElementById("i18n-perk-evening").textContent = tr.perkEvening;
    document.getElementById("i18n-perk-indoor").textContent = tr.perkIndoor;
    document.getElementById("i18n-surprise-btn").textContent = tr.surpriseBtn;
    document.getElementById("i18n-install-btn").textContent = tr.installBtn;
    document.getElementById("i18n-share-view-btn").textContent = tr.shareViewBtn;
    document.getElementById("i18n-trails-label").textContent = tr.trailsLabel;

    document.getElementById("i18n-insights-btn").textContent = tr.insightsBtn;
    document.getElementById("i18n-compare-btn").textContent = tr.compareBtn;
    document.getElementById("i18n-passport-btn").textContent = tr.passportBtn;
    document.getElementById("i18n-passport-eyebrow").textContent = tr.passportEyebrow;
    document.getElementById("passport-modal-heading").textContent = tr.passportHeading;
    document.getElementById("i18n-passport-sub").textContent = tr.passportSub;
    document.getElementById("passport-clear-btn").textContent = tr.passportReset;
    document.getElementById("export-passport-png-btn").textContent = tr.passportExportPng;
    document.getElementById("i18n-compare-eyebrow").textContent = tr.compareEyebrow;
    document.getElementById("compare-modal-heading").textContent = tr.compareHeading;
    document.getElementById("i18n-compare-a").textContent = tr.compareA;
    document.getElementById("i18n-compare-b").textContent = tr.compareB;
    document.getElementById("i18n-submit-btn").textContent = tr.submitBtn;
    document.getElementById("i18n-digest-btn").textContent = tr.digestBtn;
    document.getElementById("i18n-qdate-today").textContent = tr.qdateToday;
    document.getElementById("i18n-qdate-opennow").textContent = tr.qdateOpenNow;
    document.getElementById("i18n-qdate-tonight").textContent = tr.qdateTonight;
    document.getElementById("i18n-qdate-weekend").textContent = tr.qdateWeekend;
    document.getElementById("i18n-heatmap-btn").textContent = tr.heatmapBtn;
    document.getElementById("i18n-heat-low").textContent = tr.heatLow;
    document.getElementById("i18n-heat-high").textContent = tr.heatHigh;
    document.getElementById("i18n-rad-off").textContent = tr.radOff;

    // Weekly Digest Modal Translations
    document.getElementById("i18n-digest-eyebrow").textContent = tr.digestEyebrow;
    document.getElementById("digest-modal-heading").textContent = tr.digestHeading;
    document.getElementById("digest-add-all-btn").textContent = tr.digestAddAll;
    document.getElementById("export-digest-poster-btn").textContent = tr.digestPosterBtn;
    document.getElementById("copy-digest-post-btn").textContent = tr.digestCopyPost;

    // Insights Modal Translations
    document.getElementById("i18n-insights-eyebrow").textContent = tr.insEyebrow;
    document.getElementById("insights-modal-heading").textContent = tr.insHeading;
    document.getElementById("i18n-ins-total").textContent = tr.insTotal;
    document.getElementById("i18n-ins-cantons").textContent = tr.insCantons;
    document.getElementById("i18n-ins-free").textContent = tr.insFree;
    document.getElementById("i18n-ins-pass").textContent = tr.insPass;
    document.getElementById("i18n-ins-pillars-title").textContent = tr.insPillarsTitle;
    document.getElementById("i18n-ins-topcantons-title").textContent = tr.insTopCantonsTitle;
    document.getElementById("i18n-ins-curve-title").textContent = tr.insCurveTitle;

    // Submit Event Modal Translations
    document.getElementById("i18n-submit-eyebrow").textContent = tr.submitEyebrow;
    document.getElementById("submit-modal-heading").textContent = tr.submitHeading;
    document.getElementById("i18n-submit-intro").textContent = tr.submitIntro;
    document.getElementById("submit-preview-btn").textContent = tr.submitPreviewBtn;
    document.getElementById("submit-github-btn").textContent = tr.submitGithubBtn;

    document.getElementById("search-input").placeholder = tr.searchPlaceholder;
    document.getElementById("reset-filters-btn").textContent = tr.reset;
    document.getElementById("clear-canton-btn").textContent = tr.backAllCh;

    document.getElementById("i18n-leg-art").textContent = tr.legArt;
    document.getElementById("i18n-leg-film").textContent = tr.legFilm;
    document.getElementById("i18n-leg-aca").textContent = tr.legAca;
    document.getElementById("i18n-leg-net").textContent = tr.legNet;
    document.getElementById("i18n-leg-mus").textContent = tr.legMus;
    document.getElementById("i18n-results-label").textContent = tr.results;

    document.getElementById("i18n-footer-made").textContent = tr.madeBy;
    document.getElementById("i18n-footer-meta").textContent = tr.footerMeta;

    // Trip Builder Modal Translations
    document.getElementById("i18n-trip-btn").textContent = tr.tripBtn;
    document.getElementById("i18n-trip-eyebrow").textContent = tr.tripEyebrow;
    document.getElementById("trip-modal-heading").textContent = tr.tripHeading;
    document.getElementById("i18n-trip-origin-label").textContent = tr.tripOriginLabel;
    document.getElementById("i18n-trip-title-label").textContent = tr.tripTitleLabel;
    document.getElementById("trip-title-input").placeholder = tr.tripTitlePlaceholder;
    document.getElementById("trip-optimize-btn").textContent = tr.tripOptimize;
    document.getElementById("trip-clear-btn").textContent = tr.tripClear;
    document.getElementById("share-trip-link-btn").textContent = tr.tripShare;
    document.getElementById("export-trip-ics-btn").textContent = tr.tripExportIcs;
    document.getElementById("download-trip-pdf-btn").textContent = tr.tripDownloadPdf;

    updateTripBadge();
    syncThemeButton();
    renderAgentHeader();
    renderDailyRibbon();
    renderCuratedTrails();
    renderTripModalList();
  }

  function bindUI() {
    document.getElementById("lang-switcher").addEventListener("click", (e) => {
      const btn = e.target.closest(".lang-btn");
      if (!btn) return;
      const nextLang = btn.dataset.lang;
      if (!I18N[nextLang] || nextLang === state.lang) return;
      state.lang = nextLang;
      localStorage.setItem("helvetia-lang", nextLang);
      syncLangButtons();
      applyStaticTranslations();
      renderCantonQuickStrip();
      refreshAll();
    });

    document.getElementById("category-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-tab");
      if (!btn) return;
      state.selectedCategory = btn.dataset.category;
      document.querySelectorAll(".cat-tab").forEach((b) => b.classList.toggle("active", b === btn));
      refreshAll();
    });

    document.getElementById("perk-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".toggle-chip");
      if (!btn) return;
      const perk = btn.dataset.perk;
      if (state.activePerks.has(perk)) {
        state.activePerks.delete(perk);
        btn.classList.remove("active");
      } else {
        state.activePerks.add(perk);
        btn.classList.add("active");
      }
      refreshAll();
    });

    const searchInput = document.getElementById("search-input");
    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value.trim().toLowerCase();
      refreshAll();
    });

    const dateInput = document.getElementById("custom-date-input");
    dateInput.addEventListener("change", () => {
      state.weekendMode = false;
      state.openNowMode = false;
      state.tonightMode = false;
      state.selectedDate = dateInput.value || null;
      renderDailyRibbon();
      refreshAll();
    });

    document.getElementById("quick-date-pills").addEventListener("click", (e) => {
      const btn = e.target.closest(".qdate-btn");
      if (!btn) return;
      const mode = btn.dataset.qdate;
      const todayIso = toIsoDate(new Date());
      if (mode === "today") {
        if (state.selectedDate === todayIso && !state.weekendMode && !state.openNowMode && !state.tonightMode) {
          state.selectedDate = null;
        } else {
          state.weekendMode = false;
          state.openNowMode = false;
          state.tonightMode = false;
          state.selectedDate = todayIso;
        }
        dateInput.value = state.selectedDate || "";
      } else if (mode === "open-now") {
        state.openNowMode = !state.openNowMode;
        if (state.openNowMode) {
          state.weekendMode = false;
          state.tonightMode = false;
          state.selectedDate = null;
          dateInput.value = "";
        }
      } else if (mode === "tonight") {
        state.tonightMode = !state.tonightMode;
        if (state.tonightMode) {
          state.weekendMode = false;
          state.openNowMode = false;
          state.selectedDate = null;
          dateInput.value = "";
        }
      } else if (mode === "weekend") {
        state.weekendMode = !state.weekendMode;
        if (state.weekendMode) {
          state.openNowMode = false;
          state.tonightMode = false;
          state.selectedDate = null;
          dateInput.value = "";
        }
      }
      renderDailyRibbon();
      refreshAll();
    });

    // v6.0: Choropleth Density Heatmap Toggle
    document.getElementById("heatmap-toggle-btn").addEventListener("click", () => {
      state.heatmapMode = !state.heatmapMode;
      document.getElementById("heatmap-toggle-btn").classList.toggle("active", state.heatmapMode);
      document.getElementById("heatmap-legend").classList.toggle("hidden", !state.heatmapMode);
      styleCantonPolygons();
      syncFiltersToUrl();
    });

    document.getElementById("radius-hub-select").addEventListener("change", (e) => {
      state.originKey = e.target.value;
      document.getElementById("trip-origin-select").value = state.originKey;
      persistTripState();
      renderTripModalList();
      refreshWeatherHud(state.selectedCanton);
      refreshAll();
    });

    document.getElementById("radius-explorer").addEventListener("click", (e) => {
      const btn = e.target.closest(".radius-btn");
      if (!btn) return;
      const km = Number(btn.dataset.km || 0);
      state.radiusKm = km;
      if (km > 0) {
        state.selectedCanton = null;
      } else if (state.map) {
        state.map.flyTo(SWITZERLAND_CENTER, SWITZERLAND_ZOOM, { duration: 0.65 });
      }
      refreshAll();
    });

    document.getElementById("reset-filters-btn").addEventListener("click", () => {
      state.selectedCanton = null;
      state.selectedCategory = "all";
      state.selectedDate = null;
      state.weekendMode = false;
      state.openNowMode = false;
      state.tonightMode = false;
      state.radiusKm = 0;
      state.activePerks.clear();
      state.searchQuery = "";
      searchInput.value = "";
      dateInput.value = "";
      document.querySelectorAll(".toggle-chip").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".cat-tab").forEach((b) => b.classList.toggle("active", b.dataset.category === "all"));
      if (state.map) state.map.flyTo(SWITZERLAND_CENTER, SWITZERLAND_ZOOM, { duration: 0.7 });
      renderDailyRibbon();
      refreshAll();
    });

    document.getElementById("clear-canton-btn").addEventListener("click", () => {
      state.selectedCanton = null;
      if (state.map) state.map.flyTo(SWITZERLAND_CENTER, SWITZERLAND_ZOOM, { duration: 0.7 });
      refreshAll();
    });

    document.getElementById("map-style-switcher").addEventListener("click", (e) => {
      const btn = e.target.closest(".style-pill");
      if (!btn) return;
      setMapTileStyle(btn.dataset.style);
    });

    // Agent Modal
    const modal = document.getElementById("agent-modal");
    document.getElementById("open-agent-modal").addEventListener("click", () => modal.classList.remove("hidden"));
    document.getElementById("close-agent-modal").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });

    // Trip Builder & PDF Modal
    const tripModal = document.getElementById("trip-modal");
    document.getElementById("open-trip-modal").addEventListener("click", openTripModal);
    document.getElementById("close-trip-modal").addEventListener("click", () => tripModal.classList.add("hidden"));
    tripModal.addEventListener("click", (e) => {
      if (e.target === tripModal) tripModal.classList.add("hidden");
    });

    document.getElementById("trip-origin-select").addEventListener("change", (e) => {
      state.originKey = e.target.value;
      const radSel = document.getElementById("radius-hub-select");
      if (radSel) radSel.value = state.originKey;
      persistTripState();
      renderTripModalList();
      renderTripRouteOnMap();
      refreshWeatherHud(state.selectedCanton);
      if (state.radiusKm > 0) refreshAll();
    });

    document.getElementById("trip-gps-btn").addEventListener("click", () => {
      if (!navigator.geolocation) return;
      const gpsBtn = document.getElementById("trip-gps-btn");
      gpsBtn.textContent = "⏳…";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          gpsBtn.textContent = "📍 GPS";
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          // Find nearest Swiss hub for clean SBB station naming
          let nearest = SWISS_HUBS[0];
          let minD = Infinity;
          for (const h of SWISS_HUBS) {
            const d = haversineKm(lat, lng, h.lat, h.lng);
            if (d < minD) {
              minD = d;
              nearest = h;
            }
          }
          state.customGpsOrigin = {
            key: "gps",
            label: `GPS · Near ${nearest.label}`,
            sbb: nearest.sbb,
            canton: nearest.canton,
            lat,
            lng,
          };
          state.originKey = "gps";
          populateOriginSelect();
          renderTripModalList();
          renderTripRouteOnMap();
        },
        () => {
          gpsBtn.textContent = "📍 GPS";
        },
        { timeout: 8000 }
      );
    });

    document.getElementById("trip-title-input").addEventListener("input", (e) => {
      state.tripTitle = e.target.value;
      persistTripState();
    });

    document.getElementById("trip-optimize-btn").addEventListener("click", optimizeTripOrder);

    document.getElementById("trip-clear-btn").addEventListener("click", () => {
      state.savedIds = [];
      persistTripState();
      updateTripBadge();
      renderTripModalList();
      refreshAll();
    });

    document.getElementById("share-trip-link-btn").addEventListener("click", () => {
      if (!state.savedIds.length) return;
      const url = new URL(window.location.href);
      url.searchParams.set("trip", state.savedIds.join(","));
      if (state.originKey && state.originKey !== "gps") {
        url.searchParams.set("from", state.originKey);
      }
      navigator.clipboard?.writeText(url.toString());
      const btn = document.getElementById("share-trip-link-btn");
      btn.textContent = t().tripCopied;
      setTimeout(() => {
        btn.textContent = t().tripShare;
      }, 2000);
    });

    document.getElementById("export-trip-ics-btn").addEventListener("click", downloadCombinedTripICS);
    document.getElementById("download-trip-pdf-btn").addEventListener("click", downloadTripPdf);

    // Surprise Me Serendipity Button
    document.getElementById("surprise-me-btn").addEventListener("click", triggerSurpriseMe);

    // v5.0: Shareable Filter View Link Button
    document.getElementById("share-view-btn").addEventListener("click", () => {
      syncFiltersToUrl();
      const shareUrl = window.location.href;
      navigator.clipboard?.writeText(shareUrl).catch(() => {});
      const btn = document.getElementById("share-view-btn");
      const lbl = document.getElementById("i18n-share-view-btn");
      btn.classList.add("copied");
      lbl.textContent = t().shareViewCopied;
      setTimeout(() => {
        btn.classList.remove("copied");
        lbl.textContent = t().shareViewBtn;
      }, 2100);
    });

    // v5.0: PWA Install Button
    document.getElementById("install-pwa-btn").addEventListener("click", async () => {
      const promptEvt = state.deferredInstallPrompt;
      if (!promptEvt) return;
      promptEvt.prompt();
      try {
        await promptEvt.userChoice;
      } catch (_) {}
      state.deferredInstallPrompt = null;
      document.getElementById("install-pwa-btn").classList.add("hidden");
    });

    // Swiss Cultural Pulse Insights Modal
    const insightsModal = document.getElementById("insights-modal");
    document.getElementById("open-insights-modal").addEventListener("click", () => {
      renderInsightsDashboard();
      insightsModal.classList.remove("hidden");
    });
    document.getElementById("close-insights-modal").addEventListener("click", () => insightsModal.classList.add("hidden"));
    insightsModal.addEventListener("click", (e) => {
      if (e.target === insightsModal) insightsModal.classList.add("hidden");
    });

    // Community "+ Submit Event" Modal
    const submitModal = document.getElementById("submit-modal");
    document.getElementById("open-submit-modal").addEventListener("click", () => {
      document.getElementById("submit-status-msg").classList.add("hidden");
      submitModal.classList.remove("hidden");
    });
    document.getElementById("close-submit-modal").addEventListener("click", () => submitModal.classList.add("hidden"));
    submitModal.addEventListener("click", (e) => {
      if (e.target === submitModal) submitModal.classList.add("hidden");
    });

    document.getElementById("submit-preview-btn").addEventListener("click", () => handleCommunitySubmit(false));
    document.getElementById("community-submit-form").addEventListener("submit", (e) => {
      e.preventDefault();
      handleCommunitySubmit(true);
    });

    // Weekly Top-10 Digest Modal
    const digestModal = document.getElementById("digest-modal");
    document.getElementById("open-digest-modal").addEventListener("click", () => {
      renderDigestModal();
      digestModal.classList.remove("hidden");
    });
    document.getElementById("close-digest-modal").addEventListener("click", () => digestModal.classList.add("hidden"));
    digestModal.addEventListener("click", (e) => {
      if (e.target === digestModal) digestModal.classList.add("hidden");
    });

    document.getElementById("digest-add-all-btn").addEventListener("click", () => {
      const digest = getOrBuildWeeklyDigest();
      for (const h of digest.highlights) {
        if (state.itemById.has(h.id) && !state.savedIds.includes(h.id)) {
          state.savedIds.push(h.id);
        }
      }
      optimizeTripOrder();
      updateTripBadge();
      digestModal.classList.add("hidden");
      openTripModal();
    });

    document.getElementById("copy-digest-post-btn").addEventListener("click", () => {
      const digest = getOrBuildWeeklyDigest();
      navigator.clipboard?.writeText(digest.social_post || "");
      const btn = document.getElementById("copy-digest-post-btn");
      btn.textContent = t().digestCopied;
      setTimeout(() => {
        btn.textContent = t().digestCopyPost;
      }, 2000);
    });

    document.getElementById("export-digest-poster-btn").addEventListener("click", downloadDigestPosterPng);

    // v7.0: Personal 26-Canton Swiss Cultural Passport Modal
    const passportModal = document.getElementById("passport-modal");
    document.getElementById("open-passport-modal").addEventListener("click", () => {
      renderPassportModal();
      passportModal.classList.remove("hidden");
    });
    document.getElementById("close-passport-modal").addEventListener("click", () => passportModal.classList.add("hidden"));
    passportModal.addEventListener("click", (e) => {
      if (e.target === passportModal) passportModal.classList.add("hidden");
    });
    document.getElementById("passport-clear-btn").addEventListener("click", () => {
      state.visitedIds = [];
      persistVisitedState();
      updatePassportBadge();
      renderPassportModal();
      refreshAll();
    });
    document.getElementById("export-passport-png-btn").addEventListener("click", downloadPassportPng);

    // v7.0: Side-by-Side Compare 2 Cantons Modal
    const compareModal = document.getElementById("compare-modal");
    document.getElementById("open-compare-modal").addEventListener("click", () => {
      populateCompareSelects();
      renderCompareModal();
      compareModal.classList.remove("hidden");
    });
    document.getElementById("close-compare-modal").addEventListener("click", () => compareModal.classList.add("hidden"));
    compareModal.addEventListener("click", (e) => {
      if (e.target === compareModal) compareModal.classList.add("hidden");
    });
    document.getElementById("compare-canton-a").addEventListener("change", (e) => {
      state.compareCantonA = e.target.value;
      renderCompareModal();
    });
    document.getElementById("compare-canton-b").addEventListener("change", (e) => {
      state.compareCantonB = e.target.value;
      renderCompareModal();
    });
  }

  function renderAgentHeader() {
    const tr = t();
    const raw = state.meta.last_updated;
    let label = tr.updatedPrefix;
    if (raw) {
      const dt = new Date(raw);
      if (!Number.isNaN(dt.getTime())) {
        label = `${tr.updatedPrefix} ${dt.toLocaleDateString(tr.locale, { day: "numeric", month: "short", year: "numeric" })}`;
      }
    }
    document.getElementById("last-updated-text").textContent = label;
    document.getElementById("agent-meta-updated").textContent = raw || "Today";
    document.getElementById("agent-sources-list").innerHTML = (state.meta.sources_checked || [])
      .map((s) => `<span class="tag-chip">${escapeHtml(s)}</span>`)
      .join("");
  }

  function toIsoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function isActiveOnDate(item, isoDate) {
    if (!isoDate) return true;
    const start = item.start_date || isoDate;
    const end = item.end_date || start;
    if (isoDate < start || isoDate > end) return false;

    if (Array.isArray(item.closed_weekdays) && item.closed_weekdays.length) {
      const [yy, mm, dd] = isoDate.split("-").map(Number);
      const dow = new Date(yy, mm - 1, dd).getDay();
      if (item.closed_weekdays.includes(dow)) return false;
    }
    return true;
  }

  function renderDailyRibbon() {
    const tr = t();
    const strip = document.getElementById("daily-strip");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const pills = [];
    const totalAll = state.items.length;
    pills.push(`
      <button class="day-pill all-days-pill ${!state.selectedDate && !state.weekendMode && !state.openNowMode && !state.tonightMode ? "active" : ""}" data-date="" type="button">
        <span class="day-dow">${escapeHtml(tr.overview)}</span>
        <span class="day-num">${escapeHtml(tr.allDates)}</span>
        <span class="day-count">${totalAll} ${escapeHtml(tr.activeSuffix)}</span>
      </button>
    `);

    for (let i = 0; i < 14; i++) {
      const dt = new Date(today.getTime() + i * 86400000);
      const iso = toIsoDate(dt);
      const dowLabel =
        i === 0 ? tr.today : i === 1 ? tr.tomorrow : dt.toLocaleDateString(tr.locale, { weekday: "short" });
      const dateLabel = dt.toLocaleDateString(tr.locale, { day: "numeric", month: "short" });
      const activeCount = state.items.filter((it) => isActiveOnDate(it, iso)).length;

      pills.push(`
        <button class="day-pill ${state.selectedDate === iso ? "active" : ""}" data-date="${iso}" type="button">
          <span class="day-dow">${escapeHtml(dowLabel)}</span>
          <span class="day-num">${escapeHtml(dateLabel)}</span>
          <span class="day-count">${activeCount} ${escapeHtml(tr.onSuffix)}</span>
        </button>
      `);
    }

    strip.innerHTML = pills.join("");

    strip.querySelectorAll(".day-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.date || null;
        state.weekendMode = false;
        state.openNowMode = false;
        state.tonightMode = false;
        state.selectedDate = val;
        document.getElementById("custom-date-input").value = val || "";
        renderDailyRibbon();
        refreshAll();
      });
    });

    const todayIso = toIsoDate(today);
    document.getElementById("i18n-qdate-today").classList.toggle("active", state.selectedDate === todayIso && !state.weekendMode && !state.openNowMode && !state.tonightMode);
    document.getElementById("i18n-qdate-opennow").classList.toggle("active", state.openNowMode);
    document.getElementById("i18n-qdate-tonight").classList.toggle("active", state.tonightMode);
    document.getElementById("i18n-qdate-weekend").classList.toggle("active", state.weekendMode);

    const caption = document.getElementById("active-date-caption");
    if (state.openNowMode) {
      const clk = getSwissClockNow();
      caption.textContent = tr.openNowCaption(`${String(clk.hour).padStart(2, "0")}:${String(clk.minute).padStart(2, "0")}`);
    } else if (state.tonightMode) {
      caption.textContent = tr.tonightCaption;
    } else if (state.weekendMode) {
      const wkDates = getWeekendDates();
      caption.textContent = tr.weekendCaption(wkDates.join(" & "));
    } else if (state.selectedDate) {
      const [yy, mm, dd] = state.selectedDate.split("-").map(Number);
      const nice = new Date(yy, mm - 1, dd).toLocaleDateString(tr.locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      caption.textContent = tr.dailyOnDate(nice);
    } else {
      caption.textContent = tr.dailyAllCaption;
    }
  }

  function renderCantonQuickStrip() {
    const strip = document.getElementById("canton-strip");
    const sorted = [...state.cantons].sort((a, b) => a.code.localeCompare(b.code));
    strip.innerHTML = sorted
      .map(
        (c) =>
          `<button class="canton-chip ${state.selectedCanton === c.code ? "active" : ""}" data-canton="${c.code}" type="button" title="${escapeHtml(cantonLabel(c.code))}">${c.code}</button>`
      )
      .join("");

    strip.onclick = (e) => {
      const chip = e.target.closest(".canton-chip");
      if (!chip) return;
      selectCanton(state.selectedCanton === chip.dataset.canton ? null : chip.dataset.canton);
    };
  }

  function initLeafletMap(geojson) {
    const map = L.map("swiss-leaflet-map", {
      center: SWITZERLAND_CENTER,
      zoom: SWITZERLAND_ZOOM,
      minZoom: 7,
      zoomControl: false,
      maxBounds: [
        [45.35, 5.2],
        [48.15, 11.1],
      ],
    });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    state.map = map;

    setMapTileStyle(state.activeTileKey);

    if (geojson && Array.isArray(geojson.features)) {
      state.cantonGeoLayer = L.geoJSON(geojson, {
        style: () => getCantonStyle(null, false),
        onEachFeature: (feature, layer) => {
          const code = feature.properties?.code;
          if (code) state.cantonLayerByCode.set(code, layer);

          layer.on({
            mouseover: () => {
              if (state.selectedCanton !== code) {
                layer.setStyle({
                  weight: 2.6,
                  color: "#d91f18",
                  fillOpacity: 0.22,
                });
              }
              updateHudHover(code);
            },
            mouseout: () => {
              styleCantonPolygons();
              updateHudDefault();
            },
            click: (ev) => {
              L.DomEvent.stopPropagation(ev);
              selectCanton(state.selectedCanton === code ? null : code);
            },
          });
        },
      }).addTo(map);
    }

    state.radiusLayer = L.layerGroup().addTo(map);
    state.routeLayer = L.layerGroup().addTo(map);
    state.markersLayer = L.layerGroup().addTo(map);

    map.on("popupopen", (ev) => {
      const el = ev.popup.getElement();
      if (!el) return;
      const saveBtn = el.querySelector(".popup-save-btn");
      if (saveBtn) {
        saveBtn.addEventListener("click", () => {
          const id = saveBtn.dataset.id;
          toggleSavedItem(id);
          const isNowSaved = state.savedIds.includes(id);
          saveBtn.classList.toggle("saved", isNowSaved);
          saveBtn.textContent = isNowSaved ? t().btnSaved : t().btnSave;
        });
      }
      const trainEl = el.querySelector(".popup-live-train");
      if (trainEl && trainEl.dataset.city) {
        const orig = getActiveOrigin();
        fetchLiveSbbConnection(orig.sbb, trainEl.dataset.city, 0).then((conn) => {
          if (conn) {
            trainEl.textContent = `🚆 ${orig.sbb}: ${conn.summary}`;
          }
        });
      }
    });

    map.on("click", () => {
      if (state.selectedCanton) {
        selectCanton(null);
      }
    });
  }

  function setMapTileStyle(styleKey) {
    if (!state.map || !TILE_LAYERS[styleKey]) return;
    state.activeTileKey = styleKey;
    if (state.activeTileLayer) {
      state.map.removeLayer(state.activeTileLayer);
    }
    const cfg = TILE_LAYERS[styleKey];
    state.activeTileLayer = L.tileLayer(cfg.url, cfg.options).addTo(state.map);
    state.activeTileLayer.bringToBack();

    document.querySelectorAll(".style-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.style === styleKey);
    });
    styleCantonPolygons();
  }

  function getCantonStyle(code, isSelected) {
    const isDarkMap = state.activeTileKey === "dark-matter";
    if (state.heatmapMode) {
      const cnt = state.items.filter((it) => it.canton === code && matchesFilters(it, false, true)).length;
      const fillColor =
        cnt >= 16 ? "#991b1b" : cnt >= 10 ? "#dc2626" : cnt >= 6 ? "#f87171" : cnt >= 3 ? "#fca5a5" : cnt >= 1 ? "#fee2e2" : "#e2e8f0";
      const fillOpacity = cnt >= 16 ? 0.68 : cnt >= 10 ? 0.56 : cnt >= 6 ? 0.46 : cnt >= 3 ? 0.36 : cnt >= 1 ? 0.28 : 0.12;
      return {
        color: isSelected ? "#111827" : isDarkMap ? "rgba(255,255,255,0.65)" : "rgba(153, 27, 27, 0.55)",
        weight: isSelected ? 3 : 1.5,
        fillColor,
        fillOpacity: isSelected ? Math.min(0.78, fillOpacity + 0.12) : fillOpacity,
      };
    }
    if (isSelected) {
      return {
        color: "#ef2b22",
        weight: 3,
        fillColor: "#ef2b22",
        fillOpacity: 0.14,
      };
    }
    const hasSelection = Boolean(state.selectedCanton);
    return {
      color: isDarkMap ? "rgba(226, 232, 240, 0.45)" : "rgba(217, 31, 24, 0.55)",
      weight: 1.4,
      fillColor: isDarkMap ? "#38bdf8" : "#d91f18",
      fillOpacity: hasSelection ? 0.02 : 0.06,
    };
  }

  function styleCantonPolygons() {
    if (!state.cantonGeoLayer) return;
    state.cantonGeoLayer.eachLayer((layer) => {
      const code = layer.feature?.properties?.code;
      layer.setStyle(getCantonStyle(code, state.selectedCanton === code));
      if (state.selectedCanton === code) {
        layer.bringToFront();
      }
    });
  }

  function selectCanton(code) {
    state.selectedCanton = code;
    if (state.map) {
      if (code && state.cantonLayerByCode.has(code)) {
        const bounds = state.cantonLayerByCode.get(code).getBounds();
        state.map.flyToBounds(bounds, { padding: [45, 45], maxZoom: 11, duration: 0.65 });
      } else if (code && state.cantonByCode.has(code)) {
        const c = state.cantonByCode.get(code);
        state.map.flyTo([c.lat, c.lng], 10, { duration: 0.65 });
      } else {
        state.map.flyTo(SWITZERLAND_CENTER, SWITZERLAND_ZOOM, { duration: 0.65 });
      }
    }
    refreshAll();
  }

  function updateHudHover(code) {
    const tr = t();
    const c = state.cantonByCode.get(code);
    if (!c) return;
    const count = state.items.filter((it) => it.canton === code && matchesFilters(it, false, true)).length;
    document.getElementById("hud-eyebrow").textContent = `${tr.hudCantonPrefix} ${c.code} · ${tr.hudCapital}: ${c.capital.toUpperCase()}`;
    document.getElementById("hud-title").textContent = cantonLabel(code);
    document.getElementById("hud-sub").textContent = tr.hudClickFocus(count);
    refreshWeatherHud(code);
  }

  function updateHudDefault() {
    const tr = t();
    if (state.selectedCanton) {
      const c = state.cantonByCode.get(state.selectedCanton);
      const count = state.items.filter((it) => matchesFilters(it, false, false)).length;
      document.getElementById("hud-eyebrow").textContent = `${tr.hudCantonPrefix} ${c.code} · ${c.languages.join(" / ").toUpperCase()}`;
      document.getElementById("hud-title").textContent = cantonLabel(c.code);
      document.getElementById("hud-sub").textContent = tr.hudSelectedSub(count, c.capital);
      refreshWeatherHud(c.code);
    } else {
      document.getElementById("hud-eyebrow").textContent = tr.hudCountry;
      document.getElementById("hud-title").textContent = tr.hudTitle;
      document.getElementById("hud-sub").textContent = tr.hudSub;
      refreshWeatherHud(null);
    }
  }

  function matchesFilters(item, ignoreCategory = false, ignoreCanton = false) {
    if (!ignoreCanton && state.selectedCanton && item.canton !== state.selectedCanton) return false;
    if (!ignoreCategory && state.selectedCategory !== "all" && item.category !== state.selectedCategory) return false;
    if (state.weekendMode && !isActiveOnWeekend(item)) return false;
    if (state.openNowMode && !isOpenRightNow(item)) return false;
    if (state.tonightMode && !isTonightEvent(item)) return false;
    if (state.selectedDate && !isActiveOnDate(item, state.selectedDate)) return false;
    if (state.radiusKm > 0) {
      const orig = getActiveOrigin();
      if (haversineKm(orig.lat, orig.lng, item.lat, item.lng) > state.radiusKm) return false;
    }

    for (const perk of state.activePerks) {
      if (!matchesPerk(item, perk)) return false;
    }

    if (state.searchQuery) {
      const c = state.cantonByCode.get(item.canton);
      const allCantonTranslations = Object.values(CANTON_NAMES[item.canton] || {}).join(" ");
      const blob = [
        item.title,
        item.venue,
        item.city,
        item.canton,
        c ? c.name : "",
        allCantonTranslations,
        item.summary,
        item.price,
        ...(item.tags || []),
        item.museum_details?.general_entrance || "",
        ...(item.museum_details?.special_events?.map((s) => s.title) || []),
      ]
        .join(" ")
        .toLowerCase();
      if (!blob.includes(state.searchQuery)) return false;
    }
    return true;
  }

  function categoryBadgeLabel(cat) {
    const tr = t();
    if (cat === "artistic") return tr.badgeArt;
    if (cat === "film") return tr.badgeFilm;
    if (cat === "academic") return tr.badgeAca;
    if (cat === "networking") return tr.badgeNet;
    if (cat === "museum") return tr.badgeMus;
    return cat;
  }

  function refreshAll() {
    const tr = t();
    const baseItems = state.items.filter((it) => matchesFilters(it, true, false));
    const counts = { all: baseItems.length, artistic: 0, film: 0, academic: 0, networking: 0, museum: 0 };
    for (const it of baseItems) {
      if (counts[it.category] !== undefined) counts[it.category]++;
    }
    document.getElementById("count-all").textContent = counts.all;
    document.getElementById("count-artistic").textContent = counts.artistic;
    document.getElementById("count-film").textContent = counts.film;
    document.getElementById("count-academic").textContent = counts.academic;
    document.getElementById("count-networking").textContent = counts.networking;
    document.getElementById("count-museum").textContent = counts.museum;

    const filtered = state.items.filter((it) => matchesFilters(it, false, false));

    document.getElementById("stat-total").textContent = filtered.length;
    document.getElementById("stat-artistic").textContent = filtered.filter((i) => i.category === "artistic").length;
    document.getElementById("stat-film").textContent = filtered.filter((i) => i.category === "film").length;
    document.getElementById("stat-academic").textContent = filtered.filter((i) => i.category === "academic").length;
    document.getElementById("stat-networking").textContent = filtered.filter((i) => i.category === "networking").length;
    document.getElementById("stat-museum").textContent = filtered.filter((i) => i.category === "museum").length;

    document.querySelectorAll(".canton-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.canton === state.selectedCanton);
    });
    document.getElementById("clear-canton-btn").classList.toggle("hidden", !state.selectedCanton);

    document.querySelectorAll(".radius-btn").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.km || 0) === state.radiusKm);
    });

    const anyFilter =
      state.selectedCanton ||
      state.selectedCategory !== "all" ||
      state.selectedDate ||
      state.weekendMode ||
      state.openNowMode ||
      state.tonightMode ||
      state.radiusKm > 0 ||
      state.activePerks.size > 0 ||
      state.searchQuery;
    document.getElementById("reset-filters-btn").classList.toggle("hidden", !anyFilter);

    if (state.selectedCanton) {
      const cName = cantonLabel(state.selectedCanton);
      document.getElementById("feed-title").textContent = `${cName} (${state.selectedCanton})`;
      document.getElementById("feed-subtitle").textContent = state.selectedDate
        ? tr.cantonDateSub(state.selectedDate, cName)
        : tr.cantonSub(cName);
    } else if (state.radiusKm > 0) {
      const orig = getActiveOrigin();
      document.getElementById("feed-title").textContent = `≤ ${state.radiusKm} km · ${orig.label}`;
      document.getElementById("feed-subtitle").textContent = `Sorted closest-first around ${orig.label}`;
    } else {
      document.getElementById("feed-title").textContent = tr.allChTitle;
      document.getElementById("feed-subtitle").textContent = state.selectedDate
        ? tr.allChDateSub(state.selectedDate)
        : tr.allChSub;
    }

    updateHudDefault();
    styleCantonPolygons();
    renderRadiusCircleOnMap();
    renderTripRouteOnMap();
    renderMapMarkers(filtered);
    renderFeedCards(filtered);
    syncFiltersToUrl();
  }

  function renderMapMarkers(items) {
    if (!state.markersLayer) return;
    const tr = t();
    const origin = getActiveOrigin();
    state.markersLayer.clearLayers();
    state.markerById.clear();

    const seenCoordCount = new Map();

    for (const item of items) {
      if (typeof item.lat !== "number" || typeof item.lng !== "number") continue;
      const coordKey = `${item.lat.toFixed(3)},${item.lng.toFixed(3)}`;
      const dupIdx = seenCoordCount.get(coordKey) || 0;
      seenCoordCount.set(coordKey, dupIdx + 1);

      const angle = dupIdx * 2.2;
      const offsetRadius = dupIdx === 0 ? 0 : 0.0022 * Math.ceil(dupIdx / 2);
      const lat = item.lat + Math.sin(angle) * offsetRadius;
      const lng = item.lng + Math.cos(angle) * offsetRadius;

      const savedOrderIdx = state.savedIds.indexOf(item.id);
      const isSaved = savedOrderIdx >= 0;
      const orderBadgeHtml = isSaved ? `<b class="pin-order-badge">${savedOrderIdx + 1}</b>` : "";

      const styleMeta = CATEGORY_STYLE[item.category] || CATEGORY_STYLE.artistic;
      const icon = L.divIcon({
        className: "pulse-marker-wrap",
        html: `<div class="pulse-pin ${styleMeta.pinClass}"><span>${styleMeta.icon}</span>${orderBadgeHtml}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -26],
      });

      const admissionLine =
        item.category === "museum" && item.museum_details
          ? `<p><strong>🎟 ${escapeHtml(tr.popupEntry)}:</strong> ${escapeHtml(item.museum_details.general_entrance)}</p>`
          : `<p><strong>🎟 ${escapeHtml(tr.popupEntry)}:</strong> ${escapeHtml(item.price)}</p>`;

      const sbbUrl = buildSbbUrl(item, origin.sbb);
      const stQuery = cleanStationQuery(item);
      const popupHtml = `
        <div class="map-popup">
          <span class="cat-badge ${escapeHtml(item.category)}">${escapeHtml(categoryBadgeLabel(item.category))}</span>
          <h4>${escapeHtml(item.title)}</h4>
          <p>📍 ${escapeHtml(item.venue)} (${escapeHtml(item.canton)})</p>
          <p>🕒 ${escapeHtml(item.date_label)}</p>
          ${admissionLine}
          <p class="popup-live-train" data-city="${escapeHtml(stQuery)}">🚆 ${escapeHtml(origin.sbb)} → ${escapeHtml(stQuery)} (${escapeHtml(tr.railBrand)})</p>
          <div class="popup-btns">
            <button class="popup-save-btn ${isSaved ? "saved" : ""}" data-id="${escapeHtml(item.id)}" type="button">${escapeHtml(isSaved ? tr.btnSaved : tr.btnSave)}</button>
            <a class="popup-sbb" href="${escapeAttr(sbbUrl)}" target="_blank" rel="noopener noreferrer">🚆 ${escapeHtml(tr.railBrand)}</a>
            <a class="popup-cta" href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(tr.btnOfficial)}</a>
          </div>
        </div>
      `;

      const marker = L.marker([lat, lng], { icon, zIndexOffset: isSaved ? 600 : 0 }).bindPopup(popupHtml, {
        maxWidth: 325,
      });
      marker.addTo(state.markersLayer);
      state.markerById.set(item.id, marker);
    }
  }

  function renderFeedCards(items) {
    const tr = t();
    const feed = document.getElementById("events-list");
    if (!items.length) {
      feed.innerHTML = `
        <div class="empty-box">
          <h3>${escapeHtml(tr.emptyTitle)}</h3>
          <p>${escapeHtml(tr.emptyBody)}</p>
        </div>`;
      return;
    }

    const todayIso = toIsoDate(new Date());
    const orig = getActiveOrigin();
    const sorted = [...items].sort((a, b) => {
      if (state.radiusKm > 0) {
        return haversineKm(orig.lat, orig.lng, a.lat, a.lng) - haversineKm(orig.lat, orig.lng, b.lat, b.lng);
      }
      if (a.category !== "museum" && b.category === "museum") return -1;
      if (a.category === "museum" && b.category !== "museum") return 1;
      const aWiki = (a.tags || []).includes("wikidata.org") ? 1 : 0;
      const bWiki = (b.tags || []).includes("wikidata.org") ? 1 : 0;
      if (aWiki !== bWiki) return aWiki - bWiki;
      const aEff = a.start_date && a.start_date < todayIso ? todayIso : a.start_date || "";
      const bEff = b.start_date && b.start_date < todayIso ? todayIso : b.start_date || "";
      return aEff.localeCompare(bEff);
    });

    feed.innerHTML = sorted.map(renderCardHtml).join("");

    feed.querySelectorAll(".canton-loc-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectCanton(btn.dataset.canton));
    });

    feed.querySelectorAll(".save-trip-btn").forEach((btn) => {
      btn.addEventListener("click", () => toggleSavedItem(btn.dataset.id));
    });

    feed.querySelectorAll(".map-fly-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const marker = state.markerById.get(id);
        if (marker && state.map) {
          const ll = marker.getLatLng();
          state.map.flyTo(ll, Math.max(state.map.getZoom(), 13), { duration: 0.65 });
          setTimeout(() => marker.openPopup(), 400);
        }
      });
    });

    feed.querySelectorAll(".cal-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.items.find((i) => i.id === btn.dataset.id);
        if (item) downloadICS(item);
      });
    });

    feed.querySelectorAll(".poster-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.items.find((i) => i.id === btn.dataset.id);
        if (item) downloadEventPosterPng(item);
      });
    });

    feed.querySelectorAll(".visited-btn").forEach((btn) => {
      btn.addEventListener("click", () => toggleVisitedItem(btn.dataset.id));
    });

    enrichVisibleCardsSbb(feed);
  }

  function renderCardHtml(item) {
    const tr = t();
    const isSaved = state.savedIds.includes(item.id);
    const isVisited = state.visitedIds.includes(item.id);
    const origin = getActiveOrigin();
    const sbbUrl = buildSbbUrl(item, isSaved ? origin.sbb : "");
    const museumHtml =
      item.category === "museum" && item.museum_details
        ? `
      <div class="museum-panel">
        <div class="museum-admission">
          <strong>${escapeHtml(tr.museumAdmHeader)}</strong>
          <p>${escapeHtml(item.museum_details.general_entrance)}</p>
          <p class="museum-hours">🕒 ${escapeHtml(item.museum_details.opening_hours)}</p>
        </div>
        ${
          item.museum_details.special_events?.length
            ? `<div class="museum-exhibitions">
                <strong>${escapeHtml(tr.museumExHeader)}</strong>
                ${item.museum_details.special_events
                  .map(
                    (ev) => `
                  <div class="exhibition-item">
                    <div class="ex-row">
                      <span>${escapeHtml(ev.title)}</span>
                      <span class="ex-dates">${escapeHtml(ev.dates)}</span>
                    </div>
                    ${ev.note ? `<div class="ex-note">${escapeHtml(ev.note)}</div>` : ""}
                  </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>`
        : "";

    const freeTodayBadge = getFreeTodayBadge(item);
    const distKm = haversineKm(origin.lat, origin.lng, item.lat, item.lng);
    const distHtml =
      state.radiusKm > 0
        ? `<span class="dist-km-pill">📍 ${distKm < 10 ? distKm.toFixed(1) : Math.round(distKm)} km</span>`
        : "";
    const stQuery = cleanStationQuery(item);
    const sbbKey = `${origin.sbb}->${stQuery}`;
    const cachedSbb = state.sbbConnCache.get(sbbKey);
    const liveSbbPill = cachedSbb
      ? `<span class="card-sbb-live" data-sbb-city="${escapeHtml(stQuery)}">🚆 ${escapeHtml(cachedSbb.dur || "Local")} · ${escapeHtml(origin.sbb)}</span>`
      : `<span class="card-sbb-live" data-sbb-city="${escapeHtml(stQuery)}">🚆 ${escapeHtml(origin.sbb)} → ${escapeHtml(stQuery)}</span>`;

    return `
      <article class="event-card cat-${escapeHtml(item.category)}" data-card-id="${escapeHtml(item.id)}">
        <div class="card-top">
          <div class="pill-group">
            <span class="cat-badge ${escapeHtml(item.category)}">${escapeHtml(categoryBadgeLabel(item.category))}</span>
            <button class="canton-loc-btn" data-canton="${escapeHtml(item.canton)}" type="button">
              ${escapeHtml(item.canton)} · ${escapeHtml(item.city)}
            </button>
            ${distHtml}
            ${liveSbbPill}
            ${freeTodayBadge ? `<span class="free-today-pill">${escapeHtml(freeTodayBadge)}</span>` : ""}
          </div>
          <span class="card-date">${escapeHtml(item.date_label)}</span>
        </div>

        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <p class="card-venue">📍 ${escapeHtml(item.venue)}</p>
        <p class="card-desc">${escapeHtml(item.summary)}</p>

        ${museumHtml}

        <div class="card-bottom">
          <div class="tags-wrap">
            <span class="price-badge">${escapeHtml(item.price)}</span>
            ${(item.tags || []).map((tag) => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join("")}
          </div>
          <div class="card-btns">
            <button class="save-trip-btn ${isSaved ? "saved" : ""}" data-id="${escapeHtml(item.id)}" type="button">${escapeHtml(isSaved ? tr.btnSaved : tr.btnSave)}</button>
            <button class="visited-btn ${isVisited ? "stamped" : ""}" data-id="${escapeHtml(item.id)}" type="button" title="Stamp this venue &amp; canton in your Swiss Cultural Passport">${escapeHtml(isVisited ? tr.btnVisited : tr.btnVisit)}</button>
            <a class="sbb-btn" href="${escapeAttr(sbbUrl)}" target="_blank" rel="noopener noreferrer" title="Open SBB/CFF/FFS timetable to ${escapeHtml(item.city)}">🚆 ${escapeHtml(tr.railBrand)}</a>
            <button class="map-fly-btn" data-id="${escapeHtml(item.id)}" type="button">${escapeHtml(tr.btnMap)}</button>
            <button class="cal-btn" data-id="${escapeHtml(item.id)}" type="button">${escapeHtml(tr.btnCal)}</button>
            <button class="poster-btn" data-id="${escapeHtml(item.id)}" type="button" title="Export 4:5 Swiss-editorial PNG poster for LinkedIn / Instagram">${escapeHtml(tr.btnPoster)}</button>
            <a class="ext-btn" href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(tr.btnOfficial)}</a>
          </div>
        </div>
      </article>
    `;
  }

  function downloadICS(item) {
    const startRaw = (item.start_date || "2026-12-01").replace(/-/g, "");
    const endRaw = (item.end_date || item.start_date || "2026-12-01").replace(/-/g, "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Helvetia Pulse//Swiss Events Atlas//EN",
      "BEGIN:VEVENT",
      `UID:${item.id}@helvetia-pulse.ch`,
      `DTSTART;VALUE=DATE:${startRaw}`,
      `DTEND;VALUE=DATE:${endRaw}`,
      `SUMMARY:${item.title} (${item.canton})`,
      `LOCATION:${item.venue}, ${item.city}, Switzerland`,
      `DESCRIPTION:${(item.summary || "").replace(/\n/g, " ")} — ${item.url}`,
      `URL:${item.url}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    triggerBlobDownload(ics, "text/calendar;charset=utf-8", `${item.id}.ics`);
  }

  function downloadCombinedTripICS() {
    const { legs } = computeTripLegs();
    if (!legs.length) return;
    const events = legs.map(({ item }) => {
      const startRaw = (item.start_date || "2026-12-01").replace(/-/g, "");
      const endRaw = (item.end_date || item.start_date || "2026-12-01").replace(/-/g, "");
      return [
        "BEGIN:VEVENT",
        `UID:${item.id}@helvetia-pulse.ch`,
        `DTSTART;VALUE=DATE:${startRaw}`,
        `DTEND;VALUE=DATE:${endRaw}`,
        `SUMMARY:${item.title} (${item.canton})`,
        `LOCATION:${item.venue}, ${item.city}, Switzerland`,
        `DESCRIPTION:${(item.summary || "").replace(/\n/g, " ")} — ${item.url}`,
        `URL:${item.url}`,
        "END:VEVENT",
      ].join("\r\n");
    });

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Helvetia Pulse//Swiss Trip Route//EN",
      ...events,
      "END:VCALENDAR",
    ].join("\r\n");
    triggerBlobDownload(ics, "text/calendar;charset=utf-8", "helvetia-pulse-trip.ics");
  }

  function triggerBlobDownload(content, mime, filename) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ==================== VECTOR SWISS PDF GENERATOR (jsPDF) ====================
  function pdfSafe(str) {
    return String(str ?? "")
      .replace(/[–—]/g, "-")
      .replace(/[→➔]/g, "->")
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/…/g, "...")
      .replace(/ı/g, "i")
      .replace(/İ/g, "I")
      .replace(/ğ/g, "g")
      .replace(/Ğ/g, "G")
      .replace(/ş/g, "s")
      .replace(/Ş/g, "S")
      // Keep WinAnsi / Latin-1 printable characters (accents ü, ö, ä, é, è, à, ç, ·, etc.), strip emojis
      .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function drawSwissVectorMapOnPdf(doc, boxX, boxY, boxW, boxH, origin, legs) {
    // Framed cartographic overview box
    doc.setFillColor(246, 248, 252);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.roundedRect(boxX, boxY, boxW, boxH, 2.5, 2.5, "FD");

    // Swiss WGS84 bounding box with cos(46.8 deg) aspect ratio preservation
    const minLng = 5.88;
    const maxLng = 10.56;
    const minLat = 45.78;
    const maxLat = 47.84;
    const cosLat = Math.cos((46.81 * Math.PI) / 180);

    const geoW = (maxLng - minLng) * cosLat;
    const geoH = maxLat - minLat;
    const padX = 8;
    const padY = 6;
    const availW = boxW - padX * 2;
    const availH = boxH - padY * 2;
    const scale = Math.min(availW / geoW, availH / geoH);
    const drawW = geoW * scale;
    const drawH = geoH * scale;
    const offsetX = boxX + (boxW - drawW) / 2;
    const offsetY = boxY + (boxH - drawH) / 2;

    const project = (lat, lng) => [
      offsetX + (lng - minLng) * cosLat * scale,
      offsetY + (maxLat - lat) * scale,
    ];

    // Render 26 Swiss Canton outlines from loaded GeoJSON
    if (state.cantonGeoJson && Array.isArray(state.cantonGeoJson.features)) {
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(0.22);

      for (const feat of state.cantonGeoJson.features) {
        const geom = feat.geometry;
        if (!geom) continue;
        const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : [];
        for (const poly of polys) {
          const outer = poly[0];
          if (!outer || outer.length < 4) continue;
          const step = Math.max(1, Math.floor(outer.length / 55));
          const pts = [];
          for (let i = 0; i < outer.length; i += step) {
            pts.push(project(outer[i][1], outer[i][0]));
          }
          if (pts.length < 3) continue;
          const deltas = [];
          for (let i = 1; i < pts.length; i++) {
            deltas.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]);
          }
          doc.lines(deltas, pts[0][0], pts[0][1], [1, 1], "FD", true);
        }
      }
    }

    // Caption in top-left of map box
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text("SWISS ROUTE OVERVIEW (26 CANTONS)", boxX + 3.5, boxY + 4.8);

    // Draw connected crimson route segments: Origin -> Stop 1 -> Stop 2 ...
    const allPts = [
      { pt: project(origin.lat, origin.lng), label: pdfSafe(origin.sbb), isOrigin: true, num: 0 },
      ...legs.map((l) => ({
        pt: project(l.item.lat, l.item.lng),
        label: pdfSafe(l.item.city),
        isOrigin: false,
        num: l.index,
      })),
    ];

    doc.setDrawColor(217, 31, 24);
    doc.setLineWidth(0.75);
    for (let i = 1; i < allPts.length; i++) {
      doc.line(allPts[i - 1].pt[0], allPts[i - 1].pt[1], allPts[i].pt[0], allPts[i].pt[1]);
    }

    // Plot Origin & Numbered Stop Nodes
    for (const node of allPts) {
      const [px, py] = node.pt;
      if (node.isOrigin) {
        doc.setFillColor(15, 23, 42);
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(0.5);
        doc.circle(px, py, 2.5, "FD");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(5.5);
        doc.setTextColor(255, 255, 255);
        doc.text("S", px, py + 0.65, { align: "center" });

        doc.setFontSize(6.6);
        doc.setTextColor(15, 23, 42);
        doc.text(`Start: ${node.label}`, px + 3.2, py + 0.8);
      } else {
        doc.setFillColor(217, 31, 24);
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(0.45);
        doc.circle(px, py, 2.5, "FD");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(5.8);
        doc.setTextColor(255, 255, 255);
        doc.text(String(node.num), px, py + 0.7, { align: "center" });
      }
    }
  }

  async function downloadTripPdf() {
    const { origin, legs, totalKm } = computeTripLegs();
    if (!legs.length) return;

    // Ensure live SBB train times are prefetched before stamping PDF legs
    await Promise.all(
      legs.map((l) => fetchLiveSbbConnection(l.fromStation, l.toStation, l.estKm).catch(() => null))
    );

    const jspdfNs = window.jspdf;
    if (!jspdfNs || !jspdfNs.jsPDF) {
      window.print();
      return;
    }

    const tr = t();
    const doc = new jspdfNs.jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = 210;
    const pageH = 297;
    const margin = 14;
    const contentW = pageW - margin * 2;

    // 1. Swiss Crimson Top Banner + Scannable Vector QR Code
    doc.setFillColor(217, 31, 24);
    doc.rect(0, 0, pageW, 31, "F");

    // Swiss Emblem Vector Square + Cross
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(margin, 6.5, 11, 11, 2, 2, "F");
    doc.setFillColor(217, 31, 24);
    doc.rect(margin + 2.5, 10.7, 6, 2.6, "F");
    doc.rect(margin + 4.2, 9, 2.6, 6, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);
    doc.setTextColor(255, 228, 228);
    doc.text("HELVETIA PULSE  |  26 SWISS CANTONS CULTURAL & ACADEMIC ATLAS", margin + 14.5, 10.2);

    const rawTitle = (state.tripTitle || "").trim() || tr.tripHeading;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13.8);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(rawTitle).slice(0, 50), margin + 14.5, 16.8);

    const todayNice = new Date().toLocaleDateString(tr.locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const subMeta = `Departure: ${pdfSafe(origin.label)}  |  Stops: ${legs.length}  |  Est. Route: ~${totalKm} km  |  ${pdfSafe(todayNice)}`;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(255, 242, 242);
    doc.text(subMeta, margin, 25.4);

    // Scannable Vector QR Code in Top-Right of PDF Header
    const originParam = state.originKey && state.originKey !== "gps" ? `from=${encodeURIComponent(state.originKey)}&` : "";
    const shareUrl = `https://pinar-eldemir.github.io/helvetia-pulse/?${originParam}trip=${encodeURIComponent(state.savedIds.join(","))}`;
    drawQrCodeOnPdf(doc, pageW - margin - 23.5, 2.7, 23.5, shareUrl);

    // 2. Vector Cartographic Route Map Panel
    let cursorY = 35.5;
    drawSwissVectorMapOnPdf(doc, margin, cursorY, contentW, 54, origin, legs);
    cursorY += 60;

    // 3. Numbered Leg-by-Leg Itinerary Cards
    for (const leg of legs) {
      const { index, item, fromLabel, estKm, sbbUrl } = leg;
      const catMeta = CATEGORY_STYLE[item.category] || CATEGORY_STYLE.artistic;

      const titleLines = doc.splitTextToSize(`${index}. ${pdfSafe(item.title)}`, contentW - 44);
      const summaryLines = doc.splitTextToSize(pdfSafe(item.summary), contentW - 12);
      const admText =
        item.category === "museum" && item.museum_details
          ? `${pdfSafe(item.museum_details.general_entrance)}  |  ${pdfSafe(item.museum_details.opening_hours)}`
          : `Admission: ${pdfSafe(item.price)}`;
      const admLines = doc.splitTextToSize(admText, contentW - 12);

      const cardH =
        16 +
        titleLines.length * 4.8 +
        summaryLines.length * 3.9 +
        admLines.length * 3.8 +
        10;

      if (cursorY + cardH > pageH - 18) {
        doc.addPage();
        cursorY = 16;
      }

      // Card background & border
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.35);
      doc.roundedRect(margin, cursorY, contentW, cardH, 2.2, 2.2, "FD");

      // Category left accent bar
      doc.setFillColor(catMeta.rgb[0], catMeta.rgb[1], catMeta.rgb[2]);
      doc.rect(margin, cursorY + 2, 2.2, cardH - 4, "F");

      let innerY = cursorY + 5.8;

      // Top badge line: Category + Canton/City + Dates
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.2);
      doc.setTextColor(catMeta.rgb[0], catMeta.rgb[1], catMeta.rgb[2]);
      const pillLabel = `${pdfSafe(categoryBadgeLabel(item.category)).toUpperCase()}  |  ${pdfSafe(item.canton)} - ${pdfSafe(item.city)}`;
      doc.text(pillLabel, margin + 5, innerY);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.2);
      doc.setTextColor(100, 116, 139);
      doc.text(pdfSafe(item.date_label), pageW - margin - 4, innerY, { align: "right" });

      innerY += 5.2;

      // Stop Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(titleLines, margin + 5, innerY);
      innerY += titleLines.length * 4.8 + 0.6;

      // Venue line
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.8);
      doc.setTextColor(71, 85, 105);
      doc.text(`Venue: ${pdfSafe(item.venue)}`, margin + 5, innerY);
      innerY += 4.2;

      // Summary
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.8);
      doc.setTextColor(51, 65, 85);
      doc.text(summaryLines, margin + 5, innerY);
      innerY += summaryLines.length * 3.9 + 0.8;

      // Admission / Museum Pass strip
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.4);
      doc.setTextColor(100, 116, 139);
      doc.text(admLines, margin + 5, innerY);
      innerY += admLines.length * 3.8 + 2.2;

      // Transit Leg + Clickable SBB & Official URLs
      doc.setDrawColor(241, 245, 249);
      doc.setLineWidth(0.25);
      doc.line(margin + 5, innerY - 2.6, pageW - margin - 4, innerY - 2.6);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.4);
      doc.setTextColor(217, 31, 24);
      const liveConn = state.sbbConnCache.get(leg.connKey);
      const connDetail = liveConn ? pdfSafe(liveConn.summary) : `${pdfSafe(fromLabel)} -> ${pdfSafe(item.city)} (~${estKm} km)`;
      const legText = `Leg ${index}: ${connDetail}  [${tr.railBrand} Timetable]`;
      doc.textWithLink(legText, margin + 5, innerY + 1, { url: sbbUrl });

      if (item.url && /^https?:\/\//i.test(item.url)) {
        doc.setTextColor(37, 99, 235);
        const offLabel = "[Official Page ->]";
        const wOff = doc.getTextWidth(offLabel);
        doc.textWithLink(offLabel, pageW - margin - 4 - wOff, innerY + 1, { url: item.url });
      }

      cursorY += cardH + 4.2;
    }

    // 4. Stamp Page Footers
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.25);
      doc.line(margin, pageH - 11, pageW - margin, pageH - 11);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.2);
      doc.setTextColor(100, 116, 139);
      doc.text(
        "Helvetia Pulse  |  https://pinar-eldemir.github.io/helvetia-pulse/  |  Made by Pinar Eldemir",
        margin,
        pageH - 6.8
      );
      doc.text(`Page ${p} / ${totalPages}`, pageW - margin, pageH - 6.8, { align: "right" });
    }

    doc.save("helvetia-pulse-itinerary.pdf");
  }

  function drawQrCodeOnPdf(doc, x, y, boxSize, url) {
    if (typeof window.qrcode !== "function") return;
    try {
      const qr = window.qrcode(0, "L");
      qr.addData(url);
      qr.make();
      const count = qr.getModuleCount();
      if (!count) return;

      doc.setFillColor(255, 255, 255);
      doc.roundedRect(x, y, boxSize, boxSize + 2.4, 1.8, 1.8, "F");

      const pad = 1.6;
      const qrSize = boxSize - pad * 2;
      const cell = qrSize / count;
      doc.setFillColor(15, 23, 42);

      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            // Slight +0.04mm overlap avoids hairline subpixel seams in PDF viewers
            doc.rect(x + pad + c * cell, y + pad + r * cell, cell + 0.04, cell + 0.04, "F");
          }
        }
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(4.4);
      doc.setTextColor(217, 31, 24);
      doc.text("SCAN LIVE ROUTE", x + boxSize / 2, y + boxSize + 1.4, { align: "center" });
      doc.link(x, y, boxSize, boxSize + 2.4, { url });
    } catch (_) {
      // Skip QR gracefully if URL exceeds matrix capacity
    }
  }

  // ==================== v3.0: WEATHER, SURPRISE ME, INSIGHTS & COMMUNITY SUBMIT ====================
  function wmoWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code >= 1 && code <= 3) return "⛅";
    if (code >= 45 && code <= 48) return "🌫️";
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "🌧️";
    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return "❄️";
    if (code >= 95) return "⛈️";
    return "🌤️";
  }

  async function refreshWeatherHud(cantonCode) {
    const pill = document.getElementById("hud-weather-pill");
    if (!pill) return;

    let cacheKey = cantonCode;
    let lat = 46.0037;
    let lng = 8.9511;
    let cityLabel = "Lugano";

    if (cantonCode && state.cantonByCode.has(cantonCode)) {
      const c = state.cantonByCode.get(cantonCode);
      lat = c.lat;
      lng = c.lng;
      cityLabel = c.capital;
    } else {
      const orig = getActiveOrigin();
      cacheKey = `orig:${orig.key}`;
      lat = orig.lat;
      lng = orig.lng;
      cityLabel = orig.sbb;
    }

    if (state.weatherCache.has(cacheKey)) {
      const w = state.weatherCache.get(cacheKey);
      pill.textContent = `${w.icon} ${w.temp}°C · ${w.city}`;
      return;
    }

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&current=temperature_2m,weather_code&timezone=Europe%2FZurich`;
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      const temp = Math.round(data?.current?.temperature_2m ?? 8);
      const code = Number(data?.current?.weather_code ?? 1);
      const entry = { icon: wmoWeatherIcon(code), temp, city: cityLabel };
      state.weatherCache.set(cacheKey, entry);
      pill.textContent = `${entry.icon} ${entry.temp}°C · ${entry.city}`;
    } catch (_) {
      pill.textContent = `🌤️ ${cityLabel}`;
    }
  }

  function triggerSurpriseMe() {
    if (!state.items.length) return;
    // Prefer rich curated exhibitions, film festivals, symposia & flagship museums
    let pool = state.items.filter((it) => matchesFilters(it, false, false) && !(it.tags || []).includes("wikidata.org"));
    if (pool.length < 2) {
      // Reset restrictive filters so full Swiss serendipity works seamlessly
      state.selectedCanton = null;
      state.selectedCategory = "all";
      state.selectedDate = null;
      state.activePerks.clear();
      state.searchQuery = "";
      document.getElementById("search-input").value = "";
      document.getElementById("custom-date-input").value = "";
      document.querySelectorAll(".toggle-chip").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".cat-tab").forEach((b) => b.classList.toggle("active", b.dataset.category === "all"));
      renderDailyRibbon();
      refreshAll();
      pool = state.items.filter((it) => !(it.tags || []).includes("wikidata.org"));
    }
    if (!pool.length) pool = state.items;

    const candidates = pool.length > 1 ? pool.filter((it) => it.id !== state.lastSurpriseId) : pool;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    state.lastSurpriseId = pick.id;

    const marker = state.markerById.get(pick.id);
    if (marker && state.map) {
      state.map.flyTo(marker.getLatLng(), 13, { duration: 0.8 });
      setTimeout(() => marker.openPopup(), 480);
    }

    const cardEl = document.querySelector(`[data-card-id="${CSS.escape ? CSS.escape(pick.id) : pick.id}"]`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
      cardEl.classList.remove("surprise-highlight");
      void cardEl.offsetWidth;
      cardEl.classList.add("surprise-highlight");
    }
  }

  function renderInsightsDashboard() {
    const tr = t();
    const all = state.items;
    const total = all.length || 1;
    const coveredSet = new Set(all.map((i) => i.canton));
    const freeCount = all.filter((i) => matchesPerk(i, "free")).length;
    const passCount = all.filter((i) => matchesPerk(i, "museum-pass")).length;

    document.getElementById("ins-kpi-total").textContent = String(all.length);
    document.getElementById("ins-kpi-cantons").textContent = `${coveredSet.size} / 26`;
    document.getElementById("ins-kpi-free").textContent = `${Math.round((freeCount / total) * 100)}%`;
    document.getElementById("ins-kpi-pass").textContent = String(passCount);

    // 1. 5-Pillar Mix Bars
    const pillarDefs = [
      { key: "artistic", label: `🎨 ${tr.catArt}`, color: "var(--artistic)" },
      { key: "film", label: `🎬 ${tr.catFilm}`, color: "var(--film)" },
      { key: "academic", label: `🎓 ${tr.catAca}`, color: "var(--academic)" },
      { key: "networking", label: `🤝 ${tr.catNet}`, color: "var(--networking)" },
      { key: "museum", label: `🏛️ ${tr.catMus}`, color: "var(--museum)" },
    ];
    const pillarCounts = pillarDefs.map((p) => ({
      ...p,
      count: all.filter((i) => i.category === p.key).length,
    }));
    const maxPillar = Math.max(1, ...pillarCounts.map((p) => p.count));
    document.getElementById("insights-pillars-chart").innerHTML = pillarCounts
      .map(
        (p) => `
        <div class="ins-bar-row">
          <span class="ins-bar-label">${escapeHtml(p.label)}</span>
          <div class="ins-bar-track">
            <div class="ins-bar-fill" style="width:${Math.max(4, Math.round((p.count / maxPillar) * 100))}%;background:${p.color}"></div>
          </div>
          <span class="ins-bar-val">${p.count}</span>
        </div>`
      )
      .join("");

    // 2. Top 8 Cantons Leaderboard (Clickable!)
    const byCanton = new Map();
    for (const it of all) {
      byCanton.set(it.canton, (byCanton.get(it.canton) || 0) + 1);
    }
    const topCantons = [...byCanton.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    const maxCanton = Math.max(1, ...(topCantons.map((x) => x[1])));

    const cantonChart = document.getElementById("insights-cantons-chart");
    cantonChart.innerHTML = topCantons
      .map(
        ([code, cnt]) => `
        <div class="ins-bar-row clickable" data-canton="${escapeHtml(code)}">
          <span class="ins-bar-label">${escapeHtml(code)} · ${escapeHtml(cantonLabel(code))}</span>
          <div class="ins-bar-track">
            <div class="ins-bar-fill" style="width:${Math.max(5, Math.round((cnt / maxCanton) * 100))}%;background:var(--swiss-red)"></div>
          </div>
          <span class="ins-bar-val">${cnt}</span>
        </div>`
      )
      .join("");

    cantonChart.querySelectorAll(".ins-bar-row.clickable").forEach((row) => {
      row.addEventListener("click", () => {
        document.getElementById("insights-modal").classList.add("hidden");
        selectCanton(row.dataset.canton);
      });
    });

    // 3. 14-Day SVG Sparkline / Activity Curve
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const pts = [];
    for (let i = 0; i < 14; i++) {
      const dt = new Date(today.getTime() + i * 86400000);
      const iso = toIsoDate(dt);
      const lbl = dt.toLocaleDateString(tr.locale, { day: "numeric", month: "short" });
      const val = all.filter((it) => isActiveOnDate(it, iso)).length;
      pts.push({ lbl, val });
    }
    const minV = Math.min(...pts.map((p) => p.val));
    const maxV = Math.max(minV + 1, ...pts.map((p) => p.val));
    const svgW = 680;
    const svgH = 135;
    const padL = 28;
    const padR = 24;
    const padT = 22;
    const padB = 28;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;

    const coords = pts.map((p, idx) => {
      const x = padL + (idx / (pts.length - 1)) * plotW;
      const y = padT + plotH - ((p.val - Math.max(0, minV - 10)) / (maxV - Math.max(0, minV - 10))) * plotH;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), ...p };
    });

    const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");
    const areaPath = `${linePath} L${coords[coords.length - 1].x},${padT + plotH} L${coords[0].x},${padT + plotH} Z`;

    document.getElementById("insights-curve-wrap").innerHTML = `
      <svg viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="14-day Swiss activity curve">
        <defs>
          <linearGradient id="pulseCurveGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#d91f18" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#d91f18" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#pulseCurveGrad)" />
        <path d="${linePath}" fill="none" stroke="#d91f18" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        ${coords
          .map(
            (c, idx) => `
          <circle cx="${c.x}" cy="${c.y}" r="3.6" fill="#d91f18" stroke="#ffffff" stroke-width="1.5" />
          <text x="${c.x}" y="${c.y - 7}" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">${c.val}</text>
          ${
            idx % 2 === 0 || idx === coords.length - 1
              ? `<text x="${c.x}" y="${svgH - 7}" text-anchor="middle" font-size="9.5" fill="#64748b">${escapeHtml(c.lbl)}</text>`
              : ""
          }`
          )
          .join("")}
      </svg>
    `;
  }

  function loadCommunityItems() {
    try {
      const raw = localStorage.getItem("helvetia-community-items");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function populateSubmitForm() {
    const sel = document.getElementById("sub-canton");
    const sorted = [...state.cantons].sort((a, b) => a.code.localeCompare(b.code));
    sel.innerHTML = sorted
      .map(
        (c) =>
          `<option value="${escapeHtml(c.code)}" ${c.code === "TI" ? "selected" : ""}>${escapeHtml(c.code)} — ${escapeHtml(c.name)}</option>`
      )
      .join("");
    const todayIso = toIsoDate(new Date());
    document.getElementById("sub-start").value = todayIso;
    document.getElementById("sub-end").value = todayIso;
  }

  function handleCommunitySubmit(openGitHubQueue) {
    const form = document.getElementById("community-submit-form");
    if (!form.reportValidity()) return;

    const title = document.getElementById("sub-title").value.trim();
    const category = document.getElementById("sub-category").value;
    const canton = document.getElementById("sub-canton").value;
    const city = document.getElementById("sub-city").value.trim();
    const venue = document.getElementById("sub-venue").value.trim();
    const startDate = document.getElementById("sub-start").value;
    const endDate = document.getElementById("sub-end").value || startDate;
    const price = document.getElementById("sub-price").value.trim();
    const url = document.getElementById("sub-url").value.trim();
    const summary = document.getElementById("sub-summary").value.trim();

    // Geocode to matching Swiss hub or canton capital with slight jitter
    const hubMatch = SWISS_HUBS.find(
      (h) => h.label.toLowerCase().includes(city.toLowerCase()) || h.sbb.toLowerCase() === city.toLowerCase()
    );
    const cMeta = state.cantonByCode.get(canton);
    const baseLat = hubMatch ? hubMatch.lat : cMeta?.lat || 46.8182;
    const baseLng = hubMatch ? hubMatch.lng : cMeta?.lng || 8.2275;

    const newItem = {
      id: `community-${canton.toLowerCase()}-${Date.now().toString(36)}`,
      canton,
      city,
      lat: Number((baseLat + (Math.random() - 0.5) * 0.004).toFixed(4)),
      lng: Number((baseLng + (Math.random() - 0.5) * 0.004).toFixed(4)),
      category,
      title,
      venue,
      date_label: startDate === endDate ? `${startDate} · ${city}` : `${startDate} – ${endDate} · ${city}`,
      start_date: startDate,
      end_date: endDate,
      summary,
      price,
      is_free: /\bfree\b|gratis|gratuit|libero/i.test(price),
      tags: ["Community Pick", city],
      url,
      ...(category === "museum"
        ? {
            museum_details: {
              general_entrance: price,
              opening_hours: `${startDate} – ${endDate}`,
              special_events: [],
            },
          }
        : {}),
    };

    // Save locally so the submitter sees their pin live immediately
    const stored = loadCommunityItems();
    stored.unshift(newItem);
    try {
      localStorage.setItem("helvetia-community-items", JSON.stringify(stored.slice(0, 25)));
    } catch (_) {}

    state.items.unshift(newItem);
    state.itemById.set(newItem.id, newItem);
    renderDailyRibbon();
    refreshAll();

    if (openGitHubQueue) {
      const issueTitle = `[Community Event] ${canton} · ${title}`;
      const jsonBlock = JSON.stringify(newItem, null, 2);
      const issueBody = [
        `### Helvetia Pulse Community Event Submission`,
        `- **Pillar:** ${category}`,
        `- **Canton / City:** ${canton} · ${city}`,
        `- **Venue:** ${venue}`,
        `- **Dates:** ${startDate} to ${endDate}`,
        `- **Admission:** ${price}`,
        `- **Official URL:** ${url}`,
        ``,
        `#### Summary`,
        summary,
        ``,
        `#### Ready-to-Merge Atlas JSON`,
        "```json",
        jsonBlock,
        "```",
      ].join("\n");
      const ghUrl = `https://github.com/pinar-eldemir/helvetia-pulse/issues/new?title=${encodeURIComponent(issueTitle)}&body=${encodeURIComponent(issueBody)}`;
      window.open(ghUrl, "_blank", "noopener,noreferrer");
    }

    const msgEl = document.getElementById("submit-status-msg");
    msgEl.textContent = t().submitPinnedMsg;
    msgEl.classList.remove("hidden");

    setTimeout(() => {
      document.getElementById("submit-modal").classList.add("hidden");
      const marker = state.markerById.get(newItem.id);
      if (marker && state.map) {
        state.map.flyTo(marker.getLatLng(), 13, { duration: 0.75 });
        setTimeout(() => marker.openPopup(), 450);
      }
    }, 650);
  }

  // ==================== v4.0: LIVE SBB API, RADIUS RING, FREE TODAY & WEEKLY DIGEST ====================
  function getWeekendDates() {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const dow = now.getDay(); // 0=Sun, 6=Sat
    if (dow === 0) {
      return [toIsoDate(now)];
    }
    if (dow === 6) {
      return [toIsoDate(now), toIsoDate(new Date(now.getTime() + 86400000))];
    }
    const daysToSat = 6 - dow;
    const sat = new Date(now.getTime() + daysToSat * 86400000);
    const sun = new Date(sat.getTime() + 86400000);
    return [toIsoDate(sat), toIsoDate(sun)];
  }

  function isActiveOnWeekend(item) {
    const wk = getWeekendDates();
    return wk.some((iso) => isActiveOnDate(item, iso));
  }

  function getFreeTodayBadge(item) {
    const tr = t();
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const todayIso = toIsoDate(now);
    if (!isActiveOnDate(item, todayIso)) return "";

    const dow = now.getDay();
    const dom = now.getDate();
    const admBlob = `${item.price || ""} ${item.museum_details?.general_entrance || ""}`.toLowerCase();

    // Check weekday-specific museum free evenings / free days
    if (dow === 3 && /wed(nesday)?[^.|]*free|free[^.|]*wed(nesday)?/i.test(admBlob)) {
      return tr.freeEveningTodayTag;
    }
    if (dow === 4 && (!/first thu/i.test(admBlob) || dom <= 7) && /thu(rsday)?[^.|]*free|free[^.|]*thu(rsday)?/i.test(admBlob)) {
      return tr.freeEveningTodayTag;
    }
    if (dow === 5 && /fri(day)?[^.|]*free|free[^.|]*fri(day)?/i.test(admBlob)) {
      return tr.freeEveningTodayTag;
    }
    if (dow === 6 && /sat(urday)?[^.|]*free|free[^.|]*sat(urday)?/i.test(admBlob)) {
      return tr.freeTodayTag;
    }
    if (dow === 0 && (!/first sun/i.test(admBlob) || dom <= 7) && /sun(day)?[^.|]*free|free[^.|]*sun(day)?/i.test(admBlob)) {
      return tr.freeTodayTag;
    }
    if (item.is_free) {
      return tr.freeTodayTag;
    }
    return "";
  }

  function renderRadiusCircleOnMap() {
    if (!state.radiusLayer) return;
    state.radiusLayer.clearLayers();
    if (!state.radiusKm || !state.map) return;

    const orig = getActiveOrigin();
    const circle = L.circle([orig.lat, orig.lng], {
      radius: state.radiusKm * 1000,
      color: "#d91f18",
      weight: 2,
      dashArray: "6 5",
      fillColor: "#d91f18",
      fillOpacity: 0.07,
      interactive: false,
    }).addTo(state.radiusLayer);

    const hubIcon = L.divIcon({
      className: "pulse-marker-wrap",
      html: `<div class="origin-marker-pill">📍 ${escapeHtml(orig.sbb)} (${state.radiusKm} km)</div>`,
      iconSize: [130, 26],
      iconAnchor: [65, 13],
    });
    L.marker([orig.lat, orig.lng], { icon: hubIcon, zIndexOffset: 880 }).addTo(state.radiusLayer);

    const targetZoom = state.radiusKm <= 15 ? 11 : state.radiusKm <= 30 ? 10 : 9;
    state.map.setView([orig.lat, orig.lng], targetZoom, { animate: true });
    void circle;
  }

  function formatSbbDuration(rawDur) {
    // rawDur format from transport.opendata.ch: "00d01:52:00"
    const m = String(rawDur || "").match(/(\d+)d(\d{2}):(\d{2})/);
    if (!m) return "";
    const hours = Number(m[1]) * 24 + Number(m[2]);
    const mins = Number(m[3]);
    return hours > 0 ? `${hours}h ${String(mins).padStart(2, "0")}m` : `${mins}m`;
  }

  async function fetchLiveSbbConnection(fromStation, toStation, estKm = 0) {
    const cleanFrom = String(fromStation || "").trim();
    const cleanTo = String(toStation || "").trim();
    if (!cleanFrom || !cleanTo) return null;
    const key = `${cleanFrom}->${cleanTo}`;
    if (state.sbbConnCache.has(key)) {
      return state.sbbConnCache.get(key);
    }
    if (cleanFrom.toLowerCase() === cleanTo.toLowerCase()) {
      const localEntry = {
        summary: `${cleanTo} local transit / walk${estKm ? ` (~${estKm} km)` : ""}`,
      };
      state.sbbConnCache.set(key, localEntry);
      return localEntry;
    }

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      const url = `https://transport.opendata.ch/v1/connections?from=${encodeURIComponent(cleanFrom)}&to=${encodeURIComponent(cleanTo)}&limit=1`;
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      const conn = data?.connections?.[0];
      if (!conn) return null;

      const dep = String(conn.from?.departure || "").slice(11, 16);
      const arr = String(conn.to?.arrival || "").slice(11, 16);
      const dur = formatSbbDuration(conn.duration);
      const line = (conn.products && conn.products[0]) || "SBB";
      const summary = `${line} · ${dep} → ${arr}${dur ? ` (${dur})` : ""}`;
      const entry = { line, dep, arr, dur, summary };
      state.sbbConnCache.set(key, entry);
      return entry;
    } catch (_) {
      return null;
    }
  }

  function getOrBuildWeeklyDigest() {
    if (state.weeklyDigest && Array.isArray(state.weeklyDigest.highlights) && state.weeklyDigest.highlights.length) {
      return state.weeklyDigest;
    }
    const picks = [];
    for (const cat of ["artistic", "film", "academic", "networking", "museum"]) {
      const matches = state.items.filter((i) => i.category === cat && !(i.tags || []).includes("wikidata.org")).slice(0, 2);
      picks.push(...matches);
    }
    return {
      window_label: "Next 7 Days Across Switzerland",
      highlights: picks,
      social_post: picks.map((p, i) => `${i + 1}. [${p.canton} · ${p.city}] ${p.title}`).join("\n"),
    };
  }

  function renderDigestModal() {
    const tr = t();
    const orig = getActiveOrigin();
    const digest = getOrBuildWeeklyDigest();
    document.getElementById("digest-sub-meta").textContent = `${digest.window_label || "This Week"} · ${digest.highlights.length} cross-canton highlights`;

    const listEl = document.getElementById("digest-items-list");
    listEl.innerHTML = digest.highlights
      .map((h, idx) => {
        const fullItem = state.itemById.get(h.id) || h;
        const isSaved = state.savedIds.includes(h.id);
        const sbbUrl = buildSbbUrl(fullItem, orig.sbb);
        return `
        <div class="trip-stop-card">
          <div class="trip-stop-left">
            <span class="trip-step-num">${idx + 1}</span>
            <div class="trip-stop-info">
              <h4>${escapeHtml(h.title)}</h4>
              <div class="trip-stop-meta">
                <span class="cat-badge ${escapeHtml(h.category)}">${escapeHtml(categoryBadgeLabel(h.category))}</span>
                · <strong>${escapeHtml(h.city)} (${escapeHtml(h.canton)})</strong> · ${escapeHtml(h.price)}
              </div>
              <div class="trip-leg-bar">
                <span>🕒 ${escapeHtml(h.date_label)}</span>
                <a class="trip-leg-sbb" href="${escapeAttr(sbbUrl)}" target="_blank" rel="noopener noreferrer">🚆 ${escapeHtml(tr.railBrand)} ↗</a>
              </div>
            </div>
          </div>
          <div class="trip-stop-controls">
            <button class="save-trip-btn digest-save-btn ${isSaved ? "saved" : ""}" data-id="${escapeHtml(h.id)}" type="button">${escapeHtml(isSaved ? tr.btnSaved : tr.btnSave)}</button>
            <button class="map-fly-btn digest-fly-btn" data-id="${escapeHtml(h.id)}" type="button">${escapeHtml(tr.btnMap)}</button>
          </div>
        </div>
      `;
      })
      .join("");

    listEl.querySelectorAll(".digest-save-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleSavedItem(btn.dataset.id);
        renderDigestModal();
      });
    });

    listEl.querySelectorAll(".digest-fly-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("digest-modal").classList.add("hidden");
        const marker = state.markerById.get(btn.dataset.id);
        if (marker && state.map) {
          state.map.flyTo(marker.getLatLng(), 13, { duration: 0.7 });
          setTimeout(() => marker.openPopup(), 420);
        }
      });
    });
  }

  // ==================== v5.0: PWA, SHAREABLE FILTER URLS & CURATED TRAILS ====================
  function initPwa() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      const btn = document.getElementById("install-pwa-btn");
      if (btn) btn.classList.remove("hidden");
    });

    window.addEventListener("appinstalled", () => {
      state.deferredInstallPrompt = null;
      const btn = document.getElementById("install-pwa-btn");
      if (btn) btn.classList.add("hidden");
    });
  }

  function hydrateFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const urlLang = (params.get("lang") || "").toLowerCase();
    if (urlLang && I18N[urlLang]) {
      state.lang = urlLang;
      syncLangButtons();
    }

    const urlCanton = (params.get("canton") || "").toUpperCase();
    if (urlCanton && state.cantonByCode.has(urlCanton)) {
      state.selectedCanton = urlCanton;
    }

    const urlCat = (params.get("cat") || "").toLowerCase();
    if (["artistic", "film", "academic", "networking", "museum"].includes(urlCat)) {
      state.selectedCategory = urlCat;
      document.querySelectorAll(".cat-tab").forEach((b) => {
        b.classList.toggle("active", b.dataset.category === urlCat);
      });
    }

    const urlPerks = (params.get("perk") || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter((p) => ["free", "museum-pass", "student", "free-evening", "indoor"].includes(p));
    if (urlPerks.length) {
      state.activePerks = new Set(urlPerks);
      document.querySelectorAll(".toggle-chip").forEach((c) => {
        c.classList.toggle("active", state.activePerks.has(c.dataset.perk));
      });
    }

    const urlDate = params.get("date") || "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(urlDate)) {
      state.selectedDate = urlDate;
      const dateInput = document.getElementById("custom-date-input");
      if (dateInput) dateInput.value = urlDate;
    }

    if (params.get("weekend") === "1") {
      state.weekendMode = true;
      state.selectedDate = null;
    }
    if (params.get("opennow") === "1") {
      state.openNowMode = true;
      state.weekendMode = false;
      state.selectedDate = null;
    }
    if (params.get("tonight") === "1") {
      state.tonightMode = true;
      state.weekendMode = false;
      state.openNowMode = false;
      state.selectedDate = null;
    }
    if (params.get("heat") === "1") {
      state.heatmapMode = true;
      document.getElementById("heatmap-toggle-btn")?.classList.add("active");
      document.getElementById("heatmap-legend")?.classList.remove("hidden");
    }

    const urlRad = Number(params.get("rad") || 0);
    if ([15, 30, 60].includes(urlRad)) {
      state.radiusKm = urlRad;
    }

    const urlFrom = (params.get("from") || "").toLowerCase();
    if (urlFrom && SWISS_HUBS.some((h) => h.key === urlFrom)) {
      state.originKey = urlFrom;
    }

    const urlQ = (params.get("q") || "").trim();
    if (urlQ) {
      state.searchQuery = urlQ.toLowerCase();
      const input = document.getElementById("search-input");
      if (input) input.value = urlQ;
    }
  }

  function syncFiltersToUrl() {
    if (state.isHydratingUrl || !window.history?.replaceState) return;
    const params = new URLSearchParams();
    if (state.selectedCanton) params.set("canton", state.selectedCanton);
    if (state.selectedCategory && state.selectedCategory !== "all") params.set("cat", state.selectedCategory);
    if (state.activePerks.size > 0) params.set("perk", [...state.activePerks].join(","));
    if (state.selectedDate) params.set("date", state.selectedDate);
    if (state.weekendMode) params.set("weekend", "1");
    if (state.openNowMode) params.set("opennow", "1");
    if (state.tonightMode) params.set("tonight", "1");
    if (state.heatmapMode) params.set("heat", "1");
    if (state.radiusKm > 0) {
      params.set("rad", String(state.radiusKm));
      if (state.originKey && state.originKey !== "gps") params.set("from", state.originKey);
    }
    if (state.searchQuery) params.set("q", state.searchQuery);
    if (state.lang && state.lang !== "en") params.set("lang", state.lang);

    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash || ""}`;
    try {
      window.history.replaceState(null, "", nextUrl);
    } catch (_) {}
  }

  function renderCuratedTrails() {
    const wrap = document.getElementById("curated-trails-pills");
    if (!wrap) return;
    wrap.innerHTML = CURATED_TRAILS.map((trail) => {
      const label = trail.labels[state.lang] || trail.labels.en;
      const isActive = state.tripTitle === label;
      return `<button class="trail-pill-btn ${isActive ? "active" : ""}" data-trail="${escapeHtml(trail.key)}" type="button">${trail.icon} ${escapeHtml(label)}</button>`;
    }).join("");

    wrap.querySelectorAll(".trail-pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const trail = CURATED_TRAILS.find((tr) => tr.key === btn.dataset.trail);
        if (!trail) return;
        const validIds = trail.ids.filter((id) => state.itemById.has(id));
        if (!validIds.length) return;
        const label = trail.labels[state.lang] || trail.labels.en;
        state.savedIds = [...validIds];
        state.tripTitle = label;
        if (trail.origin && SWISS_HUBS.some((h) => h.key === trail.origin)) {
          state.originKey = trail.origin;
        }
        populateOriginSelect();
        optimizeTripOrder();
        persistTripState();
        updateTripBadge();
        renderCuratedTrails();
        renderTripModalList();
        refreshAll();
      });
    });
  }

  // ==================== v6.0: SWISS CLOCK FILTERS, CARD SBB & SOCIAL POSTER PNG ====================
  function getSwissClockNow() {
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Zurich",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(new Date());
      const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      return {
        iso: `${map.year}-${map.month}-${map.day}`,
        hour: Number(map.hour) % 24,
        minute: Number(map.minute),
      };
    } catch (_) {
      const now = new Date();
      return { iso: toIsoDate(now), hour: now.getHours(), minute: now.getMinutes() };
    }
  }

  function isOpenRightNow(item) {
    const clk = getSwissClockNow();
    if (!isActiveOnDate(item, clk.iso)) return false;
    const nowMins = clk.hour * 60 + clk.minute;
    const hoursText = `${item.museum_details?.opening_hours || ""} ${item.date_label || ""}`;
    const ranges = [...hoursText.matchAll(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/g)];
    if (ranges.length > 0) {
      return ranges.some((m) => {
        const s = Number(m[1]) * 60 + Number(m[2]);
        const e = Number(m[3]) * 60 + Number(m[4]);
        return nowMins >= s && nowMins <= e;
      });
    }
    if (item.category === "museum") {
      return nowMins >= 10 * 60 && nowMins <= 17 * 60 + 30;
    }
    if (item.category === "film") {
      return nowMins >= 14 * 60 && nowMins <= 22 * 60 + 30;
    }
    return nowMins >= 9 * 60 && nowMins <= 21 * 60;
  }

  function isTonightEvent(item) {
    const clk = getSwissClockNow();
    if (!isActiveOnDate(item, clk.iso)) return false;
    const blob = `${item.title || ""} ${item.date_label || ""} ${item.summary || ""} ${item.museum_details?.opening_hours || ""} ${item.price || ""}`.toLowerCase();
    if (item.category === "film") return true;
    if (/(17:30|18:|19:|20:|21:|22:|evening|tonight|night|nocturne|ap[eé]ro|concert|symphony|screening|vernissage|colloquium|meetup)/i.test(blob)) {
      return true;
    }
    return false;
  }

  function enrichVisibleCardsSbb(feedEl) {
    const origin = getActiveOrigin();
    const badges = [...feedEl.querySelectorAll(".card-sbb-live[data-sbb-city]")];
    const uniqueCities = [];
    const seen = new Set();
    for (const el of badges) {
      const city = el.dataset.sbbCity;
      if (!city || seen.has(city)) continue;
      seen.add(city);
      uniqueCities.push(city);
      if (uniqueCities.length >= 10) break;
    }
    for (const city of uniqueCities) {
      fetchLiveSbbConnection(origin.sbb, city, 0).then((conn) => {
        if (!conn) return;
        const label = conn.dur
          ? `🚆 ${conn.dur} · ${origin.sbb}${conn.line ? ` (${conn.line})` : ""}`
          : `🚆 Local · ${city}`;
        feedEl.querySelectorAll(`.card-sbb-live[data-sbb-city="${CSS.escape ? CSS.escape(city) : city}"]`).forEach((el) => {
          el.textContent = label;
        });
      });
    }
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
    const words = String(text || "").split(/\s+/);
    let line = "";
    let linesDrawn = 0;
    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        linesDrawn++;
        if (linesDrawn >= maxLines) {
          ctx.fillText(`${line.slice(0, -1)}…`, x, y);
          return y + lineHeight;
        }
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  function triggerCanvasPngDownload(canvas, filename) {
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function downloadEventPosterPng(item) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    const catStyle = CATEGORY_STYLE[item.category] || CATEGORY_STYLE.artistic;
    const accent = `rgb(${catStyle.rgb.join(",")})`;
    const origin = getActiveOrigin();
    const sbbCached = state.sbbConnCache.get(`${origin.sbb}->${cleanStationQuery(item)}`);

    // Swiss Editorial Ivory Background
    ctx.fillStyle = "#f7f6f2";
    ctx.fillRect(0, 0, 1080, 1350);

    // Top Swiss Red Ribbon
    ctx.fillStyle = "#d91f18";
    ctx.fillRect(0, 0, 1080, 22);

    // Swiss Cross Emblem + Masthead
    ctx.fillStyle = "#d91f18";
    ctx.fillRect(72, 76, 56, 56);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(94, 88, 12, 32);
    ctx.fillRect(84, 98, 32, 12);

    ctx.fillStyle = "#0f172a";
    ctx.font = "800 34px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("HELVETIA PULSE", 148, 106);
    ctx.fillStyle = "#64748b";
    ctx.font = "600 20px 'JetBrains Mono', monospace";
    ctx.fillText("26 SWISS CANTONS · LIVE CULTURAL ATLAS", 148, 134);

    // Category & Canton Pill
    ctx.fillStyle = accent;
    ctx.fillRect(72, 186, 12, 42);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 24px 'JetBrains Mono', monospace";
    ctx.fillText(`${categoryBadgeLabel(item.category).toUpperCase()}  ·  ${item.canton} / ${item.city.toUpperCase()}`, 102, 216);

    // Main Title
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 58px 'Plus Jakarta Sans', sans-serif";
    let nextY = drawWrappedText(ctx, item.title, 72, 308, 936, 70, 4);

    // Summary
    ctx.fillStyle = "#334155";
    ctx.font = "500 30px 'Plus Jakarta Sans', sans-serif";
    nextY = drawWrappedText(ctx, item.summary, 72, nextY + 28, 936, 44, 5);

    // Info Card Box
    const boxY = Math.max(nextY + 46, 760);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 3;
    ctx.fillRect(72, boxY, 936, 340);
    ctx.strokeRect(72, boxY, 936, 340);

    ctx.fillStyle = "#d91f18";
    ctx.font = "700 22px 'JetBrains Mono', monospace";
    ctx.fillText("VENUE & SCHEDULE", 112, boxY + 56);

    ctx.fillStyle = "#0f172a";
    ctx.font = "700 30px 'Plus Jakarta Sans', sans-serif";
    drawWrappedText(ctx, `📍 ${item.venue}`, 112, boxY + 106, 856, 40, 2);
    ctx.fillStyle = "#334155";
    ctx.font = "600 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`🕒 ${item.date_label}`, 112, boxY + 196);
    ctx.fillText(`🎟 ${item.price}`, 112, boxY + 244);
    if (sbbCached) {
      ctx.fillStyle = "#d91f18";
      ctx.font = "700 24px 'JetBrains Mono', monospace";
      ctx.fillText(`🚆 SBB from ${origin.sbb}: ${sbbCached.summary}`, 112, boxY + 296);
    }

    // Footer Strip
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 1210, 1080, 140);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("pinar-eldemir.github.io/helvetia-pulse", 72, 1272);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 22px 'JetBrains Mono', monospace";
    ctx.fillText("Curated by Pinar Eldemir · Swisstopo + Live SBB + 26 Cantons", 72, 1312);

    const slug = String(item.id || "event").replace(/[^a-z0-9-]+/gi, "-").slice(0, 40);
    triggerCanvasPngDownload(canvas, `helvetia-pulse-${slug}.png`);
  }

  function downloadDigestPosterPng() {
    const digest = getOrBuildWeeklyDigest();
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = "#d91f18";
    ctx.fillRect(0, 0, 1080, 20);

    // Header
    ctx.fillStyle = "#d91f18";
    ctx.fillRect(68, 66, 48, 48);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(86, 76, 12, 28);
    ctx.fillRect(78, 84, 28, 12);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("HELVETIA PULSE · WEEKLY TOP 10", 136, 98);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 20px 'JetBrains Mono', monospace";
    ctx.fillText((digest.window_label || "THIS WEEK IN SWITZERLAND").toUpperCase(), 136, 126);

    let y = 186;
    const picks = (digest.highlights || []).slice(0, 10);
    picks.forEach((h, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)";
      ctx.fillRect(68, y, 944, 92);

      ctx.fillStyle = "#d91f18";
      ctx.font = "800 24px 'JetBrains Mono', monospace";
      ctx.fillText(String(idx + 1).padStart(2, "0"), 92, y + 44);

      ctx.fillStyle = "#ffffff";
      ctx.font = "700 24px 'Plus Jakarta Sans', sans-serif";
      const shortTitle = h.title.length > 56 ? `${h.title.slice(0, 55)}…` : h.title;
      ctx.fillText(shortTitle, 146, y + 40);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 19px 'JetBrains Mono', monospace";
      ctx.fillText(`${h.canton} · ${h.city}  |  ${h.price}`, 146, y + 72);
      y += 102;
    });

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Explore all 26 cantons → pinar-eldemir.github.io/helvetia-pulse", 68, 1272);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 19px 'JetBrains Mono', monospace";
    ctx.fillText("Made by Pinar Eldemir · Art, Cinema, Research, Networking & Museums", 68, 1308);

    triggerCanvasPngDownload(canvas, "helvetia-pulse-weekly-top10.png");
  }

  // ==================== v7.0: SWISS CULTURAL PASSPORT & COMPARE 2 CANTONS ====================
  function initVisitedState() {
    try {
      const raw = localStorage.getItem("helvetia-visited-ids");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          state.visitedIds = [...new Set(parsed.map(String))];
        }
      }
    } catch (_) {
      state.visitedIds = [];
    }
  }

  function persistVisitedState() {
    try {
      localStorage.setItem("helvetia-visited-ids", JSON.stringify(state.visitedIds));
    } catch (_) {}
  }

  function getStampedCantonMap() {
    const map = new Map();
    for (const id of state.visitedIds) {
      const it = state.itemById.get(id);
      if (!it) continue;
      map.set(it.canton, (map.get(it.canton) || 0) + 1);
    }
    return map;
  }

  function updatePassportBadge() {
    const stampedMap = getStampedCantonMap();
    const badge = document.getElementById("passport-count-badge");
    if (badge) badge.textContent = `${stampedMap.size}/26`;
  }

  function toggleVisitedItem(id) {
    if (!state.itemById.has(id)) return;
    const idx = state.visitedIds.indexOf(id);
    if (idx >= 0) {
      state.visitedIds.splice(idx, 1);
    } else {
      state.visitedIds.push(id);
    }
    persistVisitedState();
    updatePassportBadge();
    refreshAll();
  }

  function renderPassportModal() {
    const stampedMap = getStampedCantonMap();
    const cantonsCount = stampedMap.size;
    const venuesCount = state.visitedIds.filter((id) => state.itemById.has(id)).length;
    const pct = Math.round((cantonsCount / 26) * 100);

    document.getElementById("passport-progress-text").textContent =
      `${cantonsCount} / 26 Cantons Explored · ${venuesCount} Venue${venuesCount === 1 ? "" : "s"} Stamped (${pct}%)`;
    document.getElementById("passport-progress-fill").style.width = `${pct}%`;

    const grid = document.getElementById("passport-stamps-grid");
    const ordered = [...state.cantons].sort((a, b) => a.code.localeCompare(b.code));
    grid.innerHTML = ordered
      .map((c) => {
        const cnt = stampedMap.get(c.code) || 0;
        const isStamped = cnt > 0;
        return `
        <button class="passport-stamp ${isStamped ? "stamped" : ""}" data-canton="${escapeHtml(c.code)}" type="button" title="Click to explore ${escapeHtml(cantonLabel(c.code))}">
          <span class="stamp-code">${isStamped ? "✦ " : ""}${escapeHtml(c.code)}</span>
          <span class="stamp-name">${escapeHtml(cantonLabel(c.code))}</span>
          <span class="stamp-count">${isStamped ? `${cnt} stamped` : "Unvisited"}</span>
        </button>
      `;
      })
      .join("");

    grid.querySelectorAll(".passport-stamp").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("passport-modal").classList.add("hidden");
        selectCanton(btn.dataset.canton);
      });
    });
  }

  function downloadPassportPng() {
    const stampedMap = getStampedCantonMap();
    const cantonsCount = stampedMap.size;
    const venuesCount = state.visitedIds.filter((id) => state.itemById.has(id)).length;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");

    // Deep Swiss Passport Crimson + Slate Editorial Background
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = "#d91f18";
    ctx.fillRect(0, 0, 1080, 24);

    // Swiss Cross Emblem
    ctx.fillStyle = "#d91f18";
    ctx.fillRect(72, 74, 60, 60);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(96, 86, 12, 36);
    ctx.fillRect(84, 98, 36, 12);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 38px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("SWISS CULTURAL PASSPORT", 154, 108);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 22px 'JetBrains Mono', monospace";
    ctx.fillText(`${cantonsCount} / 26 CANTONS EXPLORED · ${venuesCount} VENUES STAMPED`, 154, 140);

    // 26 Canton Stamps Grid (6 columns x 5 rows)
    const ordered = [...state.cantons].sort((a, b) => a.code.localeCompare(b.code));
    const cols = 6;
    const cellW = 148;
    const cellH = 166;
    const gap = 14;
    const startX = 60;
    const startY = 200;

    ordered.forEach((c, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (cellW + gap);
      const y = startY + row * (cellH + gap);
      const cnt = stampedMap.get(c.code) || 0;
      const isStamped = cnt > 0;

      ctx.fillStyle = isStamped ? "rgba(217, 31, 24, 0.24)" : "rgba(255, 255, 255, 0.04)";
      ctx.strokeStyle = isStamped ? "#ef4444" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = isStamped ? 3 : 1.5;
      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeRect(x, y, cellW, cellH);

      ctx.fillStyle = isStamped ? "#fca5a5" : "#64748b";
      ctx.font = "800 34px 'JetBrains Mono', monospace";
      ctx.fillText(c.code, x + 22, y + 66);

      ctx.fillStyle = isStamped ? "#ffffff" : "#94a3b8";
      ctx.font = "700 16px 'Plus Jakarta Sans', sans-serif";
      const lbl = cantonLabel(c.code);
      ctx.fillText(lbl.length > 13 ? `${lbl.slice(0, 12)}…` : lbl, x + 16, y + 106);

      ctx.fillStyle = isStamped ? "#34d399" : "#475569";
      ctx.font = "700 15px 'JetBrains Mono', monospace";
      ctx.fillText(isStamped ? `✓ ${cnt} stamp${cnt > 1 ? "s" : ""}` : "—", x + 16, y + 140);
    });

    // Footer
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Helvetia Pulse · pinar-eldemir.github.io/helvetia-pulse", 60, 1265);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 20px 'JetBrains Mono', monospace";
    ctx.fillText("26 Cantons · Art, Cinema, Research, Networking & Museums", 60, 1304);

    triggerCanvasPngDownload(canvas, "helvetia-pulse-swiss-passport.png");
  }

  function populateCompareSelects() {
    const selA = document.getElementById("compare-canton-a");
    const selB = document.getElementById("compare-canton-b");
    if (!selA || !selB || !state.cantons.length) return;
    const ordered = [...state.cantons].sort((a, b) => a.code.localeCompare(b.code));
    const makeOpts = (selected) =>
      ordered
        .map(
          (c) =>
            `<option value="${escapeHtml(c.code)}" ${c.code === selected ? "selected" : ""}>${escapeHtml(c.code)} — ${escapeHtml(cantonLabel(c.code))} (${escapeHtml(c.capital)})</option>`
        )
        .join("");
    selA.innerHTML = makeOpts(state.compareCantonA);
    selB.innerHTML = makeOpts(state.compareCantonB);
  }

  function buildCantonCompareStats(code) {
    const c = state.cantonByCode.get(code);
    const list = state.items.filter((it) => it.canton === code);
    const total = list.length;
    const freeCount = list.filter((it) => matchesPerk(it, "free")).length;
    const passCount = list.filter((it) => matchesPerk(it, "museum-pass")).length;
    const freePct = total ? Math.round((freeCount / total) * 100) : 0;
    const pillars = [
      { key: "artistic", label: t().legArt, color: "#e11d48", count: list.filter((i) => i.category === "artistic").length },
      { key: "film", label: t().legFilm, color: "#7c3aed", count: list.filter((i) => i.category === "film").length },
      { key: "academic", label: t().legAca, color: "#2563eb", count: list.filter((i) => i.category === "academic").length },
      { key: "networking", label: t().legNet, color: "#059669", count: list.filter((i) => i.category === "networking").length },
      { key: "museum", label: t().legMus, color: "#d97706", count: list.filter((i) => i.category === "museum").length },
    ];
    return { canton: c, total, freePct, passCount, pillars };
  }

  function renderCompareModal() {
    const a = buildCantonCompareStats(state.compareCantonA);
    const b = buildCantonCompareStats(state.compareCantonB);
    if (!a.canton || !b.canton) return;

    const maxPillar = Math.max(1, ...a.pillars.map((p) => p.count), ...b.pillars.map((p) => p.count));
    const railBadge = document.getElementById("compare-rail-badge");
    const capA = a.canton.capital;
    const capB = b.canton.capital;
    railBadge.textContent = `🚆 ${capA} ↔ ${capB}…`;

    fetchLiveSbbConnection(capA, capB, 0).then((conn) => {
      if (conn && conn.dur) {
        railBadge.textContent = `🚆 ${capA} ↔ ${capB}: ${conn.dur} (${conn.line || "SBB"})`;
      } else {
        const km = Math.round(haversineKm(a.canton.lat, a.canton.lng, b.canton.lat, b.canton.lng) * 1.24);
        railBadge.textContent = `🚆 ${capA} ↔ ${capB}: ~${km} km`;
      }
    });

    const renderCol = (stats, slot) => `
      <div class="compare-col-card">
        <div class="compare-col-head">
          <h4>${escapeHtml(cantonLabel(stats.canton.code))} (${escapeHtml(stats.canton.code)})</h4>
          <span class="compare-weather-tag" data-cmp-weather="${slot}">☀️ --°C</span>
        </div>
        <div class="compare-kpi-row">
          <div class="compare-kpi-mini"><strong>${stats.total}</strong><span>Listings</span></div>
          <div class="compare-kpi-mini"><strong>${stats.freePct}%</strong><span>Free Entry</span></div>
          <div class="compare-kpi-mini"><strong>${stats.passCount}</strong><span>Museum Pass</span></div>
        </div>
        <div class="ins-bars">
          ${stats.pillars
            .map(
              (p) => `
            <div class="ins-bar-row">
              <span class="ins-bar-label">${escapeHtml(p.label)}</span>
              <div class="ins-bar-track"><div class="ins-bar-fill" style="width:${Math.round((p.count / maxPillar) * 100)}%;background:${p.color}"></div></div>
              <span class="ins-bar-val">${p.count}</span>
            </div>`
            )
            .join("")}
        </div>
        <button class="trip-secondary-btn cmp-zoom-btn" data-canton="${escapeHtml(stats.canton.code)}" type="button">📍 Explore ${escapeHtml(cantonLabel(stats.canton.code))} on Map</button>
      </div>
    `;

    const grid = document.getElementById("compare-cards-grid");
    grid.innerHTML = renderCol(a, "a") + renderCol(b, "b");

    grid.querySelectorAll(".cmp-zoom-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("compare-modal").classList.add("hidden");
        selectCanton(btn.dataset.canton);
      });
    });

    // Fetch live Open-Meteo temperature for both capitals
    for (const [slot, cObj] of [["a", a.canton], ["b", b.canton]]) {
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${cObj.lat}&longitude=${cObj.lng}&current=temperature_2m,weather_code&timezone=Europe%2FZurich`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const temp = d?.current?.temperature_2m;
          if (temp === undefined) return;
          const el = grid.querySelector(`[data-cmp-weather="${slot}"]`);
          if (el) el.textContent = `${cObj.capital} · ${Math.round(temp)}°C`;
        })
        .catch(() => {});
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    const clean = String(str ?? "").trim();
    return /^https?:\/\//i.test(clean) ? escapeHtml(clean) : "#";
  }
})();
