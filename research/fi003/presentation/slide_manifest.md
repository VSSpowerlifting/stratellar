# FI003 deck: slide manifest

Title: MP Materials' 10X Financing: Cash, Covenants, and Construction Risk (FI003 · Strategy & Finance). Benjamin Yang, Stratellar LLC. Evidence cutoff 6 November 2026; SEC filings reviewed through 30 November 2026; reported balances at 30 September 2026. Published 1 December 2026 (release-dated; public on the maintainer's merge).

## Build chain

1. `build_spec.py` writes `fi003-deck-spec.json` (Exhibit System V2 spec) and `fi003-bespoke.json` (the copy and figures for the native compositions) from `research/fi003` (inputs.json, sources.json, evidence.csv and the exhibit CSVs).
2. `npm run -s exhibits:render -- research/fi003/presentation/fi003-deck-spec.json research/fi003/presentation/render/FI003_presentation_review_v6.pptx --qc-record research/fi003/presentation/qc/qc-record.json` renders the review deck with the unchanged shared renderer.
3. `compose_bespoke.py --replace` replaces the exhibit area on ten slides with native, editable PowerPoint shapes and tables built from approved primitives (text, rules, panels, markers and a native table). It writes `render/FI003_presentation_review_v6_composed.{pptx,manifest.json}`, and its manifest lists every object actually on each composed slide.
4. `make_release_candidate.py --replace` removes the draft frame, normalizes one renderer date string on slide 12, strips internal labels from the notes, sets title placeholders and metadata, and exports a tagged PDF with Archivo and Spectral embedded. Outputs: `public/research/fi003/presentation.{pptx,pdf}`, `qc/contact-sheet.png`, `qc/slides/slide-NN.png` and `qc/release-candidate.json` (hashes and lineage).

v4 and v5 review renders are kept for comparison. v5 used the earlier slide copy.

## Status rules on every slide

Cash received, legal commitments, an expired commitment, undrawn capacity, letters of credit, contractual thresholds and illustrative screens stay in separate rows or panels and are never added together. July–August 2025 context is labeled as such and kept apart from balances at 30 September 2026. Contract readings are Stratellar's interpretation of the filed text, subject to legal review, and are not legal advice.

## Slides

| n | Headline | Exhibit | Sources |
|---|---|---|---|
| 1 | MP Materials' 10X Financing: Cash, Covenants, and Construction Risk | Cover (composed subtitle; evidence cutoff, SEC filings-reviewed date and publication date) | None |
| 2 | Equity gave MP greater financing flexibility during construction | Executive composition: three dated figures ($724.2m net equity proceeds, 7.68% isolated dilution, $275m revolver commitment), never added, and a panel stating the conditions under which construction debt could have been preferable | S06–S09, S11 |
| 3 | MP raised equity and signed a revolver before its construction financing commitment expired undrawn | Swimlane, dated to scale (renderer) | S01, S02, S06–S08, S10, S11, S17 |
| 4 | JPMorgan participated in all three stages of the financing | Role matrix (renderer), patched: JPMorgan in malachite, count row removed, attributed J.P. Morgan self-description note, no amounts or pricing | S01, S06, S07, S09, S15 |
| 5 | MP secured permanent capital alongside conditional borrowing capacity | Two dated panels: cash received in July 2025; the credit facility at 30 September 2026. The headline subtitle states they are not added | S09, S11, S19 |
| 6 | The offering raised $724 million net at 7.68% isolated dilution | Parallel-basis panels, shares and dollars on separate bases (renderer) | S06, S07, S11 |
| 7 | The financing alternatives differ in ownership cost and construction-period risk | Native qualitative matrix: common equity, committed construction debt, equity and construction debt; "undisclosed" where terms are not public; no scores; the revolver assessed separately in the subtitle | S02, S06, S07, S11 |
| 8 | Construction debt becomes more attractive when repayment follows operating receipts | Condition tree, feasibility first; outcomes indicate a direction (renderer) | S02, S03, S06, S11 |
| 9 | 10X must fund construction before contracted operating payments begin | Stage sequence: construction (reported), commissioning (expected 2028), commercial operation (not disclosed), first contractual facilitation payment (contractual, following quarter); bracket marks the construction funding period; no completion indicator | S03, S19 |
| 10 | Capital expenditure drove a $492 million decline in liquid assets | Waterfall (renderer) with a company-wide qualification beneath | S11, S19 |
| 11 | Letters of credit account for the revolver's outstanding utilization | Stacked bar across three quarter-ends; letters of credit labeled implied (renderer) | S11, S13, S19 |
| 12 | A Defense payment suspension could restrict MP's access to revolving credit | State diagram (renderer): Default and §4.02 conditions, 60 days or 90 with the $343.75m cash certification, Event of Default under §8.01(m), §8.02 remedies, termination path and §8.01(m)(ii); restoration conditional | S02, S09, S19 |
| 13 | MP's credit facility shifts from a cash floor to earnings-based covenants | Chronological vertical timeline with phase bands (cash floor; leverage ≤ 4.00× and interest coverage ≥ 3.00×); spacing is order, not scale | S08, S09, S19 |
| 14 | Two cash-netting provisions produce different illustrative leverage thresholds | Two figure cards ($232m, $209m illustrative covenant EBITDA), stated assumptions and a qualification panel; not headroom | S09, S19 |
| 15 | Completion funding depends on remaining expenditure and available liquidity | Four numbered inputs to a quarterly funding test and a note on the $500m cash floor; the $343.75m certification stays on slide 12 | S03, S09, S19 |
| 16 | Project financing should accommodate a delayed start to commercial operations | Three principles for sponsors of capital-intensive materials projects | S01–S03, S17, S19 |
| 17 | Evidence and analytical limitations | Method text, "Not in the public record" panel (four items) and the independence disclosure; the register is described, not used as proof | S01–S20 register |

## Checks on this build

- `npm run -s exhibits:review -- research/fi003/presentation/fi003-deck-spec.json --strict`: 0 hold, 1 review, 0 info. The review item is a family run of five K patterns on slides 13–17 in the base spec. In the composed deck those slides are a timeline, figure cards, an input grid, principles and a methods panel, so the run does not reach the reader. Disposition: accepted with this note, for the human reviewer to confirm.
- `npm run exhibits:verify -- --structural-only --check --deck research/fi003/presentation/render/FI003_presentation_review_v6_composed.pptx --manifest research/fi003/presentation/render/FI003_presentation_review_v6_composed.manifest.json`: structural pass (research mode). No raster elements, and every object is named and declared.
- LibreOffice tier: all 17 slides were exported to PDF with the pinned Archivo and Spectral fonts and inspected as images (`qc/contact-sheet.png`, `qc/slides/`).
- PowerPoint tier: not run. No PowerPoint installation was available to this build, so acceptance in PowerPoint remains a human check.

## Open items

- Human gates A–E are pending. The review render and its manifests remain pending-human-review / not-granted.
- A text scan flags "pending" inside "spending" (slides 5 and 10); it is a false positive.
