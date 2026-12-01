# FI003 web edition · founder review

The revised article adapts the issued FI003 report and presentation for the web. The base is publication merge [`01ee3be8`](https://github.com/VSSpowerlifting/stratellar/commit/01ee3be88c0ad9145e30fbcc4e1c301c9b7fd9e6). The registered europium cover, existing narrative and scope disclosures, five finding anchors, canonical URL, publication date, institutional authorship and five download links match the published edition.

[Desktop full page, 1440 px](screenshots/fi003-web-edition/desktop-1440.jpg) · [Mobile full page, 390 px](screenshots/fi003-web-edition/mobile-390.jpg)

| Article section | Published basis | What to check |
| --- | --- | --- |
| After the hero and Finding 1 | Presentation slides 2 and 6. Report, pp. 4–7. | $724.2m net common equity, 7.68% dilution on the isolated basic-share calculation, and $275m in revolving credit are distinct. The bar compares $350m of incremental net financing MP was required to seek with $724.2m net received. The 10X allocation remains undisclosed. |
| Finding 2 | Report key figures and Exhibit 1. Presentation slide 3. | The dated sequence shows equity pricing and revolver signing before the commitment expired undrawn. The table keeps the 13 original rows, dates and status labels. |
| Finding 3 | Report Exhibit 2. Presentation slide 11. | The bar shows about $72m implied letters of credit and $203m remaining capacity within $275m, with zero loans outstanding at 30 September 2026. The $200m letter-of-credit sublimit sits inside the facility. The prose retains the conditions to new credit and the distinctions between Default, Event of Default and remedies. |
| Finding 4 | Report Exhibit 5. Presentation slide 7. | Read the six criteria across all three routes. Construction debt is conditional on undisclosed terms. Availability of a combined route on acceptable terms remains unknown. |
| Finding 5 | Report Exhibits 4 and 6. Presentation slides 10, 13 and 14. | The opening and closing balances are company-wide. The calendar distinguishes the covenant transition on ordinary filing timing from the first test at 30 September 2027. The earlier EBITDA trigger, filing qualifications and illustrative break-even screens retain their labels. |

[Issued report](https://stratellar.com/research/fi003/report.pdf) · [Issued presentation](https://stratellar.com/research/fi003/presentation.pdf) · [Evidence register](https://stratellar.com/research/fi003/evidence-register.csv)

## Verification

- Data validation, lint, typecheck, 1,442 tests, production build, dependency audit and built markets CSV parity passed. Lint reported 28 warnings in files outside the change.
- Chromium production build checked at 320, 390, 640, 768, 1024 and 1440 CSS px. No document or exhibit overflow. Measured the bar proportions and checked table semantics after reflow. At 390 and 1440 px, used the keyboard to activate all five finding links and ran axe WCAG 2.1 A/AA checks within the main content, with zero reported violations.
- Compared the rendered narrative, hero and cover, metadata, JSON-LD, scope, original source links and downloads with production. The five download responses match the published files byte for byte. The tracked FI003 research package, including the model and workbook, matches the base. Direct requests from this environment reached the Texas and J.P. Morgan sources. SEC EDGAR returned HTTP 403 here, so the SEC destinations were checked against the issued materials and the published page.
- Editorial style screening found zero flags in the changed paragraphs and headings. The new content fingerprint is `b2d973b9738f209c04700fabfebe07334a615b8214773bcbc5073e9017b7882d`.

## Founder signoff

Read the full revised web edition and inspect both renders. Verify the adapted figures, comparisons and qualifications against the source map above, and open the cited source links. Record the completed copy, desktop, mobile and source checks with specific notes, the actual reviewer and the review date in the [pending review record](reviews/mp-materials-10x-financing.json). The editorial gate remains pending until those attestations are recorded. Recompute the fingerprint if the article content changes during review.
