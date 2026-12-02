# Stratellar presentation field guide

Choose the form by the decision or reading task. Use the [presentation standard](SMPT_PRESENTATION_STANDARD_V2.md) for formal deck specifications, the [chart rules](EXHIBIT_AND_CHART_RULES.md) for evidence and geometry, and the [publication design system](../PUBLICATION_DESIGN_SYSTEM.md) for type and palette. The [executive deck worksheet](templates/executive-deck-worksheet.md) is the working template. The [external benchmark register](../../institution/benchmarks/reference-register.md#page-level-visual-reviews) points to the pages behind these choices.

## Four uses, one Stratellar identity

| Form | Reader and purpose | Structure and density |
| --- | --- | --- |
| Editorial and social | Phone reader trying to understand a specific industrial or policy development. | Open with the subject, show one relationship per panel, state what could change the outcome, and link the study. 4:5, typically 5–7 panels with Boska and Switzer. Carry qualifications and image credit on the relevant panel. |
| Institutional research | Analyst or executive testing a financial, industrial, or policy finding. | Open with the answer and cutoff, then show mechanisms, evidence, scenarios, decision implications, and a compact appendix. Formal 16:9 in Spectral and Archivo, with the governing length budget. |
| Advisory | Named decision-maker and authorized participants deciding how to act. | State the decision and date. Compare the baseline and feasible alternatives after screening the conditions that could rule them out. Identify the evidence, triggers, and owners for the next decision. Use a formal deck or decision memo with an authorized annex. |
| Capabilities | Prospective client asking whether a specific task fits. | Show the buyer's problem, the proposed work, one relevant proof per capability, and a next step. Use institutional Boska and Switzer. Identify published research and illustrative cases accurately. |

Start with a supported conclusion, then give the reader the comparison that makes it credible. In the headline or scope line, attach any qualification necessary to interpret that conclusion. An annotation should answer the reader’s next question about a mark, decision threshold, or period. The source footer names the evidence. Put exact locators, calculations, and secondary detail in notes or an annex. An executive should be able to read the titles in order and explain the decision and what could change it.

## Choose an exhibit by the relationship

| Question | Candidate form | Evidence and common failure |
| --- | --- | --- |
| How did cash or value get from A to B? | `waterfall` | Start, end, and non-overlapping signed movements on one basis. An unallocated residual needs a label. |
| Who provides capital and on what terms? | `sources-and-uses`, `status-separated-capital`, `counterparty-map` | Amount role, status, entity, currency, and timing. A ceiling, draw, and cash balance are separate quantities. |
| Where do two assumptions cross a hurdle? | `sensitivity-grid` | Clearly named input range, output, unchanged assumptions, and threshold. Label values and true missingness. |
| Which input matters over the tested range? | `tornado` | Common base and stated low/high input shocks. Ranking depends on shock size and does not estimate probability. |
| How do defined cases change a result? | `ranked-bar`, side-by-side panels, or a table | Same outcome and counterfactual. State every material case change and flag meaningful differences in basis. |
| Where is the bottleneck in the supply chain? | `value-chain-measured` or `conversion-flow` | Material form, throughput, yield, and date. Variable arrow width requires reconciled comparable flows. |
| How do competitors differ on testable criteria? | `criterion-matrix` or `threshold-scatter` | Defensible dimensions, thresholds, and peer set. Preserve uncertainty and the meaning of an unknown. |
| What has happened, and what is still expected? | `evidence-milestone-strip`, `stage-ladder`, or timeline | Evidence date and milestone date have distinct meanings. Use a scaled timeline only when inputs support the date precision. |
| How could policy affect a commercial outcome? | `dependency-network` or a custom diagram | Label the operative action and each link's evidence. A shared date or material does not establish causality. |
| Does location change exposure? | `location-table` or provenance-checked map | Location, legal scope, stage, denominator, and rights. Keep geographic proximity distinct from sourcing eligibility. |
| What output is produced above or below a given cost? | Custom cumulative production cost curve | Comparable costs and volumes, dates, FX, inflation, and by-products. Equal-width ranked cost bars answer a different question. |
| How do capacity and output compare? | `grouped-bar` or `parallel-basis-panels` | Harmonize material stage, owner, date, and status. Separate nameplate, finished tonnes, production, and available allocation. |
| Which condition affects a contractual obligation? | `dependency-network` or `state-diagram` | Use operative terms, activation and expiration, if known. Attribute disclosures and identify exceptions. |
| What can the decision-maker do? | `condition-tree` or alternatives table | Distinguish feasibility, trade-offs, and a decision trigger. Give open evidence and the status quo a place. |
| What should the executive know first? | `exhibit-with-interpretation` or custom synthesis | Connect a supported answer with two or three decisive facts and the most important unknown. Keep dates and bases attached to values. |

Use an exact-value table when precision, status distinctions, or unlike measures make a chart misleading. If the registry cannot express the question well, document the visual grammar, evidence, alternate table, native editability, and review caveats in the worksheet. An asset or calculation that appears repeatedly may warrant a future reusable pattern after it proves useful in actual work.

## Worked research example

The [Escondida deck specification](../../research/fi002-bhp-copper/fi002-executive-v2.spec.json) and [source and review record](../../research/fi002-bhp-copper/FI002_EXECUTIVE_DECK_REVIEW.md) implement these choices using issued FI002 data. The work pairs distinct financing and modeled measures without sharing an axis, labels issuer targets, and links directly to the sources on analytical slides. The [registered fixture gallery](exhibit-system/README.md) demonstrates individual charts with synthetic data.
