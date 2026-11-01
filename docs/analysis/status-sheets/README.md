# Status Sheets

<!-- Status: draft. Codifies the format of Sheet 1 (2026-11-10-china-suspension-expiry.md), which awaits maintainer approval (N5). Revise this file if the approved format differs. -->

A Status Sheet is a short, dated piece of analysis built from tracker records. It
answers one question about one dated moment, such as when a measure expires, a
deadline arrives or a suspension ends. It shows what the records say, what changes on
that date and what is still unknown.

A sheet is **not a database record**. It adds no facts to the tracker, makes no
classifications and has no public route. If a sheet needs a fact the tracker lacks,
code that fact as a candidate first and get it through the human-gated promotion
step in `data/candidates/README.md`. The sheet can cite it after it is promoted.

## File names

`YYYY-MM-DD-slug.md`, dated by the moment the sheet is about (not the day it was
written). Example: `2026-11-10-china-suspension-expiry.md`.

## Required safeguards

Each one keeps the boundary between record and inference visible. The checker
tests only what each item marks as *Checked*; the rest is convention that the
reviews below cover.

1. Before the first `##` section, put a `<!-- Status: … -->` comment. It gives the
   draft or approval state, the verification date and the repository baseline.
   *Checked:* the comment is present. Its contents are not read.
2. Before the first `##` section, add the label **"Analysis — not a database record"**.
   It says which section holds the inference. *Checked:* the label text is present.
3. Write exactly one `## Analysis` section, and open it with the note
   *"Labelled inference. This is not a tracker finding."* All inference goes
   there. Every other section restates a tracker record or the primary text it
   cites. *Checked:* there is one such section and it contains the words
   "Labelled inference" somewhere.
4. Include a `## Unknowns` section. Something not stated in the record or the
   source stays Unknown. Do not resolve it by inference. *Checked:* the heading
   is present.
5. Every backticked record ID must resolve to a published `id`, `slug` or `code` in
   `data/seed/*.json`. A `cand-…` ID always fails, because candidates are private
   and never cited. *Checked:* every backticked token in lowercase kebab-case
   (two or more hyphenated parts, such as `evt-cn-mofcom-56-2025`) must resolve,
   and any backticked `cand-…` token fails. A one-word slug or a two-letter actor
   code is not checked.

Because any backticked kebab-case text is treated as a record ID, put only record
IDs in backticks in that form. Write an ordinary hyphenated term in plain text,
or the checker reports it as an ID that does not resolve.

## Editorial rules

These are not machine-checked. The source verification and methodology audit
cover them.

- Primary sources only, cited by their tracker `src-…` ID. A source that gives
  context but has no tracker record goes in a separate list headed
  **"Context, not tracker records"**. Its facts are never written as tracker
  findings.
- Do not infer legal effect beyond the official text. Keep political framing
  apart from operative language.
- A shared date or material does not show causality between measures in
  different jurisdictions.
- Label translations: give the original-language text next to the English, and
  mark a non-official translation as a self-translation.
- Write in neutral geographic terms. Organize the sheet by instrument, material,
  jurisdiction and evidence. No country is the default subject.
- Keep the distinctions between announcement, adoption, effective date, suspension
  and expiry. Do not treat a coded status as an observed outcome.

## Checking a sheet

```bash
npm run audit:status-sheets
```

This checks every `*.md` file here except this README and exits nonzero if any
sheet fails. The rules live in `scripts/status-sheet-rules.ts`, with tests in
`tests/status-sheet-rules.test.ts`. The check is not part of `npm run validate`,
because that command gates data and not documents.

Before a sheet moves past draft, it also needs:

- source verification of every factual line against the live primary, with the
  date it was done;
- a methodology audit (the `methodology-auditor` agent or an equivalent review);
- maintainer approval, recorded in the status comment and in `PROJECT_STATE.md`.

## Refreshing a sheet

A sheet is true as of its verification date. When the dated moment passes or a
cited source changes:

1. Check the issuing authority's official release lists from the last verification
   date onward.
2. If a new measure exists, it becomes a candidate record first. The sheet changes
   only after promotion.
3. Update the status comment with the new verification date, and record the refresh
   in `PROJECT_STATE.md`.
4. Run `npm run audit:status-sheets`.
