---
name: smpt-engagement-framing
description: Frame an SMPT Applied Strategy or Financial Intelligence engagement before any analysis — name the decision-maker and decision, freeze the evidence cutoff, build a MECE issue tree with falsifiable hypotheses, and route work to the other smpt-* skills. Use when starting a new strategy deck, decision memo, model or case study, when a brief names a topic rather than a decision, or when an existing engagement has lost its question.
---

# SMPT engagement framing

The entry point and router for SMPT strategy work. It turns a topic ("JPMorgan and MP Materials") into a decision ("Should a strategic offtaker take a minority stake before the 10X facility reaches commissioning?") and a work plan that the other `smpt-*` skills execute.

Read the [Applied Strategy Standard §1–2](../../../docs/research/SMPT_APPLIED_STRATEGY_STANDARD.md#1-the-four-layer-analytical-framework) and use the [brief and workplan](../../../docs/institution/templates.md#research-brief-and-workplan).

## When to use

- A new Applied Strategy or Financial Intelligence product (deck, memo, model, case note).
- A brief that names a company, transaction or material but no decision.
- Mid-engagement, when slides answer different questions or a model has no stated output.

Do **not** use for tracker data work (records, candidates, classifications). That is `ben-smpt-review` and the candidate workflow in `data/candidates/README.md`.

## Method

1. Establish the mandate and check `PROJECT_STATE.md` and the product folder for inherited cutoffs, holds and frozen inputs.
2. Frame the issue tree using the standard. Start the [shared issue record](../../../docs/institution/templates.md#shared-issue-record) with the planned tests, dependencies and decision conditions.
3. Route each issue to its owning skill and deliverable. Pass the workplan and the same issue IDs to the analysis and decision skills.

## Routing

| Need | Skill |
| --- | --- |
| Source register, four-layer map, fact/assumption split, status ladder | `smpt-evidence-baseline` |
| Market size, industry economics, competitive response | `smpt-market-competitive` |
| Capital structure, liquidity, covenants, financing stages, bridges | `smpt-financing-structure` |
| Returns, thresholds, sensitivities, scenarios | `smpt-investment-appraisal` |
| Options, criteria, recommendation, triggers, KPIs | `smpt-options-decision` |
| Memo or deck storyline and exhibits | `smpt-executive-narrative` |
| Pre-publication gates | `smpt-review-gate` |

Run `smpt-evidence-baseline` before any skill that calculates.

## Deliverables

A completed brief, decision-led issue tree and shared issue record with the ordered tests and routing.

## Verification

Check the plan against [the framing method](../../../docs/research/SMPT_APPLIED_STRATEGY_STANDARD.md#frame-the-decision-and-build-the-issue-tree). Resolve duplicate questions and flag any issue the plan cannot test.

## Completion

A second analyst can pick up the workplan and carry its issues into evidence collection and decision analysis.

## Boundaries

- Framing produces questions and test plans, never findings.
- Do not reopen a published or held product's conclusions; open a new version with its own mandate.
- Product files belong in the product folder named by the brief (e.g. `docs/research/<product>/` or `research/<id>/`), never in `data/seed/`.
