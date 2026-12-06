# Intelligence Explorer: data contract and design handoff

> **Superseded for the public product, 6 December 2026.** The Intelligence Explorer built in Phase IV (`/intelligence/explorer`) is a browser client of the public contract: `/api/v1/relationships`, `/api/v1/record-index`, `/api/v1/control-status` and the list endpoints. It does not read the organization slice described below. The interpretation rules in this document still hold and the built product applies them. See [the founder review package](../../product/intelligence-explorer/README.md).

This is a contract for a future internal Intelligence Explorer. **No interface is built in Phase I** and no website file changes. It tells a designer (the Fable handoff) what data exists, what each element means and what the interface must never imply.

## Input

One organization slice (`stratellar-intelligence-graph-slice/0.1`), produced by `buildOrganizationSlice` or `npm run graph:intel -- --slice <org-id>`. The Explorer reads the slice and no other source. It does not call the graph builder, the seed files or the public API at runtime.

| Field | Use in the interface |
| --- | --- |
| `root`, `family` | The organization in focus, and organizations with a recorded `part_of` path to it. |
| `nodes[]` (`key`, `type`, `id`, `label`, `digest`, `firstEvidenced`) | Entities. `key` is the only identity, and labels are display text. Statuses come from `answers`, not from nodes. |
| `edges[]` (`id`, `type`, `from`, `to`, `evidenceClass`, `granularity`, `attestation`, `moneyAllocation`, `citations[]`, `fingerprint`) | Relationships. Every edge opens to its citations. |
| `records[key]` | The record exactly as the public list endpoint serves it, for detail panels. |
| `parentContext[]` | Parent financing rows shown for context, with `otherRowsLinkedNotShown`. |
| `materialContext` | Material-level control coverage, shown separately from linked clauses. |
| `answers.*` | The four workflow views (exposure, investment stage, opportunity, integration). In `opportunity`, `reachedThrough` says whether the organization sponsors a project or only financing rows reach it. |
| `gaps`, `limitations` | Shown, not hidden. |
| `clocks` | The two dates every status is read on. |
| `sliceDigest`, `answersDigest`, `answers.integration.graphDigest`, `answers.integration.corpus` | The provenance footer. `answersDigest` changes when any reading in `answers` changes, including the clocks. |

## Display rules (binding)

1. **Material context is visually and structurally separate.** A clause in `materialContext` must never sit in the same list, colour, graph neighbourhood or count as a clause in `answers.supplyChainExposure.controlsReachedThroughRecordedLinks`. Its label says "covers a material this organization's rows name", never "exposure".
2. **No totals.** Never add amounts, even within one currency. Show `amountAsStated` with its qualifier (`up_to`, `at_least`, `exact`). Mark options ("option, not backing"), ended rows ("ended: backs nothing") and rows the slice lists without summing.
3. **Unsplit shared amounts stay unsplit.** Read `unsplitAcrossProjects` on the investment-stage row, not the edges in the slice (a slice may hold only some of the projects). A row with `unsplitAcrossProjects > 0` is shown once, linked to each project, with "no project's share is stated". Never divide it.
4. **Status shows its clock and its basis.** Label every status "on {date}". When `statusBasis.basis` is not `stated`, say the entry is undated and is counted from its evidence boundary, not from a stated effective date. The bases are `stated` (the entry's own date), `source_published` (its source's publication date), `review_checked` or `source_accessed`. The last two are dates of Stratellar's own review or access, not dates from the source. Show partial payment (`paymentRecorded` without `fullDisbursementRecorded`) as some payment, never as full payment.
5. **Attestation is shown literally.** A milestone reads "reviewed publisher statement". There is no "verified" badge anywhere.
6. **Evidence class and granularity are visible on demand.** A `field_group` citation says the source supports the field as a whole, which may be a list, not this specific link.
7. **Absence is not negative evidence.** "No milestones recorded" is not "no progress", and "no parent recorded" is not "independent".
8. **No causal language.** Never write "led to", "in response to" or "drove" between two records. Shared dates and materials prove nothing.
9. **Provenance footer.** Always show the corpus version, release date, legal cutoff, corpus digest and slice digest.

## States

- **Loading:** a slice file is being read. No partial graph is drawn.
- **Empty:** the organization has no rows, projects or links. Show the record and `gaps`.
- **Error:** the file is not a slice, its schema version is unknown, or an edge endpoint is missing from `nodes`. Refuse to render and name the problem; do not repair.
- **Stale:** the slice's `corpus.corpusDigest` differs from the current record index. Show both digests.

## Handoff notes for design

- The audience is analysts and integration engineers, not the public. Density is acceptable. Precision of labels is not negotiable.
- Follow the institutional typography and the malachite accent from the brand system if the Explorer is ever styled. Material context should use a neutral or muted treatment, never the accent.
- Start with the four workflow views as tables, not a force-directed graph. A node–link drawing invites readers to infer relationships from proximity, which rule 1 forbids. A graph drawing, if added, must keep material nodes out of the organization's neighbourhood.
- The MP Materials slice (`example-output.md`) is the reference fixture. It exercises every caveat: an option with no recorded outcome, a lapsed row, an unsplit amount across four projects, undated disbursements, rows with no stated amount, a verified event with no verification date and a secondary framing source.
