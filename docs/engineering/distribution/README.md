# Commercial distribution infrastructure (Phase II-B, internal)

Stratellar publishes its source-linked record on the website and through a keyless public API under CC BY 4.0. Phase II-B adds the machinery for a second channel: versioned data packages that a written agreement entitles a named recipient to receive, built from the same canonical record plus intelligence that never enters the public repository. The website remains the showroom and the API and datasets remain the channels. Nothing in this phase changes a public response, a licence or the public record.

The work answers one engineering question. Can Stratellar hand a licensee a richer, scoped and verifiable package without any of the restricted material, or any trace of it, reaching the public site, the public API, the public repository or a lower-tier package? The design below answers yes for the synthetic material it was tested on, and states where that answer depends on operating discipline rather than code.

| File | Role |
| --- | --- |
| `lib/distribution-contract.ts` | The shared, pure vocabulary: categories and their order, the five rights dimensions, package scope, path-rule lookup and the synthetic markers. Public and private code both import it. |
| `lib/distribution-policy.ts` | The public seed's field classification, now with nested-path rules, and the founder-review flags. |
| `lib/public-surface.ts`, `scripts/distribution-check.ts` | The public-surface gate (`npm run distribution:check`): every public API body, CSV header, the search index, the sitemap and the JSON-LD, checked against an allowlist and the public id set. |
| `lib/private/` | The private layer: corpus loader, projection, graph projection, package builder, filesystem guard. Only scripts and tests import it. |
| `scripts/build-package.ts`, `scripts/verify-package.ts` | `npm run package:build` and `npm run package:verify`. |
| `scripts/build-distribution-fixtures.ts`, `tests/fixtures/distribution/` | The synthetic contract fixtures (`npm run fixtures:distribution`). |
| [`package-consumer.mjs`](package-consumer.mjs) | An independent consumer that uses only Node built-ins. |
| `scripts/scan-build-artifacts.ts` | Scans a build directory for any private id or canary text (`npm run scan:build`). |
| [`implementation-contract.md`](implementation-contract.md) | The engineering contract the implementation follows. |
| [`phase-ii-c-decisions.md`](phase-ii-c-decisions.md) | Decisions this phase leaves to Phase II-C, the information-rights phase. |

## Five rights, kept apart

A single "restricted" flag would collapse questions that have different owners and different answers. The distribution layer therefore records five dimensions and never derives one from another.

**Distribution eligibility** says which audience may receive a piece of material: `open` (public, CC BY 4.0), `public_evaluation` (shown to evaluators under separate terms), `commercial` (licensees under a written agreement) and `private_ip` (internal work product, never distributed). The categories nest: each reaches every audience the next one reaches, plus one more. A field can carry a stricter category than its record, never a looser one. Field rules use a fixed path grammar (`a.b`, `a[].b`), and a rule must name a field the record actually has, so a misspelt rule cannot silently leave a field at its record's category.

**Editorial approval** is the review block already used by the lifecycle registry. A private record is distributable only once a maintainer has approved it. When a record was prepared with AI assistance or by an automated process, the approval must name an approver distinct from the preparer. Such a record must also name its preparer, and the approver's name is compared word by word with the preparer's, so a near copy such as `Claude (approver)` is refused. The code checks that approval was recorded separately from preparation. It is a consistency check, not authentication: it cannot prove that a person gave the approval, which is why approval remains a human release step.

**Intellectual-property basis** and **source terms** are working codes (`stratellar_compilation`, `third_party_source`, `subscription_source` and so on). They let a package report what it contains. Their legal meaning, and any terms an agreement attaches to them, are Phase II-C decisions.

**Dataset licence** is a reference, not a term: `CC-BY-4.0` for open material and `stratellar-written-agreement` for everything else. No licence text is created here.

A recipient's permission is not a property of any record. It is the package's scope, a separate file kept with the agreement, so one canonical corpus serves every recipient without a duplicate database per customer.

## Three boundaries

