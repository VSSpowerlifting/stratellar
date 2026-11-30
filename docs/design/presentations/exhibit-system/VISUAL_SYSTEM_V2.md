# Exhibit system visual standard, version 2

28 November 2026 · Internal design reference · Applies to every renderer in `scripts/exhibit-system/renderers/`.

This standard governs how a Stratellar exhibit looks. The data contracts, integrity checks, editability tiers and review gates are unchanged and are documented in the [README](README.md). The tokens come from `docs/design/publication-tokens.json`; the code that applies them is `scripts/exhibit-system/primitives.ts`.

## 1. Reading order

Every slide is read in the same five steps, and each step has one visual weight.

| Step | Element | Treatment |
|---|---|---|
| 1. Finding | Assertion title | Archivo bold 26 pt, graphite, two lines at most |
| 2. Relationship | Subtitle: measure, unit, basis | Archivo 14 pt, slate |
| 3. Evidence | The exhibit | Largest area on the slide; one focus colour |
| 4. Interpretation | Reading column or strip | Archivo 15 pt, graphite, behind a malachite cap |
| 5. Source | Footer | Archivo 10 pt, faint, under the closing rule |

Nothing else competes. Section label, slide number and the synthetic-data notice sit in the top margin at 10–11 pt. The draft stamp stays bold malachite because it is a control, not decoration.

## 2. Colour carries meaning

Malachite marks the one result the title is about. A slide where everything is green has no focus, so most marks are graphite-grey.

| Role | Constant | Use |
|---|---|---|
| Focus | `MARK.focus` | The single mark, row, series or node the title names |
| Focus, soft | `MARK.focusSoft`, `MARK.focusMid` | Focus row band; secondary step of an ordered pair |
| Base | `MARK.base` | Ordinary measured marks |
| Context | `MARK.context`, `MARK.contextSoft` | Prior period, comparison, reference, "other" |
| Rise | `MARK.positive` | Positive movement in a signed exhibit |
| Fall, ended | `MARK.negative`, `MARK.negativeSoft` | Negative movement; lapsed or withdrawn state |
| Caution | `MARK.caution`, `MARK.cautionSoft` | Thresholds, designations, conditional states; rules and markers first |
| Pending | `MARK.pending` | Not yet reached, unknown; drawn hollow or soft, never as zero |
| Guide | `MARK.grid`, `MARK.band` | Gridlines, guide rules, alternate bands |
| Categorical | `SERIES[0..3]` | At most four unordered series; beyond four, use small multiples |
| Ordered | `RAMP` | Ordered magnitude on one hue |

Rules that follow from the table:

- One focus per exhibit. If the fixture names no focus, the exhibit uses base and context only.
- Every colour is an exact publication token: a palette, series or neutral hex, or one of the five `sequentialRamp` steps (with `rampAt()` interpolating between adjacent steps for ordered shading). `scripts/publication/check_deck.py` rejects anything else, so renderers do not mix tints.
- A filled data mark that stands alone keeps at least 3:1 contrast against plaster: `MARK.focus`, `MARK.negative`, `MARK.positive` (4.0:1) and `MARK.base` (3.3:1) meet it. `MARK.context` (neutral light, 1.5:1) does not, and is used only on marks that are directly labelled, outlined or bounded by a stronger rule. Grouped bars that fall back to an axis (figures too wide to label) outline every bar in 0.75 pt neutral dark for this reason. The soft fills (`focusSoft`, `contextSoft`, `negativeSoft`, `cautionSoft`, `band`) are for bands, tracks and hollow states; `negativeSoft` and `cautionSoft` are chalk and always carry a hematite or ochre outline.
- A label set on a filled segment uses `C.plate` where it reaches 4.5:1 and graphite otherwise. Stacked and 100% bars take graphite, faint and neutral dark for up to three unfocused segments (at least 1.65:1 apart as any pair, and every step carries a plate label at 4.5:1 or more); a fourth unfocused segment adds slate, which sits only 1.19:1 from faint, so the two are never neighbours and such a chart should label its segments directly; graphite, neutral, neutral dark, light neutral in a four-segment sources-and-uses column, where each segment takes whichever label colour contrasts more.
- Colour is never the only carrier. Sign has a +/− label, state has a word, a threshold has a named rule.
- Hematite means decline, control or ended. It is not a second accent.

## 3. Type

Archivo carries every analytical title and all exhibit text. Spectral appears only on cover, divider and statement slides at 28 pt or larger, as the presentation standard requires. No font file is embedded or committed.

