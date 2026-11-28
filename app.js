/* Helvetia Pulse v2.0 — Real Swisstopo Map + SBB/CFF/FFS Routing + Swiss Perks + 4-Language UI (EN · DE · FR · IT) */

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
      catAca: "Academic Events",
      catNet: "Networking",
      catMus: "Museums & Entrances",
      badgeArt: "Artistic Event",
      badgeAca: "Academic Event",
      badgeNet: "Networking",
      badgeMus: "Museum · Entrance & Events",
      legArt: "Artistic",
      legAca: "Academic",
      legNet: "Networking",
      legMus: "Museums",
      perkFree: "✦ Free Entry",
      perkPass: "🎫 Museum Pass",
      perkStudent: "🎓 Student / U26",
      perkEvening: "🌙 Free Evening",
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
      allChSub: "Click any venue's 'Map' or 'SBB' button, or click a canton to zoom in",
      allChDateSub: (d) => `What's happening across Switzerland on ${d}`,
      cantonSub: (name) => `Curated events & museums in ${name}`,
      cantonDateSub: (d, name) => `Listings active on ${d} in ${name}`,
      results: "results",
      museumAdmHeader: "🎟 General Entrance & Admission",
      museumExHeader: "✨ Active Exhibitions & Museum Events",
      popupEntry: "Entry",
      btnMap: "📍 Map",
      btnCal: "+ Cal",
      btnOfficial: "Official ↗",
      emptyTitle: "No events or open museums match this filter",
      emptyBody: "Try toggling off a perk filter, picking another date, or clicking Reset.",
      footerMeta: "Helvetia Pulse · 26 Swiss Cantons · Official swisstopo Map, SBB/CFF/FFS Links & Daily Web Agent",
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
      catAca: "Wissenschaft",
      catNet: "Networking",
      catMus: "Museen & Eintritte",
      badgeArt: "Kunst & Kultur",
      badgeAca: "Wissenschaft",
      badgeNet: "Networking",
      badgeMus: "Museum · Eintritt & Schau",
      legArt: "Kunst",
      legAca: "Akademisch",
      legNet: "Networking",
      legMus: "Museen",
      perkFree: "✦ Gratis",
      perkPass: "🎫 Museumspass",
      perkStudent: "🎓 Studierende / U26",
      perkEvening: "🌙 Gratis-Abend",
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
      allChSub: "Klicke auf 'Karte', 'SBB' oder einen Kanton auf der Karte",
      allChDateSub: (d) => `Aktivitäten in der ganzen Schweiz am ${d}`,
      cantonSub: (name) => `Kuratierte Events & Museen im Kanton ${name}`,
      cantonDateSub: (d, name) => `Aktiv am ${d} in ${name}`,
      results: "Treffer",
      museumAdmHeader: "🎟 Regulärer Eintritt & Preise",
      museumExHeader: "✨ Aktuelle Ausstellungen & Programm",
      popupEntry: "Eintritt",
      btnMap: "📍 Karte",
      btnCal: "+ Kal",
      btnOfficial: "Webseite ↗",
      emptyTitle: "Keine passenden Events oder geöffneten Museen gefunden",
      emptyBody: "Versuche einen Filter zu deaktivieren oder klicke auf Zurücksetzen.",
      footerMeta: "Helvetia Pulse · 26 Schweizer Kantone · Offizielle swisstopo-Karten, SBB-Fahrplan & Täglicher Agent",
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
      catAca: "Académique",
      catNet: "Réseautage",
      catMus: "Musées & Entrées",
      badgeArt: "Événement artistique",
      badgeAca: "Événement académique",
      badgeNet: "Réseautage",
      badgeMus: "Musée · Entrée & Expos",
      legArt: "Arts",
      legAca: "Académique",
      legNet: "Réseautage",
      legMus: "Musées",
      perkFree: "✦ Entrée libre",
      perkPass: "🎫 Passeport Musées",
      perkStudent: "🎓 Étudiants / -26",
      perkEvening: "🌙 Nocturne gratuite",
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
      allChSub: "Cliquez sur 'Carte', 'CFF' ou sur un canton pour zoomer",
      allChDateSub: (d) => `Au programme en Suisse le ${d}`,
      cantonSub: (name) => `Événements & musées dans le canton de ${name}`,
      cantonDateSub: (d, name) => `Au programme le ${d} (${name})`,
      results: "résultats",
      museumAdmHeader: "🎟 Tarifs d'entrée & Horaires",
      museumExHeader: "✨ Expositions & Événements en cours",
      popupEntry: "Tarif",
      btnMap: "📍 Carte",
      btnCal: "+ Cal",
      btnOfficial: "Site officiel ↗",
      emptyTitle: "Aucun événement ou musée ouvert pour ce filtre",
      emptyBody: "Essayez une autre date ou cliquez sur Réinitialiser.",
      footerMeta: "Helvetia Pulse · 26 cantons suisses · Cartes swisstopo, horaires CFF & Agent quotidien",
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
      catAca: "Università & Ricerca",
      catNet: "Networking",
      catMus: "Musei & Ingressi",
      badgeArt: "Evento artistico",
      badgeAca: "Evento accademico",
      badgeNet: "Networking",
      badgeMus: "Museo · Ingresso & Mostre",
      legArt: "Arte",
      legAca: "Accademia",
      legNet: "Networking",
      legMus: "Musei",
      perkFree: "✦ Ingresso libero",
      perkPass: "🎫 Pass Musei",
      perkStudent: "🎓 Studenti / U26",
      perkEvening: "🌙 Sera gratuita",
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
      allChSub: "Clicca su 'Mappa', 'FFS' o su un cantone per ingrandire",
      allChDateSub: (d) => `In programma in Svizzera il ${d}`,
      cantonSub: (name) => `Eventi e musei nel Cantone ${name}`,
      cantonDateSub: (d, name) => `Attivi il ${d} (${name})`,
      results: "risultati",
      museumAdmHeader: "🎟 Ingresso generale & Orari",
      museumExHeader: "✨ Mostre ed eventi in corso",
      popupEntry: "Ingresso",
      btnMap: "📍 Mappa",
      btnCal: "+ Cal",
      btnOfficial: "Sito ufficiale ↗",
      emptyTitle: "Nessun evento o museo aperto corrisponde ai filtri",
      emptyBody: "Prova a cambiare data o clicca su Reimposta.",
      footerMeta: "Helvetia Pulse · 26 cantoni svizzeri · Mappe swisstopo, orari FFS e Agente quotidiano",
    },
  };

  const CATEGORY_STYLE = {
    artistic: { icon: "🎨", pinClass: "pin-artistic" },
    academic: { icon: "🎓", pinClass: "pin-academic" },
    networking: { icon: "🤝", pinClass: "pin-networking" },
    museum: { icon: "🏛️", pinClass: "pin-museum" },
  };

  const state = {
    lang: "en",
    meta: {},
    cantons: [],
    cantonByCode: new Map(),
    items: [],
    selectedCanton: null,
    selectedCategory: "all",
    selectedDate: null,
    activePerks: new Set(), // "free", "museum-pass", "student", "free-evening"
    searchQuery: "",

    map: null,
    activeTileKey: "swisstopo-light",
    activeTileLayer: null,
    cantonGeoLayer: null,
    cantonLayerByCode: new Map(),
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

  function buildSbbUrl(item) {
    // Official SBB/CFF/FFS timetable compatibility deep-link pre-filling destination
    const sbbLang = state.lang; // "en", "de", "fr", "it" all supported natively on sbb.ch!
    const rawDest = item.city && item.city !== item.canton ? `${item.city}, ${item.venue}` : item.venue || item.city;
    // Keep clean street/station or city destination without parenthetical notes
    const cleaned = String(rawDest || "Bern").replace(/\([^)]*\)/g, "").trim();
    return `https://www.sbb.ch/${sbbLang}/buying/pages/fahrplan/fahrplan.xhtml?nach=${encodeURIComponent(cleaned)}`;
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
    return true;
  }

  async function init() {
    initLang();
    initTheme();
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
      state.cantons = payload.cantons || [];
      state.items = payload.items || [];
      for (const c of state.cantons) {
        state.cantonByCode.set(c.code, c);
      }

      applyStaticTranslations();
      renderCantonQuickStrip();
      initLeafletMap(geojson);
      refreshAll();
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
    document.getElementById("i18n-cat-academic").textContent = tr.catAca;
    document.getElementById("i18n-cat-networking").textContent = tr.catNet;
    document.getElementById("i18n-cat-museum").textContent = tr.catMus;

    document.getElementById("i18n-perk-free").textContent = tr.perkFree;
    document.getElementById("i18n-perk-pass").textContent = tr.perkPass;
    document.getElementById("i18n-perk-student").textContent = tr.perkStudent;
    document.getElementById("i18n-perk-evening").textContent = tr.perkEvening;

    document.getElementById("search-input").placeholder = tr.searchPlaceholder;
    document.getElementById("reset-filters-btn").textContent = tr.reset;
    document.getElementById("clear-canton-btn").textContent = tr.backAllCh;

    document.getElementById("i18n-leg-art").textContent = tr.legArt;
    document.getElementById("i18n-leg-aca").textContent = tr.legAca;
    document.getElementById("i18n-leg-net").textContent = tr.legNet;
    document.getElementById("i18n-leg-mus").textContent = tr.legMus;
    document.getElementById("i18n-results-label").textContent = tr.results;

    document.getElementById("i18n-footer-made").textContent = tr.madeBy;
    document.getElementById("i18n-footer-meta").textContent = tr.footerMeta;

    syncThemeButton();
    renderAgentHeader();
    renderDailyRibbon();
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
      state.selectedDate = dateInput.value || null;
      renderDailyRibbon();
      refreshAll();
    });

    document.getElementById("reset-filters-btn").addEventListener("click", () => {
      state.selectedCanton = null;
      state.selectedCategory = "all";
      state.selectedDate = null;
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

    const modal = document.getElementById("agent-modal");
    document.getElementById("open-agent-modal").addEventListener("click", () => modal.classList.remove("hidden"));
    document.getElementById("close-agent-modal").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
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

    if (item.category === "museum" && Array.isArray(item.closed_weekdays) && item.closed_weekdays.length) {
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
      <button class="day-pill all-days-pill ${!state.selectedDate ? "active" : ""}" data-date="" type="button">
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
        state.selectedDate = val;
        document.getElementById("custom-date-input").value = val || "";
        renderDailyRibbon();
        refreshAll();
      });
    });

    const caption = document.getElementById("active-date-caption");
    if (state.selectedDate) {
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
      zoomControl: false,
      maxBounds: [
        [45.1, 4.8],
        [48.5, 11.6],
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

    state.markersLayer = L.layerGroup().addTo(map);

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
  }

  function updateHudDefault() {
    const tr = t();
    if (state.selectedCanton) {
      const c = state.cantonByCode.get(state.selectedCanton);
      const count = state.items.filter((it) => matchesFilters(it, false, false)).length;
      document.getElementById("hud-eyebrow").textContent = `${tr.hudCantonPrefix} ${c.code} · ${c.languages.join(" / ").toUpperCase()}`;
      document.getElementById("hud-title").textContent = cantonLabel(c.code);
      document.getElementById("hud-sub").textContent = tr.hudSelectedSub(count, c.capital);
    } else {
      document.getElementById("hud-eyebrow").textContent = tr.hudCountry;
      document.getElementById("hud-title").textContent = tr.hudTitle;
      document.getElementById("hud-sub").textContent = tr.hudSub;
    }
  }

  function matchesFilters(item, ignoreCategory = false, ignoreCanton = false) {
    if (!ignoreCanton && state.selectedCanton && item.canton !== state.selectedCanton) return false;
    if (!ignoreCategory && state.selectedCategory !== "all" && item.category !== state.selectedCategory) return false;
    if (state.selectedDate && !isActiveOnDate(item, state.selectedDate)) return false;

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
    if (cat === "academic") return tr.badgeAca;
    if (cat === "networking") return tr.badgeNet;
    if (cat === "museum") return tr.badgeMus;
    return cat;
  }

  function refreshAll() {
    const tr = t();
    const baseItems = state.items.filter((it) => matchesFilters(it, true, false));
    const counts = { all: baseItems.length, artistic: 0, academic: 0, networking: 0, museum: 0 };
    for (const it of baseItems) {
      if (counts[it.category] !== undefined) counts[it.category]++;
    }
    document.getElementById("count-all").textContent = counts.all;
    document.getElementById("count-artistic").textContent = counts.artistic;
    document.getElementById("count-academic").textContent = counts.academic;
    document.getElementById("count-networking").textContent = counts.networking;
    document.getElementById("count-museum").textContent = counts.museum;

    const filtered = state.items.filter((it) => matchesFilters(it, false, false));

    document.getElementById("stat-total").textContent = filtered.length;
    document.getElementById("stat-artistic").textContent = filtered.filter((i) => i.category === "artistic").length;
    document.getElementById("stat-academic").textContent = filtered.filter((i) => i.category === "academic").length;
    document.getElementById("stat-networking").textContent = filtered.filter((i) => i.category === "networking").length;
    document.getElementById("stat-museum").textContent = filtered.filter((i) => i.category === "museum").length;

    document.querySelectorAll(".canton-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.canton === state.selectedCanton);
    });
    document.getElementById("clear-canton-btn").classList.toggle("hidden", !state.selectedCanton);

    const anyFilter =
      state.selectedCanton ||
      state.selectedCategory !== "all" ||
      state.selectedDate ||
      state.activePerks.size > 0 ||
      state.searchQuery;
    document.getElementById("reset-filters-btn").classList.toggle("hidden", !anyFilter);

    if (state.selectedCanton) {
      const cName = cantonLabel(state.selectedCanton);
      document.getElementById("feed-title").textContent = `${cName} (${state.selectedCanton})`;
      document.getElementById("feed-subtitle").textContent = state.selectedDate
        ? tr.cantonDateSub(state.selectedDate, cName)
        : tr.cantonSub(cName);
    } else {
      document.getElementById("feed-title").textContent = tr.allChTitle;
      document.getElementById("feed-subtitle").textContent = state.selectedDate
        ? tr.allChDateSub(state.selectedDate)
        : tr.allChSub;
    }

    updateHudDefault();
    styleCantonPolygons();
    renderMapMarkers(filtered);
    renderFeedCards(filtered);
  }

  function renderMapMarkers(items) {
    if (!state.markersLayer) return;
    const tr = t();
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

      const styleMeta = CATEGORY_STYLE[item.category] || CATEGORY_STYLE.artistic;
      const icon = L.divIcon({
        className: "pulse-marker-wrap",
        html: `<div class="pulse-pin ${styleMeta.pinClass}"><span>${styleMeta.icon}</span></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -26],
      });

      const admissionLine =
        item.category === "museum" && item.museum_details
          ? `<p><strong>🎟 ${escapeHtml(tr.popupEntry)}:</strong> ${escapeHtml(item.museum_details.general_entrance)}</p>`
          : `<p><strong>🎟 ${escapeHtml(tr.popupEntry)}:</strong> ${escapeHtml(item.price)}</p>`;

      const sbbUrl = buildSbbUrl(item);
      const popupHtml = `
        <div class="map-popup">
          <span class="cat-badge ${escapeHtml(item.category)}">${escapeHtml(categoryBadgeLabel(item.category))}</span>
          <h4>${escapeHtml(item.title)}</h4>
          <p>📍 ${escapeHtml(item.venue)} (${escapeHtml(item.canton)})</p>
          <p>🕒 ${escapeHtml(item.date_label)}</p>
          ${admissionLine}
          <div class="popup-btns">
            <a class="popup-sbb" href="${escapeAttr(sbbUrl)}" target="_blank" rel="noopener noreferrer">🚆 ${escapeHtml(tr.railBrand)}</a>
            <a class="popup-cta" href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(tr.btnOfficial)}</a>
          </div>
        </div>
      `;

      const marker = L.marker([lat, lng], { icon }).bindPopup(popupHtml, { maxWidth: 310 });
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

    const sorted = [...items].sort((a, b) => {
      if (a.category !== "museum" && b.category === "museum") return -1;
      if (a.category === "museum" && b.category !== "museum") return 1;
      // Keep flagship hand-curated museums above generic Wikidata entries
      const aWiki = (a.tags || []).includes("wikidata.org") ? 1 : 0;
      const bWiki = (b.tags || []).includes("wikidata.org") ? 1 : 0;
      if (aWiki !== bWiki) return aWiki - bWiki;
      return (a.start_date || "").localeCompare(b.start_date || "");
    });

    feed.innerHTML = sorted.map(renderCardHtml).join("");

    feed.querySelectorAll(".canton-loc-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectCanton(btn.dataset.canton));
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
  }

  function renderCardHtml(item) {
    const tr = t();
    const sbbUrl = buildSbbUrl(item);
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

    return `
      <article class="event-card cat-${escapeHtml(item.category)}">
        <div class="card-top">
          <div class="pill-group">
            <span class="cat-badge ${escapeHtml(item.category)}">${escapeHtml(categoryBadgeLabel(item.category))}</span>
            <button class="canton-loc-btn" data-canton="${escapeHtml(item.canton)}" type="button">
              ${escapeHtml(item.canton)} · ${escapeHtml(item.city)}
            </button>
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
            <a class="sbb-btn" href="${escapeAttr(sbbUrl)}" target="_blank" rel="noopener noreferrer" title="Open SBB/CFF/FFS timetable to ${escapeHtml(item.city)}">🚆 ${escapeHtml(tr.railBrand)}</a>
            <button class="map-fly-btn" data-id="${escapeHtml(item.id)}" type="button">${escapeHtml(tr.btnMap)}</button>
            <button class="cal-btn" data-id="${escapeHtml(item.id)}" type="button">${escapeHtml(tr.btnCal)}</button>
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

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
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
