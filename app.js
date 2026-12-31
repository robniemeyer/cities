(() => {
  "use strict";

  const COUNTRY_PT = {
    Argentina: "Argentina",
    Brazil: "Brasil",
    Chile: "Chile",
    Paraguay: "Paraguai",
    Uruguay: "Uruguai"
  };

  const PROVINCE_PT = {
    "Ciudad Autónoma": "Cidade Autônoma",
    "Distrito Capital": "Distrito Capital",
    "Región Metropolitana": "Região Metropolitana"
  };

  const TIER_PT = {
    "Tier 1": "Tier 1",
    "Tier 2A": "Tier 2A",
    "Tier 2B": "Tier 2B",
    Watchlist: "Radar",
    Unverified: "Não verificada",
    Excluded: "Excluída"
  };

  const DESERT_PT = {
    arid_fog: "Árido / Neblina",
    arid: "Árido"
  };

  const CITY_PT = {
    "Asunción": "Assunção",
    "Montevideo": "Montevidéu"
  };

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[m]));

  const fold = (s) =>
    String(s ?? "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const fmtInt = (n) => (n == null || n === "" ? "—" : Number(n).toLocaleString("pt-BR"));

  const fmtDec = (v) =>
    v == null || v === ""
      ? "—"
      : Number(v).toLocaleString("pt-BR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1
        });

  function fmtSocioPt(raw) {
    if (!raw) return "N/D";
    return esc(raw)
      .replace(/\bBRL\s+/g, "R$ ")
      .replace(/\bUSD\s+/g, "US$ ")
      .replace(/\bPPP\b/g, "PPC")
      .replace(/\bbelow nat\. avg\b/g, "abaixo da média nac.")
      .replace(/\babove nat\. avg\b/g, "acima da média nac.")
      .replace(/(?<=\d),(?=\d{3}\b)/g, "\u0000")
      .replace(/\b(\d+)\.(\d+)M\b/g, "$1,$2 mi")
      .replace(/\b(\d+)\.(\d{2,3})\b/g, "$1,$2")
      .replace(/\u0000/g, ".")
      .replace(/ · (?=\[[MRPN]\])/g, "<br />");
  }

  function activeTier(r, use2026) {
    if (!use2026) return r.tier;
    if (r.climate_tier === "Excluded") return "Excluded";
    const pop = Number(r.est_2026_pop ?? r.census_pop);
    return pop > 200000 ? r.climate_tier : r.tier;
  }

  function compareCanonical(a, b) {
    return (
      Number(b.census_pop) - Number(a.census_pop) ||
      fold(a.city).localeCompare(fold(b.city), "en")
    );
  }

  function syncTheme() {
    const root = document.documentElement;
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") {
        root.setAttribute("data-theme", saved);
      }
    } catch (_) {}

    const btn = document.getElementById("theme-toggle");
    if (!btn) return;

    const updateBtn = () => {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const current = root.getAttribute("data-theme") || (prefersDark ? "dark" : "light");
      btn.setAttribute("aria-pressed", String(current === "dark"));
      btn.textContent = current === "dark" ? "Tema: Escuro" : "Tema: Claro";
    };

    btn.addEventListener("click", () => {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const current = root.getAttribute("data-theme") || (prefersDark ? "dark" : "light");
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (_) {}
      updateBtn();
    });

    updateBtn();
  }

  let data = [];

  function updateKPIs() {
    const tier1 = data.filter((r) => r.tier === "Tier 1").length;
    const tier2 = data.filter((r) => r.tier === "Tier 2A" || r.tier === "Tier 2B").length;
    document.getElementById("kpi-tier1").textContent = fmtInt(tier1);
    document.getElementById("kpi-tier2").textContent = fmtInt(tier2);
    document.getElementById("kpi-loaded").textContent = fmtInt(data.length);
  }

  function renderCard(r, selectedTier, use2026) {
    const t = activeTier(r, use2026);
    const cityLabel = CITY_PT[r.city] || r.city;
    const provinceLabel = PROVINCE_PT[r.province] || r.province;
    const countryLabel = COUNTRY_PT[r.country] || r.country;
    const desertLabel = r.desert_tag ? DESERT_PT[r.desert_tag] || "" : "";

    const badges = [];
    if (selectedTier === "ALL" || t !== selectedTier) {
      badges.push(`<kbd class="fs-xs nowrap">${esc(TIER_PT[t] || t)}</kbd>`);
    }
    if (desertLabel) {
      badges.push(`<span class="fs-xs px-2 py-1 b-1 r-1 bg-subtle nowrap">${esc(desertLabel)}</span>`);
    }

    const pop26 =
      use2026 && r.est_2026_pop != null
        ? `<div class="fs-xs muted mt-1">Est. 2026: <strong>${fmtInt(r.est_2026_pop)}</strong></div>`
        : "";

    const tempLine = `${fmtDec(r.t_warm)} / ${fmtDec(r.t_cold)} / ${fmtDec(r.t_ann)} °C`;
    const varLine = `${fmtDec(r.delta_t)} / ${fmtDec(r.dtr)} °C`;
    const rhLine = r.rh_pct != null ? `${fmtDec(r.rh_pct)}%` : "—";

    const noteFooter = r.notes
      ? `<div class="bt-1 pt-2 mt-2 fs-xs muted lh-snug">${esc(r.notes)}</div>`
      : "";

    return `
      <article class="d-flex flex-col m-0 h-full">
        <header class="d-flex jc-between items-start gap-2">
          <div class="min-w-0">
            <h2 class="m-0 fs-lg lh-tight">${esc(cityLabel)}</h2>
            <p class="m-0 mt-1 fs-sm muted lh-snug">${esc(provinceLabel)} · ${esc(countryLabel)}</p>
          </div>
          ${badges.length ? `<div class="d-flex flex-wrap gap-1 shrink-0">${badges.join("")}</div>` : ""}
        </header>

        <div class="d-flex flex-col flex-1 jc-between">
          <dl class="d-grid cols-2 gap-2 m-0">
            <div class="m-0 p-2 r-1 bg-subtle">
              <dt class="fs-xs muted tt-upper ls-wide mb-1">População</dt>
              <dd class="m-0 fs-sm fw-600 tabular lh-snug">${fmtInt(r.census_pop)} <span class="fs-xs fw-500 muted">(${esc(r.census_year)})</span>${pop26}</dd>
            </div>
            <div class="m-0 p-2 r-1 bg-subtle">
              <dt class="fs-xs muted tt-upper ls-wide mb-1">Altitude (info)</dt>
              <dd class="m-0 fs-sm fw-600 tabular lh-snug">${fmtInt(r.alt_m)} m</dd>
            </div>
            <div class="m-0 p-2 r-1 bg-subtle span-full">
              <dt class="fs-xs muted tt-upper ls-wide mb-1">Clima · Q / F / Anual</dt>
              <dd class="m-0 fs-sm tabular lh-snug d-flex flex-wrap items-center gap-1">
                <code>${esc(r.koppen)}</code>
                <span class="fw-600">${tempLine}</span>
                <kbd class="fs-xs">${esc(r.ev)}</kbd>
              </dd>
            </div>
            <div class="m-0 p-2 r-1 bg-subtle">
              <dt class="fs-xs muted tt-upper ls-wide mb-1">Ampl. / DTR</dt>
              <dd class="m-0 fs-sm fw-600 tabular lh-snug">${varLine}</dd>
            </div>
            <div class="m-0 p-2 r-1 bg-subtle">
              <dt class="fs-xs muted tt-upper ls-wide mb-1">Umidade (info)</dt>
              <dd class="m-0 fs-sm fw-600 tabular lh-snug">${rhLine}</dd>
            </div>
            <div class="m-0 p-2 r-1 bg-subtle span-full">
              <dt class="fs-xs muted tt-upper ls-wide mb-1">PIB / Capita</dt>
              <dd class="m-0 fs-sm lh-snug tabular">${fmtSocioPt(r.gdp_pc)}</dd>
            </div>
            <div class="m-0 p-2 r-1 bg-subtle span-full">
              <dt class="fs-xs muted tt-upper ls-wide mb-1">IDH (Escala)</dt>
              <dd class="m-0 fs-sm lh-snug tabular">${fmtSocioPt(r.hdi)}</dd>
            </div>
          </dl>
          ${noteFooter}
        </div>
      </article>
    `;
  }

  function render() {
    const tier = document.getElementById("tier").value;
    const country = document.getElementById("country").value;
    const q = fold(document.getElementById("q").value.trim());
    const use2026 = document.getElementById("est-2026").checked;

    const list = data
      .filter((r) => {
        const t = activeTier(r, use2026);
        if (country !== "ALL" && r.country !== country) return false;
        if (tier !== "ALL" && t !== tier) return false;
        if (q) {
          const desertLabel = r.desert_tag ? DESERT_PT[r.desert_tag] || "" : "";
          const hay = fold(
            `${r.city} ${CITY_PT[r.city] || ""} ${r.province} ${PROVINCE_PT[r.province] || ""} ${r.country} ${COUNTRY_PT[r.country] || ""} ${r.koppen} ${desertLabel} ${r.notes}`
          );
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort(compareCanonical);

    document.getElementById("count").textContent =
      `Exibindo ${list.length} ${list.length === 1 ? "jurisdição" : "jurisdições"}`;

    const container = document.getElementById("cards");
    if (!list.length) {
      container.innerHTML =
        `<article class="span-full tc muted m-0">Nenhum resultado para os filtros selecionados.</article>`;
      return;
    }

    container.innerHTML = list.map((r) => renderCard(r, tier, use2026)).join("");
  }

  async function loadCities() {
    try {
      const response = await fetch("./cities.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (!Array.isArray(payload)) throw new Error("Formato JSON inválido");
      data = payload.sort(compareCanonical);
      updateKPIs();
      render();
    } catch (err) {
      document.getElementById("count").textContent = `Erro ao carregar ./cities.json (${err.message})`;
      document.getElementById("cards").innerHTML =
        `<article class="span-full m-0"><strong>Não foi possível carregar <code>./cities.json</code>.</strong><p class="mb-0 mt-1">Sirva a raiz via HTTP local: <code>python3 -m http.server 8000</code></p></article>`;
    }
  }

  function init() {
    syncTheme();

    for (const id of ["tier", "country", "est-2026"]) {
      document.getElementById(id).addEventListener("change", render);
    }
    document.getElementById("q").addEventListener("input", render);

    loadCities();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
