# Intelligence Atlas: founder review package

Phase IV, prepared 6 December 2026. Local branch only: nothing here is pushed, deployed or published.

- **Route:** `/intelligence/explorer`
- **Review locally:** `npm run dev`, then open `http://localhost:3000/intelligence/explorer`
- **Corpus read:** `v0.6-capital-intelligence`, released 12 November 2026 (876 records, 1,862 relationships, 29 relationship types)

Two statements apply to everything below.

1. The Phase III customer-validation gate was waived by the founder. The waiver is recorded as not met. It is not evidence of demand, and nothing in this package supplies such evidence.
2. Every evaluation here was internal: one builder working through the product in a browser. It is not external usability testing, and no customer or outside analyst has used the Explorer.

## Intelligence Atlas (current build)

The founder's creative direction of 6 December 2026 selected the Intelligence Constellation territory and set aside the stratified, timeline-led build (checkpoint `18473b32`) as visually unapproved. Checkpoint `21f2cb9c` built that direction; the founder approved its shell, palette, typography, category colours, inspector and Evidence Trail in principle and asked for two further changes, which this build makes: one spatial network in place of the three opening pathways and the category columns, and a more restrained drawing style. The route, loader, integrity verification, record resolution, relationship semantics, search, URL state, evidence inspection, Evidence Trail and trail sheet are unchanged in behaviour. Sections after this one describe the ledger-era build and are kept as the record of that review.

**Visual language.** After reviewing the Atlas beside the Markets tool, the founder asked for one institutional visual system; this build re-skins the Atlas to it and changes no architecture. The Atlas now uses the site's own materials from `app/globals.css`: the plaster ground, white plates with hairline rules and square corners, graphite ink, and malachite as the single accent, kept for trail steps, the current record, primary actions and the integrity state. Selected filters are marked as the Markets controls are, with a washed fill over a graphite rule. The four category inks are the Markets series inks deepened to hold at least 4.5:1 as text on plaster: Policy lapis `#3562ad`, Capital ochre `#8a5e0e`, Execution plum `#7d3d83`, and Context slate `#5f656b`, drawn as open rings. Execution moved from green to plum so that no category reads as the malachite accent. A record is a thin ring with a filled centre; a relationship is a fine straight line, solid when evidenced and dashed when structural, and both are also named in words in the legend, the card and the panels. Two relationships between the same pair of records are drawn as two shallow arcs so each can be read and selected; no other line curves. Blur, glow and decorative gradients stay out; floating plates carry one soft shadow.

**Typography.** Headings, record names (in the graph, cards, search results, trail and inspector), quotations and reading text are set in Newsreader, the site and Markets face. Archivo, loaded for this route only, is kept for compact interface text: filters, tabs, kind labels, relationship phrases, counts, field tables and the status bar. Identifiers stay in JetBrains Mono. Spectral was evaluated for headings and record names by rendering the opening and a record view in both faces. Newsreader was chosen: Markets and every other page are set in it, it has the light weight the site uses for large headlines (Spectral is loaded at 400 and 500 only, for the lockup), and it sets narrower: the opening statement holds two lines where Spectral takes three, and more record names stay whole in the graph. The serif is one token, `--at-serif` in `atlas.css`, should the founder prefer Spectral.

**Framing, names and cards.** The view now fits itself to the largest scale at which the marks and their names clear the panels, and shows the whole trail when that leaves it legible, so a network fills the stage. Names are larger and darker, wrap to two lines where there is room and shorten only when two would collide. A record's card is placed at whichever of six positions covers the least of the drawing.

**Opening view.** The view opens on one record of the release, the Japan Organization for Metals and Energy Security, with every record it has a recorded relationship with placed around it in all directions. Up to six of those records also show their own relationships, so the network reaches two steps out; lines between two drawn records appear wherever the release records one. The record is the first step of the organizational investigation, chosen because its relationships span capital, projects, organizations and policy. The opening statement, the suggested searches and the three guided investigations sit at the left (see "Navigation and first-time experience" below); each investigation remains a one-click entry point. Angle and distance are set by a deterministic layout that keeps categories near one another and labels clear; they carry no meaning, and the legend says so.

