# Stratellar intelligence coverage: LinkedIn image

**Status: SELECTED FINAL, ARCHIVED, NOT POSTED.** The founder selected the Seam edition on 12 December 2026. The post text and alt text below are drafts for founder editing. Posting to LinkedIn is the founder's step.

A single 4:5 image for the Stratellar company page. It draws the published intelligence graph as a geological section. Each layer is one category of record, scaled by record count, and lines between layers are the graph's recorded relationships. Every number on the image is read from the published graph at build time and checked against `source/evidence.json`.

**Reference status.** This is the archived reference for a single social image built from the published data, as distinct from a research finding or an institutional announcement. Reuse its method. Read every figure from the published graph at build time, assert each drawn count against a committed evidence record, and keep the corpus version, release date, and counting rules in the README and evidence record. Its all-Seam ground is an exception for this image only (see Selected final). Research editions follow the [LinkedIn research carousel template](../../../docs/institution/templates.md#linkedin-research-carousel), and brand announcements follow the [launch carousel](../launch-carousel/README.md).

## Deliverables

| File | What it is |
| --- | --- |
| `export/stratellar-intelligence-coverage-seam-2160x2700.png` | **The selected final. Upload this file.** Seam ground throughout, 2160 × 2700 (2×) |
| `export/stratellar-intelligence-coverage-seam-1080x1350.png` | The same image at 1080 × 1350 |
| `export/stratellar-intelligence-coverage-seam-mobile-400w.png` | The same image at 400 px wide, as a phone feed shows it |
| `export/master/stratellar-intelligence-coverage-exhibit-seam.svg` | Editable vector master of the selected exhibit (layers, records, relationships, and labels) on the Seam ground, with the final labels |
| `export/master/stratellar-intelligence-coverage-exhibit-plate.svg` | The plate-ground exhibit of iteration 9, the brand-standard alternative, with the iteration labels |
| `export/explorations/exploration-sheet.png` | The six exploratory concepts side by side; each is also a full-size PNG in the same folder, listed in `manifest.json` |
| `export/explorations/exploration-mobile-400w.png` | The six concepts at phone size |
| `export/iterations/iteration-sheet.png` | The ten refinement iterations of concept A; each is also a full-size PNG in the same folder, listed in `manifest.json` |
| `export/iterations/iteration-mobile-400w.png` | The ten iterations at phone size |
| `source/evidence.json` | Every figure the image and post use, with the commit, corpus digest, and graph digest |

The SVG masters hold the exhibit only. The header, title, introduction, legend, source line, and strata band are set in the page source (`source/final.mjs`). The masters name Switzer and embed no font, so they render as designed only where Switzer is installed. Their text is live, unlike the outlined text of the brand system's card masters, and the PNGs are rendered from the page source, not from the SVGs.

## Selected final

The founder selected the Seam edition on 12 December 2026. It is iteration 10 with refined copy and unchanged geometry. The dark ground gives the title and the exhibit the contrast a feed needs, and the image reads as one tile at phone size.

**Plate-ground exception.** The [brand system](../../../docs/brand/STRATELLAR_BRAND_SYSTEM.md#5-layout-and-graphic-language) keeps exhibits on their plate ground. This image puts the exhibit on the Seam ground. The review copy of this README set out that departure as the founder's decision, and the founder then chose the Seam edition, so the selection is recorded as an exception for this image only. Other exhibits, future social images included, keep their plate ground unless the founder approves another exception. The plate-ground alternative remains in the archive as iteration 9 and as `export/master/stratellar-intelligence-coverage-exhibit-plate.svg`.

## Editorial decisions on the final copy

The founder asked for clearer and more accessible category labels without loss of precision, a one-sentence introduction, a condensed source note, and no internal technical names. The founder then supplied the final wording of the introduction, legend, and source line in two rounds on 12 December 2026.

| Element | Iteration 10 (before) | Selected final |
| --- | --- | --- |
| Introduction | "Each bed is one kind of record, drawn to scale. Lines between records are recorded relationships; threads rising from the bedrock join each record to the sources cited on its relationships." | "Each layer above the sources represents a record category, scaled by record count. Lines connect related records, while finer lines trace their citations." |
| Labels | milestone reports, control measures, framing claims | project milestones, control clauses, official framing claims |
| Source layer note | 2,209 record–source links | 2,209 connections to records |
| Legend | "Green: the 694 relationships that tie a record to one of 20 materials." | "Green highlights 694 material-related relationships." |
| Source line | "Source: Stratellar intelligence graph, schema 0.2, built from corpus v0.6-capital-intelligence released 11 December 2026. Counts are of records and recorded relationships, not of policies, projects worldwide, or money." | "Source: Stratellar Intelligence." |

- **Labels.** "Project milestones" and "control clauses" follow the names the site's public dataset uses for those record kinds. A control record covers one clause, so "control clauses" is the more precise name. "Official framing claims" is the founder's wording, and "official" describes the speaker. Two of the 60 claims quote officials through secondary outlets (`fc-china-oct-gt-nonprolif` through Global Times and `fc-us-dod-mp-natsec` through Fortune), and their records keep that attribution. The qualifiers "industrial projects" and "government programmes" were tried and dropped because they did not hold for every record in those categories.
- **Introduction.** The founder's first round read "trace their supporting sources" and did not say where the sources sit. The final names the source layer and says "citations", which is what the finer lines draw.
- **Source line.** The founder's first round kept the release date ("Source: Stratellar Intelligence, 11 December 2026. Figures reflect documented coverage."). The final drops it. The corpus version, the release date, and the counting rule therefore live in this README, in `source/evidence.json`, and in the draft post text, which states the release date.
- **Unchanged.** The title, every figure, the geometry, the lockup, the palette, the type, and the strata band.

The review renders of the intermediate copy rounds were working files and are not archived. This table records the wording each round settled.

## Rebuild

Run `npm ci` at the repository root first, because the data export runs through `tsx`.

```bash
cd brand/social/linkedin-intelligence-coverage/source && node build.mjs
```

`build.mjs` runs these steps in order:

1. `scripts/fetch-brand-fonts.mjs`, which places the pinned Boska and Switzer WOFF2 files in `app/fonts/fontshare/` (git-ignored, ITF FFL v2.0: never commit or redistribute them). A file already present with the pinned hash is left alone.
2. `source/export-data.ts` through `tsx`, when `source/.render/data.json` or `source/evidence.json` is missing, as on a fresh clone. It runs from the repository root because the graph builder reads `data/` relative to the working directory. It builds the published graph with `buildPublishedIntelligenceGraph` and writes `source/evidence.json` and `source/.render/data.json`, stamped with the current commit.
3. **Evidence guard.** When the export reruns over a committed `evidence.json`, the build compares the two with the commit stamp left out. If every figure and digest matches, it keeps the committed file unchanged, so a rebuild at a later commit reproduces the archive. If anything differs, it restores the committed file, writes the new export to `source/.render/evidence.regenerated.json`, names the changed sections, and stops. Rerun with `--refresh-evidence` only to accept a changed corpus deliberately; the figures on the image then change and need review.
4. Headless Chrome renders each page at 1080 × 1350 and device scale 2. A page is captured only when Boska and Switzer have loaded (`data-fonts="ok"`) and its layout check reports `ok` (see Checks run).
5. `source/assemble.py` writes the exports, the sheets, and the phone-size previews. The final page renders into the git-ignored `source/.render/png/`, and only the posting files reach `export/`.

Other modes: `node build.mjs --explore` (the six concepts), `node build.mjs --iterate` (the ten iterations) and `--only=<id prefix>`.

The archive was built from commit `d34e8265263c95ba5d13b2b8f6f4889f97d4bce0` with Google Chrome 158.0.8127.108, Node v24.15.0, and Pillow 11.3.0 on 12 December 2026. A rebuild with other versions of Chrome or Pillow may differ in bytes and should be compared visually.

| File | Role |
| --- | --- |
| `source/export-data.ts` | Reads the published graph and seed; writes the evidence record and the render data. Reads no money |
| `source/frame.mjs` | Brand colours, lockup, source line, and page frame shared by every page |
| `source/layout.mjs` | Deterministic positions: layer order, material affinity, spacing, and a fixed hash for vertical placement |
| `source/concepts.mjs` | Concepts A to E |
| `source/final.mjs` | The refined section: assertions, geometry, copy, iterations, the selected final, and SVG masters |
| `source/build.mjs` | Orchestrates the data export, the evidence guard, the renders, and the checks |
| `source/assemble.py` | Exports, sheets, and phone-size previews |
| `source/.render/` | Intermediate HTML, data, and the raw final render (git-ignored) |

## Concepts and critique

Six concepts were drawn from the same data. Each was judged on originality, institutional credibility, aesthetic sophistication, readability on a phone, intellectual substance, and commercial relevance.

| Concept | Assessment | Decision |
| --- | --- | --- |
| **A. Section** (Seam ground) | A geological cross-section of the graph. Original and drawn from the brand's strata language; each dot is a record, each line a recorded relationship or citation, and bed heights are counts to scale. Reads at a glance as breadth (the beds) and connection (the lines). Labels needed enlarging to hold at phone size. Its bottom bed holds all 250 sources in the corpus, 10 of them uncited; the final draws only the 240 that relationships cite | **Chosen and refined** |
| **A. Section** (Paper ground) | The same drawing on Paper. Credible and calm, but it loses the contrast that stops a scroll in the feed | Folded into the split layout |
| **B. Citation loom** | Records and sources as warp and weft. Distinctive, but at this density it reads as a tangle, and the heaviest hubs pull the eye toward a few jurisdictions, which invites a country reading the data does not support | Rejected |
| **C. Core logs** | Each record kind as a drilled core. Familiar from the brand's photography, but conventional as a chart, and it depends on a hatch legend that fails at phone size | Exploration only |
| **D. Plan of the schema** | An architectural plan of the twelve node types. Intellectually exact but abstract, and its type falls below a readable size on a phone | Exploration only |
| **E. Register of publishers** | A typeset register of cited publishers. Handsome, but publisher names in the corpus include duplicates and composites, and a wall of institution names risks implying clients or endorsement. Its first draft said 250 sources where 240 are cited; that was corrected before it was shared | Rejected |

## Iterations of the chosen concept

| # | Iteration | What it settled |
| --- | --- | --- |
| 1 | Plate ground, citation roots | Complies with the exhibit rule, but weak in a feed |
| 2 | Plate ground, full citation lines | Full-height citation lines muddy the beds |
| 3 | Seam ground, citation roots | The strongest in a feed, but the exhibit leaves its plate ground |
| 4 | Seam cover over plate exhibit | The split resolves the plate-ground rule; the subtitle crowds the split edge at 500 px |
| 5 | Split, rising citations, callouts | Labels at 28 px, set clear of the left margin |
| 6 | Split, citation roots, callouts | Roots alone undersell the sources |
| 7 | Seam, rising citations, callouts | The Seam version of 5 |
| 8 | Plate, rising citations, callouts | The plate version of 5 |
| 9 | Split, threads named in the subtitle | The recommended candidate until the selection: split raised to 528 px, subtitle names both kinds of line, exhibit on the plate ground |
| 10 | Seam alternate, threads named | The Seam alternate. The founder selected it, and its copy was refined into the final |

## Draft post text (for founder editing)

> Stratellar's intelligence graph holds 710 records of 11 kinds, from policy events and control clauses to financial commitments, projects, and organizations. Between them sit 1,992 recorded relationships, and each one carries at least one source citation. Together they cite 240 sources.
>
> The image is a section through that graph. Each layer above the sources is one category of record, scaled by record count. Lines connect related records, and the finer lines trace their citations. Green marks the 694 relationships that tie a record to one of 20 materials.
>
> A citation shows where a relationship is read from. Some name a source for the link itself, some cite the field the link is read from, and some carry the record's own sources. The graph records which, and asserts no cause between linked records. Figures are from the corpus released 11 December 2026.
>
> Browse the relationships and their sources: stratellar.com/intelligence/explorer

The post says "cited", never "verified" or "sourced individually", because most relationships cite the source of a field or a record, not of the single link (see Evidence record). It names no clients, staff, or prices, totals no money, and frames no country. It carries the release date that the image's source line no longer shows. Horizontal position is described in the alt text, not in the post.

## Alt text

LinkedIn's help page on alt text ([answer 100983](https://www.linkedin.com/help/linkedin/answer/100983)) describes the steps but, as reported in search results reviewed on 12 December 2026, gives no character limit. Reported figures conflict. A university accessibility guide gives 120 characters ([CSUSM](https://www.csusm.edu/accessibility/guides/socialmedia/linkedin.html)), a scheduling tool's LinkedIn integration caps it at 256 ([Khoros](https://community.khoros.com/blog/release-notes/now-available-alt-text-support-for-linkedin/713433)), and a publishing platform lists 4,086 for the API field ([Emplifi](https://docs.emplifi.io/platform/latest/home/linkedin-publishing)). These figures come from search-result summaries; the pages were not opened. The short version fits the 256-character cap and the minimal version fits 120. Paste the short version and check that LinkedIn keeps it whole. If it is cut, use the minimal version.

**Short (221 characters), for LinkedIn's alt-text field:**

> Section diagram titled "1,992 relationships. Each one cited." 710 Stratellar records of 11 kinds sit in layers above 240 cited sources, joined by lines for their relationships; green lines mark the 694 tied to a material.

**Minimal (105 characters):**

> Section diagram: 710 Stratellar records of 11 kinds, joined by 1,992 relationships that cite 240 sources.

**Extended (546 characters), where a field keeps longer text whole:**

> A section drawn from Stratellar's intelligence graph, titled "1,992 relationships. Each one cited." Eleven layers of records sit above a layer of 240 cited sources, each scaled by its count: 8 project milestones, 118 projects, 61 project designations, 16 programmes, 146 organizations, 118 financial commitments, 20 materials, 57 control clauses, 96 policy events, 60 official framing claims, and 10 jurisdictions. Lines connect related records; green lines mark the 694 tied to a material. Horizontal position shows no time, geography, or value.

**Full description, for the record or a document edition:**

> A tall image on a dark green ground. Under the Stratellar lockup and its descriptor, "Strategic Materials Intelligence", the title reads "1,992 relationships. Each one cited." An introduction reads: "Each layer above the sources represents a record category, scaled by record count. Lines connect related records, while finer lines trace their citations." Below, a cross-section of twelve horizontal layers of dots, labelled from the top: 8 project milestones, 118 projects, 61 project designations, 16 programmes, 146 organizations, 118 financial commitments, 20 materials (in green), 57 control clauses, 96 policy events, 60 official framing claims, 10 jurisdictions, and at the bottom 240 cited sources, with 2,209 connections to records. Fine pale lines cross between the layers. Green lines mark the 694 relationships that tie a record to a material. A record's horizontal position places it near the materials it is linked to, and its height within a layer is a fixed scatter; neither shows time, geography, or value. A legend reads: "Green highlights 694 material-related relationships." The source line reads: "Source: Stratellar Intelligence." A striped band with one fault runs along the bottom edge.

## Evidence record

**Build.** Commit `d34e8265263c95ba5d13b2b8f6f4889f97d4bce0` (origin/main), built 12 December 2026. Graph schema `stratellar-intelligence-graph/0.2`, corpus `v0.6-capital-intelligence` released 11 December 2026, legal status as of 12 November 2026.

- Corpus digest `86b841ac9e8cc4ad1deaa4a5315b6fe04c7b387bceb1c4966ff6f3af86758e54`
- Graph digest `3d3f505afd7474638e89391d0bc03be8a6f2c2435fca153db6756d85536197b6`

**Live match.** On 12 December 2026, `https://stratellar.com/api/v1/relationships` returned the same corpus digest and graph digest, with 960 nodes, 1,992 edges, 29 relationship types, and 12 node types. `https://stratellar.com/api/v1/dataset-manifest` returned the same corpus version, release date, and record counts. The image therefore describes what the public site served that day.

**Derivations.**

| Figure | Derivation |
| --- | --- |
| 1,992 relationships | Edges in the published graph |
| Each one cited | Edges with no citation: 0. The graph builder fails on an uncited edge or an unresolved source id |
| 710 records, 11 kinds | Nodes (960) less source nodes (250); node types other than `source` |
| Layer counts | Nodes by type, under the image's labels: 8 project milestones (`project_milestone`), 118 projects, 61 project designations, 16 programmes, 146 organizations, 118 financial commitments, 20 materials, 57 control clauses (`control_measure`), 96 policy events (`event`), 60 official framing claims (`framing_claim`), and 10 jurisdictions |
| 240 cited sources | Sources named in at least one edge citation (240 of the 250 sources in the corpus) |
| 2,209 connections to records | Distinct (source, endpoint) pairs over edge citations; materials and jurisdictions count as endpoints |
| 694 green relationships | Edges with a material at either end: 308 event–material, 157 project–material, 155 commitment–material, and 74 control–material |

**What "cited" means.** Every edge carries at least one citation, at one of three grains:

| Grain | Edges | Meaning |
| --- | --- | --- |
| Link | 164 | The link names its own source and locator |
| Field group | 1,182 | The cited sources support the field the link is read from; when a list names several targets, a source supports the group, not necessarily each target |
| Record | 646 | The link carries the record's own citation list; it has no field-level evidence |

By attestation: 1,864 recorded fields, 120 quoted official framing, and 8 publisher statements reviewed. Every edge has `causalEffect: "not_asserted"`. The graph has no "independently verified" attestation, and the image and post claim none.

**Assertions.** `final.mjs` stops the build if any drawn figure differs from `evidence.json`: sources cited by relationships, record–source pairs, relationships, records, source grains, record grains, citation roots drawn, material relationships drawn, and relationships drawn. When the data export reruns (`source/.render/data.json` or `evidence.json` missing), the evidence guard in `build.mjs` stops it if the published graph no longer matches `evidence.json`.

**Not shown, by design.** No money amount, total, or ratio is read or drawn. No date or time axis. No country comparison. Per-material record counts are in `evidence.json` but overlap (a record can name several materials) and must never be summed.

## Archive and deduplication (12 December 2026)

Every file in the folder was hashed with SHA-256 before and after the archival changes.

- **Removed as duplicates.** `export/png/` held the raw final renders. Its split-ground render was byte-identical to `export/iterations/i9-final-candidate.png`, and both raw renders were pixel-identical to their `-2160x2700` posting files (Pillow found no differing pixel). The folder, its manifest, and the split-ground posting set (`stratellar-intelligence-coverage-{2160x2700,1080x1350,mobile-400w}.png`, pixel-identical to iteration 9) were removed. Iteration 9 is the record of that candidate.
- **Prevented.** The build now writes the raw final render to the git-ignored `source/.render/png/` and produces a posting set for the selected final only, so a rebuild does not recreate the duplicates.
- **Renamed.** The plate-ground master became `stratellar-intelligence-coverage-exhibit-plate.svg`, with its bytes unchanged.
- **Kept.** The six concepts, the ten iterations, their contact sheets and phone strips, both masters, and the selected final. Iteration 10 and the final differ in their labels and copy (Pillow found differing pixels across the text and label area), so both stay.
- **Not archived.** The review renders of the intermediate copy rounds, and the Boska and Switzer font files, which the licence forbids redistributing.
- **External images.** None were supplied, consulted, or stored for this image (see Deviations, item 5).

## Checks run (12 December 2026)

- **Reproducibility.** After the build changes, `source/.render/` was deleted and the concepts, iterations, and final were rebuilt from scratch. Every archived image, sheet, manifest, master, and `evidence.json` matched its earlier SHA-256, with the plate master under its new name; only the edited source files differ.
- **Evidence guard.** Three runs with the render data removed. A committed record with a different commit stamp and the same figures was kept byte for byte. A record with one changed figure stopped the build, named the changed section, left the record untouched, and removed the stale render data. A plain rerun at the build commit reproduced `evidence.json` byte for byte.
- **Fonts.** Every render reported `data-fonts="ok"`; a page whose fonts fail is not captured.
- **Layout.** Each final and iteration page measures its drawn text after the fonts load and fails the build if any line crosses the 80 px side margins or, on the split ground, if the subtitle ends within 24 px of the split edge. A page that carries the check but reports nothing fails instead of passing. A negative test (floor forced to 300 px) failed as expected with `[bottom 498 > 300]`. Iterations 4 to 6 predate the floor rule and are exempt from that one check, which is why the split edge rose to 528 px in iteration 9.
- **Masters.** Both SVGs parse as XML: 13 text elements, 950 circles, and 15 paths each.
- **Fonts not shipped.** No `.woff`, `.woff2`, `.ttf`, or `.otf` file is under this folder, and `git check-ignore` confirms that `app/fonts/fontshare/` is ignored.
- **Visual review.** The selected final, the six concepts, and the ten iterations were reviewed at full size and at 400 px wide.
- **Repository gates.** `npm run validate`, `npm run lint` (no errors, and no warning in this folder), and `npm run editorial:check` passed locally. The test suite, typecheck, and production build are recorded by the pull request's CI, which installs from the lockfile. The local worktree borrowed another checkout's packages, and its only failures there were two modules missing from them (`jszip` and `fontkit`), in files this change does not touch.

## Deviations and decisions for the founder

1. **Plate-ground rule.** The selected final departs from it as an exception for this image only (see Selected final).
2. **Margins.** Covers use 64 px margins at 1200 px wide. This image uses 80 px at 1080 px, for phone legibility.
3. **Strata band.** One band, with one marker bed and one fault, along the bottom edge and behind no text, as the brand system requires.
4. **Design-skill conflict.** The repository's `strategic-materials-current-design` skill (a single sans-serif, `#262b31` and `#4fb59e`, and rounded corners) conflicts with Brand System v1.0. This work follows the brand system. The skill is stale and should be updated or retired separately.
5. **No reference attachments.** The brief named McKinsey Global Institute references as a bar for sophistication and described them as attached. None were attached, and no external image was consulted or stored. The [benchmark register](../../../docs/institution/benchmarks/reference-register.md#social-image-references) records this.

## Review gates before posting

- [x] Founder selects the image: the Seam edition, 12 December 2026, with the plate-ground exception.
- [ ] Founder edits and approves the post text and alt text.
- [ ] Before posting, delete `source/.render/` and rerun `node build.mjs`. The export then reruns, and the evidence guard stops the build if the published graph has changed since `evidence.json` was recorded. With `source/.render/data.json` present, the build reuses it and does not check the live graph.
- [ ] Founder posts the image, pastes the short alt text into LinkedIn's alt-text field, and checks that it is kept whole; if it is cut, the minimal version replaces it.
