# Tungsten: reported origins of U.S. imports (local pilot)

**Question.** Across U.S. tungsten imports, which product categories show a broader set of reported
origins, and where does concentration persist?

**Answer (January–September 2025 against January–September 2026, Census imports for consumption).**
Ores and concentrates are the only one of four products whose reported origins broadened, and the
direction holds by tungsten content, gross weight and customs value. Effective origins rose from 2.3 to
5.0 (W content). Bolivia's share fell from 62.8% to 26.8% while its own tonnage rose 16%; the total grew faster.
Concentration persisted, and deepened, in ammonium tungstates (APT): China's share rose from 73.9% to
80.9% although its own W content fell 13%, because Germany's fell 42%. Tungsten powders narrowed
through a shrinking total (−67%). Carbides changed little over the year-to-date window, though over
2022–2025 they broadened under all three measures as China's share fell from 47.2% to 20.6%.

**What could overturn it.** Tungsten-content reporting. In Jan–Sep 2026, 83% of ore W content and 75%
of APT W content sit in entries whose W-to-gross ratio exceeds what the pure compound allows. For
nearly every ore origin that share moved from low or zero in 2025 to most of its 2026 content (Spain
0% → 98%, Mongolia 0% → 72%). Ore W content rose 171% but gross weight 127%. Part of the 2026
W-content increase may therefore be a change in how content was declared. The breadth finding
survives on gross weight and customs value, but magnitudes stated in W content for ores and APT
should be read with that caveat.

This is a research pilot. It has no public route and makes no seed change. It is not linked to any
policy event, commitment or market series, and nothing in it implies a policy moved a trade flow.

## Rebuild

```bash
npm run trade:tungsten:build     # offline: verified extracts → out/ (about 3 s)
npm run trade:tungsten:check     # re-derive every extract from the raw files and compare bytes (about 45 s)
npm run trade:tungsten:extract   # rewrite extract/ from the raw files (only after changing a pin)
node --import tsx --test tests/trade-flows-tungsten.test.ts
```

`build` reads only `extract/` and fails unless `extract/manifest.json` matches the SHA-256 pinned in
`config.ts` (`EXTRACT_MANIFEST_SHA256`) and every extract matches its manifest hash. `check` and
`extract` need the raw downloads in `.trade-raw/` (gitignored; about 1.3 GB). Fetch each file listed in
`config.ts` `RAW_SOURCES` to `.trade-raw/<kind>/<file>`; the scripts refuse any file whose size or
SHA-256 differs. Two consecutive builds produce byte-identical outputs (checked 14 November 2026).

## Files

| Path | What it is |
| --- | --- |
| `config.ts` | Pins (34 raw files with URL, bytes, SHA-256, server date), series, exclusions, windows, comparisons, vintages |
| `extract.ts` | Raw ZIP / JSON / XLSX → small verbatim extracts in `extract/`, with `manifest.json` |
| `analysis.ts` | Pure functions: reconciliation, series × window results, comparisons, robustness |
| `build.ts` | Offline: extracts → `out/` |
| `exhibit.ts` | Renders `out/exhibit.html` (self-contained; data embedded; no network requests) |
| `../lib/` | Reusable: IMDB fixed-width parsers, metrics, USGS Table 2 reader, XLSX reader, hashing helpers |
| `extract/` | 53 extracts (2.1 MB): IMDB rows for the evaluated lines, HTS lines per edition, USGS T1/T2 grids |
| `out/observations.csv` | One row per product × window × reported origin: W kg, gross kg, customs value, entries, shares, plausibility fields |
| `out/comparisons.csv` | Share change and its exact split into own-volume and total terms, every origin, both comparisons, all three measures |
| `out/coverage.csv` | Official totals for every evaluated line and window, selected or excluded |
| `out/summary.json` | Definitions, series, windows, concentration per measure, robustness, coverage, reconciliation |
| `out/crosscheck.json` | USGS comparison, annual and January–August, by product and country |
| `out/crosswalk.json` | HTS lines across eight editions, chapter 99 headings (2025 Basic), Census concordance per file |
| `out/build-manifest.json` | SHA-256 of every output |