**Investigation.** Selecting a record makes it the current record. Its recorded relationships are arranged around it; where a record has more relationships than are drawn, the remainder is stated as a count beside it. Stepping to a linked record keeps that record, and every earlier step, where it was already drawn, and the new record's relationships open outward from that point, so a trail turns across the plane in whatever direction the records lead. Any number of linked records can be expanded in place to show their own relationships without stepping. The Evidence Trail is the record of the steps taken: it is drawn as the malachite path and listed in the bar at the foot of the stage, and it no longer sets the layout. A floating inspector holds Record, Relationships, Evidence and Trail.

1. Open `/intelligence/explorer`, or press `/` and type `lynas`; a result opens that record in focus.
2. Choose an investigation at the left, or click any record in the network to continue from it.
3. In focus: click a linked record to step to it; arrow keys move between linked records, `Enter` steps, `X` (or shift-click, or "Expand relationships" on the card) draws a linked record's own relationships around it without stepping, and several can be open at once, `E` opens the evidence for the link, `Esc` closes.
4. Category chips limit the linked records to one category; the class control limits lines to evidenced or structural and states how many it removes.
5. "Trail sheet" writes the trail out with served meanings, limits, sources and release; `?view=sheet` restores it from the URL.
6. Below 1,100 px the stage sits above the tabbed panels.

**Navigation and first-time experience (branch `claude/atlas-discoverability`).** A bounded navigation and wording change; the renderer, data, URL state and evidence semantics are untouched, and the founder prescribed the public wording.

- *Finding the Atlas.* "Atlas" sits beside Records and Markets in the site header on desktop and in the mobile menu. The homepage record section carries an "Intelligence Atlas" block with a capture of the opening view (`public/home/atlas-capture.jpg`, taken from the local build) and "Explore the Atlas". The capture is cropped to the network, so it carries no release counts or version; retake it when the opening network changes materially.
- *Header.* The Stratellar lockup and "Home" lead to the main site. "Intelligence Atlas" is the page title and resets nothing. Search, an Investigations menu (the three guided investigations and "New investigation"), the integrity indicator, the Data menu and a site Menu (Intelligence, Research, Advisory, Records, Markets, About, Contact) follow. Below 1,100 px the search takes its own row; on a phone Home, Investigations and Data fold into Menu and the lockup becomes the mark.
- *Opening view.* "Explore the strategic materials economy.", one sentence of purpose, the release's record and relationship counts read from the relationship document, the suggested searches Copper, Rare earths and China (each fills the existing search and opens its results; none creates a record), one sentence of guidance, the guided investigations, and a "How to explore" disclosure below them. "Rare earths" searches "Rare earth", so the material records lead the results. Release metadata, the coverage note and the legend remain.
- *Guided investigations.* Listed by an accessible question ("01 — Policy", "02 — Financing", "03 — International partnerships") in the opening view and in the menu. Once one is open, a strip names it and shows the precise analytical question from the table below; the strip stays while the trail is on that investigation's route. Step counts are derived from the trail.
- *Actions.* Follow relationship, Expand relationships, Collapse relationships, Inspect evidence, Fit to view, Trail sheet, Copy link and New investigation, each with its prescribed hint as a tooltip. "New investigation" is the only control that returns to the opening view.
- *Wording that was not prescribed* and is flagged for founder review: the "Keyboard" line inside "How to explore", the "Guided investigation · 0N — Label" strip label, the evidence panel's empty text ("Choose Inspect evidence on any relationship…"), the reworded screen-reader help ("Enter to follow this relationship."), the header labels "Home", "Investigations" and "Menu", the "Fit to view" control name, and the "Guided investigations" and "Data" headings inside the phone Menu.
- *Known limits.* "Documented relationships" counts every relationship in the release, structural references included; the legend keeps the two classes apart. At 1440 × 900 the opening panel shows all three investigations and scrolls to reach "How to explore" and the coverage note (a fade marks the continuation); on shorter screens the list itself scrolls, and the Investigations menu always lists all three. On a phone the instruction "Select a record…" follows the statement and the opening network is shorter on short screens, so the instruction shows without scrolling (checked at 360 × 640, 360 × 760 and 390 × 844). The search placeholder is cut short at phone width. Tooltips are title attributes, so touch users rely on the visible labels and "How to explore".

