# Phase II-B implementation contract (engineering working spec)

This file fixes the shared decisions that every Phase II-B workstream builds against. The reader-facing documentation lives in `README.md` beside it. If an implementation finds a contract here unworkable, it changes this file in the same commit and says why.

## Invariants

1. Every existing public response stays byte-identical: all 958 bodies from `scripts/public-response-baseline.ts`. No public route, page, component or loader is rewired.
2. `data/seed` is public. Every seed field stays `open`. Restricted material never enters the repository; only synthetic restricted fixtures (ids containing `-syn-`, text containing `SYNTHETIC-RESTRICTED-CANARY`) may be committed.
3. Public code never imports the private layer, not even `import type`. "Public code" means everything reachable through imports from `app/`, `components/`, `lib/data.ts`, `lib/export.ts`, `lib/search.ts`, `lib/record-index.ts`, `lib/dataset-manifest.ts`, `lib/distribution-contract.ts`, `lib/distribution-policy.ts`, `scripts/validate-data.ts`, `next.config.*` and every script the `build` npm script runs. The private layer is everything under `lib/private/`. A test walks the import graph (static `import`, `export … from`, dynamic `import()` and `require`) and fails on any edge into `lib/private/`. Shared vocabulary lives in the public, pure module `lib/distribution-contract.ts` (lead-owned, already written): categories and their order, `moreRestrictive`, `RightsAssignment`, `IpBasis`, `SourceTerms`, `LicenceRef`, `PackageScope`, `pathCovers` and `longestPrefixRule` (defined in `lib/field-paths.ts` and re-exported, so the policy module avoids an import cycle), `effectiveFieldCategory`, `categoryQualifies`, the synthetic markers and `PUBLIC_LOOKUP_COLLECTIONS`. Do not reimplement any of them.
4. Phase II-A guarantees hold: lifecycle registry rules, `npm run validate` graph integrity (399 F5 edges), `release:check --require-approved` in CI, corpus digest `7d37caae…`, graph digest `03b5fe48…`.
5. No clock reads in any generator. Dates come from inputs (`releasedOn` in the package spec, `site.lastUpdated`).
6. AI-generated or automated material never authorizes its own distribution: a private record is distributable only when its review is `approved` with a named `approvedBy`. When `preparedBy` is `ai_assisted` or `automated`, `approvedBy` must be non-empty and differ from the preparer label and from any preparer identity recorded on the record. Such records must record `preparerIdentity`, and the comparison is by name words, so an approver label that contains every word of the preparer's name (or only generic role words) is refused. The code checks that an approval is recorded separately from preparation; it cannot prove that a human made it. Synthetic fixtures name their approver `synthetic-fixture-approver`.
7. "Outside the repository" means outside both `git rev-parse --show-toplevel` and the directory that contains `git rev-parse --git-common-dir` (the main checkout, which contains `.claude/worktrees/`). Both the private corpus directory and package output directories must resolve (realpath) outside both. `data/candidates/` is inside the repository and is not acceptable storage for restricted intelligence or SRE material.

## Module map and ownership

| Workstream | Files (new unless marked) |
| --- | --- |
| A. Public enforcement | `lib/distribution-policy.ts` (extend), `lib/public-surface.ts`, `scripts/distribution-check.ts`, `tests/distribution-policy.test.ts` (extend), `tests/public-surface.test.ts`, `scripts/validate-data.ts` (extend the existing policy block only), `package.json` script `distribution:check` |
| B. Private corpus, projection, packaging | `lib/private/rights.ts`, `lib/private/corpus.ts`, `lib/private/projection.ts`, `lib/private/graph-projection.ts`, `lib/private/package.ts`, `lib/private/fs-guard.ts`, `scripts/build-package.ts`, `scripts/verify-package.ts`, `tests/private-*.test.ts`, `package.json` scripts `package:build`, `package:verify` |
| C. Fixtures, consumer, isolation | `tests/fixtures/distribution/**`, `scripts/build-distribution-fixtures.ts`, `docs/engineering/distribution/package-consumer.mjs`, `scripts/scan-build-artifacts.ts`, `tests/distribution-isolation.test.ts`, `tests/package-consumer.test.ts`, `.github/workflows/ci.yml` (Build step env + scan step only) |
| Lead | `lib/distribution-contract.ts`, all `package.json` script lines (already added), this file, `docs/engineering/distribution/README.md`, `docs/engineering/distribution/phase-ii-c-decisions.md`, `PROJECT_STATE.md`, integration |

