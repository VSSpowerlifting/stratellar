# Corpus comparison tool (release review)

A local, read-only tool that compares two pinned revisions of the SMPT corpus and
answers three questions for a maintainer:

1. What changed in the underlying policy, financing or industrial evidence?
2. What did SMPT add or correct about earlier events?
3. Where can a reader inspect the evidence behind each change?

The existing checks answer different questions. `audit:production-parity`
compares production with the checked-out repository, and the F5 cutoff-impact
audit lists dated cells that a proposed cutoff would cross. Neither compares two
revisions by meaning.

It writes a machine-readable diff (`corpus-diff.json`) and a self-contained HTML
preview (`corpus-diff.html`) that opens from disk with no network access.

```bash
npm run review:corpus-diff -- --from 6c2f3fc --to e5f3c0e --out research/corpus-comparisons/2026-11-08_6c2f3fc__2026-11-12_e5f3c0e
```

`--out` defaults to `.corpus-review/<from>-to-<to>/` (git-ignored). `--no-steps`
skips the per-revision breakdown. Exit status is 0 when the comparison ran
(whatever it found) and 2 when it could not run.

## What the tool reads

- **The published corpus at each revision.** The tool extracts `lib/`, `data/`,
  `tsconfig.json` and `package.json` from Git with `git archive` into a temporary
  directory outside the repository. It then runs that revision's own
  `buildDataset()` (the payload behind `/api/export/dataset.json`) and that
  revision's own CSV builders for controls, financing and designations. It reads
  `site` from that revision's own `lib/site.ts` module, so the cutoff fields
  (`lastUpdated`, `legalStatusAsOf`, `revisedOn`) are the values the revision
  actually published.
- **An integrity check on every snapshot.** The record collections returned by
  `buildDataset()` are compared with `git show <rev>:data/seed/<file>.json`
  (count, id set and content). A snapshot that loaded the wrong seed fails the
  run. The seed tree hash (`git rev-parse <rev>:data/seed`) is recorded.
- **Not compared:** the separate market-data layer (`data/markets`, hard rule 8),
  the watchlist (a monitoring input, not a corpus claim), private candidates and
  review queues (not in Git), and code outside the export path. Changed paths in
  those areas are listed as "not compared" so an empty report never implies that
  nothing else changed.
- Historical code runs against the current checkout's `node_modules`, not each
  revision's lockfile. The export path imports no npm packages, and the
  integrity check would catch a divergent load.

## Clocks and status rules

Each snapshot keeps two clocks:

- **Research clock:** `lastUpdated`, the curated corpus cutoff. Financing,
  milestones and designations are read on it.
- **Legal clock:** `legalStatusAsOf` where the revision defines it, otherwise
  `lastUpdated`. The report marks the fallback. Control status is read on it.

The tool applies the repository's as-of rules (`lib/capital-control.ts`) on each
snapshot's own clocks: the control entry in effect on the date (a later-dated
entry is scheduled, never current; an undated entry follows an earlier dated
one); the financial status evidenced by the date (stated date, else source
publication date, else SMPT's review or access date, as `financialStatusEvidence`
does). It also records what each revision's own export published as current, so
a change of presentation rule is visible separately (8 November: last recorded
entry; 12 November: entry in effect on the legal-status date).

Every status change is attributed by counterfactual: the old record read on the
new clock separates a change caused by the clock crossing a recorded date from a
change caused by new data. A status that changes with no record change is
reported as caused only by the cutoff moving.

## Classification

- **New development:** an added instrument whose publication (issue) date is
  after the previous revision's curated cutoff.
- **Newly catalogued:** an added record whose instrument was published on or
  before the previous cutoff. An instrument issued before the cutoff but
  effective after it counts as catalogued, with any clock effect reported on
  top.
- Status entries are classified by their own date. Histories are aligned by
  content (longest common subsequence), so an inserted entry does not make later
  entries look changed.
- A missing publication date is reported as unknown and flagged. SMPT's own
  access date never decides whether something is new.
- **Removal:** a record absent from the newer corpus is a database change. The
  snapshots do not show a government action ending it. Identical content under a
  new id is flagged as a possible re-identification.
