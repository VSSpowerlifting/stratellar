# Identity and lifecycle standard

Brief §8. This records what the corpus and the graph do today, what Phase I enforces, and what needs a founder decision. Nothing here changes a public contract.

## Identity

| Rule | Status |
| --- | --- |
| A node key is `type:id`. The type is stored, never inferred from the id. | Built. Six event ids use an older style without `evt-` (for example `us-critical-minerals-list-2025`), and materials and jurisdictions use bare slugs, so a prefix cannot say what type a record is. |
| An id is never reused and never renamed. The six legacy event ids keep their form. | Policy. Git history shows no id was ever renamed. Renaming a legacy id would break references in the public API and in issued releases. |
| Ids are unique within a type and across types. A `cand-` id never enters the graph. | Enforced by the builder, as well as by `npm run validate` for the capital and registry files (`scripts/validate-capital-control.ts`, prefix, sort and `id_collision` checks). |
| A node's digest equals the sha256 that `/api/v1/record-index` publishes for the same record. | Built and tested. |
| An edge id is `relationshipType|fromKey|toKey`. It depends on content, not on array position, and each edge carries a fingerprint of its emitted form. | Built. The released controls files key status rows by a positional `sequence`, which moves when an entry is inserted; the graph avoids that pattern. |

## Names, aliases and succession

- A renamed body keeps its id and gains an alias (for example Lithium Nevada LLC, formerly a corporation). Aliases exist only on organizations (56 of 134 use them).
- **Enforced in Phase I:** no name or alias, compared case-insensitively, may belong to two organizations. The builder fails otherwise. `npm run validate` checks only within one organization.
- **Enforced in Phase I:** an event's `policyStatus: "superseded"` and `supersededByEventId` must agree, a successor may not be older than the event it replaces, and supersession may not loop. Four events are superseded today: the US critical minerals lists of 2018 and 2022, China's 2023 graphite measure and the UK's 2022 list. The US 2025 list is the current successor of the 2022 list.
- Supersession is a legal fact about instruments. It is never an id redirect.

## Withdrawal, correction and change

What exists today:

- **Withdrawal by absence.** A record missing from a later record index is no longer served, and the index does not say why (`lib/record-index.ts`). `diffGraphs` reports removed nodes and edges, and flags an edge whose endpoint also disappeared.
- **History.** Fifteen ids have been withdrawn and none renamed: seven organization and seven project records for US Department of Energy selections, held on 4 November 2026, and one dead source. The graph cannot distinguish these from corrections.
- **The controls feed** has content-derived ids and a `changes.json` with added, removed and changed records, but no reason or successor for a removal.
- **The dataset manifest** (1.1.0) is add-only and states that no removal or deprecation process has been defined.

Proposed, needing a founder decision before anything is published:

1. **A record-status axis**, separate from real-world status: `published`, `retired` (kept for the audit trail), `annulled` (wrong when issued) or `duplicate_of` a surviving id. This follows GLEIF (see [`research.md`](research.md)).
2. **A redirects file** (`{fromId, toId, kind: merged | renamed | withdrawn, on, reason}`), needed the first time two organizations or projects are merged. Today `identity.redirects` in the graph is empty.
3. **A per-release change manifest** listing ids added, updated, retired, annulled and merged.
4. **A correction annotation** on a corrected field (date, field, description), so a correction is told apart from a real-world development. Today a changed digest can mean either.

## Releases and reproducibility

- The graph is a pure function of the published seed and explicit dates. It reads no clock. Its output carries the record index `corpusDigest`, `site.version`, `site.lastUpdated` and `legalStatusAsOf`.
- The current corpus is release v0.6-capital-intelligence (12 November 2026). The one archived controls release (`data/releases/controls/2026-11-12/`) has 53 clauses; the corpus now has 54. A graph export that names a controls release must say which one.
- "Known as of" a date can be claimed only for a dated release snapshot. The as-of view is built over the current corpus and is not a reconstruction of what Stratellar had published on that date.

## The six dates

The brief's six clocks map to fields that already exist. None is merged into another.

| Clock | Fields | Where the graph reads it |
| --- | --- | --- |
| Event date | `PolicyEvent.date` (announcement or operative date, as coded); `lifecycle.officialPublicationDate` | `PolicyEvent.date` is read only to check that a successor is not older than the event it supersedes. A child row's `firstEvidenced` is bounded by its event's earliest source date, not by `PolicyEvent.date`. `officialPublicationDate` is not read in Phase I. |
| Effective date | `StatusEntry.date` and `until`; `financialAmountHistory` `effectiveNotBefore` and `effectiveNoLaterThan`; milestone `occurredOn`; planned dates `targetOn` and outcome `targetDate` | A status entry's `date` feeds `recordSaysOn` in the as-of view and the slice's status readings. `until` and outcome `targetDate` exist in the schema but are not read in Phase I. |
| Source publication date | `Source.datePublished` | Citations; `publiclyEvidencedOn`; `firstEvidenced` |
| Access date | `Source.dateAccessed` | Fallback for an undated source, labelled `source_accessed` |
| Review date | `lifecycle.verifiedAt`, `lifecycleReview.*CheckedAt`, milestone `reviewedAt` | Only `lifecycleReview.financialStatusCheckedAt` is read, as a fallback boundary for an undated financial-status entry, labelled `review_checked` and never treated as a date from the source. `verifiedAt` is read only to report a verified event with no verification date as a gap. `implementationStatusCheckedAt` and `reviewedAt` are not read in Phase I. |
| Release date | `site.lastUpdated` (capital clock) and `site.legalStatusAsOf` (legal clock) | The slice's `clocks` |

An undated status entry is counted from the nearest boundary it has, and the basis is stated with the reading. A financial-status entry falls back from its source's publication date to the financial review date, then to the source's access date. A control or designation status entry falls back from the source's publication date straight to its access date. This is a counting rule, not a stated effective date.