`package.json` is lead-owned. Scripts already present: `distribution:check` → `scripts/distribution-check.ts`, `package:build` → `scripts/build-package.ts`, `package:verify` → `scripts/verify-package.ts`, `fixtures:distribution` → `scripts/build-distribution-fixtures.ts`, `scan:build` → `scripts/scan-build-artifacts.ts`. No workstream edits `package.json`. Do not modify `scripts/public-response-baseline.ts` (it is the instrument for the 958-response comparison).

## 1. Rights dimensions (`lib/private/rights.ts`, types re-exported where public code needs them)

Five dimensions, never merged into one field:

| Dimension | Where it lives | Values |
| --- | --- | --- |
| Distribution eligibility | `DistributionCategory` (existing) per record and per field path | `open`, `public_evaluation`, `commercial`, `private_ip` |
| Editorial approval | `review` on the private record (same shape as `lib/lifecycle.ts` `Review`) and, for public records, the existing seed fields | `pending_maintainer`, `approved` |
| Intellectual-property basis | `ipBasis` per record | `stratellar_compilation`, `stratellar_analysis`, `third_party_source`, `not_assessed` (codes only; their legal meaning is a Phase II-C decision) |
| Source restriction | `sourceTerms` per source record | `public_web`, `subscription_source`, `confidential_source`, `not_assessed` |
| Dataset licence | `licenceRef` per category in the package manifest | `CC-BY-4.0` for `open`; `stratellar-written-agreement` (an opaque reference, no terms) for the others |

Customer-specific permission is not a property of a record. It is the package spec's `scope`.

```ts
type RightsAssignment = {
  category: DistributionCategory;               // record-level eligibility
  fieldCategories?: Record<string, DistributionCategory>; // normalized path or path prefix -> category; may only narrow, never widen, the record category
  ipBasis: IpBasis;
  sourceTerms?: SourceTerms;                    // sources only
};
```

Field lookup for a private record: exact normalized path, else the longest `fieldCategories` key that is a path prefix (`a.b` covers `a.b.c` and `a.b[].c`), else the record category. The effective category of a field is the more restrictive of the field rule and the record category (order: open < public_evaluation < commercial < private_ip). An unknown category value fails closed.

## 2. Public seed policy (workstream A)