**Screenshots** (`screenshots/`, local dev server, 1440 x 900 and 390 x 844): `atlas-1-opening`, `atlas-2-search`, `atlas-3-investigation-{financing,regulatory,organizational}`, `atlas-4-neighbourhood`, `atlas-5-evidence`, `atlas-6-trail-sheet`, `atlas-7-mobile-{opening,record,trail}`.

**Measured on the local dev server (Chromium).** Stage visible about 240 ms after navigation; 62 frames per second idle; 61 frames in one second of continuous panning, worst frame 18.6 ms; horizontal overflow at 390 px: 0; no console or page errors across the capture run; the stage renders with reduced motion requested. The renderer is Canvas 2D with a deterministic layout and adds no dependency. Production bundle size is unmeasured: reads of the build directory are denied in this workspace. The development issue indicator seen in the earlier screenshot did not recur; the console is clean.

**Limitations.** Linked records are capped (16 drawn, 22 for one category, 6 on a phone; 5 for each expanded record) with the remainder counted. Where names crowd, a linked record takes a shortened name and a second-step record may be named only on pointing or zooming in. On a phone the opening view draws the focal record and its first six linked records, and expansion is unavailable. A long trail extends beyond the framed view; the trail bar lists every step. The opening record is fixed in this build. The canvas has a live-region description and full keyboard traversal, and has had no screen-reader pass or automated accessibility audit.

## Primary user and product thesis

**Primary user.** An analyst at an institution with exposure to strategic materials (a trade-compliance team, a project-finance or credit desk, an industrial-strategy or procurement group, a policy research unit) who has to write one sentence about how two things are connected, and whose colleague will check it before it is used.

That user's problem is the checking. A relationship statement such as "this award funds that plant" hides four questions: which record says so, in what sense, on what source, and what the statement does not cover. The Explorer answers those four for every step and hands the result to the checker in a form that can be read without the Explorer open.

