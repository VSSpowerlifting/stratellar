# Corpus comparison: 8 November to 12 November 2026 (reconciliation and handoff)

Local, read-only release review. Nothing here changes seed data, cutoffs,
exports, routes or monitoring. Nothing is committed.

## Reproduce

```bash
npm ci
```

```bash
npm run review:corpus-diff -- --from 6c2f3fc --to e5f3c0e --out research/corpus-comparisons/2026-11-08_6c2f3fc__2026-11-12_e5f3c0e
```

```bash
npm run review:corpus-diff -- --from 1073d69 --to 263b0d4 --out research/corpus-comparisons/negative-control_1073d69__263b0d4
```

Each run writes `corpus-diff.json` and `corpus-diff.html`. Two consecutive runs of
both commands produced byte-identical files (SHA-256, 14 November 2026):

| File | SHA-256 |
| --- | --- |
| Nov 8 → Nov 12 `corpus-diff.json` | `6c9bf0c81a90bac89d06b49c26d7838dc082fd7453de6e987fab78977b920807` |
| Nov 8 → Nov 12 `corpus-diff.html` | `c34dd67bc64203741e002df89864ce7438dc0b08bf5697cc74b984d86392c889` |
| Negative control `corpus-diff.json` | `c9b4e91acfdfa5e6eb7e373b6479d4d5da5f7574f9a683922dfb8fe2ae24f4ea` |
| Negative control `corpus-diff.html` | `c8e6f0fd9e5f494d8fd03ef98d93b28a618e6d7d86fbb6fcc239c582db5ea970` |

## The two snapshots

