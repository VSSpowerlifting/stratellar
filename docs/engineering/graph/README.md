# Intelligence graph (internal)

The intelligence graph is a typed view of the published corpus. Records become nodes, and fields that point at another record become edges. Every edge cites the source that supports it. The graph is built in memory from the same loaders the public API uses. It is **internal**: no route serves it, it adds no field to any public response, and it does not read `data/candidates` or `data/markets`. A public projection of its nodes and structural and evidenced edges, `/api/v1/relationships`, is implemented on a branch and **unpublished** pending founder review; see [`relationships-api.md`](relationships-api.md). The graph object itself is never served.

| File | Role |
| --- | --- |
| `lib/intelligence-graph.ts` | Types, the relationship registry, the builder, the as-of view and `diffGraphs`. A pure function of its inputs. |
| `lib/intelligence-graph-data.ts` | Loads the published corpus and ties the graph to the record index's `corpusDigest`. |
| `lib/intelligence-graph-slice.ts` | `buildOrganizationSlice`, a closed, cited projection around one organization. |
| `lib/intelligence-digests.ts` | The digest rules: `envelopeDigest` over the graph, `answersDigest` and `sliceDigest` over a slice, each computed by exclusion. |
| `lib/graph-integrity.ts` | `checkGraphIntegrity`, run by `npm run validate`: build, reference coverage, F5 pathway parity and the envelope digest. |
| `lib/reference-coverage.ts` | The treatment table for every id-bearing field and the check that no field goes untreated. |
| `lib/lifecycle.ts`, `data/lifecycle/registry.json` | The lifecycle registry: withdrawals, merges, splits, change annotations and name disambiguations, and `resolveId`. |
| `lib/release-changes.ts`, `scripts/release-check.ts` | Release comparison and classification; `npm run release:check -- --base <ref>`. |
| `scripts/intelligence-graph.ts` | `npm run graph:intel` for the summary, `-- --slice <org>` or `-- --as-of YYYY-MM-DD`. |
| [`consumer.mjs`](consumer.mjs) | A dependency-free downstream consumer of a slice. It recomputes both slice digests before it plans a sync. |
| [`release-consumer.mjs`](release-consumer.mjs) | A dependency-free consumer of releases, run against the synthetic fixtures in `tests/fixtures/lifecycle/`. |
| `tests/intelligence-graph.test.ts`, `tests/graph-integrity.test.ts`, `tests/reference-coverage.test.ts` | Integrity, F5 parity, reference coverage, the negative cases, the two clocks and the slice consumer. |
| `tests/lifecycle.test.ts`, `tests/release-changes.test.ts`, `tests/release-consumer.test.ts` | Identity resolution, registry validation, release classification and the release consumer. |
| [`example-output.md`](example-output.md) | A captured run. |
| [`research.md`](research.md) | Precedents (PROV, GLEIF, Wikidata, BODS and others) and what Stratellar adopts, adapts or rejects. |
| [`inventory.md`](inventory.md) | Every relationship family, its class and evidence granularity, and the facility, capacity, stage and ownership decisions. |
| [`lifecycle.md`](lifecycle.md) | The identity and lifecycle standard: the registry, resolution, supersession, names, review, withdrawal history and the six dates. |
| [`releases.md`](releases.md) | Release comparison, change classes, the binding rule, the manifest 1.2.0 correction and the acceptance fixtures. |
| [`worked-example.md`](worked-example.md) | An illustrative MP Materials question answered from the slice, with its gaps. |
| [`roadmap.md`](roadmap.md) | The API position, static-site capabilities, defensibility and the licence boundary, phases and a classified backlog. |
| [`explorer-contract.md`](explorer-contract.md) | The data contract and handoff for a future Intelligence Explorer. No UI is built. |
| `lib/public-relationships.ts`, `app/api/v1/relationships/route.ts` | The connected Intelligence API: a static, field-by-field public projection of the graph (unpublished). |
| [`relationships-api.md`](relationships-api.md) | Its response contract, distribution boundary, compatibility evidence, measurements and publication prerequisites. |
| [`relationships-consumer.mjs`](relationships-consumer.mjs) | A dependency-free consumer that verifies the document against the record index and runs a project workflow. |
| [`relationships-phase-iv.md`](relationships-phase-iv.md) | What Phase IV can build on: entities, navigation, evidence display, coverage limits and open decisions. |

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
- two organizations share a name or alias (compared after `normName`: NFKC, lower case, collapsed whitespace), unless a `name_disambiguation` entry in the lifecycle registry lists both;
- an as-of date is malformed.

`npm run validate` runs `checkGraphIntegrity` (`lib/graph-integrity.ts`) on the published corpus. It fails when the graph does not build, when an id-bearing field has no treatment, when the graph's F5 edges differ from `auditEvidencePathways` (a missing or extra edge, or different citations or money allocation), or when the recomputed `envelopeDigest` differs. On the corpus at Phase II-A it reports 876 nodes, 1,862 edges and 399 matched F5 edges.

