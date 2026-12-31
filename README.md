# Cities

Minimal 5-country audited reference of mild, low-variation South American cities on or south of the Tropic of Capricorn (`>250k` pop. [OECD cutoff], `GDP/cap >= US$ 10,000`, `13.5 < t_ann <= 19.5 °C`), stored in a self-describing flat `cities.json` (`{ meta, cities }`: **45 qualifying jurisdictions** across **15 metropolitan areas**) and browsable in a mobile-first, table-free card UI (`index.html` + `style.css` [Atomic CSS] + `app.js` on top of Blades CSS v3.1.6, zero build step).

- **Live Web App:** <https://robniemeyer.github.io/cities/>

## Preview Locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` (or deploy the repository root directly on GitHub Pages / Cloudflare Pages).

To run 100% offline without the jsDelivr CDN, download the pinned layered Blades CSS v3.1.6 stylesheet into the root and point `<link>` in `index.html` to `./blades.layered.min.css`:

```bash
curl -fsSL https://cdn.jsdelivr.net/npm/@sveti/blades@3.1.6/css/layered/blades.layered.min.css -o blades.layered.min.css
```

## Project Structure (7 Flat Root Files)

```text
cities/
├── AGENTS.md      # Normative contract, hard gates, 28-key schema, bias-rejection rules, verification commands
├── README.md      # Audited universe, Tier 1 overview, Data Dictionary, license
├── SOURCES.md     # Primary agencies, authority grades, verification dates, and URLs
├── app.js         # Self-describing JSON loader, multi-metric sort, metro dedup, comparison tray, CSV/JSON export
├── cities.json    # Self-describing dataset ({ meta, cities }: 45 qualifying typed JSON objects)
├── index.html     # Semantic pt-BR card UI, meta CSP L3, JSON-LD Dataset, OG tags, SVG favicon, JSON preload
└── style.css      # Unlayered Atomic CSS architecture over @layer blades (WCAG 2.2 AA, forced-colors, print)
```

## Active Inclusion Gates & Sort Order

Every entry stored in `cities.json` satisfies all five hard criteria simultaneously (no watchlist or excluded-city list is maintained):

- **Population:** `> 250,000` following the OECD *Regions and Cities at a Glance 2026* Midsize FUA / metropolitan cutoff (`>= 250,000`), adapted strictly to local administrative units in the latest official national census (`Argentina`, `Brazil`, `Paraguay` 2022; `Uruguay` 2023; `Chile` 2024), with a UI metro-deduplication toggle countering MAUP.
- **Economic Floor:** `GDP per capita >= US$ 10,000` using official central-bank closing rates in effect on `2026-12-31` (`1 USD = BRL 5.6768` BCB PTAX; `1 USD = ARS 1,628.80` BCRA Com. `"A"` 3500).
- **Annual Mean Temperature Band:** `13.5 < t_ann <= 19.5 °C` (and coldest month `< 18.0 °C`).
- **Geographic Latitude:** On or south of the Tropic of Capricorn (`lat <= -23.4358°` or municipal territory intersecting `-23.4358°`, 2026 mean obliquity `23°26′08.8″ S`; excluding only jurisdictions located exclusively north of the parallel).
- **Thermal Tiers (2-Tier Hole-Free Model):**
  - **Tier 1 (Strict):** Warmest month `<= 22.0 °C`, seasonal range `<= 14.0 °C`, summer `DTR <= 14.0 °C`, evidence grade `!= C`.
  - **Tier 2 (Extended):** Every other qualifying city within the outer thermal envelope (`t_warm < 25.0 °C`, seasonal range `<= 15.0 °C`, `DTR <= 18.0 °C`)—unifying warmer-summer subtropical cities, high-DTR inland valleys (Greater Santiago), and grade-`C` modeled records without an artificial `2A > 2B` ranking or unclassified gaps.
- **Neutral Metadata (`metro_name`, `metro_pop`, `alt_m`, `rh_pct`, `desert_tag`, `hom_rate`, `life_exp`):** Strictly informational — zero composite scores, zero editorial weights, and visually equal neutral styling across Tier 1 and Tier 2.
- **Persistent Sort:** `ORDER BY census_pop DESC, ascii_fold(city) ASC, ascii_fold(country) ASC`.

## Audited Universe (227 Jurisdictions >200,000)

| Country | Census | Audited (>200k) | Tier 1 | Tier 2 | Qualifying (>250k) | Omitted |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Argentina** | 2022 | 47 | 1 | 26 | **27** | 20 |
| **Brazil** | 2022 | 152 | 4 | 1 | **5** | 147 |
| **Chile** | 2024 | 22 | 5 | 7 | **12** | 10 |
| **Paraguay** | 2022 | 5 | 0 | 0 | **0** | 5 |
| **Uruguay** | 2023 | 1 | 0 | 1 | **1** | 0 |
| **Total** | — | **227** | **10** | **35** | **45** | **182** |

