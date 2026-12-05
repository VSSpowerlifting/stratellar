# Intelligence graph (Phase I, internal)

The intelligence graph is a typed view of the published corpus. Records become nodes, and fields that point at another record become edges. Every edge cites the source that supports it. The graph is built in memory from the same loaders the public API uses. It is **internal**: no route serves it, it adds no field to any public response, and it does not read `data/candidates` or `data/markets`.

| File | Role |
| --- | --- |
| `lib/intelligence-graph.ts` | Types, the relationship registry, the builder, the as-of view and `diffGraphs`. A pure function of its inputs. |
| `lib/intelligence-graph-data.ts` | Loads the published corpus and ties the graph to the record index's `corpusDigest`. |
| `lib/intelligence-graph-slice.ts` | `buildOrganizationSlice`, a closed, cited projection around one organization. |
| `scripts/intelligence-graph.ts` | `npm run graph:intel` for the summary, `-- --slice <org>` or `-- --as-of YYYY-MM-DD`. |
| [`consumer.mjs`](consumer.mjs) | A dependency-free downstream consumer of a slice. |
| `tests/intelligence-graph.test.ts` | Integrity, F5 parity, the ten negative cases, lifecycle and the consumer. |
| [`example-output.md`](example-output.md) | A captured run. |
| [`research.md`](research.md) | Precedents (PROV, GLEIF, Wikidata, BODS and others) and what Stratellar adopts, adapts or rejects. |
| [`inventory.md`](inventory.md) | Every relationship family, its class and evidence granularity, and the facility, capacity, stage and ownership decisions. |
| [`lifecycle.md`](lifecycle.md) | Identity, aliases, supersession, withdrawal and correction, releases and the six dates. |
| [`worked-example.md`](worked-example.md) | An illustrative MP Materials question answered from the slice, with its gaps. |
| [`roadmap.md`](roadmap.md) | The API position, static-site capabilities, defensibility and the licence boundary, phases and a classified backlog. |
| [`explorer-contract.md`](explorer-contract.md) | The data contract and handoff for a future Intelligence Explorer. No UI is built. |

```bash
npm run graph:intel
npm run graph:intel -- --slice org-mp-materials --out slice.json
node docs/engineering/graph/consumer.mjs slice.json [previous-slice.json]
```

## Model

**Nodes.** There are twelve types, one for each published collection: event, framing claim, material, jurisdiction, source, financial commitment, control measure, organization, project, programme, project designation and project milestone. A node key is `type:id`. A node's `digest` equals the `sha256` that `/api/v1/record-index` publishes for the same record, so a consumer can check a node against the public API without trusting the graph.

**Edges.** An edge id is `relationshipType|fromKey|toKey`. Each edge carries:

