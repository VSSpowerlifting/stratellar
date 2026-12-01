# Institutional typography review

Base: PR #309, `7778bc3e03aa1d6e196b6bb795439f14c309dc22` on `origin/main`. The migration applies shared institutional typography to the website, web research and data interfaces. It updates the active social and commercial masters plus the authoring template for future LinkedIn carousels.

## Browser evidence

Chromium on the local production build at 375, 390, 768, 1024 and 1440 CSS px. The browser reported the actual custom faces used to paint text, including Boska 500 for the homepage opening, Boska 600 for institutional and research titles, Switzer for navigation, reading, tables and exhibit labels, and JetBrains Mono for code. The two served Fontshare files matched the pinned SHA-256 hashes.

The 15-route sweep included the homepage, About, Intelligence, Advisory, Contact, Explore, Research, three research articles, Controls, Financing, Markets, the copper material record and the data guide. It exercised the mobile menu’s keyboard focus and the homepage’s automatic word sequence, hover replay and reduced-motion fallback. The homepage starts the cycle 1200 ms after font readiness. On Advisory, the final study note can wrap at intermediate desktop widths.

| Surface | Desktop | Mobile |
| --- | --- | --- |
| Homepage and triptych | [1440 × 900](homepage-desktop.jpg) | [390 × 844](homepage-mobile.jpg) |
| Intelligence | [1440 × 900](intelligence-desktop.jpg) | [390 × 844](intelligence-mobile.jpg) |
| Advisory | [1440 × 900](advisory-desktop.jpg) | [390 × 844](advisory-mobile.jpg) |
| Escondida web publication | [1440 × 900](escondida-copper-desktop.jpg) | [390 × 844](escondida-copper-mobile.jpg) |
| Controls matrix | [Table crop](controls-table-desktop.jpg) | [Scrolled table crop](controls-table-mobile.jpg) |
| Markets exhibit | [Chart crop](markets-chart-desktop.jpg) | [Chart crop](markets-chart-mobile.jpg) |

## Templates and formal output

- Rendering proofs for the active masters are in the [announcement](../../../../brand/templates/research-announcement-1200x1200.png), [research card](../../../../brand/templates/research-card-1200x630.png), [commercial cover](../../../../brand/templates/document-cover-letter.png) and [letterhead](../../../../brand/templates/letterhead-letter.png).
- Both formats of `scripts/publication/cover.py` were exercised with the existing synthetic validation spec in temporary directories. The social-only PNG rendered in Boska and Switzer. With a fixed `SOURCE_DATE_EPOCH`, the formal cover PDF matched the base version byte-for-byte. `pdffonts` confirmed embedded Spectral and Archivo.
- The [LinkedIn carousel template](../../../institution/templates.md#linkedin-research-carousel) governs future editions. The repository provides an authoring template and social artwork masters. The previously issued editions retain their existing artifacts.

## Repository checks

- `npm run validate`, `npm run typecheck`, `npm run lint` (zero errors, 28 warnings in existing files), `npm test` (1,439 passed), and `npm run build` (1,757 static pages generated).
- Production dependency audit and built Markets CSV parity check passed. The latter matched 2,653 pinned observations.
- The repository’s Chromium legibility and financial reading suites passed. Browser checks used Chromium desktop and emulated mobile viewports. Safari, Firefox, physical mobile devices and screen-reader output were outside the verification pass.