- Keep top-level classification and add `SEED_PATH_POLICY: Record<collection, Record<normalizedPath, FieldRule>>` for nested overrides. Lookup: exact path, then longest path prefix, then top-level key, then `SHARED`. Today every nested override is `open`; the mechanism exists so a future nested restriction cannot be inherited silently from an `open` parent.
- `checkSeedPolicy` additionally fails when any nested rule in `SEED_PATH_POLICY` names a non-open category (seed is public) and warns when an override path matches no seed path.
- `lib/public-surface.ts`: a declared allowlist of the field paths each public JSON route may serve, derived from `SEED_FIELD_POLICY` (record bodies) plus an explicit `ENVELOPE_PATHS` / `DERIVED_PATHS` table for envelopes and derived summaries, and the CSV header lists. `checkPublicSurface(responses)` walks every JSON body and CSV header and fails on: (a) a path not in the allowlist for that route pattern, (b) an id-shaped string (`ID_TOKEN` grammar used by reference coverage, plus any token containing `-syn-`) that is neither a public seed id nor a public lifecycle-retired id, (c) any occurrence of `SYNTHETIC-RESTRICTED-CANARY`. It invokes the route handlers itself, with the same approach as `scripts/public-response-baseline.ts` (copy the approach; do not modify that script), collecting `{url, status, contentType, body}`. Because the 958 responses cover API routes only, it also walks `buildSearchIndex()` (`lib/search.ts`), the sitemap (`app/sitemap.ts`) and the JSON-LD builders in `lib/structured-data.ts` directly, applying checks (b) and (c). The known-id set for (b) is built from every public collection, including ones the record index omits (watchlist, framing `fc-` ids, material slugs, jurisdiction codes, market series ids) plus lifecycle-retired ids. Dry-run the check against the current output first: it must pass on clean output without loosening; if a clean value trips it, refine the id grammar or the known-id set and record why.
- `npm run distribution:check` runs it over all 958 responses and exits non-zero on any finding. It also runs inside `npm test` via `tests/public-surface.test.ts`, which adds negative cases (an injected unknown path, an injected `org-syn-…` id, the canary) to prove it can fail.
- The six founder-review fields keep their current classification (`open`) and gain a recorded recommendation (see the README); no served field is removed.

## 3. Private corpus (`lib/private/corpus.ts`)

Directory layout (`STRATELLAR_PRIVATE_CORPUS_DIR`):

```
corpus.json        { "schema": "stratellar-private-corpus/1", "corpusId": "...", "collections": { "<collectionKey>": [records] } }
rights.json        { "schema": "stratellar-private-rights/1", "public": { "<collection>/<id>": RightsAssignment }, "private": { "<collection>/<id>": RightsAssignment } }
review.json        { "schema": "stratellar-private-review/1", "records": { "<collection>/<id>": Review } }
lifecycle.json     same schema as data/lifecycle/registry.json, entries for private ids only
```

- Collection keys are the record-index keys (`events`, `sources`, `organizations`, `projects`, …, as in `RELEASE_COLLECTIONS`).
- Public records need no `rights.json` entry: they are `open`, `ipBasis: "not_assessed"` unless overridden. A `public` entry may only add `ipBasis`/`sourceTerms`; it can never narrow a public record (narrowing public material is meaningless).
- `loadPrivateCorpus({ dir?, repoRoot, allowSyntheticFixture? })`:
  - `dir` defaults to `process.env.STRATELLAR_PRIVATE_CORPUS_DIR`; unset → typed error `private_corpus_not_configured`.
  - Must be absolute. Resolve with `realpathSync`. Refuse if the resolved path is inside (or equals) either repository root of invariant 7, unless `allowSyntheticFixture` is true **and** the resolved path is inside `tests/fixtures/distribution/` **and** every private id contains `-syn-`.
  - Refuse any file in the directory that is a symlink (`lstat`), and any file whose realpath leaves the directory.
  - Validate: schemas; every private record has a `rights.json` `private` entry and a `review.json` entry; category of a private record is never `open` (open material belongs in the public seed); private ids do not collide with public ids or with ids retired in either registry; private ids match the collection's id prefix grammar; references from private records resolve to a public or private record (or are reported); private lifecycle entries validate with `validateLifecycleRegistry` against the merged corpus; unknown fields fail closed only at projection (rights decide), but unknown top-level files in the directory are ignored.
  - Error messages name the collection and the private id; they are for the operator and never reach public output (nothing public calls this loader).
- The loader never writes. It never runs during `next build` (invariant 3).

## 4. Projection (`lib/private/projection.ts`)

```ts
type PackageScope = {
  audience: "public" | "evaluation" | "licensee";            // "internal" is not packaged
  categories: DistributionCategory[];                         // must each reach the audience
  collections?: string[];                                     // default: all
  materialIds?: string[]; jurisdictionCodes?: string[];       // record filters where the record carries them
};
projectCorpus(merged, scope) => { collections, lifecycle, excluded /* operator report only */, digests }
```

