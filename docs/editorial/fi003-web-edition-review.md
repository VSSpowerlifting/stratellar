# FI003 web edition · founder review

The revised article adapts the issued FI003 report and presentation for the web. The base is publication merge [`01ee3be8`](https://github.com/VSSpowerlifting/stratellar/commit/01ee3be88c0ad9145e30fbcc4e1c301c9b7fd9e6). The registered europium cover, revised narrative and preserved scope disclosures, five finding anchors, canonical URL, publication date, institutional authorship and five download links match the published edition.

**Prior design renders (before final prose revision; refresh required):** [Desktop full page, 1440 px](screenshots/fi003-web-edition/desktop-1440.jpg) · [Mobile full page, 390 px](screenshots/fi003-web-edition/mobile-390.jpg)

| Article section | Published basis | What to check |
| --- | --- | --- |
| After the hero and Finding 1 | Presentation slides 2 and 6. Report, pp. 4–7. | $724.2m net common equity, 7.68% dilution on the isolated basic-share calculation, and $275m in revolving credit are distinct. The bar compares $350m of incremental net financing MP was required to seek with $724.2m net received. The 10X allocation remains undisclosed. |
| Finding 2 | Report key figures and Exhibit 1. Presentation slide 3. | The dated sequence shows equity pricing and revolver signing before the commitment expired undrawn. The table keeps the 13 original rows, dates and status labels. |
| Finding 3 | Report Exhibit 2. Presentation slide 11. | The bar shows about $72m implied letters of credit and $203m remaining capacity within $275m, with zero loans outstanding at 30 September 2026. The $200m letter-of-credit sublimit sits inside the facility. The prose retains the conditions to new credit and the distinctions between Default, Event of Default and remedies. |
| Finding 4 | Report Exhibit 5. Presentation slide 7. | Read the six criteria across all three routes. Construction debt is conditional on undisclosed terms. Availability of a combined route on acceptable terms remains unknown. |
| Finding 5 | Report Exhibits 4 and 6. Presentation slides 10, 13 and 14. | The opening and closing balances are company-wide. The calendar distinguishes the covenant transition on ordinary filing timing from the first test at 30 September 2027. The earlier EBITDA trigger, filing qualifications and illustrative break-even screens retain their labels. |

[Issued report](https://stratellar.com/research/fi003/report.pdf) · [Issued presentation](https://stratellar.com/research/fi003/presentation.pdf) · [Evidence register](https://stratellar.com/research/fi003/evidence-register.csv)

## Editorial candidate and verification

The final voice pass revises the standfirst, findings, financing argument, contract explanation, funding analysis, and scope prose. That pass used the interim headline “MP Materials’ equity raise reshaped its 10X financing”; version 1.1 supersedes it (below). Numeric tokens and external source URLs were preserved in the principal web edit. Independent semantic comparison against the issued report and fresh rendered checks remain required. The separate source-only report candidate is [PR #315](https://github.com/VSSpowerlifting/stratellar/pull/315); its issued PDF and other assets are unchanged.

### Prior design verification (not the new prose revision)

- Data validation, lint, typecheck, 1,442 tests, production build, dependency audit and built markets CSV parity passed. Lint reported 28 warnings in files outside the change.
- Chromium production build checked at 320, 390, 640, 768, 1024 and 1440 CSS px. No document or exhibit overflow. Measured the bar proportions and checked table semantics after reflow. At 390 and 1440 px, used the keyboard to activate all five finding links and ran axe WCAG 2.1 A/AA checks within the main content, with zero reported violations.
- Compared the rendered narrative, hero and cover, metadata, JSON-LD, scope, original source links and downloads with production. The five download responses match the published files byte for byte. The tracked FI003 research package, including the model and workbook, matches the base. Direct requests from this environment reached the Texas and J.P. Morgan sources. SEC EDGAR returned HTTP 403 here, so the SEC destinations were checked against the issued materials and the published page.
- Editorial style screening found zero flags in the changed paragraphs and headings. The superseded design-candidate fingerprint was `b2d973b9738f209c04700fabfebe07334a615b8214773bcbc5073e9017b7882d`.

### Outstanding verification for the revised candidate

GitHub CI at `da0d86a8` ([run 46778625805](https://github.com/VSSpowerlifting/stratellar/actions/runs/46778625805)) passed dependency audit and data validation. The actual editorial gate reported 21 changed paragraphs/headings, zero flags, and fingerprint `78dda1fa5b71b200675b4f9c8d40749bfa5bad92aa13197facb190b41498fca8`, now recorded in the pending review. The gate stopped on the then-stale hash and incomplete human attestation; typecheck, lint, tests, and build were skipped. Regenerate both full-page screenshots; verify the headline and supporting facts against the original report. Complete the human review and rerun CI on the final head. SEC access was limited in the earlier verification. Record the actual human review after these checks; do not infer signoff from the earlier design review.

## Version 1.1 integration (1 December 2026)

PR #315's 71 manuscript revisions were merged into this branch and the report reissued as version 1.1. The headline is now “How MP Materials is financing America’s rare-earth magnet ambitions”, with a standfirst bounded to MP that leads with the more-than-$1.25 billion investment and the July 2025 transaction. The page, research-index card, social card, Open Graph alt text, `citation.bib`, `release.json` and report cover carry the same wording and version.

- **Adviser fact.** MP's 10 July 2025 announcement, furnished as Exhibit 99.1 to the July 2025 Form 8-K, names J.P. Morgan Securities LLC as MP's exclusive financial adviser. Retrieved 1 December 2026 (HTTP 200, 22,209 bytes); the raw-byte SHA-256 is recorded in evidence row C33, which now cites S15 and S01. The report and page attribute the adviser role to the issuer's announcement. J.P. Morgan's account of leading the commitment's arrangement remains attributed to the bank alone (S15). The 8-K's filed items name the joint commitment parties only. `sources.json` stays at 20 entries.
- **Unchanged:** model, calculations, evidence cutoff (6 November 2026), exhibits, conclusions, and the presentation deck (version 1.0; its J.P. Morgan note attributes the role to the bank and remains accurate).
- **Editions:** version 1.1 is served at `/research/fi003/report.pdf` (SHA-256 `3afc6a049c087615945462beb9c1441e61de5e5bdeab2b3d884c2dec88968df2`, 19 pages, tagged, fonts embedded). The issued version 1.0 is preserved unchanged at `/research/fi003/report-v1.0.pdf` (`215235f2…`) and linked from the page.
- **House style v4:** adds the institutional-voice principles drawn from the J.P. Morgan article (stakes first, active participants, momentum, accessible financial prose, independence), framed as a structural reference only.
- **Agent verification:** validate, typecheck, lint, 1,444 tests, the FI003 model tests (18) and the production build pass. All 19 PDF pages were rendered and read; the PDF's link targets equal the source list, and its numbers differ from version 1.0 only where intended. Local 1440 px and 390 px renders show no overflow and no console errors; all six downloads return HTTP 200 with the expected hashes. Editorial screening: 13 changed paragraphs/headings, zero style flags; content fingerprint `134e54b17a262dfe028f87f477ea7b82542fb4c543e366b94e7a8af3843549bc` (research index `1c78dd58…`).
- **Publication authorization:** the founder's brief for this integration authorizes release once the required verification passes. That authorization is recorded here as publication authorization only. It is not a record of human editorial inspection, and the agent has not marked any review check as verified.

## Founder review and release (1 December 2026)

Benjamin Yang stated that he completed the required human editorial review of the revised article and research index, covering desktop and mobile rendering, copy, source attribution and factual consistency. The review records are bound to fingerprints `134e54b1…` (article) and `1c78dd58…` (index). He authorized publication of FI003 version 1.1 and adoption of house style v4, and accepted the line break at “Exhibit 99.1” on report page 3.

## Founder signoff

Read the full revised web edition and inspect both renders. Verify the adapted figures, comparisons and qualifications against the source map above, and open the cited source links. Record the completed copy, desktop, mobile and source checks with specific notes, the actual reviewer and the review date in the [pending review record](reviews/mp-materials-10x-financing.json). The editorial gate remains pending until those attestations are recorded. Recompute the fingerprint if the article content changes during review.
