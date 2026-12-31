# AGENTS.md

Minimal, zero-build, agent-agnostic maintenance specification for this 6-file repository (`AGENTS.md`, `README.md`, `SOURCES.md`, `cities.csv`, `index.html`, `app.js`).

---

## 1. Architectural Constraint

Keep the repository flat at the project root with **zero build steps, zero test suites, and zero subdirectories** unless explicitly changed by the author:

- `cities.csv` is the single canonical dataset (RFC 4180 UTF-8 CSV).
- `index.html` is pure semantic HTML styled solely with the complete Blades CSS (`blades.min.css`, zero internal `<style>` or inline `<script>`).
- `app.js` holds all client-side logic (theme toggle, CSV parsing, filtering, sorting, and `pt-BR` formatting).
- `README.md` summarizes the 227-jurisdiction audited universe, Tier 1 table, sensitivity matrix, and methodology.
- `SOURCES.md` logs every authoritative agency, vintage, and direct URL.

---

## 2. Persistent Sorting Rules (`ORDER BY`)

All edits MUST preserve deterministic ASCII-folded collation (`NFKD` strip combining accents, case-insensitive):

- **`cities.csv` and all city tables:**
  ```sql
  ORDER BY country ASC, census_pop DESC, ascii_fold(city) ASC
  ```
- **`SOURCES.md`:**
  ```sql
  ORDER BY country ASC, domain ASC, ascii_fold(agency) ASC
  ```
- Canonical English country sequence: `Argentina`, `Brazil`, `Chile`, `Paraguay`, `Uruguay` (`Global` allowed only in `SOURCES.md`).

---

## 3. `cities.csv` Schema & Formatting Contract

Columns (20 total, exact order):
`country,city,census_pop,census_year,est_2026_pop,alt_m,koppen,arid_fog,t_warm,t_cold,t_ann,delta_t,dtr,rh_pct,ev,climate_tier,tier,gdp_pc,hdi,notes`

- **Canonical Locale Rule:** Store ALL values in `cities.csv` using **canonical English/ISO notation**—comma thousands (`93,156`), dot decimals (`10.90M`, `0.805`, `21.4`), ISO currency codes (`BRL`, `USD`, `ARS`), and `PPP` (never `R$`, `US$`, `PPC`, or dot-thousands). `index.html` converts canonical notation into `pt-BR` at render time without separator collisions.
- **RFC 4180 Quoting:** Any field containing a comma (such as `BRL 93,156` or `notes`) MUST be enclosed in double quotes (`"..."`).
- **Missing Data:** Leave unknown scalars blank (`""`), never `"N/A"` or `"-"`, so blank checks trigger `Unverified` deterministically.

---

## 4. Climate Physics Invariants & Orthogonal Classification

Evaluate physical/climate eligibility (`climate_tier`) independently from population (`tier`) so 2026 estimate toggles never misclassify climate tiers.

### Physics Invariants (Must Hold Whenever Populated)
- `t_cold <= t_ann <= t_warm`
- `abs((t_warm - t_cold) - delta_t) <= 0.15`
- `0.0 < dtr <= 26.0` (traps absolute record-high leakage into mean `Tmax`)
- `0.0 <= rh_pct <= 100.0`

### Axis 1 — Climate & Altitude (`climate_tier`)
1. `alt_m >= 1000` -> `Excluded`
2. Any of `t_warm`, `t_cold`, `t_ann`, `delta_t`, `dtr`, `rh_pct` is blank -> `Unverified`
3. `t_cold >= 18.0` OR `rh_pct < 60.0` OR `rh_pct > 90.0` -> `Excluded`
4. `t_warm <= 22.0` AND `t_ann <= 19.5` AND `delta_t <= 14.0` AND `dtr <= 14.0`:
   - If `ev == C` -> `Tier 2B` (**Fail-Closed Promotion Rule**)
   - Otherwise -> `Tier 1`
5. Else if `t_warm <= 22.1` AND `t_ann <= 19.5` AND `delta_t <= 15.0` AND `dtr > 14.0` -> `Tier 2A`
6. Else if `t_warm <= 24.9` AND `t_ann <= 21.0` AND `delta_t <= 15.0` AND `dtr <= 14.0` -> `Tier 2B`
7. Otherwise -> `Excluded`

### Axis 2 — Population (`tier`, Census Baseline)
1. `climate_tier == Excluded` -> `Excluded`
2. `census_pop > 200000` -> `climate_tier`
3. `census_pop >= 170000` OR `est_2026_pop > 200000` -> `Watchlist`
4. Otherwise -> `Excluded`

---

## 5. Evidence Grades, Scale Isolation & Anti-Contamination

- **Evidence Grades (`ev`):** `A` (complete primary 1991–2020 WMO normal), `A*` (1991–2020 primary with documented minor fill), `A/B` (1991–2020 T/P + 1961–1990 RH), `B` (older primary normal, 1954–2010), `C` (modeled/secondary; **cannot hold `Tier 1`**).
- **Granularity Tags:** `[M]` Municipal/Comunal · `[R]` Regional · `[P]` Provincial/Autonomous City · `[N]` National. Suffix `*` flags extractive, port, or corporate-hub GDP distortion.
- **HDI Scale Isolation:** Always tag HDI with its scale (`HDR-25`, `GDL-23`, `GDL-22`, `IDHM-10`, `IDH-CL24`, `IDHP-24`, `IDHDep-22`, `IDERE-22`). Never compare global and domestic scales across borders.
- **Blacklisted Secondary Mirrors (Do Not Ingest):**
  - Spanish Wikipedia Chilean `IDH (2024)` infoboxes (mix lagged 2022 data and `GDL-23` regional SHDI).
  - Spanish Wikipedia `Anexo:Departamentos_del_Paraguay_por_IDH` (unverified 2026 figures incompatible with UNDP HDR 2026).
  - Spanish Wikipedia `Montevideo` GDP infobox (misattributes Uruguay's national GDP to Montevideo).
  - English Wikipedia `Nova Friburgo` climate box (places 1961–1990 absolute record highs in mean `Tmax`).

---

## 6. Pre-Commit Checklist

- [ ] `cities.csv` passes RFC 4180 parsing with 20 columns on every row and canonical English/ISO number notation.
- [ ] Persistent `ORDER BY` verified on `cities.csv`, `README.md`, and `SOURCES.md`.
- [ ] Physics invariants and orthogonal `climate_tier` / `tier` rules hold on every modified row.
- [ ] Audited universe reconciles: `Tier 1 (12) + Tier 2A (14) + Tier 2B (61) + Excluded (140) = 227` (`96` rows in `cities.csv`).
- [ ] Every added or revised figure maps to a direct URL in `SOURCES.md`.
