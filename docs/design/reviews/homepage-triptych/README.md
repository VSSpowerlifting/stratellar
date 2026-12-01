# Homepage redesign: type opening and capability triptych

The homepage opens on type alone and hands the first screen to three adjacent architectural photographs, one per capability. Display type is Boska and supporting type is Switzer, both scoped to the homepage; the header navigation takes Switzer on every page. The palette, logo and wordmark are unchanged. The page lives in [app/page.tsx](../../../../app/page.tsx), the panels in [capability-triptych.tsx](../../../../components/home/capability-triptych.tsx), and the styles in the homepage block of [globals.css](../../../../app/globals.css).

## Sections

| Section | What it holds |
| --- | --- |
| Opening | The tagline as a small label, the headline "Intelligence for a changing industrial world." in Boska on the paper ground, and one supporting sentence. No photograph. At 1440 × 900 the three panel names sit inside the first screen. |
| Capability triptych | Intelligence, Research and Advisory as three upright photographic panels with narrow paper gutters and square edges. Each panel is one link; its heading, sentence and directional arrow are set on the photograph over a dark scrim. One credit line under the panels names each photograph, photographer and license, with links to the original and the license. |
| One example from each | The existing evidence cards (one Controls record, the Hemerdon financing split, the illustrative antimony trade-off), kept with their source lines. |
| Selected research | Published studies as a portfolio list with covers, read from the research registry. |
| Explore the record | The five routes into the database, the materials, and three records as examples, read from the record at build time. |
| From policy to commercial outcomes | The four links a study tests, in order: policy, capital, industrial execution, commercial outcomes. The text states that the record covers the first three. |
| Bring a question | The Malachite closing band with the contact route. |

## Typography

| Face | Where | Source and license |
| --- | --- | --- |
| Boska (variable, upright) | Homepage headings only | Indian Type Foundry, [Fontshare](https://www.fontshare.com/fonts/boska), ITF Free Font License v2.0 |
| Switzer (variable, upright) | Homepage text and labels; header navigation and mobile menu on every page; sans text of the footer under the homepage | Indian Type Foundry, [Fontshare](https://www.fontshare.com/fonts/switzer), ITF Free Font License v2.0 |

The license permits self-hosting and forbids modifying the files or redistributing them through a repository. This repository is public, so the two files are not committed: `scripts/fetch-brand-fonts.mjs` downloads the foundry's own WOFF2 files before `dev` and `build` and checks each against a pinned SHA-256. Details and the license text are in [docs/brand/fonts](../../../brand/fonts/README.md). `next/font` preloads both files on every route because the declaration has to sit in the root layout.

## Photographs

Each file in `public/photography/` is a 1600 × 2000 crop of its original, registered in `homePhotographs` in [lib/photography.ts](../../../../lib/photography.ts) with its source, rights and a statement of what it does not depict. These are architectural photographs of real buildings, not sites in the record, and the credit line on the page says so.

| Panel | Photograph | Photographer | License | Original |
| --- | --- | --- | --- | --- |
| Intelligence | Hyogo Prefectural Museum of Art, spiral staircase, Kobe | Daniel Lu | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hyogo_Prefectural_Museum_of_Art_spiral_staircase_Kobe_2026_dllu.jpg) |
| Research | Walt Disney Concert Hall, Los Angeles | Nan Palmero | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Walt_Disney_Concert_Hall_(32360482998).jpg) |
| Advisory | Concrete spiral staircase; the source names neither the building nor its city | Kazunori Fujimoto | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Concrete_spiral_staircase_by_Kazunori_Fujimoto.jpg) |

The two CC BY-SA crops are offered under the same license.

## Checks

- `tests/brand-fonts.test.ts`: the pinned files, the ignore rule, that no Boska or Switzer binary is tracked, and that Boska is used only inside `.home`.
- `tests/home-photography.test.ts`: provenance fields for each photograph, three full-panel links, the credit line with source and license links, and a type-only opening.
- Rendered in Chromium at 390, 768, 1024, 1100, 1200, 1366 × 657 and 1440 × 900: no horizontal overflow and a clean console. Each panel is one tab stop with a Malachite focus ring drawn in the paper gutter. Under reduced motion the opening and the panels appear settled, without transitions.
- Not tested: Safari, Firefox, screen readers, touch devices.

## Open founder decisions

- The headline and the Advisory panel sentence are the brief's working copy, kept verbatim. An editorial review pass flagged both as general rather than specific; the wording is the founder's call.
- This change amends the brand system (§4.1 typefaces, §5 photography) to admit Boska, Switzer and the three architectural photographs on the homepage.
- The header navigation is set in Switzer on every page, and both font files are preloaded site-wide.

## Screenshots

Captured in Chromium from the local development server (`next dev`) with reduced motion, at 1440 × 900 (desktop) and 390 × 844 (mobile).

- `home-desktop.jpg`: the first screen at 1440 × 900.
- `home-desktop-full.jpg`: the full page at 1440 wide.
- `home-mobile.jpg`: the first screen at 390 × 844.
- `home-mobile-full.jpg`: the full page at 390 wide.
