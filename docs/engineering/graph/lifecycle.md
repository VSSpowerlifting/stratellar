# Identity and lifecycle standard

This standard defines how a published Stratellar identifier is kept, retired, merged, split, corrected and dated. Phase II-A implements it in `lib/lifecycle.ts`, `data/lifecycle/registry.json`, `lib/release-changes.ts` and the intelligence graph. It changes no public endpoint; the dataset manifest correction in 1.2.0 is described in [`releases.md`](releases.md).

## Identity

| Rule | Implementation |
| --- | --- |
| Identity is the pair (collection, id). A node key is `type:id`. The type is stored and never inferred from the id. | Six event ids use an older style without `evt-` (for example `us-critical-minerals-list-2025`), and materials and jurisdictions use bare slugs, so a prefix cannot identify a collection. `resolveId` never crosses collections. |
| An id is permanent. It is never renamed and never reused for a different record. | `validateLifecycleRegistry` fails when a retired id is present in the corpus again, in any collection, or retired twice. The release check fails on `identifier_reused` against both the base and head registries, also across collections, and on `lifecycle_entry_removed` or `lifecycle_entry_rewritten` when a later release deletes or alters an earlier entry. |
| Ids are unique within a type and across types. A `cand-` id never enters the graph. | The graph builder, and `npm run validate` for the capital and registry files (`scripts/validate-capital-control.ts`). |
| A node's digest equals the sha256 that `/api/v1/record-index` publishes for the same record. | Built and tested. The release comparison digests raw seed rows, which equal the served digests for all 876 records (pinned by `tests/release-changes.test.ts`). |
| An edge id is `relationshipType|fromKey|toKey` and carries a fingerprint of its emitted form. | Built. Edge ids depend on content, never on array position. |

## The lifecycle registry

`data/lifecycle/registry.json` (schema `stratellar-lifecycle-registry/1`) sits outside `data/seed`, so it leaves every record and the record index unchanged. It holds no record content. Each entry names a collection, a review block and, except for name disambiguations, a `publicationActionOn` date.

| Kind | Fields | Meaning |
| --- | --- | --- |
| `withdrawn` | `id`, `reasonCode` | The record left the published corpus. The id resolves to a tombstone with the reason code and the publication action date. |
| `merged` | `fromIds[]`, `toId` | Several records described one thing. Each retired id redirects to the surviving record. |
| `split` | `fromId`, `toIds[]` (two or more) | One record described several things. The retired id lists every successor. |
| `corrected` | `id`, `fromDigest`, `toDigest`, `fields[]`, `note` | The earlier content misdescribed the evidence. Identity is unchanged. |
| `development` | `id`, `fromDigest`, `toDigest`, `fields[]`, `note` | The world changed: a new status, amount or decision. Identity is unchanged. |
| `name_disambiguation` | `ids[]` (two or more organizations), `note` | Organizations that share a name are distinct records. |

Withdrawal reason codes are `source_unavailable`, `not_substantiated`, `out_of_scope`, `duplicate_without_merge`, `rights` and `other`. They are deliberately coarse so that a tombstone repeats nothing a rights holder could object to.

`publicationActionOn` is the date of Stratellar's publication action. It is never a real-world date: a withdrawn control clause keeps its real-world status history in Git, and its tombstone records only when Stratellar stopped serving it.

### Resolution

`resolveId(registry, presentIds, collection, id)` returns one of:

- `current`: the id is in the corpus.
- `merged`: the id was merged; `current` lists the surviving record and `path` the chain followed.
- `split`: the id was split; `current` lists every present successor, following later merges and splits.
- `withdrawn`: the tombstone, with `reasonCode` and `publicationActionOn`.
- `unknown`: the id was never published in that collection.
- `cycle`: the registry redirects in a loop. Validation rejects this, so a valid registry never returns it.

Validation also fails when a successor is unknown, or was withdrawn on or before the merge or split (a successor withdrawn later is valid: the redirect ends at its tombstone), when a merge redirects to itself, when a split names fewer than two distinct successors, when a change annotation names an absent record, repeats a digest or lists no fields, and when a disambiguation lists an organization that shares no normalized name or alias with another listed organization. Names are compared after Unicode NFKC normalization, lower-casing and whitespace collapsing (`normName`), in the registry check and in the graph builder alike.

### Supersession, publication status and real-world status

Legal supersession (`events.supersededByEventId`) records that one instrument replaced another. Both events stay current records with their own ids, and the registry never redirects one to the other. The builder fails if an event's `policyStatus: "superseded"` and `supersededByEventId` disagree, if a successor is older than the event it replaces, or if supersession loops. Four events are superseded today: the US critical minerals lists of 2018 and 2022, China's 2023 graphite measure and the UK's 2022 list.

Publication status (served, withdrawn) is held only in the registry. Real-world status (in force, suspended, lapsed, disbursed) is held only in a record's status history.

### Names

A renamed body keeps its id and gains an alias. Aliases exist only on organizations (56 of 134 use them). The graph builder fails when a normalized name or alias belongs to two organizations, unless one `name_disambiguation` entry lists both. No disambiguation is needed in the current corpus.

## Review of registry entries