**Reference coverage.** `lib/reference-coverage.ts` assigns every id-bearing field one treatment: `edge:<type>` (the field becomes edges of that type), `reference_checked` (the builder resolves the id but emits no edge, for example a status entry's `sourceId`), `attribute` (kept on the node) or `free_text`. A field is id-bearing when its name ends in `Id`, `Ids`, `Key` or `Keys`, is `actor` or `actors`, or ends in `jurisdiction` or `jurisdictions`, or when any of its values equals a known id or jurisdiction code. The name rule catches a new reference field before its first value does; a reference field named otherwise is caught only by its values. A new id-bearing field without a treatment fails validation. A value that matches an id never creates an edge by itself; only a declared `edge:` treatment does.

## Time: two clocks

Current-graph nodes carry no status. The organization slice reads statuses the way the public API does: financial statuses on the corpus release date (`site.lastUpdated`) and control statuses on `legalStatusAsOf`. Two-clock readings appear only in the as-of view.

`buildIntelligenceGraph(input, { asOf })` gives a **source-evidence view**. It keeps only nodes and citations whose sources were published (or, failing that, accessed) by `asOf`. A financing row, control clause or designation is first evidenced by the earliest source of its own status history, and never before its event; it appears only when its event does. It drops edges left without a citation or an endpoint. Each status reading carries both clocks:

- `recordSaysOn`: what the record's history says applied on that date.
- `publiclyEvidencedOn`: what a reader could have shown from sources public on that date.

Each reading also names the date basis of the entry it selected (`evidenceBasis`): `stated`, `source_published`, `source_accessed`, `review_checked` or `undated_follows_dated_entry`. `review_checked` is Stratellar's own review date; only the record clock uses it, as a fallback for an undated financial status. The public clock never reads a review date. These are counting rules, not stated effective dates. [`lifecycle.md`](lifecycle.md#counting-rules-for-status-entries) gives the rule for each status kind.

Control readings follow the public API's rule (`controlEntryOn`, `controlEndPassed`). A control reading also reports the selected entry's `until` as `statedUntil` and whether that date has passed as `endPassed`; `until` is inclusive. A commitment with no implementation history reads `not_recorded`.

Take MP Materials' bank financing on 2025-09-01. The record dates its lapse 26 August 2025, but the source for the lapse was published on 7 November 2025. So `recordSaysOn` is `lapsed` and `publiclyEvidencedOn` is `decided`.

The as-of view is built over the current corpus. It states `notARelease: true`, points to the archived releases, and sets `afterCorpusCutoff` when the date is later than the corpus release date. It is not a reconstruction of what Stratellar had published on that date.

## Identity and lifecycle

- Ids are permanent and never reused. The type is part of identity.
- `diffGraphs(prev, next)` reports added, removed and changed nodes by key and digest, and edges by id and fingerprint. A removed edge whose endpoint also disappeared is flagged `endpointRemoved`. `derivedChangedNodes` lists nodes whose record is unchanged but whose derived fields (first-evidenced date, as-of status readings) differ, for example between two as-of views.
- The builder fails if an event's supersession disagrees with its status, points to an older event or loops, or if two organizations share a name or alias.
- The lifecycle registry (`data/lifecycle/registry.json`) records why an id left the corpus or why a record changed. `identity.redirects` lists every retired id with its successors, if any. A withdrawn id resolves to a tombstone and never appears as a node.
- `diffGraphs` still compares content only. The release comparison (`lib/release-changes.ts`) classifies each change against the registry. See [`lifecycle.md`](lifecycle.md) and [`releases.md`](releases.md).
- The graph carries `envelopeDigest`, a sha256 over every other field. A slice carries `answersDigest` and `sliceDigest`; the consumer recomputes both before it trusts a slice.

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
| A. Supply-chain exposure | `answers.supplyChainExposure`, `materialContext` | Clauses reached through recorded links (never through a material, jurisdiction or source node), with their own stated targets and status on the legal cutoff. Each reading also gives the selected entry's `statedUntil` and `endPassed`, which is true only on a date after the stated end (`until` is inclusive). | Material-level coverage (`entityExposure: "not_established"`) is listed separately and is not company or transaction exposure. |
| B. Investment stage | `answers.investmentStage.rows` | Each row's instrument, value role, amount as stated, status on the capital clock and the basis of that status: `stated` (the entry's own date), `source_published` (its source's publication date), `review_checked` or `source_accessed`. The last two are dates of Stratellar's own review or access, not dates from the source. `paymentRecorded` and `fullDisbursementRecorded` keep partial and full payment apart. | No totals (`totals` is a sentence, not a number). Options, ended rows and unsplit shared amounts are flagged. |
| C. Opportunity | `answers.opportunity.projects` | Allocated rows, associated unsplit rows, offtake rows, designations, reviewed milestones. | Capacity is a sponsor's plan, not available supply. An announcement is not a purchasing mandate. Without reviewed milestones there is no execution evidence. |
| D. Integration | `answers.integration`, node digests, `sliceDigest` | Stable keys, digests equal to the record index, a sync recipe. | Why a record changed or was removed. |

`gaps` lists what the slice cannot answer from the corpus, for example an organization with no recorded parent, projects without milestones or designations, undated status entries and funding options with no recorded outcome.

## Known data issues found while building this (reported, not fixed)

These touch canonical data or public contracts, so they need maintainer decisions. See [`roadmap.md`](roadmap.md).

1. Fixed in manifest 1.2.0. The manifest marked `projectDesignations.projectId` as nullable, but the type declares it `string` and all 59 records have one. The correction is recorded in the manifest's `corrections` array; see [`releases.md`](releases.md#dataset-manifest-120).
2. The graph reads the corpus, which has 54 control clauses. The controls feed's 2026-11-12 baseline has 53 (the controls-feed README documents the change to 54). Any later graph export that names a controls release must say which one it reflects.
3. `org-mp-10x-development` has no recorded parent. The slice therefore does not treat it as part of MP Materials, which is correct given the record but probably incomplete.
4. Two MP Materials rows (`fin-us-dod-mp-2025-bank-financing`, `fin-us-dod-mp-2025-magnet-offtake`) carry a non-empty `implementationStatusHistory` beside their financial status history. The slice carries that history in `records[key]` and lists the rows in `gaps.legacyImplementationStatusRows`; the `answers` views read only the financial history.
