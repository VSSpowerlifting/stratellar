# Phase IV compatibility: building on `/api/v1/relationships`

This note is for the engineers and designers of the next phase. It says what the connected API gives a client, what a client must keep visible, and which decisions are still open. Phase IV is not started, and nothing here builds an interface. The response contract is in [`relationships-api.md`](relationships-api.md). The display rules in [`explorer-contract.md`](explorer-contract.md) still apply and are summarized here only where the relationships document changes them.

## Entities

There are twelve node types, one for each published collection, with 876 nodes in the current corpus. A node carries identity and provenance only: `key`, `type`, `id`, `label`, `digest` and `firstEvidenced`. Record content (amounts, statuses, dates, quotations) is read from the record endpoint named in `nodeTypes[]`:

- Events, commitments, control clauses, organizations, projects, programmes and designations have record routes (`/api/v1/<collection>/{id}`).
- Framing claims, materials, jurisdictions, sources and milestones have list routes only. Fetch the list once and index it by `id`.

To keep a detail panel consistent with the graph, check the record against the node's `digest`. Both are computed over the record as its list endpoint serves it. If they differ, the client has records from one release and the graph from another, and it should say so instead of mixing them.

## Navigation

- **Adjacency.** Build it once from `edges[]`. The maximum degree is 130, the median 4 and the 90th percentile 9. The 214 source nodes have no edges: sources appear in citations, not as edge endpoints.
- **Direction.** Every relationship type has a fixed direction (`from` → `to` in `relationshipTypes[]`). Label each traversal with the type's `meaning`, read in the direction the user moved. Use the type's wording; do not invent a reverse label.
- **Class.** Keep structural and evidenced edges in separate groups. Structural edges describe containment, such as a clause within an event. Evidenced edges are sourced claims about a relationship.
- **Material context.** Material and jurisdiction nodes are hubs. Paths through them are material-level or jurisdiction-level context. Never present them as a connection between the records on either side. This is explorer-contract rule 1, and the API's `rules.exclusions` states it.

## Evidence display

- Every edge opens to its citations: source title (from the source node's `label` or the sources list), locator and the two dates. Show `evidenceBoundary` as "evidence public from {date}" and say whether it is a publication or access date.
- Show `granularity` on demand. A `field_group` edge's source supports a field that may list several targets, so it does not necessarily support this target on its own.
- Show `attestation` literally. Use "Reviewed publisher statement" for milestones and "Quoted official framing" for framing claims. Never use a "verified" badge.
- `moneyAllocation`: an `attributable_reference_only` edge says a commitment is recorded against the project. It carries no amount, so show the amount from the commitment record. A `nonallocative` edge is one unsplit amount supporting several projects. Show it once, linked to each project, with no share.

## Coverage limits to keep visible

- The absence of an edge is not evidence that no relationship exists. Coverage is selective and uneven across jurisdictions, materials and instruments.
- Free-text targets (issuing bodies, legal authorities, target entities, locations) are not nodes.
- There are no validity windows. Do not draw a timeline of when a relationship held. `evidenceBoundary` dates the evidence, not the relationship.
- The document reads the current corpus. A "history" view needs archived releases, each with its own digests, not this endpoint.

## Client consumption

- **One static file.** The body is 2.27 MB as served and about 240 KB gzipped. It is built at build time and cached for an hour (`cache-control: public, max-age=3600`). An analyst tool can load it whole.
- **Verify before use.** Use the steps in the contract: node digests and `corpusDigest` against the record index, then fingerprints, `graphDigest` and `responseDigest`. Refuse to render a document that fails, and name the failure.
- **Forward compatibility.** Ignore unknown fields and record them as warnings, as the consumer does. Reject unknown evidence classes, because a new class would change what an edge means.
- **Pinning.** Store `corpus.corpusDigest` and `responseDigest` with any saved view or exported finding, so it can be traced to a release.

## Unresolved decisions

1. **Neighbourhood routes.** A per-record route such as `/api/v1/relationships/{collection}/{id}` would serve one node with its incident edges. The median neighbourhood is about 2.4 KB, the 90th percentile about 6.3 KB and the largest about 98 KB, against 1.74 MB for the whole document. That is 876 more static files, about 3.2 MB in total, and each would need allowlist and boundary coverage. Decide this when a client exists that cannot load the whole file.
2. **Manifest 1.3.0.** Applied in the release candidate as its own commit: the manifest lists the endpoint under `relationships` (see the contract and `releases.md`).
3. **Archived releases.** There is not yet a published, addressable copy of an earlier corpus. Comparing over time needs one before any history feature is built.
4. **Customer validation.** The founder waived this precondition for the Phase III release (decision D-2); it is recorded as not met, and commercial validation continues in Phases IV and V. The waiver is not evidence of customer demand.
5. **Explorer input.** The explorer contract was written for an organization slice. If the Explorer reads `/api/v1/relationships` instead, the slice's `answers`, `gaps` and `clocks` are not available from it: status readings and gap lists are deliberately not served. Choose one of two options. Keep the slice as the Explorer's input, or compute those views in the client from record endpoints under the same rules.
6. **Derived views.** Stacks, roll-ups and co-occurrence stay out of this endpoint. If any is wanted, it needs its own endpoint, its own "does not mean" statements and its own review.
