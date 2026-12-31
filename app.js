(() => {
  "use strict";

  // Restaura o tema salvo imediatamente
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.setAttribute("data-theme", saved);
    }
  } catch (_) {}

  const COUNTRY_PT = {
    Argentina: "Argentina",
    Brazil: "Brasil",
    Chile: "Chile",
    Paraguay: "Paraguai",
    Uruguay: "Uruguai"
  };

  const TIER_PT = {
    "Tier 1": "Tier 1",
    "Tier 2A": "Tier 2A",
    "Tier 2B": "Tier 2B",
    Watchlist: "Radar",
    Unverified: "Não verificada",
    Excluded: "Excluída"
  };

  const CITY_PT = {
    "Asunción": "Assunção",
    "Montevideo": "Montevidéu"
  };

  const GRAN_TITLE = {
    M: "Municipal / Comunal",
    R: "Regional",
    P: "Provincial",
    N: "Nacional"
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

  const fmtInt = (n) => Number(n).toLocaleString("pt-BR");

  const fmtDec = (v) =>
    v === "" || v == null
      ? "—"
      : Number(v).toLocaleString("pt-BR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1
        });

  // Converte notação canônica (inglês/ISO) para pt-BR em passagem única
  function fmtSocioPt(str) {
    const localized = esc(str)
      .replace(/\bBRL\b/g, "R$")
      .replace(/\bUSD\b/g, "US$")
      .replace(/\bPPP\b/g, "PPC")
      .replace(/\d+(?:,\d{3})+(?:\.\d+)?|\d+\.\d+/g, (m) =>
        m.replace(/,/g, "\x00").replace(/\./g, ",").replace(/\x00/g, ".")
      )
      .replace(/(\d,\d+)M\b/g, "$1 mi");

    return localized
      .replace(/\[([MRPN])\]/g, (_, g) =>
        `<code title="${esc(GRAN_TITLE[g] || g)}">${g}</code>`
      )
      .replace(/ · (?=<code )/g, "<br>");
  }

  function parseCSV(text) {
    const clean = text.replace(/^\uFEFF/, "");
    const out = [];
    let row = [];
    let cell = "";
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const next = clean[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && next === "\n") i++;
        if (row.length || cell) {
          row.push(cell);
          out.push(row);
          row = [];
          cell = "";
        }
      } else {
        cell += ch;
      }
    }

    if (row.length || cell) {
      row.push(cell);
      out.push(row);
    }

    const [headers, ...body] = out;
    return body
      .filter((r) => r.some((v) => v.trim() !== ""))
      .map((r) =>
        Object.fromEntries(headers.map((h, i) => [h.trim(), (r[i] ?? "").trim()]))
      );
  }

  let data = [];

  function activeTier(r, use2026) {
    if (!use2026) return r.tier;
    if (r.climate_tier === "Excluded") return "Excluded";
    const pop = Number(r.est_2026_pop || r.census_pop);
    return pop > 200000 ? r.climate_tier : r.tier;
  }

  function render() {
    const tier = document.getElementById("tier").value;
    const country = document.getElementById("country").value;
    const q = fold(document.getElementById("q").value.trim());
    const noFog = document.getElementById("no-fog").checked;
    const use2026 = document.getElementById("est-2026").checked;

    const list = data
      .filter((r) => {
        const t = activeTier(r, use2026);
        if (country !== "ALL" && r.country !== country) return false;
        if (noFog && r.arid_fog === "true") return false;
        if (tier !== "ALL" && t !== tier) return false;
        if (q) {
          const hay = fold(
            `${r.city} ${CITY_PT[r.city] || ""} ${r.country} ${COUNTRY_PT[r.country] || ""} ${r.koppen} ${r.notes}`
          );
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          a.country.localeCompare(b.country, "en") ||
          Number(b.census_pop) - Number(a.census_pop) ||
          fold(a.city).localeCompare(fold(b.city), "en")
      );

    document.getElementById("count").textContent =
      `Exibindo ${list.length} ${list.length === 1 ? "jurisdição" : "jurisdições"}`;

    const tbody = document.getElementById("rows");
    if (!list.length) {
      tbody.innerHTML =
        '<tr><td colspan="9">Nenhuma jurisdição atende aos filtros selecionados.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map((r) => {
        const t = activeTier(r, use2026);
        const fog = r.arid_fog === "true" ? " <mark>Árido-Neblina</mark>" : "";
        const badge = tier === "ALL" ? ` <kbd>${esc(TIER_PT[t] || t)}</kbd>` : "";
        const noteHtml = r.notes ? `<br /><small>${esc(r.notes)}</small>` : "";
        const pop26 =
          use2026 && r.est_2026_pop
            ? `<br /><small>Est. 2026: <strong>${fmtInt(r.est_2026_pop)}</strong></small>`
            : "";

        return `
          <tr>
            <td>${esc(COUNTRY_PT[r.country] || r.country)}</td>
            <td><strong>${esc(CITY_PT[r.city] || r.city)}</strong>${fog}${badge}${noteHtml}</td>
            <td>${fmtInt(r.census_pop)} <small>(${esc(r.census_year)})</small>${pop26}</td>
            <td>${fmtInt(r.alt_m)}</td>
            <td><code>${esc(r.koppen)}</code> · ${fmtDec(r.t_warm)} / ${fmtDec(r.t_cold)} / ${fmtDec(r.t_ann)} <kbd>${esc(r.ev)}</kbd></td>
            <td>${fmtDec(r.delta_t)} / ${fmtDec(r.dtr)}</td>
            <td>${fmtDec(r.rh_pct)}</td>
            <td>${fmtSocioPt(r.gdp_pc)}</td>
            <td>${fmtSocioPt(r.hdi)}</td>
          </tr>
        `;
      })
      .join("");
  }

  function syncThemeButton() {
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const current = root.getAttribute("data-theme") || (prefersDark ? "dark" : "light");
    const btn = document.getElementById("theme-toggle");
    btn.setAttribute("aria-pressed", String(current === "dark"));
    btn.textContent = current === "dark" ? "Tema: Escuro" : "Tema: Claro";
  }

  document.getElementById("theme-toggle").addEventListener("click", () => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const current = root.getAttribute("data-theme") || (prefersDark ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (_) {}
    syncThemeButton();
  });

  for (const id of ["tier", "country", "no-fog", "est-2026"]) {
    document.getElementById(id).addEventListener("change", render);
  }
  document.getElementById("q").addEventListener("input", render);

  syncThemeButton();

  fetch("./cities.csv")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    })
    .then((txt) => {
      data = parseCSV(txt);
      const tier1 = data.filter((r) => r.tier === "Tier 1");
      const nonArid = tier1.filter((r) => r.arid_fog !== "true");
      document.getElementById("kpi-tier1").textContent = fmtInt(tier1.length);
      document.getElementById("kpi-nonarid").textContent = fmtInt(nonArid.length);
      document.getElementById("kpi-total").textContent = fmtInt(data.length);
      render();
    })
    .catch((err) => {
      const errBox = document.getElementById("load-error");
      errBox.hidden = false;
      errBox.innerHTML = `
        <strong>Não foi possível carregar <code>./cities.csv</code> (${esc(err.message)}).</strong>
        <p>Sirva a raiz do projeto via HTTP local para permitir o carregamento do CSV:</p>
        <pre><code>python3 -m http.server 8000</code></pre>
      `;
      document.getElementById("count").textContent = "Dados indisponíveis";
    });
})();
