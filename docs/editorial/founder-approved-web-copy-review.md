# Founder-approved web copy implementation

The [replacement ledger](founder-approved-web-copy-ledger.json) accounts for all 93 manifest entries. It records 92 verbatim replacements across 98 source occurrences and one verified unchanged legend (`ES-05.04`). The candidate uses the revised `TU-02.01` supplied on 2 December 2026, pending founder approval. The ledger retains the original manifest wording for that entry. Baseline line numbers refer to the integrated tree at `5448e0f5`. All reviewed blob IDs matched the manifest at `4411f9d3`.

## Repository reconciliation

| PR | Disposition |
| --- | --- |
| [#319](https://github.com/VSSpowerlifting/stratellar/pull/319) | Open draft at `cf283fa1`, with successful CI. This draft candidate includes that exact head and current `main` in its history. It targets `main` so the existing editorial CI workflow runs. If #319 lands first by squash, review the resulting standard diff to confirm it is empty. |
| [#318](https://github.com/VSSpowerlifting/stratellar/pull/318) | Included through its merge at `a4311caa`. The new Escondida presentation links, checksums and prior edition links are present. |
| [#302](https://github.com/VSSpowerlifting/stratellar/pull/302) | Open. The first-party Hemerdon memo move remains on #302. This candidate keeps the current issued memo link. The two PRs overlap on the review record, which must be fingerprinted and reviewed against the combined page if the memo move lands. |
| [#247](https://github.com/VSSpowerlifting/stratellar/pull/247) | Open draft for an earlier fingerprint of the China export-control article. The new review record binds to this candidate. The older draft's metadata and unfinished checks do not carry forward. |

## Source checks

- **TU-02.01.** Tungsten West’s 23 September RNS confirms the binding eight-year term and variable pricing referenced to European APT pricing. Elmet’s Form 8-K identifies tungsten concentrate as the contracted purchase in Item 8.01 and confirms the 22 September release was furnished under Item 7.01. Exhibit 99.1 identifies Elmet’s allied refining network as the intended conversion route. The final sentence assesses commercial value prospectively as deliveries, processing, and payment occur. [Tungsten West RNS 8695V](https://www.lse.co.uk/rns/strategic-tungsten-supply-and-offtake-agreement-oqvcvuui6u6kzx7.html), [Elmet Form 8-K](https://www.sec.gov/Archives/edgar/data/2101698/000121390026102242/ea0306073-8k_elmet.htm), [Elmet Exhibit 99.1](https://www.sec.gov/Archives/edgar/data/2101698/000121390026102242/ea030607301ex99-1.htm)
- **ES-03.01 and ES-06.01.** BHP documents Los Colorados as an ore-processing concentrator and describes the new plant's capacity on a copper production basis. Its August results give the US$5.4–6.3 billion estimate and 230–270 ktpa of copper. The October operating review identifies the US$0.8 billion as gross pre-commitment funding for engineering, permitting, and execution readiness. [BHP Form 20-F technical report](https://www.bhp.com/-/media/documents/investors/annual-reports/2025/bhpform20f2025.pdf#page=980), [August results](https://www.bhp.com/-/media/documents/media/reports-and-presentations/2026/260818_bhpresultsfortheyearended30june2026_exchangerelease.pdf#page=9), [October operating review](https://www.bhp.com/-/media/documents/media/reports-and-presentations/2026/261020_bhpoperationalreviewforthequarterended30september2026-pdf.pdf#page=2)
- **NS-07.01.** The three provisions match section I of Announcement No. 61 at the level summarized. Section I(1) specifies the value share and Annex 1 parts, alongside the detailed legal and suspension treatment already present in the article. [MOFCOM Announcement No. 61](https://interview.mofcom.gov.cn/mofcom_interview/front/opdata/downlodePdfNew?id=439da9350b8d439cba2b9f0ed57a1de6)

## Rendered copy

Chromium loaded all eight routes from the local production build. Each implemented entry matched its exact replacement string in the DOM or metadata at both viewports, with HTML whitespace collapsed for displayed text. This included synchronized heading occurrences, the original Chinese-language span, the emphasized funding amount and approval, and the unchanged Escondida legend. The entire revised Elmet paragraph matched the supplied text, and both existing source links remained in the same section. The ledger has the per-entry counts and matched metadata fields.

The source diff and a TypeScript syntax comparison confirmed that links, markup, and data values outside the approved spans stayed intact. Two test-only quotation anchors in `lib/work-examples.ts` now reference the exact revised Hemerdon and antimony phrases. The git diff against `main` shows no path changes under `public/`, `assets/`, `research/`, or `data/`. Local HTTP checks returned 200 for representative FI002 and FI003 downloads, including the new and prior Escondida presentations.

## Desktop and mobile layouts

The eight routes returned HTTP 200 at 1440×900 and 390×844 without document-level horizontal overflow or page runtime errors. Visual inspection covered the opening and index layouts, longer headings, source-linked article sections, and the Escondida and antimony exhibits. The longer Escondida result label and table heading remained legible, and all four scenario selections retained their figures. The antimony, China export-control and tungsten tables that exceed the mobile column width scroll within their existing containers.

- **Tungsten offtake and source links.** [Desktop](screenshots/founder-approved-web-copy/tungsten-offtake-1440.jpg) · [Mobile](screenshots/founder-approved-web-copy/tungsten-offtake-390.jpg)
- **Article openings and research index.** [Desktop](screenshots/founder-approved-web-copy/openings-1440.jpg) · [Mobile](screenshots/founder-approved-web-copy/openings-390.jpg)
- **Article and exhibit details.** [Desktop](screenshots/founder-approved-web-copy/detail-1440.jpg) · [Mobile](screenshots/founder-approved-web-copy/detail-390.jpg)

## Editorial fingerprints and review records

The eight records in [reviews/](reviews/) contain the current page content fingerprints. The ledger also records SHA-256 for the Escondida screen and shared metadata source, which sit outside the page-only fingerprint. The automated prose screen flagged one Hemerdon sentence. Its scoped exception preserves the distinction between Stratellar's modeled cost sensitivity and company guidance.

All eight records are ready for the founder’s inspection. The tungsten fingerprint was regenerated for the revised paragraph. The other seven were rechecked against the candidate.

| Preview route | Review record |
| --- | --- |
| `/research` | [Research index](reviews/research-index.json) |
| `/research/antimony-supply-resilience` | [Antimony supply resilience](reviews/antimony-supply-resilience.json) |
| `/research/china-export-control-suspension-extension` | [China export-control suspension extension](reviews/china-export-control-suspension-extension.json) |
| `/research/escondida-copper` | [Escondida copper](reviews/escondida-copper.json) |
| `/research/hemerdon-financing` | [Hemerdon financing](reviews/hemerdon-financing.json) |
| `/research/mp-materials-10x-financing` | [MP Materials 10X financing](reviews/mp-materials-10x-financing.json) |
| `/research/second-source-traction-magnets` | [Second-source traction magnets](reviews/second-source-traction-magnets.json) |
| `/research/tungsten-supply-security#section-2` | [Tungsten supply security](reviews/tungsten-supply-security.json) |

Review each full page and its metadata, desktop preview, mobile preview, and facts and source links. Record the actual reviewer, date, and specific notes for the four completed checks in each record. For the qualitative read, compare how the MP opening leads into borrowing terms, how the Escondida screen distinguishes economic equivalence from physical output, and how the magnet sourcing and policy articles place their timing and legal qualifications. Record approval of the revised `TU-02.01` with the tungsten copy review. The existing publication gate requires completed human attestations.

## Lint, tests and production build

| Check | Result |
| --- | --- |
| `npm run editorial:check` with current `main` as the base | Fingerprints matched, with no unresolved style flags. The human attestation requirements remain open. |
| `npm run validate` | Passed |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed with 0 errors and 29 warnings in files outside the copy implementation |
| `npm test` | 1,445 passed |
| `npm run build` | Passed on Next.js 16.4.6 |
| Production dependency audit, moderate threshold | Passed |
| Built markets CSV parity | 0 differences across 2,653 observations |