`cities.json` holds exclusively the **45 qualifying jurisdictions** (`10` Tier 1, `35` Tier 2) across Argentina (`27`), Chile (`12`), Brazil (`5`), and Uruguay (`1`).

## Tier 1: All 10 Qualifying Cities (`ORDER BY census_pop DESC, city ASC`)

| City | Province / Region | Country | Census Pop. | Lat, Lon (WGS 84) | Alt. (m, info) | Köppen | Desert (info) | Max Summer JFM / Ann. / Min Winter JJA (°C) | Range / DTR (°C) | RH (%, info) | Ev. | GDP per Capita (USD, FX 2026-12-31) | HDI (Scale-Tagged) | Homicides / 100k (2025) | Life Exp. (yrs) |
| :--- | :--- | :--- | ---: | :---: | ---: | :--- | :--- | :--- | :--- | ---: | :---: | :--- | :--- | :--- | :--- |
| **Curitiba** | Paraná | Brazil | 1,773,718 (2022) | `-25.4284, -49.2733` | 931 | `Cfb` | — | 26.3 / 17.8 / 9.9 | 7.6 / 9.6 | 80.5 | `A` | [M] USD 11,924 (2023) | [M] IDHM-10 0.823 · [R] GDL-23 0.795 | [M] 16.5 (FBSP MVI 2025) [pure 9.0] | [P] 76.8 (IBGE 2024) |
| **Mar del Plata** | Buenos Aires | Argentina | 667,082 (2022) | `-38.0055, -57.5426` | 15 | `Cfb` | — | 25.2 / 14.0 / 3.8 | 12.8 / 11.9 | 78.3 | `A` | [P] USD 10,118 (2025) | [P] IDHP-24 0.741 · [R] GDL-23 0.865 | [M] 5.6 (SNIC 2025) | [P] 76.0 (INDEC 2022) |
| **Caxias do Sul** | Rio Grande do Sul | Brazil | 463,501 (2022) | `-29.1678, -51.1794` | 817 | `Cfb` | — | 26.1 / 16.8 / 9.5 | 9.2 / 9.3 | 78.1 | `A*` | [M] USD 14,389 (2023) | [M] IDHM-10 0.782 · [R] GDL-23 0.801 | [M] 8.8 (FBSP MVI 2025) [pure 6.3] | [P] 77.2 (IBGE 2024) |
| **Antofagasta** | Antofagasta | Chile | 401,096 (2024) | `-23.6509, -70.3975` | 40 | `BWk/BWn` | Arid / Fog | 23.3 / 16.7 / 12.1 | 6.4 / 6.2 | 75.0 | `A` | [R] USD 49,062 (2024)* | [R] GDL-23 0.898 | [R] 5.4 (SPD 2025) | [R] 79.2 (INE 2024) |
| **Ponta Grossa** | Paraná | Brazil | 358,371 (2022) | `-25.0916, -50.1668` | 975 | `Cfb` | — | 27.1 / 17.8 / 9.5 | 7.6 / 10.4 | 77.2 | `B` | [M] USD 12,575 (2023) | [M] IDHM-10 0.763 · [R] GDL-23 0.795 | [M] 13.8 (FBSP MVI 2025) [pure 9.2] | [P] 76.8 (IBGE 2024) |
| **Viña del Mar** | Valparaíso | Chile | 334,871 (2024) | `-33.0245, -71.5518` | 15 | `Csb` | — | 22.0 / 14.9 / 8.4 | 5.8 / 8.3 | 76.0 | `A` | [R] USD 11,792 (2024) | [R] GDL-23 0.894 | [R] 5.4 (SPD 2025) | [R] 81.8 (INE 2024) |
| **São José dos Pinhais** | Paraná | Brazil | 329,628 (2022) | `-25.5313, -49.2031` | 908 | `Cfb` | — | 26.3 / 17.8 / 9.9 | 7.6 / 9.6 | 80.5 | `A` | [M] USD 18,147 (2023)* | [M] IDHM-10 0.758 · [R] GDL-23 0.795 | [M] 19.1 (FBSP MVI 2025) [pure 11.5] | [P] 76.8 (IBGE 2024) |
| **Valparaíso** | Valparaíso | Chile | 284,938 (2024) | `-33.0472, -71.6127` | 21 | `Csb` | — | 22.0 / 14.9 / 8.4 | 5.8 / 8.3 | 76.0 | `A` | [R] USD 11,792 (2024) | [R] GDL-23 0.894 | [R] 5.4 (SPD 2025) | [R] 81.8 (INE 2024) |
| **Coquimbo** | Coquimbo | Chile | 263,719 (2024) | `-29.9533, -71.3395` | 15 | `BWk/BWn` | Arid / Fog | 21.1 / 14.5 / 7.9 | 6.5 / 7.2 | 81.0 | `A` | [R] USD 12,468 (2024) | [R] GDL-23 0.857 | [R] 3.8 (SPD 2025) | [R] 82.1 (INE 2024) |
| **La Serena** | Coquimbo | Chile | 250,141 (2024) | `-29.9027, -71.2519` | 28 | `BWk/BWn` | Arid / Fog | 21.1 / 14.5 / 7.9 | 6.5 / 7.2 | 81.0 | `A` | [R] USD 12,468 (2024) | [R] GDL-23 0.857 | [R] 3.8 (SPD 2025) | [R] 82.1 (INE 2024) |

