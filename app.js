/* Helvetia Pulse — Real Geographic Swiss Map (Leaflet + Official Swisstopo + 26 Cantons + Daily Ribbon) */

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

  const CATEGORY_META = {
    artistic: { label: "Artistic Event", icon: "🎨", pinClass: "pin-artistic", color: "#e11d48" },
    academic: { label: "Academic Event", icon: "🎓", pinClass: "pin-academic", color: "#2563eb" },
    networking: { label: "Networking", icon: "🤝", pinClass: "pin-networking", color: "#059669" },
    museum: { label: "Museum · Entrance & Events", icon: "🏛️", pinClass: "pin-museum", color: "#d97706" },
  };

  const state = {
    meta: {},
    cantons: [],
    cantonByCode: new Map(),
    items: [],
    selectedCanton: null,
    selectedCategory: "all",
    selectedDate: null, // YYYY-MM-DD string or null for all upcoming
    freeOnly: false,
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

  async function init() {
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

      renderAgentHeader();
      renderDailyRibbon();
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
    document.getElementById("theme-icon").textContent = isDark ? "☀" : "☾";
    document.getElementById("theme-label").textContent = isDark ? "Light" : "Dark";
  }

  function bindUI() {
    document.getElementById("category-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-tab");
      if (!btn) return;
      state.selectedCategory = btn.dataset.category;
      document.querySelectorAll(".cat-tab").forEach((b) => b.classList.toggle("active", b === btn));
      refreshAll();
    });

    document.getElementById("free-only-btn").addEventListener("click", (e) => {
      state.freeOnly = !state.freeOnly;
      e.currentTarget.classList.toggle("active", state.freeOnly);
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
      state.freeOnly = false;
      state.searchQuery = "";
      searchInput.value = "";
      dateInput.value = "";
      document.getElementById("free-only-btn").classList.remove("active");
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
    const raw = state.meta.last_updated;
    let label = "Daily Sync Active";
    if (raw) {
      const dt = new Date(raw);
      if (!Number.isNaN(dt.getTime())) {
        label = `Updated ${dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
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

    // Respect museum weekly closing days (JS getDay(): 0=Sun, 1=Mon..6=Sat)
    if (item.category === "museum" && Array.isArray(item.closed_weekdays) && item.closed_weekdays.length) {
      const [yy, mm, dd] = isoDate.split("-").map(Number);
      const dow = new Date(yy, mm - 1, dd).getDay();
      if (item.closed_weekdays.includes(dow)) return false;
    }
    return true;
  }

  function renderDailyRibbon() {
    const strip = document.getElementById("daily-strip");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const pills = [];
    const totalAll = state.items.length;
    pills.push(`
      <button class="day-pill all-days-pill ${!state.selectedDate ? "active" : ""}" data-date="" type="button">
        <span class="day-dow">OVERVIEW</span>
        <span class="day-num">All Dates</span>
        <span class="day-count">${totalAll} active</span>
      </button>
    `);

    for (let i = 0; i < 14; i++) {
      const dt = new Date(today.getTime() + i * 86400000);
      const iso = toIsoDate(dt);
      const dowLabel =
        i === 0 ? "TODAY" : i === 1 ? "TOMORROW" : dt.toLocaleDateString("en-GB", { weekday: "short" });
      const dateLabel = dt.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
      const activeCount = state.items.filter((it) => isActiveOnDate(it, iso)).length;

      pills.push(`
        <button class="day-pill ${state.selectedDate === iso ? "active" : ""}" data-date="${iso}" type="button">
          <span class="day-dow">${escapeHtml(dowLabel)}</span>
          <span class="day-num">${escapeHtml(dateLabel)}</span>
          <span class="day-count">${activeCount} on</span>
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
      const nice = new Date(yy, mm - 1, dd).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      caption.textContent = `Showing events & open museums on ${nice}`;
    } else {
      caption.textContent = "Showing all upcoming & ongoing listings — pick any day to see what's on";
    }
  }

  function renderCantonQuickStrip() {
    const strip = document.getElementById("canton-strip");
    const sorted = [...state.cantons].sort((a, b) => a.code.localeCompare(b.code));
    strip.innerHTML = sorted
      .map(
        (c) =>
          `<button class="canton-chip" data-canton="${c.code}" type="button" title="${escapeHtml(c.name)}">${c.code}</button>`
      )
      .join("");

    strip.addEventListener("click", (e) => {
      const chip = e.target.closest(".canton-chip");
      if (!chip) return;
      selectCanton(state.selectedCanton === chip.dataset.canton ? null : chip.dataset.canton);
    });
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
    const c = state.cantonByCode.get(code);
    if (!c) return;
    const count = state.items.filter((it) => it.canton === code && matchesFilters(it, false, true)).length;
    document.getElementById("hud-eyebrow").textContent = `CANTON ${c.code} · CAPITAL: ${c.capital.toUpperCase()}`;
    document.getElementById("hud-title").textContent = c.name;
    document.getElementById("hud-sub").textContent = `${count} matching listing${count === 1 ? "" : "s"} · Click to focus`;
  }

  function updateHudDefault() {
    if (state.selectedCanton) {
      const c = state.cantonByCode.get(state.selectedCanton);
      const count = state.items.filter((it) => matchesFilters(it, false, false)).length;
      document.getElementById("hud-eyebrow").textContent =
        `CANTON ${c.code} · ${c.languages.join(" / ").toUpperCase()}`;
      document.getElementById("hud-title").textContent = `Canton of ${c.name}`;
      document.getElementById("hud-sub").textContent = `${count} curated listing${count === 1 ? "" : "s"} · Capital: ${c.capital}`;
    } else {
      document.getElementById("hud-eyebrow").textContent = "SWITZERLAND · 26 CANTONS";
      document.getElementById("hud-title").textContent = "Interactive Canton & Venue Map";
      document.getElementById("hud-sub").textContent = "Hover or click any canton boundary or venue pin";
    }
  }

  function matchesFilters(item, ignoreCategory = false, ignoreCanton = false) {
    if (!ignoreCanton && state.selectedCanton && item.canton !== state.selectedCanton) return false;
    if (!ignoreCategory && state.selectedCategory !== "all" && item.category !== state.selectedCategory) return false;
    if (state.freeOnly && !item.is_free) return false;
    if (state.selectedDate && !isActiveOnDate(item, state.selectedDate)) return false;

    if (state.searchQuery) {
      const c = state.cantonByCode.get(item.canton);
      const blob = [
        item.title,
        item.venue,
        item.city,
        item.canton,
        c ? c.name : "",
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

  function refreshAll() {
    // Category tab counts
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

    // Active filtered items
    const filtered = state.items.filter((it) => matchesFilters(it, false, false));

    document.getElementById("stat-total").textContent = filtered.length;
    document.getElementById("stat-artistic").textContent = filtered.filter((i) => i.category === "artistic").length;
    document.getElementById("stat-academic").textContent = filtered.filter((i) => i.category === "academic").length;
    document.getElementById("stat-networking").textContent = filtered.filter((i) => i.category === "networking").length;
    document.getElementById("stat-museum").textContent = filtered.filter((i) => i.category === "museum").length;

    // Sync chips & reset visibility
    document.querySelectorAll(".canton-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.canton === state.selectedCanton);
    });
    document.getElementById("clear-canton-btn").classList.toggle("hidden", !state.selectedCanton);

    const anyFilter =
      state.selectedCanton ||
      state.selectedCategory !== "all" ||
      state.selectedDate ||
      state.freeOnly ||
      state.searchQuery;
    document.getElementById("reset-filters-btn").classList.toggle("hidden", !anyFilter);

    if (state.selectedCanton) {
      const c = state.cantonByCode.get(state.selectedCanton);
      document.getElementById("feed-title").textContent = `${c.name} (${c.code})`;
      document.getElementById("feed-subtitle").textContent = state.selectedDate
        ? `Listings active on ${state.selectedDate} in ${c.name}`
        : `Curated events & museums in Canton ${c.name}`;
    } else {
      document.getElementById("feed-title").textContent = "All Switzerland (26 Cantons)";
      document.getElementById("feed-subtitle").textContent = state.selectedDate
        ? `What's happening across Switzerland on ${state.selectedDate}`
        : "Click any venue's 'Map' button or canton boundary to zoom in";
    }

    updateHudDefault();
    styleCantonPolygons();
    renderMapMarkers(filtered);
    renderFeedCards(filtered);
  }

  function renderMapMarkers(items) {
    if (!state.markersLayer) return;
    state.markersLayer.clearLayers();
    state.markerById.clear();

    // Prevent identical coordinates from stacking invisibly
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

      const meta = CATEGORY_META[item.category] || CATEGORY_META.artistic;
      const icon = L.divIcon({
        className: "pulse-marker-wrap",
        html: `<div class="pulse-pin ${meta.pinClass}"><span>${meta.icon}</span></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -26],
      });

      const admissionLine =
        item.category === "museum" && item.museum_details
          ? `<p><strong>🎟 Entrance:</strong> ${escapeHtml(item.museum_details.general_entrance)}</p>`
          : `<p><strong>🎟 Entry:</strong> ${escapeHtml(item.price)}</p>`;

      const popupHtml = `
        <div class="map-popup">
          <span class="cat-badge ${escapeHtml(item.category)}">${escapeHtml(meta.label)}</span>
          <h4>${escapeHtml(item.title)}</h4>
          <p>📍 ${escapeHtml(item.venue)} (${escapeHtml(item.canton)})</p>
          <p>🕒 ${escapeHtml(item.date_label)}</p>
          ${admissionLine}
          <a class="popup-cta" href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">Official Page ↗</a>
        </div>
      `;

      const marker = L.marker([lat, lng], { icon }).bindPopup(popupHtml, { maxWidth: 300 });
      marker.addTo(state.markersLayer);
      state.markerById.set(item.id, marker);
    }
  }

  function renderFeedCards(items) {
    const feed = document.getElementById("events-list");
    if (!items.length) {
      feed.innerHTML = `
        <div class="empty-box">
          <h3>No events or open museums match this filter</h3>
          <p>Try picking another date on the Daily Schedule bar or clicking <strong>Reset all</strong>.</p>
        </div>`;
      return;
    }

    const sorted = [...items].sort((a, b) => {
      // Dated events first when browsing daily, followed by museums
      if (a.category !== "museum" && b.category === "museum") return -1;
      if (a.category === "museum" && b.category !== "museum") return 1;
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
    const meta = CATEGORY_META[item.category] || { label: item.category };
    const museumHtml =
      item.category === "museum" && item.museum_details
        ? `
      <div class="museum-panel">
        <div class="museum-admission">
          <strong>🎟 General Entrance &amp; Admission</strong>
          <p>${escapeHtml(item.museum_details.general_entrance)}</p>
          <p class="museum-hours">🕒 ${escapeHtml(item.museum_details.opening_hours)}</p>
        </div>
        ${
          item.museum_details.special_events?.length
            ? `<div class="museum-exhibitions">
                <strong>✨ Active Exhibitions &amp; Museum Events</strong>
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
            <span class="cat-badge ${escapeHtml(item.category)}">${escapeHtml(meta.label)}</span>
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
            ${(item.tags || []).map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}
          </div>
          <div class="card-btns">
            <button class="map-fly-btn" data-id="${escapeHtml(item.id)}" type="button" title="Zoom to venue on map">📍 Map</button>
            <button class="cal-btn" data-id="${escapeHtml(item.id)}" type="button" title="Add to calendar (.ics)">+ Cal</button>
            <a class="ext-btn" href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">Official ↗</a>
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
