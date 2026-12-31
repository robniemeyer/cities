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
python3 -c 'import json,unicodedata; d=json.load(open("cities.json")); f=lambda s:"".join(c for c in unicodedata.normalize("NFKD",s) if not unicodedata.combining(c)).lower(); FX={"USD":1,"BRL":5.6768,"ARS":1628.80}; tier=lambda r:"Tier 1" if (r["t_warm"]<=22.0 and r["delta_t"]<=14.0 and r["dtr"]<=14.0 and r["ev"]!="C") else ("Tier 2" if (r["t_warm"]<25.0 and r["delta_t"]<=15.0 and r["dtr"]<=18.0) else None); assert d==sorted(d,key=lambda r:(-r["census_pop"],f(r["city"]),f(r["country"]))); assert all(len(r)==23 and r["census_pop"]>250000 and -60<r["lat"]<-23.4358 and -80<r["lon"]<-34 and 13.5<r["t_ann"]<=19.5 and r["t_cold"]<18.0 and r["t_cold"]<=r["t_ann"]<=r["t_warm"] and abs((r["t_warm"]-r["t_cold"])-r["delta_t"])<=0.15 and 0<r["dtr"]<=18.0 and (r["t_sum_max"] is None or r["t_ann"]<=r["t_sum_max"]) and (r["t_win_min"] is None or r["t_win_min"]<=r["t_ann"]) and (r["rh_pct"] is None or 0<=r["rh_pct"]<=100) and len(r["gdp_pc"])==1 and round(r["gdp_pc"][0]["val"]/FX[r["gdp_pc"][0]["cur"]])>=10000 and r["tier"]==tier(r) for r in d); print("OK:",len(d),"cities")'
```

## 2. Repository Contract & Agent Permissions

Maintain **exactly 7 flat files** at the repository root — zero subdirectories, zero build tools, zero test suites, and zero shadow rule files (`.cursorrules`, `.rules`, etc.):

| File | Single Responsibility |
| :--- | :--- |
| `AGENTS.md` | Normative rules, inclusion gates, schema, UI/CSS contract, verification checklist |
| `README.md` | Audited 227-jurisdiction universe, Tier 1 table, 23-key Data Dictionary, dual license |
| `SOURCES.md` | Primary agency provenance table (`Authority`, `Verified`, HTTPS URLs) |
| `cities.json` | Canonical dataset (qualifying jurisdictions only, 23 typed keys per object) |
| `index.html` | Pure semantic `pt-BR` card UI (zero `<table>`, zero inline CSS/JS) |
| `style.css` | Unlayered Atomic CSS utilities over `@layer blades` (WCAG 2.2 AA, zero `!important`) |
| `app.js` | `defer` Fetch loader, DOM-safe card builder, `Intl` pt-BR & USD FX formatting, URL sync |

**Permissions Boundary:**
- **Do freely:** Refresh `FX_AS_OF` / `FX_PER_USD` in `app.js` (and re-run the `>= US$ 10,000` gate), resolve `null` (`ND`) fields from verified primary normals, fix factual errors with citations in `SOURCES.md`, and keep `README.md` / `index.html` counts synced to `cities.json`.
- **Ask first:** Expand to new countries, alter thermal/economic/geographic cutoffs, modify the 23-key schema, or change visual design conventions.
- **Never do:** Add extra files, folders, build steps, `<table>` elements, inline CSS/JS, `.innerHTML`, `!important`, dead CSS classes, `localStorage` FOUC, Watchlist/Excluded rows, altitude/humidity/desert filter switches, or invented climate figures (`null` → `ND`).

## 3. Hard Inclusion Gates & 2-Tier Assignment

`cities.json` stores **only** jurisdictions that pass **all five hard gates** simultaneously. Do not maintain a watchlist or an excluded-cities list; omitted jurisdictions may enter in future revisions if verified data meets every gate.

### Hard Gates (All Required)
1. **Census Population:** `census_pop > 250000` (following the OECD `>250k` metropolitan population cutoff, applied strictly to local administrative units in the latest official national census: AR/BR/PY 2022, UY 2023, CL 2024; zero intercensal estimate toggles).
2. **Economic Floor:** `round(gdp_pc[0].val / FX_PER_USD[gdp_pc[0].cur]) >= 10000` using the official central-bank rates in `app.js` (`FX_AS_OF = "2026-12-31"`: `1 USD = BRL 5.6768` BCB PTAX; `1 USD = ARS 1,628.80` BCRA Com. "A" 3500; `USD = 1`).
   - **Argentina Market-Price Standardization & PBA Proxy Policy:** Evaluate Argentine jurisdictions uniformly on market-price provincial accounts (INDEC 2025 `ARS 850.24T` × CEPAL 2025 index `102` for Córdoba `~US$ 11,500`; DPE-PBA 2025 `ARS 288.85T` for PBA `US$ 10,118–10,120`; IPEC 2025 for Santa Fe `US$ 12,199`; AGCBA 2024 audited floor for CABA `US$ 18,975` with GCABA 2025 `~US$ 33,443` share annotated), never mixing basic-price national VAB (`ARS 15.10M`) against provincial market-price PBG. Document explicitly that the 24 included PBA *partidos* clear the floor by only `+1.2%` on DPE-PBA market-price PBG while falling below `US$ 10,000` (`~US$ 9,358`) under CEPAL's harmonized index `83` and masking wide intra-provincial municipal dispersion.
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

**Neutral Metadata Rule:** `alt_m`, `rh_pct`, and `desert_tag` (`"arid_fog"`, `"arid"`, or `null`) are strictly informational — never wire them to filters, switches, bonuses, or penalties.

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

## 5. `cities.json` Schema (23 Typed Keys per Object)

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
| `notes` | `string` | Station ID, monthly RH range, and methodological notes (`°C` notation) |

**Scale Isolation & Blacklist:** Never compare global HDI scales (`GDL-23`, `GDL-22`) directly against domestic scales (`IDHM-10`, `IDH-CL24`, `IDHP-24`, `IDHDep-22`, `IDERE-22`). Never ingest Spanish Wikipedia Chilean `IDH (2024)` infoboxes, `Anexo:Departamentos_del_Paraguay_por_IDH`, `es.wikipedia.org/wiki/Montevideo` GDP, or `en.wikipedia.org/wiki/Nova_Friburgo` Tmax.

## 6. Frontend, Styling & Accessibility Contract

- **Stylesheets:** Pin `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@sveti/blades@3.1.6/css/layered/blades.layered.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />` (`preconnect` to `cdn.jsdelivr.net`) followed by unlayered `./style.css`. Never use `!important` in `style.css` (layered `!important` beats unlayered `!important`). Keep zero dead or undefined CSS classes.
- **Zero-Table Card UI:** Render cards inside `<ul id="cards" role="list">`, applying `list-none m-0 p-0` directly on every generated `<li>` (overrides `@layer blades`'s `ul li { list-style: square }`). Card headers show `City`, `Province · Country`, and optional neutral badges; card body uses a balanced 10-tile `<dl>` (`População`, `Altitude`, `Coordenadas (WGS 84)`, `Clima · Média Anual`, `Máx. Verão`, `Mín. Inverno`, `Ampl. / DTR`, `Umidade`, `PIB / Capita (US$)`, `IDH (Escala)`) with `<abbr title="...">` context and non-wrapping mobile labels, plus `notes`.
- **Filters & Introduction:** `index.html` opens with a concise introductory explanation of the 5 hard gates and the 2-tier (`Tier 1` / `Tier 2`) structure. `#tier` exposes strictly `Tier 1`, `Tier 2`, and `Todas` (`app.js` maps legacy `?tier=Tier+2A` / `Tier+2B` URLs to `Tier 2`); `#country` exposes only countries with qualifying records (`Argentina`, `Brazil`, `Chile`, `Uruguay`). Footer contains only the repository link (`https://github.com/robniemeyer/cities/`).
- **JavaScript Safety & Performance (`app.js`):** Zero `.innerHTML` (exclusively `document.createElement` / `document.createTextNode` / `DocumentFragment`), cached DOM references, `isLoaded` async startup render guard, `AbortController` fetch guard, strict numeric payload validation, multi-term AND search (instant clear + `120ms` debounce), hash-preserving `URLSearchParams` sync, standardized `"ND"` missing-value tokens, `Intl.NumberFormat("pt-BR")` formatting (zero regex socioeconomic parsing), centralized `FX_AS_OF` / `FX_PER_USD` conversion with audit `title` tooltips, and OS `prefers-color-scheme` initial paint (zero `localStorage` FOUC).
- **WCAG 2.2 AA & 2.5.3:** `.skip-link` targeting `#results[tabindex="-1"]`, `<noscript>` fallback to `./cities.json`, `<form role="search">`, stable visible label `"Modo escuro"` paired with `aria-pressed` on `#theme-toggle`, `role="status" aria-live="polite" aria-atomic="true"` on `#count`, explicit `:root[data-theme]` `color-scheme`, dark `--pico-muted-color` `#8f98aa`, `--app-chip-border` `> 3:1`, `min-height: 2.75rem` on coarse-pointer `button, select, input[type="search"]` (plus touch padding on `details > summary`), `.cols-2` collapse below `360px`, `contain-intrinsic-size: auto 380px` on `.card-perf`, and complete `prefers-reduced-motion: reduce`.

## 7. Pre-Commit Verification Gate

- [ ] One-line Python invariant audit passes (`OK: 45 cities`: `10` Tier 1, `35` Tier 2; `227` audited `>200k` baseline, `182` omitted; `0` `ND` cells across `t_sum_max` and `t_win_min`).
- [ ] Every record has `23` typed keys, `lat < -23.4358`, `13.5 < t_ann <= 19.5`, `dtr <= 18.0`, `gdp_pc_usd >= 10000`, and `census_pop > 250000`.
- [ ] Zero `<table>`, zero inline CSS/JS, zero `.innerHTML`, zero `!important`, zero dead/undefined CSS classes, `list-none` on every `<li>`.
- [ ] `FX_AS_OF` / `FX_PER_USD` in `app.js` match `index.html`, `README.md`, `SOURCES.md`, and `AGENTS.md`.
- [ ] `SOURCES.md` contains zero `http://` links and passes strict `ORDER BY country ASC, domain ASC, ascii_fold(agency) ASC`.
