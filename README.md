# Cities

Minimal 5-country audited reference of mild-to-cold, low-variation cities (>200k) across `Argentina`, `Brazil`, `Chile`, `Paraguay`, and `Uruguay`, stored in a single flat `cities.json` and browsable in a mobile-first, table-free card UI (`index.html` + `style.css` [Atomic CSS] + `app.js` on top of Blades CSS v3.1.6, zero build step).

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
├── AGENTS.md      # Maintenance contract, 22-key typed JSON schema, invariants, ORDER BY
├── README.md      # Audited universe, Tier 1 overview, Data Dictionary, license
├── SOURCES.md     # Primary agencies, authority grades, verification dates, and URLs
├── app.js         # Fetch API loader, DOM-safe card renderer, multi-term search, Intl pt-BR, URL sync
├── cities.json    # Single canonical dataset (100 typed JSON objects)
├── index.html     # Pure semantic pt-BR card UI (zero tables, zero inline CSS/JS)
└── style.css      # Unlayered Atomic CSS architecture over @layer blades (WCAG 2.2 AA)
```

## Active Filter Policy & Sort Order

- **Population:** `> 200,000` strictly in the latest official national census (`Argentina`, `Brazil`, `Paraguay` 2022; `Uruguay` 2023; `Chile` 2024). Watchlist holds four selected near-threshold census candidates (`180,000–200,000`, non-exhaustive).
- **Thermal Criteria (Tier 1):** Coldest month `< 18.0 °C`, warmest month `<= 22.0 °C`, annual mean `<= 19.5 °C`, seasonal range `<= 14.0 °C`, warmest-month diurnal range (`DTR`) `<= 14.0 °C`, evidence grade `!= C`.
- **Tier 2A / Tier 2B:** `Tier 2A` holds mild-summer cities (`<= 22.1 °C`) with high summer diurnal swing (`DTR > 14.0 °C`, warm afternoons and cool nights); `Tier 2B` holds warmer-summer subtropical cities (`22.1–24.9 °C`, annual `<= 21.0 °C`, seasonal range `<= 15.0 °C`) or grade-`C` fail-closed records.
- **Altitude (`alt_m`), Ambient Humidity (`rh_pct`), & Desert Tag (`desert_tag`):** **No filter, switch, bonus, or penalty.** Retained purely as neutral informational metadata (`Árido / Neblina` for coastal fog deserts; `Árido` for Patagonian arid/semi-arid steppe-desert).
- **Persistent Sort:** `ORDER BY census_pop DESC, ascii_fold(city) ASC, ascii_fold(country) ASC`.

## Audited Universe (227 Jurisdictions >200,000)

| Country | Census | Audited (>200k) | Tier 1 | Tier 2A | Tier 2B | Excluded |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Argentina** | 2022 | 47 | 4 | 0 | 27 | 16 |
| **Brazil** | 2022 | 152 | 5 | 0 | 32 | 115 |
| **Chile** | 2024 | 22 | 7 | 14 | 1 | 0 |
| **Paraguay** | 2022 | 5 | 0 | 0 | 0 | 5 |
| **Uruguay** | 2023 | 1 | 0 | 0 | 1 | 0 |
| **Total** | — | **227** | **16** | **14** | **61** | **136** |

`cities.json` holds **100 entries**: all **91** qualifying jurisdictions (`16` Tier 1, `14` Tier 2A, `61` Tier 2B), **4** selected near-threshold Watchlist entries (`Iquique`, `Nova Friburgo`, `Jaraguá do Sul`, `Guarapuava`), and all **5** audited Paraguayan districts (`Excluded`).

## Tier 1: All 16 Qualifying Cities (`ORDER BY census_pop DESC, city ASC`)

| City | Province / Region | Country | Census Pop. | Alt. (m, info) | Köppen | Desert (info) | Max Summer JFM / Ann. / Min Winter JJA (°C) | Range / DTR (°C) | RH (%, info) | Ev. | GDP per Capita (USD, FX 2026-12-31) | HDI (Scale-Tagged) |
| :--- | :--- | :--- | ---: | ---: | :--- | :--- | :--- | :--- | ---: | :---: | :--- | :--- |
| **Curitiba** | Paraná | Brazil | 1,773,718 (2022) | 931 | `Cfb` | — | 26.3 / 17.8 / 9.9 | 7.6 / 9.6 | 80.5 | `A` | [M] USD 11,924 (2023) | [M] IDHM-10 0.823 |
| **Mar del Plata** | Buenos Aires | Argentina | 667,082 (2022) | 15 | `Cfb` | — | 25.2 / 14.0 / 3.8 | 12.8 / 11.9 | 78.3 | `A` | [M] ~USD 2,394 (2023) · [P] USD 10,118 (2025) | [P] IDHP-24 0.741 · [R] GDL-22 0.858 |
| **Salta** | Salta | Argentina | 591,113 (2022) | 1,152 | `Cwa` | — | 26.4 / 16.9 / 4.1 | 11.6 / 12.4 | 71.9 | `A` | [N] USD 9,271 (2025; below nat. avg) | [P] IDHP-24 0.719 · [R] GDL-22 0.860 |
| **Caxias do Sul** | Rio Grande do Sul | Brazil | 463,501 (2022) | 817 | `Cfb` | — | 26.1 / 16.8 / 9.3 | 9.2 / 9.3 | 78.1 | `A*` | [M] USD 14,389 (2023) | [M] IDHM-10 0.782 |
| **Antofagasta** | Antofagasta | Chile | 401,096 (2024) | 40 | `BWk/BWn` | Arid / Fog | 23.3 / 16.7 / 12.1 | 6.4 / 6.2 | 75.0 | `A` | [R] USD 57,951 [PPP 103,137] (2023)* | [R] GDL-23 0.900 |
| **Ponta Grossa** | Paraná | Brazil | 358,371 (2022) | 975 | `Cfb` | — | 27.1 / 17.8 / 9.5 | 7.6 / 10.4 | 77.2 | `B` | [M] USD 12,575 (2023) | [M] IDHM-10 0.763 |
| **Viña del Mar** | Valparaíso | Chile | 334,871 (2024) | 15 | `Csb` | — | 22.0 / 14.9 / 8.4 | 5.8 / 8.3 | 76.0 | `A` | [R] USD 13,336 [PPP 23,734] (2023) | [R] GDL-23 0.894 |
| **São José dos Pinhais** | Paraná | Brazil | 329,628 (2022) | 908 | `Cfb` | — | 26.3 / 17.8 / 9.9 | 7.6 / 9.6 | 80.5 | `A` | [M] USD 18,147 (2023)* | [M] IDHM-10 0.758 |
| **San Salvador de Jujuy** | Jujuy | Argentina | 310,943 (2022) | 1,259 | `Cwb/Cwa` | — | ND / 16.7 / ND | 11.1 / 11.5 | 76.1 | `A` | [P] USD 9,350 (DIPEC; 2025) · [N] USD 9,271 (2025) | [P] IDHP-24 0.761 · [R] GDL-22 0.860 |
| **Valparaíso** | Valparaíso | Chile | 284,938 (2024) | 21 | `Csb` | — | 22.0 / 14.9 / 8.4 | 5.8 / 8.3 | 76.0 | `A` | [R] USD 13,336 [PPP 23,734] (2023) | [R] GDL-23 0.894 |
| **Puerto Montt** | Los Lagos | Chile | 277,040 (2024) | 14 | `Cfb` | — | 19.3 / 10.3 / 3.9 | 7.9 / 10.8 | 85.0 | `A` | [R] USD 13,748 [PPP 24,467] (2023) | [R] GDL-23 0.821 |
| **Coquimbo** | Coquimbo | Chile | 263,719 (2024) | 15 | `BWk/BWn` | Arid / Fog | 21.1 / 14.5 / 7.9 | 6.5 / 7.2 | 81.0 | `A` | [R] USD 13,961 [PPP 24,847] (2023) | [R] GDL-23 0.856 |
| **La Serena** | Coquimbo | Chile | 250,141 (2024) | 28 | `BWk/BWn` | Arid / Fog | 21.1 / 14.5 / 7.9 | 6.5 / 7.2 | 81.0 | `A` | [R] USD 13,961 [PPP 24,847] (2023) | [R] GDL-23 0.856 |
| **Colombo** | Paraná | Brazil | 232,212 (2022) | 1,016 | `Cfb` | — | 26.3 / 17.8 / 9.9 | 7.6 / 9.6 | 80.5 | `A` | [M] USD 5,787 (2023) | [M] IDHM-10 0.733 |
| **Concepción** | Biobío | Chile | 230,375 (2024) | 12 | `Csb` | — | 22.3 / 13.1 / 6.1 | 7.6 / 11.8 | 81.0 | `A` | [R] USD 13,161 [PPP 23,423] (2023) | [R] GDL-23 0.852 |
| **Comodoro Rivadavia** | Chubut | Argentina | 201,228 (2022) | 61 | `BSk/BWk` | Arid | 24.7 / 13.2 / ND | 13.1 / 12.8 | 49.3 | `A` | [N] USD 9,271 (2025; above nat. avg) | [P] IDHP-24 0.763 · [R] GDL-22 0.857 |

## Data Dictionary (`cities.json` — 22 Keys)

| Key | Type | Meaning & Units |
| :--- | :--- | :--- |
| `country` | `string` | Country name in English (`Argentina`, `Brazil`, `Chile`, `Paraguay`, `Uruguay`) |
| `province` | `string` | Official first-level administrative unit (Province / State / Region / Department) |
| `city` | `string` | Jurisdiction name |
| `census_pop` | `integer` | Official national census population |
| `census_year` | `integer` | National census year (`2022`, `2023`, or `2024`) |
| `alt_m` | `integer` | Official seat elevation in meters above sea level (informational) |
| `koppen` | `string` | Köppen-Geiger climate code on latest primary normals |
| `desert_tag` | `string \| null` | Neutral moisture/desert metadata (`"arid_fog"`, `"arid"`, or `null`) |
| `t_warm` | `number \| null` | Warmest-month mean temperature (°C) |
| `t_cold` | `number \| null` | Coldest-month mean temperature (°C) |
| `t_ann` | `number \| null` | Annual mean temperature, Jan–Dec (°C) |
| `t_sum_max` | `number \| null` | Average maximum summer temperature, Jan–Mar (°C; `null` = `ND`) |
| `t_win_min` | `number \| null` | Average minimum winter temperature, Jun–Aug (°C; `null` = `ND`) |
| `delta_t` | `number \| null` | Seasonal temperature range `t_warm - t_cold` (°C) |
| `dtr` | `number \| null` | Warmest-month mean diurnal temperature range `Tmax - Tmin` (°C) |
| `rh_pct` | `number \| null` | Annual mean ambient relative humidity in `%` (informational) |
| `ev` | `string` | Climate evidence grade (`A`, `A*`, `A/B`, `B`, `C`) |
| `climate_tier` | `string` | Thermal-only classification (`Tier 1`, `Tier 2A`, `Tier 2B`, `Unverified`, `Excluded`) |
| `tier` | `string` | Final census-baseline classification (`Tier 1`, `Tier 2A`, `Tier 2B`, `Watchlist`, `Excluded`) |
| `gdp_pc` | `array<object>` | Canonical native-currency GDP/cap records (`g`, `cur`, `val` in exact local units, `yr`, optional `ppp`, `approx`, `skew`, `rel`, `src`); converted to USD in `app.js` via `FX_PER_USD` |
| `hdi` | `array<object>` | Typed scale-tagged HDI records (`g`, `scale`, `val`) |
| `notes` | `string` | Station ID, monthly RH range, and methodological notes |

## Key Notes & Methodological Guardrails

- **Administrative-unit boundaries:** Argentina audits *municipios / partidos / CABA* (`Salta 591,113` municipality vs. `627,704` Depto Capital; `San Salvador de Jujuy 310,943` vs. `320,990` Depto); Brazil audits *municípios*; Chile audits *comunas*; Paraguay audits *distritos*; Uruguay audits *localidades censales* (`Montevideo 1,287,452` urban locality vs. `1,302,954` department; Canelones and Maldonado exceed 200k only as multi-town departments).
- **No Altitude Cutoff Impact:** Across all 227 jurisdictions over 200,000 inhabitants in the five countries, the highest city is San Salvador de Jujuy (`1,259 m`). Higher Andean cities such as Calama, Chile (`2,260 m`, `166,334` in Censo 2024) sit below the 200k qualifying cutoff.
- **San Salvador de Jujuy station nuance:** Uses the in-city SMN 1991–2020 station (`87043` UNJu, `1,302 m`, Dec `21.3 °C`, Tier 1) rather than the airport (`87046`, 33 km southeast at `905 m`, Dec `24.0 °C`, Tier 2B).
- **Köppen 1991–2020 aridity precision:** On 1991–2020 normals, `La Serena` and `Coquimbo` (`83.2 mm` annual precipitation vs. `145.0 mm` desert threshold) classify strictly as `BWk/BWn`, while `Comodoro Rivadavia` (`258.0 mm` vs. `202.0 mm` even-regime cutoff) classifies as `BSk/BWk`.
- **HDI scale isolation:** UNDP HDR 2026 global anchors (`CL 0.897`, `AR 0.861`, `UY 0.859`, `BR 0.798`, `PY 0.767`) and `GDL` regional scores are not directly comparable to domestic scales (`IDHM-10`, `IDH-CL24`, `IDHP-24`, `IDERE-22`).
- **USD FX Standardization (`2026-12-31`) & GDP skew (`*`):** `cities.json` retains exact primary-agency local currency values (`BRL`, `ARS`, `USD`), while `app.js` standardizes UI display to `US$` using a single `FX_PER_USD` table (official closing rates in effect on `2026-12-31`: `1 USD = BRL 5.6768` BCB PTAX; `1 USD = ARS 1,628.80` BCRA Com. "A" 3500). Update `FX_AS_OF` and `FX_PER_USD` at the top of `app.js` whenever refreshing rates. Note that converting older nominal local-currency series in high-inflation regimes (specifically 2023 `ARS` for `Buenos Aires (CABA)` and `Mar del Plata [M]`) at 2026 spot FX understates their historical USD level relative to 2025 `ARS` series. Mining (`Antofagasta`), ports (`Itajaí`), and corporate/industrial hubs (`Barueri`, `Osasco`, `São José dos Pinhais`) elevate local GDP/cap above median household income (`*`).
- **Chile denominator warning:** Censo 2024 raw counts carry a ~7.2% undercount relative to INE resident estimates; regional GDP/cap remains anchored to 2023 accounts pending Censo-2024-rebased INE regional projections.

## License

To preserve the 7-file flat-root structure without extra boilerplate files, this repository uses a dual license:

- **Data & Documentation (`cities.json`, `README.md`, `SOURCES.md`, `AGENTS.md`):** Dedicated to the public domain under **CC0 1.0 Universal** (<https://creativecommons.org/publicdomain/zero/1.0/>).
- **Source Code (`index.html`, `style.css`, `app.js`):** Licensed under the **MIT License** (<https://opensource.org/license/mit>).
