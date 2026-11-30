# Exhibit system v2: visual redesign review

29 November 2026 · Branch `claude/stratellar-exhibit-visual-redesign-054761` · Internal development record. Draft pending founder review; nothing here is approved, published or deployed.

The v1 record is [FINAL_REVIEW.md](FINAL_REVIEW.md). This review covers the v2 visual redesign of all 39 registered patterns: what changed, how it was checked, what was not checked, and what needs a decision.

## What v2 delivers

| Deliverable | Location |
|---|---|
| Visual standard | [VISUAL_SYSTEM_V2.md](VISUAL_SYSTEM_V2.md) |
| Per-pattern record (baseline, changes, stress result, limits, rating) | [IMPROVEMENT_RECORD.md](IMPROVEMENT_RECORD.md) |
| Benchmark register, 28 public exhibits | [REFERENCE_REGISTER.md](REFERENCE_REGISTER.md) |
| Gallery deck, 40 slides (cover and 39 patterns) | [exhibit-gallery.pptx](exhibit-gallery.pptx) |
| Demo deck, 19 slides (13 exhibits, dividers, statement) | [demo-deck.pptx](demo-deck.pptx) |
| HTML gallery and 39 previews | [gallery/index.html](gallery/index.html), `gallery/previews/` |
| Before and after, contact sheet | [review/before-after.html](review/before-after.html), [review/portfolio-contact-sheet.png](review/portfolio-contact-sheet.png) |
| Stress fixtures, one per pattern | `fixtures/stress/`, built with `npm run exhibits:stress` |

Ratings in the improvement record: 4 strong, 34 solid, 1 adequate (`threshold-scatter`). They are the redesign agents' self-assessments, reviewed by the lead on rendered output. They are not founder ratings.

## Verification

Run on 29 November 2026 on this branch, after the final fix round.

| Check | Result |
|---|---|
| `npm run exhibits:registry`, `exhibits:build` | 39 patterns; gallery 40 slides, demo 19 slides |
| `npm run exhibits:verify` | structural pass and LibreOffice pass for both decks; PowerPoint not performed |
| `npm run exhibits:previews`, `exhibits:gallery`, review package | 39 previews, 39 gallery entries, 39 review entries |
| `npm run exhibits:review` (demo deck) | 0 hold, 0 review, 0 info. Automated review never grants a pass |
| `npm run exhibits:stress -- --check` | 39 stress fixtures pass their contracts, integrity rules, label limits and the new one-line subtitle check |
| `scripts/publication/check_deck.py` on gallery, demo and stress decks | 0 violations each; no ochre text runs in any deck |
| Determinism | two consecutive builds give identical SHA-256 for both decks, the four JSON artifacts and the gallery index |
| `npm run exhibits:browser` (Chrome via Playwright) | search, filters, empty state, URL state, comparison, previews, Escape and focus return, PNG and PPTX links, no overflow at 375, 768 and 1440 px, no-JavaScript fallback; zero browser errors |
| `npm test` | 1,400 of 1,400 pass |
| `npm run typecheck`, `validate`, `build` | pass |
| `npm run lint` | 0 errors; 28 warnings, none in `scripts/exhibit-system/` |

Every slide of the gallery, demo and stress decks was rendered with LibreOffice and inspected by eye, at contact-sheet scale and zoomed where labels are dense.

### Review rounds

1. **Per-pattern redesign**, one agent per family, each rating its own patterns; the lead reviewed every render.
2. **Adversarial review** (workflow `wf_a332d9a3-58d`): lens reviewers found defects in renderers, fixtures and documents; each finding was checked by an independent refuter. Confirmed findings were fixed: ochre and conversion-flow text, stacked-segment greys, the stacked-bar total gap, the indexed-lines base rule, the sensitivity-grid zero swatch and key spacing, the strip-plot median order, the slope zero label, the duration-bars header case, synthetic names that matched seed entities, and the documentation statements that no longer matched the code. Three findings were refuted and left unchanged: S9, DOC-7 and BND-2.
3. **Final pass:** a stress subtitle-width check (`SUBTITLE_MAX_W`, 11.85 in) now fails any stress subtitle that would wrap; twelve stress subtitles were shortened to one line. The demo dividers carry one line each. In the shared XY label engine a label crossed by a leader now costs 20 rather than 4, and the second long name in the threshold-scatter fixture is 30 characters. The bubble stress slide improved: its leader through "Regional Magnet Recycling" is gone. The threshold-scatter slide did not; round 4 records why.
4. **Audit of the fix round** (workflow `wf_e98378c1-46f`): three lenses (code, documents, rendered slides) raised 15 findings; each went to an independent refuter. Eleven were confirmed:
   - fixed in code: the stacked-bar and percent-stacked grey sets (two greys only 1.19:1 apart; now ink, faint and the dark neutral for three series), the sensitivity-grid negative cells (now edged in the strong border, as the key swatch is), zero cells left out of the sensitivity key (now keyed, including grids with no positive result), grouped-bar's light context fill on unlabelled bars (every bar is now outlined in the axis fallback), and the duration-bars head lower-casing mixed-case and hyphenated acronyms such as "DoD" and "US-China";
   - fixed in documents: the unfilled audit line in this review, the connector rule (the counterparty-map spokes are an exception), the conversion-flow loss wording and the before/after note on which gallery fixtures changed;
   - kept and recorded: the slope "0" label now sits over two grey context lines near zero on the stress slide (the refuters split; the label stays legible and no value is hidden), and the threshold-scatter stress slide (below).

   Four were refuted: the slope label as a code defect, focus-to-grey contrast in stacked bars, the stacked contrast wording, and a pre-existing zero rule through right-aligned labels.

   **Threshold-scatter.** Raising the leader cost made the label engine prefer crossing a dashed threshold rule. On the stress slide the "Western Plateau" label crosses the cost-ceiling rule and its leader is drawn through the words "High Desert". Rule costs of 12, 16, 20 and 24, and point-cover costs of 60 and 90, were tried: 24 rests a label on a grey point, which hides data; the others still cross text or a rule. The rule cost stays at 8 and the pattern stays rated adequate.

