# Stratellar social editions

LinkedIn document carousels, rendered from HTML at 4:5 (1080 × 1350 CSS pixels) into one vector PDF, one 2160 × 2700 PNG per page and a contact sheet. The system lives in `scripts/social/`; each edition is one module in `scripts/social/editions/`; output is versioned in `brand/social/editions/<edition-id>/<version>/`.

The values come from the existing standards; this system only applies them to a carousel page. The applicable standards are:

- **Colour, type and geometry:** `docs/design/publication-tokens.json` and [the publication design system](../PUBLICATION_DESIGN_SYSTEM.md).
- **Name, mark, lockups and strata band:** [the brand system](../../brand/STRATELLAR_BRAND_SYSTEM.md).
- **Writing:** [the house style](../../research/SMPT_RESEARCH_PUBLICATION_HOUSE_STYLE.md). Read it before drafting any edition copy or caption.
- **Photography:** the registry in `lib/photography.ts`.

## Build

```bash
npm run social:build                              # every edition
npm run social:build -- introducing-stratellar    # named editions only
node --import tsx --test tests/social-editions.test.ts   # also part of npm test
```

The build needs an installed Chrome or Chromium; set `CHROME_PATH` to choose one. It runs a layout check in the page before writing anything and stops an edition if any text has one of these problems:

- it overflows the page;
- it is clipped;
- it overlaps other text;
- it sits inside the 48px safe margin, unless the element is marked `data-bleed`.

`sharp` builds the PNGs and the contact sheet. It is installed with Next.js and used the same way by `scripts/brand/build-brand-assets.mjs`.

`tests/social-editions.test.ts` runs without a browser. It checks:

- every phrase an edition quotes still appears in the file it came from;
- photographs are registered and embedded, and each carries a credit;
- the only links point to stratellar.com;
- the copy passes the repository's editorial screen (`scripts/editorial-style-gate.mjs`);
- the founder announcement names no clients, staff, partners, prices or fundraising;
- AS001 keeps its hypothetical buyer and illustrative inputs;
- each committed edition has its PDF (with the right page count), full-size PNGs, contact sheet and captions.

## Files

| File | Holds |
| --- | --- |
| `scripts/social/system.mjs` | Tokens and fonts (embedded as data URIs), `logo()`, `mark()`, `strata()`, `photo()` and `photoCaption()`, `formatDate()`, the base stylesheet, the running head and foot, and the document wrapper. |
| `scripts/social/render.mjs` | Chrome rendering: `checkLayout()`, `renderEdition()` (PDF, PNGs, contact sheet). |
| `scripts/social/build.mjs` | The edition list, `compose()`, the output path and the CLI. |
| `scripts/social/editions/*.mjs` | One edition each: `id`, `version`, `title`, `css`, `pages` (functions returning one `<section class="page">`), and `sources` (the file each quoted phrase comes from). |
| `brand/social/editions/<id>/<version>/` | `<id>.pdf`, `png/<id>-NN.png`, `<id>-contact-sheet.png`, `captions.md`. |

## Design direction

Two directions were developed against the AS001 content before either edition was finished.

**A. Seam and plate (chosen).**
- Covers and closes are set on the seam ground, with the name, editorial titles and the tagline in Spectral and a strata band along the bottom edge.
- Interior pages are plaster with Archivo analytical titles, hairline rules and exhibits drawn in vector.
- The page reads as a research publication: a running head with the mark, a folio, a source foot.
- It keeps the full 936px measure for tables and charts, which the AS001 comparisons need.

**B. Core log (rejected).** A vertical strata band ran down a left column on every page, with the content beside it.
- The column costs about 150px of measure on every page and forced the comparison tables into cramped widths.
- Repeated on every page, it read like an application sidebar.
- Turning the strata band vertical broke its construction: the fault and marker bed are drawn for a horizontal edge.

Direction A adopted B's large-figure cells with an explicit dash for undisclosed values. These appear on AS001 page 5 and on the Introducing work page.

## Page rules

- **Grid:** 72px side margins, 48px safe margin enforced by the layout check, content between 146px and 200px from the top and bottom edges (`.content`).
- **Running head and foot:** every page carries the mark, the edition label and `NN / NN`. Where a page holds analysis, the foot names its sources.
- **Type:** Spectral for the cover title, the tagline and one editorial statement per edition. Archivo for analytical titles, body, labels, tables, figures and captions. Smallest sizes are 20px for captions and footnotes, 24px for labels and 28–30px for body text. JetBrains Mono is reserved for literal identifiers.
- **Colour:** plaster ground, graphite text, malachite as the single emphasis.
  - Hematite means disputed or ended.
  - The seam ground is for covers, interludes and closes.
  - No gradients, shadows, tinted cards or rounded corners.
