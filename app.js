(() => {
  "use strict";

  // Taxas de câmbio oficiais (moeda local por 1 US$) — atualize periodicamente aqui.
  const FX_AS_OF = "2026-12-31";
  const FX_PER_USD = {
    USD: 1,
    BRL: 5.6768,   // BCB PTAX venda fechamento 30/12/2026 (vigente 31/12/2026)
    ARS: 1628.80   // BCRA Com. "A" 3500 referência 30/12/2026 (vigente 31/12/2026)
  };

  const COUNTRY_PT = {
    Argentina: "Argentina",
    Brazil: "Brasil",
    Chile: "Chile",
    Uruguay: "Uruguai"
  };

  const PROVINCE_PT = {
    "Ciudad Autónoma": "Cidade Autônoma",
    "Región Metropolitana": "Região Metropolitana"
  };

  const TIER_PT = {
    "Tier 1": "Tier 1",
    "Tier 2": "Tier 2"
  };

  const DESERT_PT = {
    arid_fog: "Árido / Neblina",
    arid: "Árido"
  };

  const CITY_PT = {
    "Montevideo": "Montevidéu"
  };

  const CUR_PT = {
    BRL: "R$",
    USD: "US$",
    ARS: "ARS"
  };

  const VALID_TIERS = new Set(["Tier 1", "Tier 2", "ALL"]);
  const LEGACY_TIERS = { "Tier 2A": "Tier 2", "Tier 2B": "Tier 2" };
  const VALID_COUNTRIES = new Set(["ALL", "Argentina", "Brazil", "Chile", "Uruguay"]);

  const NF_INT = new Intl.NumberFormat("pt-BR");
  const NF_DEC1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const NF_DEC2 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const NF_DEC3 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const NF_FX4 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 4, maximumFractionDigits: 4 });

  const fold = (s) =>
    String(s ?? "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const cmpAscii = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

  const fmtInt = (n) => (n == null ? "ND" : NF_INT.format(Number(n)));
  const fmtDec1 = (v) => (v == null ? "ND" : NF_DEC1.format(Number(v)));
  const fmtTemp = (v) => (v == null ? "ND" : `${fmtDec1(v)} °C`);
  const fmtCoord = (v, posDir, negDir) =>
    v == null ? "ND" : `${NF_FX4.format(Math.abs(Number(v)))}° ${Number(v) < 0 ? negDir : posDir}`;

  function fmtDatePt(isoDate) {
    const parts = String(isoDate).split("-");
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : isoDate;
  }

  let data = [];
  let isLoaded = false;
  let searchTimer = null;
  let activeController = null;
  let dom = null;

  function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const child of children) {
      if (child == null || child === false) continue;
      node.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
    return node;
  }

  function labelTerm(text, title = "") {
    if (!title) return text;
    const abbr = el("abbr", "", text);
    abbr.title = title;
    return abbr;
  }

  function coordsNode(lat, lon) {
    const text =
      lat == null || lon == null
        ? "ND"
        : `${fmtCoord(lat, "N", "S")} · ${fmtCoord(lon, "L", "O")}`;
    const node = el("strong", "fw-600", text);
    if (lat != null && lon != null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lon))) {
      node.title = `${Number(lat).toFixed(4)}, ${Number(lon).toFixed(4)} (WGS 84)`;
    }
    return node;
  }

  function compareCanonical(a, b) {
    return (
      b._pop - a._pop ||
      cmpAscii(a._cityFold, b._cityFold) ||
      cmpAscii(a._countryFold, b._countryFold)
    );
  }

  function formatOriginalCurrency(item) {
    const sym = CUR_PT[item.cur] || item.cur;
    if (item.cur === "ARS" && item.val >= 1_000_000) {
      return `${sym} ${NF_DEC2.format(item.val / 1_000_000)} mi`;
    }
    return `${sym} ${NF_INT.format(item.val)}`;
  }

  function formatGdpItem(item) {
    const rate = FX_PER_USD[item.cur];
    const isConverted = item.cur !== "USD" && Number.isFinite(rate) && rate > 0;
    const usdVal = isConverted ? Math.round(item.val / rate) : item.val;

    const prefix = `[${item.g}] ${item.approx ? "~" : ""}US$ `;
    let text = `${prefix}${NF_INT.format(usdVal)}`;

    const meta = [];
    if (item.src) meta.push(item.src);
    if (item.yr != null) meta.push(String(item.yr));
    if (meta.length) text += ` (${meta.join("; ")})`;
    if (item.skew) text += "*";

    let title = "";
    if (isConverted) {
      const rateFmt = item.cur === "BRL" ? `R$ ${NF_FX4.format(rate)}` : `${item.cur} ${NF_DEC2.format(rate)}`;
      title = `Original: ${formatOriginalCurrency(item)} · câmbio ${fmtDatePt(FX_AS_OF)} (1 US$ = ${rateFmt})`;
    }

    return { text, title };
  }

  function formatHdiItem(item) {
    return `[${item.g}] ${item.scale} ${NF_DEC3.format(item.val)}`;
  }

  function syncFxNote() {
    if (!dom.fxNote) return;
    dom.fxNote.textContent =
      `taxas oficiais vigentes em ${fmtDatePt(FX_AS_OF)} ` +
      `(1 US$ = R$ ${NF_FX4.format(FX_PER_USD.BRL)} BCB PTAX · ` +
      `1 US$ = ARS ${NF_DEC2.format(FX_PER_USD.ARS)} BCRA Com. A 3500)`;
  }

  function metricBox(labelNode, contentNodes, extraClass = "") {
    const box = el(
      "div",
      `m-0 p-2 r-1 bg-subtle min-w-0${extraClass ? ` ${extraClass}` : ""}`,
      el("dt", "fs-xs muted tt-upper ls-wide mb-1", labelNode)
    );
    const dd = el("dd", "m-0 fs-sm lh-snug tabular wrap-any", ...contentNodes);
    box.append(dd);
    return box;
  }

  function buildCard(r, selectedTier) {
    const cityLabel = CITY_PT[r.city] || r.city;
    const provinceLabel = PROVINCE_PT[r.province] || r.province;
    const countryLabel = COUNTRY_PT[r.country] || r.country;
    const desertLabel = r.desert_tag ? DESERT_PT[r.desert_tag] || "" : "";

    const badges = [];
    if (selectedTier === "ALL") {
      badges.push(el("kbd", "fs-xs nowrap", TIER_PT[r.tier] || r.tier));
    }
    if (desertLabel) {
      badges.push(el("span", "chip nowrap", desertLabel));
    }

    const header = el(
      "header",
      "d-flex jc-between items-start gap-2",
      el(
        "div",
        "min-w-0",
        el("h3", "m-0 fs-lg lh-tight wrap-any", cityLabel),
        el("p", "m-0 mt-1 fs-sm muted lh-snug wrap-any", `${provinceLabel} · ${countryLabel}`)
      ),
      badges.length ? el("div", "d-flex flex-wrap gap-1 shrink-0", ...badges) : null
    );

    const varLine =
      r.delta_t == null && r.dtr == null
        ? "ND"
        : `${fmtDec1(r.delta_t)} / ${fmtDec1(r.dtr)} °C`;
    const rhLine = r.rh_pct != null ? `${fmtDec1(r.rh_pct)}%` : "ND";

    const gdpNodes = [];
    (r.gdp_pc || []).forEach((item, idx) => {
      if (idx > 0) gdpNodes.push(document.createElement("br"));
      const { text, title } = formatGdpItem(item);
      if (title) {
        const span = el("span", "", text);
        span.title = title;
        gdpNodes.push(span);
      } else {
        gdpNodes.push(document.createTextNode(text));
      }
    });
    if (!gdpNodes.length) gdpNodes.push(document.createTextNode("ND"));

    const hdiNodes = [];
    (r.hdi || []).forEach((item, idx) => {
      if (idx > 0) hdiNodes.push(document.createElement("br"));
      hdiNodes.push(document.createTextNode(formatHdiItem(item)));
    });
    if (!hdiNodes.length) hdiNodes.push(document.createTextNode("ND"));

    const dl = el(
      "dl",
      "d-grid cols-2 gap-2 m-0",
      metricBox("População", [
        el("strong", "fw-600", fmtInt(r.census_pop)),
        document.createTextNode(" "),
        el("span", "fs-xs fw-500 muted", `(${r.census_year})`)
      ]),
      metricBox(
        labelTerm("Altitude", "Metadado ambiental informativo (sem filtro)"),
        [el("strong", "fw-600", `${fmtInt(r.alt_m)} m`)]
      ),
      metricBox("Coordenadas (WGS 84)", [coordsNode(r.lat, r.lon)], "span-full"),
      metricBox(
        "Clima · Média Anual",
        [
          el(
            "span",
            "d-flex flex-wrap items-center gap-1",
            el("code", "", r.koppen),
            el("strong", "fw-600", fmtTemp(r.t_ann)),
            el("kbd", "fs-xs", r.ev)
          )
        ],
        "span-full"
      ),
      metricBox(
        labelTerm("Máx. Verão", "Média das máximas diárias de verão (jan–mar)"),
        [el("strong", "fw-600", fmtTemp(r.t_sum_max))]
      ),
      metricBox(
        labelTerm("Mín. Inverno", "Média das mínimas diárias de inverno (jun–ago)"),
        [el("strong", "fw-600", fmtTemp(r.t_win_min))]
      ),
      metricBox(
        labelTerm("Ampl. / DTR", "Amplitude sazonal / Amplitude térmica diária no mês mais quente"),
        [el("strong", "fw-600", varLine)]
      ),
      metricBox(
        labelTerm("Umidade", "Umidade relativa média anual (metadado informativo, sem filtro)"),
        [el("strong", "fw-600", rhLine)]
      ),
      metricBox("PIB / Capita (US$)", gdpNodes, "span-full"),
      metricBox("IDH (Escala)", hdiNodes, "span-full")
    );

    const body = el(
      "div",
      "d-flex flex-col flex-1 jc-between",
      dl,
      r.notes ? el("p", "m-0 bt-1 pt-2 mt-2 fs-xs muted lh-snug wrap-any", r.notes) : null
    );

    return el(
      "li",
      "list-none m-0 p-0",
      el("article", "d-flex flex-col m-0 h-full card-perf", header, body)
    );
  }

  // Zero-FOUC theming: initial paint follows OS prefers-color-scheme via light-dark();
  // #theme-toggle acts as a WCAG 2.5.3 compliant toggle ("Modo escuro" + aria-pressed).
  function initThemeToggle() {
    const root = document.documentElement;
    const btn = dom.themeToggle;
    if (!btn) return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");

    const updateBtn = () => {
      const current = root.getAttribute("data-theme") || (mq.matches ? "dark" : "light");
      btn.setAttribute("aria-pressed", String(current === "dark"));
    };

    btn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || (mq.matches ? "dark" : "light");
      root.setAttribute("data-theme", current === "dark" ? "light" : "dark");
      updateBtn();
    });

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", () => {
        if (!root.getAttribute("data-theme")) updateBtn();
      });
    }

    updateBtn();
  }

  function readUrlState() {
    const p = new URLSearchParams(window.location.search);
    const rawTier = p.get("tier");
    const tier = rawTier && LEGACY_TIERS[rawTier] ? LEGACY_TIERS[rawTier] : rawTier;
    const country = p.get("country");
    const q = p.get("q");
    if (tier && VALID_TIERS.has(tier)) dom.tier.value = tier;
    if (country && VALID_COUNTRIES.has(country)) dom.country.value = country;
    if (q) dom.q.value = q;
  }

  function writeUrlState(tier, country, q) {
    const p = new URLSearchParams();
    if (tier !== "Tier 1") p.set("tier", tier);
    if (country !== "ALL") p.set("country", country);
    if (q) p.set("q", q);
    const qs = p.toString();
    const hash = window.location.hash || "";
    try {
      window.history.replaceState(null, "", qs ? `?${qs}${hash}` : `${window.location.pathname}${hash}`);
    } catch (_) {}
  }

  function prepareRecords(rawList) {
    return rawList
      .filter((r) => r && typeof r === "object" && typeof r.city === "string" && typeof r.census_pop === "number" && Number.isFinite(r.census_pop))
      .map((r) => {
        const desertLabel = r.desert_tag ? DESERT_PT[r.desert_tag] || "" : "";
        const tierLabel = TIER_PT[r.tier] || r.tier || "";
        const gdpSrc = Array.isArray(r.gdp_pc) ? r.gdp_pc.map((g) => g.src || "").join(" ") : "";
        return {
          ...r,
          _pop: r.census_pop,
          _cityFold: fold(r.city),
          _countryFold: fold(r.country),
          _hay: fold(
            `${r.city} ${CITY_PT[r.city] || ""} ${r.province} ${PROVINCE_PT[r.province] || ""} ${r.country} ${COUNTRY_PT[r.country] || ""} ${r.koppen} ${desertLabel} ${r.tier} ${tierLabel} ${r.ev || ""} ${gdpSrc} ${r.notes || ""}`
          )
        };
      })
      .sort(compareCanonical);
  }

  function updateKPIs() {
    const tier1 = data.filter((r) => r.tier === "Tier 1").length;
    const tier2 = data.filter((r) => r.tier === "Tier 2").length;
    dom.kpiTier1.textContent = fmtInt(tier1);
    dom.kpiTier2.textContent = fmtInt(tier2);
    dom.kpiLoaded.textContent = fmtInt(data.length);
  }

  function resetFilters(restoreFocus = false) {
    window.clearTimeout(searchTimer);
    dom.tier.value = "Tier 1";
    dom.country.value = "ALL";
    dom.q.value = "";
    render();
    if (restoreFocus) {
      dom.q.focus();
    }
  }

  function render() {
    if (!isLoaded) return;

    const tier = dom.tier.value;
    const country = dom.country.value;
    const rawQ = dom.q.value.trim();
    const terms = fold(rawQ).split(/\s+/).filter(Boolean);

    writeUrlState(tier, country, rawQ);

    const isFiltered = tier !== "Tier 1" || country !== "ALL" || rawQ !== "";
    dom.resetFilters.hidden = !isFiltered;

    const list = data.filter((r) => {
      if (country !== "ALL" && r.country !== country) return false;
      if (tier !== "ALL" && r.tier !== tier) return false;
      if (terms.length && !terms.every((tok) => r._hay.includes(tok))) return false;
      return true;
    });

    dom.count.textContent =
      `Exibindo ${fmtInt(list.length)} de ${fmtInt(data.length)} ${list.length === 1 ? "jurisdição" : "jurisdições"}`;

    const frag = document.createDocumentFragment();

    if (!list.length) {
      const resetBtn = el("button", "outline secondary w-auto mt-2 mb-0 fs-sm", "Limpar filtros");
      resetBtn.type = "button";
      resetBtn.addEventListener("click", () => resetFilters(true));
      frag.append(
        el(
          "li",
          "list-none span-full m-0 p-0",
          el(
            "article",
            "tc muted m-0",
            el("p", "m-0", "Nenhum resultado para os filtros selecionados."),
            resetBtn
          )
        )
      );
      dom.cards.replaceChildren(frag);
      return;
    }

    for (const r of list) {
      frag.append(buildCard(r, tier));
    }
    dom.cards.replaceChildren(frag);
  }

  async function loadCities() {
    if (activeController) activeController.abort();
    const controller = new AbortController();
    activeController = controller;

    isLoaded = false;
    dom.cards.setAttribute("aria-busy", "true");
    dom.count.textContent = "Carregando…";

    try {
      const response = await fetch("./cities.json", { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (!Array.isArray(payload)) throw new Error("Formato JSON inválido");
      data = prepareRecords(payload);
      isLoaded = true;
      updateKPIs();
      render();
    } catch (err) {
      if (err && err.name === "AbortError") return;
      const isFileProto = window.location.protocol === "file:";
      dom.count.textContent = `Erro ao carregar ./cities.json (${err.message})`;

      const retryBtn = el("button", "outline secondary w-auto mt-2 mb-0 fs-sm", "Tentar novamente");
      retryBtn.type = "button";
      retryBtn.addEventListener("click", loadCities);

      const hint = isFileProto
        ? el(
            "p",
            "mb-0 mt-1",
            "Navegadores bloqueiam Fetch via protocolo file://. Sirva a raiz via HTTP local: ",
            el("code", "", "python3 -m http.server 8000")
          )
        : el(
            "p",
            "mb-0 mt-1",
            "Verifique sua conexão ou sirva a raiz via HTTP local: ",
            el("code", "", "python3 -m http.server 8000")
          );

      const alertCard = el(
        "li",
        "list-none span-full m-0 p-0",
        el(
          "article",
          "m-0",
          el("strong", "", "Não foi possível carregar ", el("code", "", "./cities.json"), "."),
          hint,
          retryBtn
        )
      );
      dom.cards.replaceChildren(alertCard);
    } finally {
      if (activeController === controller) {
        dom.cards.setAttribute("aria-busy", "false");
        activeController = null;
      }
    }
  }

  function init() {
    dom = {
      cards: document.getElementById("cards"),
      count: document.getElementById("count"),
      country: document.getElementById("country"),
      filterForm: document.getElementById("filter-form"),
      fxNote: document.getElementById("fx-note"),
      kpiLoaded: document.getElementById("kpi-loaded"),
      kpiTier1: document.getElementById("kpi-tier1"),
      kpiTier2: document.getElementById("kpi-tier2"),
      q: document.getElementById("q"),
      resetFilters: document.getElementById("reset-filters"),
      themeToggle: document.getElementById("theme-toggle"),
      tier: document.getElementById("tier")
    };

    initThemeToggle();
    syncFxNote();
    readUrlState();

    dom.filterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      window.clearTimeout(searchTimer);
      render();
      if (document.activeElement === dom.q) {
        dom.q.blur();
      }
    });

    dom.tier.addEventListener("change", render);
    dom.country.addEventListener("change", render);
    dom.resetFilters.addEventListener("click", () => resetFilters(false));

    dom.q.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      if (!dom.q.value.trim()) {
        render();
        return;
      }
      searchTimer = window.setTimeout(render, 120);
    });

    loadCities();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