**The public seed is public.** `data/seed` lives in a public Git repository, so every field in it is `open` whatever a policy table might claim. `npm run validate` rejects a seed field, or a nested path within one, classed as anything else. The nested-path rules exist so that a future restriction on a sub-field cannot silently inherit an `open` parent.

**Restricted intelligence lives outside the repository.** The private corpus is a directory named by `STRATELLAR_PRIVATE_CORPUS_DIR`. The loader resolves it through symlinks and refuses it when it sits inside the working tree or inside the main checkout that holds the worktrees. `data/candidates/` is git-ignored but physically inside the repository, so it is not acceptable storage for restricted intelligence or for future structured-research (SRE) candidates. No public module imports the private layer: a test walks the import graph from every public root, including the build and validation scripts, and fails on any edge into `lib/private/`, type-only imports included.

**Packages are built outside the repository.** The package builder writes only to an absolute directory that resolves outside both repository roots, `public/`, `.next/` and the corpus directory. It refuses a path that passes through a symlink, compares paths by their real on-disk spelling so a case variant cannot slip past, and refuses a target that contains a repository. It builds into a fresh temporary sibling, checks the parent again just before renaming the result into place, and never replaces anything but an earlier package: a directory holding any file the package manifest does not list is refused even when `--replace` is given, and an earlier package is replaced only when `--replace` is.

## Projection

A package is a projection of the merged corpus (public seed plus private corpus) for one audience and one scope. The projection distinguishes two reasons a record is absent.

A **withheld** record is ineligible for the audience: its category does not reach the audience, its review is not approved, or it depends on a withheld record. References to withheld records are removed, evidence that cites a withheld source is removed, and a record whose evidence was non-empty and is now empty is withheld in turn. The process repeats until nothing changes.

An **out-of-scope** record is eligible but not selected by the package's collection, material or jurisdiction filter. References to it stay exactly as they are and are listed in the manifest as external references, which the recipient resolves from the public API or an earlier package. Removing them would change the record, and the same id would then mean different content in the package and in the public API.

Public records are never narrowed. Every public record in any package carries the same digest that `/api/v1/record-index` publishes for it, so an id is stable across the website, the API, an open package and a commercial one.

A package for the public audience carries no private annotations: every record in it, public or private, is labelled `open` with IP basis `not_assessed`, and a public source may record only `public_web` or `not_assessed` terms. A withdrawal or merger tombstone of a private record is included only when the package's scope would have selected that record, so a narrow package does not list retired private ids from outside its scope.

After projection, a sweep checks every string in the output against the ids and canary text of everything withheld, and fails on a match. With a real corpus the sweep can match ids only: a withheld value is caught when it contains a withheld id, not when its prose reappears elsewhere. It is a last guard behind the projection rules, not a substitute for them. The manifest's coverage limitations are fixed statements for each audience and are never computed from the withheld set, so no package reveals how much was held back.

The graph is built from the projection, never filtered afterwards. Edges, adjacency, counts, citations and digests therefore derive only from material the audience may see. The public projection of the public seed plus any private corpus equals the public seed, and its graph digest, nodes and edges equal the public graph's, so the evidence-pathway parity established in Phase I holds unchanged. Only the envelope digest differs: a package graph names no public corpus envelope (`corpus: null`), because the package's own manifest carries the release digests.

## Packages

A package is a directory with a manifest (`stratellar-package/1`), one file of records per collection with each record's rights attached, the projected graph, the applicable lifecycle entries, a record index and, for a later release, a change file against the previous package. The manifest lists every file with its SHA-256, size and row count, and carries the projection and graph digests. Generation reads no clock: the release date comes from the package specification, and two builds of the same inputs are byte-identical. `npm run package:verify` recomputes every digest and rejects unknown files, unknown manifest keys, unknown categories and unknown licence references. It also checks each record's audiences against its category, recounts the manifest's rights totals from the records, and checks a change file against the manifest and record index.

