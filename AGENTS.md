# AGENTS.md

Authoritative, agent-agnostic engineering contract for **cities**. Every rule below is normative; treat violations as blocking defects.

## 1. Executable Commands

```bash
# Local HTTP preview (required for Fetch API on ./cities.json)
python3 -m http.server 8000

# Download pinned Blades CSS v3.1.6 layered stylesheet for offline use
curl -fsSL https://cdn.jsdelivr.net/npm/@sveti/blades@3.1.6/css/layered/blades.layered.min.css -o blades.layered.min.css

# Generate SHA-384 SRI digest for index.html
printf 'sha384-%s\n' "$(curl -fsSL https://cdn.jsdelivr.net/npm/@sveti/blades@3.1.6/css/layered/blades.layered.min.css | openssl dgst -sha384 -binary | openssl base64 -A)"

# Deterministic invariant audit on cities.json (zero external dependencies)
python3 -c 'import json,unicodedata; d=json.load(open("cities.json")); f=lambda s:"".join(c for c in unicodedata.normalize("NFKD",s) if not unicodedata.combining(c)).lower(); FX={"USD":1,"BRL":5.6768,"ARS":1628.80}; tier=lambda r:"Tier 1" if (r["t_warm"]<=22.0 and r["delta_t"]<=14.0 and r["dtr"]<=14.0 and r["ev"]!="C") else ("Tier 2" if (r["t_warm"]<25.0 and r["delta_t"]<=15.0 and r["dtr"]<=18.0) else None); ok_m=lambda x,lo,hi: x is None or (isinstance(x,dict) and set(x)=={"g","val","yr","src"} and x["g"] in ("M","R","P","N") and lo<=x["val"]<=hi); assert d==sorted(d,key=lambda r:(-r["census_pop"],f(r["city"]),f(r["country"]))); assert all(len(r)==25 and r["census_pop"]>250000 and -60<r["lat"]<-23.4358 and -80<r["lon"]<-34 and 13.5<r["t_ann"]<=19.5 and r["t_cold"]<18.0 and r["t_cold"]<=r["t_ann"]<=r["t_warm"] and abs((r["t_warm"]-r["t_cold"])-r["delta_t"])<=0.15 and 0<r["dtr"]<=18.0 and (r["t_sum_max"] is None or r["t_ann"]<=r["t_sum_max"]) and (r["t_win_min"] is None or r["t_win_min"]<=r["t_ann"]) and (r["rh_pct"] is None or 0<=r["rh_pct"]<=100) and len(r["gdp_pc"])==1 and round(r["gdp_pc"][0]["val"]/FX[r["gdp_pc"][0]["cur"]])>=10000 and r["tier"]==tier(r) and ok_m(r["hom_rate"],0,200) and ok_m(r["life_exp"],40,100) for r in d); print("OK:",len(d),"cities")'
```

## 2. Repository Contract & Agent Permissions

Maintain **exactly 7 flat files** at the repository root — zero subdirectories, zero build tools, zero test suites, and zero shadow rule files (`.cursorrules`, `.rules`, etc.):

| File | Single Responsibility |
| :--- | :--- |
| `AGENTS.md` | Normative rules, inclusion gates, schema, UI/CSS contract, verification checklist |
| `README.md` | Audited 227-jurisdiction universe, Tier 1 table, 25-key Data Dictionary, dual license |
| `SOURCES.md` | Primary agency provenance table (`Authority`, `Verified`, HTTPS URLs) |
| `cities.json` | Canonical dataset (qualifying jurisdictions only, 25 typed keys per object) |
| `index.html` | Pure semantic `pt-BR` card UI (zero `<table>`, zero inline CSS/JS) |
| `style.css` | Unlayered Atomic CSS utilities over `@layer blades` (WCAG 2.2 AA, zero `!important`) |
| `app.js` | `defer` Fetch loader, DOM-safe card builder, `Intl` pt-BR & USD FX formatting, URL sync |

**Permissions Boundary:**
- **Do freely:** Refresh `FX_AS_OF_LABEL` / `FX_PER_USD` in `app.js` (and re-run the `>= US$ 10,000` gate), resolve `null` (`ND`) fields from verified primary normals, fix factual errors with citations in `SOURCES.md`, and keep `README.md` / `index.html` counts synced to `cities.json`.
- **Ask first:** Expand to new countries, alter thermal/economic/geographic cutoffs, modify the 25-key schema, or change visual design conventions.
- **Never do:** Add extra files, folders, build steps, `<table>` elements, inline CSS/JS, `.innerHTML`, `!important`, dead CSS classes, `localStorage` FOUC, Watchlist/Excluded rows, altitude/humidity/desert filter switches, or invented climate figures (`null` → `ND`).