- `citations`: the source ids, locators and dates behind it. An edge with no citation is a build error.
- `evidenceClass`: `structural_reference` (a parent–child link the record's own shape implies) or `evidenced_relationship` (a link a field states and an `evidence` entry cites). The registry also names `derived_association` and `analytical_hypothesis`. Phase I emits neither, and a test fails if any appears.
- `granularity`: `link` means a citation supports this one link. `field_group` means the citation supports the field as a whole. For example, when one source supports a list of five recipients, the source backs the list but not necessarily each name. `record` means the record's own sources.
- `attestation`: `recorded_field`, `publisher_statement_reviewed` (milestones: a reviewer read the publisher's statement) or `quoted_official_framing` (framing claims). There is deliberately no "independently verified" value, because the corpus does not hold independent verification.
- `moneyAllocation`: `attributable_reference_only` for `projectId` (the row names the project, but the edge carries no amount), `nonallocative` for `associatedProjectIds`, otherwise `not_applicable`.
- `validity: "not_stated"` and `causalEffect: "not_asserted"` on every edge.

**The registry.** The 29 types below are a closed set (`RELATIONSHIP_TYPES`). Each definition also states `meaning` and `doesNotMean` in code, and a test checks that both are filled. A relationship type is never renamed. Counts are for the corpus at `7d37caae…`.

| Type | From → to | Class | Granularity | Attestation | Edges |
| --- | --- | --- | --- | --- | ---: |
| `allocative_finance_project` | financial_commitment → project | evidenced | field_group | recorded_field | 74 |
| `control_covers_material` | control_measure → material | evidenced | field_group | recorded_field | 71 |
| `control_legal_basis` | control_measure → event | evidenced | field_group | recorded_field | 67 |
| `control_modifies_control` | control_measure → control_measure | evidenced | field_group | recorded_field | 52 |
| `designation_held_by` | project_designation → organization | evidenced | field_group | recorded_field | 60 |
| `designation_under_programme` | project_designation → programme | evidenced | field_group | recorded_field | 59 |
| `event_affects_material` | event → material | evidenced | record | recorded_field | 282 |
| `event_control` | event → control_measure | structural | record | recorded_field | 54 |
| `event_designation` | event → project_designation | structural | record | recorded_field | 59 |
| `event_finance` | event → financial_commitment | structural | record | recorded_field | 109 |
| `event_jurisdiction` | event → jurisdiction | structural | record | recorded_field | 82 |
| `event_superseded_by` | event → event | evidenced | record | recorded_field | 4 |
| `finance_covers_material` | financial_commitment → material | evidenced | field_group | recorded_field | 145 |
| `finance_drawn_from` | financial_commitment → financial_commitment | evidenced | link | recorded_field | 4 |
| `finance_part_of` | financial_commitment → financial_commitment | evidenced | link | recorded_field | 24 |
| `finance_provided_by` | financial_commitment → organization | evidenced | field_group | recorded_field | 106 |
| `finance_received_by` | financial_commitment → organization | evidenced | field_group | recorded_field | 91 |
| `finance_under_programme` | financial_commitment → programme | evidenced | field_group | recorded_field | 43 |
| `framing_event` | framing_claim → event | structural | link | quoted_official_framing | 60 |
| `framing_stated_by` | framing_claim → jurisdiction | evidenced | link | quoted_official_framing | 60 |
| `nonallocative_finance_project_association` | financial_commitment → project | evidenced | field_group | recorded_field | 8 |
| `organization_established_by` | organization → organization | evidenced | link | recorded_field | 3 |
| `organization_part_of` | organization → organization | evidenced | link | recorded_field | 2 |
| `programme_administered_by` | programme → organization | evidenced | field_group | recorded_field | 11 |
| `programme_part_of` | programme → programme | evidenced | field_group | recorded_field | 1 |
| `project_covers_material` | project → material | evidenced | field_group | recorded_field | 148 |
| `project_designation` | project_designation → project | evidenced | field_group | recorded_field | 59 |
| `project_sponsored_by` | project → organization | evidenced | field_group | recorded_field | 116 |
| `reviewed_project_milestone` | project → project_milestone | evidenced | link | publisher_statement_reviewed | 8 |

The nine F5-0 kinds in `lib/evidence-pathway-contract.ts` are a subset of this registry. A test checks that the graph reproduces `auditEvidencePathways` exactly: the same 399 edges, with the same citations and money allocation.

**Excluded by design** (`GRAPH_EXCLUSIONS`):

- A shared material, stage, date or jurisdiction never creates an edge between two records.
- Nodes and edges carry no totals, shares, ratios or scores. Totals come only from `totalCommitments`.
- Free-text fields (`issuingBody`, `legalAuthority`, `targetEntities`, locations) are not resolved to nodes. Resolving them is new coding work that needs human review.
- Market series, the watchlist and candidates are out of scope.
- Links have no validity window unless a record states one.

## Integrity: the build fails closed

`buildIntelligenceGraph` throws `GraphIntegrityError` instead of emitting a partial graph when:

- a record has no id;
- an id carries the `cand-` prefix;
- an id is duplicated within a type or shared across types;
- a source cannot be resolved;
- any id-bearing field (including status-history, term and outcome sources, a designation's materials and a material's or jurisdiction's event and source lists) names a record that is missing, of the wrong type or a candidate;
- a node other than a material or jurisdiction cites no source;
- an edge endpoint dangles or points at itself;
- an edge is uncited;
- a relationship type is unknown, or a financial or organization relationship verb is unsupported;
- one row both allocates to and associates with the same project;
- a milestone has no reviewer, or its occurred and target dates are conflated;
- an event's supersession disagrees with its `policyStatus`, names an older event or loops;
- two organizations share a name or alias (compared case-insensitively);
- an as-of date is malformed.

## Time: two clocks

Current-graph nodes carry no status. The organization slice reads statuses the way the public API does: financial statuses on the corpus release date (`site.lastUpdated`) and control statuses on `legalStatusAsOf`. Two-clock readings appear only in the as-of view.

`buildIntelligenceGraph(input, { asOf })` gives a **source-evidence view**. It keeps only nodes and citations whose sources were published (or, failing that, accessed) by `asOf`. A financing row, control clause or designation is first evidenced by the earliest source of its own status history, and never before its event; it appears only when its event does. It drops edges left without a citation or an endpoint. Each status reading carries both clocks:

- `recordSaysOn`: what the record's history says applied on that date.
- `publiclyEvidencedOn`: what a reader could have shown from sources public on that date.

An undated entry is counted from its evidence boundary: `stated` (the entry's own date), `source_published` (its source's publication date), `review_checked` or `source_accessed`. The last two are dates of Stratellar's own review or access, not dates from the source. This is a counting rule, not a stated effective date.

Take MP Materials' bank financing on 2025-09-01. The record dates its lapse 26 August 2025, but the source for the lapse was published on 7 November 2025. So `recordSaysOn` is `lapsed` and `publiclyEvidencedOn` is `decided`. The view is built over the current corpus. It is **not** a reconstruction of what Stratellar had published on that date.

## Identity and lifecycle

- Ids are permanent and never reused. The type is part of identity.
- `diffGraphs(prev, next)` reports added, removed and changed nodes by key and digest, and edges by id and fingerprint. A removed edge whose endpoint also disappeared is flagged `endpointRemoved`. `derivedChangedNodes` lists nodes whose record is unchanged but whose derived fields (first-evidenced date, as-of status readings) differ, for example between two as-of views.
- The builder fails if an event's supersession disagrees with its status, points to an older event or loops, or if two organizations share a name or alias.
- The graph does not say *why* something changed. A removed key may be a withdrawal or a correction. A changed digest may be a correction or a real-world development. Phase I publishes no tombstones or redirects (`identity.redirects` is empty), and [`lifecycle.md`](lifecycle.md) sets out the policy this needs.

## The organization slice

`buildOrganizationSlice(graph, inputs, rootOrgId)` gathers the material that bears on one organization:

- the organization and every organization with a recorded `part_of` path to it;
- the projects those organizations sponsor, and context projects that the gathered rows allocate to or associate with but the family does not sponsor (`reachedThrough: "financing"`);
- the financing rows that name them or those projects, plus parent rows one hop up, shown with how many other rows they also back;
- the designations, milestones, events, controls and framing claims on those rows;
- the programmes involved and the reference nodes.

Every record included is checked against its node digest.

It answers the four commercial workflows without totals:

| Workflow | Field | What it says | What it does not |
| --- | --- | --- | --- |
| A. Supply-chain exposure | `answers.supplyChainExposure`, `materialContext` | Clauses reached through recorded links (never through a material, jurisdiction or source node), with their own stated targets and status on the legal cutoff. | Material-level coverage (`entityExposure: "not_established"`) is listed separately and is not company or transaction exposure. |
| B. Investment stage | `answers.investmentStage.rows` | Each row's instrument, value role, amount as stated, status on the capital clock and the basis of that status: `stated` (the entry's own date), `source_published` (its source's publication date), `review_checked` or `source_accessed`. The last two are dates of Stratellar's own review or access, not dates from the source. `paymentRecorded` and `fullDisbursementRecorded` keep partial and full payment apart. | No totals (`totals` is a sentence, not a number). Options, ended rows and unsplit shared amounts are flagged. |
| C. Opportunity | `answers.opportunity.projects` | Allocated rows, associated unsplit rows, offtake rows, designations, reviewed milestones. | Capacity is a sponsor's plan, not available supply. An announcement is not a purchasing mandate. Without reviewed milestones there is no execution evidence. |
| D. Integration | `answers.integration`, node digests, `sliceDigest` | Stable keys, digests equal to the record index, a sync recipe. | Why a record changed or was removed. |

`gaps` lists what the slice cannot answer from the corpus, for example an organization with no recorded parent, projects without milestones or designations, undated status entries and funding options with no recorded outcome.

## Known data issues found while building this (reported, not fixed)

These touch canonical data or public contracts, so they need maintainer decisions. See [`roadmap.md`](roadmap.md).

1. `lib/dataset-manifest.ts:139` marks `projectDesignations.projectId` as nullable, but the type declares it `string` and all 59 records have one. The public manifest and the data disagree.
2. The graph reads the corpus, which has 54 control clauses. The controls feed's 2026-11-12 baseline has 53 (the controls-feed README documents the change to 54). Any later graph export that names a controls release must say which one it reflects.
3. `org-mp-10x-development` has no recorded parent. The slice therefore does not treat it as part of MP Materials, which is correct given the record but probably incomplete.
4. Two MP Materials rows (`fin-us-dod-mp-2025-bank-financing`, `fin-us-dod-mp-2025-magnet-offtake`) carry a non-empty `implementationStatusHistory` beside their financial status history. The slice carries that history in `records[key]`, but the `answers` views read only the financial history.
