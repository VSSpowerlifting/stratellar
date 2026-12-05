# Intelligence graph: API position and roadmap

## API position (Phase I)

The graph stays internal. Nothing in Phase I changes `/api/v1`, the dataset manifest or any public export. These reasons hold until a decision changes them:

- The public API already serves every record the graph uses, and `/api/v1/record-index` already gives a consumer stable ids and digests. Every structural and evidenced edge is derived from fields the public API already serves. [`consumer.mjs`](consumer.mjs) is an example of a downstream reader; it reads an internal slice file, not the public API.
- What the graph adds is policy, not data. Policy covers evidence classes, granularity, attestation, the two clocks and the rule that a shared material creates no edge. Publishing that policy makes it a contract. It should not become one before a customer has used it.
- Several decisions that a public graph would fix in place are still open (below).

## Next engineering objective

**Make identity and change explicit, then decide on a relationships endpoint.**

1. Write and adopt an id-permanence and withdrawal policy. It should cover what happens to an id when a record is withdrawn, merged or split; whether tombstones or redirects are published; and how a correction is distinguished from a development. `diffGraphs` and the record index can report changes but cannot say which kind a change is.
2. Fix the manifest nullability of `projectDesignations.projectId` (data issue 1 in the README). This is a public-contract correction and needs a maintainer decision.
3. Validate one workflow (A, B, C or D) with a named customer use. Then decide whether to publish a read-only `/api/v1/relationships` containing structural and evidenced edges with citations, which is F5-equivalent at minimum, together with `RELATIONSHIP_TYPES` meanings. If it is published, it is additive under manifest 1.x, digests stay equal to the record index, and no derived or hypothesis class is exposed.

Exit criteria: a written policy; a manifest correction merged or explicitly deferred; a decision record on the endpoint.

## Backlog, classified

### Necessities (before any external use of graph output)

- The id-permanence and withdrawal policy above.
- A decision on wiring a graph build into `npm run validate`. Today the graph is exercised only by `npm test`, and the F5 audit runs separately (`npm run audit:pathways`). Adding the graph to validate would make every integrity failure a release blocker. This needs a maintainer decision.
- A public-field allowlist decision for `reviewedBy`, `notes` and `lifecycleReview`. The list endpoints already serve these fields, and the slice copies records exactly as served. Confirm that this is intended before any slice leaves the repository.
- Resolve the F5 stop-condition tension. The F5-0 contract was framed as a stopping point, but the graph extends its registry to 29 types. Record whether F5 remains the canonical audited subset (the current reading, and enforced by test) or is superseded.

### Data gaps (coding work with human review)

- Organization hierarchy: only two `part_of` links and three `established_by` links exist. `org-mp-10x-development` has no parent.
- Execution evidence: 8 reviewed milestones across 110 projects.
- Free-text targets: `targetEntities`, `issuingBody` and `legalAuthority` are not resolved to organization or jurisdiction records. Resolution would let workflow A name bound parties instead of quoting text.
- Undated status entries, whose effect falls back to the source's publication date, and legacy `implementationStatus` text on capital rows.
- Event verification: the MP Materials event is unverified, and its only framing source is secondary.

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