Two different reasons keep a record out of a package, and they are handled differently:

- **Withheld**: the record is not eligible for this audience (category, review, or a dependency on a withheld record). References to withheld records are removed.
- **Out of scope**: the record is eligible, but the package's `collections`/`materialIds`/`jurisdictionCodes` filter does not select it. References to out-of-scope records are **kept unchanged**: removing them would change the record's content and digest, so the same id would mean different content in the package than in the public API. The package manifest lists such references as `externalReferences` (ids the recipient resolves from the public API or an earlier package). Public lookup collections (`PUBLIC_LOOKUP_COLLECTIONS`) and all open public records are always resolvable.

Rules, applied in this order and repeated to a fixed point:

1. Record eligibility: record category reaches the audience and is in `scope.categories`; review approved (public seed records are treated as approved).
2. Field eligibility: drop every leaf whose effective category does not qualify. An object or array emptied by this is dropped as a whole key; a required identity field (`id`) can never be restricted (loader rejects).
3. Reference closure over withheld records only: use `referenceFields` from `lib/intelligence-graph.ts` (the graph's own definition) plus the reference-coverage table. A reference to a withheld record is removed from arrays; if it is a scalar reference, the record is withheld with reason `depends_on_withheld`. `evidence[]`/`statusHistory[]` entries citing a withheld source are removed; a record whose evidence was non-empty before projection and is empty after is withheld (`unsupported_after_projection`). Records with no evidence field, and source records themselves, are unaffected by this rule.
4. Scope selection: of the eligible records, keep those the scope selects.
5. Lifecycle: include a lifecycle entry only if every id it names is in the projection or is a tombstone of a record of the same audience class; successor mappings to withheld ids are removed and the entry is excluded rather than rewritten.
6. Leak sweep (`assertNoLeak(projection, forbiddenTokens)`): every string leaf of the output (records, lifecycle, manifest) is checked against the ids and canary-bearing values of everything excluded; any hit throws. This runs on every projection, including the public one.

Fingerprints: `projectionDigest = sha256("stratellar-projection/1|" + audience + "|" + scopeDigest + "\n" + per-collection digests)` where collection digests reuse `recordDigest`/`canonicalJson` from `lib/record-index.ts` over the projected records only. No digest of the private corpus or of excluded records ever appears in an output.

The public projection of (public seed + any private corpus) must be deep-equal to the public seed, and its graph digest must equal the public graph digest. Every record in any projection that is also a public record must have the same `recordDigest` as `/api/v1/record-index` publishes for that id (public records are never narrowed). This is the core no-indirect-leak test.

## 5. Graph projection (`lib/private/graph-projection.ts`)

Project first, then build: `buildIntelligenceGraph(projectedInputs)`. Endpoints, adjacency, counts, coverage and digests therefore derive only from eligible records. F5 parity applies to the public projection only (private records are not part of the F5 corpus). Tests assert: no edge endpoint, citation, source locator or count in a projection refers to an excluded id; the public projection graph digest equals `03b5fe48…`.

## 6. Package (`lib/private/package.ts`, `scripts/build-package.ts`, `scripts/verify-package.ts`)

Spec (`stratellar-package-spec/1`, a JSON file kept with the agreement, outside the repo; a synthetic one is a fixture):

```json
{ "schema": "stratellar-package-spec/1", "packageId": "pkg-syn-…", "recipientRef": "opaque code, no name", "agreementRef": "opaque code",
  "releasedOn": "YYYY-MM-DD", "packageVersion": "1.0.0", "scope": PackageScope, "previousPackage": optional { "packageId", "projectionDigest" } }
```

Output directory (deterministic; `stableJson` = two-space JSON plus trailing newline, keys sorted via `canonicalJson` order):

```
manifest.json        schema "stratellar-package/1": packageId, packageVersion, releasedOn, recipientRef, agreementRef, audience, categories,
                     rights { categories: { <category>: { licenceRef, audiences } }, ipBasisCounts, sourceTermsCounts },
                     release { publicCorpusDigest, publicManifestVersion, recordIndexVersion, graphSchema },
                     coverage { collections: { <key>: { records } }, limitations: [static statements fixed per audience; never computed from the withheld set, so no count of withheld material appears] }, externalReferences: { <collection>: [ids] },
                     lifecycle { entries, previousPackage }, projectionDigest, graphDigest,
                     files: { "<relative path>": { sha256, bytes, rows? } }
records/<collection>.json   projected records, sorted by id, each carrying `_rights` { category, ipBasis, sourceTerms? }
graph.json           projected graph (nodes, edges) as buildIntelligenceGraph produces it
lifecycle.json       projected lifecycle entries
record-index.json    { "<collection>": { "<id>": recordDigest } } over the projected records (without `_rights`)
changes.json         when previousPackage is given: added / removed (with lifecycle reason) / modified ids against that package's record-index (read from a path passed on the command line)
```

`files` lists every file except `manifest.json`; `manifestDigest` (sha256 of manifest bytes) is printed by the builder and recorded by the operator. Synchronisation uses `record-index.json` plus `lifecycle.json`, matching the public record-index semantics.

Output safety (`lib/private/fs-guard.ts`): the output path must be absolute; resolve the nearest existing ancestor with `realpathSync`; refuse if inside the repo root, inside `public/`, `.next/`, or the private corpus dir; refuse if the target exists and is not an empty directory or a previous package directory (identified by its `manifest.json` schema) and `--replace` is not given; refuse if any existing component of the path is a symlink; build into a fresh sibling temp directory created with `mkdtempSync`, write each file with flag `wx`, then `renameSync` into place. The synthetic fixture generator is the one caller allowed to write inside the repo, and only under `tests/fixtures/distribution/packages/`, with an explicit flag and synthetic-only corpus.

`verifyPackage(dir, { expectManifestDigest })`: recompute every file digest and row count, re-derive `projectionDigest`, check `graphDigest`, reject unknown files, unknown manifest keys, unknown categories or licence refs; check each record's `audiences` against its category, recompute `ipBasisCounts` and `sourceTermsCounts`, and check `changes.json` against the manifest's `previousPackage` and the record index. Internal consistency does not prove provenance, so the manifest digest recorded at delivery is the trust anchor (`--expect-manifest-digest`).

## 7. Contract fixtures and consumer (workstream C)

- `tests/fixtures/distribution/private-corpus/`: synthetic corpus covering, at minimum: a commercial organization and project (`org-syn-…`, `prj-syn-…`); a commercial source cited by a commercial edge; a commercial-only field path on an otherwise public_evaluation record; a public_evaluation record; a private_ip record; a pending-review record prepared by `automated`; a private merged lifecycle entry; a private record that references a public record (allowed) and one that would make a public count change if it leaked.
- `tests/fixtures/distribution/specs/`: `open.json` (audience public, categories [open], scoped to one material), `commercial.json` (licensee, [open, commercial], same scope plus the synthetic commercial coverage), `commercial-v2.json` (a second release with one synthetic merge and one change, `previousPackage` set).
- `tests/fixtures/distribution/packages/{open,commercial,commercial-v2}/`: generated by `scripts/build-distribution-fixtures.ts`; a test regenerates into a temp dir and requires byte equality.
- `docs/engineering/distribution/package-consumer.mjs`: Node built-ins only, imports nothing from the repository. Verifies checksums and digests, resolves every reference inside the package, honours `_rights`, rejects unknown files/keys/categories/licence refs, applies `changes.json` + `lifecycle.json` to move from v1 to v2, and reports stable ids shared by `open` and `commercial`.
- `scripts/scan-build-artifacts.ts --dir <dir> --corpus <corpus-dir>` (`npm run scan:build`): scans every file under `.next` (text and binary, as latin1) for every private id and canary-bearing value of the given corpus; exits non-zero on any hit.
- CI: the existing Build step sets `STRATELLAR_PRIVATE_CORPUS_DIR` to a copy of the synthetic corpus in `$RUNNER_TEMP`; a following step runs the artifact scan. Vercel production builds do not set the variable.

## 8. Out of scope

New public routes or graph endpoints; any change to an existing public response; licences; customer accounts, auth, billing, portals; SRE; new intelligence; real customer, agreement or private content.

## Deviations recorded during implementation

- **Public-surface allowlist.** Section 5 proposed deriving the allowlist from `SEED_FIELD_POLICY` plus hand-written `ENVELOPE_PATHS` and `DERIVED_PATHS` tables. The implementation instead commits one reviewed snapshot, `lib/public-surface-allowlist.json` (schema `stratellar-public-surface/1`), proposed from current output by `npm run distribution:check -- --propose`. The two controls stay separate: `npm run validate` requires every seed field and nested path to be classified, and `npm run distribution:check` requires every served path, CSV header and ZIP member to appear in the snapshot. A new served field therefore needs both a classification and a visible allowlist diff. The snapshot was reviewed against the clean output; it is not regenerated by any gate.
- **Known-id set.** Built from every id-shaped token in any string of `data/seed`, `data/lifecycle/registry.json` and the market-data releases, rather than from named collections. This covers retired ids, cross-references and ids quoted in notes without a per-collection list.
- **Fixture packages are built, not committed.** Section 7 implied committed demonstration packages. Each package is a full copy of the public corpus (about 3.7 MB) whose digests move with every seed edit, so committed copies would go stale on the next data change. `scripts/build-distribution-fixtures.ts` builds them from the committed synthetic corpora and specs; the tests build them in a temporary directory. The second commercial release's `previousPackage` is filled in at build time from the first package's manifest.
- **Package graph envelope.** A package graph sets `corpus: null`, so its envelope digest differs from the public graph's. Its `graphDigest`, nodes and edges equal the public graph's for the open projection, which is what F5 parity requires.
- **Fixture specs.** The specs set no material or jurisdiction scope, unlike the single-material `open.json` sketched in Section 7, so the open package can be compared whole with the public corpus and graph (F5 parity). Scope filtering and external references are covered by the private-layer unit tests. The commercial specs list `[open, public_evaluation, commercial]`, because the licensee audience receives every category below it.
- **Evaluation fixture.** `tests/fixtures/distribution/specs/evaluation.json` adds an evaluation-audience package so that field-level withholding (`fieldCategories`) and the dependency rule are demonstrated on a package, not only in unit tests.
- **Output guard tightened after review.** Paths are compared by `realpathSync.native`, so a case variant of a repository path is refused on a case-insensitive volume. A target that contains a repository root is refused. `--replace` replaces only a directory that is exactly a package (a manifest with the package schema and only the files it lists); any other non-empty directory is refused as `target_not_a_package`. The parent is re-checked for symlinks and identity before the temporary directory is created and again before the rename.
- **Field-rule grammar and coverage.** `fieldCategories` keys must match `name(.name|[])*`, and on a current private record each key must cover at least one field the record has.
- **Public-audience rights.** A public-audience package labels every record `open` / `not_assessed`, ignoring private annotations on public records; a public record's `sourceTerms` annotation may only be `public_web` or `not_assessed`.
- **Tombstone scope.** A private record's withdrawal or merger tombstone is included only when its category qualifies and the package's scope selects its collection with no material or jurisdiction filter.
- **Release continuity.** A package built against a previous package must name the same `recipientRef` and `agreementRef`.
- **Leak-sweep limit.** With a real corpus the sweep matches withheld ids; values are matched only when they carry the synthetic canary. The projection rules, not the sweep, are the primary control.