These checks prove a package is consistent, not that it is the one delivered: anyone who rewrites a file and every digest above it produces a consistent package. The SHA-256 of `manifest.json` is therefore the trust anchor. The builder prints it; record it with the delivery, and verify against it with `npm run package:verify -- <dir> --expect-manifest-digest <sha256>`. A later release must name the same recipient and agreement references as the package it follows.

Synchronisation follows the public record index. A recipient compares record digests between two packages and reads the lifecycle entries to learn why an id left or changed, exactly as `docs/engineering/graph/releases.md` describes for public releases.

## Demonstration

The fixtures in `tests/fixtures/distribution/` are synthetic. Every restricted id contains `-syn-`, every restricted string carries `SYNTHETIC-RESTRICTED-CANARY`, and the approver is `synthetic-fixture-approver`. They describe no real organization, project, source, customer or agreement. From two synthetic corpora, a first state and a later one, the fixture script builds four packages: open, evaluation, commercial and the commercial package's next release, which carries a change file against the first.

```bash
npm run fixtures:distribution -- --out /absolute/directory/outside/the/repository
```

The packages are not committed. Each holds a full copy of the public corpus, and its digests change with every seed edit, so the tests build them in a temporary directory instead.

`package-consumer.mjs` reads those packages without importing any repository code. Its tests show an open projection beside a commercial one with additional synthetic intelligence, the rights and coverage metadata, ids and digests that agree with the public record index, relationship and evidence filtering, a lifecycle-driven update from the first commercial release to the second, deterministic regeneration, integrity verification with tamper rejection (including the delivered manifest digest, row order, required files, rights totals, change-file consistency and refusal of symlinks), rejection of unknown material and the absence of any restricted id or canary text in the open package. The demonstration proves the contract can be consumed. It is not evidence of any recipient's adoption.

## Public enforcement

`npm run distribution:check` runs every public API route handler, as the response baseline does, and walks each JSON body, CSV header and ZIP member against `lib/public-surface-allowlist.json`, a reviewed list of the paths each route may serve. It also walks the search index, the sitemap and the JSON-LD. It fails on a path the allowlist does not name, on an id-shaped string found nowhere in the public seed, the lifecycle registry or the market releases, and on any synthetic marker. A new served field therefore needs two visible changes: a classification that `npm run validate` accepts and an allowlist entry. Its tests inject each fault to show the gate can fail.

CI runs the gate, then copies the synthetic corpus to the runner's temporary directory, builds the site with `STRATELLAR_PRIVATE_CORPUS_DIR` pointing there and runs `npm run scan:build`, which reads every file under `.next` for the corpus path, every corpus id and the canary text. Production builds do not set the variable.

## Editorial metadata in public responses

The founder-review flags cover eight field names across twenty collection fields: `notes` and `note` (working notes), `intakeMode`, `lifecycle`, `lifecycleReview`, `reviewedAt` and `reviewedBy` (review bookkeeping) and `verificationStatus`. Grouped by purpose they form the six questions the brief refers to: working notes, intake mode, lifecycle state, lifecycle review, milestone review bookkeeping and verification status.

The recommendation is to keep all of them in every existing response and in the open package. They are already released under CC BY 4.0, and removing a served field is a breaking change for any consumer. Verification status and lifecycle state are product: they tell a user how far to trust a record and why it changed. Review dates and reviewers support the auditability the product thesis rests on. Working notes are the one field worth revisiting. They mix source caveats that belong to the record with drafting remarks that do not, and they are indexed by site search. The proposed course is a convention, recorded as a Phase II-C decision, that new notes carry only reader-relevant caveats, with internal remarks kept in the private corpus. That changes no released text and no response shape.

## Future structured research

Structured-research (SRE) candidates and other restricted intelligence fit the same layout: they belong in the private corpus with a pending review block, which keeps them out of every package until a maintainer approves them. A model may prepare a candidate. It never approves one, and an approval naming the preparer is refused. Phase II-B adds no SRE workflow and no AI dependency.
