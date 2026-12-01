# "Introducing Stratellar": LinkedIn launch carousel

Five portrait pages (1080 × 1350, 4:5) for the founder's company announcement. This is institutional brand communication, not a research edition.

**Status:** approved. Benjamin Yang, the founder, reviewed and approved all five pages on 1 December 2026: design, typography, photography, copy, compositions and the reduced attribution treatment. The final attribution check was completed the same day (see `ATTRIBUTION.md`). Not yet published or posted; posting is the founder's step.

**Reference status.** This carousel is the reference for future Stratellar institutional brand communications, such as company announcements and capability introductions. Reuse its system: faulted documentary photography in natural colour, Boska numerals and headings with Switzer text, and short credits set small that still meet each licence. Adapt the layouts to the content; they are not fixed templates. It is **not** a pattern for research publications. Research carousels follow the [LinkedIn research carousel template](../../../docs/institution/templates.md#linkedin-research-carousel) and the research house style. The numeral-over-photograph overlap was approved as an exception for this carousel only.

## Deliverables

| File | What it is |
| --- | --- |
| `export/stratellar-launch-carousel.pdf` | Upload file for a LinkedIn document post. 5 pages, 810 × 1012.5 pt, one flattened 2160 × 2700 image per page, no text objects, no fonts |
| `export/png/01…05-*.png` | Each page at 2160 × 2700 (2×) |
| `export/stratellar-launch-carousel-contact-sheet.png` | All five pages side by side |
| `export/mobile-preview/` | Each page at 400 px wide, plus `mobile-strip-400w.png`, for the phone-size legibility check |
| `export/explorations/` | The six exploration frames and `exploration-sheet.png` |
| `ATTRIBUTION.md` | Image rights record: sources, licences, original hashes, crops, credits and limits |
| `source/` | Reproducible source (below) |
| `photography/` | The cropped photographs used by the source. Originals are not stored in the repository |

## Rebuild

```bash
cd brand/social/launch-carousel/source && node build.mjs
```

`build.mjs` does the following:

1. Runs `scripts/fetch-brand-fonts.mjs`, which places Boska and Switzer in the git-ignored `app/fonts/fontshare/`.
2. Prepares the crops if they are missing.
3. Writes each page to `source/.render/` (git-ignored).
4. Asks headless Chrome whether both typefaces loaded. A page that reports otherwise is not captured.
5. Screenshots each page at 2×.
6. Calls `assemble.py` for the PDF, the contact sheet and the mobile previews.

`node build.mjs --explore` rebuilds the exploration frames. To regenerate the crops, run `python3 prepare_photos.py --cache <dir>`. It downloads each original to `<dir>` and refuses any file whose SHA-256 does not match `photos.json`.

Built with Google Chrome 158.0.8127.37, Node 24.15.0 and Pillow 11.3.0.

| File | Role |
| --- | --- |
| `source/slides.mjs` | The five pages: copy, credits, positions |
| `source/page.mjs` | Page shell, palette, type styles, `faultPhoto`, `band` and the font-load check |
| `source/mark.mjs` | Marker Bed geometry, ported from the brand build, plus `strataBandSvg` |
| `source/explorations.mjs` | Exploration frames |
| `source/photos.json` | Crop manifest |
| `source/prepare_photos.py` | Downloads and crops the photographs |
| `source/build.mjs` | Renders the pages with headless Chrome |
| `source/assemble.py` | Builds the PDF and contact sheets |

## Checks run (refinement pass, 1 December 2026)

- All five pages rendered with Boska and Switzer confirmed loaded in the browser (`data-fonts="ok"`). Nothing used a fallback face.
- `pdffonts` lists no fonts. `pdfimages -list` shows one 2160 × 2700 image per page. `pdfinfo` reports 5 pages of 810 × 1012.5 pt, title "Introducing Stratellar" and author "Stratellar LLC".
- Every PNG measures 2160 × 2700. No `.woff`, `.woff2`, `.ttf` or `.otf` file exists under this folder.
- Every page was inspected at full size and at 400 px wide. These problems were found and fixed:
  - A grey studio sliver showed above the cover's raised block.
  - The cover sentence sat too close to the bottom edge.
  - The closing band showed the specimen's edge and studio background. It was recropped from the specimen's interior.
  - The closing page had a dead gap and a duplicated "cropped".
- Refinement pass: every page was re-rendered and inspected again at full size (2160 × 2700) and at 400 px wide, with the credits also checked in full-resolution crops. No layout changed beyond the cover label, the credits and the closing page.
- Mobile sizes at 1080 width:
  - Headlines are 104–124 px.
  - Body text is 40–46 px.
  - Numerals are 980–1260 px.
  - The cover label is 30 px, like "Introducing".
  - Credits are 18 px Switzer in `#86998f` (5.6:1 on the page ground). They are sharp at full size and recede at 400 px wide, as intended; the post text repeats them in full.
- Image rights were rechecked against the Commons API and wikitext (including the NASA frame ID) and `lib/photography.ts`. The CC BY 2.0 legal code (section 4) was read to set the minimum malachite credit. `ATTRIBUTION.md` tabulates what each licence requires on the page.
- The house style's natural-language review (`docs/research/SMPT_RESEARCH_PUBLICATION_HOUSE_STYLE.md`) was applied to the new label, credits, alt text and draft post. This is an assistant pass, not editorial approval.
- Not run:
  - `npm run validate`, `lint`, `typecheck` and `build`. No site, data or library file changed.
  - An upload test on LinkedIn.

## Pages and alt text

LinkedIn document posts may not support alt text per page (not checked). Use these lines in the post description or a first comment if accessibility text is wanted.

1. **Introducing Stratellar.** The Stratellar lockup above a photograph of a malachite specimen, cut by a slanting fault with the right half raised. A small label, "Three capabilities", sits above a large white numeral 3 that overlaps the photograph. Text: "Materials. Policy. Capital. Independent intelligence, research, and advisory."
2. **Intelligence.** A satellite photograph of salt evaporation ponds at the Salar de Atacama, Chile, cut by a fault. A large green numeral 1 rises from beside the text into the photograph. Text: "Intelligence. Structured, source-linked data on regulation, financing, and industrial projects."
3. **Research.** A photograph of banded rock core in core boxes, cut by a fault. A large green numeral 2 bleeds off the left edge and into the photograph. Text: "Research. Original analysis of markets, project economics, and industrial strategy."
4. **Advisory.** A close photograph of compressor rotor blades, cut by a fault, below the text. A large green numeral 3 overlaps the photograph. Text: "Advisory. Bespoke research and assessments for specific commercial and strategic decisions."
5. **stratellar.com.** The Stratellar lockup, a narrow faulted band of polished malachite, and the address "stratellar.com" in large type. Below are a small photograph credit and a striped marker-bed band along the bottom edge.

## Draft post text (for founder editing)

> Introducing Stratellar, an independent strategic materials intelligence company.
>
> Intelligence: structured, source-linked data on regulation, financing, and industrial projects.
> Research: original analysis of markets, project economics, and industrial strategy.
> Advisory: bespoke research and assessments for specific commercial and strategic decisions.
>
> The public record and published research are free to read at stratellar.com.
>
> Photographs: "Free-form Malachite Growing like Tree Rings" by Steve Jurvetson (flickr.com/photos/jurvetson/51056363621), CC BY 2.0 (creativecommons.org/licenses/by/2.0), cropped; salt evaporation ponds, Salar de Atacama, Chile, from the International Space Station, 24 October 2020, NASA, public domain; rock core, USGS Core Research Center, public domain; compressor rotor blades, Deutsches Museum, Munich, by Wilfredor, CC0.

The post names no clients, staff, prices or licence terms. It no longer carries the `site.boundary` sentence (see decision 3 below); if the founder wants it in the post, use it verbatim.

## Design rationale

**Device.** Each page uses one photograph cut by a near-vertical fault. The fault leans 7/63 of the bed height, as in the Marker Bed mark, and the right block is thrown up so a seam of ground shows through. The same image sits on both sides of the cut, so the picture is displaced rather than collaged. This builds the composition from the mark without repeating the strata band on every page. The band appears once, along the bottom edge of the closing page, and never behind text.

**Rhythm.** On the three capability pages the fault, the bed and the numeral move from page to page:

- Intelligence: photograph at the top, numeral at the right.
- Research: photograph across the middle, numeral bleeding off the left edge.
- Advisory: photograph at the bottom, numeral overlapping it.

The numerals are Boska 500 at 980 px in a light malachite. The cover's oversized "3" (for three capabilities) is in plaster white and is the one numeral that dominates its page.

**Explorations** (`export/explorations/exploration-sheet.png`):

| Frame | Decision |
| --- | --- |
| Cover A: malachite-filled 3 | Rejected. The texture made the numeral illegible as a "3" at phone size |
| Cover B: faulted specimen | Chosen. The most distinctive option and the one most directly derived from the brand mark |
| Cover C: paper with strata band | Rejected. The type collided and the result read as a generic template |
| System 1: faulted bed | Chosen. It keeps the photograph whole and readable and gives the series its rhythm |
| System 2: panel over photograph | Rejected. A conventional card treatment that hid most of the photograph |
| Kennecott (Bingham Canyon) | Dropped. Grey, low resolution at full bleed and conventional. Replaced by the USGS core |

The founder's attached earlier iterations were not available in this session. The v1 work on `claude/social-editorial-system` was reviewed instead.

## Deviations and founder decisions

Settled in the refinement pass (founder direction, 1 December 2026):

1. **Numerals over photographs.** Approved as a design exception for this carousel only. The brand system's rule that nothing is laid over firm-page photography is unchanged.
2. **Cover label.** "Three capabilities" was added at the top right, on the baseline of the lockup's descriptor and above the raised photograph block. It names the oversized 3 without touching the composition, and it separates the cover's 3 from Advisory's 3 in a fast swipe. It was kept because it did not feel forced.
3. **Boundary sentence removed from page 5.** No rule requires it on social or brand material. `AGENTS.md` and the brand system forbid *presenting* Stratellar as a licensed or regulated adviser, which these pages do not do. `lib/site.ts` requires the sentence to be verbatim wherever it is used, not that it be used everywhere. It stays in the site footer (`components/site-footer.tsx`) and belongs in formal engagement material. Nothing here overrides a mandatory rule.
4. **Record statement removed.** The closing page no longer says the photographs show no site or project in Stratellar's record. The check behind it stays in `ATTRIBUTION.md`.
5. **Shorter credits.** Each on-page credit is now one short line in small, subdued type. The malachite credit carries everything CC BY 2.0 requires on the page, including the work's title, which the earlier draft lacked.
6. **Closing page.** The address is the one dominant element: the lockup at top, the faulted malachite band, "stratellar.com" at 176 px, the credit and the strata band.

Still open (separate from this carousel), and notes for the record:

7. **Faulted-photograph device.** A campaign device derived from the mark, not a documented brand pattern. Proposing it to the brand system is out of scope here.
8. **Photograph registration.** The malachite and Atacama photographs are not in `lib/photography.ts`; the core and blades are. Registering them is a separate decision.
9. **Copy edit (approved).** Advisory's "addressing specific commercial and strategic decisions" became "for specific commercial and strategic decisions". All other page copy is as briefed.
10. **Atacama subject (note).** The ponds are real brine-evaporation operations. The credit names the place, not an operator.

## Not done (out of scope or needs approval)

- Committed and pushed to `claude/stratellar-launch-carousel-f43402` for pull request review. Nothing was published, deployed or posted to LinkedIn.
- No website, research publication, brand-system or data file was changed.
