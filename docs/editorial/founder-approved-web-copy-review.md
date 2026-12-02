# Founder-approved web copy implementation

The [replacement ledger](founder-approved-web-copy-ledger.json) accounts for all 93 manifest entries. It records 91 verbatim replacements across 97 source occurrences, one verified unchanged legend (`ES-05.04`), and one held replacement (`TU-02.01`). Baseline line numbers refer to the integrated tree at `5448e0f5`. All reviewed blob IDs matched the manifest at `4411f9d3`.

## Repository reconciliation

| PR | Disposition |
| --- | --- |
| [#319](https://github.com/VSSpowerlifting/stratellar/pull/319) | Open draft at `cf283fa1`, with successful CI. This draft candidate includes that exact head and current `main` in its history. It targets `main` so the existing editorial CI workflow runs. If #319 lands first by squash, review the resulting standard diff to confirm it is empty. |
| [#318](https://github.com/VSSpowerlifting/stratellar/pull/318) | Included through its merge at `a4311caa`. The new Escondida presentation links, checksums and prior edition links are present. |
| [#302](https://github.com/VSSpowerlifting/stratellar/pull/302) | Open. The first-party Hemerdon memo move remains on #302. This candidate keeps the current issued memo link. The two PRs overlap on the review record, which must be fingerprinted and reviewed against the combined page if the memo move lands. |
| [#247](https://github.com/VSSpowerlifting/stratellar/pull/247) | Open draft for an earlier fingerprint of the China export-control article. The new review record binds to this candidate. The older draft's metadata and unfinished checks do not carry forward. |

## Held replacement and source checks

- **TU-02.01** stays at the current published wording pending founder disposition. The approved sentence says Elmet would purchase “tungsten”. Elmet identifies the contracted product as tungsten concentrate, with APT as the pricing benchmark and a downstream conversion product. The manifest calls for verification of the exact purchase scope. [Elmet’s furnished Exhibit 99.1](https://www.sec.gov/Archives/edgar/data/2101698/000121390026102242/ea030607301ex99-1.htm), [Elmet’s Form 8-K](https://www.sec.gov/Archives/edgar/data/2101698/000121390026102242/ea0306073-8k_elmet.htm), [Tungsten West’s announcement](https://www.investegate.co.uk/announcement/rns/tungsten-west--tun/strategic-tungsten-supply-and-offtake-agreement/9785605)
- **ES-03.01 and ES-06.01.** BHP documents Los Colorados as an ore-processing concentrator and describes the new plant's capacity on a copper production basis. Its August results give the US$5.4–6.3 billion estimate and 230–270 ktpa of copper. The October operating review identifies the US$0.8 billion as gross pre-commitment funding for engineering, permitting, and execution readiness. [BHP Form 20-F technical report](https://www.bhp.com/-/media/documents/investors/annual-reports/2025/bhpform20f2025.pdf#page=980), [August results](https://www.bhp.com/-/media/documents/media/reports-and-presentations/2026/260818_bhpresultsfortheyearended30june2026_exchangerelease.pdf#page=9), [October operating review](https://www.bhp.com/-/media/documents/media/reports-and-presentations/2026/261020_bhpoperationalreviewforthequarterended30september2026-pdf.pdf#page=2)
- **NS-07.01.** The three provisions match section I of Announcement No. 61 at the level summarized. Section I(1) specifies the value share and Annex 1 parts, alongside the detailed legal and suspension treatment already present in the article. [MOFCOM Announcement No. 61](https://interview.mofcom.gov.cn/mofcom_interview/front/opdata/downlodePdfNew?id=439da9350b8d439cba2b9f0ed57a1de6)

## Rendered copy

Chromium loaded all eight routes from the local production build. Each implemented entry matched the approved DOM text or metadata value at both viewports, with HTML whitespace collapsed for displayed text. This included synchronized heading occurrences, the original Chinese-language span, the emphasized funding amount and approval, and the unchanged Escondida legend. The held paragraph rendered its baseline wording. The ledger has the per-entry counts and matched metadata fields.

The source diff and a TypeScript syntax comparison confirmed that links, markup, and data values outside the approved spans stayed intact. Two test-only quotation anchors in `lib/work-examples.ts` now reference the exact revised Hemerdon and antimony phrases. The git diff against `main` shows no path changes under `public/`, `assets/`, `research/`, or `data/`. Local HTTP checks returned 200 for representative FI002 and FI003 downloads, including the new and prior Escondida presentations.

## Desktop and mobile layouts

The eight routes returned HTTP 200 at 1440×900 and 390×844 without document-level horizontal overflow or page runtime errors. Visual inspection covered the opening and index layouts, longer headings, source-linked article sections, and the Escondida and antimony exhibits. The longer Escondida result label and table heading remained legible, and all four scenario selections retained their figures. The antimony, China export-control and tungsten tables that exceed the mobile column width scroll within their existing containers.

[Desktop detail captures](screenshots/founder-approved-web-copy/detail-1440.jpg) · [Mobile detail captures](screenshots/founder-approved-web-copy/detail-390.jpg)

## Editorial fingerprints and review records

The eight records in [reviews/](reviews/) contain the current page content fingerprints. The ledger also records SHA-256 for the Escondida screen and shared metadata source, which sit outside the page-only fingerprint. The automated prose screen flagged one Hemerdon sentence. Its scoped exception preserves the distinction between Stratellar's modeled cost sensitivity and company guidance.

The human reviewer, date, and four attestations remain open on all eight records. For the qualitative read, compare how the MP opening leads into borrowing terms, how the Escondida screen distinguishes economic equivalence from physical output, and how the magnet sourcing and policy articles place their timing and legal qualifications. Verify the full pages, desktop and mobile previews, and facts and source links against the candidate. The founder's approval of the replacement deck establishes the wording for implementation. Release approval follows the existing editorial gate after the reviewer records completed checks and the founder disposes of the held entry.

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