| | 6c2f3fc (8 Nov) | e5f3c0e (12 Nov, #259) |
| --- | --- | --- |
| Commit | Publish the Phase III reviewed milestones | Research: primary-source adjudication for MOFCOM No. 55 |
| `site.lastUpdated` | 2026-11-08 | 2026-11-12 |
| `site.legalStatusAsOf` | not defined (cutoff used) | 2026-11-12 |
| `site.revisedOn` | not defined | 2026-11-12 |
| Control status exported as current | last recorded entry | entry in effect on the legal-status date |

Both commits are ancestors of `main` (c1547fe). The values above were read from
each revision's own `lib/site.ts` module. Each snapshot's published records equal
`git show <rev>:data/seed/*` (all integrity checks pass). On 8 November no
control entry was dated after the cutoff, so the last-entry rule and an as-of
reading agree for all 45 rows. On 12 November the export's as-of rule matches
the tool's reading for all 53 rows.

## What a reader sees (four items)

1. **New development.** China continued the suspension of 25 export-control
   clauses to 10 January 2027. Issued 9 Nov 2026, effective 11 Nov 2026,
   recorded in 9956a45 (#231). Its status moved into effect in e5f3c0e (#259),
   when the legal-status date passed 11 November. 18 of the clauses were already
   recorded as suspended to 10 Nov 2026; 7 are newly catalogued (item 2). The
   earlier suspension row now runs to 10 Jan 2027, and one new row records the
   continuation. Without the new entries, the 18 clauses' recorded suspension
   would have ended on 10 Nov 2026 with nothing later recorded.
2. **Newly catalogued.** China's export licensing and customs enforcement on
   superhard-material items, issued 9 Oct 2025 (7 clauses, 1 event, 1 framing
   quotation, 1 source). Recorded in e5f3c0e (#259). Scheduled to start 8 Nov
   2025, suspended from 7 Nov 2025, never recorded as in force. Its current
   status (suspended to 10 Jan 2027) comes from the item 1 instrument; the card
   says so and links to it.
3. **Wording revised** on 6 existing events: titles, summaries and significance
   text now mention the continuation. No new citation is on those records, so
   they are flagged for review.
4. **Wording revised** on the lithium material page (status summary).

Financing (109 rows), milestones (8), projects, organizations, programmes and
designations are unchanged. 137 published derived-summary figures moved with
these changes; they are listed as a cross-check, not as findings.

Both items 1 and 2 read without either announcement number: the headlines are
built from the issuer, item scope, dates and status trajectory, and the
numbers appear only in the record details.

## Reconciliation

| Check | Expected (source) | Tool | Result |
| --- | --- | --- | --- |
| Raw seed diff 6c2f3fc→e5f3c0e | controls +8 ~19; events +2 ~6; framing +1; sources +2; materials ~6; jurisdictions ~1 | identical counts, 45 records | Match |
| #259 admission | 1 event, 1 source, 1 framing claim, 7 controls (6 licensing + 1 customs), China inverse link | step e5f3c0e: 10 added, 1 modified (jurisdiction China) | Match |
| #259 "continuation reflected in the legal-as-of date" | status change with no record change | step e5f3c0e: 20 controls move only because the legal clock went 9 → 12 Nov (continuation row scheduled → in force; 19 rows into the new window) | Match |
| #231 (9956a45) | continuation event, source and row; 18 clause rows + umbrella gain an entry; 6 material links | step 9956a45: 3 added, 32 modified (19 controls, 6 events, 6 materials, 1 jurisdiction) | Match |
| #258, #260 | touched `lib/site.ts` | navigation only; no published change | Match (they changed no seed) |
| 6c2f3fc vs d5b59bb (#227 merge) | branch head vs merge | identical corpus | Match |
| 21 rows with a stated end in Nov–Dec 2026 on 8 Nov | 19 changed | other 2 (`ctl-cn-us-2024-*`) end 27 Nov, after both cutoffs | Match |
| F5 cutoff-impact audit on the 6c2f3fc seed, 2026-11-08 → 2026-11-12 | dated cells the cutoff move crosses | audit: 19 `statusHistory.until` cells, all 2026-11-10; tool: the same 19 control rows read as "stated end passed" on 12 Nov; the audit's 2 future interval ends are the 27 Nov rows | Match |
| Undated financing entries evidenced inside 8–12 Nov | none expected | 0 financing status changes; export and as-of agree on 109/109 rows at both dates | Match |
| Negative control 1073d69→263b0d4 | empty corpus comparison | 0 records, 0 items, clocks unchanged; 11 code, page and document files listed as not compared (1 in `lib/`) | Match |

Not compared, listed in the report: 11 market-data files (hard rule 8), 17
`lib/` files and 548 page, test and document files.

## Findings for the maintainer (not fixed here)

- **Stale umbrella note.** `ctl-cn-ree-2025-11-suspension` still says No. 55
  "covers no tracked material and is listed by number only", and its
  `modifiesMeasureIds` does not link the 7 new No. 55 rows. That was true before
  #259 and is no longer accurate.
- **Event dated after its cutoff.** At 9956a45 the corpus contained an event
  dated 9 Nov under a curated cutoff of 8 Nov (`lastUpdated` was not advanced).
  The tool flags that same-cutoff, different-content state as a warning.
- **Wording edits without a citation.** The six event texts and the lithium
  summary were revised to describe the continuation without the continuation
  source being cited on those records. The record-level citation is missing; the
  wording itself was not checked against the source in this phase.

## The hardest judgment left to an editor

Whether a wording edit is a consequence of a new instrument or an unrelated
correction. The tool attributes a change to an instrument only through
structure: a status entry, evidence reference or source id that cites a source
added in the same comparison. The six event descriptions and the lithium summary
were clearly rewritten because of the continuation, yet they cite nothing new, so
the tool can only show the word-level diff and flag it as "not established by the
snapshots". The editor must decide whether such text is accurate, whether the
record should cite the new source, and whether a sentence like "the corpus
records nothing on what follows" is still true. The same limit applies to
timing: an addition is "new" or "newly catalogued" by its stated publication
date, and where a source gives none the tool refuses to classify it. It never
falls back on SMPT's access date.

## Verification and limits

- Tests: `tests/corpus-diff.test.ts`, 19 cases (formatting, order, substantive
  corrections, quotations, cutoff-only changes for controls, milestones and
  undated financing evidence, backfills, undated evidence, same-date entries,
  removals and re-identification, determinism, HTML escaping, rule parity with
  `lib/capital-control.ts`, CSV parsing, and three real-history cases). Breaking
  two rules on purpose (using the access date for timing; treating status
  histories as unordered) made exactly the matching tests fail.
- Browser: Chromium via Playwright at 1440 px and 375 px, every panel expanded:
  no horizontal page overflow, no console errors from the page. Dark mode
  follows `prefers-color-scheme`; it was not visually checked. Safari, Firefox
  and screen readers were not tested.
- Historical code ran against the current checkout's `node_modules`, not each
  revision's lockfile; the integrity check would catch a divergent load.
