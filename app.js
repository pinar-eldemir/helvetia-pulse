/* Helvetia Pulse — Interactive Swiss Canton Atlas (D3 v7 + TopoJSON) */

(() => {
  const SWISS_TOPO_URLS = [
    "https://cdn.jsdelivr.net/npm/swiss-maps@4/2021/ch-combined.json",
    "https://unpkg.com/swiss-maps@4/2021/ch-combined.json",
  ];

  const CATEGORY_META = {
    artistic: { label: "Artistic Event", color: "#f43f5e" },
    academic: { label: "Academic Event", color: "#3b82f6" },
    networking: { label: "Networking", color: "#10b981" },
    museum: { label: "Museum · Entrance & Events", color: "#f59e0b" },
  };

  const state = {
    meta: null,
    cantons: [],
    cantonByBfs: new Map(),
    cantonByCode: new Map(),
    items: [],
    selectedCanton: null, // 2-letter code e.g. "ZH" or null for all
    selectedCategory: "all",
    selectedTimeframe: "all",
    searchQuery: "",
    svg: null,
    mapLayer: null,
    zoom: null,
    topoLoaded: false,
  };

  // Approximate layout coordinates fallback if CDN is blocked offline
  const FALLBACK_GRID = {
    BS: [280, 75], BL: [295, 110], SO: [315, 145], AG: [415, 115], SH: [515, 55],
    ZH: [525, 125], TG: [615, 95], SG: [665, 165], AR: [695, 135], AI: [720, 160],
    JU: [215, 135], NE: [185, 210], BE: [335, 245], LU: [450, 210], ZG: [520, 185],
    SZ: [565, 215], GL: [635, 230], OW: [455, 270], NW: [505, 260], UR: [555, 295],
    VD: [155, 310], FR: [245, 275], GE: [75, 395], VS: [315, 390], TI: [565, 415],
    GR: [725, 305],
  };

  document.addEventListener("DOMContentLoaded", init);

  async function init() {
    initTheme();
    bindUIControls();

    try {
      const res = await fetch("data/events.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();

      state.meta = payload.meta || {};
      state.cantons = payload.cantons || [];
      state.items = payload.items || [];

      for (const c of state.cantons) {
        state.cantonByBfs.set(Number(c.bfs_id), c);
        state.cantonByCode.set(c.code, c);
      }

      renderAgentMeta();
      renderCantonStrip();
      await initSwissMap();
      refreshAll();
    } catch (err) {
      console.error("Failed to initialize Helvetia Pulse:", err);
      document.getElementById("events-list").innerHTML = `
        <div class="empty-state">
          <h3>Unable to load data/events.json</h3>
          <p>${escapeHtml(String(err.message || err))}</p>
        </div>`;
    }
  }

  function initTheme() {
    const saved = localStorage.getItem("helvetia-theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.setAttribute("data-theme", saved);
    }
    syncThemeIcon();

    document.getElementById("theme-toggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("helvetia-theme", next);
      syncThemeIcon();
      updateMapStyles();
    });
  }

  function syncThemeIcon() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    document.getElementById("theme-icon").textContent = cur === "dark" ? "☀" : "☾";
  }

  function bindUIControls() {
    document.getElementById("category-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-btn");
      if (!btn) return;
      state.selectedCategory = btn.dataset.category;
      document.querySelectorAll(".cat-btn").forEach((b) => b.classList.toggle("active", b === btn));
      refreshAll();
    });

    document.getElementById("timeframe-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".sub-pill");
      if (!btn) return;
      state.selectedTimeframe = btn.dataset.timeframe;
      document.querySelectorAll(".sub-pill").forEach((b) => b.classList.toggle("active", b === btn));
      refreshAll();
    });

    const searchInput = document.getElementById("search-input");
    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value.trim().toLowerCase();
      refreshAll();
    });

    document.getElementById("reset-filters-btn").addEventListener("click", () => {
      state.selectedCanton = null;
      state.selectedCategory = "all";
      state.selectedTimeframe = "all";
      state.searchQuery = "";
      searchInput.value = "";
      document.querySelectorAll(".cat-btn").forEach((b) => b.classList.toggle("active", b.dataset.category === "all"));
      document.querySelectorAll(".sub-pill").forEach((b) => b.classList.toggle("active", b.dataset.timeframe === "all"));
      resetMapZoom();
      refreshAll();
    });

    document.getElementById("clear-canton-btn").addEventListener("click", () => {
      state.selectedCanton = null;
      resetMapZoom();
      refreshAll();
    });

    // Modal controls
    const modal = document.getElementById("agent-modal");
    document.getElementById("open-agent-modal").addEventListener("click", () => modal.classList.remove("hidden"));
    document.getElementById("close-agent-modal").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });
  }

  function renderAgentMeta() {
    const updatedRaw = state.meta.last_updated;
    let formatted = "Daily Sync";
    if (updatedRaw) {
      const dt = new Date(updatedRaw);
      if (!Number.isNaN(dt.getTime())) {
        formatted = dt.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
    }
    document.getElementById("last-updated-text").textContent = `Daily Agent · Updated ${formatted}`;
    document.getElementById("agent-meta-updated").textContent = updatedRaw || "Today";

    const sourcesWrap = document.getElementById("agent-sources-list");
    sourcesWrap.innerHTML = (state.meta.sources_checked || [])
      .map((s) => `<span class="tag">${escapeHtml(s)}</span>`)
      .join("");
  }

  function renderCantonStrip() {
    const strip = document.getElementById("canton-strip");
    const sorted = [...state.cantons].sort((a, b) => a.code.localeCompare(b.code));
    strip.innerHTML = sorted
      .map(
        (c) =>
          `<button class="canton-chip" data-canton="${c.code}" type="button" title="${escapeHtml(c.name)} (${escapeHtml(c.capital)})">${c.code}</button>`
      )
      .join("");

    strip.addEventListener("click", (e) => {
      const chip = e.target.closest(".canton-chip");
      if (!chip) return;
      const code = chip.dataset.canton;
      state.selectedCanton = state.selectedCanton === code ? null : code;
      if (!state.selectedCanton) resetMapZoom();
      refreshAll();
    });
  }

  async function fetchSwissTopo() {
    for (const url of SWISS_TOPO_URLS) {
      try {
        const res = await fetch(url);
        if (res.ok) return await res.json();
      } catch (_) {
        // try next CDN
      }
    }
    return null;
  }

  async function initSwissMap() {
    const svg = d3.select("#swiss-map");
    state.svg = svg;
    svg.selectAll("*").remove();

    const g = svg.append("g").attr("class", "map-root");
    state.mapLayer = g;

    const topo = typeof topojson !== "undefined" ? await fetchSwissTopo() : null;

    if (topo && topo.objects && topo.objects.cantons) {
      state.topoLoaded = true;
      const cantonsGeo = topojson.feature(topo, topo.objects.cantons);
      const path = d3.geoPath();
      const [[x0, y0], [x1, y1]] = path.bounds(cantonsGeo);
      const pad = 26;
      const vw = x1 - x0 + pad * 2;
      const vh = y1 - y0 + pad * 2;
      svg.attr("viewBox", `${x0 - pad} ${y0 - pad} ${vw} ${vh}`);

      // Cantons polygons
      g.append("g")
        .attr("class", "cantons-layer")
        .selectAll("path")
        .data(cantonsGeo.features)
        .join("path")
        .attr("class", "canton-path")
        .attr("data-code", (d) => {
          const c = state.cantonByBfs.get(Number(d.id));
          return c ? c.code : "";
        })
        .attr("d", path)
        .on("mouseenter", (event, d) => showTooltip(event, state.cantonByBfs.get(Number(d.id))))
        .on("mousemove", (event) => moveTooltip(event))
        .on("mouseleave", hideTooltip)
        .on("click", (event, d) => {
          event.stopPropagation();
          const c = state.cantonByBfs.get(Number(d.id));
          if (!c) return;
          toggleCantonSelection(c.code, d, path);
        });

      // Lakes overlay
      if (topo.objects.lakes) {
        const lakesGeo = topojson.feature(topo, topo.objects.lakes);
        g.append("g")
          .attr("class", "lakes-layer")
          .selectAll("path")
          .data(lakesGeo.features)
          .join("path")
          .attr("class", "lake-path")
          .attr("d", path);
      }

      // Country outline
      if (topo.objects.country) {
        const countryMesh = topojson.mesh(topo, topo.objects.country);
        g.append("path").datum(countryMesh).attr("class", "country-border").attr("d", path);
      }

      // Canton code + live badge centroids
      const markers = g
        .append("g")
        .attr("class", "markers-layer")
        .selectAll("g")
        .data(cantonsGeo.features)
        .join("g")
        .attr("class", "canton-marker-group")
        .attr("transform", (d) => {
          const [cx, cy] = path.centroid(d);
          return `translate(${cx}, ${cy})`;
        });

      markers
        .append("text")
        .attr("class", "canton-code-label")
        .attr("dy", "-2")
        .text((d) => {
          const c = state.cantonByBfs.get(Number(d.id));
          return c ? c.code : "";
        });

      const countGroup = markers.append("g").attr("class", "canton-badge-wrap").attr("transform", "translate(0, 10)");
      countGroup
        .append("rect")
        .attr("class", "canton-count-bg")
        .attr("x", -10)
        .attr("y", -7)
        .attr("width", 20)
        .attr("height", 13)
        .attr("rx", 6.5);

      countGroup.append("text").attr("class", "canton-count-pill").attr("dy", "2.5").text("0");
    } else {
      // Resilient schematic Switzerland canton map fallback
      svg.attr("viewBox", "0 0 840 480");
      const nodes = state.cantons.map((c) => ({
        ...c,
        pos: FALLBACK_GRID[c.code] || [420, 240],
      }));

      const cells = g
        .selectAll("g.fallback-canton")
        .data(nodes)
        .join("g")
        .attr("class", "fallback-canton")
        .attr("transform", (d) => `translate(${d.pos[0]}, ${d.pos[1]})`)
        .style("cursor", "pointer")
        .on("mouseenter", (event, d) => showTooltip(event, d))
        .on("mousemove", (event) => moveTooltip(event))
        .on("mouseleave", hideTooltip)
        .on("click", (event, d) => {
          event.stopPropagation();
          state.selectedCanton = state.selectedCanton === d.code ? null : d.code;
          refreshAll();
        });

      cells
        .append("rect")
        .attr("class", "canton-path")
        .attr("data-code", (d) => d.code)
        .attr("x", -28)
        .attr("y", -22)
        .attr("width", 56)
        .attr("height", 44)
        .attr("rx", 10);

      cells.append("text").attr("class", "canton-code-label").attr("dy", "-2").text((d) => d.code);
      cells
        .append("g")
        .attr("class", "canton-badge-wrap")
        .attr("transform", "translate(0, 11)")
        .call((wrap) => {
          wrap.append("rect").attr("class", "canton-count-bg").attr("x", -10).attr("y", -7).attr("width", 20).attr("height", 13).attr("rx", 6.5);
          wrap.append("text").attr("class", "canton-count-pill").attr("dy", "2.5").text("0");
        });
    }

    // D3 Zoom & Pan
    const zoom = d3
      .zoom()
      .scaleExtent([0.9, 6])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });
    state.zoom = zoom;
    svg.call(zoom);

    svg.on("click", () => {
      if (state.selectedCanton) {
        state.selectedCanton = null;
        resetMapZoom();
        refreshAll();
      }
    });

    document.getElementById("zoom-in").addEventListener("click", () => svg.transition().duration(240).call(zoom.scaleBy, 1.35));
    document.getElementById("zoom-out").addEventListener("click", () => svg.transition().duration(240).call(zoom.scaleBy, 0.74));
    document.getElementById("zoom-reset").addEventListener("click", resetMapZoom);
  }

  function toggleCantonSelection(code, feature, path) {
    if (state.selectedCanton === code) {
      state.selectedCanton = null;
      resetMapZoom();
    } else {
      state.selectedCanton = code;
      if (feature && path && state.zoom) {
        const [[x0, y0], [x1, y1]] = path.bounds(feature);
        const vb = state.svg.attr("viewBox").split(" ").map(Number);
        const [vx, vy, vw, vh] = vb;
        const dx = x1 - x0;
        const dy = y1 - y0;
        const cx = (x0 + x1) / 2;
        const cy = (y0 + y1) / 2;
        const scale = Math.max(1.2, Math.min(3.4, 0.55 / Math.max(dx / vw, dy / vh)));
        const tx = vx + vw / 2 - scale * cx;
        const ty = vy + vh / 2 - scale * cy;
        state.svg
          .transition()
          .duration(450)
          .call(state.zoom.transform, d3.zoomIdentity.translate(tx, ty).scale(scale));
      }
    }
    refreshAll();
  }

  function resetMapZoom() {
    if (state.svg && state.zoom) {
      state.svg.transition().duration(380).call(state.zoom.transform, d3.zoomIdentity);
    }
  }

  function matchesBaseFilters(item, ignoreCategory = false, ignoreCanton = false) {
    if (!ignoreCanton && state.selectedCanton && item.canton !== state.selectedCanton) {
      return false;
    }
    if (!ignoreCategory && state.selectedCategory !== "all" && item.category !== state.selectedCategory) {
      return false;
    }
    if (state.selectedTimeframe === "free" && !item.is_free) {
      return false;
    }
    if (state.selectedTimeframe === "soon") {
      // Events starting or taking place within next 14 days from reference date
      const now = new Date();
      const horizon = new Date(now.getTime() + 14 * 86400000);
      const s = item.start_date ? new Date(item.start_date) : null;
      const e = item.end_date ? new Date(item.end_date) : s;
      if (s && e) {
        // Prefer dated events (non-year-round or starting soon)
        const durationDays = (e - s) / 86400000;
        if (!(s <= horizon && e >= now && durationDays <= 45)) {
          return false;
        }
      }
    }
    if (state.searchQuery) {
      const cantonObj = state.cantonByCode.get(item.canton);
      const haystack = [
        item.title,
        item.venue,
        item.city,
        item.canton,
        cantonObj ? cantonObj.name : "",
        item.summary,
        item.price,
        ...(item.tags || []),
        item.museum_details ? item.museum_details.general_entrance : "",
        ...(item.museum_details?.special_events?.map((se) => se.title) || []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(state.searchQuery)) return false;
    }
    return true;
  }

  function refreshAll() {
    // Update category button counts (respecting canton, timeframe & search)
    const itemsWithoutCat = state.items.filter((it) => matchesBaseFilters(it, true, false));
    const catTotals = { all: itemsWithoutCat.length, artistic: 0, academic: 0, networking: 0, museum: 0 };
    for (const it of itemsWithoutCat) {
      if (catTotals[it.category] !== undefined) catTotals[it.category]++;
    }
    document.getElementById("count-all").textContent = catTotals.all;
    document.getElementById("count-artistic").textContent = catTotals.artistic;
    document.getElementById("count-academic").textContent = catTotals.academic;
    document.getElementById("count-networking").textContent = catTotals.networking;
    document.getElementById("count-museum").textContent = catTotals.museum;

    // Active filtered items
    const filtered = state.items.filter((it) => matchesBaseFilters(it, false, false));

    // Update KPI strip
    document.getElementById("stat-total").textContent = filtered.length;
    document.getElementById("stat-artistic").textContent = filtered.filter((i) => i.category === "artistic").length;
    document.getElementById("stat-academic").textContent = filtered.filter((i) => i.category === "academic").length;
    document.getElementById("stat-networking").textContent = filtered.filter((i) => i.category === "networking").length;
    document.getElementById("stat-museum").textContent = filtered.filter((i) => i.category === "museum").length;

    // Update Canton selection UI & quick chips
    document.querySelectorAll(".canton-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.canton === state.selectedCanton);
    });

    const clearBtn = document.getElementById("clear-canton-btn");
    const resetLink = document.getElementById("reset-filters-btn");
    const hasAnyFilter =
      state.selectedCanton || state.selectedCategory !== "all" || state.selectedTimeframe !== "all" || state.searchQuery;
    resetLink.classList.toggle("hidden", !hasAnyFilter);

    if (state.selectedCanton) {
      const c = state.cantonByCode.get(state.selectedCanton);
      clearBtn.classList.remove("hidden");
      document.querySelector("#active-canton-banner .selection-kicker").textContent =
        `CANTON ${c.code} · CAPITAL: ${c.capital.toUpperCase()} · ${c.languages.join(" / ").toUpperCase()}`;
      document.getElementById("map-selection-title").textContent = `Canton of ${c.name}`;
      document.getElementById("feed-title").textContent = `${c.name} (${c.code})`;
      document.getElementById("feed-subtitle").textContent = `${filtered.length} curated listing${filtered.length === 1 ? "" : "s"} in ${c.name}`;
    } else {
      clearBtn.classList.add("hidden");
      document.querySelector("#active-canton-banner .selection-kicker").textContent = "SWITZERLAND · ALL 26 CANTONS";
      document.getElementById("map-selection-title").textContent = "Click any canton to explore local events & museums";
      document.getElementById("feed-title").textContent = "All Switzerland (26 Cantons)";
      document.getElementById("feed-subtitle").textContent = `Showing ${filtered.length} curated listing${filtered.length === 1 ? "" : "s"} across Switzerland`;
    }

    updateMapStyles();
    renderFeed(filtered);
  }

  function updateMapStyles() {
    if (!state.mapLayer) return;

    // Compute per-canton counts matching category/timeframe/search (ignoring canton lock so map stays informative)
    const mapScoped = state.items.filter((it) => matchesBaseFilters(it, false, true));
    const countsByCanton = new Map();
    for (const c of state.cantons) countsByCanton.set(c.code, 0);
    for (const it of mapScoped) {
      countsByCanton.set(it.canton, (countsByCanton.get(it.canton) || 0) + 1);
    }

    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const accent =
      state.selectedCategory !== "all" ? CATEGORY_META[state.selectedCategory].color : "#e1251b";
    const emptyColor = isLight ? "#e2e8f0" : "#182030";
    const lowColor = isLight ? "#cbd5e1" : "#22304a";

    const colorScale = d3.scaleLinear().domain([1, 7]).range([lowColor, accent]).clamp(true);

    state.mapLayer.selectAll(".canton-path").each(function () {
      const el = d3.select(this);
      const code = el.attr("data-code");
      const n = countsByCanton.get(code) || 0;
      const isSelected = state.selectedCanton === code;
      const isDimmed = state.selectedCanton && !isSelected;

      el.classed("selected", isSelected)
        .classed("dimmed", Boolean(isDimmed))
        .attr("fill", n === 0 ? emptyColor : colorScale(n));
    });

    // Update count badges
    const badgeColor = state.selectedCategory !== "all" ? CATEGORY_META[state.selectedCategory].color : "#334155";
    state.mapLayer.selectAll(".canton-marker-group, .fallback-canton").each(function (d) {
      const group = d3.select(this);
      const code = d.code || state.cantonByBfs.get(Number(d.id))?.code;
      const n = countsByCanton.get(code) || 0;
      group.select(".canton-count-pill").text(n);
      group
        .select(".canton-count-bg")
        .attr("fill", state.selectedCanton === code ? "#e1251b" : n > 0 ? badgeColor : "rgba(100,116,139,0.4)");
    });
  }

  function showTooltip(event, canton) {
    if (!canton) return;
    const tt = document.getElementById("map-tooltip");
    const cItems = state.items.filter((it) => it.canton === canton.code && matchesBaseFilters(it, true, true));
    const counts = { artistic: 0, academic: 0, networking: 0, museum: 0 };
    for (const i of cItems) counts[i.category] = (counts[i.category] || 0) + 1;

    tt.innerHTML = `
      <div class="tt-head">
        <span class="tt-name">${escapeHtml(canton.name)}</span>
        <span class="tt-code">${escapeHtml(canton.code)}</span>
      </div>
      <div class="tt-sub">Capital: ${escapeHtml(canton.capital)} · ${escapeHtml(canton.languages.join(", "))}</div>
      <div class="tt-counts">
        <span><i class="dot cat-artistic"></i> Artistic: <strong>${counts.artistic}</strong></span>
        <span><i class="dot cat-academic"></i> Academic: <strong>${counts.academic}</strong></span>
        <span><i class="dot cat-networking"></i> Network: <strong>${counts.networking}</strong></span>
        <span><i class="dot cat-museum"></i> Museums: <strong>${counts.museum}</strong></span>
      </div>
    `;
    tt.classList.remove("hidden");
    moveTooltip(event);
  }

  function moveTooltip(event) {
    const tt = document.getElementById("map-tooltip");
    const stage = document.getElementById("map-container").getBoundingClientRect();
    const x = Math.min(stage.width - 225, Math.max(10, event.clientX - stage.left + 14));
    const y = Math.min(stage.height - 115, Math.max(10, event.clientY - stage.top + 14));
    tt.style.left = `${x}px`;
    tt.style.top = `${y}px`;
  }

  function hideTooltip() {
    document.getElementById("map-tooltip").classList.add("hidden");
  }

  function renderFeed(items) {
    const list = document.getElementById("events-list");
    if (!items.length) {
      list.innerHTML = `
        <div class="empty-state">
          <h3>No matching Swiss events or museums</h3>
          <p>Try clearing the search term or switching back to All Categories / All 26 Cantons.</p>
        </div>`;
      return;
    }

    // Sort: non-museum dated events soonest first, followed by museums alphabetically or mixed cleanly
    const sorted = [...items].sort((a, b) => {
      if (state.selectedCanton) {
        const order = { artistic: 1, academic: 2, networking: 3, museum: 4 };
        return (order[a.category] || 9) - (order[b.category] || 9);
      }
      return (a.start_date || "").localeCompare(b.start_date || "");
    });

    list.innerHTML = sorted.map(renderCard).join("");

    // Bind canton pill clicks & ICS calendar downloads inside feed
    list.querySelectorAll(".loc-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedCanton = btn.dataset.canton;
        refreshAll();
      });
    });

    list.querySelectorAll(".ics-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.items.find((i) => i.id === btn.dataset.id);
        if (item) downloadICS(item);
      });
    });
  }

  function renderCard(item) {
    const catMeta = CATEGORY_META[item.category] || { label: item.category };
    const museumBlock =
      item.category === "museum" && item.museum_details
        ? `
      <div class="museum-box">
        <div class="museum-entrance-row">
          <strong>🎟 General Entrance &amp; Admission</strong>
          <div>${escapeHtml(item.museum_details.general_entrance)}</div>
          <div class="museum-hours">🕒 ${escapeHtml(item.museum_details.opening_hours)}</div>
        </div>
        ${
          item.museum_details.special_events?.length
            ? `<div class="museum-events-list">
                <strong>✨ Current Exhibitions &amp; Events</strong>
                ${item.museum_details.special_events
                  .map(
                    (ev) => `
                  <div class="museum-sub-event">
                    <div class="sub-ev-top">
                      <span>${escapeHtml(ev.title)}</span>
                      <span class="sub-ev-date">${escapeHtml(ev.dates)}</span>
                    </div>
                    ${ev.note ? `<div class="sub-ev-note">${escapeHtml(ev.note)}</div>` : ""}
                  </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>`
        : "";

    return `
      <article class="event-card cat-border-${escapeHtml(item.category)}">
        <div class="card-meta-top">
          <div class="badge-row">
            <span class="cat-pill ${escapeHtml(item.category)}">${escapeHtml(catMeta.label)}</span>
            <button class="loc-pill" data-canton="${escapeHtml(item.canton)}" type="button" title="Filter by Canton ${escapeHtml(item.canton)}">
              ${escapeHtml(item.canton)} · ${escapeHtml(item.city)}
            </button>
          </div>
          <span class="date-label">${escapeHtml(item.date_label)}</span>
        </div>

        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <p class="card-venue">📍 ${escapeHtml(item.venue)}</p>
        <p class="card-summary">${escapeHtml(item.summary)}</p>

        ${museumBlock}

        <div class="card-footer">
          <div class="tags-row">
            <span class="price-tag">${escapeHtml(item.price)}</span>
            ${(item.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
          </div>
          <div class="card-actions">
            <button class="ics-btn" data-id="${escapeHtml(item.id)}" type="button" title="Save to calendar (.ics)">+ Calendar</button>
            <a class="action-link" href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">Official Site ↗</a>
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
    if (/^https?:\/\//i.test(clean)) return escapeHtml(clean);
    return "#";
  }
})();