**Product thesis.** The Explorer applies the [Institutional Intelligence Product Thesis](../../institution/practice.md#institutional-product-thesis), which is the canonical text and is not restated here. Within it, the Explorer's own claim is narrow: a reader can follow recorded relationships one step at a time, see the evidence class and sources of each step, and leave with a trail that another person can verify against the public release.

## Three representative investigations

Each is a real chain in the released corpus and opens from the Explorer's start page.

| Kind | Question | Trail |
| --- | --- | --- |
| Regulatory | What has modified the October 2025 re-export licensing clause? | Policy action, its clause, the suspension, the continued suspension, the November 2026 policy action. 4 steps. Found through the material record for rare-earth elements, which is context and not a step. |
| Financing | Which project does one component of the CHIPS award to USA Rare Earth sit against? | Award, package, component, Stillwater Magnet Project, reviewed commissioning milestone. 4 steps, 1 structural and 3 evidenced. |
| Organizational | What documented relationships connect JOGMEC and Lynas? | JOGMEC, Japan Australia Rare Earths, an unsplit equity amount, the Lynas heavy rare earth separation project. 3 evidenced steps. The last link is nonallocative: the amount supports several projects and no part of it belongs to this one. |

Working links (local server):

- Regulatory: `/intelligence/explorer?trail=event:china-rare-earth-expansion-2025-10~event_control~control_measure:ctl-cn-ree-2025-10-origin-reexport-licensing~-control_modifies_control~control_measure:ctl-cn-ree-2025-11-suspension~-control_modifies_control~control_measure:ctl-cn-ree-2026-11-suspension-continuation~-event_control~event:china-rare-earth-suspension-extension-2026-11&via=material:rare-earth-elements&r=v0.6-capital-intelligence`
- Financing: `/intelligence/explorer?trail=event:evt-us-chips-usar-2026~event_finance~financial_commitment:fin-us-chips-usar-2026-direct-funding~-finance_part_of~financial_commitment:fin-us-chips-usar-2026-stillwater-magnet-direct-funding~allocative_finance_project~project:prj-us-usar-stillwater-magnet~reviewed_project_milestone~project_milestone:mil-us-usar-stillwater-phase1a-commissioning-started&r=v0.6-capital-intelligence`
- Organizational: `/intelligence/explorer?trail=organization:org-jp-jogmec~-organization_established_by~organization:org-jare~-finance_provided_by~financial_commitment:fin-jp-jare-lynas-2023-equity~nonallocative_finance_project_association~project:prj-lynas-hre-separation&r=v0.6-capital-intelligence`

## Three concepts

| | A · Record ledger with an evidence trail | B · Column traverse | C · Question-led workbench |
| --- | --- | --- | --- |
| Composition | [a-record-ledger-trail.svg](concepts/a-record-ledger-trail.svg) | [b-column-traverse.svg](concepts/b-column-traverse.svg) | [c-question-workbench.svg](concepts/c-question-workbench.svg) |
| Idea | One record at a time, its relationships grouped by meaning, and a running trail of the steps taken. | Side-by-side columns; choosing a row fills the next column. | A set of prepared questions; the reader picks one and a starting record and receives a fixed sequence. |
| Strength | Each step is read with its class, meaning and sources before the next is taken. | Fast lateral movement across many records. | The clearest first minute. |
| Weakness | Slower than columns for broad scanning. | Columns read as one path, and a material or jurisdiction column becomes a bridge between unrelated records. | Only prepared questions can be asked. Most of the corpus stays out of reach. |

Scores are the builder's judgement on a ten-point scale, weighted as the brief sets out.

| Criterion | Weight | A | B | C |
| --- | --- | --- | --- | --- |
| Analytical usefulness | 25% | 8 | 7 | 6 |
| Evidence integrity (mandatory gate) | 20% | 9 | 6 | 8 |
| First-time comprehension | 15% | 8 | 6 | 9 |
| Distinctiveness | 15% | 8 | 6 | 5 |
| Sustained investigation | 10% | 8 | 8 | 5 |
| Technical feasibility and performance | 10% | 9 | 7 | 8 |
| Commercial discovery | 5% | 7 | 5 | 8 |
| **Weighted total** | | **8.25** | **6.50** | **6.90** |

**Selected: A.** B does not clear the evidence-integrity gate without removing the property that makes it fast: a row of columns presents a chain as a route, and the corpus rule is that a navigational path establishes no direct relationship. C clears the gate and loses on usefulness. Its best property, a legible first minute, was taken into A as the three worked questions on the start page.

## Signature capability: the evidence trail and the trail sheet

**The trail.** A column of beds, one per record, in the order read. The contact between two beds is the relationship used for that step. An evidenced contact is a solid malachite rule; a structural one is a broken grey rule; each carries its class in words and the date its evidence became public. Selecting a contact opens the evidence for that step: the served meaning, the served statement of what it does not mean, the basis, the money-allocation rule where one applies, and every cited source with publisher, dates, locator and original link.

**Rules the trail enforces.**

- A material, jurisdiction or source record can start or end a trail. A trail never passes through one. Stepping onward from a context record starts a new trail and notes the context record as "found through".
- The trail states under its last bed that it is the order of reading and does not link its first record to its last.
- No amounts are summed anywhere. A nonallocative link says so beside the amount.
- Attributes shown for a record come from that record's canonical public endpoint, never from the relationship document's projection.

**The trail sheet.** The same trail written out for a checker: each record with its identifier, each step with meaning, limit, basis, evidence date and sources, a "Reading this trail" list of five limits, the release version and both digests, the result of the integrity check, the licence statement, and the link. It prints, and it copies as plain text.

**Links.** The address bar holds the whole state: trail, open evidence, filter and view. A link that names an unknown record, a relationship the release does not contain, or a path through a context record is cut at the last valid step and the reader is told. A link made on another corpus version says the Explorer reads the current release and does not reconstruct an archived one.

**Integrity check.** On load the browser recomputes the record and relationship digests and compares them with those the release declares. The interface reports "Integrity check passed" and states that the check does not authenticate the publisher. A failed check withholds the data.

## Screens

| Desktop, 1440 × 900 | Mobile, 375 × 812 |
| --- | --- |
| ![Start page](screenshots/desktop-start.jpg) | ![Record with folded trail](screenshots/mobile-record.jpg) |
| ![Trail, record and evidence](screenshots/desktop-trail-evidence.jpg) | ![Trail opened](screenshots/mobile-trail.jpg) |
| ![Trail sheet](screenshots/desktop-trail-sheet.jpg) | ![Evidence overlay](screenshots/mobile-evidence.jpg) |

## Website entry points

- Site header: "Atlas" beside Records and Markets, desktop and mobile (`components/site-header.tsx`).
- Homepage: the "Intelligence Atlas" block in the record section (`app/page.tsx`).
- Footer and sitemap: "Explorer" after "Intelligence" (`lib/site.ts`, `secondaryNav`).
- `/intelligence`: onward links in the controls and records sections.
- `/explore`: one line under the search form.
- `/data`: one sentence in the relationships paragraph, stating that the Explorer reads that document in the browser.

From the Explorer, each record links to its full page and API address, and the page foot leads to coverage and limits, the public snapshot, the API integration guide, a licensing inquiry and error reporting. Nothing asks for registration.

## Critique and refinement

One pass, on the running product at both widths.

| Finding | Change |
| --- | --- |
| "Open the trail sheet" rendered with background-coloured text on a transparent ground, so the signature action was invisible. The same fault affected "Try again" in the error state. | The Explorer's button reset no longer overrides the site's primary button. |
| On a phone the open trail (about 1,040 px) and the record (about 1,530 px) put the next step near 3,400 px. | Below 68.75 rem the trail starts folded to its count line with its actions visible, and the record carries a link to its relationships. The relationships now begin near 2,050 px, one tap away. |
| Record titles wrapped to four lines on a phone. | Smaller title at or below 40 rem. |
| A lint error: state reset inside the load effect. | Reset moved to the retry handler. |

## Verification

**Repository gates**, all on the final tree:

| Gate | Result |
| --- | --- |
| `npm run validate` | Passed |
| `release-check --base 3ffe33a4` | Passed |
| `editorial:check` (base `3ffe33a4`) | Passed; no published research page or review record changed |
| `npm run typecheck` | Passed |
| `npm run lint` | 0 errors, 32 warnings, the pre-branch baseline; none in the Atlas files |
| `npm test` | 1,675 passed, 0 failed (12 for the Atlas and its data layer) |
| `npm run distribution:check` | 959 responses checked, the Phase III count; no unlisted path, unknown id or restricted marker |
| `npm run build` | Passed; `/intelligence/explorer` is static |
| `npm run scan:build` | 10,047 build files scanned for the restricted needles; none found |

**Compatibility and leakage.** No API route, export or schema changed, and no dependency was added. The Explorer imports no seed file, private module or graph builder; a test scans its imports. It fetches fifteen public paths: the relationship document, the record index, the control-status reading and twelve list endpoints. Reviewer names on milestone records are never rendered; a test checks every record.

**Graph integrity.** Tests confirm that the digest check passes on the release and fails on an altered record and on an altered relationship; that each worked example resolves and survives a link round trip; that no walk leaves a context record inside a trail; and that malformed links fail closed.

**Performance.**

| Measure | Value | Method |
| --- | --- | --- |
| Data payload | 15 requests, 3.86 MB uncompressed, about 0.53 MB gzip | Browser resource timings on the local server |
| Parse and index | 6 ms | Node, bodies in memory |
| Integrity check | 58 ms | Node, SHA-256 over records and relationships |
| Search index build | 3 ms | Node |
| One search | under 1 ms in Node; about 16 ms in the browser including render | |
| Describe and group all 876 records | 4 ms | Node |
| Navigation step | No network request; state change and render only | |

Not measured: the production JavaScript bundle for the route. The repository denies reads of the build directory, so the figure could not be taken from the build output. The Explorer's source is about 139 KB unminified across twelve files and adds no library. Network timings on a deployed host were not taken because nothing is deployed.

**Accessibility, as checked in the browser.** Focus moves to the record title after a step, to the evidence title when evidence opens, and to the sheet title when the sheet opens; Escape closes the evidence overlay and returns focus to the control that opened it. Evidence class is always written in words beside the rule. Buttons, filters and text actions are set to a 44 px minimum height; trail contacts and inline record links are smaller. No horizontal overflow at 375 px. Transitions run only when the reader has not asked for reduced motion. Copy actions announce their result. Colours are the site's existing tokens. Not done: a screen-reader pass, an automated accessibility audit, and a measured contrast check of the new components.

**States exercised.** Loading, load failure with retry, empty search, an invalid link, a link from another corpus version, a relationship with no cited source (worded as such), and integrity failure (by test).

## Release candidate (2026-12-06)

Bounded release preparation on top of the approved checkpoint `45bb6c4a`. `origin/main` is `3ffe33a4`, unchanged since the branch was cut.

**Corrections**

| Correction | Why |
| --- | --- |
| Card and canvas label for a linked record word the relationship from that record's side | Same-kind pairs read inverted: JARE's card said "Helped establish · JOGMEC" |
| "Report an error" links to `/contact` | `/corrections` returned 404 |
| An integrity check that throws is a failed check | It previously showed "Integrity check not run" and kept the records on screen |
| A `trail` key is echoed in a notice only when it has the shape of a key | An arbitrary URL string was repeated in the page, unbounded |
| Inspector tablist contains only tabs | The one automated accessibility violation (`aria-required-children`) |
| No-match note is announced to assistive technology | Search gave no spoken feedback when nothing matched |
| Six short copy edits | "Explorer" in an error, hashing jargon, an awkward legal-status line, a coverage sentence implying pending coding, a question presupposing a JOGMEC to Lynas relationship, "served relationship" in the page description |

**Verification on the production build** (`next build`, `next start`, Chromium at 1296×810 and 351×760): the three investigations restore from their URLs, the integrity check passes, each trail sheet renders with its source links, a keyboard-only investigation completes, the loading, empty, retrieval-failure and integrity-failure states behave, and no console error appears. axe-core 4.12 (WCAG 2.0/2.1/2.2 A and AA rules) reports no violation on the opening, record, evidence, trail-sheet and phone views. That is an automated result and is not a conformance claim.

**Public API**: `scripts/public-response-baseline.ts` run at `3ffe33a4` and at the candidate gives 959 response hashes with no difference.

**Measured** (local production server): route JavaScript 229 kB gzip (Markets: 214 kB), fifteen data files 534 kB gzip (3.86 MB decoded), first contentful paint about 0.2 s and canvas ready about 0.5 s on a warm local connection. Cold-cache, throttled-network and real-device figures were not measured.

**Deferred, nonblocking**: label crowding at the top of a five-record trail on a phone (every record is listed in the Trail tab); small touch targets on three text links; focus returns to the page body after a few self-closing controls; focus rings clipped in the zoom, tab and narrow filter bars; no layout fallback below roughly 34 rem of viewport height; no route error boundary or fetch timeout; no screen-reader pass.

**Production verification checklist**

1. Deployment identity: the production deployment's commit is the merged candidate, and its build completed.
2. `/intelligence/explorer` returns 200, opens on the JOGMEC record and shows "Integrity check passed".
3. Each of the three investigation links restores its trail (5, 5 and 4 records), opens Record, Relationships, Evidence and Trail, and renders its trail sheet.
4. Search, follow one relationship, open its evidence and a cited source, then use back, forward and reload.
5. API compatibility: the 959 public responses match the pre-release hashes; `/api/v1/relationships`, `/api/v1/record-index` and `/api/v1/control-status` return 200 with their existing schemas.
6. Evidence integrity: an evidenced and a structural relationship are each worded as such; a context record is described as context; no total and no reviewer name appears.
7. Phone width: no horizontal scroll, the record sheet scrolls, the trail sheet reads.
8. Distribution boundary: page source, search results and error states show only published records.

## Limitations

- The Explorer reads the current release only. It does not reconstruct an archived release or show how a record read on an earlier date.
- Evidence dates are publication dates of cited sources. They are not validity periods.
- Coverage is selective and uneven across jurisdictions. An absent link is not evidence that no relationship exists.
- Search matches names, document numbers and identifiers. It is not full-text search over source documents.
- A trail is linear. Branching comparisons and saved workspaces are not built.
- The first load fetches the full public corpus, 3.86 MB uncompressed. That suits the present corpus size and will need revisiting as it grows.
- The integrity check confirms the files match the digests the release declares. It does not authenticate the publisher.
- In development mode React runs the load twice, so the network panel shows thirty requests locally.
- `docs/engineering/graph/explorer-contract.md` describes an earlier internal design that read an organization slice. A note at its head points here.

## Commercial validation guide

The purpose is to learn whether the Explorer is useful and whether it creates demand for integration. No institution has been contacted, and none should be named as a customer or prospect on the strength of this document.

**Which institutions.** Those whose staff already write relationship statements about strategic materials and have them checked: export-control and trade-compliance teams at manufacturers and trading houses; project-finance, credit and export-credit desks that assess mine, separation and magnet projects; industrial-strategy and procurement groups at magnet, motor and defence suppliers; policy research units and government analytical offices; specialist law and advisory firms.

**Which tasks to put in front of them.** Ask for one of their own recent questions first. If none is offered, use the three worked investigations: which later measures modified a given control clause and what is in force; which project a component of a public award is recorded against and what has been reported since; which public bodies stand behind a project and through what vehicle.

**What to observe.**

| Signal | Observable behaviour |
| --- | --- |
| Comprehension | Without prompting, the reader says what a broken grey rule means, and says that a trail does not connect its ends. |
| Utility | The reader reaches a record they did not start from, opens the evidence for a step, and follows a source link. The reader opens the trail sheet and sends, prints or copies it. |
| Trust | The reader checks one step against the original source and reports agreement or a discrepancy. A reported discrepancy is a useful result. |
| Return | The reader comes back with a second question, or a colleague opens a link the reader sent. |
| Integration demand | The reader asks how to obtain the same relationships in their own system: opens the data and API page, requests the relationship document, asks about update frequency, licence terms, identifiers or stability, or asks to join the records to internal data. |
| Coverage demand | The reader names a jurisdiction, material or project they expected and did not find. |
| Absence of demand | The reader completes the task and asks nothing further; or prefers to receive a written answer. Record this as plainly as the positive signals. |

Record what was observed, in the reader's words where possible, and keep observation apart from interpretation. Three to five sessions with different institution types would show whether the signals repeat.

## Change record

- **Branch:** `claude/priceless-solomon-0e2f64` (local; not pushed)
- **Base:** `3ffe33a46966d02dd2296e4cf5de121e8fc98f39`
- **Final head:** stated in the handoff message and in `PROJECT_STATE.md`
- **New:** `app/intelligence/explorer/` (page, stylesheet); `components/explorer/` (explorer, panels, trail); `lib/explorer/` (graph, verify, load, describe, search, url, sheet); `tests/intelligence-explorer.test.ts`; this folder
- **Changed:** `lib/site.ts`, `app/intelligence/page.tsx`, `app/explore/page.tsx`, `app/data/page.tsx`, `docs/engineering/graph/explorer-contract.md`, `PROJECT_STATE.md`
