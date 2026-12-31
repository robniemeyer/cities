(() => {
  "use strict";

  // Official closing FX rates in effect on 2026-12-31 (single periodic update point)
  const FX_AS_OF_LABEL = "31/12/2026";
  const FX_PER_USD = Object.freeze({
    USD: 1,
    BRL: 5.6768,   // BCB PTAX closing sell (2026-12-30, in effect 2026-12-31)
    ARS: 1628.80   // BCRA Com. "A" 3500 reference (2026-12-30, in effect 2026-12-31)
  });

  const FETCH_TIMEOUT_MS = 10000;
  const SEARCH_DEBOUNCE_MS = 120;

  const VALID_TIERS = new Set(["Tier 1", "Tier 2", "ALL"]);
  const VALID_COUNTRIES = new Set(["ALL", "Argentina", "Brazil", "Chile", "Uruguay"]);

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
  let isLoaded = false;
  let allMounted = false;
  let emptyLi = null;
  let searchTimer = null;
  let activeController = null;

  const asciiFold = (s) =>
    String(s ?? "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const cmpAscii = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

  // Persistent sort: ORDER BY census_pop DESC, ascii_fold(city) ASC, ascii_fold(country) ASC
  const compareCanonical = (a, b) =>
    (b.census_pop - a.census_pop) ||
    cmpAscii(a._cityFold, b._cityFold) ||
    cmpAscii(a._countryFold, b._countryFold);

  const fmtTemp = (v) => (typeof v === "number" && Number.isFinite(v) ? `${FMT_DEC1.format(v)}\u00a0°C` : "ND");
  const fmtRh = (v) => (typeof v === "number" && Number.isFinite(v) ? `${FMT_DEC1.format(v)}%` : "ND");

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
    return VALID_TIERS.has(raw) ? raw : "Tier 1";
  }

  function buildSearchHaystack(r) {
    const desertLabel = r.desert_tag ? DESERT_PT[r.desert_tag] || "" : "";
    const gdpSrc = r.gdp_pc.map((g) => g.src || "").join(" ");
    const hdiScales = r.hdi.map((h) => h.scale || "").join(" ");
    const homSrc = r.hom_rate && r.hom_rate.src ? r.hom_rate.src : "";
    const lifeSrc = r.life_exp && r.life_exp.src ? r.life_exp.src : "";
    return asciiFold(
      [
        r.city,
        CITY_PT[r.city] || "",
        r.province,
        PROVINCE_PT[r.province] || "",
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
    return raw
      .filter(isValidRecord)
      .map((r) => ({
        ...r,
        _cityFold: asciiFold(r.city),
        _countryFold: asciiFold(r.country),
        _hay: buildSearchHaystack(r),
        _hasDesert: Boolean(r.desert_tag && DESERT_PT[r.desert_tag]),
        _li: null,
        _badges: null,
        _tierChip: null
      }))
      .sort(compareCanonical);
  }

  function formatNativeCurrency(cur, val) {
    if (cur === "BRL") return FMT_BRL.format(Math.round(val));
    if (cur === "ARS") {
      return val >= 1e6 ? `ARS\u00a0${FMT_DEC2.format(val / 1e6)}\u00a0mi` : `ARS\u00a0${FMT_INT.format(Math.round(val))}`;
    }
    return `${cur}\u00a0${FMT_INT.format(Math.round(val))}`;
  }

  function populateGdp(dd, items) {
    if (!items.length) {
      dd.textContent = "ND";
      return;
    }
    const frag = document.createDocumentFragment();
    items.forEach((item, idx) => {
      const rate = FX_PER_USD[item.cur];
      const hasVal = typeof item.val === "number" && Number.isFinite(item.val) && typeof rate === "number";
      const line = el("span", idx < items.length - 1 ? "d-block mb-1" : "d-block");

      if (!hasVal) {
        line.textContent = "ND";
      } else {
        const usd = Math.round(item.val / rate);
        const prefix = item.approx ? "~" : "";
        const skew = item.skew ? "*" : "";
        const yrText = item.yr ? ` (${item.yr})` : "";
        const srcText = item.src ? ` · ${item.src}` : "";
        line.append(
          document.createTextNode(`[${item.g}] ${prefix}${FMT_USD.format(usd)}${yrText}${skew}${srcText}`)
        );
        if (item.cur !== "USD") {
          line.append(
            el("small", "fs-xs c-muted", ` · orig. ${formatNativeCurrency(item.cur, item.val)}`)
          );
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
    if (item.src) {
      nodes.push(el("small", "d-block fs-xs c-muted", item.src));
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
    if (item.src) {
      nodes.push(el("small", "d-block fs-xs c-muted", item.src));
    }
    dd.replaceChildren(...nodes);
  }

  function syncCardBadges(r, showTierChip) {
    r._tierChip.hidden = !showTierChip;
    r._tierChip.setAttribute("aria-hidden", String(!showTierChip));
    const hasAnyBadge = showTierChip || r._hasDesert;
    r._badges.hidden = !hasAnyBadge;
    r._badges.setAttribute("aria-hidden", String(!hasAnyBadge));
  }

  function buildCityCard(r) {
    const frag = document.importNode(dom.cardTpl.content, true);
    const li = frag.firstElementChild;
    const article = li.firstElementChild;
    const q = (field) => li.querySelector(`[data-field="${field}"]`);

    if (r.tier === "Tier 1") {
      article.classList.add("b-accent-t1");
    }

    const cityLabel = CITY_PT[r.city] || r.city;
    const provLabel = PROVINCE_PT[r.province] || r.province;
    const countryLabel = COUNTRY_PT[r.country] || r.country;

    q("city").textContent = cityLabel;
    q("location").textContent = `${provLabel} · ${countryLabel}`;

    r._badges = q("badges");
    const tierChip = q("tier-chip");
    tierChip.textContent = r.tier;
    if (r.tier === "Tier 1") tierChip.classList.add("chip-t1");
    r._tierChip = tierChip;

    const desertChip = q("desert-chip");
    if (r._hasDesert) {
      desertChip.textContent = DESERT_PT[r.desert_tag];
    } else {
      // Remove unused node completely so content-visibility: auto never exposes hidden children to AT
      desertChip.remove();
    }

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
    q("rh").textContent = fmtRh(r.rh_pct);

    populateGdp(q("gdp"), r.gdp_pc);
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
    if (p.has("q")) dom.q.value = p.get("q") || "";
  }

  function writeUrlState(tier, country, rawQ) {
    const p = new URLSearchParams();
    if (tier !== "Tier 1") p.set("tier", tier);
    if (country !== "ALL") p.set("country", country);
    if (rawQ) p.set("q", rawQ);
    const qs = p.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    try {
      window.history.replaceState(null, "", nextUrl);
    } catch (_) {
      // Ignored in restricted origins (e.g., sandboxed previews)
    }
  }

  function updateKPIs() {
    let t1 = 0;
    let t2 = 0;
    for (const r of records) {
      if (r.tier === "Tier 1") t1++;
      else if (r.tier === "Tier 2") t2++;
    }
    dom.kpiTier1.textContent = FMT_INT.format(t1);
    dom.kpiTier2.textContent = FMT_INT.format(t2);
    dom.kpiQual.textContent = FMT_INT.format(records.length);
  }

  function syncFxNote() {
    if (!dom.fxNote) return;
    dom.fxNote.replaceChildren(
      el("strong", "", "Câmbio (PIB / Capita): "),
      document.createTextNode("Valores em moeda local ("),
      el("code", "", "BRL"),
      document.createTextNode(", "),
      el("code", "", "ARS"),
      document.createTextNode(
        `) convertidos para dólar americano na interface com taxas oficiais vigentes em ${FX_AS_OF_LABEL} ` +
        `(1 US$ = R$ ${FMT_DEC4.format(FX_PER_USD.BRL)} BCB PTAX · 1 US$ = ARS ${FMT_DEC2.format(FX_PER_USD.ARS)} BCRA Com. A 3500). ` +
        `Apenas jurisdições com PIB per capita \u2265 US$ 10.000 são mantidas.`
      )
    );
  }

  function matchesFilters(r, tier, country, terms) {
    if (tier !== "ALL" && r.tier !== tier) return false;
    if (country !== "ALL" && r.country !== country) return false;
    if (terms.length && !terms.every((tok) => r._hay.includes(tok))) return false;
    return true;
  }

  function render() {
    if (!isLoaded) return;

    const tier = dom.tier.value;
    const country = dom.country.value;
    const rawQ = dom.q.value.trim();
    const terms = rawQ ? asciiFold(rawQ).split(/\s+/).filter(Boolean) : [];
    const showTierChip = tier === "ALL";
    const isDefault = tier === "Tier 1" && country === "ALL" && !rawQ;

    writeUrlState(tier, country, rawQ);
    dom.resetBtn.hidden = isDefault;

    const matchFlags = new Array(records.length);
    let matchCount = 0;
    let needsFullMount = false;

    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      const ok = matchesFilters(r, tier, country, terms);
      matchFlags[i] = ok;
      if (ok) {
        matchCount++;
        if (!r._li) needsFullMount = true;
      }
    }

    const emptyNode = ensureEmptyCard();

    if (!allMounted && dom.cards.childElementCount === 0 && !needsFullMount) {
      emptyNode.hidden = false;
      dom.cards.replaceChildren(emptyNode);
    } else if (!allMounted && dom.cards.childElementCount === 0 && tier === "Tier 1") {
      // Initial LCP optimization: mount only default Tier 1 cards (~500 DOM nodes total)
      const frag = document.createDocumentFragment();
      for (let i = 0; i < records.length; i++) {
        const r = records[i];
        if (r.tier === "Tier 1") {
          const li = buildCityCard(r);
          li.hidden = !matchFlags[i];
          syncCardBadges(r, false);
          frag.append(li);
        }
      }
      emptyNode.hidden = matchCount > 0;
      frag.append(emptyNode);
      dom.cards.replaceChildren(frag);
    } else if (!allMounted && needsFullMount) {
      // First expansion to Tier 2 / Todas: lazy-build remaining cards once in canonical ORDER BY
      const frag = document.createDocumentFragment();
      for (let i = 0; i < records.length; i++) {
        const r = records[i];
        const li = r._li || buildCityCard(r);
        li.hidden = !matchFlags[i];
        syncCardBadges(r, showTierChip);
        frag.append(li);
      }
      emptyNode.hidden = matchCount > 0;
      frag.append(emptyNode);
      dom.cards.replaceChildren(frag);
      allMounted = true;
    } else {
      // Fast O(45) path: zero DOM allocations, zero Intl calls, zero GC pressure
      for (let i = 0; i < records.length; i++) {
        const r = records[i];
        if (!r._li) continue;
        r._li.hidden = !matchFlags[i];
        syncCardBadges(r, showTierChip);
      }
      emptyNode.hidden = matchCount > 0;
    }

    const noun = matchCount === 1 ? "jurisdição" : "jurisdições";
    dom.count.textContent = `Exibindo ${FMT_INT.format(matchCount)} de ${FMT_INT.format(records.length)} ${noun}`;
  }

  function resetFilters(restoreFocus) {
    if (searchTimer) {
      window.clearTimeout(searchTimer);
      searchTimer = null;
    }
    dom.tier.value = "Tier 1";
    dom.country.value = "ALL";
    dom.q.value = "";
    render();
    if (restoreFocus) dom.q.focus();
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
      // No custom headers: avoids Firefox Accept-header preload mismatch
      const res = await fetch("./cities.json", { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const raw = await res.json();
      if (!Array.isArray(raw)) throw new Error("Formato JSON inválido (esperado array).");

      records = prepareRecords(raw);
      allMounted = false;
      isLoaded = true;
      dom.cards.replaceChildren();
      updateKPIs();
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
    // Follows OS prefers-color-scheme on initial paint (zero inline JS, zero FOUC);
    // button toggles theme cleanly within the session.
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
    dom.q = document.getElementById("q");
    dom.count = document.getElementById("count");
    dom.resetBtn = document.getElementById("reset-filters");
    dom.cards = document.getElementById("cards");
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

    // Delegated handler for dynamically rendered empty-state and error-card actions
    dom.cards.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      if (btn.dataset.action === "reset") resetFilters(true);
      else if (btn.dataset.action === "retry") loadCities();
    });

    if (dom.glossaryLink) {
      dom.glossaryLink.addEventListener("click", () => {
        if (dom.glossary) dom.glossary.open = true;
      });
    }
    window.addEventListener("hashchange", openGlossaryIfTargeted);

    loadCities();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