## Data Dictionary (`cities.json` — `meta` + 28 Keys per City)

| Key | Type | Meaning & Units |
| :--- | :--- | :--- |
| `country` | `string` | Country name in English (`Argentina`, `Brazil`, `Chile`, `Uruguay`) |
| `province` | `string` | Official first-level administrative unit (Province / State / Region / Department) |
| `city` | `string` | Jurisdiction name |
| `census_pop` | `integer` | Official national census population (`> 250,000`; OECD cutoff) |
| `census_year` | `integer` | National census year (`2022`, `2023`, or `2024`) |
| `metro_name` | `string` | Metropolitan / urban agglomeration label (`15` distinct urban regions; informational) |
| `metro_pop` | `integer` | Verified census-era metropolitan / FUA population (`15/15` urban regions verified, `0` `ND`; informational) |
| `alt_m` | `integer` | Official seat elevation in meters above sea level (informational) |
| `lat` | `number` | Municipal seat / city center latitude in WGS 84 decimal degrees (`<= -23.4358` or `tropic_intersects: true`) |
| `lon` | `number` | Municipal seat / city center longitude in WGS 84 decimal degrees |
| `koppen` | `string` | Köppen-Geiger climate code on latest primary normals |
| `desert_tag` | `string \| null` | Neutral desert metadata (`"arid_fog"`, `"arid"`, or `null`) |
| `t_warm` | `number` | Warmest-month mean temperature (°C) |
| `t_cold` | `number` | Coldest-month mean temperature (°C; `< 18.0`) |
| `t_ann` | `number` | Annual mean temperature, Jan–Dec (°C; `13.5 < t_ann <= 19.5`) |
| `t_sum_max` | `number \| null` | Average maximum summer temperature, Jan–Mar (°C; `null` = `ND`; `0` currently `ND`) |
| `t_win_min` | `number \| null` | Average minimum winter temperature, Jun–Aug (°C; `null` = `ND`; `0` currently `ND`) |
| `delta_t` | `number` | Seasonal temperature range `t_warm - t_cold` (°C) |
| `dtr` | `number` | Warmest-month mean diurnal temperature range `Tmax - Tmin` (°C; `<= 18.0`) |
| `rh_pct` | `number \| null` | Annual mean ambient relative humidity in `%` (informational) |
| `p_ann_mm` | `number` | Annual precipitation total in `mm` across all 17 primary/modeled stations (`4.4–2,163.0 mm`; informational) |
| `ev` | `string` | Climate evidence grade (`A`, `A*`, `B`, `C`) |
| `tier` | `string` | Final classification (`Tier 1`, `Tier 2`) |
| `gdp_pc` | `array<object>` | Canonical native-currency GDP/cap record (`g`, `cur`, `val` in exact local units, `yr`, optional `approx`, `skew`, `src`); converted to USD in `app.js` via `meta.fx_per_usd` in `cities.json` (with fallback constants in `app.js`) |
| `hdi` | `array<object>` | Typed scale-tagged HDI records (`g`, `scale`, `val`) |
| `hom_rate` | `object \| null` | Informational homicides per 100k (`g`, `val`, `yr`, `src`, optional `pure_val`/`pure_src` for Brazil; `null` = `ND`) |
| `life_exp` | `object \| null` | Informational life expectancy at birth in years, both sexes (`g`, `val`, `yr`, `src`, optional `window_covid`; `null` = `ND`) |
| `notes` | `string` | Station ID, monthly RH range, and methodological notes |

## Key Notes & Methodological Guardrails

