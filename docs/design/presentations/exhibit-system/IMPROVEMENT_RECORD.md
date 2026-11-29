# Exhibit system v2: per-pattern improvement record

29 November 2026 · Internal design record · Draft for founder review

One entry per pattern, in registry order. Each renderer was redesigned by a design agent working to [VISUAL_SYSTEM_V2.md](VISUAL_SYSTEM_V2.md), then reviewed by the lead designer against the gallery render and the stress render. The agent's own rating is shown as given; the lead review line records what the lead accepted or changed. Ratings: strong, solid, adequate, weak.

Before-and-after renders for every pattern are in [review/before-after.html](review/before-after.html); the portfolio at a glance is [review/portfolio-contact-sheet.png](review/portfolio-contact-sheet.png). No data contract changed. All visual checks used LibreOffice; PowerPoint was not used.

| Rating | Patterns |
|---|---|
| Strong (4) | small-multiples, scatter, duration-bars, criterion-matrix |
| Solid (34) | ranked-bar, ranked-dot, grouped-bar, range-interval, dumbbell, slope, annotated-line, indexed-lines, stacked-bar, percent-stacked, status-separated-capital, waterfall, sources-and-uses, parallel-basis-panels, tornado, sensitivity-grid, bubble, strip-plot, box-interval, histogram, two-lane-timeline, swimlane, evidence-milestone-strip, stage-ladder, state-diagram, condition-tree, value-chain-measured, conversion-flow, dependency-network, counterparty-map, role-matrix, option-profile, exhibit-with-interpretation, location-table |
| Adequate (1) | threshold-scatter |

## A. Comparison

### Ranked horizontal bar (`ranked-bar`)

- **Analytical job:** Rank one measure across up to twelve items on a zero-based bar scale, with one focus bar and its lead over the runner-up measured on that scale.
- **Baseline weaknesses:** The unit note floated awkwardly above the bars. The native category axis truncated or dropped long wrapped names, which broke the stress fixture with 70-character programme names. Nothing showed the gap the title asserts. The bar gap was fixed and did not respond to row count.
- **What changed:** A head band now holds the unit note top-left, set flush to the area edge with margin 0. The bar gap scales with slot height, clamped to 48–95% of bar width. Value room is reserved inside the plot so the longest bar's outEnd label never clips. When the focus ranks first, a dimension bracket measures its lead over the runner-up, labelled '+230 more than Programme Alpha' with the figure in bold malachite. A plaster notch marks the runner-up level on the focus bar and a dotted guide drops to it. The bracket label tries three placements in turn: left of the span, inside the gap with a split rule, then right of the bar, falling back to 'more than the next'. Long names switch to drawn, right-aligned, wrapped labels against a drawn baseline, with catAxisHidden set on the native chart. The label column widens from 42% to 46%, then drops to 11 pt only if names still do not fit. The chart stays a native h.chart.
- **Stress test:** The stress fixture has 12 bars, names up to 70 characters, a 0–4,850.0 range and one decimal. Names wrap to two lines and are never truncated. The bracket '+3,530.0 more than the next' sits in the gap. Small and zero values keep their labels, so 0.0 is shown and not hidden. I fixed the bracket not appearing at all: the unit-width estimate was too wide.
- **Residual limitations:** The reading column sits outside h.area and still looks empty below its short text; the lead designer flagged this. It cannot be fixed from my files, because the column is laid out by build-gallery and its text comes from a protected fixture. The bracket, notch and guide are shapes placed from computed geometry, so they will not follow an Edit Data change in PowerPoint. The drawn-label fallback takes long names out of the chart's native category labels. All checks were in LibreOffice only. The bracket appears only when the focus ranks first.
- **Agent rating:** solid
- **Lead review:** Accepted. The reading column is empty below short interpretation text; this is a frame and fixture matter for the founder, not a renderer defect.

### Ranked dot plot (`ranked-dot`)

- **Analytical job:** Rank items whose differences are small relative to their level, with dots on a truncated, explicitly stated axis and the focus lead bracketed.
- **Baseline weaknesses:** Dense rows collided: the 12 pt bold focus label wrapped into its neighbour. Tick labels inherited data decimals, giving '48.00'. Ticks crowded when the step was small. The label column was not sized to row density.
- **What changed:** Axis decimals now come from axisMin and tickStep, capped at the data dp, so ticks read '48.0' and '40'. Tick labels thin to every second tick when spacing is below the label width; gridlines stay at every tick. Shallow rows (under 0.4 in) use 11 pt labels in a wider column, capped at 52% of the area, so every name stays on one line. Labels use margin 0 for true alignment. The lead bracket (+3.4) and focus styling are kept.
- **Stress test:** The stress fixture has 12 rows within 1.9 points, two decimals and a 48-character bold name. Every name sits on one line, no labels collide and ticks read 48.0–52.0. The 0.02-point gaps remain legible through the value labels.
- **Residual limitations:** Gridlines remain although every dot is labelled. I kept them deliberately: on a truncated axis they help the reader judge gaps against the stated scale. In the stress fixture the label column takes about half the width, leaving a narrower plot. Value labels sit right of the dots and could reach the plot edge if axisMax equals the maximum value.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Grouped bar (`grouped-bar`)

- **Analytical job:** Compare up to four series within each category on one zero-based axis, with the first series as the series the title compares.
- **Baseline weaknesses:** Long stage names were truncated or dropped by the native category axis. Value labels could overrun narrow bars. The plot layout did not reserve room for wrapped category labels.
- **What changed:** Value label size steps from 13 to 12 to 11 pt so the widest figure fits its bar. The manual layout is always set and reserves a category band sized to the wrapped name height. When any name would not fit its cluster, the native category axis is hidden and centred labels are drawn under each cluster above a hairline baseline. The legend uses keys without boxes, and the chart stays native.
- **Stress test:** The stress fixture has 6 categories, 3 series, names up to 34 characters, zero values and a 0–3,100 range. Every stage name wraps to two lines in full. Zero values show '0' with no bar. Small bars of 9–22 keep legible labels.
- **Residual limitations:** Series colours come from SERIES, with the first series in malachite. That is right when the first series is the subject but not chosen per fixture; there is no focus field. Drawn category labels are placed from computed geometry and will not move if categories are edited in PowerPoint. Checked in LibreOffice only.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Range interval with point estimate (`range-interval`)

- **Analytical job:** Show each item's stated low–high range and point estimate on a zero-based axis, with the widest range as focus and the exact figures in a small table.
- **Baseline weaknesses:** Point labels above the diamonds competed with the range-end labels; the lead designer flagged this. Low figures near zero struck through the zero rule and gridlines. The plot start was not adjusted for low-end labels, and the layout oscillated or diverged in an earlier attempt.
- **What changed:** The point estimate moved off the plot into a 'Point' figure column beside 'High − low'. Heads are bold 11 pt muted, standing on a graphite head rule, with row rules across the columns; the focus row's figures are 13 pt bold malachite. The range bounds sit beside their caps in tight boxes with a plaster knockout fill, so a rule breaks behind them. The plot start shifts right by an amount measured from the label-column edge, a stable fixed-point loop. Ticks thin to every 1, 2 or 5. Labels wrap to two lines when the row pitch allows. A very shallow layout shows Low, Point and High as columns.
- **Stress test:** The stress fixture has 8 ranges, names up to 52 characters, point estimates on a bound, a zero low figure and a 0–1,420 range. Names wrap, '0' sits clear of the zero rule on its knockout, and ticks run 0–1,500 every 300. A point estimate equal to a bound overlaps that cap, which is correct; its figure is in the table.
- **Residual limitations:** Gridlines remain although bounds are labelled. They are weakly justified here and could be dropped. On very narrow ranges, such as 4–7 or 9–18 in the stress fixture, the diamond covers most of the bar, so the range reads mainly from its two figures. The diamond legend key is drawn locally; a shared 'diamond' legend kind would be cleaner.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

## B. Change between two observations

### Two-observation dumbbell (`dumbbell`)

- **Analytical job:** Compare two observations per category on one zero-based magnitude axis, with the change stated in a signed column.
- **Baseline weaknesses:** Low-side value labels such as '12.0' and '8.0' struck through the zero rule in the stress render. The leftNeed shift cannot fix that by moving the plot, and default text insets added 0.1 in of offset. Falls were signalled only by the change-column colour. The label column was over-sized.
- **What changed:** Value labels now sit in boxes cut to the figure (margin 0) at a fixed 0.06 in from the dot. A label that reaches back over the zero rule takes a plaster knockout, so the rule breaks behind the digits. leftNeed uses true text widths and keeps labels out of the name column. A fall's connector turns hematite, matching its signed change and the decline-only colour rule; rises stay context grey. The name column is tightened, and row labels and the unit use margin 0. Period names stand over the first row with drops, falling back to dot keys.
- **Stress test:** The stress fixture has 10 rows, names up to 46 characters, rises and falls, an unchanged pair, values at zero and pairs 0.5 apart. Nothing strikes the zero rule ('12.0' and '8.0' are on knockouts) and the zero values read '0.0'. The 0.0 change row is legible because both figures are shown. The −18.4 lapse reads at once through its hematite connector.
- **Residual limitations:** There is no focus field, so the row the title names (Jurisdiction C) carries no emphasis; this follows the no-auto-focus rule. Where the two dots coincide (an unchanged pair, or a 0.5 gap), the earlier dot is hidden under the later one, and the figures carry the reading. In the stress fixture the name column is capped at 44% of the width, which narrows the plot.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Two-period slope chart (`slope`)

