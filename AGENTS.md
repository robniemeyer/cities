# AGENTS.md

Single-source, zero-build maintenance specification for **cities** (`AGENTS.md`, `README.md`, `SOURCES.md`, `app.js`, `cities.json`, `index.html`, and `style.css`).

## 1. Flat Repository Contract

Keep exactly 7 flat files at the project root (`AGENTS.md`, `README.md`, `SOURCES.md`, `app.js`, `cities.json`, `index.html`, `style.css`).
- Zero subdirectories, zero build tools, zero test suites.
- `index.html` must contain zero inline CSS (`<style>` or `style=""`), zero inline JavaScript (`<script>...</script>`), and zero HTML `<table>` elements.
- Styling combines the complete Blades CSS v3 layered stylesheet (`blades.layered.min.css`) with `style.css` written in the Atomic CSS architecture (single-purpose utility classes). All client logic lives in `app.js` loaded with `defer`.

## 2. Persistent Sort (`ORDER BY`)

- `cities.json`, `README.md` city tables, and `index.html`/`app.js`:
  ```sql
  ORDER BY census_pop DESC, ascii_fold(city) ASC
  ```
- `SOURCES.md`:
  ```sql
  ORDER BY country ASC, domain ASC, ascii_fold(agency) ASC
  ```
- Collation: `census_pop` numeric descending; ties broken by NFKD accent-stripped lowercase `city` ascending. Never group city views by country first.

## 3. Orthogonal Classification Rules

Evaluate thermal eligibility (`climate_tier`) independently from population (`tier`). **Altitude (`alt_m`), ambient relative humidity (`rh_pct`), and desert classification (`desert_tag`) are strictly informational**—never apply an altitude cutoff, humidity cutoff, desert switch, bonus, penalty, or disadvantage.

### Physics Invariants (Must Hold Before Classification)
- `alt_m >= 0` (informational; any non-negative elevation allowed)
- `t_cold <= t_ann <= t_warm`
- `abs((t_warm - t_cold) - delta_t) <= 0.15`
- `0.0 < dtr <= 26.0`
- `0.0 <= rh_pct <= 100.0` (when present; informational only)

### Axis 1: Thermal Climate (`climate_tier`)
- Any of `t_warm`, `t_cold`, `t_ann`, `delta_t`, `dtr` blank -> `Unverified`
- `t_cold >= 18.0` -> `Excluded`
- `t_warm <= 22.0` AND `t_ann <= 19.5` AND `delta_t <= 14.0` AND `dtr <= 14.0`:
  - `ev == C` -> `Tier 2B` (fail-closed)
  - otherwise -> `Tier 1`
- Else if `t_warm <= 22.1` AND `t_ann <= 19.5` AND `delta_t <= 15.0` AND `dtr > 14.0` -> `Tier 2A`
- Else if `t_warm <= 24.9` AND `t_ann <= 21.0` AND `delta_t <= 15.0` AND `dtr <= 14.0` -> `Tier 2B`
- Otherwise -> `Excluded`

### Axis 2: Population (`tier`, Census Baseline)
- `climate_tier == Excluded` -> `Excluded`
- `census_pop > 200000` -> `climate_tier`
- `census_pop >= 170000` OR `est_2026_pop > 200000` -> `Watchlist`
- Otherwise -> `Excluded`

## 4. `cities.json` Schema (JSON Array, 21 Keys per Object, English/ISO Notation)

Keys: `country`, `province`, `city`, `census_pop`, `census_year`, `est_2026_pop`, `alt_m`, `koppen`, `desert_tag`, `t_warm`, `t_cold`, `t_ann`, `delta_t`, `dtr`, `rh_pct`, `ev`, `climate_tier`, `tier`, `gdp_pc`, `hdi`, `notes`.

- `province`: Official first-level administrative unit (Province in AR, State in BR, Region in CL, Department in PY/UY). Displayed with `city` and `country` in every card header.
- `desert_tag`: Neutral informational tag — `"arid_fog"` (rendered as `Árido / Neblina` for Humboldt coastal fog deserts), `"arid"` (rendered as `Árido` for Patagonian cold desert), or `null`. Never wire to a filter switch.
- Store numeric fields (`census_pop`, `census_year`, `est_2026_pop`, `alt_m`, `t_warm`, `t_cold`, `t_ann`, `delta_t`, `dtr`, `rh_pct`) as native JSON numbers or `null` (never strings). Use canonical English/ISO notation in `gdp_pc` and `hdi` (`BRL 93,156`, `USD 18,669`, `PPP 30,702`, `ARS 10.90M`, `0.805`); localization to `pt-BR` happens strictly at render time in `app.js`.
- **Evidence Grades (`ev`):** `A` (primary 1991-2020 WMO normal), `A*` (1991-2020 with documented partial fill), `A/B` (1991-2020 T/P + 1961-1990 RH), `B` (primary 1954-2010), `C` (modeled/secondary; cannot hold `Tier 1`).
- **Socioeconomic Granularity & Scale Isolation:** Prefix `[M]` municipal, `[R]` regional, `[P]` provincial, `[N]` national, and HDI scale (`HDR-25`, `GDL-23`, `GDL-22`, `IDHM-10`, `IDH-CL24`, `IDHP-24`, `IDHDep-22`, `IDERE-22`). Never compare global and domestic HDI scales across borders. Mark extractive/port/hub GDP skew with `*`.
- **Blacklisted Secondary Mirrors:** Never ingest Spanish Wikipedia Chilean `IDH (2024)` infoboxes, `Anexo:Departamentos_del_Paraguay_por_IDH`, `es.wikipedia.org/wiki/Montevideo` GDP, or `en.wikipedia.org/wiki/Nova_Friburgo` Tmax.

## 5. Pre-Commit Checklist

- [ ] `cities.json` is valid UTF-8 JSON (100 objects × 21 typed keys), populated `province`, and strict `ORDER BY census_pop DESC, ascii_fold(city) ASC`.
- [ ] Universe sum reconciles (`Tier 1: 16 + Tier 2A: 14 + Tier 2B: 61 + Excluded: 136 = 227`).
- [ ] Zero altitude, humidity, or desert filter gates/switches; `alt_m`, `rh_pct`, and `desert_tag` preserved neutrally.
- [ ] `index.html` and `app.js` contain zero `<table>` elements, zero inline CSS, and zero inline JS; cards render via `blades.layered.min.css` + `style.css` (Atomic CSS).
- [ ] Every new primary URL is logged in `SOURCES.md`.