## Sources and pins

All sources are official and need no key. The Census Data API now requires a key for every query
(`api.census.gov` redirects to `missing_key.html`); none was requested, so the pilot uses the Census
bulk files.

**Census Merchandise Trade Imports (IMDB) monthly files**, `https://www.census.gov/trade/downloads/<yyyy>/Merch/im_m/IMDB<yymm>.ZIP`,
layout at `https://www.census.gov/foreign-trade/reference/products/layouts/imdb.html`. Retrieved 14 November 2026.

| File | Window(s) | Bytes | SHA-256 | IMP_DETL member date |
| --- | --- | ---: | --- | --- |
| IMDB2212.ZIP | 2022 | 170935295 | `f3725a5cf34572abf7db9bfc6001cd23a88da58331977847c7db336d91b69e63` | 7 Mar 2025 |
| IMDB2312.ZIP | 2023 | 167953446 | `6b29da2c27288487d8cbf1613f4910eac762fcdec0ed88b984ead54a0c2a5eef` | 9 Mar 2026 |
| IMDB2412.ZIP | 2024 | 174664430 | `92646690747882900a3747b9548d5d72d55e6f002c758aad134002740ab404df` | 9 Mar 2026 |
| IMDB2512.ZIP | 2025 | 292255561 | `c6f1c92d5c6fc35ac1957db788276b6112a169545415338b3a0d045ed9125480` | 9 Mar 2026 |
| IMDB2509.ZIP | Jan–Sep 2025; Jan–Aug 2025 | 273226744 | `8d84ce467c4613d1c1d40a64b9c206cd126a65a1f93907cbe0efa585f5352df9` | 9 Mar 2026 |
| IMDB2609.ZIP | Jan–Sep 2026; Jan–Aug 2026 | 236676720 | `f0430277e7f797967564cb5c0c74d4053b49362ba49b2221fcdbfc28783e68b6` | 21 Oct 2026 |

Extraction settings: member `IMP_DETL.TXT` (688-character records), rows whose first ten characters are
one of the evaluated HTS10 codes; `IMP_COMM.TXT` (official commodity totals) and `CONCORD.TXT` for the
same codes; `COUNTRY.TXT` whole. Flow: imports for consumption (`CON_*` fields), not general imports.
Units: quantity 1 is kilograms gross (`KG`), quantity 2 is content kilograms of tungsten (`CKG`), value
is customs value in US dollars, which excludes duty, freight and insurance. Annual windows read the
year-to-date fields of the December file; January–August reads year-to-date minus the September month
fields of the September file.

Vintage: server `last-modified` is 30 June 2026 for the 2022–2025 files, but the member dates show the
2023–2025 detail predates Census's June 2026 annual revision. The headline compares an unrevised 2025
vintage with preliminary 2026.

**USITC Harmonized Tariff Schedule archive (JSON)**, eight editions from 2022 Basic to 2026 Rev 23, used to
verify the crosswalk. **USGS Mineral Industry Surveys, Tungsten** (monthly XLSX, 20 issues from December
2022 to August 2026), used for the cross-check. URLs and hashes for both are in `config.ts`.

## Product crosswalk

Products were defined before any origin data were read. Four series, each tabulated separately by USGS
so each has a product-level cross-check:

| Series | HTS10 line(s) | Stage | W ÷ gross ceiling |
| --- | --- | --- | --- |
| Ores and concentrates | 2611.00.30.00 + 2611.00.60.00 | Mine output | 0.64 (pure scheelite CaWO₄ is 63.9% W; wolframite about 60.5%) |
| Ammonium tungstates (APT) | 2841.80.00.10 | First chemical intermediate | 0.71 (APT tetrahydrate about 70.4% W) |
| Tungsten powders | 8101.10.00.00 | Reduced metal powder | 1.00 |
| Tungsten carbides | 2849.90.30.00 | Carbide feed for cemented carbide | 0.97 (WC 93.9%, W₂C 96.8%) |

