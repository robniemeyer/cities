(() => {
  "use strict";

  // Default fallback metadata (overridden dynamically by cities.json.meta when present)
  let fxAsOfIso = "2026-12-31";
  let fxPerUsd = { USD: 1, BRL: 5.6768, ARS: 1628.80 };
  let pppFactor = { Argentina: 2.19, Brazil: 2.19, Chile: 2.10, Uruguay: 1.52 };

  const FETCH_TIMEOUT_MS = 10000;
  const SEARCH_DEBOUNCE_MS = 120;
  const MAX_COMPARE = 4;
  const INITIAL_BATCH = 12;
  const FORMULA_PREFIX = /^[=+\-@\t\r\uFF1D\uFF0B\uFF0D\uFF20]/;

  const VALID_TIERS = new Set(["ALL", "Tier 1", "Tier 2"]);
  const VALID_COUNTRIES = new Set(["ALL", "Argentina", "Brazil", "Chile", "Uruguay"]);
  const VALID_SORTS = new Set([
    "pop_desc",
    "t_ann_asc",
    "t_ann_desc",
    "t_sum_asc",
    "t_win_desc",
    "delta_t_asc",
    "gdp_desc",
    "gdp_ppp_desc",
    "hom_asc",
    "life_desc",
    "gdl_desc"
  ]);

  const SORT_NOTICES = Object.freeze({
    hom_asc:
      "Aviso metodológico: no Brasil, a taxa principal (FBSP MVI) inclui letalidade policial e latrocínio (+51,7% em média acima do homicídio doloso puro estadual exibido em cada cartão). No Chile, os valores refletem médias regionais (SPD).",
    life_desc:
      "Aviso temporal: Argentina (INDEC 2022) e Uruguai (INE 2021–2023) ainda incorporam mortalidade residual da pandemia, enquanto Brasil (IBGE 2024) e Chile (INE 2024) usam projeções pós-pandemia.",
    gdp_ppp_desc:
      "Aviso metodológico: o valor ~PPC aplica multiplicadores nacionais do Banco Mundial 2025 (UY 1,52× · CL 2,10× · AR/BR 2,19×) sobre o PIB per capita nominal de cada jurisdição.",
    gdl_desc:
      "Ordenação neutra baseada exclusivamente na escala global comparável GDL-23 (Global Data Lab SHDI v10.2, presente em 45/45 cidades)."
  });

  const COUNTRY_PT = Object.freeze({
    Argentina: "Argentina",
    Brazil: "Brasil",
    Chile: "Chile",
    Uruguay: "Uruguai"
  });

  const CITY_PT = Object.freeze({
    Montevideo: "Montevidéu"
  });

  const PROVINCE_PT = Object.freeze({
    "Ciudad Autónoma": "Cidade Autônoma",
    Montevideo: "Montevidéu",
    "Región Metropolitana": "Região Metropolitana"
  });

  const DESERT_PT = Object.freeze({
    arid_fog: "Árido / Neblina",
    arid: "Árido"
  });

  // Hoisted pt-BR formatters (zero allocations inside render loops)
  const FMT_INT = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
  const FMT_DEC1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const FMT_DEC2 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const FMT_DEC3 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const FMT_DEC4 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const FMT_USD = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const FMT_BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

  const dom = {};
  let records = [];
  let recordById = new Map();
  let lastFiltered = [];
  let compareIds = [];
  let isLoaded = false;
  let emptyLi = null;
  let searchTimer = null;
  let activeController = null;
  let renderedLimit = INITIAL_BATCH;
  let loadMoreObserver = null;

  const asciiFold = (s) =>
    String(s ?? "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const cmpAscii = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

  // Canonical persistent sort: ORDER BY census_pop DESC, ascii_fold(city) ASC, ascii_fold(country) ASC
  const compareCanonical = (a, b) =>
    (b.census_pop - a.census_pop) ||
    cmpAscii(a._cityFold, b._cityFold) ||
    cmpAscii(a._countryFold, b._countryFold);

  const fmtTemp = (v) => (typeof v === "number" && Number.isFinite(v) ? `${FMT_DEC1.format(v)}\u00a0°C` : "ND");
  const fmtRh = (v) => (typeof v === "number" && Number.isFinite(v) ? `${FMT_DEC1.format(v)}%` : "ND");

  function fmtDatePt(iso) {
    const parts = String(iso || "").split("-");
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : String(iso || "");
  }

  function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const child of children) {
      if (child == null || child === false) continue;
      node.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
    return node;
  }

  function isValidRecord(r) {
    return (
      r !== null &&
      typeof r === "object" &&
      typeof r.city === "string" &&
      typeof r.country === "string" &&
      typeof r.province === "string" &&
      typeof r.census_pop === "number" &&
      Number.isFinite(r.census_pop) &&
      (r.tier === "Tier 1" || r.tier === "Tier 2") &&
      Array.isArray(r.gdp_pc) &&
      Array.isArray(r.hdi)
    );
  }

  function normalizeTierParam(raw) {
    if (raw === "Tier 2A" || raw === "Tier 2B") return "Tier 2";
    return VALID_TIERS.has(raw) ? raw : "ALL";
  }

  function computeGdpUsd(r) {
    const item = r.gdp_pc[0];
    if (!item || typeof item.val !== "number" || !Number.isFinite(item.val)) return null;
    const rate = fxPerUsd[item.cur];
    if (typeof rate !== "number" || rate <= 0) return null;
    return Math.round(item.val / rate);
  }

  function computeGdpPpp(r, usd) {
    if (usd == null) return null;
    const mult = pppFactor[r.country];
    return typeof mult === "number" && mult > 0 ? Math.round(usd * mult) : null;
  }

  function extractGdl23(r) {
    const hit = r.hdi.find((h) => h && h.scale === "GDL-23" && typeof h.val === "number");
    return hit ? hit.val : null;
  }

  function buildSearchHaystack(r) {
    const desertLabel = r.desert_tag ? DESERT_PT[r.desert_tag] || "" : "";
    const gdpSrc = r.gdp_pc.map((g) => g.src || "").join(" ");
    const hdiScales = r.hdi.map((h) => h.scale || "").join(" ");
    const homSrc = [r.hom_rate && r.hom_rate.src, r.hom_rate && r.hom_rate.pure_src].filter(Boolean).join(" ");
    const lifeSrc = r.life_exp && r.life_exp.src ? r.life_exp.src : "";
    return asciiFold(
      [
        r.city,
        CITY_PT[r.city] || "",
        r.province,
        PROVINCE_PT[r.province] || "",
        r.metro_name || "",
        r.country,
        COUNTRY_PT[r.country] || "",
        r.koppen || "",
        r.tier,
        r.ev || "",
        desertLabel,
        gdpSrc,
        hdiScales,
        homSrc,
        lifeSrc,
        r.notes || ""
      ].join(" ")
    );
  }

  function prepareRecords(raw) {
    const prepared = raw
      .filter(isValidRecord)
      .map((r) => {
        const gdpUsd = computeGdpUsd(r);
        const gdpPpp = computeGdpPpp(r, gdpUsd);
        const id = `${r.country}|${r.city}`;
        return {
          ...r,
          _id: id,
          _cityFold: asciiFold(r.city),
          _countryFold: asciiFold(r.country),
          _metroKey: r.metro_name || `${r.country}|${r.city}`,
          _hay: buildSearchHaystack(r),
          _gdpUsd: gdpUsd,
          _gdpPpp: gdpPpp,
          _gdl23: extractGdl23(r),
          _homVal: r.hom_rate && typeof r.hom_rate.val === "number" ? r.hom_rate.val : null,
          _lifeVal: r.life_exp && typeof r.life_exp.val === "number" ? r.life_exp.val : null,
          _li: null,
          _tierChip: null,
          _compareBtn: null
        };
      })
      .sort(compareCanonical);

    recordById = new Map(prepared.map((r) => [r._id, r]));
    return prepared;
  }

  function cmpNullable(aVal, bVal, desc) {
    const aOk = typeof aVal === "number" && Number.isFinite(aVal);
    const bOk = typeof bVal === "number" && Number.isFinite(bVal);
    if (!aOk && !bOk) return 0;
    if (!aOk) return 1;
    if (!bOk) return -1;
    return desc ? bVal - aVal : aVal - bVal;
  }

  function getComparator(sortKey) {
    switch (sortKey) {
      case "t_ann_asc":
        return (a, b) => cmpNullable(a.t_ann, b.t_ann, false) || compareCanonical(a, b);
      case "t_ann_desc":
        return (a, b) => cmpNullable(a.t_ann, b.t_ann, true) || compareCanonical(a, b);
      case "t_sum_asc":
        return (a, b) => cmpNullable(a.t_sum_max, b.t_sum_max, false) || compareCanonical(a, b);
      case "t_win_desc":
        return (a, b) => cmpNullable(a.t_win_min, b.t_win_min, true) || compareCanonical(a, b);
      case "delta_t_asc":
        return (a, b) => cmpNullable(a.delta_t, b.delta_t, false) || compareCanonical(a, b);
      case "gdp_desc":
        return (a, b) => cmpNullable(a._gdpUsd, b._gdpUsd, true) || compareCanonical(a, b);
      case "gdp_ppp_desc":
        return (a, b) => cmpNullable(a._gdpPpp, b._gdpPpp, true) || compareCanonical(a, b);
      case "hom_asc":
        return (a, b) => cmpNullable(a._homVal, b._homVal, false) || compareCanonical(a, b);
      case "life_desc":
        return (a, b) => cmpNullable(a._lifeVal, b._lifeVal, true) || compareCanonical(a, b);
      case "gdl_desc":
        return (a, b) => cmpNullable(a._gdl23, b._gdl23, true) || compareCanonical(a, b);
      case "pop_desc":
      default:
        return compareCanonical;
    }
  }

  function formatNativeCurrency(cur, val) {
    if (cur === "BRL") return FMT_BRL.format(Math.round(val));
    if (cur === "ARS") {
      return val >= 1e6 ? `ARS\u00a0${FMT_DEC2.format(val / 1e6)}\u00a0mi` : `ARS\u00a0${FMT_INT.format(Math.round(val))}`;
    }
    return `${cur}\u00a0${FMT_INT.format(Math.round(val))}`;
  }

  function populateGdp(dd, r) {
    const items = r.gdp_pc;
    if (!items.length) {
      dd.textContent = "ND";
      return;
    }
    const frag = document.createDocumentFragment();
    items.forEach((item, idx) => {
      const rate = fxPerUsd[item.cur];
      const hasVal = typeof item.val === "number" && Number.isFinite(item.val) && typeof rate === "number" && rate > 0;
      const line = el("span", idx < items.length - 1 ? "d-block mb-1" : "d-block");

      if (!hasVal) {
        line.textContent = "ND";
      } else {
        const usd = Math.round(item.val / rate);
        const ppp = computeGdpPpp(r, usd);
        const prefix = item.approx ? "~" : "";
        const skew = item.skew ? "*" : "";
        const yrText = item.yr ? ` (${item.yr})` : "";
        const srcText = item.src ? ` · ${item.src}` : "";
        line.append(
          document.createTextNode(`[${item.g}] ${prefix}${FMT_USD.format(usd)}${yrText}${skew}${srcText}`)
        );
        const metaParts = [];
        if (item.cur !== "USD") metaParts.push(`orig. ${formatNativeCurrency(item.cur, item.val)}`);
        if (ppp != null) metaParts.push(`~PPC ${FMT_USD.format(ppp)}`);
        if (metaParts.length) {
          line.append(el("small", "d-block fs-xs c-muted", metaParts.join(" · ")));
        }
      }
      frag.append(line);
    });
    dd.replaceChildren(frag);
  }

  function populateHdi(dd, items) {
    if (!items.length) {
      dd.textContent = "ND";
      return;
    }
    const frag = document.createDocumentFragment();
    items.forEach((item, idx) => {
      const valText = typeof item.val === "number" && Number.isFinite(item.val) ? FMT_DEC3.format(item.val) : "ND";
      frag.append(
        el(
          "span",
          idx < items.length - 1 ? "d-block mb-1" : "d-block",
          `[${item.g}] ${item.scale} ${valText}`
        )
      );
    });
    dd.replaceChildren(frag);
  }

  function populateHomRate(dd, item) {
    if (!item || typeof item.val !== "number" || !Number.isFinite(item.val)) {
      dd.textContent = "ND";
      return;
    }
    const yrText = item.yr ? ` (${item.yr})` : "";
    const nodes = [
      el("span", "d-block fw-600", `[${item.g}] ${FMT_DEC1.format(item.val)}${yrText}`)
    ];
    const detailParts = [];
    if (item.src) detailParts.push(item.src);
    if (typeof item.pure_val === "number" && Number.isFinite(item.pure_val)) {
      detailParts.push(`doloso ${FMT_DEC1.format(item.pure_val)}${item.pure_src ? ` ${item.pure_src}` : ""}`);
    }
    if (detailParts.length) {
      nodes.push(el("small", "d-block fs-xs c-muted", detailParts.join(" · ")));
    }
    dd.replaceChildren(...nodes);
  }

  function populateLifeExp(dd, item) {
    if (!item || typeof item.val !== "number" || !Number.isFinite(item.val)) {
      dd.textContent = "ND";
      return;
    }
    const yrText = item.yr ? ` (${item.yr})` : "";
    const nodes = [
      el("span", "d-block fw-600", `[${item.g}] ${FMT_DEC1.format(item.val)}\u00a0anos${yrText}`)
    ];
    const detailParts = [];
    if (item.src) detailParts.push(item.src);
    if (item.window_covid) detailParts.push("janela pandêmica");
    if (detailParts.length) {
      nodes.push(el("small", "d-block fs-xs c-muted", detailParts.join(" · ")));
    }
    dd.replaceChildren(...nodes);
  }

  function syncCompareButton(r) {
    if (!r._compareBtn) return;
    const pinned = compareIds.includes(r._id);
    r._compareBtn.setAttribute("aria-pressed", String(pinned));
    r._compareBtn.textContent = pinned ? "Comparando" : "Comparar";
    r._compareBtn.classList.toggle("btn-active", pinned);
    r._compareBtn.classList.toggle("outline", !pinned);
    r._compareBtn.classList.toggle("secondary", !pinned);
  }

  function buildCityCard(r) {
    const frag = document.importNode(dom.cardTpl.content, true);
    const li = frag.firstElementChild;
    const q = (field) => li.querySelector(`[data-field="${field}"]`);

    const cityLabel = CITY_PT[r.city] || r.city;
    const provLabel = PROVINCE_PT[r.province] || r.province;
    const countryLabel = COUNTRY_PT[r.country] || r.country;
    const showMetro = r.metro_name && asciiFold(r.metro_name) !== asciiFold(r.city);
    const metroSuffix = showMetro
      ? ` · ${r.metro_name}${r.metro_pop ? ` (${FMT_DEC2.format(r.metro_pop / 1e6)} mi)` : ""}`
      : "";

    q("city").textContent = cityLabel;
    q("location").textContent = `${provLabel} · ${countryLabel}${metroSuffix}`;

    const tierChip = q("tier-chip");
    tierChip.textContent = r.tier;
    r._tierChip = tierChip;

    const desertChip = q("desert-chip");
    if (r.desert_tag && DESERT_PT[r.desert_tag]) {
      desertChip.textContent = DESERT_PT[r.desert_tag];
    } else {
      desertChip.remove();
    }

    const cmpBtn = li.querySelector('button[data-action="compare"]');
    cmpBtn.dataset.cityId = r._id;
    cmpBtn.setAttribute("aria-label", `Comparar ${cityLabel}`);
    r._compareBtn = cmpBtn;
    syncCompareButton(r);

    q("pop").textContent = `${FMT_INT.format(r.census_pop)} (${r.census_year})`;
    q("alt").textContent = typeof r.alt_m === "number" ? `${FMT_INT.format(r.alt_m)}\u00a0m` : "ND";
    q("koppen").textContent = r.koppen || "ND";
    q("t-ann").textContent = fmtTemp(r.t_ann);
    q("ev").textContent = r.ev ? `Ev.\u00a0${r.ev}` : "ND";
    q("t-sum").textContent = fmtTemp(r.t_sum_max);
    q("t-win").textContent = fmtTemp(r.t_win_min);

    const dtStr = typeof r.delta_t === "number" ? FMT_DEC1.format(r.delta_t) : "ND";
    const dtrStr = typeof r.dtr === "number" ? FMT_DEC1.format(r.dtr) : "ND";
    q("spread").textContent = `${dtStr} / ${dtrStr}\u00a0°C`;
    const rainStr = typeof r.p_ann_mm === "number" && Number.isFinite(r.p_ann_mm) ? ` · ${FMT_INT.format(Math.round(r.p_ann_mm))}\u00a0mm` : "";
    q("rh").textContent = `${fmtRh(r.rh_pct)}${rainStr}`;

    populateGdp(q("gdp"), r);
    populateHdi(q("hdi"), r.hdi);
    populateHomRate(q("hom"), r.hom_rate);
    populateLifeExp(q("life"), r.life_exp);

    const notesEl = q("notes");
    if (r.notes) {
      notesEl.textContent = r.notes;
    } else {
      q("metrics").classList.remove("mb-2");
      notesEl.remove();
    }

    r._li = li;
    return li;
  }

  function renderCompareTray() {
    const validPinned = compareIds.map((id) => recordById.get(id)).filter(Boolean);
    compareIds = validPinned.map((r) => r._id);

    if (!validPinned.length) {
      dom.compareSection.hidden = true;
      dom.compareGrid.replaceChildren();
      return;
    }

    dom.compareSection.hidden = false;
    const frag = document.createDocumentFragment();

    for (const r of validPinned) {
      const cityLabel = CITY_PT[r.city] || r.city;
      const countryLabel = COUNTRY_PT[r.country] || r.country;
      const removeBtn = el("button", "outline secondary w-auto m-0 fs-xs btn-sm no-print", "Remover");
      removeBtn.type = "button";
      removeBtn.dataset.action = "uncompare";
      removeBtn.dataset.cityId = r._id;

      const row = (label, val) =>
        el(
          "div",
          "d-flex jc-between gap-2 pt-2 bt-divider fs-xs",
          el("dt", "m-0 c-muted", label),
          el("dd", "m-0 fw-600 tabular", val)
        );

      const gdpText = r._gdpUsd != null
        ? `${FMT_USD.format(r._gdpUsd)}${r._gdpPpp != null ? ` (~PPC ${FMT_USD.format(r._gdpPpp)})` : ""}`
        : "ND";
      const homText = r._homVal != null
        ? `${FMT_DEC1.format(r._homVal)}${r.hom_rate && r.hom_rate.pure_val != null ? ` (dol. ${FMT_DEC1.format(r.hom_rate.pure_val)})` : ""}`
        : "ND";
      const lifeText = r._lifeVal != null
        ? `${FMT_DEC1.format(r._lifeVal)} anos (${r.life_exp.yr})`
        : "ND";
      const gdlText = r._gdl23 != null ? FMT_DEC3.format(r._gdl23) : "ND";

      const card = el(
        "div",
        "p-2 bg-subtle b-subtle br-sm d-flex flex-col gap-1 min-w-0",
        el(
          "div",
          "d-flex jc-between ai-start gap-1",
          el(
            "div",
            "min-w-0",
            el("strong", "d-block fs-sm lh-tight wrap-any", cityLabel),
            el("small", "fs-xs c-muted", `${countryLabel} · ${r.tier}`)
          ),
          removeBtn
        ),
        el(
          "dl",
          "m-0",
          row("População", `${FMT_INT.format(r.census_pop)}`),
          row("Média anual", fmtTemp(r.t_ann)),
          row("Verão / Inverno", `${fmtTemp(r.t_sum_max)} / ${fmtTemp(r.t_win_min)}`),
          row("Ampl. / DTR", `${FMT_DEC1.format(r.delta_t)} / ${FMT_DEC1.format(r.dtr)} °C`),
          row("PIB / cap", gdpText),
          row("IDH GDL-23", gdlText),
          row("Homicídios", homText),
          row("Expec. vida", lifeText)
        )
      );
      frag.append(card);
    }
    dom.compareGrid.replaceChildren(frag);
  }

  function toggleCompare(cityId) {
    const idx = compareIds.indexOf(cityId);
    if (idx >= 0) {
      compareIds.splice(idx, 1);
    } else {
      if (compareIds.length >= MAX_COMPARE) compareIds.shift();
      compareIds.push(cityId);
    }
    for (const r of records) syncCompareButton(r);
    renderCompareTray();
    syncUrlOnly();
  }

  function ensureEmptyCard() {
    if (emptyLi) return emptyLi;
    const btn = el("button", "outline secondary w-auto m-0 mt-3 fs-sm", "Limpar filtros");
    btn.type = "button";
    btn.dataset.action = "reset";

    emptyLi = el(
      "li",
      "list-none m-0 p-0 span-full",
      el(
        "article",
        "m-0 p-3 ta-center",
        el("p", "m-0 fs-sm", "Nenhuma jurisdição atende aos filtros selecionados."),
        btn
      )
    );
    emptyLi.hidden = true;
    return emptyLi;
  }

  function renderErrorCard(title, detail, canRetry) {
    const body = [
      el("p", "m-0 mb-1 fs-sm fw-600", title),
      el("p", "m-0 fs-sm c-muted wrap-any", detail)
    ];
    if (canRetry) {
      const btn = el("button", "outline secondary w-auto m-0 mt-3 fs-sm", "Tentar novamente");
      btn.type = "button";
      btn.dataset.action = "retry";
      body.push(btn);
    }
    const errLi = el("li", "list-none m-0 p-0 span-full", el("article", "m-0 p-3", ...body));
    errLi.firstElementChild.setAttribute("role", "alert");
    dom.cards.replaceChildren(errLi);
  }

  function readUrlState() {
    const p = new URLSearchParams(window.location.search);
    if (p.has("tier")) dom.tier.value = normalizeTierParam(p.get("tier"));
    if (p.has("country")) {
      const c = p.get("country");
      dom.country.value = VALID_COUNTRIES.has(c) ? c : "ALL";
    }
    if (p.has("sort")) {
      const s = p.get("sort");
      dom.sort.value = VALID_SORTS.has(s) ? s : "pop_desc";
    }
    if (p.has("q")) dom.q.value = p.get("q") || "";
    if (p.get("metro") === "1") dom.metroDedup.checked = true;
    if (p.has("compare")) {
      compareIds = (p.get("compare") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, MAX_COMPARE);
    }
  }

  function syncUrlOnly() {
    const tier = dom.tier.value;
    const country = dom.country.value;
    const sort = dom.sort.value;
    const rawQ = dom.q.value.trim();
    const metro = dom.metroDedup.checked;

    const p = new URLSearchParams();
    if (tier !== "ALL") p.set("tier", tier);
    if (country !== "ALL") p.set("country", country);
    if (sort !== "pop_desc") p.set("sort", sort);
    if (metro) p.set("metro", "1");
    if (rawQ) p.set("q", rawQ);
    if (compareIds.length) p.set("compare", compareIds.join(","));
    const qs = p.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    try {
      window.history.replaceState(null, "", nextUrl);
    } catch (_) {
      // Ignored in restricted origins
    }
  }

  function updateKPIs() {
    let t1 = 0;
    let t2 = 0;
    const metros = new Set();
    for (const r of records) {
      if (r.tier === "Tier 1") t1++;
      else if (r.tier === "Tier 2") t2++;
      metros.add(r._metroKey);
    }
    dom.kpiTier1.textContent = FMT_INT.format(t1);
    dom.kpiTier2.textContent = FMT_INT.format(t2);
    dom.kpiQual.textContent = FMT_INT.format(records.length);
  }

  function syncFxNote() {
    if (!dom.fxNote) return;
    dom.fxNote.replaceChildren(
      el("strong", "", "Câmbio e PPC (PIB / Capita): "),
      document.createTextNode("Valores em moeda local ("),
      el("code", "", "BRL"),
      document.createTextNode(", "),
      el("code", "", "ARS"),
      document.createTextNode(
        `) convertidos para dólar americano na interface com taxas oficiais vigentes em ${fmtDatePt(fxAsOfIso)} ` +
        `(1 US$ = R$ ${FMT_DEC4.format(fxPerUsd.BRL)} BCB PTAX · 1 US$ = ARS ${FMT_DEC2.format(fxPerUsd.ARS)} BCRA Com. A 3500). ` +
        `A estimativa ~PPC aplica multiplicadores nacionais do Banco Mundial 2025 ` +
        `(UY ${FMT_DEC2.format(pppFactor.Uruguay)}× · CL ${FMT_DEC2.format(pppFactor.Chile)}× · AR/BR ${FMT_DEC2.format(pppFactor.Brazil)}×). ` +
        `Apenas jurisdições com PIB per capita nominal \u2265 US$ 10.000 são mantidas.`
      )
    );
  }

  function matchesFilters(r, tier, country, terms) {
    if (tier !== "ALL" && r.tier !== tier) return false;
    if (country !== "ALL" && r.country !== country) return false;
    if (terms.length && !terms.every((tok) => r._hay.includes(tok))) return false;
    return true;
  }

  function renderVisibleWindow(filtered, showTierChip) {
    const frag = document.createDocumentFragment();
    const emptyNode = ensureEmptyCard();

    if (!filtered.length) {
      emptyNode.hidden = false;
      frag.append(emptyNode);
      dom.cards.replaceChildren(frag);
      dom.loadMoreWrap.hidden = true;
      return;
    }

    emptyNode.hidden = true;
    const slice = filtered.slice(0, renderedLimit);
    for (const r of slice) {
      const li = r._li || buildCityCard(r);
      li.hidden = false;
      r._tierChip.hidden = !showTierChip;
      r._tierChip.setAttribute("aria-hidden", String(!showTierChip));
      frag.append(li);
    }
    dom.cards.replaceChildren(frag);

    const remaining = filtered.length - slice.length;
    dom.loadMoreWrap.hidden = remaining <= 0;
    if (remaining > 0) {
      dom.loadMoreBtn.textContent = `Mostrar mais (${FMT_INT.format(remaining)} restantes)`;
    }
  }

  function render(resetBatch = true) {
    if (!isLoaded) return;
    if (resetBatch) renderedLimit = INITIAL_BATCH;

    const tier = dom.tier.value;
    const country = dom.country.value;
    const sortKey = dom.sort.value;
    const metroOnly = dom.metroDedup.checked;
    const rawQ = dom.q.value.trim();
    const terms = rawQ ? asciiFold(rawQ).split(/\s+/).filter(Boolean) : [];
    const showTierChip = tier === "ALL";
    const isDefault = tier === "ALL" && country === "ALL" && sortKey === "pop_desc" && !metroOnly && !rawQ;

    syncUrlOnly();
    dom.resetBtn.hidden = isDefault;

    const noticeText = SORT_NOTICES[sortKey] || "";
    dom.sortNotice.hidden = !noticeText;
    dom.sortNotice.textContent = noticeText;

    let filtered = records.filter((r) => matchesFilters(r, tier, country, terms));
    filtered.sort(getComparator(sortKey));

    if (metroOnly) {
      const seenMetros = new Set();
      filtered = filtered.filter((r) => {
        if (seenMetros.has(r._metroKey)) return false;
        seenMetros.add(r._metroKey);
        return true;
      });
    }

    lastFiltered = filtered;

    renderVisibleWindow(filtered, showTierChip);

    const noun = filtered.length === 1 ? "jurisdição" : "jurisdições";
    const metroNote = metroOnly ? " (1 por área metropolitana)" : "";
    dom.count.textContent = `Exibindo ${FMT_INT.format(filtered.length)} de ${FMT_INT.format(records.length)} ${noun}${metroNote}`;
  }

  function resetFilters(restoreFocus) {
    if (searchTimer) {
      window.clearTimeout(searchTimer);
      searchTimer = null;
    }
    dom.tier.value = "ALL";
    dom.country.value = "ALL";
    dom.sort.value = "pop_desc";
    dom.metroDedup.checked = false;
    dom.q.value = "";
    render();
    if (restoreFocus) dom.q.focus();
  }

  // OWASP CWE-1236 numeric-safe CSV serializer (preserves negative lat/lon numbers)
  function csvCell(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "number") return Number.isFinite(v) ? String(v) : "";
    let s = String(v);
    if (FORMULA_PREFIX.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function triggerDownload(filename, mimeType, content) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv() {
    if (!lastFiltered.length) return;
    const cols = [
      "country", "province", "city", "metro_name", "metro_pop", "census_pop", "census_year",
      "tier", "koppen", "t_ann", "t_sum_max", "t_win_min", "delta_t", "dtr", "rh_pct", "p_ann_mm", "alt_m",
      "lat", "lon", "ev", "gdp_usd", "gdp_ppp_est", "gdl23", "hom_rate_2025", "hom_src",
      "hom_pure_val", "life_exp", "life_exp_yr", "life_exp_src"
    ];
    const lines = [cols.join(",")];
    for (const r of lastFiltered) {
      lines.push(
        [
          r.country, r.province, r.city, r.metro_name, r.metro_pop, r.census_pop, r.census_year,
          r.tier, r.koppen, r.t_ann, r.t_sum_max, r.t_win_min, r.delta_t, r.dtr, r.rh_pct, r.p_ann_mm, r.alt_m,
          r.lat, r.lon, r.ev, r._gdpUsd, r._gdpPpp, r._gdl23,
          r._homVal, r.hom_rate && r.hom_rate.src, r.hom_rate && r.hom_rate.pure_val,
          r._lifeVal, r.life_exp && r.life_exp.yr, r.life_exp && r.life_exp.src
        ]
          .map(csvCell)
          .join(",")
      );
    }
    triggerDownload("cities-filtered.csv", "text/csv;charset=utf-8", `\uFEFF${lines.join("\r\n")}\r\n`);
  }

  function exportJson() {
    if (!lastFiltered.length) return;
    const clean = lastFiltered.map((r) => {
      const copy = {};
      for (const k of Object.keys(r)) {
        if (!k.startsWith("_")) copy[k] = r[k];
      }
      return copy;
    });
    const out = {
      meta: {
        exported_count: clean.length,
        fx_as_of: fxAsOfIso,
        fx_per_usd: fxPerUsd,
        ppp_factor: pppFactor,
        license: "CC0-1.0"
      },
      cities: clean
    };
    triggerDownload("cities-filtered.json", "application/json;charset=utf-8", `${JSON.stringify(out, null, 2)}\n`);
  }

  async function loadCities() {
    if (activeController) activeController.abort();

    if (window.location.protocol === "file:") {
      dom.cards.classList.remove("min-h-65");
      dom.cards.setAttribute("aria-busy", "false");
      dom.count.textContent = "Acesso local via file:// bloqueado pelo navegador";
      renderErrorCard(
        "Sirva os arquivos por um servidor HTTP local",
        "Por segurança (CORS), navegadores bloqueiam fetch('./cities.json') em file://. Execute 'python3 -m http.server 8000' na pasta do projeto e abra http://localhost:8000.",
        false
      );
      return;
    }

    const controller = new AbortController();
    activeController = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    isLoaded = false;
    dom.cards.setAttribute("aria-busy", "true");
    dom.count.textContent = "Carregando…";

    try {
      const res = await fetch("./cities.json", { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const raw = await res.json();
      let list = raw;
      if (!Array.isArray(raw)) {
        if (!raw || typeof raw !== "object" || !Array.isArray(raw.cities)) {
          throw new Error("Formato JSON inválido (esperado { meta, cities } ou array).");
        }
        if (raw.meta && typeof raw.meta === "object") {
          if (typeof raw.meta.fx_as_of === "string") fxAsOfIso = raw.meta.fx_as_of;
          if (raw.meta.fx_per_usd && typeof raw.meta.fx_per_usd === "object") fxPerUsd = raw.meta.fx_per_usd;
          if (raw.meta.ppp_factor && typeof raw.meta.ppp_factor === "object") pppFactor = raw.meta.ppp_factor;
        }
        list = raw.cities;
      }

      records = prepareRecords(list);
      isLoaded = true;
      dom.cards.replaceChildren();
      syncFxNote();
      updateKPIs();
      renderCompareTray();
      render();
    } catch (err) {
      if (err && err.name === "AbortError" && activeController !== controller) return;
      const reason =
        err && err.name === "AbortError"
          ? "Tempo limite excedido ao buscar ./cities.json."
          : `Falha ao carregar ./cities.json (${err && err.message ? err.message : "erro de rede"}).`;
      dom.count.textContent = "Erro ao carregar os dados";
      renderErrorCard("Não foi possível carregar ./cities.json", reason, true);
    } finally {
      window.clearTimeout(timeoutId);
      if (activeController === controller) {
        dom.cards.classList.remove("min-h-65");
        dom.cards.setAttribute("aria-busy", "false");
        activeController = null;
      }
    }
  }

  function initTheme() {
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");

    const getTheme = () => root.dataset.theme || (mq.matches ? "dark" : "light");
    const syncButton = () => {
      dom.themeToggle.setAttribute("aria-pressed", String(getTheme() === "dark"));
    };

    dom.themeToggle.addEventListener("click", () => {
      root.dataset.theme = getTheme() === "dark" ? "light" : "dark";
      syncButton();
    });

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", () => {
        if (!root.dataset.theme) syncButton();
      });
    }
    syncButton();
  }

  function openGlossaryIfTargeted() {
    if (window.location.hash === "#metodologia" && dom.glossary) {
      dom.glossary.open = true;
    }
  }

  function init() {
    dom.themeToggle = document.getElementById("theme-toggle");
    dom.kpiTier1 = document.getElementById("kpi-tier1");
    dom.kpiTier2 = document.getElementById("kpi-tier2");
    dom.kpiQual = document.getElementById("kpi-qual");
    dom.form = document.getElementById("filter-form");
    dom.tier = document.getElementById("tier");
    dom.country = document.getElementById("country");
    dom.sort = document.getElementById("sort");
    dom.metroDedup = document.getElementById("metro-dedup");
    dom.q = document.getElementById("q");
    dom.exportCsv = document.getElementById("export-csv");
    dom.exportJson = document.getElementById("export-json");
    dom.compareSection = document.getElementById("compare-section");
    dom.compareGrid = document.getElementById("compare-grid");
    dom.clearCompare = document.getElementById("clear-compare");
    dom.count = document.getElementById("count");
    dom.sortNotice = document.getElementById("sort-notice");
    dom.resetBtn = document.getElementById("reset-filters");
    dom.cards = document.getElementById("cards");
    dom.loadMoreWrap = document.getElementById("load-more-wrap");
    dom.loadMoreBtn = document.getElementById("load-more");
    dom.cardTpl = document.getElementById("card-tpl");
    dom.glossary = document.getElementById("metodologia");
    dom.glossaryLink = document.getElementById("open-glossary");
    dom.fxNote = document.getElementById("fx-note");

    initTheme();
    syncFxNote();
    readUrlState();
    openGlossaryIfTargeted();

    dom.tier.addEventListener("change", render);
    dom.country.addEventListener("change", render);
    dom.sort.addEventListener("change", render);
    dom.metroDedup.addEventListener("change", render);
    dom.exportCsv.addEventListener("click", exportCsv);
    dom.exportJson.addEventListener("click", exportJson);

    dom.clearCompare.addEventListener("click", () => {
      compareIds = [];
      for (const r of records) syncCompareButton(r);
      renderCompareTray();
      syncUrlOnly();
    });

    dom.compareGrid.addEventListener("click", (e) => {
      const btn = e.target.closest('button[data-action="uncompare"]');
      if (btn && btn.dataset.cityId) toggleCompare(btn.dataset.cityId);
    });

    dom.q.addEventListener("input", () => {
      if (searchTimer) {
        window.clearTimeout(searchTimer);
        searchTimer = null;
      }
      if (!dom.q.value.trim()) {
        render();
        return;
      }
      searchTimer = window.setTimeout(() => {
        searchTimer = null;
        render();
      }, SEARCH_DEBOUNCE_MS);
    });

    dom.form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (searchTimer) {
        window.clearTimeout(searchTimer);
        searchTimer = null;
      }
      render();
      dom.q.blur();
    });

    dom.resetBtn.addEventListener("click", () => resetFilters(false));

    dom.cards.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      if (btn.dataset.action === "reset") resetFilters(true);
      else if (btn.dataset.action === "retry") loadCities();
      else if (btn.dataset.action === "compare" && btn.dataset.cityId) toggleCompare(btn.dataset.cityId);
    });

    if (dom.glossaryLink) {
      dom.glossaryLink.addEventListener("click", () => {
        if (dom.glossary) dom.glossary.open = true;
      });
    }
    const expandBatch = () => {
      if (!isLoaded || renderedLimit >= lastFiltered.length) return;
      renderedLimit += INITIAL_BATCH;
      renderVisibleWindow(lastFiltered, dom.tier.value === "ALL");
    };

    dom.loadMoreBtn.addEventListener("click", expandBatch);

    if (typeof window.IntersectionObserver === "function") {
      loadMoreObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) expandBatch();
        },
        { rootMargin: "240px 0px" }
      );
      loadMoreObserver.observe(dom.loadMoreWrap);
    }

    window.addEventListener("popstate", () => {
      readUrlState();
      if (isLoaded) {
        for (const r of records) syncCompareButton(r);
        renderCompareTray();
        render(true);
      }
    });

    window.addEventListener("hashchange", openGlossaryIfTargeted);

    loadCities();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
