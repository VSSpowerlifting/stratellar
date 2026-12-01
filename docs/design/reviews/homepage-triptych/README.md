# Homepage redesign: type opening and capability triptych

The homepage opens on type alone and hands the first screen to three adjacent photographs of industrial subjects, one per capability. Display type is Boska and supporting type is Switzer, both scoped to the homepage; the header navigation takes Switzer on every page. The palette, logo and wordmark are unchanged. The page lives in [app/page.tsx](../../../../app/page.tsx), the panels in [capability-triptych.tsx](../../../../components/home/capability-triptych.tsx), and the styles in the homepage block of [globals.css](../../../../app/globals.css).

## Sections

| Section | What it holds |
| --- | --- |
| Opening | The tagline as a small label, the headline "Intelligence for a changing industrial world." in Boska on the paper ground, and one supporting sentence in Switzer medium with the three capability words emphasized, set beside the headline from 1200 px. On wide screens the first word of the headline cycles once through the three capability names and again on mouse hover; under reduced motion it stays still. No photograph. At 1440 × 900 the three panel names sit inside the first screen. |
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

Weights, set on 1 December 2026 after the founder's review found Boska too thin at 400:

| Text | Face and weight |
| --- | --- |
| Headline | Boska Medium (500) |
| Capability names on the panels and in the example columns, section headings, method step names, research titles, the featured study title, record counts, the closing heading | Boska Semibold (600) |
| Exhibit headlines on the evidence cards, the featured chart and the capital-flow exhibit; route labels under "Explore the record" | Switzer Semibold (600) |
| The statement under each example; figures inside exhibits | Switzer Medium (500) |

Boska is not used under about 1.5rem. Both files are variable, so the weights needed no new font files. The shared evidence-card and featured-case components are restyled through `.home` rules only, so they are unchanged on other pages.

The license permits self-hosting and forbids modifying the files or redistributing them through a repository. This repository is public, so the two files are not committed: `scripts/fetch-brand-fonts.mjs` downloads the foundry's own WOFF2 files before `dev` and `build` and checks each against a pinned SHA-256. Details and the license text are in [docs/brand/fonts](../../../brand/fonts/README.md). `next/font` preloads both files on every route because the declaration has to sit in the root layout.

## Photographs

Each file in `public/photography/` is a 1600 × 2000 crop of its original, registered in `homePhotographs` in [lib/photography.ts](../../../../lib/photography.ts) with its source, rights and a statement of what it does not depict. They show real industrial subjects and are used as illustration: none is a site, shipment or facility in the record, and the credit line on the page says so. License, author and date were read from each file's Wikimedia Commons record on 1 December 2026.

| Panel | Photograph | Photographer | License | Original |
| --- | --- | --- | --- | --- |
| Intelligence | Container cranes at Sitcum Waterway, Port of Tacoma, 2018 | Thorsten Lindner | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Container_crane_detail_at_Sitcum_Waterway,_Port_of_Tacoma_2018_-_3657.jpg) |
| Research | Freight wagons loaded with wire coils, Bamberg station, 2017; the source names neither the metal nor the producer | Ermell | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bamberg_Bahnhof_G%C3%BCterw%C3%A4gen_mit_Drahtrollen_0342.jpg) |
| Advisory | Blades of an axial compressor rotor, a museum exhibit at the Deutsches Museum, Munich, 2024 | Wilfredor | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Blades_of_an_axial_compressor_rotor,_Deutsches_Museum.jpg) |

The two CC BY-SA crops are offered under the same license. The CC0 photograph needs no attribution; it is credited anyway.

These replaced three architectural photographs (two staircases and a concert-hall facade) on 1 December 2026, after the founder's review found that they made the firm read as an architecture practice.

## Checks

- `tests/brand-fonts.test.ts`: the pinned files, the ignore rule, that no Boska or Switzer binary is tracked, and that Boska is used only inside `.home`.
- `tests/home-photography.test.ts`: provenance fields for each photograph, three full-panel links, the credit line with source and license links, and a type-only opening.
- Rendered in Chromium at 390, 768, 1024, 1100, 1200, 1366 × 657 and 1440 × 900 for the first version: no horizontal overflow and a clean console. The 1 December refinements (photographs and supporting sentence, then type weights) were rechecked at 1440 × 900 and 390 × 844; after the weight change the two-line headline was also measured at 1024, 1200 and 1280 and clears the supporting sentence at each, and the headline cycle was confirmed to run on load and on hover. Each panel is one tab stop with a Malachite focus ring drawn in the paper gutter. Under reduced motion the opening and the panels appear settled, without transitions.
- Not tested: Safari, Firefox, screen readers, touch devices.

## Open founder decisions

- The headline and the Advisory panel sentence are the brief's working copy, kept verbatim. An editorial review pass flagged both as general rather than specific; the wording is the founder's call.
- This change amends the brand system (§4.1 typefaces, §5 photography) to admit Boska, Switzer and the three overlaid photographs on the homepage.
- The header navigation is set in Switzer on every page, and both font files are preloaded site-wide.

## Screenshots

Captured in Chromium from the local development server (`next dev`) with reduced motion, at 1440 × 900 (desktop) and 390 × 844 (mobile).

- `home-desktop.jpg`: the first screen at 1440 × 900.
- `home-desktop-full.jpg`: the full page at 1440 wide.
- `home-mobile.jpg`: the first screen at 390 × 844.
- `home-mobile-full.jpg`: the full page at 390 wide.
