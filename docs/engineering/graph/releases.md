# Release comparison and change governance

`lib/release-changes.ts` compares two releases of the curated corpus and classifies every record. `npm run release:check -- --base <git-ref>` runs it against the working tree. The comparison is deterministic: it reads no clock, and its output follows the record index's collection order, then id.

## Input

A release is `{ collections: { [collectionKey]: record[] } }` over the twelve collections the record index lists. Records are digested with `recordDigest` (`lib/record-index.ts`). The comparison reads raw seed rows, and their digests equal the digests `/api/v1/record-index` publishes; `tests/release-changes.test.ts` pins this for all 876 records.

The release check reads the base from `git show <ref>:data/seed/<file>.json` and `git show <ref>:data/lifecycle/registry.json`. A ref older than the registry has an empty registry. A seed file absent at the ref is read as an empty collection and named in the report.

## Classes

| Class | Condition |
| --- | --- |
| `added` | The id is new in head. |
| `added.successor` | The id is new in head and is the target of a head `merged` or `split` entry. |
| `modified.correction` | The digest changed, and a head `corrected` annotation is bound to the change. |
| `modified.development` | The digest changed, and a head `development` annotation is bound to the change. |
| `modified.mixed` | The digest changed, and a chain of annotations of both kinds is bound to it. |
| `modified.unclassified` | The digest changed, and no annotation is bound to it. |
| `withdrawn`, `merged`, `split` | The id left the corpus, and a head registry entry records the action. |
| `removed.undocumented` | The id left the corpus with no registry entry. This is a failure. |
| `unchanged` | Counted only. |

A record is labelled a correction or a development only when an annotation is bound to its change.

### Binding rule

A record changed from base digest B to head digest H. Its annotations are the head registry's `corrected` and `development` entries for that id.