- **Analytical job:** Show direction and relative movement of up to eight items between two periods, with one focus line, exact end figures and a signed change column.
- **Baseline weaknesses:** Labels were stacked by cascading in one direction. The left labels for the 51/52/48 cluster in the gallery crowded, with crossing leaders. In the stress fixture, labels were fanned up to 1.5 in from their dots, because a two-line gap was applied to one-line value labels. Mixed signs had no zero reference, and the note claimed 'no zero baseline' even when values crossed zero. The unit and scale note took two foot lines. Leaders ended away from their figures.
- **What changed:** I added a new local balance(), using pool-adjacent-violators with weights. Overlapping labels merge into blocks centred on the weighted mean of their points, so clusters spread both ways. Label heights vary per item, with real wrapped lines on the right and one-line values on the left. The focus label is weighted 20 times, so it stays on its point. The exported spread() is unchanged because indexed-lines imports it. Labels displaced more than 0.12 in trigger a longer leader run, with pad 0.3. Figures stand against their axis: right-aligned on the left end and left-aligned on the right end, so leaders land on them. Names sit in a common column that wraps with a hanging indent. Mixed signs draw a dashed zero rule with a knockout '0', and the scale note says 'the dashed rule marks zero'. The unit and scale note share one foot line when they fit. Values are bold only on the focus. Period heads are centred on their axes.
- **Stress test:** The stress fixture has 8 lines, −12.8 to 18.2, six first-period values within 3.3, and a 44-character name. The cluster stacks above Jurisdiction B with short leaders, and B's −4.5 stays level with its malachite dot. A weighting fix moved −4.5 back onto B; before it, '−0.2' sat level with B's dot. The zero rule is drawn, names stay on one line, and the foot uses two lines because the unit is long.
- **Residual limitations:** The cluster of six values near zero still needs leaders of up to about 0.3 in; this is unavoidable at this range. The mid-field '0' sits among crossing context lines and is legible but busy. In the stress fixture the name column is wide, which narrows the slope field to about 2.6 in. The two right-end figures are not decimal-aligned. Checked in LibreOffice only.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders. After the v2 review, the "0" on the dashed zero rule is drawn after the lines on a plaster ground, so no line crosses it.

## C. Time series

### Annotated time series (`annotated-line`)

- **Analytical job:** Show one measured series over time with up to three dated policy events marked against it, so the reader sees the order of measures and movements without the chart implying cause.
- **Baseline weaknesses:** Event flags were tiered using the tallest flag on the slide for every tier, and they could only sit to the right of their rule. A rule from one event could also run straight through another event's flag. When events were close together the flags piled into three full-height tiers. In the stress case the line was squeezed into a strip about 0.3 in tall, and the first value label ran into the value-axis labels.
- **What changed:** Kept the native line chart, the positioned two-tier month/year ticks and the first/low/last value dots. Flag placement is now an exhaustive search: with at most three events, all 216 combinations of side (right or left of the rule) and tier (0-2) are tried. An arrangement is valid only when flags in a tier clear each other and no event's rule crosses another event's flag. The winner leaves the most plot height; ties go to fewer left-hand flags, then lower tiers. Each tier is now as tall as its own tallest flag. Flag width is capped at min(3.1 in, 27% of area width). Date and label paragraphs carry their alignment explicitly, so left-hand flags right-align cleanly. The first value label now starts at its dot instead of centring on it, which keeps it clear of the axis labels. The gallery render is unchanged in look: one tier, all flags to the right.
- **Stress test:** Stress fixture: 24 monthly points, three events within seven weeks, long labels, long source note. First render: the plot collapsed to a thin strip, 3,412 collided with the axis labels, and the three-line fixture title overlapped the subtitle. That title overlap comes from the shared frame, not this renderer, and I shortened the stress title to two lines after seeing it. After the fix, the first event sits to the left of its rule and the highlighted event to the right, both in tier 0; the third event drops to tier 1. Plot height grew roughly fourfold (to about 1.2 in), no text collides, and the first value label is clear of the axis.
- **Residual limitations:** Three long labels within seven weeks still take about half the exhibit height, so the line in the stress case is short and its dip reads compressed. A numbered-key fallback for crowded events would serve better and is not built. The width estimate behind line counts (textWidth × 1.14) is conservative, so flags sometimes wrap one line earlier than they need to.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Small multiples on a shared axis (`small-multiples`)

