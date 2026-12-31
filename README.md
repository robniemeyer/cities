# Cities

Minimal 5-country audited reference of mild-to-cold, low-variation cities (>200k) across `Argentina`, `Brazil`, `Chile`, `Paraguay`, and `Uruguay`, stored in a single flat `cities.json` and browsable in a mobile-first, table-free card UI (`index.html` + `style.css` [Atomic CSS] + `app.js` on top of complete Blades CSS v3, zero build step).

## Preview Locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` (or deploy the repository root directly on GitHub Pages / Cloudflare Pages).

To run 100% offline without the jsDelivr CDN, download the complete layered Blades stylesheet into the root and point `<link>` in `index.html` to `./blades.layered.min.css`:

```bash
curl -fsSL https://cdn.jsdelivr.net/npm/@sveti/blades@3/css/blades.layered.min.css -o blades.layered.min.css
```

## Project Structure (7 Flat Root Files)

```text
cities/
├── AGENTS.md      # Rules, 21-column schema, physics invariants, persistent ORDER BY
├── README.md      # Audited universe, Tier 1 overview, methodology
├── SOURCES.md     # Primary agencies, vintages, and direct URLs
├── app.js         # Fetch API loader, filters, pt-BR formatting, and card renderer
├── cities.json    # Single canonical dataset (100 typed JSON objects)
├── index.html     # Pure semantic pt-BR card UI (zero tables, zero inline CSS/JS)
└── style.css      # Atomic CSS utility architecture layered over Blades CSS v3
```

## Active Filter Policy & Sort Order

- **Population:** `> 200,000` in latest official national census (Watchlist: `>= 170,000` or 2026 official est. `> 200,000`).
- **Thermal Criteria (Tier 1 Strict):** Coldest month `< 18.0 °C`, warmest month `<= 22.0 °C`, annual mean `<= 19.5 °C`, seasonal range `<= 14.0 °C`, warmest-month diurnal range `<= 14.0 °C`, evidence grade `!= C`.
- **Altitude (`alt_m`), Ambient Humidity (`rh_pct`), & Desert Tag (`desert_tag`):** **No filter, switch, bonus, or penalty.** Retained purely as neutral informational metadata (`Árido / Neblina` for coastal Humboldt fog deserts; `Árido` for Patagonian cold desert).
- **Persistent Sort:** `ORDER BY census_pop DESC, ascii_fold(city) ASC`.

## Audited Universe (227 Jurisdictions >200,000)

| Country | Census | Audited (>200k) | Tier 1 | Tier 2A | Tier 2B | Excluded | 2026 Delta |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Argentina** | 2022 | 47 | 4 | 0 | 27 | 16 | 0 |
| **Brazil** | 2022 | 152 | 5 | 0 | 32 | 115 | +7 |
| **Chile** | 2024 | 22 | 7 | 14 | 1 | 0 | 0 |
| **Paraguay** | 2022 | 5 | 0 | 0 | 0 | 5 | 0 |
| **Uruguay** | 2023 | 1 | 0 | 0 | 1 | 0 | 0 |
| **Total** | — | **227** | **16** | **14** | **61** | **136** | **+7** |

`cities.json` holds **100 entries**: all **91** qualifying jurisdictions (`16` Tier 1, `14` Tier 2A, `61` Tier 2B), **4** Watchlist entries (`Iquique`, `Nova Friburgo`, `Jaraguá do Sul`, `Guarapuava`), and all **5** audited Paraguayan districts (`Excluded`).

## Tier 1: All 16 Strict Qualifying Cities (`ORDER BY census_pop DESC, city ASC`)