Excluded, each with its reason (`config.ts` `EXCLUDED_LINES`):

- Tungsten oxides 2825.90.30.00: USGS reports it inside "Other", so no product-level second extract. Its origin rows are in `coverage.csv`.
- Calcium tungstates 2841.80.00.20 and other tungstates 2841.80.00.50: small, or mixed chemistry.
- Ferrotungsten 7202.80.00.00: two alloys in one line; about 20–50 t W a year.
- Waste and scrap 8101.97.00.00: secondary feed of mixed grade, and the largest W flow.
- Unwrought 8101.94, wire 8101.96, wrought 8101.99.10 and 8101.99.80: gross kilograms only.
- Mixed carbides 3824.30 and carbide tool plates 8209.00.00.30: mixed composition, gross kilograms only.

**Classification breaks: none.** All 32 lines under 2611, 2825.90, 2841.80, 2849.90, 3824.30, 7202.80,
8101 and 8209 have identical codes, indents, descriptions, units and general rates in all eight editions.
`build.ts` fails if a selected line changes. The 2025 Basic edition footnotes several selected lines to
heading 9903.91.01 (additional 25% on products of China entered on or after 27 September 2024); the
heading text is recorded in `crosswalk.json` as context only, and the exhibit does not mark it. The
2026 Rev 23 JSON drops every footnote, which looks like an export artefact; do not cite tariff status from it.

Coverage: the four series hold 50–57% of the tungsten content Census records across all CKG lines in
every window (52% in Jan–Sep 2026).

## Measures

- Reported origin is the country on the entry. It is not the mine country and need not be the processor.
- Three measures, never combined: W content (kg), gross weight (kg), customs value (USD). No unit values are computed.
- Shares are null when the denominator is zero. Effective origins = 1 ÷ Σ share² (inverse Herfindahl–Hirschman index).
  Also reported: origins reporting, origins with at least 1%, largest share, top-three share.
- Share change is split exactly: Δshare = (q₁ − q₀)/Q₁ (own volume) − s₀(Q₁ − Q₀)/Q₁ (change in total). The
  reading column says when a share rose while the origin's own volume fell, or the reverse.
- Two windows compare only when they cover the same months of different years; anything else throws.
- Plausibility: each detail row's W ÷ gross is tested against the series ceiling; W content in rows above it is kept and counted, never dropped.
- Missing quantity: rows with value and zero W content are counted and reported (`rows_value_without_w`); there were none in the selected series.
- Country-group codes (beginning "0") fail the build, so a group total cannot be double-counted. Detail rows
  (district × rate provision × country subcode) are summed, never deduplicated.

## Checks and results

- **Reconciliation:** detail rows sum exactly to Census's own commodity totals (quantity 1, quantity 2,
  value, entries) for every evaluated line, file and basis: 120 of 120 checks.
- **Second extract (USGS MIS, same Census lineage):** in each year's latest USGS issue, 15 of 16 annual
  product totals agree within USGS rounding. The exception is 2024 ores and concentrates (Census file
  1,529 t W; USGS 1,550 t, first published as 1,650 t). All eight January–August product totals agree with
  the USGS year-to-date row. By country (summing the eight monthly issues), every named country agrees
  within rounding for all four products in 2026, and for APT, powders and carbides in 2025. The 2025 ores
  gaps are India (USGS 22 t, Census file 0) and Malaysia (Census file 4.5 t; 0 in the five issues that
  list it), consistent with revisions between USGS's monthly first prints and the 9 March 2026 detail
  file. USGS's 2025 ores total moved from 1,920 t to 1,900 t between issues. Agreement tests this
  pipeline's extraction, not the declarations themselves. (The January issue carries the previous year's
  Total above its month block; the Table 2 reader skips it, and a test covers that layout.)