1. If annotations form a chain from B to H (the first entry's `fromDigest` is B, each later `fromDigest` equals the previous `toDigest`, and the last `toDigest` is H), the change is bound to that chain. A single entry binds only when its `fields` equal the changed paths exactly. A longer chain binds when its `fields` together cover every changed path, because an intermediate step can touch a path that a later step reverts.
2. Otherwise, an annotation whose `fromDigest` is B or whose `toDigest` is H describes this transition without matching it. The release check reports `annotation_mismatch`, and the record is `modified.unclassified`.
3. Otherwise the annotations describe earlier or later transitions and are ignored. The record is `modified.unclassified`.

The changed paths are the normalized leaf paths (`lib/field-paths.ts`) whose values differ between base and head, including paths present on one side only. An array whose elements were reordered or re-paired, with no changed leaf path under it, counts by its own path (`relationships[]`), so an annotation must name that path to bind. A chain never binds to an empty set of changed paths. The intermediate digests of a chain are not recomputed: the comparison sees only the base and head records.

Compare consecutive releases. A comparison that spans an annotated step and a later unannotated edit of the same record reports `annotation_mismatch` for that record, because the annotation's `fromDigest` equals the base digest but its chain ends before the head digest. The fixtures show the case (`src-syn-alpha`, R1 to R3).

## Failures and warnings

| Code | Condition |
| --- | --- |
| `removed_undocumented` | A base id is absent from head and has no head registry entry. |
| `identifier_reused` | A head id was retired in the base or head registry, in any collection. |
| `tombstone_for_present_id` | A head registry entry retires an id that head still contains. |
| `annotation_mismatch` | Binding rule 2. |
| `successor_missing` | A merge or split names a successor absent from head, unless the successor was withdrawn after the merge or split. |
| `lifecycle_entry_removed` | An entry in the base registry has no entry in head for the same kind, collection and ids (and, for an annotation, the same digests). |
| `lifecycle_entry_rewritten` | That entry exists in head but differs outside its review block, or the base entry was approved and its review block changed. |
| `unapproved_lifecycle_entry` | Any head entry still `pending_maintainer`, with `--require-approved` only. |
| `unclassified_modification` | Any `modified.unclassified` record, with `--strict` only. |

The registry is append-only. A later release may approve a `pending_maintainer` entry by changing its review block, and nothing else. An approval is final: once the base holds an approved entry, any change to its review block, including a return to `pending_maintainer` or a different approver or date, fails. A deleted tombstone therefore fails the release that deletes it, before the id can be reused in a later one.

The release check exits 2 when `--base` is missing or does not name a commit.

`--strict` is off by default because edits made before the registry existed have no annotation; requiring one would mean writing annotations for edits nobody recorded. Without `--require-approved`, the comparison warns (`pending_review`) for every `pending_maintainer` entry that is new in head or names a record the release changes. A pending entry is a candidate: `npm run validate` accepts it, and it is never a published lifecycle action.

### CI gate

`.github/workflows/ci.yml` runs `npm run release:check -- --base <base> --require-approved` after `npm run validate`, on every pull request to `main` and every push to `main`. `scripts/ci-release-base.sh` picks the base:

- Pull request: the merge base of `origin/<target branch>` and the PR head, the same base the editorial gate uses, so only the PR's own changes count.
- Push: the commit `main` pointed to before the push. When GitHub reports no previous commit (an all-zero or empty `before`), HEAD's first parent.

The script fails closed. It exits 1, and the gate fails, when the event is neither of these, the pull request names no target branch, no merge base exists, the previous commit was force-pushed away or not fetched, the base would be read as an option, or HEAD is a root commit. The release check never runs against a guessed or empty base. The checkout uses `fetch-depth: 0` so that every base is present.

In CI, a lifecycle entry pending review therefore fails the pull request that adds it, and a pending entry carried in any other way fails the next run on `main`. An entry reaches `main` with a passing gate only once it is approved. The registry and the graph are internal: no public route or export serves them, so a pending entry is not distributed whatever its status. CI does not block a merge on its own; that needs branch protection that requires the `validate` job.

Against `ca0c6e52`, the Phase I base, the working tree reports 876 records unchanged and no failures. It reports no warnings. The registry's withdrawal of `sources/src-interos-graphite-2023`, new in this release, was approved on 5 December 2026; before that approval the comparison warned once (`pending_review`).

## Dataset manifest 1.2.0

`/api/v1/dataset-manifest` moved from 1.1.0 to 1.2.0 with one correction. The join from `projectDesignations.projectId` to `projects` was published as nullable. `ProjectDesignation.projectId` is typed as a string (`lib/types.ts`) and all 59 designation records carry one, so the join is never null. The manifest now states `nullable: false`, lists the change in a top-level `corrections` array (version, path, previous value, new value, reason) and describes the practice in `stability.corrections`. The licence terms are unchanged.

This is the only change to a public response in Phase II-A. The 958-response baseline (`scripts/public-response-baseline.ts`) differs from the Phase I baseline in that endpoint only.

## Dataset manifest 1.3.0

`/api/v1/dataset-manifest` moved from 1.2.0 to 1.3.0 in the Phase III release candidate. The change is additive: one top-level key, `relationships`, appended after `corrections`. It identifies `/api/v1/relationships` with its URL, schema (`stratellar-relationships/1`), contract version (1.0.0), a description, the twelve node types and the collection each is read from, the two served evidence classes, how its digests tie to the record index, how to detect change, and its limitations. No 1.2.0 key moves or changes, and the `corrections` array is unchanged because 1.3.0 corrects nothing. The values are literals in `lib/dataset-manifest.ts`, so the manifest still imports no derived-data module; `tests/api-integration-readiness.test.ts` holds them equal to `lib/public-relationships.ts` and to the served body. `lib/public-surface-allowlist.json` gains the ten `relationships.*` paths for the manifest only.

The same release candidate revised the shared licence block before the version change (founder-approved rights statement in `quotations`, two clarifications in `excludes`). That revision changes the manifest, `/api/export/dataset.json` and `/api/v1/relationships`; it adds no field-level licence marker and narrows no granted right.

## Acceptance fixtures

`tests/fixtures/lifecycle/` holds three synthetic releases, R1 to R3, built by `scripts/build-lifecycle-fixtures.ts`. Each release holds `lifecycle.json`, `record-index.json` and one file per collection under `records/`. The records are synthetic and describe no real measure.

`docs/engineering/graph/release-consumer.mjs` is an independent consumer that uses only Node built-ins. `tests/release-consumer.test.ts` runs it against the fixtures and shows that it can:

1. resolve current, merged, split, withdrawn and unknown ids;
2. compare two releases through their record-index digests;
3. tell a correction from a development by the bound annotation;
4. process a withdrawal: drop the record, keep the tombstone and repoint nothing;
5. carry a stored reference through a merge to the surviving record, and flag a reference to a split record with its list of successors;
6. read a control's status on a past date, with `until` inclusive;
7. recompute every record, collection and corpus digest, resolve every source reference to a record or a tombstone, and reject a tampered record or index.

The registry is not digested, so the consumer also checks it against the records: a withdrawal, merge or split of an id the release still serves fails (`tombstone_for_present_id`), and such an entry never drops a record from the store. A successor must resolve. A collection the previous index listed and the next one drops is reported (`collection_missing`, and `collectionRemoved` in the comparison). The consumer binds annotations by the same rule as the release check, including the exact field match for a single entry, and flags `annotation_mismatch`. Its regression tests cover each of these cases.

The consumer reimplements canonical JSON and the digest rules without importing repository code, so a change to either rule fails its tests.