## Limitations

- **PowerPoint is not verified.** Every render in this review is LibreOffice 26.8 with Archivo installed locally. Microsoft PowerPoint open, Edit Data, save and reopen have not been performed. The manual acceptance procedure in FINAL_REVIEW.md still applies.
- **Annotation shapes do not follow Edit Data.** Direct labels, leaders, keys and rules are positioned shapes computed from the fixture. If a figure is edited in PowerPoint's chart data, the native chart redraws but those shapes do not move. Each object's editability tier is recorded in element-manifest.json, as the README describes.
- **Negative magnitudes in the sensitivity grid are unshaded.** The publication tokens have one sequential ramp (malachite). Negative results sit on chalk cells with hematite figures, so the depth of a loss is read from the numbers only.
- **Context marks are low contrast.** `MARK.context` is the light neutral (1.5:1 on plaster). It is used only on marks that are labelled, outlined or bounded; a fill that stands alone uses `MARK.base` (3.3:1).
- **Minimum-item inputs are not stress-tested.** The stress set covers long names, dense labels, negative and mixed signs, extreme ranges, close values, missing observations, long source notes, long titles and maximum items. A `min-items` dimension was drafted and removed because no fixture exercised it.
- **`threshold-scatter` is rated adequate.** On the wide layout the plot is about 4 in across; two names of 45 characters or more cannot both sit in the dense breach corner without one resting on a point or a rule. Longer names belong in a numbered side table.
- **Four-series stacked bars have two close greys.** With a focus series and four greys, slate and faint (1.19:1) both appear; the set is ordered so they are never adjacent, and the key labels each.
- **Proper nouns in duration-bars heads.** The measure head lower-cases the first letter of a stage name unless it starts with an acronym. A stage named after an institution ("Commission proposal") is lower-cased; write such labels so the lower case reads correctly, or rely on the acronym rule.
- **Slope "0" label.** On mixed-sign slopes the zero label sits on a plaster ground over the lines, so a line passing within about 0.1 in of zero at mid-field loses a short segment under it.
- **Short reading-column text leaves space.** On split layouts the ruled reading column is not filled when the interpretation is short.
- **Stress fixtures are synthetic.** Names are invented and the currency is `CU`. "Real-data stress" here means realistic lengths, ranges and gaps, not real records.

## Founder decisions

1. **A hematite ramp in the publication tokens.** Adding a five-step hematite `sequentialRamp` to `docs/design/publication-tokens.json` would let the sensitivity grid (and any future diverging exhibit) shade losses by size. The file is shared with the publication gate, so this needs your approval and coordination with Codex.
2. **Acceptance of the v2 visual direction.** One focus colour per exhibit, graphite-grey for the rest, sentence-case labels, no tinted table bands. Review the contact sheet and before/after page.
3. **The `threshold-scatter` rating.** Accept it as adequate, or schedule a further pass.
4. **PowerPoint acceptance.** Someone with Microsoft PowerPoint should run the manual procedure on both decks before any research deck is built from v2.

## Coordination with Codex

- **`package.json`** gains one script, `exhibits:stress`. No dependency changes.
- **`scripts/exhibit-system/primitives.ts`** is also imported by `research-deck.ts` and its tests (`tests/exhibit-research.test.ts`, `tests/exhibit-hero-cover.test.ts`). Those tests pass. Rebuilding an already-published research deck with v2 primitives would change its appearance; no research deck was rebuilt or republished on this branch.
- **Not modified:** `scripts/publication/check_deck.py`, `docs/design/publication-tokens.json`, `docs/institution/**`, Controls and FI003 files, website routes and components.
- **Requested:** the hematite ramp above, if approved.

## Follow-ups

Shared-helper opportunities found during the per-pattern work, not implemented here because they touch several renderers at once:

- Calibrate `textWidth` against Archivo's measured advance widths.
- A shared `wrapLines` helper and a two-line title guard.
- Spread and balance helpers for direct labels (several renderers carry a local copy).
- A `crossesAt`-minimum and zero-rule helper for mixed-sign charts.
- Shared timeline geometry for the timeline family.
- A drawn category-label fallback when native labels wrap differently by renderer.
- A lead bracket and knockout label primitive.
- A diamond legend kind.
- A `fitHeights` row-height solver (the water-fill now repeated in table renderers).
- Arrowhead size control on connectors.
- A shared bar-key layout.
- A capacity rule for `location-table`: ten sites need the wide layout.