| City | Province / Region | Country | Census Pop. | Alt. (m, info) | Köppen | Desert (info) | Warm / Cold / Ann. (°C) | Range / DTR (°C) | RH (%, info) | Ev. | GDP per Capita | HDI (Scale-Tagged) |
| :--- | :--- | :--- | ---: | ---: | :--- | :--- | :--- | :--- | ---: | :---: | :--- | :--- |
| **Curitiba** | Paraná | Brazil | 1,773,718 (2022) | 931 | `Cfb` | — | 21.4 / 13.8 / 17.8 | 7.6 / 9.6 | 80.5 | `A` | [M] BRL 67,691 (~USD 13,565 · 2023) | [M] IDHM-10 0.823 |
| **Mar del Plata** | Buenos Aires | Argentina | 667,082 (2022) | 15 | `Cfb` | — | 20.3 / 7.5 / 14.0 | 12.8 / 11.9 | 78.3 | `A` | [M] ~ARS 3.90M (2023) · [P] ARS 16.48M (2025) | [P] IDHP-24 0.741 · [R] GDL-22 0.858 |
| **Salta** | Salta | Argentina | 627,704 (2022) | 1,152 | `Cwa` | — | 21.7 / 10.1 / 16.9 | 11.6 / 12.4 | 71.9 | `A` | [N] ARS 15.10M (2025; Salta below nat. avg) | [P] IDHP-24 0.719 · [R] GDL-22 0.860 |
| **Caxias do Sul** | Rio Grande do Sul | Brazil | 463,501 (2022) | 817 | `Cfb` | — | 21.5 / 12.3 / 16.8 | 9.2 / 9.3 | 78.1 | `A*` | [M] BRL 81,684 (~USD 16,370 · 2023) | [M] IDHM-10 0.782 |
| **Antofagasta** | Antofagasta | Chile | 401,096 (2024) | 40 | `BWk/BWn` | Arid / Fog | 20.2 / 13.8 / 16.7 | 6.4 / 6.2 | 75.0 | `A` | [R] USD 57,951 [PPP 103,137] (2023)* | [R] GDL-23 0.900 |
| **Ponta Grossa** | Paraná | Brazil | 358,371 (2022) | 975 | `Cfb` | — | 21.4 / 13.8 / 17.8 | 7.6 / 10.4 | 77.2 | `B` | [M] BRL 71,388 (~USD 14,306 · 2023) | [M] IDHM-10 0.763 |
| **Viña del Mar** | Valparaíso | Chile | 334,871 (2024) | 15 | `Csb` | — | 17.9 / 12.1 / 14.9 | 5.8 / 8.3 | 76.0 | `A` | [R] USD 13,336 [PPP 23,734] (2023) | [R] GDL-23 0.894 |
| **São José dos Pinhais** | Paraná | Brazil | 329,628 (2022) | 908 | `Cfb` | — | 21.4 / 13.8 / 17.8 | 7.6 / 9.6 | 80.5 | `A` | [M] BRL 103,019 (~USD 20,645 · 2023)* | [M] IDHM-10 0.758 |
| **San Salvador de Jujuy** | Jujuy | Argentina | 310,943 (2022) | 1,259 | `Cwb/Cwa` | — | 21.3 / 10.2 / 16.7 | 11.1 / 11.5 | 76.1 | `A` | [P] USD 9,350 (DIPEC) · [N] ARS 15.10M (2025) | [P] IDHP-24 0.761 · [R] GDL-22 0.860 |
| **Valparaíso** | Valparaíso | Chile | 284,938 (2024) | 21 | `Csb` | — | 17.9 / 12.1 / 14.9 | 5.8 / 8.3 | 76.0 | `A` | [R] USD 13,336 [PPP 23,734] (2023) | [R] GDL-23 0.894 |
| **Puerto Montt** | Los Lagos | Chile | 277,040 (2024) | 14 | `Cfb` | — | 14.3 / 6.4 / 10.3 | 7.9 / 10.8 | 85.0 | `A` | [R] USD 13,748 [PPP 24,467] (2023) | [R] GDL-23 0.821 |
| **Coquimbo** | Coquimbo | Chile | 263,719 (2024) | 15 | `BSk/BWn` | Arid / Fog | 17.9 / 11.4 / 14.5 | 6.5 / 7.2 | 81.0 | `A` | [R] USD 13,961 [PPP 24,847] (2023) | [R] GDL-23 0.856 |
| **La Serena** | Coquimbo | Chile | 250,141 (2024) | 28 | `BSk/BWn` | Arid / Fog | 17.9 / 11.4 / 14.5 | 6.5 / 7.2 | 81.0 | `A` | [R] USD 13,961 [PPP 24,847] (2023) | [R] GDL-23 0.856 |
| **Colombo** | Paraná | Brazil | 232,212 (2022) | 1,016 | `Cfb` | — | 21.4 / 13.8 / 17.8 | 7.6 / 9.6 | 80.5 | `A` | [M] BRL 32,853 (~USD 6,584 · 2023) | [M] IDHM-10 0.733 |
| **Concepción** | Biobío | Chile | 230,375 (2024) | 12 | `Csb` | — | 17.1 / 9.5 / 13.1 | 7.6 / 11.8 | 81.0 | `A` | [R] USD 13,161 [PPP 23,423] (2023) | [R] GDL-23 0.852 |
| **Comodoro Rivadavia** | Chubut | Argentina | 201,228 (2022) | 61 | `BWk` | Arid | 19.8 / 6.7 / 13.2 | 13.1 / 12.8 | 49.3 | `A` | [N] ARS 15.10M (2025; Chubut above nat. avg) | [P] IDHP-24 0.763 · [R] GDL-22 0.857 |

