# Intelligence graph: API position and roadmap

## API position (Phase I)

The graph stays internal. Nothing in Phase I changes `/api/v1`, the dataset manifest or any public export. These reasons hold until a decision changes them:

- The public API already serves every record the graph uses, and `/api/v1/record-index` already gives a consumer stable ids and digests. Every structural and evidenced edge is derived from fields the public API already serves. [`consumer.mjs`](consumer.mjs) is an example of a downstream reader; it reads an internal slice file, not the public API.
- What the graph adds is policy, not data. Policy covers evidence classes, granularity, attestation, the two clocks and the rule that a shared material creates no edge. Publishing that policy makes it a contract. It should not become one before a customer has used it.
- Several decisions that a public graph would fix in place are still open (below).

## API capabilities and what a static site can serve (§9)

The site is built as static files (`force-static` routes). The question for each capability is whether it can be served as precomputed JSON, or would need a running service, which the brief rules out.

| Capability | What a consumer needs | Static projection | Assessment |
| --- | --- | --- | --- |
| Discovery | Find an organization, project or instrument by id, name or alias | Yes: the record index and list endpoints exist; an alias index is a small file | Feasible now. Alias collisions are now checked by the builder. |
| Connected records | One record and its cited neighbours | Yes: one file per node (876 today) through `generateStaticParams` | Feasible. The same shape as the investigation packet. |
| Traversal | Multi-hop questions ("what backs this project, through which programmes") | Only as precomputed slices; arbitrary paths need compute | Precompute the slices a workflow needs. Alternatively publish the whole edge list (1,862 edges) and let the client walk it. No query language. |
| Historical | The graph as it stood on a date | One snapshot per release; arbitrary dates need compute | Per release only. The two-clock as-of view stays internal until a release archive for the full corpus exists. |
| Synchronisation | What changed since the last pull | Yes: a per-release change file | Feasible. Since Phase II-A the lifecycle registry and the release comparison say why an id left or a record changed (`releases.md`). |
| Interoperability | Standard formats for loading into other tools | Yes: JSON and CSV edge lists; PROV-aligned citation fields | Feasible. RDF and JSON-LD are not justified at this size. |
| Reliability | Stable ids, digests, versioning, a defined deprecation path | Ids, digests, tombstones and redirects: yes. Deprecation: no process yet | Manifest 1.2.0 records corrections in a `corrections` array (`releases.md`). It still has no deprecation process, which blocks any graph endpoint becoming a contract. |

## Defensibility and the licence boundary (§13)

The public records are free to use under CC BY 4.0, including commercially, with attribution (`lib/dataset-metadata.ts`). Every structural and evidenced edge is derived from fields the public API already serves, so anyone can rebuild this graph from the public data, and a published graph would carry the same licence. Edges are not the defensible asset.

What is harder to copy, in order of durability:

1. **Evidence discipline.** Field-level citations, the distinction between announcement, commitment, disbursement and operation, attributed recipient claims, and the refusal to sum unlike money. These are rules enforced in code and tests, not data.
2. **Curation and review.** The candidate intake, source verification and human release gates. These stay private (`data/candidates/` is git-ignored), as the brief requires.
3. **Timeliness and lifecycle.** Knowing what changed, why, and what a removal means. This needs the policy in [`lifecycle.md`](lifecycle.md).
4. **Interpretation.** Research and advisory work built on the records, under the existing editorial gates.

Commercial licensing of a dataset is a separate written agreement described on the public site; this document sets no terms. Nothing in Phase I exposes private infrastructure, customer information or unpublished records.

## Next engineering objective

**Make identity and change explicit, then decide on a relationships endpoint.**

1. Write and adopt an id-permanence and withdrawal policy. It should cover what happens to an id when a record is withdrawn, merged or split; whether tombstones or redirects are published; and how a correction is distinguished from a development. `diffGraphs` and the record index can report changes but cannot say which kind a change is.
2. Fix the manifest nullability of `projectDesignations.projectId` (data issue 1 in the README). This is a public-contract correction and needs a maintainer decision.
3. Validate one workflow (A, B, C or D) with a named customer use. Then decide whether to publish a read-only `/api/v1/relationships` containing structural and evidenced edges with citations, which is F5-equivalent at minimum, together with `RELATIONSHIP_TYPES` meanings. If it is published, it is additive under manifest 1.x, digests stay equal to the record index, and no derived or hypothesis class is exposed.

Exit criteria: a written policy; a manifest correction merged or explicitly deferred; a decision record on the endpoint.

## Phases (§15)

Each phase names its workflow, what it depends on, how it is accepted, where it stops, and how the work is classified. Numbering follows the founder's phase sequence (decision D-3, 6 December 2026): Phase III is the Connected Intelligence API, Phase IV the Public Explorer and Phase V the commercial launch. The former rows III (data gaps) and V (more slices) continue as unnumbered work, and the former rows IV and VI are now III and IV.