## 3. Hard Inclusion Gates & 2-Tier Assignment

`cities.json` stores **only** jurisdictions that pass **all five hard gates** simultaneously. Do not maintain a watchlist or an excluded-cities list; omitted jurisdictions may enter in future revisions if verified data meets every gate.

### Hard Gates (All Required)
1. **Census Population:** `census_pop > 250000` (following the OECD `>250k` metropolitan population cutoff, applied strictly to local administrative units in the latest official national census: AR/BR/PY 2022, UY 2023, CL 2024; zero intercensal estimate toggles).
2. **Economic Floor:** `round(gdp_pc[0].val / FX_PER_USD[gdp_pc[0].cur]) >= 10000` using the official central-bank rates in `app.js` (`FX_AS_OF_LABEL = "31/12/2026"`: `1 USD = BRL 5.6768` BCB PTAX; `1 USD = ARS 1,628.80` BCRA Com. "A" 3500; `USD = 1`).
   - **Argentina Market-Price Standardization & PBA Proxy Policy:** Evaluate Argentine jurisdictions uniformly on market-price provincial accounts (INDEC 2025 `ARS 850.24T` × CEPAL 2025 index `102` for Córdoba `~US$ 11,500`; DPE-PBA 2025 `ARS 288.85T` for PBA `US$ 10,118–10,120`; IPEC 2025 for Santa Fe `US$ 12,199`; AGCBA 2024 audited floor for CABA `US$ 18,975` with GCABA 2025 `~US$ 33,443` share annotated), never mixing basic-price national VAB (`ARS 15.10M`) against provincial market-price PBG. Document explicitly that the 24 included PBA *partidos* clear the floor by only `+1.2%` on DPE-PBA market-price PBG (dropping below `US$ 10,000` if BCRA Com. `"A"` 3500—`1,628.8050` exact on `2026-12-30`—crosses `ARS 1,648.33/USD`—narrower than BCRA's `1.5%` Jan 2027 band crawl—prior to 2026 PBG releases) while falling to `~US$ 9,358` under CEPAL's harmonized index `83` and masking wide intra-provincial municipal dispersion.
3. **Annual Mean Temperature:** `13.5 < t_ann <= 19.5` (°C).
4. **Latitude (South of Tropic of Capricorn):** `lat < -23.4358` (WGS 84 decimal degrees; 2026 mean obliquity `23°26′08.8″ S`).
5. **Thermal Tier Eligibility:** Must classify as `Tier 1` or `Tier 2` below (and satisfy all physics invariants).

### Physics Invariants
- `alt_m >= 0`, `-60.0 < lat < -23.4358`, `-80.0 < lon < -34.0`
- `t_cold < 18.0`, `13.5 < t_ann <= 19.5`, `t_cold <= t_ann <= t_warm`
- `t_win_min <= t_ann <= t_sum_max` (whenever non-`null`)
- `abs((t_warm - t_cold) - delta_t) <= 0.15`, `0.0 < dtr <= 18.0`
- `0.0 <= rh_pct <= 100.0` (when non-`null`)

### Tier Decision Tree (Hole-Free 2-Tier Model, Evaluated Top-to-Bottom)
1. **Tier 1 (Strict):** `t_warm <= 22.0` AND `delta_t <= 14.0` AND `dtr <= 14.0` AND `ev != "C"`.
2. **Tier 2 (Extended):** `t_warm < 25.0` AND `delta_t <= 15.0` AND `dtr <= 18.0` *(covers warmer summers `22.1–24.9 °C`, seasonal range `14.1–15.0 °C`, high summer diurnal swing `14.1–18.0 °C`, and grade-`C` fail-closed records)*.
3. **Otherwise:** Omit from `cities.json`.

**Single-Source Climate Integrity Rule:** Never splice `t_warm`/`t_cold`, `dtr`, and `t_sum_max`/`t_win_min` across incompatible tables for the same city (e.g., Rancagua uses un-spliced Climate-Data.org `ev = "C"` → `Tier 2`).

**Neutral Metadata Rule:** `alt_m`, `rh_pct`, `desert_tag` (`"arid_fog"`, `"arid"`, or `null`), `hom_rate`, and `life_exp` are strictly informational — never wire them to filters, switches, bonuses, or penalties; store `null` (`ND`) whenever a reliable subnational estimate is unavailable and never invent values.

## 4. Persistent Sort (`ORDER BY`)

- **`cities.json`, `README.md` city tables, and `app.js`:**
  ```sql
  ORDER BY census_pop DESC, ascii_fold(city) ASC, ascii_fold(country) ASC
  ```
- **`SOURCES.md`:**
  ```sql
  ORDER BY country ASC, domain ASC, ascii_fold(agency) ASC
  ```
- Collation: numeric descending on `census_pop`, then strict ASCII codepoint comparison (`<` / `>`) on NFKD accent-stripped lowercase strings. Never use `localeCompare()` or group city views by country first.

## 5. `cities.json` Schema (25 Typed Keys per Object)

| Key | JSON Type | Constraint / Notes |
| :--- | :--- | :--- |
| `country` | `string` | English country name (`Argentina`, `Brazil`, `Chile`, `Uruguay`) |
| `province` | `string` | Official 1st-level unit (Province / State / Region / Department) |
| `city` | `string` | Official audited jurisdiction name |
| `census_pop` | `integer` | `> 250000` (latest national census; OECD cutoff) |
| `census_year` | `integer` | `2022`, `2023`, or `2024` |
| `alt_m` | `integer` | `>= 0` seat elevation in meters (informational) |
| `lat` | `number` | WGS 84 decimal latitude, 4 decimals (`< -23.4358`) |
| `lon` | `number` | WGS 84 decimal longitude, 4 decimals |
| `koppen` | `string` | Köppen-Geiger code on latest primary normals |
| `desert_tag` | `string \| null` | `"arid_fog"` (`Árido / Neblina`), `"arid"` (`Árido`), or `null` |
| `t_warm` | `number` | Warmest-month mean temperature (°C; `< 25.0`) |
| `t_cold` | `number` | Coldest-month mean temperature (°C; `< 18.0`) |
| `t_ann` | `number` | Annual mean Jan–Dec (°C; `13.5 < t_ann <= 19.5`) |
| `t_sum_max` | `number \| null` | Jan–Mar mean daily max (°C; `null` renders as `ND`) |
| `t_win_min` | `number \| null` | Jun–Aug mean daily min (°C; `null` renders as `ND`) |
| `delta_t` | `number` | Seasonal range `t_warm - t_cold` (°C; `<= 15.0`) |
| `dtr` | `number` | Warmest-month mean diurnal range `Tmax - Tmin` (°C; `<= 18.0`) |
| `rh_pct` | `number \| null` | Annual mean relative humidity `%` (informational) |
| `ev` | `string` | Evidence grade: `A` (91–20 WMO), `A*` (partial fill), `B` (54–10), `C` (modeled; no Tier 1) |
| `tier` | `string` | `"Tier 1"` or `"Tier 2"` |
| `gdp_pc` | `array<object>` | Canonical native-currency entry `[{ g, cur, val, yr, [approx], [skew], [src] }]`; converted centrally to `US$` in `app.js` |
| `hdi` | `array<object>` | Scale-tagged entries `[{ g, scale, val }]` (`g` ∈ `M/R/P/N`) |
| `hom_rate` | `object \| null` | Intentional homicides per 100k `{ g, val, yr, src }` (`null` → `ND`; informational) |
| `life_exp` | `object \| null` | Life expectancy at birth in years `{ g, val, yr, src }` (`null` → `ND`; informational) |
| `notes` | `string` | Station ID, monthly RH range, and methodological notes (`°C` notation) |

**Scale Isolation & Blacklist:** Never compare global HDI scales (`GDL-23`, SHDI v10.2) directly against domestic scales (`IDHM-10`, `IDH-CL24`, `IDHP-24`, `IDHDep-22`, `IDERE-22`). Never ingest Spanish Wikipedia Chilean `IDH (2024)` infoboxes, `Anexo:Departamentos_del_Paraguay_por_IDH`, `es.wikipedia.org/wiki/Montevideo` GDP, or `en.wikipedia.org/wiki/Nova_Friburgo` Tmax.

## 6. Frontend, Security, Performance & Accessibility Contract

- **Security & Network (`index.html`):** Deliver strict CSP Level 3 via `<meta http-equiv="Content-Security-Policy">` (`default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self' https://cdn.jsdelivr.net; style-src-attr 'none'; img-src 'self' data:; font-src 'none'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self';`), omitting directives unsupported in `<meta>` or breaking Safari `localhost` (`frame-ancestors`, `report-uri`, `sandbox`, `upgrade-insecure-requests`). Include `<meta name="referrer" content="strict-origin-when-cross-origin" />`, `<link rel="canonical">`, `rel="noopener noreferrer"` on external links, and `<link rel="preload" href="./cities.json" as="fetch" crossorigin="anonymous" fetchpriority="high" />` paired with classic `<script src="./app.js" defer fetchpriority="high">` (ensuring `file://` visitors receive the HTTP-server guidance card).
- **Stylesheets (`style.css`):** Pin `@sveti/blades@3.1.6/css/layered/blades.layered.min.css` (`crossorigin="anonymous"`, `referrerpolicy="no-referrer"`, optional locally computed SHA-384 SRI) beneath unlayered `./style.css`. Never use `!important` in `style.css`, keep zero dead or undefined CSS classes, and place `[hidden] { display: none; }` last so HTML `hidden` always overrides Atomic display utilities. Override Blades' default `--pico-form-element-border-color` (`#6f7887` / `#758094`), `--pico-muted-color` (`#555c6a` / `#949eb0`), and `--app-chip-border` (`#647084` / `#7c8aa1`) for WCAG 2.2 AA contrast.
- **Zero-Table Card UI & Lazy `<template>` Hydration:** Render cards inside `<ul id="cards" role="list">` from `<template id="card-tpl">` via `document.importNode`, placing `list-none m-0 p-0 card-perf` directly on every `<li>` (overrides `@layer blades`'s `ul li { list-style: square }`). Mount only the 10 default `Tier 1` cards on initial paint and lazy-cache remaining cards once on first expansion to `Tier 2` / `Todas`, toggling `hidden` + `aria-hidden` for `O(45)` filter switches and removing unused optional nodes (`desert-chip`, `notes`) completely. Card body displays 11 balanced `<dl>` tiles (`População`, `Altitude`, `Clima · Média anual`, `Máx. verão · JFM`, `Mín. inverno · JJA`, `Ampl. / DTR`, `Umidade`, `PIB / capita (US$)`, `IDH (escala)`, `Homicídios / 100 mil`, `Expectativa de vida`) with touch-safe inline disclosures (inline original `BRL`/`ARS` values and source labels — zero hover-only `<abbr title>` tooltips) plus `notes`; `lat` and `lon` remain strictly in `cities.json` and are not displayed in the HTML UI.
- **Filters, Landmarks & Introduction:** Open with a concise 2-tier (`Tier 1` / `Tier 2`) introduction and a direct `#open-glossary` link to `<details id="metodologia">`. Wrap `<form id="filter-form" novalidate>` inside native `<search>`; expose `#tier` (`Tier 1`, `Tier 2`, `Todas`, with legacy `2A`/`2B` URL mapping) and `#country` (`Argentina`, `Brazil`, `Chile`, `Uruguay`). Footer contains only the repository link (`https://github.com/robniemeyer/cities/`).
- **JavaScript Safety & Performance (`app.js`):** Zero `.innerHTML`, zero `element.style.*`, cached DOM references, hoisted `Intl.NumberFormat("pt-BR")` formatters, `isLoaded` async render guard, `AbortController` + `10 s` timeout fetch guard (with zero custom `Accept` headers to preserve Firefox preload reuse), defensive `isValidRecord` payload validation, multi-term AND search (instant clear + `120 ms` debounce), hash-preserving `URLSearchParams` sync, standardized `"ND"` missing-value tokens, centralized `FX_AS_OF_LABEL` / `FX_PER_USD` conversion, and OS `prefers-color-scheme` initial paint (zero `localStorage` FOUC).
- **WCAG 2.2 AA, Forced Colors & Print:** `.skip-link` targeting `#results[tabindex="-1"]`, `<noscript>` fallback to `./cities.json`, stable `"Modo escuro"` button label paired with `aria-pressed`, unnamed `role="status" aria-live="polite" aria-atomic="true"` on `#count`, explicit `:root[data-theme]` `color-scheme`, `scroll-padding-block: 1rem`, `.min-h-65` CLS guard removed after load, `min-block-size: 2.75rem` on coarse-pointer `button, select, input[type="search"]` (plus touch padding on `details > summary`), `.cols-2` collapse below `360px`, `@media (forced-colors: active)` border/outline rules, `@media print` block layout (`break-inside: avoid` on `article`, `.no-print` hidden), and complete `prefers-reduced-motion: reduce`.

## 7. Pre-Commit Verification Gate

- [ ] One-line Python invariant audit passes (`OK: 45 cities`: `10` Tier 1, `35` Tier 2; `227` audited `>200k` baseline, `182` omitted; `0` `ND` cells across `t_sum_max`, `t_win_min`, `hom_rate`, and `life_exp`).
- [ ] Every record has `25` typed keys, `lat < -23.4358`, `13.5 < t_ann <= 19.5`, `dtr <= 18.0`, `gdp_pc_usd >= 10000`, and `census_pop > 250000`.
- [ ] Zero `<table>`, zero inline CSS/JS, zero `.innerHTML`, zero `element.style.*`, zero `!important`, zero dead/undefined CSS classes, meta CSP Level 3 present, `list-none` on every `<li>`.
- [ ] `FX_AS_OF_LABEL` / `FX_PER_USD` in `app.js` match `index.html`, `README.md`, `SOURCES.md`, and `AGENTS.md`.
- [ ] `SOURCES.md` contains zero `http://` links and passes strict `ORDER BY country ASC, domain ASC, ascii_fold(agency) ASC`.
