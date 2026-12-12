@AGENTS.md

# Ruflo + Headroom integration — project governance

This repo has **Ruflo** (agent orchestration) and **Headroom** (context compression)
installed as **project-local** MCP servers (see `.mcp.json`). Project-specific custom
agents live in `.claude/agents/`. The data rules already in `AGENTS.md` and the working
notes below still apply in full; this section governs how the AI tooling may be used.

## Project purpose

The Strategic Materials Policy Tracker is a source-linked English database tracking
government policy instruments affecting rare earths and adjacent strategic materials.
It is **not** a commodity-price model or forecaster, an investment-recommendation service,
a general news aggregator, or a home for unsupported geopolitical speculation. Published
price series form a separately maintained research-data layer (`/markets`; hard rule 8).

For **any public-facing writing or editorial revision**, including ordinary research articles and policy analyses, read [SMPT Research Publication House Style](docs/research/SMPT_RESEARCH_PUBLICATION_HOUSE_STYLE.md) **before drafting** and apply its final natural-language review checklist. This is the canonical writing guide and is separate from the Applied Strategy, Financial Intelligence and presentation standards. It applies even when the task is framed as a small website copy edit. Do not mistake automated review or a passing build for an editor's approval.

For **separate Applied Strategy and Financial Intelligence research deliverables** (not tracker seed data), use [the Four-Layer Analytical Framework & Applied Strategy Standard](docs/research/SMPT_APPLIED_STRATEGY_STANDARD.md). It governs research questions, consulting-style decks, spreadsheet modeling and decision recommendations while preserving all tracker data and methodology boundaries stated here.

## Institutional typography