| Phase | Workflow | Depends on | Accepted when | Stops at | Class |
| --- | --- | --- | --- | --- | --- |
| I. Internal graph (this PR) | A–D, from one organization slice | Published corpus; F5-0 rules | 29 types; F5-0 reproduced exactly; fail-closed integrity, lifecycle and negative tests; MP slice and consumer; all repository gates pass | No route, no manifest change, no UI, no new data | Necessity (done) |
| II. Identity and change | D (integration) | Founder decision on the lifecycle proposals | A written policy; record-status axis and redirects either adopted or deferred in writing; manifest nullability fixed or deferred | No public endpoint | Necessity |
| III. Connected Intelligence API (relationships endpoint) | D, then A–C for one named customer use | Phases II and a validated customer need | Read-only `/api/v1/relationships`, additive under manifest 1.x, structural and evidenced edges only, digests equal to the record index, passing the API boundary tests | No derived or hypothesis class; no query service | Customer validation waived for this release by the founder (D-2), not met |
| IV. Public Explorer | All, for internal analysts | Phase III or an internal file; a design brief from [`explorer-contract.md`](explorer-contract.md) | Built to the contract, with gaps visible and no implied exposure | No public release without editorial approval | Useful extension |
| V. Commercial launch | Not scoped in this document | The founder's phase sequence and release decisions | Not scoped in this document | This document sets no commercial terms | Founder sequence |
| Data gaps (continuing) | A and C | Human-reviewed coding under existing source rules | Each item merged through the normal data review: organization parents, reviewed milestones, verification dates, free-text targets resolved where a source names the body | No inferred links; no relationship without a source | Data gap |
| More slices (continuing) | B and C for projects, materials or programmes | Phase I gathering rules | Same digests, gaps and "does not mean" coverage as the organization slice | No cross-slice totals | Useful extension |

**Status, 6 December 2026.** The Phase III relationships endpoint is a verified local release candidate on branch `claude/phase-iii-release-candidate` and unpublished. It meets the row's technical acceptance: read-only, additive under manifest 1.x (manifest 1.3.0 lists it), structural and evidenced edges only, node digests equal to the record index, passing the public-surface gate. Its precondition, a validated customer use, is not met. The founder waived it for this release (decision D-2), recorded in `PROJECT_STATE.md` with its rationale: the waiver is not evidence of customer demand, commercial product-market fit or institutional adoption, and commercial validation continues through Phases IV and V. The Customer-validated requirements list below therefore stays empty. Public deployment, external preview publication, pushing branches and opening pull requests remain subject to final founder authorization. See [`relationships-api.md`](relationships-api.md).

Anything that would add scores, rankings, inferred exposure, a graph database or a hosted query service stays speculative and is not scheduled.

## Backlog, classified

### Necessities (before any external use of graph output)

- The id-permanence and withdrawal policy above.
- A decision on wiring a graph build into `npm run validate`. Today the graph is exercised only by `npm test`, and the F5 audit runs separately (`npm run audit:pathways`). Adding the graph to validate would make every integrity failure a release blocker. This needs a maintainer decision.
- A public-field allowlist decision for `reviewedBy`, `notes` and `lifecycleReview`. The list endpoints already serve these fields, and the slice copies records exactly as served. Confirm that this is intended before any slice leaves the repository.
- Resolve the F5 stop-condition tension. On 1 November 2026 the maintainer stopped evidence-pathway and F5 Observatory work and closed the F5 epic as not planned (PROJECT_STATE, "PR closeout" entry). The graph reuses the F5-0 rules and extends the registry to 29 types. Record whether F5-0 remains the canonical audited subset (the current reading, enforced by test). The founder's phase decisions of 6 December 2026 authorize the graph to continue past Phase I; this part is settled.
- Resolve the stage/control conflict. The PROJECT_STATE backlog lists "project stage/control links in the API" as a validated need. A link from a project to a clause through a shared stage and material is exactly the co-occurrence the graph refuses to emit. If it is built, it belongs in a derived view with its own "does not mean" statement, never in the edge set.

### Data gaps (coding work with human review)

- Organization hierarchy: only two `part_of` links and three `established_by` links exist. `org-mp-10x-development` has no parent.
- Execution evidence: 8 reviewed milestones across 110 projects.
- Free-text targets: `targetEntities`, `issuingBody` and `legalAuthority` are not resolved to organization or jurisdiction records. Resolution would let workflow A name bound parties instead of quoting text.
- Undated status entries, whose effect falls back to the source's publication date, and legacy `implementationStatus` text on capital rows.
- Event verification: the MP Materials event is verified but gives no verification date, and its only framing source is secondary.

### Useful extensions (no customer demand demonstrated)

- Slices rooted at a project, material or programme, using the same gathering rules.
- A deterministic `derived_association` class, for example "two rows share a programme". It would need its own `doesNotMean` statement and a test that it never enters workflow A.
- Validity windows on edges where records state them, such as control effective dates.

### Customer-validated requirements

None yet. Record each one with the customer use that validated it before it moves above this line.

### Speculative (do not build without a validated need)

- A graph query language, a graph database or a hosted graph service. These are also excluded as new infrastructure spend.
- Scores, rankings, exposure percentages or any money total beyond `totalCommitments`.
- Analytical hypothesis edges in any output.
- A public visual explorer. [`explorer-contract.md`](explorer-contract.md) defines the data contract only.