Every entry carries a review block: `status` (`pending_maintainer` or `approved`), `basis` (`repository_history`, `source_review` or `maintainer_decision`) and `preparedBy` (`maintainer`, `ai_assisted` or `automated`). An approved entry names `approvedBy` and `approvedOn`; a pending entry carries neither. An entry based on repository history cites the 40-character commit that evidences it.

`npm run validate` accepts pending entries and lists each as a warning. The release check reports every pending entry that a comparison touches. An entry becomes approved only when a maintainer edits it.

Entries prepared by tooling, including a future automated research engine, use `preparedBy: "automated"` and enter as `pending_maintainer`. Machine output never approves itself and never edits `data/seed`: a machine-generated record follows the candidate workflow in `data/candidates/README.md`, and a machine-proposed withdrawal, merge, split or annotation follows this registry's review.

## Withdrawal history

One released identifier has been withdrawn:

| Id | On main | Removed | Reason |
| --- | --- | --- | --- |
| `sources/src-interos-graphite-2023` | from `3fcd46ea` (16 June 2026) | `451309f3` (9 July 2026) | The publisher's page returned HTTP 404 when the broken-source checker first ran. Event `evt-cn-graphite-2023` kept its official primary source, `src-mofcom-39`. |

Its registry entry was prepared with AI assistance from repository history and approved by the founder on 5 December 2026. The approval keeps the entry's publication-action date (9 July 2026), reason code and evidence commit.

Fourteen further ids, seven organizations and seven projects for US Department of Energy selections, were removed on a branch before they reached main (`81d37e09`, `3a40efae`). They were never released, so they have no registry entries. Their records are held in `research/doe-august-2026-project-proposals.json` and may be promoted later under the same ids.

No id has been renamed or merged, and no record has been split.

## The six dates

None of these dates is merged into another.

| Date | Fields | Use in the graph |
| --- | --- | --- |
| Event date | `PolicyEvent.date` (announcement or operative date, as coded); `lifecycle.officialPublicationDate` | `PolicyEvent.date` checks that a successor is not older than the event it supersedes. A child row's `firstEvidenced` is bounded by its event's earliest source date. `officialPublicationDate` is not read. |
| Effective date | `StatusEntry.date` and `until`; `financialAmountHistory` `effectiveNotBefore` and `effectiveNoLaterThan`; milestone `occurredOn`; planned dates `targetOn` and outcome `targetDate` | Status entry dates feed both clocks. A control reading reports the selected entry's `until` as `statedUntil` and whether it has passed as `endPassed`. `until` is inclusive: the end has passed only on a later date. |
| Source publication date | `Source.datePublished` | Citations, `publiclyEvidencedOn`, `firstEvidenced`. |
| Access date | `Source.dateAccessed` | The fallback for a source without a publication date, labelled `source_accessed`. |
| Review date | `lifecycle.verifiedAt`, `lifecycleReview.*CheckedAt`, milestone `reviewedAt` | `lifecycleReview.financialStatusCheckedAt` is a fallback boundary for an undated financial-status entry on the record clock only, labelled `review_checked`. The public-evidence clock never uses a review date. `verifiedAt` is read only to report a verified event without a verification date. |
| Release date | `site.lastUpdated` (capital clock) and `site.legalStatusAsOf` (legal clock) | The slice's `clocks`. |

### Counting rules for status entries

Each reading names the date basis of the entry it selected (`evidenceBasis`): `stated`, `source_published`, `source_accessed`, `review_checked` or `undated_follows_dated_entry`.

- **Financial status.** On the record clock (`recordSaysOn`) an undated entry counts from its source's publication date, else the financial review date, else the source's access date. On the public clock (`publiclyEvidencedOn`) it counts from the source's publication date, else its access date.
- **Control status.** Both clocks use the public API's rule (`controlEntryOn` and `controlEndPassed` in `lib/capital-control.ts`): the last dated entry on or before the date, with an undated entry counting only after an earlier dated one. The public clock first drops entries whose source was not public on the date. `tests/graph-integrity.test.ts` compares the graph with the public API for every control measure on every day from 2018 to 2027.
- **Implementation status.** A commitment with an empty `implementationStatusHistory` reads `not_recorded`, which is distinct from any recorded status. The graph's `coverage` block counts recorded and unrecorded rows.
- **Designation status.** A dated entry counts from its date and an undated entry from its source's publication date, else its access date.

These are counting rules. An undated entry has no stated effective date, and the graph reports none.

## Releases and retrospective views

- The graph is a pure function of the published seed, the lifecycle registry and explicit dates. It reads no clock. Its output carries the record index `corpusDigest`, `site.version`, `site.lastUpdated`, `legalStatusAsOf` and an `envelopeDigest` over every other field.
- An archived release is a stored snapshot: `data/releases/controls/2026-11-12/` holds 53 control clauses; the corpus now holds 54.
- The as-of view (`buildIntelligenceGraph(input, { asOf })`) is a retrospective evidence view computed from the current corpus. It states `notARelease: true`, points to the archived releases, and sets `afterCorpusCutoff` when the date is later than the corpus release date. It shows which current records rest on sources public by the date, which is different from what Stratellar had published then.