## Key Notes & Methodological Guardrails

- **No Altitude Cutoff Impact:** Across all 227 jurisdictions over 200,000 inhabitants in the five countries, the highest city is San Salvador de Jujuy (`1,259 m`). Higher Andean cities such as Calama, Chile (`2,260 m`, `166,334` pop. in Censo 2024) sit below both the `200,000` qualifying cutoff and the `170,000` census watchlist cutoff.
- **San Salvador de Jujuy station nuance:** Uses the in-city SMN 1991-2020 station (`87043` UNJu, `1,302 m`, Dec `21.3 °C`, Tier 1) rather than the airport (`87046`, 33 km southeast at `905 m`, Dec `24.0 °C`, Tier 2B).
- **Still excluded on thermal criteria:** Brasília (`1,172 m`), Anápolis (`1,017 m`), Águas Lindas de Goiás (`1,180 m`), and Franca fail non-tropical thermal gates (`t_cold >= 18.0 °C`, `t_ann > 21.0 °C`); San Luis (`15.2 °C`), Bahía Blanca (`16.0 °C`), Gran Mendoza (`17.0 °C`), San Rafael (`17.0 °C`), and Neuquén (`18.1 °C`) exceed the `15.0 °C` seasonal variation cap.
- **HDI scale isolation:** UNDP HDR 2026 global anchors (`CL 0.897`, `AR 0.861`, `UY 0.859`, `BR 0.798`, `PY 0.767`) and `GDL` regional scores are not directly comparable to domestic scales (`IDHM-10`, `IDH-CL24`, `IDHP-24`, `IDERE-22`).
- **GDP skew (`*`) & Brazil FX:** Mining (`Antofagasta`), ports (`Itajaí`), and industrial/corporate hubs (`Barueri`, `Osasco`, `São José dos Pinhais`) elevate local GDP/cap above median household income. Brazilian 2023 IBGE municipal BRL is converted to 2023 nominal USD at Banco Central's 2023 average rate (`BRL 4.99 / USD`); IBGE deferred 2024 municipal GDP to 2027 (Nota Técnica 01/2026).
- **Chile denominator warning:** Censo 2024 raw counts carry a ~7.2% undercount relative to INE resident estimates; regional GDP/cap remains anchored to 2023 accounts pending Censo-2024-rebased INE regional projections.