- **Revision without a new citation:** a changed field whose record cites no
  source added in the same comparison. The difference is shown and flagged for
  review, with a higher flag when the edit touches digits, dates, negation,
  original-language text or quoted text.
- **Formatting:** key order, set-like array order and `null` versus an absent key
  are ignored and counted in an appendix. Text inside strings is never
  normalized; a whitespace-only edit is listed as such, at low priority.

## Preview layout: two sketches and the choice

### Sketch A: question-led briefing (chosen)

Wireframe; the figures follow the 8 to 12 November comparison.

```text
┌ SMPT corpus comparison ─────────────────────────────────────────────┐
│ From 6c2f3fc (8 Nov)  →  To e5f3c0e (12 Nov)                        │
│ Corpus clocks        before            after                        │
│   curated cutoff     8 Nov 2026        12 Nov 2026                  │
│   legal-status date  (cutoff used)     12 Nov 2026                  │
│   control status     last entry        in effect on legal date      │
├─────────────────────────────────────────────────────────────────────┤
│ 1 new development · 1 newly catalogued · 2 wording groups · 0 removed│
├ 1  What changed in policy, financing or industrial evidence ────────┤
│ [NEW DEVELOPMENT] Issued 9 Nov 2026 · Effective 11 Nov 2026         │
│   Suspension of 25 export-control clauses continued to 10 Jan 2027      │
│   18 already recorded · 7 newly catalogued (see item 2)    ▸ records │
├ 2  What SMPT added or corrected about earlier events ───────────────┤
│ [NEWLY CATALOGUED] Issued 9 Oct 2025 · Never in force               │
│   China export licensing on superhard-material items (7 clauses)    │
│   Current status comes from the continuation (item 1)      ▸ records │
│ [WORDING · REVIEW] 6 existing event descriptions revised   ▸ diffs   │
├ 3  Clocks and rules · 4  Cross-checks and scope ────────────────────┤
└─────────────────────────────────────────────────────────────────────┘
```

Each item is a `<details>` card. Its face carries the classification, the
world dates (issued, effective, occurred) and the corpus date (catalogued in
which revision). Expanding it shows each record's prior and new values, the
status history alignment, and every source with its link, locator and
publication date.

### Sketch B: record ledger by collection

```text
┌ Events (+2 ~6) │ Controls (+8 ~19) │ Sources (+2) │ Financing (0) │ … ┐
│ id                              change   field          before → after │
│ ctl-cn-56-2025-customs-…        changed  statusHistory  2 → 3 entries  │
│ ctl-cn-superhard-2025-55-2c902-a added   —              —              │
│ … 25 more rows                                                         │
└────────────────────────────────────────────────────────────────────────┘
```

Complete and familiar, but it spreads one government action across four tabs
(an event, a source, one new row, 19 changed rows) and puts the newly catalogued
superhard clauses in the same table as the continuation that changed their
status. The reader has to rebuild the story from ids.

### Decision

Sketch A. It answers the three questions in reading order, puts the
continuation and the newly catalogued superhard clauses in visibly different
groups with their issue, effective and catalogued dates on the card face, and
lets the reader understand the release without knowing either announcement
number. Sketch B's completeness survives as the per-collection count strip and
the record panels inside each item.

## Files

- `scripts/review-corpus-diff.ts`: the command.
- `scripts/corpus-review/snapshot.ts` and `emit-snapshot.mts`: materialize one
  revision's published corpus and check it against that revision's seed.
- `scripts/corpus-review/rules.ts`: as-of status rules on a snapshot's own clocks.
- `scripts/corpus-review/normalize.ts`: canonical forms and word-level text diffs.
- `scripts/corpus-review/engine.ts`: record and field diffs, counterfactual
  status attribution, classification, grouping into items, per-revision steps.
- `scripts/corpus-review/render-html.ts` and `describe.ts`: the preview.
- `tests/corpus-diff.test.ts`: focused cases and three real-history checks
  (skipped when the pinned commits are absent).

The first real use, with its reconciliation and handoff, is
[corpus-comparison-2026-11-08-to-2026-11-12.md](corpus-comparison-2026-11-08-to-2026-11-12.md).
