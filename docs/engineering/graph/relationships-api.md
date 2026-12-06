# Connected Intelligence API: `/api/v1/relationships`

**Status: local release candidate, unpublished.** The route is integrated on the release-candidate branch with dataset manifest 1.3.0, which lists it, and the `/data` page, the integration guide and the API README describe it. Nothing has been pushed, merged or deployed. Publication needs final founder authorization and the prerequisites listed at the end. It is Phase III in [`roadmap.md`](roadmap.md), renumbered to the founder's phase sequence on this branch.

The endpoint serves one static JSON document. Every published record appears in it as a node, and every structural or evidenced relationship between two records appears as an edge with its citations. A consumer can check every node against `/api/v1/record-index`, recompute every fingerprint and both digests, and follow any edge back to its sources. It adds no record, no relationship and no new kind of claim. The same 876 records and 1,862 relationships already sit in the internal graph, and every value on a node or edge comes from fields the list endpoints already publish.

## What it answers

One request gives the connected structure that otherwise takes a client 12 list calls and its own join logic:

- **Regulatory context across materials.** Control clauses (`control_covers_material`) and events (`event_affects_material`) reach the same material nodes. Reaching a clause through a material is a material-level path, not exposure of any project or organization. The rules say this, and the consumer labels it so.
- **Government financing and projects.** `allocative_finance_project` and `nonallocative_finance_project_association` link commitments to projects, `finance_provided_by` names providers and `finance_under_programme` names programmes. No edge carries an amount.
- **Organizations.** Sponsors, providers, recipients, designation holders and recorded `part_of` and `established_by` parents.
- **Policy, capital and execution.** An event's commitments, control clauses and designations (structural edges), the commitments' projects (evidenced), and the projects' reviewed milestones.
- **Milestones.** `reviewed_project_milestone` edges carry `attestation: publisher_statement_reviewed`: a reviewer checked the publisher's own statement. Nothing is called independently verified.
- **Provenance and limits.** Every edge cites sources, with locators where the record gives them, and the body states what the representation does not contain.

## Worked example

`node docs/engineering/graph/relationships-consumer.mjs relationships.json record-index.json --project prj-us-usar-stillwater-magnet` checks the document, then reads the Stillwater Magnet Project:

- **Financing.** Two commitments recorded against the project (`allocative_finance_project`, `moneyAllocation: attributable_reference_only`): a direct-funding row and a loan-guarantee row. Both are provided by the U.S. Department of Commerce under the CHIPS Incentives Program and both are rows of event `evt-us-chips-usar-2026`. Each edge cites `src-usar-8k-2026-06-03` at its Item 1.01 locator. The consumer shows no amount and no total. Amounts stay in the commitment records, which the consumer links to by URL.
- **Sponsor.** USA Rare Earth, Inc., cited to the same 8-K.
- **Milestone.** `commissioning_started (occurred)` for Phase 1a, with `attestation: publisher_statement_reviewed`, cited to the company's 26 March 2026 release.
- **Material context, kept separate.** The project covers NdFeB magnets. The control clauses that cover NdFeB are listed under `path: material_level`, with a note that this is not exposure of the project, its sponsors or any transaction.
- **Limits.** No amounts, no validity windows, no causal claims, and absence of an edge is not evidence.

`tests/relationships-api.test.ts` runs the same workflow against the served body.

## Response contract (`stratellar-relationships/1`, contract 1.0.0)

Top-level keys, in served order:

| Key | Content |
| --- | --- |
| `schema`, `contractVersion` | `stratellar-relationships/1` and `1.0.0`. A breaking change gets a new schema; an additive one raises the minor version. |
| `corpus` | `version`, `releasedOn`, `legalStatusAsOf`, `corpusDigest` (equal to the record index's) and the URLs of the record index and the dataset manifest. |
| `graph` | The graph schema (`stratellar-intelligence-graph/0.2`), `graphDigest` and its rule in words. |
| `reading` | `kind: current_corpus` and `notAHistoricalReconstruction: true`, plus statements on status readings and archived releases. |
| `rules` | Public statements of identity, the two served evidence classes, granularities, attestations, edge and node fields, and the exclusions. |
| `nodeTypes[]` | Each node type's collection key, list URL, record URL template (or `null` where only a list endpoint exists) and count. |
| `relationshipTypes[]` | The 29 types: endpoints, evidence class, granularity, attestation, canonical field, `supportsKey`, `meaning`, `doesNotMean`, `moneyAllocation` and count. |
| `counts` | `nodes` and `edges`. |
| `license` | The dataset licence block every list endpoint already serves (CC BY 4.0). |
| `nodes[]` | `key` (`type:id`), `type`, `id`, `label`, `digest`, `firstEvidenced` (`{date, basis}` or `null`). |
| `edges[]` | `id` (`type\|from\|to`), `type`, `evidenceClass`, `granularity`, `attestation`, `from`, `to`, `citations[]` (`sourceId`, `locator`, `sourcePublishedOn`, `sourceAccessedOn`), `evidenceBoundary` (`{date, basis}`), `validity` (always `not_stated`), `causalEffect` (always `not_asserted`), `moneyAllocation`, `fingerprint`. |
| `responseDigestRule`, `responseDigest` | sha256 of the canonical JSON of the whole body without `responseDigest`. |

**Identity.** A node key is `type:id`. A record id is permanent and never reused. An edge id is `relationshipType|fromKey|toKey`. A relationship type is never renamed; a successor type is added instead. A withdrawn record is not served, and neither is any edge to it.

**Structural and evidenced edges.** `structural_reference` edges (364) record containment or citation read from a record's shape: a clause belongs to an event, a commitment is a row of an event. `evidenced_relationship` edges (1,498) record a link that a canonical field states and a cited source supports. Derived associations and analytical hypotheses are not served. The builder throws if one appears, the tests fail, and the consumer rejects the document.

**Time.** `evidenceBoundary` is the earliest public date among an edge's citations: a source's publication date, otherwise Stratellar's access date, with `basis` saying which. It records when the evidence became public, not when the relationship began. A node's `firstEvidenced` uses the same dates over the record's own sources. The exception is a child row (commitment, control clause, designation): it is dated by the sources of its status history and is never earlier than its parent event, so evidence for a peripheral field does not date the row. A `record`-granularity edge cites one record's whole source list: the event's for `event_jurisdiction` and `event_affects_material`, the child row's evidence for `event_finance`, `event_control` and `event_designation`, and the successor event's for `event_superseded_by`. The served `rules` text states both rules, and a test recomputes every value from them. Edges carry no validity window. The document is a reading of the current corpus and does not reconstruct what Stratellar had published on an earlier date. Status readings (legal, financial, implementation, designation) are not served here; the record endpoints and `/api/v1/control-status` state the date they are evaluated on. Archived releases remain separate files with their own digests.

**Release identity.** A consumer can check, without trusting the document's own claims:

1. each node's `digest` against the same record's `sha256` in `/api/v1/record-index`, and that the node set is exactly the indexed corpus (876 records);
2. `corpus.corpusDigest` against the record index;
3. each edge `fingerprint` (sha256 of the edge's canonical JSON without `fingerprint`);
4. `graph.graphDigest` (sha256 over `N\t{key}\t{sha256 of the node}\n` for each node, then `E\t{id}\t{fingerprint}\n` for each edge, in served order);
5. `responseDigest`.

Checks 3 to 5 detect accidental corruption only. Someone who alters the body can recompute all three. Checks 1 and 2 tie the document to the record index, but the index is served from the same origin. A consumer that needs a trust anchor should record `corpusDigest` and `responseDigest` from a channel it trusts. The canonical JSON is the record index's: keys sorted by UTF-16 code unit at every depth, arrays in order, no whitespace, UTF-8.

## Distribution boundary

- **Built from eligible data, not filtered.** `buildPublicRelationships` reads `buildPublishedIntelligenceGraph(null)`, which loads only the public seed through `lib/data.ts`. It copies named fields from each node and edge into new objects and writes its own public statements. The internal graph object is never serialized. That object carries `internal: true`, the lifecycle registry's redirects (including the approver's name), coverage counts, as-of views and builder text that names internal paths.
- **No private dependency.** Nothing in the import graph reads `lib/private/**`, `data/candidates/` or `STRATELLAR_PRIVATE_CORPUS_DIR`. A test runs the serializer in a child process with and without the synthetic private corpus configured and requires byte-identical output. `tests/distribution-isolation.test.ts` walks every `app/` file, the new route included.
- **No working notes or review bookkeeping.** Node labels come from public names, titles and codes. The body contains no `notes`, `lifecycle`, `lifecycleReview`, `reviewedBy` or `reviewedAt` key, and a test checks that no served string equals any seed `notes`, `note` or `basisNote` value. Citations carry only `sourceId`, `locator` and the two source dates, which the record endpoints already serve in their `evidence` entries.
- **Allowlist.** `lib/public-surface-allowlist.json` gains one key, `/api/v1/relationships`, with 93 paths generated by `npm run distribution:check -- --propose` and reviewed. No other key changed in the implementation commit; the release candidate adds the ten `relationships.*` paths of manifest 1.3.0 to the manifest's key. `distribution:check` reports 959 responses with no finding. A test shows the gate rejects an injected `edges[].lifecycle` field and an injected `src-syn-x` citation.
- **Licence.** The `license` block is the dataset licence block shared with the manifest and `/api/export/dataset.json`. The release candidate adds the founder-approved rights statement to its `quotations` text and two clarifications to `excludes` (quoted source text in framing claims; website photographs). They clarify exceptions; no granted right is narrowed and no record carries a field-level licence marker. This changes the body's bytes and `responseDigest`, not `graphDigest`, `corpusDigest`, any node or any edge.

## Backward compatibility

- In the implementation commit the 958 existing responses were byte-identical, and `scripts/public-response-baseline.ts` (unchanged) output differed by one added line: `200 83ce631d…f97c80 /api/v1/relationships`.
- In the release candidate three responses change on purpose: `/api/export/dataset.json` and `/api/v1/relationships` (licence text), and `/api/v1/dataset-manifest` (licence text, then 1.3.0). Every other response is byte-identical to the reviewed implementation. The compatibility report records each changed field.
- **Manifest 1.3.0 (applied in the release candidate, its own commit).** The manifest appends a `relationships` key after `corrections`: `url`, `schema`, `contractVersion`, `description`, `nodeTypes` (type and collection), `evidenceClasses`, `integrity`, `changeDetection` and `limitations`. No 1.2.0 key moves or changes and `corrections` is unchanged. A test holds the literals equal to `lib/public-relationships.ts` and to the served body.

## Measurements

Measured on Node 24 on the development machine:

| Measure | Value |
| --- | --- |
| Build (graph plus projection), cold and warm | about 69 ms |
| Served body (pretty JSON, as the route writes it) | 2,269,624 bytes in the release candidate (2,268,776 before the licence text) |
| Compact JSON | about 1.74 MB |
| gzip of the served body | about 240 KB |
| Edges / nodes / everything else (compact) | 1.45 MB / 0.27 MB / 20 KB |

The route is `force-static`: the body is built once at build time and served as a file, so there is no runtime cost. Per-node neighbourhood routes would cut what a client must download for one record. They are left as a Phase IV decision ([`relationships-phase-iv.md`](relationships-phase-iv.md)).

## Consumer

[`relationships-consumer.mjs`](relationships-consumer.mjs) uses Node built-ins only and imports nothing from the repository. `verify(doc, recordIndex?)` returns errors (contract violations: reject the document) and warnings (fields it does not know, which an additive 1.x release may introduce). `index`, `recordLocation`, `traceEvidence`, `relationshipsOf` (split by evidence class) and `projectWorkflow` are the reading helpers. The CLI exits 1 when verification fails.

## Files

| File | Role |
| --- | --- |
| `lib/public-relationships.ts` | The projection, rules text and digests. |
| `app/api/v1/relationships/route.ts` | The static route. |
| `lib/public-surface-allowlist.json` | The new allowlist entry. |
| `tests/relationships-api.test.ts`, `tests/print-public-relationships.ts` | Contract, parity, digests, isolation, gate and consumer tests. |
| `tests/public-surface.test.ts` | Now expects 959 responses. |

## Adversarial review

A three-lens review (leakage, contract correctness, consumer and tests) ran against commit `23217d84`. A separate agent tried to refute each finding. Confirmed findings and their resolution:

| Finding | Resolution |
| --- | --- |
| The served `firstEvidenced` rule did not describe child rows, so 22 commitment nodes disagreed with it. | The rule text now states the child-row rule. A test recomputes every node's value from it. |
| The served `record` granularity rule did not describe `event_superseded_by` (successor's sources) or the child-row structural edges (the row's evidence). | The rule text names each record-level type's citation list. A test checks every record-level edge against it. |
| The consumer CLI called `process.exit()` after a large write, which truncated piped output under Node 20. | It sets `process.exitCode`. The full report is identical under Node 20 and 22. |
| The route cited a contract document that the commit did not contain. | This document is committed. |
| The trust-anchor limit of checks 3 to 5 was not stated. | It is stated under Release identity. |

Not confirmed (refuted as speculative or not a defect in this change): broader import-regex coverage in the built-ins test, substring matching in the working-note test, `verify()` warnings for unknown top-level fields, and financing providers listed for non-allocative links (the workflow output labels each link and its `moneyAllocation`). The leakage lens found nothing. The rules-text fixes changed only the new endpoint's bytes: `graphDigest` and every node and edge are unchanged.

## Before publication

Status on the release candidate (6 December 2026):

1. Founder decision to publish. The customer-validation precondition is waived by the founder (D-2) and recorded as not met; pushing, a pull request, a preview, merging and deployment still need founder authorization.
2. The Phase II-C rights items that bear on public output: the rights notices and documented exceptions are applied (WP-1); N-2, N-7 and N-8 are deferred.
3. Founder review of this document and of the before/after response comparison: [`phase-iii-rc-compatibility.md`](phase-iii-rc-compatibility.md).
4. The roadmap renumbering (decision D-3) is on this branch.
5. Manifest 1.3.0: applied as its own commit.
6. Boundary check on the release-candidate head: `distribution:check`, `scan:build` with the synthetic corpus and the response baseline (959 responses) pass. Repeat on the merge head if `main` moves.
