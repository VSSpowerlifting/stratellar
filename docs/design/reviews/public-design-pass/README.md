# Public-page design review

The homepage and Advisory share one visual system. Each preview is an evidence card drawn in the browser: a hairline frame on the paper plate, a small label, one statement that links to its destination, one graphic, and a source line. Malachite marks the single element that carries the finding; the rest is ink and rule. The cards replace the earlier slide crops, so no released deck, legacy imprint or raster chart appears on either page. The components live in [evidence-card.tsx](../../../../components/editorial/evidence-card.tsx), and their figures in [work-examples.ts](../../../../lib/work-examples.ts).

## Opening

NASA’s 9 December 2009 view of the Escondida tailings impoundment sits at full strength to the right of the headline, as a square plate with a clean edge and no overlay. The headline runs to three lines at desktop widths, and the one primary button, Work with Stratellar, is malachite. A malachite rule runs above the text column, and a plaster strata band closes the section. The visible caption is one short line, "Escondida, Atacama Desert, Chile, 2009. · NASA / ISS Expedition 22"; a "Photo details" disclosure beneath it opens the full description, limits, credit, catalogue link and rights link. The text and photo settle in once on load; under reduced motion both appear at once. [Photograph registry](../../../../lib/photography.ts) · [NASA frame ISS022-E-8282](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?mission=ISS022&roll=E&frame=8282)

## Homepage previews

| Preview | What it shows | Source |
| --- | --- | --- |
| Intelligence | One Controls record: measure, status and start date, clause and stages, read from the record at build time through `getLegalControlCase`. The statement names the seven elements and the magnets in the record’s stated product scope. | [Record ctl-cn-ree-2025-04-export-licensing](https://stratellar.com/controls/ctl-cn-ree-2025-04-export-licensing); source link to MOFCOM & GACC Announcement [2025] No. 18 |
| Research | The £71 million Hemerdon headline split by instrument: £36m equity and £25m core loan (solid), £10m accordion drawn as an outline because the lender has yet to commit it. Nothing is summed in the graphic. | [Inside Tungsten West’s £71 Million Restart Financing](https://stratellar.com/research/hemerdon-financing) |
| Advisory | A modeled trade-off for a hypothetical buyer, labeled illustrative: five months of stock ($2.30m) against nine months ($4.13m), on one zero-based scale with the $3m cash ceiling as a dashed rule. The condition (a second supplier qualifies) stays in the statement. | [U.S. Antimony Supply Resilience, 2027–2031](https://stratellar.com/research/antimony-supply-resilience) |
| Featured research | One link holding the Escondida study’s title and a preview of its central result: the modeled yearly requirement under four screens (199, 275, 333 and 416 thousand tonnes of copper a year), bars on one fixed zero-based scale to 450. The qualifier states that the tonnes express financial value, not plant output. The assumptions and recommendation stay on the study page. | `fi002Screens` in [lib/fi002.ts](../../../../lib/fi002.ts) · [Study](https://stratellar.com/research/escondida-copper) |

## Advisory examples

Each engagement carries one card, under the shared disclosure that the questions are illustrative and the examples come from published studies.

| Engagement | Question or trade-off | Source |
| --- | --- | --- |
| Regulatory exposure | As of 9 November 2026, Announcement No. 18 of 2025 still applies while six October 2025 announcements are suspended through 10 January 2027. One filled square, six open. | [China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027](https://stratellar.com/research/china-export-control-suspension-extension) |
| Public capital | The Hemerdon split, as on the homepage. | [Hemerdon financing study](https://stratellar.com/research/hemerdon-financing) |
| Projects and competitors | Two EU tungsten Strategic Projects on one three-step ladder: El Moto under construction by its developer’s account, the EU APT Tungsten Plant designated with its investment decision pending. | [Tungsten Supply Security](https://stratellar.com/research/tungsten-supply-security) |
| Supply disruption | The antimony trade-off, as on the homepage, labeled illustrative. | [Antimony study](https://stratellar.com/research/antimony-supply-resilience) |

`tests/work-examples.test.ts` checks that each figure and sourced phrase a card relies on (amounts, dates, provider, status wording) appears in its study’s page source, so a correction to a study cannot drift from its preview.

## Screenshots

Captured in Chromium from the local development server (`next dev`) at 1440 × 900 (desktop), 768 × 1024 (tablet) and 375 × 812 (mobile).

- `home-desktop.jpg`: the first screen.
- `home-capabilities.jpg`: the full capability row. Headings, cards, summaries, descriptions and actions align across the three columns, so the three actions share one line. The record-wide coverage figures sit in one hairline strip beneath the columns. Captured with reduced motion so the row shows its settled state.
- `home-feature.jpg`: the featured study.
- `home-tablet.jpg`, `home-mobile.jpg`: the opening at tablet and mobile widths.
- `advisory-desktop.jpg`, `advisory-tablet.jpg`, `advisory-mobile.jpg`: the Public capital engagement with its Hemerdon example at each width.

Keyboard: each card is one tab stop with a malachite focus ring around the whole card. On the Intelligence card, the source line also links to the MOFCOM announcement; that link is the next tab stop and sits above the card's stretched link, so a pointer reaches it too.