- **Why `Tier 2A` and `Tier 2B` were consolidated into `Tier 2`:** After enforcing `> 250,000` pop. and `13.5 < t_ann <= 19.5 °C`, `Tier 2A` collapsed to 6 *comunas* of Greater Santiago alone while inverting lived thermal stability (`29.3 °C` summer highs and `24.8–26.1 °C` JFM–JJA span ranked "2A" ahead of oceanic Montevideo's `26.7 °C` highs and `18.7 °C` span in "2B") and leaving an unclassified dead zone (`22.1 < t_warm < 25.0` with `DTR > 14.0 °C`). A unified, bounded `Tier 2` (`t_warm < 25.0 °C`, `ΔT <= 15.0 °C`, `DTR <= 18.0 °C`) eliminates both defects while preserving all 45 qualifying cities.
- **Tropic of Capricorn boundary (`-23.4358°`, inclusive on-or-south rule):** Jurisdictions located on or south of the parallel (`lat <= -23.4358°` or municipal territory intersecting `-23.4358°`) pass latitude; only jurisdictions wholly north fail. Relaxing the gate unblocks `Maringá, PR` (`-23.4205°` seat, straddles Tropic → excluded on thermal `22.5 °C`) and `Londrina, PR` (`-23.3100°` seat, straddles Tropic to `-23.93°` → excluded on GDP `US$ 8,872` and thermal `21.8 °C`), while `Jundiaí, SP` (`-23.1864°`, wholly north by `>11 km`) and `São José dos Campos, SP` (`-23.1791°`, wholly north by `>15 km`) remain excluded on latitude.
- **Annual mean temperature band (`13.5 < t_ann <= 19.5 °C`):** Excludes cooler southern cities (`Puerto Montt 10.3 °C`, `Temuco 12.3 °C`, `Concepción 13.1 °C`, `Comodoro Rivadavia 13.2 °C`) as well as warmer subtropical metros (`São Paulo 20.4 °C`, `Petrópolis 19.7 °C`, `Criciúma 19.7 °C`, `Blumenau 20.1 °C`, `Itajaí 20.2 °C`, etc.).
- **GDP per capita floor (`>= US$ 10,000` at `2026-12-31` FX) & Argentina Market-Price Policy:** Excludes cities below the USD threshold (`Colombo US$ 5,787`, `Pelotas US$ 6,751`, `Juiz de Fora US$ 7,581`, `Salta` / `San Salvador de Jujuy`). Argentine jurisdictions are standardized to market-price provincial accounts: **Córdoba** qualifies in Tier 2 (`~US$ 11,500` on INDEC 2025 `ARS 850.24T` × CEPAL 2025 index `102`; `~US$ 10,004` municipal-adjusted at `0.87x`), `Buenos Aires (CABA)` uses official 2024 AGCBA audited PBG (`ARS 30.91M/cap` → `US$ 18,975`; GCABA's `~20%` 2025 national GDP share implies `~US$ 33,443`), `Rosario` uses IPEC Santa Fe 2025 (`US$ 12,199`), and the 24 included **Provincia de Buenos Aires** *partidos* (`Mar del Plata` + 23 GBA/La Plata) use DPE-PBA 2025 market-price PBG (`US$ 10,118–10,120`, a thin `+1.2%` margin—breached if BCRA Com. `"A"` 3500 (`1,628.8050` exact on `2026-12-30`) crosses `ARS 1,648.33/USD`—narrower than BCRA's scheduled `1.5%` January 2027 band crawl—before 2026 nominal PBG updates—that falls to `~US$ 9,358` under CEPAL's harmonized index `83` and masks intra-provincial municipal dispersion).
- **Single-Source Climate Un-Splicing (Rancagua):** `Rancagua` uses un-spliced `Climate-Data.org` modeled normals (`22.1 / 7.2 / 14.7 °C`, `JFM 26.8 °C`, `JJA 2.2 °C`, `DTR 11.1 °C`, `ev = C` → **Tier 2**), eliminating all `ND` cells across the 45 cities.
- **Administrative-unit boundaries:** Argentina audits *municipios / partidos / CABA* (`Rosario 1,030,069` private-dwelling municipal total vs. `1,348,725` Departamento Rosario); Brazil audits *municípios*; Chile audits *comunas*; Paraguay audits *distritos* (0 qualifying); Uruguay audits *localidades censales* (`Montevideo 1,287,452` urban locality vs. `1,302,954` department; World Bank 2025 GDP/cap `US$ 25,216`).
- **45/45 Global `GDL-23` Parity, PPP Context & Scale Isolation:** All 45 cities now carry comparable Global Data Lab `SHDI v10.2` (`GDL-23`) regional scores—including Brazil (`PR 0.795`, `RS 0.801`, `SC 0.801`) alongside `IDHM-10`—enabling neutral single-scale sorting while isolating domestic scales (`IDHM-10`, `IDH-CL24`, `IDHP-24`, `IDHDep-22`, `IDERE-22`). Nominal USD GDP/cap is paired inline with World Bank 2025 national PPP multipliers (`UY 1.52×`, `CL 2.10×`, `AR/BR 2.19×`) to expose price-level distortion, while `*` flags mining (`Antofagasta`) and industrial (`São José dos Pinhais`) skew.
- **MAUP Mitigation & Rancagua Köppen:** Applying the OECD `>250k` threshold to local units expands 15 urban regions into 45 rows (`23` Gran Buenos Aires, `6` Gran Santiago); the UI includes a neutral `1 representante por área metropolitana` deduplication toggle while preserving official administrative units by default. `Rancagua` (`22.1 °C` Jan mean) is classified strictly as `Csa`.
- **Chile regional GDP & denominator note:** All 12 surviving Chilean *comunas* use official Banco Central de Chile **2024** regional GDP per capita (`CCNN2018_PIB_REGIONAL_PERCAPITA`: `Antofagasta US$ 49,062*`, `Metropolitana US$ 14,931`, `O'Higgins US$ 14,678`, `Coquimbo US$ 12,468`, `Valparaíso US$ 11,792`). Censo 2024 raw communal counts carry an estimated ~7.2% undercount relative to INE resident projections.

- **Intentional homicides per 100k (`hom_rate`, 45/45 verified for 2025):** Argentina uses official `SNIC 2025` intentional homicides (`[M]` municipal/department including revised `Rosario 8.1` [Departamento Rosario] and `Mar del Plata 5.6` [General Pueyrredón]; `Córdoba 2.9` COPEC/SNIC; `[P]` `CABA 2.5`); Brazil uses `FBSP 20º Anuário 2026` (`2025` municipal **MVI**, which includes police-intervention deaths—running `+50%` to `+83%` above pure `SESP-PR` *homicídio doloso* in Paraná, annotated in card `notes`); Chile uses `Informe Nacional de Víctimas de Homicidios Consumados 2025` (`SPD` `[R]` regional rates, with Fiscalía RM's `2.5–8.7` prosecutorial range annotated in Santiago `notes`); Uruguay uses `Ministerio del Interior — Anuario AECA 2025` (`[P]` Montevideo `16.0`, `211` victims).
- **Life expectancy at birth (`life_exp`, 45/45 verified, `0` `ND`):** All 45 cities use official both-sexes subnational life tables: Argentina `INDEC 2022` (`CABA 79.4`, `Córdoba 76.6`, `Buenos Aires 76.0`, `Santa Fe 76.0`), Brazil `IBGE` Revisão 2024 (`SC 78.3`, `RS 77.2`, `PR 76.8`; IBGE's Nov 2026 *Tábua 2025* covers national Brazil only at `76.9`), Chile `BCN/INE` Censo 2024–2025 (`Coquimbo 82.1`, `RM 82.0`, `Valparaíso 81.8`, `O'Higgins 81.1`, `Antofagasta 79.2`), and Uruguay `INE` Revisión 2025 (`Montevideo 76.2`, `2021–2023` average). Note that the `2022` (Argentina) and `2021–2023` (Uruguay) windows still reflect residual pandemic mortality.
- **Climate normal refinements:** `Maipú` (`Pudahuel DMC 330021`) uses corroborated Jan `Tmin 12.9 °C` (`dtr 17.3 °C`, within Tier 2's `<= 18.0 °C` cap), `Montevideo Prado` confirms `rh_pct = 76.0%`, and `Caxias do Sul` (`INMET 83942`, `ev = A*`) notes its 11-month 1991–2020 implied mean (`~17.1 °C`) alongside its `16.8 °C` 1981–2010 fill.

## License

To preserve the 7-file flat-root structure without extra boilerplate files, this repository uses a dual license:

- **Data & Documentation (`cities.json`, `README.md`, `SOURCES.md`, `AGENTS.md`):** Dedicated to the public domain under **CC0 1.0 Universal** (<https://creativecommons.org/publicdomain/zero/1.0/>).
- **Source Code (`index.html`, `style.css`, `app.js`):** Copyright (c) 2026 Rob Niemeyer. Licensed under the **MIT License** (<https://opensource.org/license/mit>): permission is hereby granted, free of charge, to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the software, subject to retaining this copyright and permission notice, provided "AS IS" without warranty of any kind.