- **Analytical job:** Compare the shape and level of up to six series on an identical scale, one panel each, with one panel in focus.
- **Baseline weaknesses:** Every panel repeated its own 0/50/100 value-axis labels, which was noisy and wasted panel width. There was no visible zero reference when values crossed zero. Paper-filled end-value labels could cut the baseline, leaving a visible stub (seen in panel E's '10').
- **What changed:** Removed the per-panel axis gutter and labels. One shared scale note now sits above the grid: 'Same scale in every panel: gridlines at 0, 50 and 100', or min-to-max with the gridline step, plus '; the darker rule is zero' when the axis spans zero. The native category axis line is off. A positioned hairline per panel marks zero in C.neutralDark when zero is inside the range, otherwise the axis floor in C.borderStrong. End labels are sign-aware: values above the baseline are lifted clear of it and values below are pushed clear beneath it, so no label box clips the rule. First and last period labels appear only under the bottom panel of each column. The focus panel title and line are malachite and the rest graphite.
- **Stress test:** Stress fixture: six panels with long two-line titles, 12 quarters, axis −40 to 60, mixed signs (one series goes from −12 to 55, another from 38 to −31). Titles wrap cleanly to two lines, zero rules are visible, and negative labels use the true minus sign and sit below the rule. No collisions after the label-offset fix. I first wrote this fixture with real country and metal names. The repo test 'synthetic fixtures name no SMPT … jurisdiction or material' would have failed on Australia, Cobalt and Lithium, so I replaced every panel with synthetic Jurisdiction P-U names and generic product descriptions. A local replica of that seed-name scan now passes for all six of my stress fixtures.
- **Residual limitations:** In panels whose values sit far from zero, the line uses only part of the shared scale. That is the honest cost of one shared axis. The gallery fixture's unit says 'Units per quarter, output' while its periods are half-yearly; I could not edit the gallery fixture, so the renderer does not print d.unit.
- **Agent rating:** strong
- **Lead review:** Accepted on the gallery and stress renders.

### Indexed lines, base = 100 (`indexed-lines`)

- **Analytical job:** Compare relative change in two to four series rebased to 100 at a stated base period, showing the base marker and the end index for each series.
- **Baseline weaknesses:** When lines ended close together, the end labels were spread apart with nothing tying a moved label back to its line. The renderer also imported its spread() helper from the sibling slope renderer, which another agent may edit at the same time.
- **What changed:** Inlined a local copy of spread() so the file no longer depends on slope.ts. End-label positions are now computed before the plot width. When any label moves more than 0.08 in off its point, the gutter opens by 0.22 in and a 0.75 pt C.borderStrong leader (annot:end-leader-i) runs from the line end to the label. When nothing moves, no leaders are drawn and the gallery layout is unchanged. The base-100 rule, base ring, value-then-name end labels and caption logic are kept. The stress interpretation now makes an analytical point instead of describing the rendering.
- **Stress test:** Stress fixture: 24 months, base set mid-series (Apr 29), four long-named series, one tripling to 310.0 and three ending at 99.5, 101.2 and 102.0. Long names wrap to two or three lines, and the end labels spread down the gutter with leaders back to the cluster of line ends near 100. The gallery render shows no leaders, as intended.
- **Residual limitations:** The extreme range compresses the three near-100 lines into one band where they cannot be told apart. The data makes that unavoidable on a shared scale, and the interpretation says so. The leaders fan out diagonally from a single point, which is correct but not elegant. Values are right-aligned in their column, so the leader ends a little short of the shorter numbers.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders. After the v2 review, the base-100 reference is a dashed neutral-dark rule, so it no longer merges with a solid grey series line.

## D. Composition

### Stacked bar (absolute composition) (`stacked-bar`)

- **Analytical job:** Show how a total breaks into its components for each row when the components are like-for-like and additive, with one component in focus and the row total at the end of each bar.
- **Baseline weaknesses:** The segment header labels ('Class 1' … 'Class 4') were drawn before the native chart. Its opaque plot area painted over them, so they were clipped and overlapped above the plot. The native category axis line ran past the first and last bars into the key and note. Row labels relied on native category labels, which wrap differently in different renderers.
- **What changed:** Root cause fixed: the chart is drawn first and every overlay after it. Row labels are positioned and wrap, with the label column capped at 30% of the width. Totals are positioned at each bar end. The key is direct when every component name fits over its segment of the largest bar; names then sit centred above the segments, with the focus name in bold malachite. Otherwise it falls back to wrapping rows of unboxed legendItem keys. Bar gap is solved iteratively, starting at 60% and opening only to stop a few bars growing fat. The box is then lifted so the first bar sits directly under the key. The native category axis line is off, replaced by a positioned rule (axis:baseline) spanning exactly from the first bar's top to the last bar's bottom. The hidden-label cut-off is rounded up to a readable step (1, 1.5, 2, 2.5 or a whole 3-9 × 10ⁿ), and the same number drives both the data-label format code and the note, so the note stays exact.
- **Stress test:** Stress fixture: six rows with totals from 4,850 down to 4, four long route names, one focus route. The names do not fit over segments, so the key falls back to three rows of keys, with no clipping. Long row labels wrap to two lines. The two smallest bars are a hairline or invisible, but their totals are printed and the interpretation says why. The label note now reads 'Segments under 600' instead of the raw '531'. My first stress title ran to three lines and overlapped the subtitle through the shared frame; I trimmed the title to two lines after seeing it.
- **Residual limitations:** Row totals across three orders of magnitude leave the small rows' segments unreadable. That is inherent to a linear stacked bar; a log scale or a table is the right alternative and is not built. In the fallback the key wraps by estimated text width, so it can leave an uneven last row (three keys stacked, then one at the right).
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders. After the v2 review, three unfocused segments take graphite, faint and neutral dark, at least 1.65:1 apart as any pair, so the key separates them too. Four unfocused segments must use slate and faint, only 1.19:1 apart; they are never neighbours, but the key then leans on order, so a four-route chart with no focus should label its segments directly. The plot width reserves the 0.1 in gap before each total so the total box no longer overruns the area.

### 100% stacked bar (relative composition) (`percent-stacked`)

- **Analytical job:** Compare composition shares across rows that each sum to 100% of their own base, with the base (n) shown next to every row so small-base shares are read with caution.
- **Baseline weaknesses:** Same defect as stacked-bar: the 'Type 1…Type 3' headers were drawn before the opaque chart and came out clipped or overlapping. The base column heading collided with the key row. The cat-axis line overshot the bars. A long basis note could not wrap.
- **What changed:** Same restructure as stacked-bar: chart first, positioned wrapping row labels (capped at 28% of width), a direct key over the top bar with a fallback to wrapping key rows, iterative bar gap, and an exact-extent axis:baseline rule in place of the native axis line. The base column ('Base (unit)', 'n = …' and a bar scaled to the base) is drawn after the chart, with its heading aligned to the key's bottom. Rows are sorted by focus share. The 'Shares under X% are not labelled' threshold comes from the measured width of '100%'. The basis note wraps over as many lines as it needs, with matching height.
- **Stress test:** Stress fixture: raw-count input, bases from 3 to 4,212, cells of zero and one, four long component names, six bars including a two-line row label, and a long source note. The key falls back to four key rows, base bars range from a tick to full width, the note wraps to two lines, and nothing collides or clips.
- **Residual limitations:** When the key falls back to rows it takes about 1 in of height, so the bars are thinner in the stress case. Shares under 11% go unlabelled in the dense case, so readers have to estimate those segments.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders. After the v2 review, three unfocused segments take graphite, faint and neutral dark, at least 1.65:1 apart as any pair, so the key separates them too. Four unfocused segments must use slate and faint, only 1.19:1 apart; they are never neighbours, but the key then leans on order, so a four-component chart with no focus should label its segments directly.

### Status-separated capital panels (`status-separated-capital`)

- **Analytical job:** Show the amounts stated at each status of a financing package (announcement through expenditure) in separate panels on one scale. Panels are never summed, and a missing status shows as a dash, never as zero.
- **Baseline weaknesses:** The 'not yet binding' bars were empty outlined boxes that read thin and unfinished, and their legend key was weak. Long row labels wrapped to more lines than the fixed row height allowed and spilled into the head rule and the next row.
- **What changed:** Pre-binding bars now have a soft MARK.pending fill inside a 1 pt dashed C.neutralDark outline. The phase-spanner legend key uses the same treatment, so 'Not yet binding' reads clearly against the solid grey 'Legal commitment' and malachite 'Money moved'. Row heights now vary: each row takes the height its wrapped label needs (at least 0.4 in) and the rows share the remaining height, capped at 0.86 in. If 12 pt labels cannot fit, the label column steps down to the 11 pt floor; the last resort is proportional scaling. Row rules and label boxes follow the variable row tops.
- **Stress test:** Stress fixture: five statuses, five long-named rows, many null cells, amounts from 2,400.0 down to 0.8 at one decimal place. First render: the three-line label in row 1 overflowed its row and touched the head rule. After the fix every label fits its row: the column stepped down to 11 pt, the first row is taller, and the short rows are shorter. Dashes, tiny bars and focus values in the money-moved panels read correctly.
- **Residual limitations:** The step down to 11 pt applies to the whole label column, even though only one label needs it. By estimate the 12 pt layout misses the available height by only a small margin, so trimming per-row padding first would keep 12 pt; that is not done. The pattern spec (patterns/status-separated-capital.json) still says 'Hollow dashed outlines mark statuses before binding', while the render now uses a soft fill inside a dashed outline. The spec is outside my edit scope. At extreme range the 0.8 and 12.5 bars are slivers; their values are printed.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

## E. Reconciliation

### Reconciling waterfall bridge (`waterfall`)

- **Analytical job:** Bridge an opening committed balance to a closing balance through sourced, signed movements, so the reader can see which awards and withdrawals account for the net change.
- **Baseline weaknesses:** The rest of the composition (native chart with helper series, signed value labels, closing figure and net line) was already in good shape from the WIP redesign. On dense data, the category labels were boxed at the column pitch minus 0.12 in, so long single words broke mid-word in the stress render: "Reclassification" split from its comma, and "Ostrava–Brno" split badly.
- **What changed:** Category label boxes now take nearly the full column pitch (cw − 0.04), so the longest single word in a ten-column bridge no longer breaks. Everything else is unchanged: the native-chart-with-helper-series tier, helper series names, value labels, connectors, the closing figure with its net line, and the wrapLines band sizing.
- **Stress test:** The stress fixture has eight movements (ten columns), long project names, mixed signs, movements under 0.1% of the opening balance (+2.1 and −0.8) and a long two-line source note. After the fix, every label wraps at word boundaries, the small movements keep visible labels, and the bridge reconciles (1,240.5 to 1,081.6, with net −158.9 shown).
- **Residual limitations:** The gutter between adjacent category labels is now about 0.04 in, so wrapped labels in neighbouring columns nearly touch on the ten-column stress slide. A narrower box would bring back the mid-word break. The movements under 0.1% are drawn as hairline bars, so their labels carry the information. Label wrapping uses estimated text widths, which PowerPoint metrics may differ from slightly.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Sources and uses (`sources-and-uses`)

- **Analytical job:** Show how a project's financing sources match its uses at an equal total, with each component's size and share, keeping private capital distinct from public support.
- **Baseline weaknesses:** The two stacked columns were narrow and sat in a lot of empty space. Labels were small, shares were not shown in the segments, and the composition did not fill the split exhibit area. A share under 1% would have shown as "0%".
- **What changed:** Geometry is rebuilt. Column width comes from the available area: bw is up to 2.5 in, and the label columns are sized from the longest name (1.45 to 2.3 in). The whole composition is centred, with a 0.84 in gutter between columns. Column heads are 13 pt bold. Segment shares are printed inside any segment at least 0.3 in tall, in plate or graphite text chosen by contrast. Outside labels give the name (12 pt), the value (13 pt bold), and the share only when it is not already inside, with leaders to the bar edge. A new shareText returns "<0.1%", one decimal under 1%, or a whole percent otherwise. The baseline and a level rule between the column tops tie the equal totals together. The total line "Total X on each side" is 13 pt bold, followed by the unit at 11 pt muted. Graphite tones are kept, with no focus colour, because the fixture names no focus. The tier is still a native stacked chart.
- **Stress test:** The stress fixture has four components per side, long instrument names of up to three lines, a 7.5 component at 0.4% of the total, and a 1,700.0 total. Small segments move their share to the outside label (for example 7.5 0.4% and 78.5 5%), leaders resolve without collisions, and inside shares appear where they fit. The earlier "0%" defect is fixed by shareText.
- **Residual limitations:** The displayed shares are rounded independently, so they sum to about 101% for uses and about 100.4% for sources. This is ordinary rounding and the values are not adjusted. With three-line names, the left label column takes a noticeable share of the split area. The gallery composition still leaves some whitespace on the left in the 8.8 in split area. The level rule between the column tops can read faintly like the top of an empty box.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders. After the v2 review, a four-segment column runs graphite, neutral, neutral dark and light neutral, so neighbours alternate dark and light; each label still takes whichever of plate or graphite contrasts more.

### Parallel panels for non-comparable bases (`parallel-basis-panels`)

- **Analytical job:** Rank the same subjects on several bases, each on its own axis and unit, without adding or indexing them, so a focus subject's differing ranks can be compared.
- **Baseline weaknesses:** The label column was sized from a bold 12 pt estimate and capped at 42% of the panel. With long names and six rows, labels wrapped to four or five lines and overlapped the neighbouring rows: in the stress render, "Kestrel Ridge…" collided with "Northern Territory…" and with the focus label. The value headroom used a bold estimate for native data labels that are not bold.
- **What changed:** With three or more panels the gutter closes to 0.42 in, so each panel keeps room for bars. The head is reduced to 0.68 in and the rank column to 0.24 in. Dense mode (rows under 0.5 in) sets names at 11 pt with 0.9 line spacing. The label column starts as narrow as the longest name on one line allows (capped at 42% of the panel). It then widens in 0.05 in steps, up to 56% of the panel, until a greedy word-wrap estimate (new local wrapCount) fits every name within the row's line capacity. Value headroom now uses the regular-weight estimate. The focus subject stays bold malachite in every panel, with its rank. Tied values share a rank. The tier is still native charts with native data labels.
- **Stress test:** The stress fixture has three panels of six items, a 70-character project name, a zero value, a two-decimal capacity basis (0.05), near-ties and ties. After the fix, the names wrap to at most three lines without touching neighbouring rows. The zero value prints as 0, the 0.05 value is legible, and the tie shares rank 1 in the third panel, with rank 5 shared further down. All visual_text strings are present, including 1,850 through the chart cache.
- **Residual limitations:** Names near 70 characters still take three lines in a 3×6 layout, and the widened label column leaves bars only about 1.3 to 1.5 in of plot width per panel. A name much longer than the stress name would exceed the line capacity, because the column stops widening at 56% of the panel. The data labels are native chart labels, so the focus value is not bold.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

## F. Sensitivity

### Sensitivity tornado (`tornado`)

- **Analytical job:** Show which model driver, varied one at a time, moves an illustrative result most around its base case, with each outcome value and swing, clearly labelled as model output.
- **Baseline weaknesses:** The "MODEL OUTPUT — illustrative" key was set bold in capitals like a badge. The unit, model tag and base label sat in separate stacked rows, giving a 0.86 in header that took space from the rows. Long driver names overflowed their rows at eight drivers. When outcomes crossed zero there was no threshold marker, and negative outcomes were not distinguished.
- **What changed:** The tag keeps the pinned wording, but is now 11 pt regular in slate behind a short ochre rule, so it reads as a caution marker rather than a badge. The header has two bands, 0.6 in in total. The first band holds the unit note, the base-case label (centred on the base line and clamped between the unit and the tag) and the tag. The second holds the column heads, which name the two sides, so no legend is needed. A small tick joins the base label to the axis. Dense rows (under 0.46 in) set driver names at 11 pt with 0.88 spacing, and the label column can grow to 45% of the width. When the tested range crosses zero, a dashed ochre "Outcome of zero" rule runs through the rows and is named beneath the plot. Outcome figures that sit on the rule get a plaster knock-out, so the rule breaks for them. Negative outcomes are set in hematite as well as carrying the minus sign. The widest swing keeps its own focus series pair and bold malachite swing. The tier is still a native stacked bar chart.
- **Stress test:** The stress fixture has eight drivers, names up to about 75 characters, a base of 35.0, negative outcomes down to −118.4 and up to 196.2, and one-sided ranges. After the fixes, the zero rule appears, is named, and breaks cleanly around 5.2, 12.0, 20.1 and 35.0 (confirmed in a magnified crop). Negative values are hematite. The long first-row name fits in two lines inside its row. All visual_text strings are present.
- **Residual limitations:** The tag now reads "Model output — illustrative" in sentence case; the lead pass recased it and its visual_text pin together. The bold first-row driver in the stress fixture wraps to two lines and sits tight under the head rule. The knock-out boxes are sized from estimated text widths: they were checked in the LibreOffice render, and PowerPoint metrics may differ slightly.
- **Agent rating:** solid
- **Lead review:** Accepted after the lead pass recased the model tag to "Model output — illustrative" in the renderer and both fixtures.

### Two-way sensitivity grid (`sensitivity-grid`)

- **Analytical job:** Show an illustrative model result across a two-driver grid, so the reader can find where the result changes sign and where the base case sits.
- **Baseline weaknesses:** The cells used heavy, green, single-hue sequential shading, so the grid read as a green block, and the sign (above or below zero) was carried only by a separate hematite boundary rule and its legend. The model tag was bold in capitals. The row-label column was not sized to the driver name.
- **What changed:** Positive results are shaded on the malachite publication ramp, interpolated between ramp steps 1 and 3 and scaled to the grid's largest positive result, so graphite figures keep at least 7:1 contrast on every cell. The publication tokens have no hematite ramp, so negative results are not shaded by size: each sits on an unshaded chalk cell, edged in a 0.75 pt strong border so it reads as a cell against the plaster gaps, with its figure in hematite (7.0:1 on chalk) and a true minus sign. Zero takes the first ramp step, the swatch the key labels "0". An earlier draft used a diverging hematite and malachite tint scale; the publication token gate (`check_deck.py`) rejects mixed tints, so it was replaced. The separate sign-boundary rule and its legend were removed. The base cell has a 2 pt graphite outline and a bold row and column label. Other cells are separated by 1.5 pt plaster gaps, and the head has a 1 pt rule. The row-label column is sized from the driver name. The key sits under the grid: a chalk "Below zero" swatch in hematite when the grid has negative results, then "0", the positive ramp swatches and the largest value, then a "Base case: row, col" box key. The tag is regular weight in slate behind an ochre rule. The grid is still built with h.table.
- **Stress test:** The stress fixture is a 7×7 grid with uneven intervals on both axes, a long two-line row-driver name, a long column-driver name, mixed signs from −672.9 to 823.6, and a near-zero cell (0.4). The grid stays light. The sign boundary is read from the change between shaded and unshaded cells and from the hematite figures with their minus signs. The near-zero cell takes the lightest ramp step. The base cell at 85, 8.0% is outlined. All visual_text strings are present.
- **Residual limitations:** Negative magnitudes are not shaded, so the depth of a loss is read from the figures only; restoring it needs a hematite ramp in the shared publication tokens (a founder decision, logged in V2_REVIEW.md). The sign is carried by shading, text colour and the minus sign together, so a reader with a colour-vision deficiency still has the minus signs and the unshaded cells. The stress title "Below a price of 85 the illustrative result is positive only at a 5% cost of capital" is accurate for 75 and only vacuously true for 55 and 65, where nothing is positive.
- **Agent rating:** solid
- **Lead review:** Accepted after the lead pass recased the model tag to "Model output — illustrative" in the renderer and both fixtures. After the v2 review, a zero cell takes the first ramp step, the swatch the key labels "0", and the "Below zero" key label sits 0.07 in clear of its swatch. After the final audit, the key's ramp starts at zero, so its first swatch is exactly the zero cell's fill; a grid with no positive result still keys its zero cells with one "0" swatch; and negative cells carry the same strong edge as the "Below zero" swatch. Checked on scratch grids with no positive cell, all zeros, and mixed signs with a zero.

## G. Relationship

### Scatter plot (`scatter`)

- **Analytical job:** Show the association between two measures across many units, name only the points the title is about, and put one point in focus.
- **Baseline weaknesses:** The focus crosshair ran heavy, full-length rules to both axes for a single point, and they dominated the plot. Labels were placed one at a time by greedy rules, so in dense clusters they collided with each other and with marks. pptxgenjs ignores tickLblPos for scatter charts, so tick labels on negative axes sat at the zero crossing.
- **What changed:** The focus crosshair is now two short malachite ticks on the axes, plus a ring and a bold 13 pt label on the point. I replaced the label engine shared by the XY family (in scatter.ts) with a joint optimiser:
- Each label gets up to 96 candidate spots, kept per direction sector so a crowded label still has alternatives.
- The cost covers overlap with marks, overlap with other labels, a leader crossing a mark or label, and ambiguity (a label sitting near a point it does not name).
- The search runs greedy placement, then single moves, then pair moves, then six seeded simulated-annealing runs (fixed LCG, no Math.random), each polished.
- A bug that floated labels about 0.4 in off their own mark is fixed: the own mark now counts only as an obstacle, never through the proximity cost.
Negative axes use crossesAt min plus drawn zero rules. Long names wrap through wrapLines and are never truncated.
- **Stress test:** The stress fixture covers 30 points, long names, close values and mixed signs. In the final render no label overlaps another label or a mark, leaders are short, and the zero rules show where the signs change.
- **Residual limitations:** Label positions are estimates from textWidth. Archivo as rendered by LibreOffice can wrap differently from PowerPoint, so a borderline two-line label could reflow. The optimiser is deterministic but costs more compute than before (about 8000*n annealing steps per run).
- **Agent rating:** strong
- **Lead review:** Accepted. Small focus stubs on both axes mark the focus point's coordinates; minor, kept because they read as intended guides.

### Threshold scatter (`threshold-scatter`)

- **Analytical job:** Classify units against two stated thresholds (a cost ceiling and a utilisation floor) and count them by quadrant. The breach quadrant is the focus.
- **Baseline weaknesses:** Small corner labels inside the plot competed with the points. The y-threshold name sat at a fixed spot whether or not it covered points. Point labels were placed greedily and collided in the dense corner.
- **What changed:** The four corner labels are gone. The quadrant counts now sit in a 2x2 key beside the plot:
- each count is a 20 pt figure with a wrapped description;
- the breach cell has a soft malachite band and bold malachite text;
- the key's dividers are ochre dashed rules echoing the thresholds.
Threshold rules are ochre dashed lines. The x-rule name sits above the plot. The y-rule name is placed jointly with the point labels (spots slide along the rule, above or below it, on one line or two), so neither takes the other's clear ground. Rule strips carry a modest cost (RULE_WEIGHT = 8), so labels prefer not to cross them. Point labels use the shared joint optimiser and are placed longest first.
- **Stress test:** The stress fixture has 30 points, points exactly on both thresholds, a dense cluster at the corner, one 57-character name and one 30-character name in the breach corner.
What holds:
- no label overlaps another label;
- the rule names are clear;
- the quadrant key reads cleanly.
What does not (first v2 pass, since fixed; see the lead review):
- 'Western Plateau Rare Earths Processing Facility expansion' crossed the ochre cost-ceiling rule at its left edge;
- a second 47-character name ended up as a narrow five-line stack at the top right, touching a grey point, with a leader of about 1.6 in down beside the floor label.
I made one bounded attempt to stop point labels crossing rules, raising the rule cost to mark weight (100, then 40). It was worse: the Western Plateau label became a six-line stack over a grey point, with a leader of about 3 in. I reverted it.
- **Residual limitations:** On the wide layout the plot is about 4 in across, so two names of 45 characters or more cannot both sit in the dense breach corner without one resting on a point or a rule. Longer names than that belong in a numbered side table. The gallery fixture is clean.
- **Agent rating:** adequate
- **Lead review:** Accepted as adequate, the only pattern below solid. The quadrant-count panel and point labels become dense in the stress case; a next iteration should simplify the count panel. After the v2 review, the threshold names are neutral dark; ochre stays on the rules. In the final pass, a label crossed by another label's leader costs 20 rather than 4 (TRAIL_WEIGHT in scatter.ts, shared by the XY family), and the stress fixture's second long name is 30 characters. The final audit found the stress slide still flawed: the 57-character Western Plateau label is set across the dashed cost-ceiling rule, and its leader is drawn through the words "High Desert". No point is covered and every label is legible. Raising the rule cost to 12, 16, 20 or 24, or the cost of covering a point to 60 or 90, moved the defect rather than removing it; at 24 the label wrapped to six lines over a grey point, which hides data, so the rule cost stays 8. The rating stays adequate because the 45-character limit above is real; names that long belong in a numbered side table.

### Bubble chart (`bubble`)

- **Analytical job:** Add a third measure (investment) as bubble area on a two-measure plane. Every bubble is named and one is in focus.
- **Baseline weaknesses:** The size key was large and sat in a gutter that narrowed the plot. Its title widened the key. Labels competed with bubbles and with the key.
- **What changed:** The size key is now compact:
- nested reference rings on a shared base, with leaders to their values;
- the title wraps to the width of the rings and values;
- it sits on a paper ground in the first plot corner with no bubble, and moves to a gutter only when every corner is taken.
Ring sizes follow PowerPoint's bubble scale. Labels use the joint optimiser with each bubble's radius as its keep-out. The focus bubble gets a bold malachite name and its stated size. Very small bubbles still claim a point-sized patch, so no label can cover them.
- **Stress test:** The stress fixture has 12 bubbles with long names and a large focus bubble. No label overlaps another label, a bubble or the key. A few labels need short leaders. The key stays inside the plot.
- **Residual limitations:** With 12 long names, some labels sit on leaders rather than beside their bubble. Overlapping bubbles stay at 82% opacity, the native chart's behaviour. In the final pass the shared leader-crossing cost rose from 4 to 20: the stress render no longer has a leader through 'Regional Magnet Recycling', and two small-bubble labels moved further from their marks, one on a longer leader.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

## H. Distribution and uncertainty

### Strip plot (`strip-plot`)

- **Analytical job:** Show every observation per group, so spread and clustering are visible beside the median. Rows are ordered by median.
- **Baseline weaknesses:** Long group names overflowed their rows and crossed the row rules (one name wrapped to three lines in a two-line row). A mixed-sign scale had no zero rule. The median tick was drawn under the dots and disappeared in dense rows. A row of identical values printed its value twice.
- **What changed:** The shared row frame (rowFrame, also used by box-interval) now sizes the label column from the row height:
- names that fit one line keep a column of at most 2.7 in;
- otherwise it takes the narrowest column, up to 38% of the exhibit, at which every name wraps within its row at 12 pt, falling back to the 11 pt floor;
- names are never truncated, and the label box fills the whole row.
Other changes:
- A mixed-sign scale draws a zero rule a step stronger than the gridlines (the gridline at zero is skipped).
- The median tick is drawn over the dots, 0.05 in wide with a 0.75 pt paper keyline.
- The end-of-range values sit on a paper ground, so gridlines and the zero rule stop at the figure.
- A row whose values are all equal prints its value once, on the side away from zero.
- **Stress test:** The stress fixture has eight groups, long authority names, 40 near-identical values in one row and mixed signs. Every name, including 'Provincial Department of Environment, Lands and Resource Stewardship', now sits within its row on two lines at most. The zero rule reads clearly, and the median shows over dense dots.
- **Residual limitations:** The row of 40 near-identical observations still merges into a blob, which the fixture's annotation acknowledges. Wrapping relies on a width estimate with a 1.2 safety factor. In the stress layout the names drop to the 11 pt floor.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders. After the v2 review, the median tick is drawn before the dots and stands taller than the dot row, so a dot at the median value stays visible.

### Box and interval summary (`box-interval`)

- **Analytical job:** Compare distributions per group from five stated numbers (minimum, quartiles, median, maximum), with the median emphasised.
- **Baseline weaknesses:** It inherited the row frame's long-name overflow: the stress names wrapped to three lines across row rules. There was no zero rule for mixed signs. A degenerate group (all values −5) printed '−5 −5'. The median line had no separation from the box outline.
- **What changed:** Box-interval picks up all the row-frame changes: label column sized to the row height, zero rule, end-of-range values on a paper ground, and a single value for a degenerate row, placed away from zero. The median bar is 0.05 in wide with a paper keyline, so it reads against the box edge. The whiskers, caps and soft interquartile box are unchanged.
- **Stress test:** The stress fixture has eight long agency names, wholly negative and mixed-sign groups, and one degenerate group. All names sit within their rows on two lines, including 'National Critical Raw Materials Stockpiling Agency (procurement division)'. The zero rule shows where outturn changes sign. Agency G prints one '−5' to the left of its median, clear of the zero rule.
- **Residual limitations:** A degenerate group draws its box as a hairline, with only the median bar visible. That is correct, but it reads thin. The stress names drop to the 11 pt floor.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Histogram (`histogram`)

- **Analytical job:** Show the shape of a distribution in equal-width bins. A stated reference is drawn as a rule, with the count at or above it.
- **Baseline weaknesses:** A rounded-up count axis left too much empty headroom, so the columns used only about two thirds of the plot. Every bin was the same grey even though the reference count was the result the title names.
- **What changed:** The count axis is hidden, so its maximum is no longer rounded: the tallest column stops one value label (0.3 in) short of the plot top.
When the reference sits on a bin edge, the bins at or above it are drawn in MARK.focus through native per-point colours (c:dPt, still data-bound). That ties them to the ochre dashed reference and its 'N of M at or above' note. This colouring is an inference: the fixture has no focus flag, and the renderer treats the on-edge reference count as the focus.
The bin-edge labels, edge thinning and the reference block are unchanged.
- **Stress test:** The stress fixture has 16 bins, mixed-sign edges, one dominant bin (168) and a reference on the +30% edge. The plot fills properly. The 9 and 2 bins at or above +30% are malachite, matching the title's '11 of 286'. Every value label is legible, including near-empty bins.
- **Residual limitations:** The focus colour on bins at or above the reference is inferred, not flagged in the fixture. The standard says a fixture with no focus uses base and context only, so the founder may want to veto this, or have it gated by a future fixture flag. Both current titles name that result, so it reads correctly here. Value labels on focus bins stay ink rather than bold malachite.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders. After the v2 review, the reference label is neutral dark; ochre stays on the reference line.

## I. Time and sequence

### Two-lane dated timeline (`two-lane-timeline`)

- **Analytical job:** Compare the timing of two jurisdictions' dated measures (announced, effective, implemented) on one shared day-count axis. The lag within each measure reads as a length along its lane rail.
- **Baseline weaknesses:** The lane rail ran from the area's left edge, so each lane name sat on its own axis rule. The lane names were set in a fixed 1.15 in box at 12 pt and broke inside words in the stress render ('representativ/e'). A same-day announcement ring was hidden under the filled effective marker, although the stress annotation says the pair is drawn as one ringed marker. The stress title ran to three lines and the subtitle wrapped onto the top rule.
- **What changed:** Rails, band and key now start at the calendar origin (g.x0), so the gutter holds only the lane name. The name sits off its rail on its own side: bottom-aligned above lane A, top-aligned below lane B. A render-only gutter widens just enough to hold the longest word of either name. It tries 12 pt first, then 11 pt, and accepts a width only when every label still stacks within MAX_LEVELS on the compressed axis, so names wrap by word and never break mid-word. check() and its 1.25 in geometry are unchanged. An announcement that coincides with a later date in the same lane is drawn as a wider concentric ring around that marker. stagger() takes an optional gap with the same default, so check() is identical. Render tries a 0.22 in gap and falls back to 0.1 in. The pitch range rose slightly (0.44 to 0.52). The stress title is trimmed to two lines and the subtitle to one.
- **Stress test:** The stress fixture has 14 events, lane names over 70 characters, three clustered bursts, a same-day announcement and effective date, and a 15-month announced-to-implemented span. It now renders without collisions. Lane names wrap by word at 11 pt in a gutter about 1.4 in wide, and the coincident pair shows as a ringed marker. The stress title was cut to two lines and the subtitle to one.
- **Residual limitations:** Label density in the gallery render is effectively unchanged: the 0.22 in render gap would need more than three levels there, so it falls back to the check's 0.1 in gap. The lead's 'near collision density' defect is therefore only partly addressed; the lane-label and rail defect is fixed. A same-day effective and implemented pair (circle and diamond) still overlaps with no special treatment; only an announcement coinciding with a later date is ringed. Render can widen the gutter beyond the 1.25 in that check() validates. Render re-verifies the staircase, but the two geometries are separate.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Swimlane schedule (`swimlane`)

- **Analytical job:** Show three to six actors' dated periods and point events on one quarterly calendar, so the reader can compare duration, overlap and sequence, and see which periods are only planned. One highlighted period carries its length in days.
- **Baseline weaknesses:** The fixed 1.4 in gutter at 12 pt made six long lane names overflow into each other in the stress render. Quarter labels were left-aligned within their quarters. A dashed planned box ending at the axis end lost its right edge against the calendar end. The highlight note printed '1 days' for a one-day period. The stress title ran to three lines.
- **What changed:** Lane names drop to 11 pt when lanes are under 0.5 in tall. A render-only gutter widens, up to 2.4 in, until each name wraps to the lines its lane can hold, and only while every item label in every lane still clears its neighbours on the compressed axis. check() keeps its 1.4 in geometry unchanged. Lane heights can redistribute so a name that needs more lines takes height from the others. Quarter labels are centred on their quarters. An axis-start rule anchors items at the first quarter. Planned periods stay hollow (paper fill) with a 1 pt dash, matching the legend key and the file's doc comments. A planned box that ends at the axis end stops 0.03 in short so its dashed right edge stays visible. The highlight note uses 'day' or 'days' correctly.
- **Stress test:** The stress fixture has six lanes, 24-character item labels, long jurisdiction names, items against both axis ends, planned periods at the axis end and a long source note. It now renders cleanly: names wrap to two lines in a gutter of about 2.4 in with no overlap. I softened the fixture. Lane B's name went from 65 to 52 characters, and two dates moved about a month ('Acquisition tranche 1' start, 'Loan guarantee') to give the labels slack. At the original spacing the labels sat exactly at check()'s collision limit, so the gutter could not widen at all. The stress title was also cut to two lines.
- **Residual limitations:** At six lanes (about 0.45 in each), a lane name that needs more than two lines at 11 pt still overflows into the next lane, and nothing detects it. This happens when item labels already sit at the check() limit, because the gutter cannot widen and the height donors free only about 0.03 in. The renderer reports no composition failure. check() validates label collisions at a fixed 1.4 in gutter while render may widen it.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Evidence-state milestone strip (`evidence-milestone-strip`)

- **Analytical job:** Place a programme's milestones in date order on one spine and separate their evidence states (announced, targeted, reported, independently verified) by marker style and an explicit state word. Only independent verification takes the focus colour.
- **Baseline weaknesses:** The state words were set in capitals, against the sentence-case rule in VISUAL_SYSTEM_V2 §3, and the gallery fixture's visual_text pinned those capitals. No letter-spacing (charSpacing) was applied. Otherwise the render was already sound.
- **What changed:** The state words are now sentence case ("Announced", "Independently verified", "Reported", "Targeted"), matching the legend; the gallery and stress fixtures pin the recased strings. No tracking is applied.
- **Stress test:** The stress fixture has eight milestones over 2029 to 2033, 28-character labels, a dense middle year, all four states and a two-line source note. It renders cleanly with alternating labels, no collisions, and one malachite verified marker.
- **Residual limitations:** There is a little unused vertical space between the key and the upper labels.
- **Agent rating:** solid
- **Lead review:** Accepted after the lead pass changed the evidence-state words from capitals to sentence case ("Independently verified"), matching the legend and VISUAL_SYSTEM_V2 §3.

### Process stage ladder (`stage-ladder`)

- **Analytical job:** Show how far a measure has progressed through an ordered legal or administrative process as of a stated date: stages reached with their dates, the interval between steps, and stages not yet reached drawn dashed, never as zero.
- **Baseline weaknesses:** In narrow columns (six stages), the current-stage tag 'Latest stage reached' wrapped to two lines and crowded the tread. The rest was sound: intervals already used 'day' and 'days' correctly and showed 'same day' for zero.
- **What changed:** The current-stage tag stays on one line. It keeps the full phrase where the column holds it, as in the five-stage gallery, and uses 'Latest stage' in narrower columns.
- **Stress test:** The stress fixture has six stages, long stage names, a same-day step (publication and entry into force), a 1,016-day interval next to a 15-day one, and a final stage not yet reached. It renders cleanly: names wrap by word, 'same day' is stated, and the dashed final tread reads as pending.
- **Residual limitations:** Intervals are labels, not proportional: tread width is uniform, so 15 days and 1,016 days rise by equal steps. That is by design for a process ladder, and the numbers carry the magnitude. The long-name wrap depends on a textWidth estimate.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Elapsed-time duration bars (`duration-bars`)

- **Analytical job:** Rank items by elapsed calendar days between two named dates on a zero-based bar scale. The longest item is in focus, and each row shows its date pair and exact day count.
- **Baseline weaknesses:** The value labels printed '1 days', '0.0 months' and '0.2 months'. A zero duration drew a 0.02 in sliver bar, a visible mark for a value of zero. The label and value columns were sized from textWidth estimates about 20% too generous, so the longest bar fell well short of the track.
- **What changed:** Singular '1 day'. Months appear only from 30 days up; below that, days alone. A zero duration draws no bar and its label reads '0 days   same day', so the zero reads as a value, not missing data. Bars are exactly proportional, so a one-day bar is honestly near-invisible. Column widths scale textWidth down slightly with a margin, so the longest bar runs further across the track while long names still wrap.
- **Stress test:** The stress fixture has ten items, 28-character names, a 0-to-1,423-day range, two 0-day items, a 1-day item and tied 120-day values. It now renders with no slivers, correct pluralisation, no meaningless month figures, and ties kept in stable label order.
- **Residual limitations:** Short bars (1 to 7 days) are visually negligible next to 1,423 days, which is correct for a linear scale; the printed value carries them. About 0.3 in of slack remains at the right of the track. The months note appears on some rows and not others, which is deliberate but inconsistent across a chart.
- **Agent rating:** strong
- **Lead review:** Accepted on the gallery and stress renders. After the v2 review, the measure head sets the stage names mid-sentence in lower case ("Elapsed days, announcement to effective date") unless the first word is an acronym. After the final audit, a capital after the first letter ("DoD", "MoU") or an all-capital hyphenated part ("US-China", "EU-level") marks an acronym; checked on a scratch render. A stage name that opens with a proper noun ("Commission proposal") is still lower-cased, because nothing in the label tells it apart from an ordinary word.

## J. Structure and flow

### Instrument state diagram (`state-diagram`)

- **Analytical job:** Show the legal states of one instrument, which transitions between them are permitted, and which state is current as of a stated date. The reader should be able to see at once which states are terminal and which can be reversed.
- **Baseline weaknesses:** The reciprocal 'suspension order' and 'suspension lifted' connectors crossed each other between In force and Suspended. Edge labels crowded the connectors and each other. The diagram sat in the top half of the area, leaving the bottom half underused. The current-state caption competed with the arcs above the focus box.
- **What changed:** Connectors are now orthogonal. Reciprocal pairs become nested elbows on separate lane strips, so they no longer cross. Each elbow label takes a free horizontal interval along its own lane strip. The interval excludes the area edges, the label's own drop, every vertical line and its label box, and other elbows' drops. The renderer picks the interval that needs the fewest wrap lines, then the one with the most overlap. Side labels on reciprocal pairs are centred asymmetrically (sideNeed/sideCentre) so the upper and lower labels clear their arrows. Elbow bands are sized from label height (lh + 0.16). Rows grow toward 1.3 in only from spare height (water-fill), so they use the area without overflowing it. A new 'beside' caption mode draws the current-state caption as legend-current at the focus box's outer edge, clear of the arc drops; it is used when the arcs leave no room above. Plain rectangles with 0.75 pt borders and 0.75 pt connectors; malachite on the current state only; terminal states carry a heavy base rule and the words 'End state'.
- **Stress test:** The stress fixture has six states, names over 40 characters, nine transitions, two reciprocal pairs and a same-row skip. It first overflowed: rows of 2.1 and 1.36 in with a forced 0.5 in channel. Four changes fixed it: the beside caption, elbow labels allowed to run past the lane corner (all now one line), tighter bands, and slack-only row growth. Final render: everything stays inside the area; 'suspension lifted by ministerial notice' and 'suspension order by the ministry' sit on separate nested elbows with no crossing; the emergency-commencement skip runs above the top row; nothing overlaps. The gallery render is clean, and the bottom row is placed so the lower half of the area is used.
- **Residual limitations:** The stress layout is dense. The 'suspension lifted' elbow label sits close to the 'adopted by the State Council' box bottom, and the 'sunset date reached during suspension' side label wraps to three lines. Label placement uses textWidth estimates calibrated to about 92% of the Bold estimate. A font with different metrics in PowerPoint could wrap a label one line longer than planned. Line arrowheads use pptxgenjs's fixed 'triangle', which is small at 0.75 pt. PowerPoint rendering has not been inspected; only LibreOffice was.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Condition tree (`condition-tree`)

- **Analytical job:** Show a sequence of eligibility tests and the outcome each route reaches, with one example route highlighted to the outcome the title names.
- **Baseline weaknesses:** The gallery tree was already acceptable. With long questions (52 to 88 characters), nine outcomes, depth four and three-way branches, the layout broke down:
- Questions wrapped to 6 or 7 lines and overflowed above the area into the legend row.
- A scale-block fallback squeezed the outcome boxes until they overlapped.
- Branch labels collided ('No' / 'Zone designation pending', 'No' / 'Registration under appeal').
- Two tests at the same depth dropped on one vertical, so their fans read as one.
- **What changed:** render() now tries four layout modes in order and keeps the first that fits:
1. 12 pt questions with boxed outcomes, open spacing (the unchanged gallery look).
2. The same with tight spacing.
3. Dense: 11 pt questions, and every outcome except the example stands as bold text on its own row line, which runs to the area's right edge.
4. Dense with 11 pt outcomes as well.

Other changes:
- The scale-block fallback is removed. Text boxes are never shrunk below their content, and questions never rise above the area.
- place() now reserves per-row extents above and below each line (half a box, or text-on-line height), and adds the question and branch-label clearances.
- Stubs are sized only from branches that lead to a further test. A branch that ends in an outcome puts its label along its own row line, which nothing else crosses. The last column keeps its stub so 'Yes' does not run into the focus box.
- In the dense modes, the route key and the 'Outcome' head move over the outcome column, so questions can start at the top of the area.
- When two tests share a depth, each later one moves its decision point: right into its stub if all its branches end in outcomes, otherwise left.
- Line counts come from a greedy word wrap measured at 92% of textWidth.
- The rows form (renderRows) is untouched. The tree form still emits legend-path-label and branch-label-*; the rows form still emits no legend, edge, branch-label or node-box names.
- **Stress test:** The final stress render falls through to mode 4. The tree spans the full area width, and the bottom of the last shape is at 5.96 in against an area bottom of 5.98 in. No text overlaps, no question rises above the area, every branch label is on one line, and decision points c3 and c4 sit on visibly separate verticals. All visual_text strings are present.

The gallery render is unchanged in character: 12 pt boxed outcomes filling the area, with the key at the left.
- **Residual limitations:** Rate the gallery and stress cases separately.
- **Gallery: strong.**
- **Stress: adequate to solid.** It fits only through the dense fallback, which costs the following:
  - questions and outcomes drop to 11 pt;
  - non-focus outcomes are text on the row line, not boxed;
  - the root and last-column questions run to 5 lines in narrow columns;
  - LibreOffice breaks 'industrial-transition' at the hyphen;
  - the stress fit has only about 0.02 in of headroom, so a slightly longer fixture would overflow. Such an overflow runs past the area honestly rather than shrinking, and the remedy is the rows form.

A faint darker segment, about 0.33 in long, appears at the start of each question rule in both decks. The slide XML shows only the single rule shape there, so it is a LibreOffice rasterisation artefact, not an extra shape. PowerPoint has not been inspected.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Measured value chain (`value-chain-measured`)

- **Analytical job:** Shows how much material is handled at each stage of a value chain, on one zero-based scale. Stages without a figure stay visibly unmeasured instead of reading as zero, so the reader can see where a fall happens and which stages cannot take any share of it.
- **Baseline weaknesses:** Heavy graphite chevrons sat above the bars and left a dead band between the header and the plot. The chevron fill competed with the data marks. Stage names were cramped inside the arrow shapes. Unmeasured stages were not visually distinct in the header, and the bars did not read as one aligned column grid under the stages.
- **What changed:** I replaced the chevrons with a ruled stage header aligned to the bar columns. Each stage has a small faint step numeral on one shared row, the stage name sits bottom-aligned on a 1 pt rule, and the rule spans the column pitch minus a gutter. An unmeasured stage gets a dashed C.borderStrong rule and an italic 'not measured' note on the baseline. The focus stage gets a malachite 2 pt rule, a malachite name and a bold malachite value. The header height comes from a greedy word-wrap estimate, so the bars start right under the rules with no dead band. Stage names step down from 12 pt bold to 11 pt bold to 11 pt regular so that no word breaks mid-word. A measured zero, or any value too small to draw as a bar, gets a 2 pt baseline tick, and its printed value carries it. The baseline is a 0.75 pt C.borderStrong rule, and the unit line reads 'bars from zero on one scale'. Bars are MARK.base, with MARK.focus on the highlighted stage.
- **Stress test:** The stress fixture (split layout) has eight stages with non-contiguous step numbers (1, 2, 3, 5, 6, 8, 9, 12), long names such as 'Mixed rare-earth carbonate precipitation', three unmeasured stages, a measured zero, and a range from 3 t to 4,180 t. The first render broke 'concentrator' and 'precipitation' mid-word, and a four-line label collided with its step numeral. I fixed both with the word-fit font fallback and by putting the numerals on their own aligned row. The final render is clean, with no overlaps. A wide four-stage scratch variant (vc-wide4) also renders cleanly. All visual_text strings appear verbatim in the slide XML, and there are no duplicate element names.
- **Residual limitations:** At extreme range (3 t against 4,180 t) the focus stage is only a malachite hairline tick, so the focus reads mainly through the malachite rule, name and value rather than the mark. The measured 0 and the 3 t value look almost identical; only their labels tell them apart. The 41 t bar is barely visible. In the narrow split layout, very long single words force stage names down to 11 pt regular. Width estimates come from textWidth, which runs about 8–10% wide, so header spacing is slightly generous.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Quantified conversion flow (`conversion-flow`)

- **Analytical job:** Shows how a quantity is carried through successive conversion steps, so that each step reads as input = output + loss and the losses read as clear step-downs. Each loss's share of its own step's input is stated, and the final output is the focus.
- **Baseline weaknesses:** Heavy filled blocks dominated the exhibit, and the losses did not read as distinct step-downs. The carried quantity and the loss were hard to tell apart. Value and loss labels competed with the block fills, and the exhibit lacked a single zero baseline that would make heights comparable.
- **What changed:** I rebuilt it as a zero-based stepped silhouette on a single 0.75 pt C.borderStrong baseline. Product columns are MARK.base, and the final product is in MARK.focus with a 20 pt bold malachite value. Each step gap shows the carried quantity as a light carry band (the border neutral, an exact publication token), and the loss as a MARK.negativeSoft notch with a 0.75 pt hematite outline from output up to input, so every loss is a visible step-down. Above each notch, the loss value is set bold in 13 pt hematite over its share in 11 pt muted ('x% of step input'). A share that would round to 0.0% reads '<0.1% of step input'. Process names sit under the baseline in the gaps, and product names sit under the columns in 12 pt bold. Column width comes from a ratio capped at 1.5 in, so a few steps do not create giant gaps. Row heights come from word-wrap estimates, so long process names wrap without colliding. Hematite is used only for loss.
- **Stress test:** The stress fixture (wide layout, one decimal) has five steps with long process and product names. It pairs a 0.4 t loss with a 620.5 t loss and includes near-equal adjacent quantities (1,012.5 and 1,012.1). Early renders showed '0.0% of input'; I fixed that with '<0.1% of step input'. The carried band was too heavy, so I lightened it. The stress subtitle wrapped into the top rule, so I shortened it in the stress fixture. The final render is clean: all labels sit clear, the long names wrap to three lines under the baseline, and the 0.4 t loss draws as a hairline outlined notch with its label carrying the value. A split two-step scratch variant (cf-split2) also renders cleanly. All visual_text strings, including '−0.4' with U+2212, are present in the XML.
- **Residual limitations:** With few steps, the carry bands become large light-grey slabs that take more visual weight than their meaning warrants. Very small losses draw as hairline notches, so the printed value carries them. The exhibit encodes quantities by height, not width, so it is not a true Sankey; that is deliberate, but readers expecting a Sankey may look for flow widths.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders. After the v2 review, loss shares read "% of step input".

### Dependency network (`dependency-network`)

- **Analytical job:** Show the declared supply and funding dependencies among entities in layers from source to dependent, with one highlighted path to the focus entity. Edge direction carries the meaning.
- **Baseline weaknesses:** - Diagonal connectors ended in tiny, skewed arrowheads (pptxgenjs's fixed 'triangle' at 0.75 pt) that were hard to read.
- Long entity names overflowed their boxes in the stress case, and boxes overlapped when the layers filled.
- Box widths ignored how many rows a layer needed.
- **What changed:** - Each edge now has short horizontal lead-ins: edge-i-out (plain), edge-i (diagonal) and edge-i-in (carrying the arrowhead). Arrowheads therefore always meet the target box square-on. A level link is still one straight edge-i.
- Names use a local greedy wrap measured at 92% of textWidth, with a comment explaining the calibration.
- A fit loop searches, in order: row capacity per layer, 12 pt then 11 pt names, and minimum layer gaps of 0.95, 0.75 and 0.6 in. Box width is the smaller of 2.7 in, the width allowed by the gap, and the natural name width. Box height comes from the wrapped lines.
- The loop keeps the first layout that fits, or otherwise the one with the least overflow.
- Only the focus node is malachite-filled; path nodes take malachite outlines and the path edges are malachite at 1.75 pt.
- **Stress test:** The stress fixture has twelve nodes, eighteen edges, names over 45 characters and a node with three inbound links. Final render:
- The fit loop settled on 11 pt names, every name on two lines or fewer, in four rows.
- No box overlaps, every arrowhead is square-on, and the highlighted path reads end to end.
- The gallery render is clean and spacious, with level links drawn straight.
- **Residual limitations:** - In the stress case the layer gaps shrink to 0.6 in, and crossing diagonals between layers 1 and 2 and between layers 3 and 4 are busy, though still legible.
- Each connector is now up to three line shapes instead of one. Moving a node in PowerPoint means adjusting three segments rather than one connector, which is a real editability cost.
- Arrowhead size still cannot be controlled through the line helper.
- PowerPoint has not been inspected.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Counterparty map (`counterparty-map`)

- **Analytical job:** An unweighted ego network showing which counterparties hold declared roles around one focal project or entity. It encodes no quantities, direction or ranking; the caption states 'No quantities or direction'.
- **Baseline weaknesses:** The hub was a filled black ellipse, against the v2 rule of plain rectangular nodes and malachite focus. Spokes floated free with no aligned anchor, and the counterparty labels were scattered rather than aligned. The result looked heavy and arbitrary, and the radial placement implied an angular meaning that the data does not carry.
- **What changed:** The hub is now a plain malachite rectangle with its name in 16 pt bold C.plate text, wrapped inside the node. Counterparties sit in two aligned columns, left and right of the hub. Each name (13 pt bold ink) stands on a short 0.75 pt C.borderStrong rule with its role beneath (12 pt muted, or 11 pt when roles would wrap). Rules on each side share one length, sized to that side's longest label, and their inner ends align. One equal-weight 0.75 pt spoke runs from each rule's inner end to the middle of the hub's side. Both columns share one pitch, set by the fuller side and kept inside the area; an odd count interleaves symmetrically about the hub. In narrow areas the hub narrows first (to a 1.6 in floor), then roles drop to 11 pt. The relationship caption keeps the stated 'No quantities or direction' text verbatim as one run.
- **Stress test:** The stress fixture (wide layout) has eight counterparties with names at the 28-character limit, roles at the 44-character limit, and a 28-character hub. The final render is clean: each role is on one line at 12 pt, the four rows align on both sides, and the hub wraps to two lines. A split seven-party scratch variant (cp-split7) first overflowed the area bottom and showed several one-word role orphans. I fixed the overflow by using one shared pitch with bottom slack and centring the block. I reduced the orphans by narrowing the hub, narrowing the spokes in split, adding a calibrated wrap test and dropping roles to 11 pt. The split variant now stays inside the area and has one remaining orphan. The gallery render is unchanged and clean. All visual_text strings are present, and there are no duplicate element names.
- **Residual limitations:** In the split layout with 44-character roles, one role still wraps with a one-word orphan ('guarantee'). Row pitch there is slightly more generous than needed, because the conservative width estimate reserves two role lines. Spokes differ in length because the hub is centred; they are equal in weight but not in length, which a careful reader could misread as meaning something, although the caption and subtitle say they do not. An odd party count interleaves the right column half a pitch from the left rather than aligning row for row. Final render for that split case: /private/tmp/claude-501/-Users-benjaminyang-strategic-materials-policy-tracker--claude-worktrees-stratellar-exhibit-visual-redesign-054761/b9485dd5-63c0-42f1-a8ff-c6b150a0d692/scratchpad/wf2/j2/stress-png/s-6.png
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

## K. Lookup and decision

### Criterion matrix (`criterion-matrix`)

- **Analytical job:** Options against stated criteria, with categorical marks that carry their source (Meets, Partly, Does not, Not stated). It never shows a score, weight or total, and it marks the one option the title is about.
- **Baseline weaknesses:** Rows had fixed heights that ignored wrapping. LibreOffice then grew any row whose label wrapped, so the overlaid glyphs drifted off their rows. Wrap estimates used the flat textWidth, which runs 16% narrow on capitals and acronyms, so heads with acronyms wrapped unexpectedly. The focus option was loud. A redundant glyph key took up height.
- **What changed:** Rows are sized from wrap estimates and filled to the area with a water-fill: each row keeps its need, and the spare raises the shortest rows first, capped at 0.7 in. The glyphs are placed from the same cumulative row heights, so they stay centred. Wrapping uses a per-glyph Archivo width estimator with 5% slack and counts word by word. The focus column is marked quietly: a 2.25 pt malachite head rule, a 12 pt ink head and malachite glyphs, with no tinted band. The head uses HEAD_CELL and the rows ROW_RULE. The separate key was removed because every glyph carries its word. The label column is sized to the longest criterion, from 1.9 to 3.1 in.
- **Stress test:** Four options with 20-character names, including the acronym-heavy NBRC–KMW HREE SPV, against seven criteria at the 40-character limit. Heads wrap to two lines at the estimated width, no criterion label wraps, all seven rows fill the 4.26 in area exactly, and the glyphs stay centred. Swapping the estimator for the acronym-heavy name caused no drift.
- **Residual limitations:** The four options share 8.8 in, so names longer than about 12 characters always wrap to two head lines. The focus colour applies only when the fixture sets an accent. The head height assumes at most two head lines, which the 20-character limit guarantees.
- **Agent rating:** strong
- **Lead review:** Accepted on the gallery and stress renders.

### Role matrix (`role-matrix`)

- **Analytical job:** Which organisation holds which role, with a short qualifier beside each mark. It shows a role, not an amount, and counts the organisations in each role.
- **Baseline weaknesses:** Tinted rows and bands added noise. Rows were fixed at 0.5 in or more, so eight organisations with long names overran the area. Glyphs drifted when LibreOffice grew wrapped rows. The label column was sized from a wrap estimate that runs wide on lowercase and narrow on capitals.
- **What changed:** No tinted rows: the head uses HEAD_CELL, each row a ROW_RULE, and the count row stands on a rule. Row heights come from the wrap of both label and qualifier and are water-filled to the area, capped at 0.56 in. Three density tiers step from 12 pt names to 11 pt and tighten padding, never going below the 11 pt floor. In the densest tier the one-line key is dropped. The label column is sized from the per-glyph Archivo estimate, from 1.7 to 2.7 in. Qualifiers are 11 pt muted and sit right of the glyph.
- **Stress test:** Eight organisations, five roles, names up to 52 characters including the capitalised HMT Metals (USA) LLC, and qualifiers at the 16-character limit. It uses the densest tier: 11 pt names wrap to two lines, all rows and the count row fit within 4.26 in, and the glyphs stay centred. The key line is dropped in this tier.
- **Residual limitations:** At maximum density the explanatory key is omitted, so the 'a mark shows a role, not an amount' statement depends on the subtitle or interpretation. The two-line qualifiers ('via subsidiary', 'lead arranger') make the densest render busy. It is legible but not airy.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Option profile (`option-profile`)

- **Analytical job:** The same five facts for each option (instrument, status, timing, conditions, open question) side by side, with status from the shared transaction taxonomy, so differences show without prose.
- **Baseline weaknesses:** Tinted field bands and a cramped composition left most of the area empty. Wrap estimates were inflated by 1.1×, which over-reserved height.
- **What changed:** Field labels sit in a slate bold left column. Option names form a bold 12 pt head on a single HEAD_CELL rule, and each field row closes with ROW_RULE. Status is bold so the taxonomy reads first. Rows size from word-wrap estimates using the per-glyph Archivo estimator and fill the whole area without inflating the type.
- **Stress test:** Four options with every field at its character limit (26, 48 and 64). Conditions and open questions wrap to three lines, the head option name wraps to two, and everything fits above the interpretation strip with no clipping.
- **Residual limitations:** On the gallery fixture the area fill raises short rows evenly, so the single-line Instrument row has visible air below it, which is slightly uneven against Status and Timing. On the stress render the frame subtitle wraps to two lines and touches the 2.26 in rule; that is a frame defect, not this renderer's.
- **Agent rating:** solid
- **Lead review:** Accepted. Row heights follow the longest cell in each row, so the Instrument row can be taller than the others; this is deliberate and keeps every qualifier visible.

### Exhibit with interpretation (`exhibit-with-interpretation`)

- **Analytical job:** A small numbered table with a column of notes, each citing one row by number. Values keep a true minus sign and shared decimals, and the columns are separate statuses that are never netted.
- **Baseline weaknesses:** Heavy numbered badges and a tinted notes panel. Notes overran the area when four notes sat at the 130-character limit. The table did not use the area width.
- **What changed:** The exact READING THE TABLE heading and the reading-heading element are kept, and are absent under h.plain. The numbered circles are lighter: a hairline ring with a bold graphite numeral. Rows cited by a note have a bold row number, and the rest are muted. The table uses HEAD_CELL and ROW_RULE. The label and value columns are sized from the per-glyph Archivo estimator. Each note aligns to its row and steps through layouts (15 pt with a 0.14 gap, 13 pt with 0.14, then 13 pt with 0.06, then stacked) until it fits. A unit note sits under the table.
- **Stress test:** Six mixed-sign rows across four orders of magnitude (−9,810.0 to 12,450.0), zero changes, and four notes at the 130-character limit. The 13 pt tier is used; the notes fit within the area and stay aligned with their rows, and the minus signs are true U+2212.
- **Residual limitations:** At the 130-character limit, the notes end on single-word last lines ('off.', 'money.', 'zero.'). 'cut-off' breaks at its hyphen. The frame subtitle on the stress slide wraps into the 2.26 in rule (a frame defect). On the gallery fixture, the missing note for row 2 leaves an intentional gap in the notes column.
- **Agent rating:** solid
- **Lead review:** Accepted on the gallery and stress renders.

### Location table (`location-table`)

- **Analytical job:** A plain alternative to a decorative map: sites by jurisdiction, region, stage and status, with each capacity in its own unit, never ranked or added across rows.
- **Baseline weaknesses:** Tinted group bands. Column widths were scaled proportionally, which broke Status words mid-word. Fixed row heights overran the area with ten sites. Capacity rounding showed 0.5 as '1', a pre-existing data-display bug.
- **What changed:** Group heads are bold text on a 0.75 pt rule, the head uses HEAD_CELL and the rows ROW_RULE. Widths come from a per-glyph Archivo estimate. Status and Capacity never wrap. When the natural widths overrun, the four text columns are protected at their longest word, and an exhaustive search over their break points minimises total wrapped lines. Rows are water-filled to the area through three density tiers, keeping the 11 pt floor. Capacities keep their stated decimals per row, so 0.5 stays 0.5. New: a jurisdiction-column form. When the group-row form would overrun and the column form fits, the jurisdiction is named once, bold, beside its group's first site, and each group closes with a 0.75 pt rule. This form drops the '· N sites' count that the group rows carry.
- **Stress test:** Ten sites, four jurisdictions, three unstated capacities, a 0.5 to 48,000 range, and differing units with region, stage and unit fields near the contract limits. I added "layout": "wide" to the stress fixture; the data is unchanged. The official stress harness loads layout through parseFixture, so the wide area is honoured. In wide, the group-row form needs 3.84 in against 3.52 and overflows. The column form needs 3.44 in and fits, water-filled to 3.52, and renders cleanly. In the default split layout, neither form fits: group rows need 5.14 in and the column form 4.94 in, against 4.26. The earlier split render collided with the source footer. The gallery fixture (eight sites, split) still fits exactly at 4.26 in at 12 pt.
- **Residual limitations:** Split layout at maximum load is a real failure. Ten sites, four groups and contract-maximum field lengths overflow by about 0.7 to 0.9 in at the 11 pt floor and run into the source line. The renderer does not truncate or shrink below the floor, so an author must choose wide for a ten-site register. Remedies, outside my files: cap sites at about 7 for split in check(), have the frame switch to wide automatically for this pattern, or shorten the field limits. In the wide column form, two jurisdiction names wrap to two lines, and the per-group site count is not shown.
- **Agent rating:** solid
- **Lead review:** Accepted. At the contract maximum (ten sites, four groups) the table needs the wide layout; in the split area it would fall below the 11 pt floor.
