# SOURCES.md

Authoritative provenance registry sorted by `ORDER BY country ASC, domain ASC, ascii_fold(agency) ASC`.

---

## 1. Primary & Audited Sources

| Country | Domain | Agency & Vintage | Tier | Reference URL |
| :--- | :--- | :--- | :---: | :--- |
| **Argentina** | Climate | SMN — 1991–2020 normals (La Plata 87593, Mar del Plata 87692, OCBA, Ezeiza) | `primary` | <https://www.smn.gob.ar/estadisticas> |
| **Argentina** | Demographics | INDEC — Censo 2022 definitive (47 >200k incl. Ezeiza 201,511, La Plata 768,470) & 2022–2035 proj. | `primary` | <https://www.indec.gob.ar/ftp/cuadros/publicaciones/estimaciones_departamentos_2022_2035.pdf> |
| **Argentina** | Socioeconomic | DPE-PBA — 2025 prelim PBG (ARS 288.85T; ~ARS 16.48M/cap) | `primary` | <https://www.datospba.com/informes/pbg-pba-2025> |
| **Argentina** | Socioeconomic | GCABA / IDECBA — CABA 2023 PBG (ARS 10.90M/cap) | `primary` | <https://buenosaires.gob.ar/sites/default/files/2026-10/Panorama%20Econ%C3%B3mico%20de%20la%20Ciudad.pdf> |
| **Argentina** | Socioeconomic | IPEC Santa Fe — 2025 prelim PBG (ARS 19.87M/cap; nat. ARS 15.10M) | `primary` | <https://rafaelainforma.com/contenido/31352/santa-fe-cerro-2025-con-una-suba-real-del-55-en-su-producto-bruto-geografico> |
| **Argentina** | Socioeconomic | PNUD Argentina — Mapa del Desarrollo Humano 2026 (IDHDep 2022, José C. Paz 0.707) | `primary` | <https://www.undp.org/sites/g/files/zskgke326/files/2026-10/pnud_2026_mapa_del_dh-el_idh_departamental-web.pdf> |
| **Argentina** | Socioeconomic | PNUD Argentina — Mapa del Desarrollo Humano 2026 (IDHP 2024) | `primary` | <https://www.undp.org/sites/g/files/zskgke326/files/2026-10/pnud_2026_mapa_del_dh-el_idh_provincial-subir_web.pdf> |
| **Brazil** | Climate | Climate-Data.org — 1991–2021 modeled (C grade: Cascavel, Itajaí, Jaraguá do Sul, Jundiaí, Petrópolis, SJC) | `modeled` | <https://pt.climate-data.org/america-do-sul/brasil/> |
| **Brazil** | Climate | DAE Jundiaí / IAC — Official Jan max 29.8 °C conflict (fail-closed [C] hold) | `primary` | <https://daejundiai.com.br/wp-content/uploads/2020/05/Resumo-Executivo-Plano-Municipal-de-Recursos-Hidricos-DAE-Jundiai.pdf> |
| **Brazil** | Climate | IAPAR / IDR-Paraná — Ponta Grossa Vila Velha 1954–2001 (B) | `secondary_mirror` | <https://pt.wikipedia.org/wiki/Ponta_Grossa> |
| **Brazil** | Climate | INMET — 1991–2020 & 1981–2010 normals (Curitiba 83842, Juiz de Fora 83692, Caxias 83942, SP 83781, Pelotas 83985) | `primary` | <https://portal.inmet.gov.br/normais> |
| **Brazil** | Climate | INMET — Station catalog (83745 Nova Friburgo closed 2003; A624 at 1,070 m) | `primary` | <https://portal.inmet.gov.br/paginas/catalogoaut> |
| **Brazil** | Demographics | IBGE — Censo 2022 (152 >200k) & POP2026 Jul 2026 estimates (159 >200k) | `primary` | <https://ftp.ibge.gov.br/Estimativas_de_Populacao/Estimativas_2026/POP2026_20261029.xlsx> |
| **Brazil** | Demographics | IPARDES — Colombo official municipal seat altitude (1,016 m) | `primary` | <https://prefeitura.colombo.pr.gov.br/wp-content/uploads/2023/05/Ipardes-Colombo.pdf> |
| **Brazil** | FX | Banco Central do Brasil — 2023 annual average BRL/USD (4.99) | `primary` | <https://repositorio.fgv.br/bitstreams/66a9569f-3ddb-4a12-ba01-c9dab143d11a/download> |
| **Brazil** | Socioeconomic | IBGE — Nota Técnica 01/2026 (Base-2021 SCN deferral of 2024 municipal GDP to 2027) | `primary` | <https://biblioteca.ibge.gov.br/visualizacao/livros/liv102283.pdf> |
| **Brazil** | Socioeconomic | IBGE — PIB dos Municípios 2023 | `primary` | <https://www.ibge.gov.br/estatisticas/economicas/contas-nacionais/9088-produto-interno-bruto-dos-municipios.html> |
| **Brazil** | Socioeconomic | PNUD / FJP / IBGE — Radar IDHM 2024 (UF & Metropolitan Regions context) | `primary` | <https://www.undp.org/pt/brazil/desenvolvimento-humano/painel-idhm> |
| **Brazil** | Socioeconomic | PNUD / IPEA / FJP — IDHM 2010 (Censo 2022 municipal pending) | `primary` | <https://www.ipeadata.gov.br/series/ADH_IDHM_HOM> |
| **Chile** | Climate | Climate-Data.org / Weatherbase — Rancagua & Los Ángeles (C grade) | `modeled` | <https://en.climate-data.org/south-america/chile/vi-region-del-libertador-bernardo-o-higgins/rancagua-2053/> |
| **Chile** | Climate | DMC — 1991–2020 normals (Antofagasta, Valparaíso, Puerto Montt, La Serena, Concepción, Temuco, Santiago, Arica, Iquique) | `primary` | <https://climatologia.meteochile.gob.cl/application/informacion/estacionesEnGrupo/ElementosHistoricos> |
| **Chile** | Climate | UTalca Agro — Talca 1991–2020 key-month normals (A*) | `primary` | <https://agronomia.utalca.cl/wp-content/uploads/2025/08/BOLETIN-AGROCLIMATOLOGICO-N%C2%B0-177.pdf> |
| **Chile** | Demographics | INE Chile — Censo 2024 (22 comunas >200k; Iquique 199,587) | `primary` | <https://censo2024.ine.gob.cl/> |
| **Chile** | Socioeconomic | Banco Central de Chile — Regional GDP accounts (2023–2025) | `primary` | <https://si3.bcentral.cl/Siete/ES/Siete/Cuadro/CAP_CCNN/MN_CCNN76/CCNN2018_PIB_REGIONAL/CCNN2018_PIB_REGIONAL> |
| **Chile** | Socioeconomic | PNUD Chile — IDH Comunal 2026 (2024 data, 331 comunas; San Bernardo 0.616) | `primary` | <https://www.undp.org/sites/g/files/zskgke326/files/2026-09/idh_comunal_2026.pdf> |
| **Global** | Socioeconomic | Global Data Lab — Subnational HDI SHDI v9.0 (2022–2023) | `primary` | <https://globaldatalab.org/shdi/archive/> |
| **Global** | Socioeconomic | UNDP — Human Development Report 2026 (HDR-25: CL 0.897, AR 0.861, UY 0.859, BR 0.798, PY 0.767) | `primary` | <https://hdr.undp.org/system/files/documents/national-report-document/hdr26standaloneoverviewen.pdf> |
| **Paraguay** | Climate | DINAC-DMH / NOAA — Asunción & Ciudad del Este (1991–2020 T/P; 1961–1990 RH) | `secondary_mirror` | <https://en.wikipedia.org/wiki/Asunci%C3%B3n> |
| **Paraguay** | Demographics | INE Paraguay — Censo 2022 definitive (5 districts >200k) & Revisión 2025 projections | `primary` | <https://www.ine.gov.py/publicaciones/proyecciones-de-poblacion/> |
| **Paraguay** | Socioeconomic | BCP — Cuentas Regionales Anuales (CRA) 2025 (Nat. USD 7,730, Asunción USD 17,493) | `primary` | <https://www.bcp.gov.py/documents/20117/2915099/Informe_CRA_2025_revisado.pdf/97e88ed1-a2c6-b94b-4104-6662ca152fbb?t=1796826800930> |
| **Uruguay** | Climate | INUMET — 1991–2020 normals (Montevideo Prado urban & Carrasco coastal) | `primary` | <https://www.inumet.gub.uy/clima/estadisticas-climatologicas> |
| **Uruguay** | Demographics | INE Uruguay (via CityPopulation mirror) — Censo 2023 (Montevideo 1,287,452 locality) | `secondary_mirror` | <https://www.citypopulation.de/en/uruguay/cities/> |
| **Uruguay** | Socioeconomic | BCU — National Accounts 2025 (USD 24,765/cap) | `primary` | <https://www.bcu.gub.uy/Comunicados/seggco25176.pdf> |
| **Uruguay** | Socioeconomic | IECON / Udelar — IDERE-UY 2022 (Montevideo 0.740) | `primary` | <https://www.uautonoma.cl/content/uploads/2024/07/IDERE-UY-2024_digital_compressed.pdf> |

---

## 2. 2027 Upstream Watchlist (Next Update Triggers)

- **IBGE Base-2021 *PIB dos Municípios* (2024–2025):** Replaces 2023 Brazilian municipal GDP per capita.
- **INE Chile Censo-2024 Communal Projections:** Resolves Iquique (`199,587` enumerated; `206,358` FONASA) and regional GDP per-capita denominators.
- **PNUD Interactive Explorer Extractions:** Complete communal HDI for Chile's 22 comunas and departmental `IDHDep 2022` for Argentina's 28 qualifying local governments.
- **Targeted Primary Climate Stations:** Jundiaí (`CIIAGRO id=37`), Nova Friburgo (raw `INMET 83745` monthly `Tmean`), Los Ángeles (`DMC 370033`), Ponta Grossa/Cascavel (`IDR-Paraná`), and São José dos Campos (`DECEA-ICEA SBSJ`).