- **Status tags:** square outlined tags. A solid outline is a stated status (Filing, Official text, Issuer-reported). A dashed outline is a quiet one (Assumption, Not disclosed, Buyer step).
- **Strata band:** at most one per page, along a bottom edge, with one marker bed and one fault, and never behind text. Call `strata()`; do not redraw it.
- **Lockups:** use the official SVGs in `brand/logo/` via `logo()`. The descriptor lockup goes on covers and closes. The tagline is set apart from the lockup in Spectral, never as a third line.
- **Exhibits:** drawn from the numbers in the source file, in HTML or inline SVG, with the units and status as published. Never sum unlike instruments or present an option as committed money.
- **Links:** the route to the full publication is a real `<a href>` so the PDF carries a link annotation. LinkedIn may not make it clickable, so the address is also printed in full.

## Composition families

| Family | Used for | Examples |
| --- | --- | --- |
| Seam cover | Title, standfirst, byline and dates, one registered photograph with its full caption | AS001 01, Introducing 01 |
| Brief | The question or scenario, with a two-column comparison of the subjects and a short ledger of assumptions | AS001 02, Introducing 02 |
| Large figure with exhibit | One date or quantity, then the chart that explains it | AS001 03, AS001 05, Introducing 05 |
| Comparison ledger | Two subjects side by side, every row tagged with its evidence status | AS001 04, AS001 06 |
| Calendar | Dated steps on a rule, with the decision row highlighted and each date's status tagged | AS001 07 |
| Framework and capability rows | Numbered layers or named capabilities with one sourced line each | Introducing 03, Introducing 04 |
| Findings list | Two or three findings, each a large figure, a sourced sentence and a source foot | Introducing 06 |
| Seam close | Recommendation or engagement routes, the address, the boundary or independence line, and the lockup | AS001 08, Introducing 07 |

## Photography and captions

Only photographs in `lib/photography.ts` can be used; `photo()` throws on anything else. `photoCaption()` builds the caption from the registry:

1. what the photograph shows, the place and the date;
2. its stated limits;
3. the credit and licence.

Pass `shows` to shorten the description; never drop the limits or the credit.

| Edition | Photograph | Registry id |
| --- | --- | --- |
| AS001 | Research rotor with magnets recovered from hard drives, Oak Ridge National Laboratory, 2018. The caption states it is not an automotive traction magnet and does not show either plant. | `ornl-magnet-rotor` |
| Introducing | Rock core samples, USGS Core Research Center. Shown for context; the source does not identify where the core was drilled. | `usgs-rock-core` |
| Introducing | Escondida tailings impoundment, NASA Johnson Space Center, 2009. The proposed concentrator is not shown. | `escondida-tailings` |

No AI-generated, synthetic or stock imagery is used.

## Copy rules

- Every sentence on a page comes from the published source it summarises. Quote phrases verbatim and list them in the edition's `sources`, so the test catches drift when the source changes.
- Keep every qualification the source carries: a hypothetical buyer, illustrative inputs, issuer-reported versus independently verified, option versus commitment, evidence cutoff.
- Match the source's date style. AS001 uses day-month-year, as the study does. The Introducing edition uses month-day-year, as the website does (`formatDate(iso, { us: true })`).
- The founder announcement uses only statements from `lib/site.ts`, About, Intelligence, Research and Advisory. Excluded:
  - About's sentence on licensing and advisory clients, which would imply clients exist;
  - contributor names;
  - figures that a reader could confuse with a finding (BHP's stated output beside FI002's modeled requirement).
- The boundary sentence (`site.boundary`) appears once per edition, on the close.

### Editorial exceptions

| Edition | Rule | Excerpt | Reason |
| --- | --- | --- | --- |
| Introducing, page 6 | `artificial-alternative` | "The remaining £10 million is a financing option, rather than money already committed." | Quoted from the published Hemerdon finding (`lib/work-examples.ts`). It carries the distinction between the committed £61 million and the uncommitted £10 million accordion, which hard rule 6 requires. |

## Adding an edition

1. Read the house style and the source publication in full. Write down the facts, qualifications and dates the edition will carry.
2. Copy an edition module, set a new `id` and `version: "v1"`, and compose pages from the families above.
3. List every quoted phrase under `sources`.
4. Add the edition to `EDITIONS` in `build.mjs` and to the tests' expected list.
5. Run `npm run social:build -- <id>` and fix every layout issue it reports.
6. Read every PNG at full size and the contact sheet. Check:
   - type size, crops and captions;
   - chart values against the source;
   - the source foot on every analytical page.
7. Check that `pdffonts <id>.pdf` lists only Spectral, Archivo and JetBrains Mono. A fallback face means a glyph is missing from the subset; draw it in SVG instead, as with the arrow on Introducing page 6.
8. Write `captions.md`: company page, founder post and alt text, marked READY FOR HUMAN PUBLICATION REVIEW.
9. Run `npm test`.

A changed edition keeps its folder only for a fix that leaves the reviewed content unchanged. Any change to copy, figures or sources gets a new version folder, leaving the reviewed one intact.

## Publication gate

An edition is a draft until the founder reads every page and the captions and approves them. Automated checks verify layout, fonts, sources and files; they do not approve the writing. Nothing in this system posts to LinkedIn.
