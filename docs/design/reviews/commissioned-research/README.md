# Commissioned research on the Advisory page

The Advisory page (`/advisory`) now presents Stratellar's commissioned research offering: five research deliverables, each set beside published work that shows the kind of analysis it produces, and a proposal request that opens as an editable email. The public copy is founder-supplied and set verbatim. The page lives in [app/advisory/page.tsx](../../../../app/advisory/page.tsx), the offering rows in [components/advisory/deliverables.tsx](../../../../components/advisory/deliverables.tsx), the content in [lib/commissioned-research.ts](../../../../lib/commissioned-research.ts), and the styles in the commissioned-research block of [app/sheet.css](../../../../app/sheet.css).

## Composition

The page is a ledger: each offering is a row, with the evidence for it set beside the description. This keeps every offering and every study on one scrollable page, needs no client-side state, and reads the same with one study or three beside an offering. The page uses the existing sheet system (hairline rules, square edges, Newsreader, Malachite as the only accent) and adds no new typeface, color, or shadow.

| Section | What it holds |
| --- | --- |
| Opening | "Advisory", "Commissioned research.", the standfirst, "Request a proposal" with the contact address beside it, and "Explore deliverables", which moves to the list. |
| Research deliverables | Five rows. On the left, the offering's name, description, the form the work takes, and a proposal request for that offering. On the right, **Representative research**: a published study drawn as its existing evidence card, its registered cover photograph, or one published figure, with the study's own files listed by title, length, and format. |
| Photograph | The registered Bingham Canyon plate with its credit and its statement of what it does not depict. |
| Commission an engagement | The closing band on the dark seam ground, with the proposal sentence and the request. |

The studies vary in how they are drawn so the page does not repeat one component five times. Where a study has a web-native evidence card, the card is reused unchanged. The two financial studies are set as a pair of figures aligned on a shared grid, each with the sentence that reads the figure. The files listed under a study are the files that study's own page already publishes.

A line under the section heading states that the representative research is independent published work and that none of it was commissioned by a client. The site footer carries the adviser boundary sentence on every page, so the page does not repeat it.

## Representative research

| Offering | Published study |
| --- | --- |
| Targeted Intelligence Brief | Inside Tungsten West's £71 Million Restart Financing |
| Bespoke Market Assessment | Tungsten Supply Security |
| Competitive & Supply Chain Intelligence | Preparing a second source of EV magnets: Narva and Sumter; U.S. Antimony Supply Resilience, 2027–2031 |
| Financial Analysis & Modelling | Goldman Sachs' Copper Outlook and BHP's $6 Billion Escondida Decision; How MP Materials is financing America's rare-earth magnet ambitions |
| Regulatory & Policy Assessment | China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027 |

Each study appears once. Two placements differ from the starting list in the brief. The Hemerdon financing study sits with the Targeted Intelligence Brief because it examines one transaction, and it would otherwise have been a third study under Financial Analysis. The China suspension study sits with Regulatory & Policy Assessment because it is the published export-control research that offering called for. The antimony study, which was not on the starting list, joins the magnet plant assessment under Competitive & Supply Chain Intelligence.

## Commissioning

Every request is a `mailto:` link to the existing corporate address, built by `researchInquiryHref` in [lib/site.ts](../../../../lib/site.ts). The general request has the subject `Research inquiry | Stratellar`; each offering's request has `Research inquiry | [Offering name]`. The message body is the approved template and every line can be edited or left blank. No form, backend, or scheduling step was added. The Contact page's commissioning pathway opens the same message.

## Sample deliverables

Approved sample work products are added through one register and one folder; see [sample deliverables](../../../institution/sample-deliverables.md). With the register empty the page prints nothing in their place.

## Departures from the supplied copy

- One sentence was added under "Research deliverables" to distinguish independent published research from client work.
- The cover and figure studies carry one factual line each, taken from what the study itself publishes.
- "Commission an engagement" is set as the small label of the closing band and is its heading; "Tell us what you are looking to understand." is the display line beneath it.
- Each offering's "Request a proposal" link has an accessible name that includes the offering, so the five links can be told apart by a screen reader.
- An "All research" link closes the list.
- On the Contact page the advisory pathway now reads "Commission research" with "Request a proposal". The homepage and Contact metadata descriptions were reworded to match.
- The earlier illustrative-question section and confidentiality note on Advisory were removed with the old page.

The supplied copy names five offerings. [docs/institution/advisory.md](../../../institution/advisory.md) lists four internal service areas and was left unchanged.

## Checks

Run on 11 December 2026 against the local build and dev server, in Chromium.

| Check | Result |
| --- | --- |
| `npm run validate`, `typecheck`, `lint`, `test`, `build` | Pass. Lint reports 0 errors and the 32 baseline warnings. 1,705 tests. |
| Links | Every internal link on `/advisory` returns 200, including the seven study pages and the 14 listed files. |
| axe-core, WCAG 2.1 A and AA rules | 0 violations on `/advisory`, `/contact`, and `/` at 1440 × 900 and 390 × 844. |
| Horizontal overflow | None at 1440, 820, and 390 px wide. |
| Keyboard | 32 focus stops in the page body, in reading order, each with a visible focus ring. |
| Reduced motion | The heading renders at once with no animation. |
| Heading outline | h1, then h2 per section, h3 per offering, h4 per evidence group. No level is skipped. |

Limits: no screen-reader or real-device pass was made, and no accessibility conformance claim is made. The cover photograph's credit line is set at 12.75 px by the shared cover component, below the 13 px floor; this predates the change. A human editorial review of the page has not been recorded.

## Screenshots

| File | View |
| --- | --- |
| [desktop-advisory.jpg](desktop-advisory.jpg) | `/advisory`, 1440 px, full page |
| [desktop-advisory-opening.jpg](desktop-advisory-opening.jpg) | `/advisory`, 1440 × 900, first screen |
| [tablet-advisory.jpg](tablet-advisory.jpg) | `/advisory`, 820 px, full page |
| [mobile-advisory.jpg](mobile-advisory.jpg) | `/advisory`, 390 px, full page |
| [mobile-advisory-opening.jpg](mobile-advisory-opening.jpg) | `/advisory`, 390 × 844, first screen |
| [desktop-contact.jpg](desktop-contact.jpg) | `/contact`, 1440 px, full page |
| [mobile-contact.jpg](mobile-contact.jpg) | `/contact`, 390 px, full page |
| [desktop-home-capabilities.jpg](desktop-home-capabilities.jpg) | Homepage capability panels, 1440 × 900 |
| [mobile-home-capabilities.jpg](mobile-home-capabilities.jpg) | Homepage capability panels, 390 × 844 |
