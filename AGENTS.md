# AGENTS.md

Single-source, zero-build maintenance specification for **cities** (`AGENTS.md`, `README.md`, `SOURCES.md`, `app.js`, `cities.json`, `index.html`, and `style.css`).

## 1. Flat Repository Contract

Keep exactly 7 flat files at the project root (`AGENTS.md`, `README.md`, `SOURCES.md`, `app.js`, `cities.json`, `index.html`, `style.css`).
- Zero subdirectories, zero build tools, zero test suites, and zero proprietary agent rule files.
- `index.html` must contain zero inline CSS (`<style>` or `style=""`), zero inline JavaScript (`<script>...</script>`), and zero HTML `<table>` elements.
- Styling loads the pinned Blades CSS v3 layered stylesheet (`https://cdn.jsdelivr.net/npm/@sveti/blades@3.1.6/css/layered/blades.layered.min.css`, wrapped in `@layer blades`) beneath unlayered `style.css` written in the Atomic CSS architecture. Never use `!important` in `style.css` (layered `!important` beats unlayered `!important`), keep zero dead utility classes, declare explicit `color-scheme` rules on `:root[data-theme]`, and enforce `2.75rem` coarse-pointer targets across buttons, selects, and search inputs.
- `app.js` loads with `defer`, fetches `./cities.json` with `AbortController` race protection and payload validation, builds DOM nodes exclusively via `document.createElement()` / `document.createTextNode()` / `DocumentFragment` (zero `.innerHTML`), supports multi-term AND search, and avoids `localStorage` theme restoration on load so OS `prefers-color-scheme` renders with zero FOUC.

## 2. Persistent Sort (`ORDER BY`)

- `cities.json`, `README.md` city tables, and `index.html`/`app.js`:
  ```sql
  ORDER BY census_pop DESC, ascii_fold(city) ASC, ascii_fold(country) ASC
  ```
- `SOURCES.md`:
  ```sql
  ORDER BY country ASC, domain ASC, ascii_fold(agency) ASC
  ```
- Collation: `census_pop` numeric descending; ties broken by strict ASCII codepoint comparison (`<` / `>`) on NFKD accent-stripped lowercase `city` (then `country`). Never use locale-dependent `localeCompare()` or group city views by country first.

## 3. Orthogonal Classification Rules

Evaluate thermal eligibility (`climate_tier`) independently from population (`tier`) using **official national census counts only** (no intercensal estimate switches). **Altitude (`alt_m`), ambient relative humidity (`rh_pct`), and desert classification (`desert_tag`) are strictly informational**—never apply an altitude cutoff, humidity cutoff, desert switch, bonus, penalty, or disadvantage.

### Physics Invariants (Must Hold Before Classification)
- `alt_m >= 0` (informational; any non-negative elevation allowed)
- `t_cold <= t_ann <= t_warm` (and `t_win_min <= t_ann <= t_sum_max` whenever present)
- `abs((t_warm - t_cold) - delta_t) <= 0.15`
- `0.0 < dtr <= 26.0`
- `0.0 <= rh_pct <= 100.0` (when present; informational only)

### Axis 1: Thermal Climate (`climate_tier`)
- Any of `t_warm`, `t_cold`, `t_ann`, `delta_t`, `dtr` `null` -> `Unverified`
- `t_cold >= 18.0` -> `Excluded`
- `t_warm <= 22.0` AND `t_ann <= 19.5` AND `delta_t <= 14.0` AND `dtr <= 14.0`:
  - `ev == "C"` -> `Tier 2B` (fail-closed)
  - otherwise -> `Tier 1`
- Else if `t_warm <= 22.1` AND `t_ann <= 19.5` AND `delta_t <= 15.0` AND `dtr > 14.0` -> `Tier 2A`
- Else if `t_warm <= 24.9` AND `t_ann <= 21.0` AND `delta_t <= 15.0` AND `dtr <= 14.0` -> `Tier 2B`
- Otherwise -> `Excluded`

### Axis 2: Population (`tier`, Official National Census Only)
- `climate_tier == "Excluded"` -> `Excluded`
- `census_pop > 200000` -> `climate_tier`
- Selected near-threshold census candidates (`180000 <= census_pop <= 200000`, non-exhaustive) -> `Watchlist`
- Otherwise -> `Excluded`