| Use | Size | Weight and colour |
|---|---|---|
| Key figure in an exhibit | 20 pt (`TYPE.figure`) | Bold graphite, or malachite on the focus |
| Interpretation | 15 pt | Regular graphite |
| Direct value label | 13 pt (`TYPE.value`) | Bold on focus, regular elsewhere |
| Category and row label | 12 pt (`TYPE.label`) | Graphite |
| Axis, legend, unit note, dense cell | 11 pt | Slate or faint |
| Footnote, source | 10 pt | Faint |

Labels are sentence case. Tracked capitals and small-caps tags are not used inside exhibits. One exception: the research-deck `exhibit-with-interpretation` layout keeps its "READING THE TABLE" kicker in capitals, because published research decks and their tests depend on it. Numbers use one grammar through `fmt()`: comma thousands, a true minus sign, and the unit stated once in the subtitle or a unit note rather than on every label.

## 4. Geometry

- The slide is 13.333 × 7.5 in with a 0.62 in left margin and a right edge at 12.67 in.
- Rules at 2.26 in and 6.88 in bound the evidence. The exhibit fills `h.area` and aligns its left edge, its top edge and its last baseline to that area.
- Split layout: an 8.8 in exhibit and a ruled reading column from 9.96 in. Wide layout: a 12.05 in exhibit with a one-line interpretation strip beneath.
- Shapes are rectangles, circles and straight lines. Rounded rectangles, shadows, gradients, 3-D and icons are not used.
- Strokes: 0.5 pt for guides and row rules, 0.75 pt for axes and connectors, 1 pt for head rules and emphasis outlines, 1.75–2.25 pt for a measured line.
- A box is drawn only when it encloses something. Group with whitespace and a rule first.

## 5. Charts

- Label the marks directly. A legend is a caption of small unboxed keys (`legendItem`) placed where the eye already is, and it is omitted when direct labels do the job.
- Categorical axes show a 0.75 pt baseline and no tick marks. Value axes show no line; use `GRID_LINE` only when the reader must read a level against the scale, and drop the gridlines when every mark has a value label.
- Bars start at zero. The bar gap has a floor of about 45–60% of bar width so bars read as a set; it opens wider for sparse rows (about 48–95% in ranked bars, 70% in grouped bars).
- One focus series or mark; the rest in base or context.
- Annotations sit beside what they describe and use a 0.5–0.75 pt leader only when the gap needs one.
- A missing observation leaves a gap and a stated note. It is never drawn as zero or interpolated.

## 6. Tables and matrices

- Head: slate bold 11 pt on plaster, bottom-aligned, with one 1 pt neutral-dark rule beneath (`HEAD_CELL`). No tinted head band.
- Body: one 0.5 pt hairline under each row (`ROW_RULE`), no vertical rules, no zebra striping.
- Numbers are right-aligned with a shared number of decimals. Text is left-aligned.
- The focus row may carry a `MARK.focusSoft` band or a bold label. Not both plus a border.
- State cells use a small glyph with a word (filled circle, ring, dash). A matrix of coloured blocks is avoided unless the block size encodes a value.

## 7. Diagrams

- Nodes are plain rectangles with a 0.75 pt border on plaster, or text standing on a rule. The focus node takes a malachite outline or fill; text on malachite or graphite is `C.plate`.
- Connectors are 0.75 pt lines in `MARK.base` (the neutral) with a small arrowhead only where direction is the point. The counterparty map's undirected spokes are the exception: they stay `C.borderStrong`, a quieter rule, because they state a relationship, not a flow.
- Timelines use one axis rule, small circular markers and text set clear of the axis. Evidence state (reported, planned, pending) changes the marker from filled to ring, with the word stated.
- Measured widths and heights must be proportional to the stated value, with the value printed.

## 8. Real data

A renderer must hold its composition with realistic inputs: long names wrap rather than shrink below the type floor, labels that would collide move to a leader or a table column, and negative and mixed-sign values keep a visible zero line. No renderer truncates text; a qualifier that does not fit is a composition failure, reported by the review rather than hidden. Stress fixtures live in `fixtures/stress/` and are rendered by `npm run exhibits:stress`.

## 9. What stays out

Default chart styling, dashboard cards, badges and pills, heavy borders, decorative gradients, icons used as ornament, repeated legends, more than one accent, type above the scale in section 3, and any raster of data.
