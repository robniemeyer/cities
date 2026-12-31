# Mild-to-Cold, Low-Variation, Low-Altitude, Humid Cities (>200k) in South America

Minimal, zero-build, audited reference across **Argentina, Brazil, Chile, Paraguay, and Uruguay** (`227` local administrative jurisdictions over 200,000 inhabitants), stored in a single canonical `cities.csv` and browsable directly via `index.html` (`pt-BR`, Blades CSS).

---

## Quickstart

Serve the repository root over HTTP (required so `index.html` can fetch `./cities.csv`):

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`, or deploy the project root directly on Cloudflare Pages or GitHub Pages.

### Optional Offline Blades CSS

`index.html` loads the complete Blades CSS v3 (`blades.min.css`) from jsDelivr CDN with zero custom CSS. To make the project 100% offline-capable:

```bash
curl -fsSL https://cdn.jsdelivr.net/npm/@sveti/blades@3/css/blades.min.css -o blades.min.css
```

Then replace the CDN `<link>` in `index.html` with `<link rel="stylesheet" href="./blades.min.css" />`.

---

## Project Structure

```text
.
├── AGENTS.md      # Rules, schema, physics invariants, persistent ORDER BY, anti-contamination
├── README.md      # Audited universe, Tier 1 table, sensitivity matrix, methodology
├── SOURCES.md     # Primary agencies, vintages, direct URLs, and 2027 watchlist
├── app.js         # Client-side logic (theme, CSV parser, filters, pt-BR formatting)
├── cities.csv     # Single canonical dataset (96 rows, RFC 4180 CSV, English/ISO notation)
└── index.html     # Pure semantic pt-BR HTML (complete Blades CSS v3, zero inline CSS/JS)
```

---

## Audited Universe (`227` Census Jurisdictions >200,000)

| Country | Census | Audited (>200k) | Tier 1 | Tier 2A | Tier 2B | Excluded | 2026 Delta |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Argentina** | 2022 | 47 | 1 | 0 | 27 | 19 | 0 |
| **Brazil** | 2022 | 152 | 4 | 0 | 32 | 116 | +7 |
| **Chile** | 2024 | 22 | 7 | 14 | 1 | 0 | 0 |
| **Paraguay** | 2022 | 5 | 0 | 0 | 0 | 5 | 0 |
| **Uruguay** | 2023 | 1 | 0 | 0 | 1 | 0 | 0 |
| **Total** | — | **227** | **12** | **14** | **61** | **140** | **+7** |

`cities.csv` contains **96 rows**: all **87** qualifying jurisdictions (`12` Tier 1, `14` Tier 2A, `61` Tier 2B), all **5** excluded Paraguayan districts, **1** altitude-boundary exclusion (`Colombo, PR` — IBGE/IPARDES municipal seat at 1,016 m), and **3** population watchlist cases (`Nova Friburgo, RJ` [203,460 in 2026], `Jaraguá do Sul, SC` [203,204 in 2026], and `Iquique, CL` [199,587 in Censo 2024]).

---

## Tier 1: Strict Qualifying Cities (`12` Cities · `9` Non-Arid)

Strict criteria: census `> 200,000`, municipal seat `< 1,000 m`, coldest month `< 18.0 °C`, warmest month `<= 22.0 °C`, annual mean `<= 19.5 °C`, seasonal `ΔT <= 14.0 °C`, summer `DTR <= 14.0 °C`, annual RH `60.0%–90.0%`, and non-`C` evidence grade. Sorted by `ORDER BY country ASC, census_pop DESC, ascii_fold(city) ASC`.

| Country | City | Census Pop. (Year) | Alt. (m) | Köppen | Warm / Cold / Ann. (°C) | ΔT / DTR (°C) | RH (%) | Ev. | GDP per Capita | HDI (Scale-Tagged) |
| :--- | :--- | ---: | ---: | :--- | :--- | :--- | ---: | :---: | :--- | :--- |
| Argentina | **Mar del Plata** | 667,082 (2022) | 15 | `Cfb` | 20.3 / 7.5 / 14.0 | 12.8 / 11.9 | 78.3 | `A` | [M] ~ARS 3.90M (2023) · [P] ARS 16.48M (2025p) | [P] IDHP-24 0.741 · [R] GDL-22 0.858 |
| Brazil | **Curitiba** | 1,773,718 (2022) | 931 | `Cfb` | 21.4 / 13.8 / 17.8 | 7.6 / 9.6 | 80.5 | `A` | [M] BRL 67,691 (~USD 13,565 · 2023) | [M] IDHM-10 0.823 |
| Brazil | **Caxias do Sul** | 463,501 (2022) | 817 | `Cfb` | 21.5 / 12.3 / 16.8 | 9.2 / 9.3 | 78.1 | `A*` | [M] BRL 81,684 (~USD 16,370 · 2023) | [M] IDHM-10 0.782 |
| Brazil | **Ponta Grossa** | 358,371 (2022) | 975 | `Cfb` | 21.4 / 13.8 / 17.8 | 7.6 / 10.4 | 77.2 | `B` | [M] BRL 71,388 (~USD 14,306 · 2023) | [M] IDHM-10 0.763 |
| Brazil | **São José dos Pinhais** | 329,628 (2022) | 908 | `Cfb` | 21.4 / 13.8 / 17.8 | 7.6 / 9.6 | 80.5 | `A` | [M] BRL 103,019 (~USD 20,645 · 2023)* | [M] IDHM-10 0.758 |
| Chile | **Antofagasta** `[Arid-Fog]` | 401,096 (2024) | 40 | `BWk/BWn` | 20.2 / 13.8 / 16.7 | 6.4 / 6.2 | 75.0 | `A` | [R] USD 57,951 [PPP 103,137] (2023)* | [R] GDL-23 0.900 |
| Chile | **Viña del Mar** | 334,871 (2024) | 15 | `Csb` | 17.9 / 12.1 / 14.9 | 5.8 / 8.3 | 76.0 | `A` | [R] USD 13,336 [PPP 23,734] (2023) | [R] GDL-23 0.894 |
| Chile | **Valparaíso** | 284,938 (2024) | 21 | `Csb` | 17.9 / 12.1 / 14.9 | 5.8 / 8.3 | 76.0 | `A` | [R] USD 13,336 [PPP 23,734] (2023) | [R] GDL-23 0.894 |
| Chile | **Puerto Montt** | 277,040 (2024) | 14 | `Cfb` | 14.3 / 6.4 / 10.3 | 7.9 / 10.8 | 85.0 | `A` | [R] USD 13,748 [PPP 24,467] (2023) | [R] GDL-23 0.821 |
| Chile | **Coquimbo** `[Arid-Fog]` | 263,719 (2024) | 15 | `BSk/BWn` | 17.9 / 11.4 / 14.5 | 6.5 / 7.2 | 81.0 | `A` | [R] USD 13,961 [PPP 24,847] (2023) | [R] GDL-23 0.856 |
| Chile | **La Serena** `[Arid-Fog]` | 250,141 (2024) | 28 | `BSk/BWn` | 17.9 / 11.4 / 14.5 | 6.5 / 7.2 | 81.0 | `A` | [R] USD 13,961 [PPP 24,847] (2023) | [R] GDL-23 0.856 |
| Chile | **Concepción** | 230,375 (2024) | 12 | `Csb` | 17.1 / 9.5 / 13.1 | 7.6 / 11.8 | 81.0 | `A` | [R] USD 13,161 [PPP 23,423] (2023) | [R] GDL-23 0.852 |

---

## Threshold Sensitivity Matrix

| Rule Toggle | Delta vs. Baseline Tier 1 (12) | New Total |
| :--- | :--- | :---: |
| **Baseline Strict Tier 1** | Baseline | **12** |
| **Exclude Köppen `B` `[Arid-Fog]` Deserts** | −3 (`Antofagasta`, `Coquimbo`, `La Serena`) | **9** |
| **Require `60%–90%` RH Every Single Month** | −1 (`Puerto Montt`: May–Jun `91%`) | **11** |
| **Ignore Summer Diurnal `DTR` (Seasonal `ΔT <= 14 °C` Only)** | +12 to +13 (`Santiago` 10, `Temuco`, `Los Ángeles`, `Talca`, ±`Rancagua`) | **24–25** |
| **Use Urban-Core / Mean Elevation `< 1,000 m`** | +1 (`Colombo, PR`, mean 954–972 m vs. 1,016 m seat) | **13** |
| **Adopt July 2026 IBGE Estimates** | +1 candidate (`Nova Friburgo, RJ`, pending raw `83745` monthly `Tmean`) | **13** |
| **Relax Warmest-Month Cap to `<= 23.5 °C` & Annual `<= 19.7 °C`** | +7 (`Montevideo`, `La Plata`, `Passo Fundo`, `Pelotas`, `Juiz de Fora`, `Petrópolis`, `Arica`) | **19** |
| **Full Mild/Subtropical Superset (`Tier 1 + 2A + 2B`)** | +75 | **87** |

---

## Methodological & Comparability Guardrails

- **HDI Scale Isolation:** Never compare global HDI (`UNDP HDR 2026` [2025 data]: CL `0.897`, AR `0.861`, UY `0.859`, BR `0.798`, PY `0.767`; `GDL-23`/`GDL-22` regional SHDI) against domestically normalized scales (`IDHM-10`, `IDH-CL24`, `IDHP-24`, `IDHDep-22`, `IDERE-22`).
- **Brazil Upstream Holds:** IBGE postponed *PIB dos Municípios 2024* to **2027** (Nota Técnica 01/2026, Base-2021 SCN transition); 2023 municipal BRL values are converted at Banco Central's 2023 average FX (`R$ 4.99 / USD`). Censo 2022 municipal IDHM remains unpublished.
- **Chile Denominator Warning:** Raw Censo 2024 counts carry a ~7.2% omission vs. INE's reconciled resident population; regional USD/PPP per-capita accounts stay anchored to 2023 until INE publishes Censo-2024 communal/regional projections.
- **Argentina FX Regime:** Official USD conversions fluctuate sharply across FX regimes; Argentine PBG is reported in current `ARS`.
- **GDP Skew (`*`) & Altitude Edge Cases:** Extractive (`Antofagasta`), port (`Itajaí`), and industrial/corporate hubs (`Barueri`, `Osasco`, `São José dos Pinhais`) inflate local GDP/cap above median household income. `Franca, SP` (996.07 m IGC vs. 1,040 m Wiki) remains excluded on thermal criteria (`18.7 °C` coldest month; `21.4 °C` annual).