## 4. `cities.json` Schema (JSON Array, 22 Typed Keys per Object)

Keys: `country`, `province`, `city`, `census_pop`, `census_year`, `alt_m`, `koppen`, `desert_tag`, `t_warm`, `t_cold`, `t_ann`, `t_sum_max`, `t_win_min`, `delta_t`, `dtr`, `rh_pct`, `ev`, `climate_tier`, `tier`, `gdp_pc`, `hdi`, `notes`.

- `province`: Official first-level administrative unit (Province in AR, State in BR, Region in CL, Department in PY/UY). Displayed with `city` and `country` in every card header.
- `desert_tag`: Neutral informational tag — `"arid_fog"` (rendered as `Árido / Neblina` for coastal fog deserts), `"arid"` (rendered as `Árido` for Patagonian arid/semi-arid steppe-desert), or `null`. Never wire to a filter switch.
- Store numeric fields (`census_pop`, `census_year`, `alt_m`, `t_warm`, `t_cold`, `t_ann`, `t_sum_max`, `t_win_min`, `delta_t`, `dtr`, `rh_pct`) as native JSON numbers or `null` (never strings; `null` renders as `ND` in the UI). Never invent `t_sum_max` (Jan–Mar mean daily max) or `t_win_min` (Jun–Aug mean daily min) if monthly normals are unavailable.
- `gdp_pc`: Non-empty array of typed objects `{ g, cur, val, yr, [ppp], [approx], [skew], [rel], [src] }`, where `val` stores the canonical source agency value in exact native currency units (`BRL`, `ARS`, or `USD`) and `rel` is `"above_nat"` or `"below_nat"`. Standardized USD display in the web UI is computed centrally from `FX_AS_OF` and `FX_PER_USD` at the top of `app.js` (update those constants periodically instead of duplicating converted USD inside `cities.json`).
- `hdi`: Non-empty array of typed objects `{ g, scale, val }` (e.g., `{ "g": "M", "scale": "IDHM-10", "val": 0.823 }`). Localization to `pt-BR` runs purely via `Intl.NumberFormat("pt-BR")` in `app.js` with zero regexes.
- **Evidence Grades (`ev`):** `A` (primary 1991–2020 WMO normal), `A*` (1991–2020 with documented partial fill), `A/B` (1991–2020 T/P + 1961–1990 RH), `B` (primary 1954–2010), `C` (modeled/secondary; cannot hold `Tier 1`).
- **Socioeconomic Granularity & Scale Isolation:** `g` is `"M"` municipal, `"R"` regional, `"P"` provincial, or `"N"` national. Never compare global HDI scales (`HDR-25`, `GDL-23`, `GDL-22`) directly against domestic scales (`IDHM-10`, `IDH-CL24`, `IDHP-24`, `IDHDep-22`, `IDERE-22`).
- **Blacklisted Secondary Mirrors:** Never ingest Spanish Wikipedia Chilean `IDH (2024)` infoboxes, `Anexo:Departamentos_del_Paraguay_por_IDH`, `es.wikipedia.org/wiki/Montevideo` GDP, or `en.wikipedia.org/wiki/Nova_Friburgo` Tmax.

## 5. Pre-Commit Checklist

- [ ] `cities.json` is valid UTF-8 JSON (100 objects × 22 typed keys, typed `gdp_pc`/`hdi` arrays), populated `province`, and strict `ORDER BY census_pop DESC, ascii_fold(city) ASC, ascii_fold(country) ASC`.
- [ ] Universe sum reconciles (`Tier 1: 16 + Tier 2A: 14 + Tier 2B: 61 + Excluded: 136 = 227`).
- [ ] Zero altitude, humidity, desert, or 2026-estimate controls; `alt_m`, `rh_pct`, and `desert_tag` preserved neutrally.
- [ ] `index.html` links pinned `blades@3.1.6/css/layered/blades.layered.min.css`, contains zero `<table>` tags, zero inline CSS/JS, and passes WCAG 2.2 AA contrast and landmark checks.
- [ ] `app.js` uses zero `.innerHTML`, zero regex formatting on socioeconomic data, zero `localStorage` FOUC, and keeps `FX_AS_OF` / `FX_PER_USD` synced with `SOURCES.md` and `README.md`.
- [ ] Every primary URL is logged in `SOURCES.md` with `Authority` and `Verified` columns.