Follow the typography rules in [AGENTS.md](AGENTS.md#institutional-typography), including the separate formal publication type policy and the licensing rules for new social and marketing work.

## Headroom compression boundary (critical)

Headroom/Ruflo may compress or summarize terminal output, build/lint logs, repetitive
JSON, repository maps, and search results. Compressed summaries are **never authoritative**
for: legal or regulatory language, Chinese-language source text, quotations or translations,
URLs, dates, issuing authorities, implementation status, material scope, final
classifications, or final analytical claims. For any of those, retrieve and read the
**complete original source** before concluding.

## Source rules

- Prefer official legal, regulatory, ministerial, parliamentary, agency, or government
  sources. Secondary reporting may identify a candidate measure but must not replace an
  available official source.
- Never invent URLs, quotations, dates, issuing authorities, material coverage, legal
  effects, or implementation status.
- Distinguish proposals, consultations, announcements, adopted measures, enacted laws,
  and implemented measures. Every factual field must be traceable to its source.
- Retrieve the complete original source before verifying authoritative fields. Ambiguous
  records and classifications require human review.

## Methodology rules

- **Candidate amendment (not yet adopted):** [Evidence-Led Intelligence Methodology v1.0](docs/institution/evidence-led-intelligence-methodology.md) proposes admitting independently evidenced industrial projects without an instrument or designation. Its validation and founder-adoption gates must be satisfied before the existing admission rules change. No live data or publication is authorized by this proposal.

- Preserve the existing taxonomy (the `as const` label arrays in `lib/types.ts`) unless
  the maintainer explicitly approves a change. Do not create a category to fit one record.
- Do not infer legal effect beyond the official text; keep political framing separate from
  operative legal language.
- Preserve distinctions among jurisdiction, issuing authority, instrument, material scope,
  announcement date, and implementation date.
- Headroom-compressed context must not replace direct review of authoritative source material.

## Repository safety

- Never deploy, publish, push, merge, or commit without explicit maintainer approval.
- Never modify factual records during an audit-only task; never delete records without approval.
- Do integration work only on the `ruflo-headroom-integration` branch.
- Run `npm run validate`, `npm run lint`, `npm run typecheck`, and `npm run build` after changes.
- AI-generated research and classifications remain **drafts** until human approval.
- Draft/candidate records live in `data/candidates/` (private, git-ignored) and are
  isolated from all public output. Add/review/reject/**promote** them via the workflow in
  `data/candidates/README.md`; `npm run validate` enforces the rules and the leak checks.
  Never publish a candidate by editing `data/seed/*` without the human-gated promotion step.

# Strategic Materials Policy Tracker — working notes

A source-linked database of how China, the US, the EU and allied states contest
rare earths and strategic materials through **policy instruments and official
framing**. Not a market model — the policy record holds no market prices, reserve or
tonnage estimates, supply-risk numbers or projections. Published price series live only in
the separate market-data layer (hard rule 8). The one exception in the record is a term of a policy
instrument that a government states or a binding filing sets out (a price floor
in an agreement, a tax-offset rate, a capacity covenant), recorded only when
precisely sourced. Read `README.md` and `/methodology` for the full framing.

## The hard rules (do not break these when editing data)

1. **No synthetic risk scores.** Categorical, source-grounded labels only.
2. **No framing label without a quoted anchor.** Every `FramingClaim` needs a
   non-empty `quoteOriginal` (original language), `quoteEn`, a `quoteEnSource`
   provenance, and a `sourceId` that resolves to the document the quote came from.
3. **Translation provenance is explicit.** `official` (issuing govt's English),
   `self` (non-official / third-party), or `na` (already English). Quote short
   passages only; keep the original; link it.
4. **Bounded scope.** Actors: China, US, EU, Australia, Japan, Canada. Materials:
   the rare-earth-centred set already in `data/seed/materials.json`. Events from
   April 2025 forward (plus a few foundational instruments). Don't let it sprawl.
5. **Never invent data.** Unknown → `null` or `"Not yet coded"`. Verify document
   numbers, dates and titles against the primary before coding them.
6. **Capital & Control (v0.5).** `FinancialCommitment` (`fin-*`) and
   `ControlMeasure` (`ctl-*`) are child rows of an event; `fc-` stays with framing
   claims and `cand-` with candidates. Amounts are decimal strings in the source's
   original currency, with `amountAsStated` — never JS numbers, never converted.
   Never add unlike instruments or value roles together, never count a
   commitment together with one it is `part_of` or `drawn_from` (typed
   `relationships`; one commitment can hold both), and never present private
   capital or total project cost as public support. Statuses are source-linked
   histories (the last entry is current), every field's source goes in
   `evidence`, and one control row covers one clause. `unit` stays free text as
   the source gives it until repeated real values show a stable set. A binding
   securities filing or a recipient's official disclosure may support contract,
   financing, capacity or implementation facts it states directly — never
   government rationale or framing, an unstated government status, speculative
   valuations, market-price estimates or unsupported projections — and stays
   attributed to its speaker in `evidence` and `statedBy`. No synthetic
   economic-security score. `npm run validate` checks both seed files at
   runtime (`scripts/validate-capital-control.ts`, which also holds the shared
   field-to-evidence map): keep records sorted by id; write figures as canonical
   decimal strings ("1250000", not "1,250,000" or 1250000); use uppercase ISO-format
   currency and country codes; give real dates, with each history's dated entries
   oldest first; name only materials the event lists; keep `stageAllocation`,
   `materialAttribution` and `targetScopes` consistent with what is recorded;
   and cite in `evidence` the source of every populated field group, including
   each term's, outcome's, relationship's and status entry's own source.

7. **Capital intelligence (v0.6).** Registries: `Organization` (`org-*`),
   `Project` (`prj-*`), `Programme` (`prg-*`), and a third child row of an
   event, `ProjectDesignation` (`dsg-*`). Commitments point to them through
   `providerOrgIds`, `recipientOrgIds`, `projectId` and `programmeId`; an
   optional `associatedProjectIds` list records an unsplit amount that explicitly
   supports two or more projects. `projectId` is allocative; `associatedProjectIds`
   is non-allocative and never enters a linked project's stack, backers, co-investment
   or project-level totals. If a source later allocates the package, record sourced
   child rows with `part_of` instead of inventing a split. Control
   clauses gain `controlledItemTypes` and `controlledStages` (the stage the
   covered item belongs to, never "restricts that stage"; empty for end-use,
   customs, divestiture and suspension clauses). Registry facts (name, kind,
   country, actor, parents) are evidenced like any field. A registry record
   holds no money; stacks, portfolios, co-investment and flows are derived in
   `lib/capital-intelligence.ts` through `totalCommitments` only — no grand
   stack total, public-share percentage, leverage ratio or utilisation rate.
   Portfolios roll up through `part_of` links, never through `established_by`
   (a joint vehicle's money is not its founders'). A designation is never
   capital. The validator enforces actor agreement between provider
   organizations, programmes and `providerJurisdiction`, programme agreement
   along `drawn_from` links, project material coverage and designation
   schemes, and warns on registry records nothing links to.

8. **Market-data layer (`/markets`).** An approved, permanent research-data layer,
   maintained separately from the policy, financing and project records. Series live in
   `data/markets/<release>/` and never in `data/seed/`. Each release is rebuilt only by its
   own ingest script (`npm run ingest:markets`, `ingest:markets:imf`, `ingest:markets:usgs`)
   from a pinned source file with a verified SHA-256, and `npm run validate` checks every
   file. Store values exactly as published: never convert currencies or units, never
   combine series, never fill a gap, and keep the source's estimate flags and stated
   source breaks. Keep exchange benchmarks, price assessments and trade unit values
   apart, and never call a unit value a price. Never link a series to an event, a
   commitment, a capital total or search, and never imply that a shared date means a
   measure moved a price. Each release keeps its publisher's terms in its manifest: World
   Bank CC BY 4.0 attribution, the IMF's statistical-data conditions (attribution and a
   statement of changes) and USGS CC0 provenance. Where a series derives from a
   commercial source (World Bank series built on Bloomberg, Platts or Datastream data,
   the IMF's SMM rare-earth carbonate series, or USGS prices attributed to
   price-reporting agencies), carry only the publisher's released figures,
   name the underlying source in the series record, and never imply SMPT licenses the
   vendor feed. A new source, or a series with its own restriction, needs a reviewed
   licence entry (`MARKET_REUSE_NOTES` in `lib/markets.ts`); isolate an affected series
   rather than blocking unrelated coverage.

## Architecture

- `lib/types.ts` — entities + the categorical label sets as `as const` arrays.
  **These arrays are the single source of truth**: union types derive from them and
  `scripts/validate-data.ts` imports them. Add a new label here first.
- `lib/data.ts` — read-only loaders over the seed JSON. Pages call these; they
  never mutate.
- `lib/labels.ts` — display strings + muted badge "tones" per label.
- `lib/export.ts` — deterministic JSON/CSV builders (no wall-clock reads, so the
  export route handlers can be `force-static`).
- `lib/site.ts` — name, nav, version, last-updated, scope.
- `data/seed/*.json` — events, framing, materials, jurisdictions, sources,
  watchlist, and (v0.5) financial-commitments and control-measures.
- `lib/capital-control.ts` — every derived Capital & Control figure (counting
  rules, statuses as of `site.lastUpdated`, relationship graph, summaries);
  `lib/decimal.ts` holds exact decimal arithmetic; `lib/capital-control-summary.ts`
  backs `/api/v1/capital-control/summary`. Never total money anywhere else.
- `lib/capital-intelligence.ts` (+ `lib/capital-intelligence-summary.ts`, v0.6) —
  value-role layers, capital stacks, organization roles, programme ledgers,
  actor and designation portfolios, flows, co-investment and the stage
  response map. Every money figure still comes from `totalCommitments`, which
  splits each currency by instrument (never a cross-instrument sum) and leaves
  withdrawn, lapsed and status-not-stated commitments out (each listed apart).
  A row that ended, or is not itself counted, never hides a part that still
  stands; an option is an option and never backing, and an ended row backs
  nothing.
- `lib/markets.ts` — market-data types, period arithmetic, changes, indexing and the
  market validator (`validateMarketData`); `lib/market-data.ts` loads the releases
  listed in `MARKET_DATASET_IDS`; `lib/markets-csv.ts` builds `/api/export/markets.csv`.
- `components/` — UI primitives (`ui/`) and domain components. `FramingQuote` is
  the signature element; `EventsExplorer` / `TimelineView` are the client filters;
  `components/capital/` holds the Capital & Control rows, explorers and SVG charts;
  `components/intelligence/` the totals, layers, registry links, designation rows
  and response map.

## Conventions

- This is **Next.js 16** — `params`/`searchParams` are `Promise`s; `await` them.
  Read the bundled guides in `node_modules/next/dist/docs/` before using an
  unfamiliar API (see `AGENTS.md`).
- Tailwind **v4**: theme tokens live in `app/globals.css` (`@theme inline` +
  `:root`). Dark-first, no toggle. Use `bg-card`, `text-muted`, `border-border`,
  `text-accent`, etc.
- Dynamic routes need `generateStaticParams`. Actor URLs use the lowercase 2-letter
  `code` (`/actors/cn`); events use `id`; materials use `slug`.
- Dates: use `formatDate` from `lib/format.ts` (deterministic, no locale drift).

## Commands

```bash
npm run dev        # dev server
npm run validate   # MUST pass after any data edit
npm run typecheck
npm run build
```

After any change to `data/seed/*`, run `npm run validate` — it gates referential
integrity, allowed-value membership, quote anchors and translation provenance.

## What still needs building (v1 roadmap)

- v0.6 follow-ups: the EU's second Strategic Project round and any magnet-scrap
  export instrument; SRF (formerly SIF) project awards; DPA Title III awards;
  what China does when the continued October 2025 suspension ends on
  10 January 2027 (Announcement No. 58 of 2026 extended the first period, which
  ended 10 November 2026). Earlier items:

- Event records for Australia (Lynas / Iluka), Japan (JOGMEC) and Canada so all six
  actors are event-coded, not just profiled.
- Transcribe the original-language titles / document numbers currently marked
  `"Not yet coded"` against the primaries, and add framing anchors for the April and
  November Chinese measures.
- Dedicated event records for the 2023–2025 gallium, germanium, graphite, antimony
  and tungsten controls (currently only referenced in material notes).

## Token-efficient navigation (Graphify)

- Start each session by reading `PROJECT_STATE.md` if it exists.
- For substantial tasks, reviews, or skill routing (`ben-*` skills), read
  `docs/operating-playbook.md`. Load it on demand; it is not auto-imported.
- For architecture, file locations, data flow, validation flow, routes, or
  components questions ("where should I edit?"), read `graphify-out/GRAPH_REPORT.md`
  before broad search.
- Order of operations: Graphify report first, targeted `rg` second, direct file
  reads third.
- Do not re-audit the whole repo unless explicitly asked.
- Do not open large files unless Graphify or targeted search identifies them as
  relevant.
- Summarize large outputs instead of pasting them back.
- Use Ruflo only when role separation genuinely helps (research, source
  verification, policy classification, methodology review, editorial skepticism,
  publishing QA, longitudinal comparison, claim-to-source traceability). Not for
  simple coding edits, one-file fixes, nav changes, README edits, formatting, or
  routine build errors.
- Use Headroom only for long logs, repetitive JSON, large search/validation
  output, or Ruflo multi-agent context. Headroom summaries are never authoritative
  for source text, dates, URLs, legal language, or classifications (see above).
- After major architecture or file-structure changes, run `graphify update .` to
  refresh the graph (no API cost with `--code-only`).
- After meaningful work, update `PROJECT_STATE.md`.
- Prefer small, focused changes over large rewrites.
- Do not push, merge, publish, deploy, or sync without explicit permission.