- **Independent recompute:** a separate Python script, sharing no code with the pipeline, read `IMP_DETL`
  straight from the raw ZIPs and reproduced every Jan–Sep total, effective-origins value and share change
  (177 checks; largest difference 5 × 10⁻¹¹ percentage points).
- **Tests:** `tests/trade-flows-tungsten.test.ts` (17 tests, synthetic fixtures only): field positions and
  space-padded counts, wrong record length, other-year records, country-group rows, a duplicated detail
  row against the official total, missing quantity, all-zero rows, implausible rows, Jan–Aug subtraction,
  zero denominators, mismatched partial-year windows, the decomposition identity, and the USGS cell and table readers (including the January layout).
- **Repo gates (14 November 2026):** `validate`, `lint` (0 errors; 29 warnings, none in these files),
  `typecheck`, `test` (1,346 of 1,346) and `build` pass.

Headline figures, W content, Jan–Sep 2025 → Jan–Sep 2026:

| Series | Total | Effective origins (W / gross / value) | Largest origin |
| --- | --- | --- | --- |
| Ores and concentrates | 1,251 → 3,393 t | 2.3 → 5.0 / 2.7 → 5.3 / 2.5 → 5.9 | Bolivia 62.8% → Spain 30.4% |
| APT | 1,139 → 904 t | 1.6 → 1.4 / 1.8 → 1.6 / 1.8 → 1.3 | China 73.9% → 80.9% |
| Powders | 1,069 → 354 t | 4.7 → 3.0 / 4.8 → 3.0 / 4.8 → 2.9 | Korea 29.5% → Canada 49.0% |
| Carbides | 832 → 1,468 t | 4.0 → 3.7 / 4.0 → 3.8 / 3.9 → 3.9 | Austria 37.2% → 43.0% |

The 2022 → 2025 ores comparison changes direction with the measure and supports no conclusion.

## Exhibit

Two displays were sketched before building:

1. **100% stacked bars**, one per window, segmented by origin. Rejected: it shows shares only, hides the
   total, and makes a share rising on a falling total (APT, powders) look like growth.
2. **Origin ledger** (chosen): per origin, two bars on one shared scale (earlier window grey, later window
   malachite) in absolute units, with the share beside each value, the denominator row above, and a line
   splitting each share change into own volume and change in total. The earlier and later bars also
   differ by position and label, not colour alone; the colour pair is a neutral-plus-accent comparison,
   so it fails the dataviz chroma floor by design and passes the colour-blindness and contrast checks.

Controls switch product, measure and comparison. Tariff lines, windows, denominator, unit, file vintage
and source appear above the chart. A table view, a per-origin tooltip (W, gross, value, W ÷ gross,
entries), a plausibility marker, two CSV downloads and an all-products overview are included. It was
checked in Chromium at 1440, 1280 and 375 px (no horizontal overflow, keyboard focus opens the
tooltip, controls announce the new view). Not tested: screen readers, Safari, Firefox, real touch devices.

Every number in the findings text is read from the outputs, and `exhibit.ts` asserts each sentence's
premise (for example "Bolivia's share falls while its volume rises"). A rebuild from revised files that
breaks a premise fails the build instead of shipping stale prose.

## Reusing the method for another material

Copy the folder, then: choose HTS10 lines and verify them across HTS editions; set a physical content
ceiling per series; pin the IMDB files for matched windows; find a product-level second extract (USGS
MIS or another agency table) and map its names to Census codes; adjust the findings text and its
premises. `../lib/` needs no change for any material Census reports in two quantities.

## Open items

- Test the tungsten-content reporting change directly: mirror data (Eurostat Comext CN 2611 exports from
  Spain to the United States) and the 2026 detail by district and rate provision.
- Rebuild the 2025 windows from the files Census publishes after its June 2026 revision, when a
  regenerated `IMDB2509` exists, and compare.
- Oxides (2825.90.30.00) carry W content but have no product-level second extract; add them if one is found.
- Human editorial review of the exhibit text; nothing here is approved for publication.
