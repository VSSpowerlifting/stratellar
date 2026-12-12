## 2026-12-12 — LinkedIn intelligence coverage image (selected, archived, not posted)

- Branch `claude/linkedin-intelligence-visual`, based on `main` at `d34e8265`, archives the work in `brand/social/linkedin-intelligence-coverage/` for a pull request against `main`. The archive holds six exploratory concepts and ten iterations with contact sheets, the selected final (2160 × 2700 PNG, with 1080 × 1350 and phone-width copies), plate and Seam SVG exhibit masters, reproducible source, `source/evidence.json`, and a README with the critique, selection record, editorial decisions, draft post text, alt text, and evidence record. No site, data, or library file changed.
- **Selected final.** The founder selected the Seam edition on 12 December 2026. It departs from the brand system's plate-ground rule for exhibits, and the README and `docs/institution/templates.md` record that as an exception for this image only. The split-ground candidate it replaced remains as iteration 9 and the plate master.
- **Copy.** Labels follow the site's public dataset names ("project milestones", "control clauses") plus the founder's "official framing claims". The introduction, legend, and source line ("Source: Stratellar Intelligence.") are the founder's wording; the README, `source/evidence.json`, and the draft post keep the corpus version and the 11 December 2026 release date. The README records the copy before and after.
- **Figures.** The image draws the published intelligence graph (schema 0.2, corpus `v0.6-capital-intelligence`): 710 records of 11 kinds, 1,992 recorded relationships, each with at least one citation, and the 240 sources those citations name. Its corpus and graph digests matched production on 12 December 2026. It shows no money, time axis, or country comparison, and claims citation, not verification.
- **Archive hygiene.** Duplicate exports were removed (the raw renders in `export/png/` and the split-ground posting set, pixel-identical to iteration 9), and the build no longer recreates them. A from-scratch rebuild reproduced every archived file byte for byte. A new evidence guard keeps the committed `evidence.json` when a later commit regenerates the same figures and stops the build when the published graph has changed.
- **References.** No external inspiration image was supplied or used. The brief's McKinsey Global Institute references were not attached; `docs/institution/benchmarks/reference-register.md` records this.
- **Open.** The founder edits and approves the post text and alt text, then posts. Nothing has been posted to LinkedIn.

## 2026-12-11 — African intelligence expansion released to production

**Released and verified in production.** Pull request [#353](https://github.com/VSSpowerlifting/stratellar/pull/353) merged into `main` at 23:50:45 UTC as merge commit `e04912e1ece084f874c7429c2dd422df44e5c75d` (base `431e29aa`, reviewed head `0e8b61b2`; merge pinned to that head). The merged tree is identical to the reviewed head. Production deployment `dpl_8VdSUcYKKL5tKYtBmjKCYtibRzNt`, built from `e04912e1`, serves <https://stratellar.com> and `www.stratellar.com`. The identified rollback target, pre-release deployment `dpl_ACk4bZEZZfWF65YJM6thPKnyqdDV` (from `431e29aa`), was not needed.

- Before merge: all 14 checks passed on the exact head `0e8b61b2`, and the pull request was mergeable with `main` unchanged at `431e29aa`.
- Record index on production: 879 records before and 960 after, with 81 added and none removed. `releasedOn` is 2026-12-11, `legalStatusAsOf` remains 2026-11-12, and the corpus digest is `86b841ac9e8cc4ad1deaa4a5315b6fe04c7b387bceb1c4966ff6f3af86758e54`. The final population digest recomputed from production records matches `365bb4ec263ddd056dc5f8c706cedc438a3c0995cdc9b7127b11425451c116ed`.
- Production acceptance (scripted, 0 failures): all 83 added and edited records resolve on production. The graph holds 960 nodes and 1,992 edges (response digest `9ca44c4573b592016952653879a1108a60d494407604586b88e610d4e6c8a33d`), in agreement with the record index. The financial status history export has 200 rows, including all nine new commitments, and the JSON and CSV exports carry the added rows. The Songwe Hill project and designation cite Article 2, row 11. The Balama loan reads "up to US$150 million" under BDR(23)42, and the Section 48C source carries `datePublished` 2025-01-17. Twelve events are `verified` and the two company-only events remain `provisional`. The Controls files match their pre-release hashes. None of the 26 excluded candidates is present or returned by the API, and the exports carry no private marker. The 32 new or corrected public pages return 200, and `audit:production-parity` reports IN_SYNC.
- Atlas on production: search, graph navigation, evidence locators (the corrected Songwe Hill row 11 among them) and the integrity check passed at 1440, 375 and 390 px, with no horizontal overflow and no console errors.
- Release evidence and the founder's attestation are archived privately outside the repository.
- Limits: the access-protected preview deployment was not tested, and there was no screen-reader or real-device pass. The two company-only events stay provisional. Several disbursement and contract statuses (Balama, Vidalia, Ampasindava and Songwe Hill) rest on company filings because no official disbursement source was located, and the 48C figure remains the applicant's own disclosure. The parity audit checks public data, not the deployment SHA, which comes from the Vercel and GitHub deployment records. The branch `claude/africa-2026-12-release` remains on the remote.

## 2026-12-11 — African intelligence expansion (feature branch, pull request for merge)

**On `claude/africa-2026-12-release`, cut from `main` `431e29aa`.** This is the approved African intelligence population from the private release-candidate archive, admitted unchanged apart from the founder's corrections. Maintainer: Benjamin Yang. Not merged or deployed when this entry was written.

- Population: 92 rows. There are 81 new rows: 14 events, 36 sources, 12 organizations, 8 projects, 9 financial commitments and 2 designations. Eleven existing rows were edited: the `eu` and `us` jurisdictions' event links, the notes for seven materials, and the Songwe Hill project and designation. The record count goes from 879 to 960. No control measure, framing claim, milestone, programme or watchlist row changes. The Controls release archive and `legalStatusAsOf` (2026-11-12) are unchanged. `lastUpdated` and `revisedOn` move to 2026-12-11.
- Coverage: the new projects are in Angola (Longonjo), Madagascar (Ampasindava), Mozambique (Balama), Namibia (Uis), Tanzania (Epanko) and Zambia (Kakosa, Kazozu), plus Vidalia in Louisiana, the US processing site for Balama graphite. Songwe Hill (Malawi) already existed and gains its DFC funding row. TechMet's DFC equity for Phalaborwa (South Africa) is recorded against TechMet, with no project link, because no source allocates the money to the project. A project's location is recorded apart from the issuing actor: every new instrument comes from the United States or the European Union, and no African government is coded as an actor. The EU designations are Epanko and Uis (decision of 8 December 2026).
- Founder decisions (11 December): the release decisions A–E and the Balama correction were approved. "Up to US$150 million" is retained, matching DFC Board Resolution BDR(23)42. Corrections C1–C9 were approved, including both optional ones. C3 records fifteen additional uncoded entries. C8 keeps the 48C figure as applicant self-disclosure and separates allocation from certification and realization of the credit. Release date: the actual production release date.
- Human source attestation (founder, about 18:29 ET, 11 December), verbatim: "The twelve official-source event claims have been reviewed. Proceed with recording my confirmed attestations, preserving the distinction between official evidence and company-attributed information. Record January 17, 2025 as the DOE Section 48C source publication date, and retain the prospective, feasibility-dependent nature of Kazozu's annual production figure. Complete the remaining release gates and proceed through verified production under the existing conditional authorizations. No further discretionary research." The twelve anchored events are therefore `verified` with `verifiedAt` 2026-12-11. The two events supported only by company filings (the Balama waiver disbursement and the Syrah DOE forbearance) remain `provisional`. The 48C source now has `datePublished` 2025-01-17. The Kazozu summary states that the production figure is a prospective study scope that depends on the feasibility study. The internal archive pointer in the TechMet commitment note was removed.
- Population digest: SHA-256 of the sorted `[id, record digest]` pairs over the 92 approved rows. Each record is serialized as canonical JSON with sorted keys and no whitespace. Original: `3588b2444534ec2fce2d31b1b099bc130dd208ba79062b0bcbee5707ad122a41`, recomputed and matched. Final, after the corrections and attestations: `365bb4ec263ddd056dc5f8c706cedc438a3c0995cdc9b7127b11425451c116ed`.
- Tests: the new pins follow the added rows. Record index and graph nodes go from 879 to 960, F5 pathway edges from 402 to 423, and public bodies from 962 to 1,057. There are now 118 commitment rows, 16 execution gaps and 5 funded gaps, and 38 conditional rows across 30 projects. The EU has 4 projects with capital. Material-dossier counts and the tungsten timeline (now ending 8 December 2026) change, the 12-November-to-11-December date pins move, and the native-milestone fixture now lands on Longonjo. The cutoff-impact test keeps its November audits on the pre-release corpus (`431e29aa`). It adds a test that admits only this population, keeps the legal as-of date and keeps the two company-only events provisional. Each pin was traced to the added rows before it changed.
- Checks (local worktree with full Git history): validate; 1,709 tests; typecheck; lint (0 errors, 32 baseline warnings); `release:check --require-approved` (81 added, 2 corrections, 9 unclassified edits to jurisdiction and material rows, 868 unchanged); editorial check; distribution check (1,057 responses); graph (960 nodes, 1,992 edges); pathway and lifecycle audits; production build with the synthetic corpus; build scan; markets CSV parity (0 differences); public package build and verify. On a local production server, all 81 added records and the two edited Songwe Hill rows resolved. Each appeared through the API (sources through the source list), on its page and in the sitemap (designations have no page), in the record index and in the graph. CSV exports and all nine new financial status histories were present. The Atlas passed search, evidence trails, the corrected Songwe Hill locators (Article 2, row 11) and the integrity check at desktop, 375 and 390 px, with no console errors. A leak scan of the build against the archive's deferred and rejected identifiers and private markers found nothing.
- Open: merge, production deployment and production acceptance.

## 2026-12-11 — Commissioned research on Advisory released to production

**Released and verified in production.** Pull request [#350](https://github.com/VSSpowerlifting/stratellar/pull/350) merged into `main` as merge commit `ff9476b568f495311df45f63d75436c6e66a4ae1` (base `24fe4e87`, reviewed head `ca4b4856`; merge pinned to that head). Production deployment `dpl_J4A6gZ8ZM9ACv6vTvAVD9FkkACfo` built from `ff9476b5`. Live at <https://stratellar.com/advisory>.

- Founder approval (11 December): the founder concurred with the implementation decisions (the offering-to-service-area mapping and the earlier-address mapping), the institutional documentation and the typography adjustments, and authorized the merge of #350, production verification and this record. No further design or development work is authorized.
- Before merge: `main` unchanged at `24fe4e87`; the `validate`, Isolated Chromium, `reference-downloads` and Vercel checks passed on the exact head `ca4b4856`; the merged tree is identical to the reviewed head. After merge, `validate` passed on `ff9476b5` and Vercel reported the production deployment complete.
- Production checks (1024 and 375 px wide): `/advisory`, `/contact` and `/` return 200 on <https://stratellar.com>, and `www.stratellar.com` redirects to it; `/advisory` carries the five offerings, the founder's sentence beside "Research deliverables" and "Please omit confidential information from your initial inquiry." beneath the closing request; the ten earlier fragment identifiers are each present once, and `/advisory#regulatory` opens on Regulatory & Policy Assessment; the reading-text sizes of the corrective pass are in effect; all 46 internal links on the page, the 12 study files among them, return 200; no console errors; no horizontal overflow.
- Inquiry links: the seven `mailto:` links on `/advisory` (one per offering, plus the general request in the opening and in the closing band) are character-identical to those `researchInquiryHref` produces from the merged source: the corporate address, the subject `Research inquiry | Stratellar` or `Research inquiry | [Offering name]`, and the prefilled message. The Contact page's "Commission research" pathway opens the general inquiry, and the homepage Advisory panel's "Explore commissioned research" leads to `/advisory`. The links were read back and not used; no message was sent.
- Public API: `audit:production-parity` against <https://stratellar.com> reports IN_SYNC. Research pages, data and API responses were not changed by this release.
- Limits: no screen-reader or real-device pass; mail-client behaviour not tested; no human editorial review recorded. The branch `claude/exciting-bouman-ff9458` remains on the remote.

## 2026-12-11 — Commissioned research on Advisory (feature branch, pull request for merge approval)

**On `claude/exciting-bouman-ff9458`, cut from `main` `24fe4e87`. Not merged, not deployed.** Founder brief of 11 December; public copy supplied by the founder and set verbatim.

- Page: `/advisory` presents five commissioned research deliverables (Targeted Intelligence Brief, Bespoke Market Assessment, Competitive & Supply Chain Intelligence, Financial Analysis & Modelling, Regulatory & Policy Assessment). Each row sets the offering beside **Representative research**: seven published studies, each shown once, with the files each study's own page already publishes. The line beside the heading is the founder's: "Selected publications from Stratellar’s independent research portfolio." No prices, turnaround commitments, client names or outcome claims.
- Commissioning: every request is a `mailto:` to the existing corporate address with an editable prefilled message (`researchInquiryHref` in `lib/site.ts`); subject `Research inquiry | Stratellar` or `Research inquiry | [Offering name]`. No form or backend. The Contact page's commissioning pathway and the homepage Advisory panel ("Explore commissioned research") were brought into line.
- Sample deliverables: `sampleDeliverables` in `lib/commissioned-research.ts` is empty, and the page prints nothing for it. An approved file is added as one entry plus one file under `public/samples/`; procedure and approval conditions in `docs/institution/sample-deliverables.md`.
- Tests: new `tests/commissioned-research.test.ts` (approved copy verbatim, inquiry links, study titles against the research index, every listed file against `public/` and its study page, the sample register). Two existing assertions changed deliberately: the homepage Advisory action label, and the Advisory independence statement that replaced the old illustrative-questions line.
- Checks: validate, typecheck, lint (0 errors, 32 baseline warnings), 1,705 tests, build. Local render checks at 1440, 820 and 390 px: axe-core 0 violations on `/advisory`, `/contact` and `/`; no horizontal overflow; 32 keyboard stops with visible focus; reduced motion honoured; all internal links and 14 files return 200. Record and screenshots in `docs/design/reviews/commissioned-research/`.
- Corrective pass (11 December, after the founder approved the design and implementation): founder's sentence beside the section heading; "Please omit confidential information from your initial inquiry." beneath the closing request; the previous page's ten fragment identifiers restored (`legacyAnchors`, tested); reading text in the offering rows about a tenth larger, a little less on a phone, with the hero, offering headings and global type unchanged; `docs/institution/advisory.md` gains "Public offerings and approved service areas", mapping the five public offerings to the four approved service areas with every acceptance requirement and exclusion unchanged (one-line cross-references in `practice.md` and `portable-context.md`). Checks after the pass: validate, typecheck, lint (0 errors, 32 baseline warnings), 1,707 tests, build; axe-core 0 violations and no horizontal overflow on `/advisory` at 1440, 820 and 390 px.
- Not changed: research pages, data, API responses.
- Limits: no screen-reader or real-device pass; no human editorial review recorded. Open: founder confirmation of the offering-to-service-area mapping and of the earlier-address mapping, and merge approval.

## 2026-12-08 — Controls Release II: A10 correction (feature branch, pull request for merge approval)

**On `claude/controls-release-ii-a10-correction`, cut from `main` `4b0ff84a`. Not merged, not deployed.** Founder decisions and editorial approval of 8 December applied; record in `docs/analysis/controls-release-ii-a10-correction-decision-2026-12-08.md`.

- Data: the gallium–germanium, antimony and superhard-materials announcements' licensing clauses now carry a revoked status from 1 December 2024 (Annex 2 of Announcement No. 51 of 2024). Three new successor clauses under the 2024 Dual-Use Items Export Control List event record the List entries, with no stage (option A). The graphite clause cites both legal instruments. The List event discloses the gazette date. Release I archive (`data/releases/controls/2026-11-12/`) unchanged; `PUBLIC_CONTROLS_DOWNLOAD_CLAUSES` stays 53.
- Public method: at the founder's direction `/methodology` carries one sentence on the research method (language-model-assisted research, primary-source verification, human editorial oversight); the examination procedure and the founder's approval statement stay in the private release record. RUNBOOK step 5 points to the internal procedure. The integration feed and its register are unchanged, so feed release ids stay pinned (deferral accepted by the founder).
- Tests: new `tests/controls-a10-correction.test.ts`; counts moved only where the three new clauses add graph nodes/edges and response bodies (879 nodes, 402 F5 edges, 962 bodies, cutoff impact +11), each traced before the pin was changed.
- Interface: clause pages head the scope with "Scope of control" and say plainly when no supply-chain stage is recorded; `/compare` explains that China's current List licensing controls record no stage, so the lattice shows only the revoked earlier controls.
- Checks: validate, typecheck, lint, 1,695 tests (the cutoff-impact test included), build, distribution check (962 responses). Public responses against `4b0ff84a`: 3 added (the successor clauses), 33 changed, none removed; `/api/export/controls-snapshot.zip` byte-identical.
- Founder corrections before merge (8 December): the antimony successor scope restores the inorganic-element purity basis, the named organic compounds (trimethyl- and triethylantimony) and diluted-hydride coverage; the superhard successor scope restores the special-design (专门设计或制造) requirements and the technical thresholds of 2A901, 2B005, 2B901 and 2C901; the List event names three earlier announcements, not four. A test checks the qualifiers in the record, the control-measures CSV and the JSON dataset. The commercial package profile (`schedule-a-baseline-v1`, kept under F2) withholds product-scope wording, so the qualifiers do not travel in it as text.
- Revision date 2026-12-08 is the founder's admission date. Open: merge approval.

## 2026-12-06 — Atlas discoverability released to production

**Released and verified in production.** Pull request [#345](https://github.com/VSSpowerlifting/stratellar/pull/345) merged into `main` as merge commit `5c250813fd09879e9d5718276b844fa7c90d7aef` (base `3873f9c4`, reviewed head `8adf0d86`; merge pinned to that head). Production deployment `dpl_E67KeyRS91SerQw13V9VEWGcRkAK` built from `5c250813`. Live at <https://stratellar.com> and <https://stratellar.com/intelligence/explorer>.

- Before merge: `main` unchanged at `3873f9c4`; public diff and commit history scanned for restricted content (none); the `validate` and Vercel checks passed on the exact head; all 959 public API response hashes on the local production build identical to `3873f9c4`.
- Production checks (Chromium, 1440 and 390 px wide): the header carries "Atlas" on desktop and in the mobile menu; the homepage block shows the cropped capture and the prescribed copy and leads to the Atlas; the opening view shows the statement, the release counts (876 records, 1,862 documented relationships), the instruction and a passing integrity check; Copper, Rare earths and China each return results; the three guided investigations restore from their links; reload, Back and Forward keep the investigation; on a phone the instruction shows without scrolling and the Menu opens an investigation; no console errors; no horizontal overflow.
- Public API: all 959 baseline responses return 200 from production with hashes identical to `3873f9c4`; `audit:production-parity` reports IN_SYNC.
- Limits carried from the entry below, unchanged: "documented relationships" counts structural references as well as evidenced relationships; at 1440 × 900 the opening panel scrolls to reach the third investigation and "How to explore"; tooltips are title attributes; the phone search placeholder is cut short; no screen-reader or real-device pass; no accessibility conformance claim. The wording listed there for founder review remains open.
- No further product development is scheduled from this entry. Phase V (commercial collateral, outreach, advertisement) has not begun.

## 2026-12-06 — Market Monitor data refresh (World Bank December 2026, IMF PCPS November 2026)

- World Bank Pink Sheet: December 2, 2026 workbook (SHA-256 `d7a05495…ecc4e14`, 588,632 bytes), release `wb-pink-sheet-monthly-2026-12`, all seven series through **November 2026** (263 months each). Seven observations added, no back revisions. November values match the December Pink Sheet PDF (aluminium 3,093; copper 13,109; nickel 15,646; tin 44,151; zinc 3,735; lead 1,837; platinum 1,421). Next scheduled update stated as January 5, 2027.
- IMF PCPS: SDMX response published 2026-11-10 (landing page "Excel Database: November 2026"), release `imf-pcps-2026-11`, cobalt, palladium and rare-earth carbonate through **October 2026**. Three observations added; one revision, cobalt September 2026 42,212.619… → 42,052.909… US$/t (−0.38%). Raw XML replaced in `data/markets/imf-pcps/raw/`.
- USGS MCS 2026: re-downloaded CSV matches the pinned SHA-256 and the ScienceBase item is unchanged since 2026-05-27; no update, files byte-identical.
- Only pinned constants in `scripts/ingest-markets.ts` and `scripts/ingest-markets-imf.ts` changed, plus the data-tied fixture in `tests/markets.test.ts` (263 months, last period 2026-11). Ingests are deterministic (two runs, identical output).
- Checks: validate (35 market series), typecheck, lint (0 errors, 32 baseline warnings), 1,676 tests, distribution check (959 responses), build with staged synthetic corpus, build scan, markets CSV parity (0 differences across 2,663 observations, up from 2,653). Public response baseline against `origin/main`: only `/api/export/markets.csv` changed.

## 2026-12-06 — Atlas discoverability, navigation and first-time experience (local branch, unpublished)

**Local release candidate on `claude/atlas-discoverability`, cut from `main` `3873f9c4`. Not pushed, no pull request, not deployed.** A bounded navigation and wording assignment; the public wording was prescribed by the founder. No renderer, data, API or dependency change.

- Site: "Atlas" joins Records and Markets in the header (desktop and mobile). The homepage record section features the Atlas with a capture of the opening view and the prescribed copy.
- Atlas header: lockup and "Home" lead to the main site; the title no longer resets an investigation; Search, Investigations, the integrity indicator, Data and a site Menu follow. "New investigation" is the explicit way to start over. On a phone, Home, Investigations and Data fold into Menu.
- Opening view: prescribed statement, release counts read from the relationship document, suggested searches (Copper, Rare earths, China) that run the existing search, a "How to explore" disclosure and the three guided investigations under accessible questions. The precise analytical question shows once an investigation is open. Labels and tooltips renamed as prescribed; "Step here" is gone.
- Verified on a local production build: validate, typecheck, lint, 1,676 tests, build, distribution check (959 responses), build scan, release check and editorial gate pass; all 959 public API response hashes are identical to `3873f9c4`. In Chromium at 1440, 390 and 360 px: discovery from the homepage and header, suggested searches, the three investigations from the opening view, the menu and the phone Menu, follow, inspect evidence, Back and Forward, reload and deep-link restoration, trail sheets, "New investigation", no console errors, no horizontal overflow, axe-core (WCAG 2 A/AA) with no violation on the opening view, an open investigation and the homepage. An independent multi-agent review of the diff ran before the commit; its confirmed findings (suggestion ranking, focus after menu selection and reset, the question strip overlapping the graph, the integrity panel between 641 and 693 px, guidance popover dismissal) were corrected and the gates and browser checks rerun, with 660 and 768 px added.
- For founder review (wording not prescribed): the "Keyboard" line in "How to explore"; the "Guided investigation · 0N — Label" strip; the evidence panel's empty text; reworded screen-reader help; the header labels "Home", "Investigations" and "Menu"; the "Guided investigations" and "Data" headings in the phone Menu.
- Founder approval of `e5a5f352` carried two adjustments, both made: the homepage capture is cropped to the network (no release counts or version), and on phones the instruction "Select a record…" follows the statement so it shows without scrolling.
- Limits: "documented relationships" counts structural references as well as evidenced relationships (the legend keeps them apart); at 1440 × 900 the opening panel shows the three investigations and scrolls to reach "How to explore"; tooltips are title attributes (no touch equivalent beyond the visible labels); the phone search placeholder is cut short; no screen-reader or real-device pass. Detail in `docs/product/intelligence-explorer/README.md`.
- Phase V (commercial collateral, outreach, advertisement) has not begun.

## 2026-12-06 — Phase IV closed: Intelligence Atlas released to production

**Released and verified in production.** Pull request [#343](https://github.com/VSSpowerlifting/stratellar/pull/343) merged into `main` as merge commit `0496fed49a9233869d2349f10fb04528eadd9b2f` (parents `3ffe33a4` and the reviewed head `d44bf8e3`; implementation history preserved, merge pinned to that head). Production deployment `dpl_2iTxk3tBuJxVEMkSJo4ZiGubR1Ff` built from `0496fed4`. Live at <https://stratellar.com/intelligence/explorer>.

- Final adjustment (`d44bf8e3`): the third investigation asks "What documented relationships connect JOGMEC and Lynas?". Evidence qualifications and nonallocative financing wording unchanged.
- Before merge: clean worktree, `main` unchanged at `3ffe33a4`, public diff and commit messages scanned for restricted content (none), all checks on the exact head passed (validate, isolated Chromium checks, reference downloads, Vercel). `vercel.json` disables deployments for non-main branches, so there was no preview; verification ran on a local production build and then on production.
- Production checks: the Atlas returns 200 and its integrity check passes; the three investigations restore from their URLs (5, 5 and 4 records) and open trail sheets with 6, 9 and 3 source links; relationship direction wording, keyboard search, following and Back, the bounded unknown-key notice and "Report an error" to `/contact` behave as reviewed; `/intelligence`, `/explore` and `/data` link to the Atlas; no console errors; no horizontal overflow at 351px; axe-core reports no violation on desktop. All 959 existing API responses return 200 with hashes identical before and after the release. The distribution check passed on the released tree.
- One production-only observation, nonblocking: axe-core flags the "Intelligence Atlas" text link at phone width for target size. This is the small text-link touch target already deferred.
- Deferred, accepted: label crowding on a long trail at phone width; small text-link touch targets; focus returns to the page body after a few self-closing controls; focus rings clipped in three toolbars; no layout fallback for very short viewports; no route error boundary or fetch timeout; no screen-reader pass; no cold-cache, throttled or real-device performance measurement. No accessibility conformance claim.
- Demonstration workflows (each restores from its link on the opening view): regulatory, what has modified the October 2025 re-export licensing clause; financing, which project one component of the CHIPS award to USA Rare Earth sits against; organizational, the documented relationships connecting JOGMEC and Lynas, where the equity amount is unsplit and counted toward no project.
- **Commercial validation remains outstanding.** The Phase III customer-validation gate was waived, not satisfied. Everything above is internal verification and is not evidence of customer demand.
- Next phase: commercial demonstration and validation. No further product development is scheduled from this entry.

## 2026-12-06 — Phase IV: Intelligence Atlas release candidate (local branch, unpublished)

**Verified local release candidate. Awaiting founder publication authorization. Not pushed, not deployed.** Branch `claude/priceless-solomon-0e2f64`, base and current `origin/main` `3ffe33a4` (main has not advanced; nothing inherited), approved product checkpoint `45bb6c4a` (kept as local branch `atlas-approved-45bb6c4a`). The candidate SHA is the commit that carries this entry.

- Scope: bounded release preparation. No design, architecture or feature change.
- Corrections: (1) a linked record's card and canvas label worded a same-kind relationship from the wrong side (JARE read "Helped establish · JOGMEC"); the phrase now follows the record the card names. (2) "Report an error" pointed to `/corrections`, which does not exist; it now goes to `/contact`. (3) An integrity check that throws now fails closed in place of "not run". (4) A malformed `trail` key is no longer echoed into the notice. (5) The inspector tablist holds only tabs (the one automated accessibility violation). (6) The no-match note is announced. (7) Copy: "Explorer" in a load error, the integrity-unavailable note, the legal-status line, the coverage sentence, the third investigation's question and the page description.
- Verified on the production build (`next start`): three investigations restore from their URLs with the integrity check passing, trail sheets render, keyboard-only investigation completes, loading, empty, retrieval-failure and integrity-failure states behave, axe-core reports no WCAG A/AA violation on the opening, record, evidence, sheet and mobile views.
- Gates on the final tree: validate, typecheck, lint (0 errors, 32 baseline warnings), 1,676 tests, build, distribution check (959 responses), build scan, release check and editorial gate all pass. `scripts/public-response-baseline.ts` at `3ffe33a4` and at the candidate: 959 response hashes, identical.
- Deferred, nonblocking: label crowding on a long trail at phone width; small text-link touch targets; focus returns to the page body after a few self-closing controls; focus rings clipped in three toolbars; no layout fallback for very short viewports; no route error boundary or fetch timeout; no screen-reader pass; no cold-cache, throttled or real-device performance measurement.
- Stated limits: no full accessibility conformance claim. The Phase III customer-validation gate was waived, not satisfied; all evaluation here is internal.
- Next action: founder publication authorization, then push, pull request, merge pinned to the reviewed head, deployment and the production checklist in `docs/product/intelligence-explorer/README.md`.

## 2026-12-06 — Phase IV: Intelligence Atlas, spatial network and precision drawing (local branch, unpublished)

**Ready for founder product review. Not pushed, not deployed.** Branch `claude/priceless-solomon-0e2f64`, base `3ffe33a4`, built on checkpoint `21f2cb9c`.

- The founder approved the `21f2cb9c` shell, palette, typography, category colours, inspector and Evidence Trail in principle and directed two refinements: a multidirectional network in place of the three opening pathways and category columns, and a restrained "precision" drawing style.
- `/intelligence/explorer` now opens on one record (JOGMEC, first step of the organizational investigation) with its recorded relationships around it and up to six linked records expanded. A focused record keeps earlier steps in place and opens new relationships outward; several linked records can be expanded at once. The three investigations stay as entry points.
- Drawing: straight fine lines (arcs only for two relationships between one pair), ring-and-centre marks, one halo with tick marks on the current record, flat opaque panels, 3 px corners; blur, glow and decorative gradients removed.
- Changed: `lib/explorer/atlas.ts` (`openingScene(index, focal, …)`, `focusScene(…, { expand })`, `FOCUS_CAP`), `components/explorer/field.tsx`, `components/explorer/atlas.tsx`, `app/intelligence/explorer/atlas.css`, the two scene tests. Loader, integrity check, graph semantics, search, URL state, evidence, trail and trail sheet unchanged. No dependency, API response, export or schema changed.
- Semantics held: every drawn line is a served relationship between two drawn records; no line joins two records through a shared context record; evidenced solid, structural dashed, both worded; position carries no meaning and the legend says so; omitted relationships are counted; no totals; no verified badge.
- Review package: `docs/product/intelligence-explorer/README.md`, section "Intelligence Atlas (current build)", with eleven regenerated screenshots.
- Stated limits: internal evaluation only; Phase III validation gate remains waived and is not evidence of demand; production bundle size unmeasured; no screen-reader pass.
- Next action: founder product review. Push, pull request and deployment each need separate authorization.

## 2026-12-06 — Phase IV: Intelligence Atlas, institutional design alignment (local branch, unpublished)

**Release candidate for founder review. Not pushed, not deployed.** Branch `claude/priceless-solomon-0e2f64`, base `3ffe33a4`, built on `31a3074d`.

- Founder directive: the Atlas and the Markets tool read as two institutions; align the Atlas to the site's information design without changing the graph architecture, renderer or functions. Combined with the earlier polish items (graph scale, label legibility, card placement, opening copy, copy review, accessibility, lint attribution).
- Palette and components (`app/intelligence/explorer/atlas.css`, `components/explorer/field.tsx`): plaster ground, white plates, hairline rules, square corners, graphite ink, malachite as the one accent; selected controls marked as in Markets. Category inks are the Markets series inks deepened for 4.5:1 text contrast: Policy `#3562ad`, Capital `#8a5e0e`, Execution `#7d3d83` (was green; moved so no category reads as malachite), Context `#5f656b`. The top bar uses the standard lockup.
- Type: Newsreader for headings, record names, quotations and reading text; Archivo kept for compact interface text; JetBrains Mono for ids. Spectral was rendered side by side and not chosen (Markets and the site are Newsreader; Spectral is loaded at 400/500 only and sets wider). One token, `--at-serif`, switches it.
- Framing: `rest()` in `field.tsx` fits the largest scale at which marks and names clear the panels and shows the whole trail when legible. Names are larger, darker and wrap to two lines; cards choose the least-obstructing of six positions. Relationship lines were darkened for the light ground.
- Copy: opening statement replaced with the founder's two lines; the coverage note and the graph's accessible name reworded. Evidence wording (evidenced/structural, context, position carries no meaning) unchanged.
- Lint: the six warnings above the 32-warning baseline were all in untracked local screenshot scripts under `.playwright-mcp/` (git-ignored), none in committed code; the scripts were removed and lint is back at 32.
- Gates on the final tree: validate, release-check, editorial gate, typecheck, lint (0 errors, 32 pre-existing warnings), 1,675 tests, build, distribution check (959 responses), build scan (10,047 files). Chromium renders at 1440×900 and 390×844 compared with `/markets`: no console errors, no horizontal overflow.
- Known limits: on a phone-width stage, names along a long trail can still overlap; contrast was computed for the palette pairs, with no automated audit tool and no screen-reader pass; the Phase III validation gate remains waived and evaluation is internal only.
- Next action: founder review. Push, pull request and deployment each need separate authorization.

## 2026-12-06 — Phase IV: Intelligence Atlas, constellation direction (local branch, unpublished)

**Ready for founder product review. Not pushed, not deployed.** Branch `claude/priceless-solomon-0e2f64`, base `3ffe33a4`, built on checkpoint `18473b32`.

- The founder's "Definitive Creative Direction" selected the Intelligence Constellation territory and marked the stratified, timeline-led Atlas (`18473b32`) visually unapproved. `/intelligence/explorer` now opens on three named investigation figures and focuses on one record with its recorded relationships in category columns. Public name stays "Stratellar Intelligence Atlas".
- Rewritten: `lib/explorer/atlas.ts` (`openingScene`, `focusScene`, `FOCUS_CAP`), `components/explorer/field.tsx`, `components/explorer/atlas.tsx`, `app/intelligence/explorer/atlas.css`; `page.tsx` loads Archivo for this route only (a departure from the single-family rule, for the founder to confirm). Loader, integrity check, graph semantics, search, URL state, evidence, trail and trail sheet unchanged. No dependency, API response, export or schema changed.
- Semantics held: every drawn line is a served relationship; evidenced solid, structural dashed, both worded; position carries no meaning beyond grouping and the legend says so; context records are never passed through; omitted relationships are counted; no totals; no verified badge.
- Tests: 12 in `tests/intelligence-explorer.test.ts` (the two scene tests rewritten for the new scenes).
- Review package: `docs/product/intelligence-explorer/README.md`, section "Intelligence Atlas (current build)", with eleven regenerated screenshots.
- Stated limits: internal evaluation only; Phase III validation gate remains waived and is not evidence of demand; production bundle size unmeasured; no screen-reader pass.
- Next action: founder product review. Push, pull request and deployment each need separate authorization.

## 2026-12-06 — Phase IV: Intelligence Explorer (local branch, unpublished)

**Ready for founder product review. Not pushed, not deployed.** Branch `claude/priceless-solomon-0e2f64`, base `3ffe33a4`.

- `/intelligence/explorer` is a static page whose client reads fifteen public paths (`/api/v1/relationships`, `/api/v1/record-index`, `/api/v1/control-status`, twelve list endpoints) and nothing else. No API response, export, schema or dependency changed; `distribution:check` still reports 959 responses.
- Design selected from three concepts: a record ledger with an evidence trail. The trail records each step with its evidence class (solid malachite rule for evidenced, broken grey rule for structural, always with words); material, jurisdiction and source records start or end a trail and are never passed through. The trail sheet writes the trail out with served meanings and limits, sources, release digests and licence, for print or plain text. Links carry the whole state and fail closed. The browser recomputes the release digests and reports "Integrity check passed", stating that this does not authenticate the publisher.
- Entry points: footer and sitemap (`secondaryNav`), `/intelligence`, `/explore`, `/data`.
- Gates on the final tree: validate, release-check, editorial gate, typecheck, lint (0 errors, 32 pre-existing warnings), 1,673 tests (10 new in `tests/intelligence-explorer.test.ts`), distribution check, build, build scan.
- Review package: `docs/product/intelligence-explorer/README.md` (primary user, three investigations, three concepts and scores, signature capability, screenshots, verification, limitations, commercial validation guide).
- Stated limits: internal evaluation only, no external usability testing; the Phase III validation gate remains waived and is not evidence of demand; production bundle size and deployed network timings not measured; no screen-reader pass or automated accessibility audit.
- Next action: founder product review of the local branch. Push, pull request and deployment each need separate authorization.

## 2026-12-06 — Phase III released: `/api/v1/relationships` in production

**Released and verified in production.** Pull request #341 merged `claude/phase-iii-release-candidate` (head `30fbf27d`) into `main` as merge commit `1de21051`, whose parents are `5ca7a679` and `30fbf27d`. The merge was pinned to that head after CI (`validate`) and the Vercel checks passed on it, with `main` unchanged at `5ca7a679`. The reviewed implementation commits (`23217d84`, `a9375c1b`, `e83bb483`) are preserved in the merge, and the local review tag was not pushed. Production deployment `G7fRCuYkBRrwh3mjKtZKLPPjo8Xw` (Vercel status on `1de21051`).

- Corrections before the push, as three commits after `d465bbf5`: `/data` says the 2026-11-12 Controls snapshot was issued before Stratellar began identifying licence terms in each release, has no licence statement of its own, keeps its files as issued, and leaves previously granted rights unaffected (`a340da24`, `30fbf27d`); this record of the N-5 clarification and the deferred development-dependency advisories (`bb53f156`, entry below). Gates rerun on `30fbf27d` all pass (tests 1663/1663 on Node 24, 22 and 20; build scan 9,695 files with no restricted needle), and the 959 public responses are byte-identical to the reviewed candidate.
- Confidentiality: the branch's commit messages and diffs and the pull request body contain no agreement term, payer or payment detail, or private record. The only customer reference is the approved case-study page copy. A test in the reviewed commits names the private folder only as a string it rejects in served text.
- Production verification against `https://stratellar.com`, with caches bypassed: all 959 public API and export responses are byte-identical to the verified build (the same method run before the merge matched `main`'s 958). Manifest 1.3.0 lists `/api/v1/relationships` (schema `stratellar-relationships/1`, contract 1.0.0). The reference consumer (`docs/engineering/graph/relationships-consumer.mjs`) verifies the live relationships response against the live record index: 876 of 876 nodes matched, no error or warning; `corpusDigest` `7d37caae…`, `graphDigest` `03b5fe48…`, `responseDigest` `4fa3bb8e…`. Headers: `cache-control: public, max-age=3600`, `access-control-allow-origin: *`, ETag exposed. The visible text of `/data`, `/data/guide`, `/intelligence` and the WP-0 case-study page equals the verified build, including the rights notices and the case-study title and description, and none contains a candidate id, private path or personal address.
- Phase III customer validation stays waived by the founder (D-2) and recorded as not met. It is distinct from the continuing commercial-validation objective, which Phases IV and V carry.
- Carried to Phase IV: the limitations in `docs/engineering/graph/relationships-api.md`; the open Explorer decisions in `docs/engineering/graph/relationships-phase-iv.md`; the deferred development-dependency advisories (scoped lint-toolchain update); N-2, N-7 and N-8; `main` has no branch protection.

## 2026-12-06 — Phase III: integrated release candidate (local, unpublished)

**Verified local release candidate; not pushed, merged, deployed or previewed.** Branch `claude/phase-iii-release-candidate` from `origin/main` `5ca7a679`. It carries the reviewed implementation unchanged (`23217d84`, `a9375c1b`, `e83bb483`; local tag `phase-iii-reviewed-impl`), then four release commits: WP-0, WP-1, manifest 1.3.0 and these release records. Final founder authorization is required before any push, pull request, preview, merge or deployment.

**Customer-validation waiver (founder decision D-2).** The Phase III precondition of a validated customer use is waived for this release and recorded as not met. The founder's rationale, verbatim:

> A functional, publicly accessible intelligence product enables more concrete institutional demonstrations, customer discovery, and downstream integration assessment than an unpublished technical implementation.
>
> This waiver is not evidence of customer demand, commercial product-market fit, or successful institutional adoption.
>
> Commercial validation continues through Phase IV and Phase V.
>
> Public deployment, external preview publication, pushing branches, and opening PRs remain subject to final founder authorization.

The roadmap row III reads "waived for this release by the founder (D-2), not met", and the Customer-validated requirements list stays empty.

- WP-0 (the existing case-study route): the founder-approved page title and Open Graph description only. Nothing else on the page changed. The site title template appends " · Stratellar" to the browser title.
- WP-1: the founder-approved Intelligence page copy applied verbatim (metadata description, standfirst, licensing text, the seven-item commercial list, closing line). N-1 on `/intelligence`, `/data`, the licence block's `quotations` and the README. N-5 on `/data`, `/data/guide` and the API README. Documented exceptions in the licence block (`excludes`) and on `/data`: quoted source text in framing claims and website photographs, plus the existing market-data exclusion. No field-level licence marker, no new source-rights claim, no narrowed grant. N-8 not applied (no verified per-publication rights record). N-2, N-7, commercial terms, assignment documents and Apache-2.0 notices deferred.
- Manifest 1.3.0: one appended key, `relationships` (URL, schema, contract version, node types, evidence classes, integrity, change detection, limitations). A test ties it to `lib/public-relationships.ts` and the served body. Discovery: `/data`, `/data/guide`, API README, `relationships-api.md`, `releases.md`; the independent consumer gains `discover(manifest)`.
- Compatibility (`docs/engineering/graph/phase-iii-rc-compatibility.{md,json}`): 956 of 958 existing responses byte-identical; `/api/export/dataset.json` and `/api/v1/dataset-manifest` changed (licence text; 1.3.0); `/api/v1/relationships` added. No breaking change. `corpusDigest`, `graphDigest`, nodes and edges unchanged.
- Verification: all pass on the release candidate: `validate`; `release:check` against `origin/main` with `--require-approved` (876 records unchanged); `editorial:check`; `typecheck`; `lint` (no warning in a changed file); `npm test` 1663/1663 on Node 24, 22 (22.23.5) and 20 (20.20.2); `distribution:check` (959 responses, no unlisted path); `graph:intel`; `audit:lifecycle --as-of 2026-12-06`; `build` with the synthetic private corpus staged outside the checkout, then `scan:build` (9,415 files, no restricted needle); market CSV parity (0 differences across 2,653 observations). Built-artifact SHA-256 equal the baseline: relationships `d93589bb…`, manifest `8115038d…`, `dataset.json` `985fdee4…`, `markets.csv` `cc7c2aa8…` (unchanged from `main`). The independent consumer verifies the built relationships body against the built record index (876/876 nodes matched, no error or warning). Rendered pages (local dev server): `/intelligence`, `/data`, `/data/guide` and the WP-0 case-study page each have no horizontal overflow at 375 px and at 1280 px; no console error at 375 px other than dev-server reconnect messages (console not separately checked at 1280 px); screenshots taken of `/intelligence` (both widths), `/data` (375 px) and the case-study page (375 px); the WP-0 title and Open Graph description were read from the rendered document. `npm audit --omit=dev --audit-level=moderate` (the CI step): 0 vulnerabilities; lockfile unchanged from `main`. CI has not run on this branch because nothing has been pushed.
- Open before publication: founder approval of this report; the frozen Controls 2026-11-12 release carries no licence statement: `/data` now says it was issued before Stratellar began identifying licence terms in each release, that its files stay as issued and that previously granted rights are unaffected (no licence is asserted for it; the frozen files and hash-pinned companions are unchanged; any statement for later Controls releases is decided at that release); `main` has no branch protection, so a failing CI run does not block a merge: confirm CI is green on the pull request by hand before merging. The production project is not on Node 20: Vercel production deployments of `main` commits on 5 December 2026 (including `5ca7a679`) completed, and new Node 20 deployments have failed since 1 October 2026. CI's own Node 20 runs on GitHub Actions and is unaffected. Development-dependency advisories (`npm audit` without `--omit=dev`; lockfile unchanged from `main`), deferred: critical `cross-spawn` 7.0.6 (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f) reaches the tree only through `eslint` 9.39.4; all three need Windows and attacker-influenced spawn arguments. ESLint runs locally and in CI on Ubuntu runners over repository files, so neither condition holds, and the package is not in the build output or the production runtime. High `zod` 4.4.3 (GHSA-mrhx-c7xc-m3w5, memory exhaustion on oversized constrained collections) arrives through `eslint-config-next` → `eslint-plugin-react-hooks`, which validates its own lint options; no untrusted input reaches it. The seven moderate advisories (`minimatch` via `typescript-eslint`) are lint-time only. Remediate with a scoped lint-toolchain update, not in this release.

## 2026-12-06 — Phase III: connected Intelligence API (local branch, unpublished)

**Implemented and verified locally; not pushed, merged, deployed or linked.** Branch `claude/phase-iii-connected-api` from `5ca7a679`. Founder review is required before publication. The roadmap is renumbered on this branch to the founder's phase sequence (D-3: III API, IV Explorer, V commercial launch), and records that the graph may continue past Phase I.

- `/api/v1/relationships` (`force-static`) serves `stratellar-relationships/1`, contract 1.0.0. It is a field-by-field projection of `buildPublishedIntelligenceGraph(null)` with 876 nodes and 1,862 edges (1,498 evidenced, 364 structural). It covers citations, evidence boundaries and served rules text, plus corpus, graph and response digests. Every node digest equals the record index. No record, relationship or claim type is added.
- Boundary:
  - Nothing reads `lib/private/**`, candidates or the corpus variable.
  - The served bytes are identical with and without a configured synthetic corpus.
  - No lifecycle, review, notes, internal paths or redirects are served.
  - One allowlist key (93 paths) is added. `distribution:check` reports 959 responses. CC BY 4.0 is unchanged.
- The 958 existing responses are byte-identical. The baseline diff is one added line. `MANIFEST_VERSION` stays 1.2.0; manifest 1.3.0 is proposed in the docs, not applied.
- Docs:
  - `docs/engineering/graph/relationships-api.md`: contract, boundary, measurements and review record.
  - `relationships-phase-iv.md`: Phase IV compatibility and open decisions.
  - `relationships-consumer.mjs`: an independent consumer built on Node built-ins only.
- Adversarial review (3 lenses, refuting verifiers) confirmed two misstatements in the served rules text: the child-row `firstEvidenced` rule and the citations behind `record`-granularity edges. Both are corrected, and a new test recomputes every value from the served text. It also confirmed a Node 20 pipe truncation in the consumer CLI, which is fixed.
- Verification:
  - validate, typecheck and lint (0 errors) pass.
  - Tests pass 1,661/1,661 on Node 20, 22 and 24.
  - `npm run build` with the synthetic corpus staged outside the checkout succeeds, and `scan:build` finds no restricted needles.
  - Markets parity shows 0 differences, and `distribution:check` passes.
- Before publication:
  - founder decision and customer-use validation;
  - Phase II-C notices and third-party rights exceptions;
  - review of the before/after diff;
  - merging the roadmap renumbering (applied on this branch);
  - manifest 1.3.0 as its own diff;
  - a final boundary check on the merge head.

## 2026-12-05 — Phase II-B: commercial distribution infrastructure (internal)

**Released and closed, 2026-12-06.** Founder approved in substance, subject to final CI. PR #339 (branch `claude/phase-ii-b-distribution` from `c80da7e3`) squash-merged at reviewed head `fa168855` as `4ecf13c8` (2026-12-06T02:43:10Z), with the merge pinned to that head and all 16 checks passing on it, including CI `validate` and Search research experience branch QA. Spec and deviations: `docs/engineering/distribution/implementation-contract.md`; reader docs: `docs/engineering/distribution/README.md`; open rights decisions: `docs/engineering/distribution/phase-ii-c-decisions.md`; shared vocabulary: `lib/distribution-contract.ts`.

- Rights model: four categories (`open`, `public_evaluation`, `commercial`, `private_ip`) with nested audiences (public, evaluation, licensee; `private_ip` is internal only and never packaged). Category, IP basis, source terms, editorial review and licence reference are separate fields. Open material stays CC BY 4.0; other packaged categories carry the opaque reference `stratellar-written-agreement`. No licence, agreement or template changed.
- Public enforcement: every seed field and nested path must be classified (`npm run validate`); `npm run distribution:check` walks every public response, export, ZIP member, search index, sitemap and JSON-LD against the reviewed snapshot `lib/public-surface-allowlist.json`, and fails on an unlisted path, an unknown id or a synthetic marker. The founder-review set of public editorial metadata (20 fields over 8 names) is pinned by a test and left served; see the README recommendation.
- Private layer (`lib/private/*`): the corpus is read only from `STRATELLAR_PRIVATE_CORPUS_DIR`, which must be absolute, outside the repository and free of symlinks. A record ships only with an approved review whose approver is neither an AI nor an automated preparer. Projection withholds by category, review and dependency, removes references and evidence to withheld material to a fixed point, and sweeps the output for withheld ids and canary text. The graph is built from the projection. The open projection equals the public seed, graph digest, nodes and edges (F5 parity).
- Packages (`npm run package:build`, `package:verify`): written only outside the repository, the public build output and the corpus, with every path component checked for symlinks; atomic write; deterministic bytes. Manifest `stratellar-package/1` with rights, provenance, coverage limitations, lifecycle, external references, projection and graph digests, and per-file SHA-256, bytes and rows; `changes.json` against a previous package.
- Demonstration: synthetic corpora and specs in `tests/fixtures/distribution/` (ids carry `-syn-`, text carries `SYNTHETIC-RESTRICTED-CANARY`); `npm run fixtures:distribution -- --out <dir>` builds open, evaluation, commercial and commercial-v2 packages (not committed). The independent consumer `docs/engineering/distribution/package-consumer.mjs` (Node built-ins only) covers the ten demonstration items in `tests/package-consumer.test.ts`. No adoption is claimed.
- CI: the surface gate runs after validate; the build runs with a staged synthetic corpus configured and `npm run scan:build` scans `.next` for corpus paths, ids and canary text. The release gate (`release:check --require-approved`) and markets parity are unchanged.
- Adversarial review (two independent passes, boundary and leakage) and fixes: case-variant paths now refused (native realpath); a target containing a repository is refused and `--replace` replaces only an exact package directory; the parent is re-checked before the rename; the verifier and consumer accept the delivered manifest digest as a trust anchor (`--expect-manifest-digest`) and cross-check audiences, rights totals, row order, required files and `changes.json`; the consumer refuses symlinks and unknown `_rights` keys; near-copy self-approval labels are refused and AI or automated preparers must be named; field rules follow a path grammar and must name a real field; a later release must keep the recipient and agreement references; private tombstones respect package scope; public-audience packages carry no private annotations; retired corpus ids join the build scan; duplicate `package.json` scripts removed. Regression tests cover each.
- CI correction before merge: on `5dfca3c3`, CI and Search research experience branch QA failed in `tests/package-consumer.test.ts`. The corpus-configured comparison of the record index and dataset manifest ran an inline `--input-type=module` script. The repository is CommonJS, so on Node 20 and 22 the named export `buildDatasetManifest` of the tsx-compiled `lib/dataset-manifest.ts` was not visible and the subprocess failed before any assertion ran (Node 24, used locally, passed). The child now runs `tests/print-public-index-and-manifest.ts` under `--import tsx`, like the repository's other subprocess tests. The assertions and the public API are unchanged. Two independent reviews found nothing weakened. Full suite: 1,648 tests pass on Node 20.20.2, 22.23.5 and 24.15.0.
- Verification on the final branch head (`fa168855`, gates run under Node 20): validate, typecheck, lint (no findings in branch files; 32 pre-existing warnings elsewhere), test (1,648), `editorial:check` and `release:check --require-approved` against `c80da7e3` (876 unchanged), `distribution:check` (958 responses); the 958 public responses byte-identical to the `c80da7e3` baseline with the corpus variable unset and set; build with the staged corpus, then the artifact scan (9,389 files, 12 needles, none found) and markets CSV parity (0 differences across 2,653 observations).
- Limitations: the private corpus's storage, access and backup are operating choices outside the code; delivery to a recipient is not built and packages are unsigned (the manifest digest must be recorded with the delivery); approval checks are consistency checks, not authentication; with a real corpus the leak sweep matches withheld ids, not reworded prose; `main` has no branch protection, so CI gates report but do not block.
- Production results: the push run on `main` for `4ecf13c8` succeeded. Its release gate compared against `c80da7e3`, the squash commit's parent, and reported 876 unchanged, OK. The Vercel production deployment for `4ecf13c8` (`dpl_93aHpkWEn1B9Xfjc2CxHh7FWLw8o`) succeeded, and `vercel inspect stratellar.com` resolves to it.
- Observed live on stratellar.com: all 958 public responses, captured before and after the merge, return 200 and are byte-identical to each other and to the reviewed local baseline. No public response changed.
- The graph, lifecycle and distribution paths all return 404: `/api/v1/graph`, `/api/v1/intelligence-graph`, `/api/v1/lifecycle`, `/api/v1/slices`, `/api/v1/packages`, `/api/v1/private`, `/api/v1/distribution` and `/data/lifecycle/registry.json`.
- The sitemap, search index, record index, dataset manifest and full JSON export contain no `-syn-` id, no `SYNTHETIC-RESTRICTED-CANARY` text and no corpus variable name.
- CC BY 4.0 and every other licence are unchanged.
- Limitations as above. Additionally:
  - the production deployment builds without a private corpus, so the corpus-configured build scan runs only in CI;
  - packages are produced only by an operator running the scripts locally.

**Phase II-C handoff (not started).** Start from `main` at or after `4ecf13c8`. Work from `docs/engineering/distribution/phase-ii-c-decisions.md`. Those decisions are legal and commercial ones for the founder, not engineering tasks:
- what `public_evaluation` permits;
- the meaning of the IP-basis and source-terms codes, including whether a confidential source may be cited;
- the text behind `stratellar-written-agreement` (kept outside the repository);
- redistribution and mixed-category attribution;
- retention and withdrawal obligations;
- approval policy, including any second approver;
- the convention for public `notes`;
- whether review bookkeeping stays public;
- corpus storage, access and backup;
- the delivery channel, package signing and where the delivered manifest digest is recorded.

The founder-review recommendation on editorial metadata in public responses (keep them all; adopt a `notes` convention) is still awaiting decision. Engineering follow-ups should wait for those decisions. Carried forward: no branch protection on `main`.

## 2026-12-05 — Intelligence graph, Phase II-A: identity, lifecycle and reliability (internal)

**Released and closed, 2026-12-05.** PR #338 squash-merged at reviewed head `7c36823e` as `9a6f760f`, every check passing on that exact head (CI `validate` including the new release comparison gate against merge base `478b9e1f`, browser suites, Vercel preview). Push run on `main` for `9a6f760f`: success; the release gate compared with `478b9e1f` (the previous tip, which is also the squash commit's parent) and reported 876 unchanged, OK. Vercel production deployment for `9a6f760f`: success. Observed live on stratellar.com: of the 958 public responses, captured before and after the merge, exactly one changed, `/api/v1/dataset-manifest` (`manifestVersion` 1.2.0, `projectDesignations.projectId` nullable false, one `corrections` entry); all 958 equal the reviewed head's local baseline. Corpus digest `7d37caae…f441d5` unchanged (graph `03b5fe48…`, envelope `9e0516af…`). No public graph or lifecycle endpoint: `/api/v1/graph`, `/api/v1/intelligence-graph`, `/api/v1/lifecycle`, `/api/v1/slices` and `/data/lifecycle/registry.json` return 404, and the build has no such route. Not enforced: `main` has no branch protection, so the CI gate reports but does not block a merge. The gate trusts the review block it reads: an entry that first appears already `approved` passes, so an approval's authenticity rests on pull-request review.

**Phase II-B handoff (completed 2026-12-06; see the Phase II-B entry above).** Branch from `9a6f760f`. Apply `lib/distribution-policy.ts` field by field (via `lib/field-paths.ts`) to every public response and export; fail closed on any field without a declared class; prove with `scripts/public-response-baseline.ts` that the 958 responses are unchanged (current reference: the post-merge live capture, equal to the head baseline). Keep the registry and graph unserved; any lifecycle entry must be `approved` to pass `release:check --require-approved` in CI. Open items carried forward: the Phase II-A limitations above; consider requiring the `validate` job in branch protection (a settings decision for the founder).

Identity, lifecycle and release governance for the internal graph. No seed record, website file or market file changed, and nothing new is served. The only public response that changes is `/api/v1/dataset-manifest` (1.1.0 to 1.2.0, the `projectDesignations.projectId` nullability correction).

- Identity and lifecycle: `data/lifecycle/registry.json` (`stratellar-lifecycle-registry/1`) and `lib/lifecycle.ts`. Withdrawals keep a rights-safe tombstone (coarse reason code and publication-action date only); merges and splits keep successors; corrections and developments are digest-bound annotations that keep identity; same-name organizations need a `name_disambiguation` entry. A retired id is never reused, in any collection. Legal supersession stays on the event and never redirects identity. Publication status lives only in the registry, real-world status only in status histories. Docs: `docs/engineering/graph/lifecycle.md`.
- Validation: `npm run validate` now runs `lib/graph-integrity.ts` (graph build, exact F5 parity, 399 edges; reference coverage, `lib/reference-coverage.ts`; envelope digest). It runs only when every earlier check passes, so an invalid seed fails with its own errors and the graph check is reported as not run. Overhead: about 80 ms warm and 155 ms cold for the whole check, of which the build is about 50 ms.
- Release governance: `lib/release-changes.ts` and `npm run release:check -- --base <ref>` classify every record change, fail on an undocumented removal, a reused id, a deleted or rewritten registry entry, a tombstone for a served id or a missing successor, and never label an unbound change. Against `ca0c6e52`: 876 records unchanged, no failure and, after the approval below, no warning. Docs: `docs/engineering/graph/releases.md`.
- Temporal: control `until` is inclusive; graph and slice readings report `statedUntil` and `endPassed`; the slice's latest source dates give `{date, basis, sourceId}`, so an access date is never presented as a publication date.
- Acceptance fixtures: three synthetic releases in `tests/fixtures/lifecycle/` and an independent consumer, `docs/engineering/graph/release-consumer.mjs` (Node built-ins only), which resolves ids, compares releases, separates corrections from developments, processes withdrawals, carries references through merges and flags splits, reads historical control status, and verifies digests, registry consistency and provenance.
- Review: 16 confirmed findings from the adversarial review, all fixed with regression tests (cross-collection reuse, later-withdrawn successors, reordered arrays, empty annotation chains, consumer field matching, registry and dropped-collection checks, consumer reference fields, slice `until`, integrity on supplied input, the reference-coverage name rule, `answersDigest` wording, source-date basis).
- Gates: validate, typecheck, lint (0 errors; 30 warnings in untouched files), test (1,592/1,592), build, `editorial:check` against `ca0c6e52`, `release:check` against `ca0c6e52`. The 958-response baseline differs from Phase I only at `/api/v1/dataset-manifest`.
- Founder approval: the registry's withdrawal of `sources/src-interos-graphite-2023` was approved by Benjamin Yang on 2026-12-05. The entry keeps its historical publication-action date (2026-07-09), reason code and evidence commit `451309f3`, which removed the source and left `evt-cn-graphite-2023` with `src-mofcom-39` and `src-iea-graphite-2023`. The entry was prepared with AI assistance from repository history (`preparedBy: "ai_assisted"`). Fourteen DOE ids removed before release have no entries, because they were never published.
- Machine-generated candidates (SRE compatibility): a future automated research engine fits without new rules. Its records enter `data/candidates/` through the existing candidate workflow; its proposed withdrawals, merges, splits or annotations enter the registry as `preparedBy: "automated"`, `pending_maintainer`, and never approve themselves. The five classes stay distinct: experimental output stays outside the repository corpus; candidates stay private and leak-checked; verified evidence becomes canonical only through human promotion; canonical published intelligence is the seed and its registry; commercially restricted information is governed by the Phase II-B distribution policy and is never written to the public seed.
- Limitations: `COLLECTION_KEYS` is duplicated between the record index and reference coverage; a comparison spanning several releases can report `annotation_mismatch` for a record annotated in one step and edited later (compare consecutive releases); edits made before the registry read as `modified.unclassified`; a chain's intermediate digests are not recomputed; a reference field named outside the name rule is caught only by its values.
- CI release gate (closeout correction, 2026-12-05): `.github/workflows/ci.yml` now runs `npm run release:check -- --base <base> --require-approved` after `validate`. `scripts/ci-release-base.sh` resolves the base (PR: merge base with `origin/<target>`; push: the previous tip, or HEAD's first parent when GitHub reports none) and fails closed on any base it cannot verify as a commit. `--require-approved` fails any `pending_maintainer` entry (`unapproved_lifecycle_entry`); an approved review block is final (any later change fails as `lifecycle_entry_rewritten`). `--strict` stays off: pre-registry edits carry no annotation and none are back-filled. Pending entries remain valid candidates for `validate` and are never served (no public route or export reads the registry or the graph). `main` has no branch protection, so the gate reports but does not itself block a merge. Tests: `tests/release-gate-ci.test.ts` and new cases in `tests/release-changes.test.ts`.
- Next (Phase II-B, not started): the distribution policy. Apply `lib/distribution-policy.ts` field by field to every public response and export, fail closed on any field without a declared class, and prove with the 958-response baseline that public output is unchanged.

## 2026-12-05 — Material vocabulary across the public site (PR #337)

**Released and closed, 2026-12-05.** PR #337 squash-merged at reviewed head `32d96869` as `38ee97d5`, with `validate` and the Vercel preview passing. The Vercel production deployment for `38ee97d5` succeeded. Observed live on stratellar.com after deployment: `/`, `/intelligence`, `/advisory`, `/about`, `/research`, `/markets` and all seven research articles return 200; every article serves the shared opening (`.article-hero`, `opening` cover frame); the footer film credit is present; the Research index has no closing band. Escondida at 1440 × 900 live: opening 623 px, two columns, no overflow, no console errors. Not checked live: phone and tablet widths (checked locally before merge), Safari, Firefox, screen readers, the production parity audit. The workstream is closed; open items are under "Maintenance, not blocking" below.

Branch `claude/material-vocabulary`. Founder approved Studies 1 and 3 of the creative-director critique; Study 2 kept as a device, Study 4 set aside.

- Vocabulary: ivory is the ground, the dark band is slate, malachite is the seam. Pieces live in `components/firm/material.tsx` (`InlayWindow`, `SeamSlot`, `FilmCredit`) and the "Material vocabulary" block of `app/sheet.css` (`.slate-step`, `.window`, `.slot`, `.slate-cover`, `.fig-hang`, `.study-cover`, `.rows[data-pin]`, `.slate-studies`). All film placements are stills of Film 002 with the credit beside them; no new motion.
- Homepage: the Record is a slate band with a stepped top and an Inlay window that overhangs into Selected work. Masthead, research desk and Selected work are unchanged.
- Intelligence: slate cover with the Inlay window and the four release figures; Bayport photograph moved above the worked questions; "Also in the public record" hangs its three counts from a narrow slot.
- Advisory: display-scale title over a narrow Seam slot (a still; the Fault film and its Pause control are gone from this page); engagement titles pin while their detail scrolls; the studies slab is two abreast with a stepped top.
- Research index: the newest study opens the page as a full-height split cover; a stepped slate band closes it with the approved Advisory line.
- About and the shared closing band take the stepped joint.
- Data, record, Markets and article pages are unchanged.
- Known, not from this change: `/markets` overflows by 10 px at 320 px (range buttons).
- New short label "In the public snapshot." on the Intelligence cover has no recorded editorial approval beyond the founder's brief.
### Final readability pass (same PR, 2026-12-05)

- Visible film credits removed from every placement (homepage masthead and Record band, Intelligence cover and closing row, Advisory slot, About strip). Credit and CGI disclosure now stated once, in the site footer: "Cinematic imagery: *Throw*, Film 002, Stratellar Studio. Illustrative CGI." Documentary-photo captions and research-exhibit attribution untouched. `tests/home-photography.test.ts` asserts the footer line and that the homepage carries no caption.
- Advisory: each illustrative question is split into its circumstance (roman, muted) and the question (italic, slightly smaller, 37rem measure); Approach is set one sentence per line; the deliverable name is set in medium weight above its contents. Wording changes are limited to four small edits, awaiting founder approval.
- Intelligence licence note split into two paragraphs, wording unchanged. Homepage Inlay shadow softened.
- Editorial gate resolved without a new attestation: the closing Advisory band on the Research index was removed, so the page's content again matches the approved record (`ceafc3cb…e51`). The index now ends on the study list.

### Research article openings (same PR, 2026-12-05)

- All seven articles open on one composition: title block beside the cover from 1024 px, cover after the actions below that. Opening height at 1440 × 900 fell from about 1,360 to 1,470 px to about 590 to 650 px; the first body heading is on the first screen.
- FI002 (Escondida) uses the shared opening and section-heading type. Its report thumbnail, section navigation, scenario exhibit and downloads are unchanged. Its own hero rules were removed from `publication.module.css`.
- `ResearchCover` gains the `opening` frame (16:9 stacked, 3:2 beside the title). Rules: `.article-hero` and `.article-head` in `app/sheet.css`. Standard: `docs/research/AUTOMATIC_COVER_POLICY.md#article-opening-standard`; `AGENTS.md` points to it.
- Presentation only: every article fingerprint matches its review record. `tests/typography.test.ts` now asserts the shared title on FI002.

### Maintenance, not blocking

- `/markets` overflows by 10 px at 320 px (range buttons). Predates this work.
- At 768 to 1023 px the stacked cover makes the opening about 950 px tall; a narrower two-column step could be considered.
- `ResearchCover` keeps the unused-by-articles `banner` frame, and `app/globals.css` keeps the base centred `.article-hero` rule that `app/sheet.css` overrides. Both can be consolidated.
- "In the public snapshot." on the Intelligence cover was approved in the founder's brief, with no separate review record.
- Local Vercel CLI is 62.1.0; current is 68.6.0.

## 2026-12-05 — Intelligence graph, Phase I (internal)

An internal, read-only relationship graph over the published corpus, with one organization slice and a reference consumer. No route, public field, seed record, website file or market file changed.

- `lib/intelligence-graph.ts`: 12 node types (key `type:id`, digest equal to the record index), a closed registry of 29 relationship types with `meaning` and `doesNotMean`, evidence class, granularity and attestation on every edge. The builder fails closed on dangling, duplicate, cross-type, uncited, unknown-type, self-referencing and `cand-` inputs. The as-of view filters by source publication date and reports `recordSaysOn` and `publiclyEvidencedOn` separately. `diffGraphs` reports additions, changes and removals by key.
- Corpus `7d37caae…`: 876 nodes and 1,862 edges. The nine F5-0 kinds are reproduced exactly (399 edges, same citations). No derived or hypothesis edge is emitted.
- `lib/intelligence-graph-slice.ts` and `npm run graph:intel -- --slice org-mp-materials`: supply-chain exposure (2 clauses reached through recorded links, with material-level coverage listed separately), investment stage per row with no totals, opportunity evidence per project, and sync digests. `docs/engineering/graph/consumer.mjs` answers the four workflows from the slice alone.
- Docs: `docs/engineering/graph/` (README; `research.md`, precedents with adopt, adapt and reject verdicts; `inventory.md`, every relationship family and the facility, capacity, stage and ownership decisions; `lifecycle.md`, the identity and lifecycle standard and the six dates; `worked-example.md`, the MP Materials decision question and narrative; roadmap with API capabilities, static-site feasibility, the CC BY 4.0 defensibility boundary and phases I–VI; Explorer data contract; captured output). Tests: `tests/intelligence-graph.test.ts` (29 tests, including the ten negative cases and eleven review regressions).
- Second pass (5 December 2026): the builder now fails when `policyStatus: "superseded"` and `supersededByEventId` disagree, a successor is older than the event it replaces, supersession loops, or two organizations share a name or alias (case-insensitive). The slice's `eventsNotVerified` reads `verificationStatus`; new gaps `eventsWithoutRecordedVerificationDate` and `latestOwnRecordSourceDate`. A five-agent review of the new docs confirmed ten findings (supersession list, review-date and event-date fields the graph does not read, fallback order, price-floor scope, the PPA, material-level clause counts, and three inventory omissions); all fixed, plus one wording fix on material and jurisdiction `sourceIds`. Gates: validate, typecheck, lint (0 errors; 30 existing warnings in untouched files), test (1,495/1,495) and build all pass.
- Adversarial review (27 agents): 20 findings confirmed and fixed, 2 refuted. Fixes include a reference pass over every id-bearing field, uncited nodes failing closed, child rows dated by their own status history and never before their event, supersession edges cited by the successor, `derivedChangedNodes` in `diffGraphs`, an `answersDigest` that moves with the clocks, separate partial and full payment flags, context projects reached only through financing, and one material scope for exposure counts.
- Release closeout (5 December 2026): #334 (institutional product thesis) was squash-merged as `bdc54ac0`, and main was merged into this branch; the only conflict was this file, and both entries are kept. `AGENTS.md` and `docs/institution/` match main. On the reconciled head, validate, typecheck, lint (0 errors), test (1,495/1,495), build and `editorial:check` against main pass. The previous head `fc7ceaa1` passed all 15 GitHub check runs. Compared with main, nothing under `app/`, `components/`, `data/` or `public/` changes; the graph is not served. All 15 GitHub check runs passed on the final head `f5d13b4b`.
- Merge and production (5 December 2026): with founder authorization, #336 was squash-merged into main as `ca0c6e52`, pinned to `f5d13b4b`; main's tree is identical to that head. Vercel reported the production deployment for `ca0c6e52` complete. On https://stratellar.com, `/`, `/intelligence`, `/data`, `/api/v1/record-index`, `/api/v1/control-status` and `/api/v1/dataset-manifest` returned 200; the record index's `corpusDigest` is unchanged at `7d37caae9156a6a44344b7b96afa88c605231f6a8c60949e4b00748918f441d5` (released 12 November 2026); the dataset manifest is still 1.1.0; `/api/v1/relationships` and `/api/v1/graph` return 404, so the graph is not served. `npm run audit:production-parity -- --origin https://stratellar.com`, run from the merged tree, reported `IN_SYNC` (curated cutoff 2026-11-12, 8 approved industrial milestones). That audit checks public HTTP data parity only: it does not verify the exact Vercel deployment SHA, all-source freshness, document authentication, cash disbursement, physical operations or publication authorization. The deployed SHA rests on Vercel's deployment status for `ca0c6e52`, not on an independent check. Phase I is complete; identity and lifecycle decisions move to a separate Phase II session.
- Reported, not fixed: `lib/dataset-manifest.ts:139` marks `projectDesignations.projectId` nullable against a non-null type and data; `org-mp-10x-development` has no recorded parent; the MP event is verified but gives no verification date (the slice first reported it as unverified; fixed), and its framing source is secondary. Decisions needed: id-permanence and withdrawal policy, whether validate builds the graph, the allowlist for `reviewedBy`, `notes` and `lifecycleReview` in slices, and F5's status as the audited subset.

## 2026-12-05 — Institutional product thesis

The founder-approved intelligence product thesis is recorded verbatim in [practice and knowledge management](docs/institution/practice.md#institutional-product-thesis), with development principles and a statement of present capability limits. The institutional library index and `AGENTS.md` route to it. It is a required messaging reference for the website transformation and commercial collateral. This change is documentation only.

## 2026-12-05 — Marker bed language across the public site

The founder's brief extended the approved homepage to the rest of the site. Firm pages now share one order (page name, light headline, a bed, then the standfirst and the way in), drawn in `app/sheet.css` and `components/firm/firm-cover.tsx`.

- Intelligence opens on the Bayport terminal photograph and shows one control clause exactly as the pinned Controls snapshot records it, the README's three worked questions, the snapshot's files with row counts and SHA-256 values, the public and commercial terms, the Interzona case and the public-record counts. Advisory opens on the Fault cut of *Throw* (`components/firm/bed-strip.tsx`) and sets each engagement type beside its illustrative questions, approach, deliverable and published example. About carries a still of the Seam cut; Contact is three plain pathways.
- Footage outside the homepage plays only while on screen and with motion allowed, has a Pause motion control, and carries the "*Throw*, Film 002. Stratellar Studio. Illustrative CGI." credit. Reduced motion and no-script show the still.
- The research index leads with the newest study and lists the rest with their covers; article heads sit on the left edge (CSS only). `app/research/page.tsx` changed in class names and wrappers only, and its editorial fingerprint is unchanged. No article text, seed data, route or record changed.
- `PageHeading` and the record head are left-aligned with the lead beside the title; data pages keep their density and take no film. The footer labels and links are larger.
- `tests/site-wide-motion.test.ts` now counts the seven research index articles by element, since the cards no longer carry the old `grid` class.
- Local verification (5 December 2026, Chromium, dev server): 18 routes at 1440 and 390 px with HTTP 200, no page errors and no horizontal overflow; film plays and pauses on Advisory; reduced motion shows the still with no control; tab order on Intelligence reaches every link with a visible 2 px outline. Not tested: Safari, Firefox, screen readers, touch devices.
- New page copy on Intelligence (specimen labels, section headings) has no recorded human editorial approval beyond the founder's brief.
## 2026-12-05 — API integration readiness (manifest 1.1.0)

Additive changes to the public JSON API so a downstream system can sync and read legal status without scraping CSV. No seed record changed; no endpoint, field or key order was removed or repurposed.

- `/api/v1/record-index`: SHA-256 per record (canonical JSON of the list-endpoint record), per collection and for the corpus. `corpus.version` and `releasedOn` are release labels, not change signals.
- `/api/v1/control-status`, and `statusOn` appended to each `/api/v1/control-measures/{id}`: in-effect entry, next scheduled entry and `endPassed` on `legalStatusAsOf`, from the same rules as the CSV. `inEffect` is null where nothing is in effect (the CSV falls back to the first entry).
- CORS headers on `/api/*` in `next.config.ts`. Production already sent `Access-Control-Allow-Origin: *` on static 200s; this adds it to 404s and exposes `ETag`.
- Manifest 1.1.0 appends `license` (mirrors the existing /data CC BY 4.0 statement), `changeDetection`, `http`, `citations`, `fieldNotes`, `stability`; `dataset.json` appends the same `license`. Clarified `untrackedMaterialsAsStated`: some entries name tracked materials (copper, boron, lithium…) pending review.
- Docs: `/data/guide` (status JSON, `targetScopes` rule, keeping a copy current), `/data` paragraph, `docs/engineering/api/` (README, dependency-free `consumer.mjs`, captured output).
- Tests: `tests/api-integration-readiness.test.ts` (contract, digests, status equivalence with the CSV, licence mirror, CORS config, 404 bodies, boundary sweep of 958 API bodies for candidate/unpublished ids) and `tests/api-consumer-example.test.ts`.
- Adversarial review (19 agents; 14 findings, 7 confirmed, all fixed): `until` wording in control-status rules; the record index now carries `legalStatusAsOf` and says (with the manifest's `changeDetection.derivedViews`, README and guide) that date-evaluated views can change while every digest stays the same; README caching scoped to JSON endpoints; the canonicalization rule now states string escaping, with a Python recipe checked against 296 live digests; the boundary sweep's known-wording allowlist is pinned to exact records (mutation-tested).
- Verification: validate, lint (0 errors), typecheck, 1466 tests, build, editorial:check. Route-by-route comparison with main (`4e52af98`): only dataset.json, the manifest and the 54 control-measure details differ, and stripping the appended keys reproduces main's bytes. `next start`: CORS on 200/404, query strings ignored, POST 405. Production (pre-change) sends ETag/304 and answers OPTIONS with 204; `next start` sends no ETag and returns 405 to OPTIONS. Vercel preview of `d5d6184d` (5 December 2026, signed-in same-origin requests): CORS on 200s, the unknown-id JSON 404 and POST 405; OPTIONS 204 with `Access-Control-Allow-Headers`; weak ETag on GET, 304 on `If-None-Match`; HEAD 200; manifest 1.1.0; the reference consumer's output matches the local run byte for byte. A cross-origin browser request could not be made through preview protection.

Backlog (validated needs): a release-version/date policy that moves with record changes; review of the ~26 records naming tracked materials only in `untrackedMaterialsAsStated`; two public wording fixes ("docs/analysis/" in a source note, "This candidate records" in `mil-au-alcoa-wagerup-groundbreaking-2026-08-24`); project stage/control links in the API; an id-permanence and withdrawal policy. Speculative (no demonstrated consumer yet): JSON Schema/OpenAPI, query filters or pagination, a change feed, reducing N+1 fetches with embedded joins.

## 2026-12-05 — Marker bed homepage and one web typeface

The founder approved homepage concept B, Marker bed. The headline keeps its rotation; the rotating word (Intelligence, Research, Advisory) is malachite `--accent` (7.14:1 on paper) and the fixed phrase stays ink. The word, an edge-to-edge strip of *Throw* (Seam, Fault and Settle loops, cut at native resolution to `public/home/bed-*`), and the marked capability change as one state in `components/home/marker-bed.tsx`. Below it: three dated studies under "Independent research", the record counts (derived from seed data) linking to `/events`, `/capital` and `/projects`, and the Interzona licensing case.

- The website is set in one family, Newsreader (`app/layout.tsx`), with JetBrains Mono for identifiers. Boska and Switzer remain only for commercial, marketing and social artwork through the brand scripts; `predev` and `prebuild` no longer fetch Fontshare files, so a site build needs no Fontshare access. Brand system §4, AGENTS.md, house style and design docs record the policy. Formal PDF and deck type policy and issued research editions are unchanged.
- Moving footage is homepage-only and carries the "*Throw*, Film 002. Stratellar Studio. Illustrative CGI." credit. Videos are `preload="none"` and play only with motion allowed; reduced motion and no-script show a static "Intelligence" headline and the first still, with no pause control.
- Removed the previous homepage ground, triptych, motion toggle and rotating-word components and their CSS. No seed data, research text, route or record changed.
- Local verification (5 December 2026, Chromium): 1440 and 375 px with no horizontal overflow on home, `/capital`, `/events`, `/markets` and an article; header and mobile menu Records → `/explore`; contrast accent 7.14:1, muted 6.30:1, ink 15.35:1; reduced motion static. Not tested: Safari, Firefox, screen readers, touch devices.
- No human editorial approval is recorded for the new homepage copy beyond the founder's approval of concept B.

## 2026-12-03 — Malachite homepage

The founder selected the malachite composition from the homepage commission. The opening uses the 00:01.44 seam from *Throw*, with separate desktop and portrait stills. The three service routes lead into the Interzona licensing case and three dated research publications. The approved Boska headline keeps its single arrival cycle, mouse-entry replay, and static mobile and reduced-motion states.

The licensing figures describe the 12 November 2026 delivery. The studio credit identifies the seam as illustrative CGI. Records and Markets are accessible in the homepage header, and the research and data pages retain their detailed exhibits.

## 2026-12-02 — Restored pre-compaction homepage

- Restored the homepage presentation and film treatment byte-for-byte from `033071da`, the last release with the three original hero service links. Mockup C remains in release history at `0f9e64c4`. Its additional seam still and the experimental film library remain in the repository.

## 2026-12-02 — Independently framed Homepage Mockup C

- The homepage uses separate full-bleed stills from Film 002, *Throw*. The masthead uses the Stone in the Hall frame at 00:15.84 and the capabilities use the malachite seam at 00:01.44. The shorter introduction, transparent outlined capability link, and three service panels carry through. The pre-compaction full-height masthead remains available at `033071da`.

## 2026-12-02 — Homepage Option C

- The masthead pairs the existing Stone in the Hall artwork with the shorter introduction and one transparent outline link to the shared capability section. The introduction follows the rotating headline directly. “Materials. Policy. Capital.” still leads the three panels on the *Throw* seam.

## 2026-12-02 — Compact Stone in the Hall masthead

- The opening keeps the rotating headline, introduction, motion control and Stone in the Hall composition. The three service rows have been removed from the opening, so the existing malachite capability section is the next stop. The masthead uses a shorter artwork frame and fades into the existing capability overlay.

## 2026-12-02 — Homepage capability seam

- The *Throw* malachite seam sits immediately below Stone in the Hall. “Materials. Policy. Capital.” leads into the three existing capability links on a shared ground. “One example from each” begins the light sheet.
- The former standalone tagline band and research notch give way to a continuous light section. The capability links retain their descriptions, destinations and keyboard interaction. The seam uses the existing video, still and motion controls, with a poster when scripting is disabled.

## 2026-12-02 — Stone in the Hall homepage hero

- The founder selected Option 04 from *Throw*. The homepage masthead uses the 00:15.84 master frame in 1920 × 1080 and 800 × 900 WebP crops. The masthead typography, rotating headline, navigation, service links and copy follow the existing homepage. Below the masthead, the ground continues to use its existing seam and fault loops and motion control.
- The [brand library](brand/web/homepage-throw/README.md) holds all five compositions, responsive media, frame extracts, provenance, browser review captures and motion code for the Fable reconstruction. The previous settle posters and loops remain in `public/home/`; selecting `mastheads.settle` restores their presentation.

## 2026-12-01 — Homepage on the stone ground and site-wide ivory header (founder-approved 4A)

- Homepage (`app/page.tsx`, `components/home/home-ground.tsx`): a fixed layer of slow illustrative-CGI stone sits behind the page; the masthead (rotating malachite-light headline, lede, three capability rows) rests on it, the light sheet scrolls over it and is cut away at the tagline band, the research tab notch and the closing band; the homepage footer returns to the stone. Capability triptych and all sections below are unchanged in content.
- Header (`components/site-header.tsx`, every page): ivory bar, larger lockup, Intelligence / Research / Advisory, outlined Contact, Menu button (About, Explore, Markets, Search; capabilities join it below 48rem; Escape, outside click and link close it; all links shown without JavaScript), static malachite seam strip beneath.
- Motion: `lib/home-motion.ts` store; icon control in the masthead and text control in the footer credits; reduced motion and Save-Data show stills. Videos are `preload="none"`, one plays at a time. Media in `public/home/` (7 loops, 4 posters, 9.9 MB total; first paint loads one poster).
- Cinematic imagery is homepage-only; inner pages keep the light ground and footer. Footer credits carry "Moving imagery: illustrative CGI. Not footage of a real site or event."
- Rights: generator terms permit commercial use of outputs on a paid plan; Remotion's free licence covers companies of up to three people (confirm this still holds if headcount changes); fonts under the ITF Free Font License.
- Checks: validate, lint (0 errors), typecheck, 1444 tests, build; browser at 1440×900 and 375×812 (home, menu, motion control, `/research`, `/intelligence`): no overflow, no console errors. Not checked: Safari/Firefox, real phones, screen reader, system reduced-motion setting itself.

## 2026-12-01 — FI003 version 1.1: editorial integration (PR #314, consolidating #315)

- Branch `codex/fi003-web-edition` (local `fi003-integration`), from `main` at `01ee3be8`, with PR #315's 71 manuscript revisions merged in. Report reissued as version 1.1 (`release.json` `version: "1.1"`, `revised: "2026-12-01"`, and an `editions` list). The v1.1 PDF has SHA-256 `3afc6a049c087615945462beb9c1441e61de5e5bdeab2b3d884c2dec88968df2` (19 pages, tagged, fonts embedded); the report contact sheet and page renders are regenerated. Version 1.0 is preserved byte for byte at `public/research/fi003/report-v1.0.pdf` (`215235f2…`) and linked from the page. The fingerprints in the entry below describe version 1.0.
- New headline “How MP Materials is financing America’s rare-earth magnet ambitions” and an MP-bounded standfirst across the page, research index, social card, OG alt text, citation and report cover. House style raised to v4 with the institutional-voice principles from the J.P. Morgan article, used as a structural reference only.
- Adviser fact verified against MP's 10 July 2025 announcement (8-K Ex. 99.1, retrieved 1 December 2026). Evidence row C33 now cites S15;S01 and records the retrieval hash; `sources.json` stays at 20. Unchanged: the model, calculations, cutoff, exhibits, conclusions and deck (version 1.0).
- Checks: validate, typecheck, lint, 1,444 tests, 18 FI003 model tests and build pass; editorial screening shows 0 flags. Review records are rebound to fingerprints `134e54b1…` (article) and `1c78dd58…` (index), with the human fields unattested. The founder's release authorization is recorded in `docs/editorial/fi003-web-edition-review.md` as publication authorization, not as editorial inspection. Benjamin Yang then recorded the completed human review of both pages (1 December 2026), and authorized publication of version 1.1 and adoption of house style v4.

## 2026-12-01 — FI003 final publication, release-dated (draft PR; founder-authorized, awaiting editorial approval and merge)

- Branch `claude/fi003-final-publication-58f233`, rebased on `main` at `813743d0`, then merged with `main` at `b26b19e6` (#312, institutional authorship). *MP Materials' 10X Financing: Cash, Covenants, and Construction Risk*, Strategy & Finance, version 1.0. Substantive evidence cutoff 6 November 2026 (the Q3 2026 Form 10-Q); SEC filings reviewed through 30 November 2026; balances observed at 30 September 2026. The July 2025 decision analysis uses only the record available at pricing; later filings appear only in the subsequent-events section. `research/fi003/release.json` now sets `published: "2026-12-01"` and `publicationStatus: "release-dated; public on the maintainer's merge"`; the page `PUBLISHED`, sitemap, `citation.bib`, report cover and deck cover carry the same date.
- Fingerprints (SHA-256): report PDF `215235f2a7f7ba7f…` (19 pages, tagged, fonts embedded; `public/research/fi003/report.pdf` is the identical file); presentation PPTX `3b1b0d941d12d34a…` and PDF `87f3eb8393710f90…` (17 slides); presentation contact sheet `95f378cfb9480746…`; report contact sheet `9c8ab0352f7e6af0…`. The claim register holds C01–C79 (77 active, one withdrawn, one superseded) over 20 sources.
- Founder review corrections (1 December 2026): the report's covenant section now leads with the adequacy of construction funding; the revolver paragraph describes correlated exposure without ranking probabilities; balances are rounded to one decimal ($420.3 million). Deck: official lockup on the cover; slide 7 debt-service cell, slide 8 cost-of-capital sentence and "Resolve draw and recourse terms first" branch; slide 12 unexercised-suspension sentence; slide 14 names covenant EBITDA as the cap basis. These are founder edits and do not record reviewer acceptance or legal clearance.
- Founder authorization (1 December 2026): the founder authorized PR #313 for release once human editorial approval is recorded in both review records. It is recorded in the QC record (gate E and `publicationAuthorization`) and takes effect on that record and the maintainer's merge. It does not approve deck gates A–D, records no legal clearance, and was not granted by an automated agent.
- Institutional byline (1 December 2026): applied the #312 policy to FI003. The report, deck (cover and document properties), citation (`stratellar2026mp10x`, author Stratellar), `release.json` and slide manifest now name Stratellar as author, with Stratellar LLC as publisher; the web edition drops its note about a separate PDF author. Rebuilt the deck and report; only the cover changed. Fingerprints above are refreshed, and no approval record changed beyond the page's content hash.
- Founder review and cover (1 December 2026): the founder reviewed and approved the final report and presentation at `39e71218`; deck gates B–D are recorded as founder-approved, and gate A stays pending (evidence register and automated checks only). No external legal clearance was obtained or required. After inspecting the local desktop and phone previews, the founder completed the four web editorial checks for the article and research index, recorded in `docs/editorial/reviews/` on 1 December 2026; the editorial gate passes. The research page and index card now use a pinned public-domain cover, extruded europium metal (DOE/Ames Laboratory, 2011; `public/photography/ames-extruded-europium-9396651716.jpg`, registered in `lib/photography.ts` with its limits). The OG card is unchanged. Not merged or deployed.
- Founder decisions (1 December 2026): the independent reviewer has approved the financial analysis, as the founder confirmed; credit wording and consent remain outstanding. The founder decided that an external legal opinion is not a prerequisite for FI003's publication. No legal opinion was obtained, and no reading has legal clearance: the contract readings publish as Stratellar's interpretation, subject to legal review, with the questions for counsel, contractual qualifications and professional-boundary disclosures unchanged. The QC record's Gate B note records the decision; every review gate stays `pending` and publication authorization `not-granted`.
- Conditional narrowings (1 December 2026), where a statement went beyond the filed agreements: the Defense cross-default grace period is scoped to §8.01(m)(i); limb (ii) "could reach" a §9.02(a)(ii) termination right; a Default leaves the §4.02 conditions to new credit unmet rather than "barring" it; the revolver may fund capital expenditures (§6.11), so construction is funded *mainly* from cash and new capital; automatic remedies apply to the Parent Borrower's insolvency; the price-protection breach needs 60 days past due and 30 days after notice; the Specified Funding Sources list is complete; Defense's information rights are quarterly estimates and funding information on request; the construction commitment was *originally* at least $1 billion; equity carries no lender *draw* condition, while §6.01(g) restricts use of part of it; and the covenant trigger date reads "14 August 2027 or, because that is a Saturday, the next Business Day (§1.07)" ("mid-August 2027" in summaries). Qualifier counts did not fall in any repository artifact; in the private social captions one "Stratellar's interpretation … subject to legal review" became "Stratellar's reading … subject to legal review", with the qualifier preserved. A second verification pass narrowed further: §2.05 required a binding commitment for cash, lines of credit or other debt financing (MP, not the agreement, called it secured); the revolver matures on the fifth anniversary of its Effective Date, which MP reported as 25 August 2030; §8.01(m)(i)(2) reaches only Defense payment obligations owed to a Loan Party or Restricted Subsidiary; §9.02(a) covers breach of *material* 10X obligations; §6.04(d)'s protection for a slipped commissioning date holds so long as MP uses reasonable best efforts; outside a Default the revolver supports letters of credit and §6.11 working-capital and capital-expenditure uses; §6.13's shortfall obligation turns on its own list of sources; the covenant trigger "falls by mid-August 2027" on ordinary filing timing; the cash test is unrestricted cash and Cash Equivalents; evidence rows C56, C65 and C66 carry the same scoping; and deck slide 17 now carries the investment-adviser and no-advice disclosure the report and page already had. A final adversarial pass (no blockers, no material findings) led to two last narrowings: the page now describes §8.01(m)(ii) as applying after the Defense agreement's own cure period and §8.01(m)(iii) as covering an agreement ceasing to be in force as well as disaffirmation; evidence row C67 now says the Q2 2027 statements are *due* by 16 August 2027 and the trigger falls by then only on timely delivery.
- Model: the frozen v1 model was not rebuilt. The `inputs.json` status string, which no calculation reads, was reworded to remove a private reviewer reference. `model_spec.json` `input_sha256` changed from `1b343618…1daa` to `353ff9a9…00b3` to match. No input value changed, and the 24 model and prototype tests pass.
- Checks (1 December 2026, after the narrowings): `validate`, `lint`, `typecheck`, `test` and `build` pass. The editorial gate reports 0 style flags on both changed pages and fails only on the empty human-reviewer fields, by design. Chrome renders at 1440 and 375 px with no overflow and no console errors.
- Isolation: no in-code gate exists. Merging to `main` publishes the article, the research-index feature card, the sitemap entry and the downloads. `vercel.json` disables Git deployments for non-`main` branches, though the Vercel status check on this branch reads "Deployment has completed" (not inspected; no team access in this session). A draft PR makes the files readable on GitHub.
- Release actions outstanding:
  - human editorial approval recorded in both review records;
  - the independent reviewer's credit wording and consent (or publication with no credit);
  - if the merge falls after 1 December 2026, the release date updated in `release.json`, `PUBLISHED`, the sitemap and `citation.bib`, and the report and deck rebuilt;
  - the maintainer's merge.
- Founder authorization is recorded (conditional, above). Editorial approval is not recorded, and nothing is merged, deployed or posted.

## 2026-12-01 — "Introducing Stratellar" LinkedIn launch carousel (PR #311)

- Branch `claude/stratellar-launch-carousel-f43402`. All deliverables are in `brand/social/launch-carousel/`: five 4:5 pages (2160 × 2700 PNGs), a raster-only PDF with no embedded fonts, a contact sheet, phone-width previews, reproducible source and an image rights record (`ATTRIBUTION.md`). No site, data or brand-system file changed. The only addition outside that folder is a one-paragraph reference pointer in `docs/institution/templates.md`.
- The founder approved all five pages, the copy and the reduced attribution treatment on 1 December 2026, with the numeral-over-photograph overlap as an exception for this carousel only. The `site.boundary` sentence is omitted from the pages because no rule requires it on brand or social material; it remains in the site footer.
- Final attribution check, 1 December 2026: Commons, NASA and USGS licence terms match the record, and the malachite credit meets CC BY 2.0 section 4 (author, title, licence URI and change).
- The carousel is the reference for future institutional brand communications. It is not a layout for research publications. Not yet posted to LinkedIn.

## 2026-12-01 — Institutional typography migration (draft)

- Based on `origin/main` at `7778bc3e` (PR #309). Shared web roles extend Boska and Switzer to institutional pages, intelligence interfaces and research. The homepage cycle starts 1200 ms after fonts are ready.
- The active commercial and social masters and future LinkedIn carousel standard use institutional type. Report covers and formal analytical outputs retain their separate Spectral and Archivo type policy and the official lockup keeps its approved face.
- [Verification and responsive screenshots](docs/design/reviews/institutional-typography/README.md). The formal cover reproduced byte-for-byte against the base, and Chromium verified the two pinned Fontshare files and their use in rendered text.

## 2026-11-30 — Homepage redesign: type opening and capability triptych (PR #309, merged)

- Branch `claude/stratellar-homepage-redesign-2a363d`, from `main` at 310b100. Homepage, header navigation, scoped typography and visual assets only: no seed data, research text, route or record changed.
- The homepage opens on a Boska headline with no photograph, followed by three full-panel photographic links (Intelligence, Research, Advisory), the existing evidence cards, selected research, entry to the record, the policy-to-commercial-outcomes method band and a Malachite closing. Boska is scoped to `.home`; Switzer to the homepage, the header navigation on every page and the sans text of the homepage's footer.
- Fonts: Boska and Switzer (Indian Type Foundry, ITF Free Font License v2.0). The licence forbids redistribution through a repository, so the files are fetched before `dev` and `build` with pinned SHA-256 and are git-ignored; see `docs/brand/fonts/README.md`. A build now needs network access to Fontshare's CDN once per checkout, or the two files placed by hand.
- Photographs: three Wikimedia Commons crops registered in `homePhotographs` in `lib/photography.ts` and credited under the panels: container cranes at the Port of Tacoma (Thorsten Lindner, CC BY-SA 4.0), wire coils on freight wagons at Bamberg station (Ermell, CC BY-SA 4.0) and axial compressor rotor blades at the Deutsches Museum (Wilfredor, CC0 1.0). Licences read from the Commons records on 1 December 2026.
- Refinement, 1 December 2026 (founder brief): the first version's three architectural photographs were replaced with the three above, and the hero supporting sentence was reworded and set in Switzer medium, Malachite, slightly larger. Composition and typefaces unchanged. Rechecked the same day: tests 1,440/1,440, `validate`, `typecheck`, `build` pass; `lint` 0 errors; rendered at 1440 × 900 and 390 × 844 with no overflow.
- Type weights, 1 December 2026 (founder brief): Boska moved from 400 to Medium 500 for the headline and Semibold 600 for every other heading; exhibit headlines, statements, route labels and exhibit figures under about 1.5rem moved from Boska to Switzer Semibold or Medium. Homepage only (`.home` rules and two classes in `app/page.tsx`); composition, photographs, colors and the headline animation unchanged.
- Checks (30 November 2026): tests 1,440/1,440, `validate`, `typecheck`, `build` pass; `lint` 0 errors. Chromium from 390 to 1440 px: no overflow, clean console. Not tested: Safari, Firefox, screen readers, touch devices. Review record and screenshots in `docs/design/reviews/homepage-triptych/`.
- Founder decisions: the headline and Advisory panel sentence (the brief's working copy, kept verbatim); the brand-system amendment (§4.1, §5); Switzer in the header on every page with both font files preloaded site-wide. No human editorial approval is recorded for the new homepage copy.

## 2026-11-30 — AS001 web edition refinement (PR #306)

- Branch `claude/as001-editorial-refinement`, from `main` at 6fe29d1. Presentation and web copy only: the PDF (SHA-256 `f12c355e…850a`), canonical URLs, AS001, formal title and citation, dates, authorship, independence framing, hypothetical scenario, conclusions and the nine source links are unchanged.
- The landing page now leads with a display headline ("Preparing a second source of EV magnets: Narva and Sumter") and standfirst, then five findings and four labelled exhibits (lead-time arithmetic, plant readiness, capacity ladder with status tags, decision calendar). JSON-LD keeps the formal title as `name` and adds the display `headline`. The index card, Advisory entry, OG alt text and OG card use the display headline.
- Cover: Oak Ridge National Laboratory rotor with recovered magnets (Flickr 49773573881 via Wikimedia Commons, CC BY 2.0, cropped), registered in `lib/photography.ts`; captioned as a research rotor, not a traction magnet or either plant.
- Checks (30 November 2026): tests 1,432/1,432, `validate`, `typecheck`, `build` pass; `lint` 0 errors. Renders at 1440 and 375 px in `docs/editorial/screenshots/as001-web-edition/`.
- Editorial review: Benjamin Yang attested in session on 30 November 2026 to reading both pages on the PR #306 preview at desktop and phone width and checking facts and links against the memo; recorded in both review records.

## 2026-11-30 — Applied Strategy workflow consolidation (founder review pending)

- Docs-only change based on `origin/main` at `f911a69381e4b9e9d7952065cbafd737a8f25e15`, the same revision as the review. The [Applied Strategy Standard](docs/research/SMPT_APPLIED_STRATEGY_STANDARD.md#2-applied-strategy-product-mandate) owns the method, and the [institutional templates](docs/institution/templates.md#research-brief-and-workplan) carry the workplan, options and review record. Six superseded skill reference forms and checklists were retired.
- The [AS001 and FI002 walkthroughs](docs/institution/examples/applied-strategy-walkthroughs.md) exercise the same issue IDs through planning, challenge and handoff at the issued cutoffs. They document staged diligence and the missing operating counterfactual without altering the case records. The method changes are pending founder review.

## 2026-11-30 — AS001 published: Qualifying a second source for traction magnets: Narva and Sumter

- Stratellar research AS001 (Strategy & Finance), published 30 November 2026, evidence cutoff 29 November 2026. Landing page `/research/second-source-traction-magnets` (JSON-LD `Report`, OG card, sitemap entry), PDF `/research/as001/second-source-traction-magnets.pdf` (15 pages, Author "Stratellar LLC"). Lead entry on `/research`; first study on `/advisory`, presented as independent research applying an illustrative scenario for a hypothetical buyer.
- Founder authorisation (Benjamin Yang, 30 November 2026) approved the 15-page proof subject to four corrections, all applied: (A) Sumter continuity needs an arbitration outcome that fixes capacity and leaves the plant adequately funded, or closing with repayment, or credible alternative financing; (B) Sumter is asked for samples starting by 1 April 2027, as Narva is; (C) recognised revenue is not evidence of deliveries; (D) publication metadata. Recorded in `docs/research/as001-ndfeb-second-source/AS001_Review_Record.md`.
- Recommendation unchanged: open diligence with both plants, keep the incumbent for the 2027 launch, decide on qualification money by 31 March 2027 (illustrative 1 October 2028 need date, assumed 18-month lead time).
- Second readings of SX13–SX16, FX12 and PX13 confirmed before release. The human recheck list (No. 61 Annex 1 reading, US origin, U190 proof, JTF figures, CINEA primary and others) stays open and is stated as open in the published memo.
- Private files stay off the site: registers, review record, mandate, internal PDF; `design-proof/` and `AS001_Revision_Proposal_0.5.2.md` are not committed.
- Next action: the human source rechecks in the review record; correct the published memo if any changes a finding.

## 2026-11-30 — Targeted Controls public-release candidate (PR #296)

- Named-human source review and public promotion authorized November 30. The private review record is retained outside the published artifacts. The candidate admits the single No. 72 event, the No. 59 continuation and limited graphite legal-basis crosswalk. No new global legal-status or corpus cutoff; November 12 issued download remains immutable. The source check was November 27.
- This branch is a release candidate until exact-head verification, merge and production verification. #283 remains open until the replacement is verified and merged. No integration-ready feed is issued or commercially distributed by this change.
- Historical corpus tests read the pinned pre-promotion record; the current audit separately identifies the targeted post-cutoff observations. [Review packet](docs/analysis/controls-targeted-release-decision-2026-11-27.md).

## 2026-11-29 — Exhibit system v2 visual redesign (draft PR, not merged)

- Branch `claude/stratellar-exhibit-visual-redesign-054761`, from `main` at e9d2b06. Internal exhibit tooling only: all 39 native-PowerPoint patterns redesigned under [VISUAL_SYSTEM_V2.md](docs/design/presentations/exhibit-system/VISUAL_SYSTEM_V2.md), with a per-pattern [improvement record](docs/design/presentations/exhibit-system/IMPROVEMENT_RECORD.md), a 28-entry [reference register](docs/design/presentations/exhibit-system/REFERENCE_REGISTER.md), one synthetic stress fixture per pattern (`npm run exhibits:stress`) and the [v2 review](docs/design/presentations/exhibit-system/V2_REVIEW.md). No seed data, website route, research deck, publication token or `check_deck.py` changed; the HTML gallery stays internal and noindex.
- Checks and their limits are in the v2 review. Every gallery, demo and stress slide was rendered in LibreOffice and inspected; Microsoft PowerPoint was not run. Ratings: 4 strong, 34 solid, 1 adequate (`threshold-scatter`); these are agent self-assessments reviewed by the lead, not founder ratings.
- Founder decisions: a hematite ramp in `publication-tokens.json` (shared with the publication gate; needs Codex coordination), acceptance of the v2 visual direction, the `threshold-scatter` rating, and a PowerPoint acceptance run before any research deck is rebuilt on v2.

## 2026-11-29 — Public design pass (draft PR #301, not merged)

- Branch `codex/public-design-pass`, on `main` at e9d2b06. Presentation only: no seed data, research text, archival deck or review record changed. The homepage and Advisory share one evidence-card system (`components/editorial/evidence-card.tsx`, figures in `lib/work-examples.ts`): a hairline plate with a label, one linked statement, one graphic and a source line, with malachite on the single element that carries the finding.
- Homepage: Escondida at full strength beside the headline, with a clean edge and its plate caption and credit; the stepped feather is gone. The capability row previews one Controls record (read at build time), the Hemerdon financing split and the illustrative antimony trade-off, aligned row by row with CSS subgrid. The featured study is one link to `/research/escondida-copper` with a zero-based preview of its four modeled requirements. Advisory carries one card per engagement (suspension status as of November 9, 2026, Hemerdon, EU tungsten stages, antimony). The six slide-crop images in `public/images/work-examples/` were removed, and the Research index is unchanged from `main`.
- `tests/work-examples.test.ts` checks that every figure and phrase a card uses appears in its study's page source.
- Checks (29 November 2026): `validate`, `lint` and `editorial:check` pass. Tests: 1,351 of 1,357 pass; the 6 failures, and the `typecheck` and `build` errors, come from `jszip`, `fontkit` and `pptxgenjs` missing in this worktree's install, in files the branch does not touch. Chromium at 1440, 768 and 375 on both pages: no overflow and a clean console; keyboard focus rings and reduced motion were checked. Not tested: Safari, Firefox, real screen readers, touch devices. Screenshots and source notes are in `docs/design/reviews/public-design-pass/`.
- Spacing refinement (29 November 2026, same PR, before founder approval):
  - The hero is shorter (840 to 720px at 1440), with a square photograph, and the headline takes three lines at 1280 and 1440.
  - The primary button now uses the existing `--accent` token (`.research-button-accent`).
  - Capability cards have more compact record and legend rows. Their internal spare space drops from 20/142/78px to 20/42/38px at 1440.
  - The Intelligence coverage figures moved below its description, so the Research and Advisory summaries no longer sit above empty space. Below the summaries, each column runs to its own length.
  - Copy and destinations are unchanged.
  - Checks: targeted tests 40/40, `validate`, eslint and `editorial:check` pass. `tsc` shows only the known `jszip`/`pptxgenjs` errors. Chromium at 1440, 768 and 375 on both pages, and 1024 on the homepage, shows no overflow; Advisory at 1024 overflows by 1px in the existing studies list, which this PR does not change.
- Final refinement (29 November 2026, same PR, before founder approval):
  - Capability descriptions cut by about 45–55% (Intelligence 49 to 22 words, Research 37 to 20, Advisory 33 to 18). The actions read "License the Controls dataset" (`/intelligence#licensing`), "Explore research" and "Explore advisory", and sit in their own subgrid row, so all three share one line at desktop widths.
  - The record-wide coverage figures (control clauses, policy actions, financial commitments, projects) moved out of the Intelligence column into one hairline strip under all three columns. The figures are still computed at build. The strip carries no as-of date: `site.lastUpdated` (November 12) predates later seed edits.
  - The hero caption is now one short line, "Escondida, Atacama Desert, Chile, 2009. · NASA / ISS Expedition 22", with a "Photo details" disclosure holding the full description, limits, the ISS022-E-8282 catalogue link, the NASA credit and the rights link. This is the opt-in `caption="compact"` mode of `PhotoPlate`; research covers keep the full caption. The hero is otherwise unchanged.
  - Checks: targeted tests 50/50, full suite 1,351/1,357 (same missing-dependency failures), `validate`, eslint and `editorial:check` pass, `tsc` only the known TS2307 errors. Chromium at 1440, 1280, 1024, 768 and 375 shows no overflow (including with the disclosure open at 375) and a clean console. All three descriptions run three lines with a 16px gap above the shared action line at 1024, 1280 and 1440.

## 2026-11-28 — Intelligence, Research and Advisory presentation (draft PR, not merged)

- Branch `claude/stratellar-transformation-c8404d`, from `main` at cc3b881. Presentation, navigation and copy only: no seed data, export, API, snapshot, research text or review record changed. New pages `/intelligence`, `/advisory` and `/contact`; the header reads Intelligence, Research, Advisory, About with Explore and Markets as tools. Every inquiry is an email through the existing contact address.
- `site.boundary` in `lib/site.ts` is the one sentence stating what Stratellar does not provide. Advisory questions are labelled illustrative and formats representative. Controls figures on `/intelligence` are read from the snapshot manifest. Screenshots in `docs/design/reviews/firm-first-capabilities/`.
- Checks (28 November 2026): `validate`, `typecheck`, `build` pass; `lint` 0 errors (28 warnings that predate the branch); tests 1,391/1,391; `editorial:check`: "no published research page or review record changed". Chromium at 1280, 768 and 375: no overflow, heading order, anchors, mail links, console clean. Not tested: real screen readers, Safari, Firefox, real touch devices. Founder decisions on licence wording, the contact address and the governance-document edits are listed in the PR.

- Refinement round (28 November 2026, same branch and PR #298): centered light homepage hero with research photography; Seam covers on Intelligence and Advisory only; Intelligence compares public CC BY 4.0 use with a signed license without stating terms; Advisory has four engagement kinds and one boundary paragraph; About merges founder and independence; Contact is three numbered inquiry routes. A seven-critic review was applied. `docs/governance/EDITORIAL_INDEPENDENCE_POLICY_PROPOSED.md` is a proposal awaiting founder approval and is not linked from the site. Checks rerun and passing (tests 1,391/1,391; 39 page loads at 1440, 768, and 390 with no console errors or overflow). Open founder decisions: company-domain contact address, formation facts and founder title, the proposed policy, and whether Intelligence and Advisory covers should also be centered.
- Photography pass (28 November 2026, same branch and PR #298): Intelligence and Advisory covers pair the type with a documentary photograph (Bayport Container Terminal, formulanone, CC BY-SA 2.0; Bingham Canyon Mine, Phil Scoville, CC BY 2.0), and About carries a USGS rock-core photograph (public domain) beside the evidence links. All three are local crops registered in `firmPhotographs` (`lib/photography.ts`) and rendered by `components/firm/firm-plate.tsx`; licenses and file hashes were checked against Wikimedia Commons and usgs.gov. The 53-clause count left the Intelligence cover and remains in the snapshot section. Licensing, contact, and editorial-policy decisions are unchanged and still open.

- Founder review pass (PR #298): Intelligence leads with the documented, versioned Controls package and explains the public snapshot’s commercial reuse under CC BY 4.0. About states who retains editorial control. The full editorial policy is still proposed. Recaptured both About screenshots after scrolling the USGS rock-core image into view and confirming that it decoded at 1440 and 390 px. Both pages passed Chromium checks against the local production build.

## 2026-11-27 — Targeted Controls release preparation

- Founder approved the AI-assisted editorial recommendations for the targeted No. 59/graphite update. [Release decision and remaining gates](docs/analysis/controls-targeted-release-decision-2026-11-27.md). Formal named-human source review is not yet recorded; no public seed promotion or new issued feed has occurred.
- The historical Controls download and default CLI are pinned to the original November 12 archive, including companion-file and ZIP digests. The explicit `--live` CLI option is staging-only. Retain the global cutoff and reconcile #283 with #294 before promotion.

## 2026-11-27 — Controls feed candidate for review

- The [integration guide](docs/engineering/controls-feed/README.md) provides a pinned rebuild of the November 12 research ZIP, two comparable feed releases and a Python/SQLite importer. The candidate covers 33 clauses under 13 pilot instruments and carries 21 further clauses from the public record.
- The [source review](docs/analysis/mofcom-59-continuation-source-adjudication-2026-11-26.md) traces No. 59 of 2026 to paragraph 2 of No. 46 and reconstructs the worldwide graphite licensing basis under No. 51 of 2024. Human adjudication of those readings and distribution approval are pending. The legal-status cutoff remains November 12.
- The [operator runbook](docs/engineering/controls-feed/RUNBOOK.md) covers manual source checks, corrections and reproduction of a prior answer.

## 2026-11-24 — Stratellar production launch

- [Stratellar](https://stratellar.com) is live with the Marker Bed mark, the descriptor “Strategic Materials Intelligence”, and the tagline “Materials. Policy. Capital.” [Release PR #292](https://github.com/VSSpowerlifting/stratellar/pull/292) and the [cutover record](docs/brand/STRATELLAR_CUTOVER.md) document the release.
- The original host still serves historical downloads, APIs and browser-local saved lists. The original Controls ZIP and issued research files retain their published bytes. Escondida (FI002) uses the default preview. All six editorial approvals remain bound to their original content fingerprints.
- The repository is now `VSSpowerlifting/stratellar`. The [portfolio](https://benyang.dev) links to the canonical platform and renamed repository, with its existing project route intact.

## 2026-11-23 — Controls snapshot for review (PR #286)

- The opt-in `snapshot:controls` build packages 53 clauses, 24 related events, 119 status entries and 49 sources from the public export corpus. The [dictionary and independent import](docs/engineering/controls-snapshot/README.md) cover joins, dated queries and evidence limits at the 2026-11-12 cutoff.
- The worked import finds eight clauses under four instruments first recorded in force from 2025-01-01 through the cutoff, all with explicit official primary status evidence. It checks all seven No. 55 links on each suspension record and preserves the three undated No. 61 starts. The graphite-to-US example finds one coded in-force clause at the cutoff. No. 72 is cited in the clause histories, and its standalone event remains under separate review in #283.

## 2026-11-23 — No. 55 suspension links and No. 61 date review (PR #287, merged)

- No. 70 of 2025 and No. 58 of 2026 each name No. 55 of 2025 in their operative sentence. Both suspension rows now link its six numbered provisions and customs-declaration provision. Each related No. 61 clause already had both links. [No. 55 of 2025, Items 1–6 and closing paragraphs](https://www.mofcom.gov.cn/zwgk/zcfb/art/2025/art_949f47563b834dad95b0010f375a892c.html), [No. 70 of 2025](https://www.mofcom.gov.cn/zwgk/zcfb/art/2025/art_b1ec77dd3f0d4762952904df7cdaadec.html), [No. 58 of 2026](https://www.mofcom.gov.cn/zwgk/zcfb/art/2026/art_91466027f465467985942a639a9485f4.html)
- No. 61 Items 2–4 now have an undated `not_stated` entry with ambiguous status evidence. Item 8 specifies dates for Item 1 only. The dated suspensions are retained. Under #286's counting definition, first recorded in-force export/re-export restrictions from 2025-01-01 to 2026-11-12 fall from 11 to 8 clauses across the same four instruments. [No. 61 of 2025, Items 2–4 and 8](https://www.mofcom.gov.cn/zwgk/zcfb/art/2025/art_7fc9bff0fb4546ecb02f66ee77d0e5f6.html), [MOFCOM implementation summary, section V](https://www.mofcom.gov.cn/cms_files/filemanager/policySummary/viewcore_b2ad258652cf4c31858550c3a597b04f.html)

## 2026-11-22: Data consumer readiness: dataset manifest and integration guide (draft PR, not merged)

- Branch `claude/smpt-data-consumer-readiness-1d0965`, from `main` at ce989bd. No seed record, status, source, research text, licence term or download name changed. The full export and all 14 CSVs, the capital-control summary and the coverage report are byte-identical to the baseline (hashes compared before and after).
- `/api/v1/dataset-manifest` (`lib/dataset-manifest.ts`, manifest version 1.0.0, distinct from the corpus version) gives corpus identity, release date, legal-status cutoff and revision date with their meanings, the coverage statement and limitations, counts, every JSON, record and CSV entry point with its download name, 56 joins (field, target, key, cardinality, nullability, CSV column), fields that are deliberately not joins, control-status rules and financing counting rules. It reads only `site` and loader counts through the new `lib/dataset-metadata.ts`, which `buildDataset` now shares for its identity and `counts` blocks; it never builds the export or a financial summary. Markets and the watchlist are named as out of scope; private drafts are not mentioned (the `validate` leak guard forbids it).
- `/data/guide` (`app/data/guide/page.tsx`, figures read from `lib/integration-guide.ts`): a walkthrough from `china-rare-earth-expansion-2025-10` to clause `ctl-cn-ree-2025-10-de-minimis-licensing`, its three status entries and their sources; the five date fields; why the control-history CSV `isCurrent` marks the last recorded entry while `statusAsOf`/`currentStatus`/`scheduledStatus*` in the control-measures CSV give status on the cutoff (flag unchanged); null dates, inclusive `until`, source date gaps and selective coverage; and the Vulcan/ReElement package, whose naive sum is twice what `totalCommitments` counts. `/data` gains a manifest and guide section and an accurate endpoint list; the sitemap lists the guide. The guide and #282’s financial CSV copy apply independently.
- `controlMeasuresCsv` and `controlStatusHistoryCsv` take an optional `measures` argument (default: the corpus) so tests can run fixtures through the real builders.
- Tests: `tests/data-consumer-readiness.test.ts` (23) covers determinism and independence, count and identity agreement across manifest, export, loaders and list routes, pinned CSV headers, BOM, content types and download names, record envelopes and 404s, ID uniqueness and prefixes, every join against the served `dataset.json`, a broken-versus-nullable-versus-out-of-corpus fixture, a completeness check that every emitted ID field has a declared join (it found the three `financialAmountHistory` source references, now declared), history CSV joins, and fixtures for a future-effective entry, a not-yet-effective measure, undated entries and the inclusive end boundary.
- Checks (22 November 2026, final tree): tests 1,366/1,366; `validate`, `typecheck` and `build` pass; `lint` 0 errors (29 warnings that predate the branch); `editorial:check` with the merge base: "no published research page or review record changed". Production builds of baseline and branch: all 941 prerendered API bodies and their status and headers are byte-identical; the only new one is the manifest. Served join walk (event → 6 clauses → 3 status entries → 3 sources, matching the history CSV) checked. Chromium at 1024 and 375 px: `/data` and `/data/guide` have no overflow or console errors; links and the scrollable table regions take visible keyboard focus. Not tested: screen readers, Safari, Firefox, touch devices.
- Known gap, not changed: `/methodology` "Dates" describes status as of `lastUpdated`, while the code evaluates control status on `site.legalStatusAsOf`. The two dates are equal in this release.
- Open: human editorial approval of the guide and the `/data` copy (the editorial gate covers research pages only).

## 2026-11-14: Scenario change marks on the Escondida exhibit (PR #274, merged and deployed)

- Branch `claude/smpt-motion-interaction-c147b0`, from `main` at 1073d69. Presentation and interaction only: no seed data, research text, scenario value or review record changed. Notes: `docs/design/MOTION_AND_INTERACTION.md`, "Scenario change marks".
- Exhibit 02 on `/research/escondida-copper`: after the reader picks a scenario, each figure that differs from the scenario shown before is marked on its own rule (420ms draw) and its label turns malachite; new values settle in (240ms). Marks hold until the next choice, appear without movement under reduced motion, and never show on load. The result region announces "Changed from {scenario}: {figures}.".
- Checks (14 November 2026): tests 1,329/1,329 (5 new in `tests/fi002-screen-change.test.ts`); `validate`, `typecheck`, `build` pass; `lint` 0 errors (29 warnings that predate the branch); `editorial:check`: "no published research page or review record changed". Chromium at 1440 and 375: mouse, keyboard arrows, reduced-motion emulation, no layout shift from the marks, no overflow. Recordings in `docs/design/reviews/scenario-change-marks/`. Not tested: real screen readers, real touch devices, Safari, Firefox.
- Screen-reader copy approved by the maintainer (14 November 2026). Squash-merged to `main` as 263b0d4 (merge pinned to reviewed head 84c0912; `validate` and Vercel checks passed). Vercel production deployment of 263b0d4 succeeded; on the live `/research/escondida-copper` at desktop width, choosing Shorter benefits marked only Benefit period and Annual after-tax benefit, the announcement read as approved, and the console showed no errors. Phone width and reduced motion were checked locally, not live. Audit also logged two layout fixes (capital-flow "Selected" panel placement; Market Monitor picker below the chart) in the backlog.

## 2026-11-14: Usability pass: filter result counts, phone date bar (draft PR, not merged)

- Branch `claude/smpt-usability-pass-43bc1b`, from `main` at ebc5a10 (#272 merged). Presentation and interaction only: no seed data, status, calculation, export or research text changed. Notes: `docs/design/MOTION_AND_INTERACTION.md`, "Usability pass".
- Filter result counts: nine explorers announce their count through one hidden polite region (`components/ui/result-announcer.tsx`), 600 ms after the reader's own change settles, never on load, and once per change ("No results", "1 event", "12 events", "All 79 events"). Visible counts are no longer live regions. Clear and "Show all" controls hand focus to the first filter.
- Phone date bar: below 28rem, dates show day and month on one line, a line under the rail gives the selected date in full with its kind and position, and every date and Replay are 44px tall. Desktop unchanged. Screenshots in `docs/design/reviews/usability-pass/`.
- Still in the backlog: legend highlighting, the Escondida base-case marker, project milestone progressions, research cover transitions, keeping the reader's place when a filter removes cards above them, and the sticky-bar heading check.

## 2026-11-13: Financing replay names source and check dates (draft PR, not merged)

- Branch `claude/smpt-replay-reported-on`, from `main` at 045f118 (#271 merged). Presentation only: no seed data, status, step date or calculation changed.
- Every replay step date used to read "Recorded by", including steps set by an undated status entry (23 such entries in the seed), which fall on a source's publication date or an SMPT check date. `financialStatusEvidence` (`lib/capital-control.ts`) now returns the boundary with its kind; `buildCapitalFlowTimeline` gives each step a `dateBasis` and each change a `changeBasis`. The bar tags "Reported" or "Checked" under the date, a note explains the tag, change notes read "Reported on" / "Checked by", and the polite announcement names the kind of date. A status's own date wins when kinds share a date (G7, 31 Oct 2025).
- Homepage MP exhibit: 9 Jul 2025 and 26 Aug 2025 recorded; 10 Aug 2025, 26 Feb 2026 and 7 Aug 2026 reported. "Checked" appears on four Japanese and US exhibits (for example Santoku, 3 Oct 2026).
- Open: approve the new copy (listed in `docs/design/MOTION_AND_INTERACTION.md`). The usability pass (filter result announcements, compact mobile date bar) follows on top of this branch.

## 2026-11-13: Motion design and interaction, phase 1 (draft PR #271, not merged)

- Branch `claude/smpt-motion-design-1ea91e`, from `main` at 9d08bca. Presentation and interaction only: no seed data, market data, calculation, export, API or research text changed. Rules, audit, decisions and backlog: `docs/design/MOTION_AND_INTERACTION.md`. Screenshots: `docs/design/reviews/motion-phase-1/`.
- Capital-flow status replay (`lib/capital-flow-timeline.ts`, `components/exhibits/capital-flow-replay*.tsx`): a "Status by date" bar steps the exhibit through the dates its status evidence changed a drawn line (an undated entry starts at its source's publication date and keeps its "date not stated" wording). Changed lines redraw once and are labelled; nothing is tweened between classes; the layout and the latest key stay fixed; a row with no status yet reads "Not yet recorded". The default, no-JavaScript and reduced-motion views are the latest reading. 17 of 35 exhibits have a replay (up to five steps). On the homepage MP exhibit: 9 Jul 2025, 10 Aug 2025, 26 Aug 2025 (bank financing lapses), 26 Feb 2026, 7 Aug 2026.
- Capital-flow lines now draw when the diagram enters the viewport, not on mount. Event pages list the exhibit in their rail as "Financing status".
- `SectionSpy` (`components/ui/section-spy.tsx`, `lib/section-spy.ts`) marks the section being read on record rails and the research "Publication sections" and "Report sections" lists (`aria-current="location"` plus a marker on the list's rule), and publishes `--site-header-h`. The Escondida section bar is sticky at 1024px and wider.
- `SiteMotion` now enters result cards only. Headings, sections, figures and dossier blocks no longer fade in. This partly reverses #254 and needs the maintainer's approval.
- Fixed "rising to416,000" in the homepage standfirst.
- Checks (13 November 2026, final tree): tests 1,310/1,310; `validate`, `typecheck` and `build` pass; `lint` 0 errors (29 warnings that predate the branch); `editorial:check` with the merge base: "no published research page or review record changed". Chromium at 1440 and 375 px: 16 routes, no overflow or console errors; keyboard stepping, auto-play stop, reduced motion and focus clearance under the sticky date bar checked. Not tested: real screen readers, touch devices, Safari, Firefox, JavaScript turned off.
- Open: approve the #254 narrowing; approve the new interface copy ("Status by date", "Replay changes", "Changed", "Not yet recorded" and its description, "Also drawn at earlier dates", "Financing status"); confirm the source-date boundary for undated status entries.

## 2026-11-12: Homepage featured analysis (FI002) redesign (PR #266, not merged)

- Branch `claude/featured-analysis-redesign-3945be`, from `main` at ddadcdc. Only `components/home/featured-case.tsx`, a `.featured-track` rule in `app/globals.css`, a new `tests/featured-analysis.test.ts` and screenshots in `docs/design/reviews/featured-analysis/`. `lib/fi002.ts`, the article, the model, the CSV and every download are unchanged.
- The four big numerals became one zero-based horizontal bar exhibit (0–450,000 t a year): Base case 199,000, Shorter benefits 275,000, Shorter and later 333,000, Combined stress 416,000. Each row lists capital, copper price and benefit period; assumptions that differ from the base case are set in dark type (with screen-reader text). Values come from `fi002Screens`; verified against `threshold-sensitivities.csv`, `model.xlsx` and the methodology formula.
- Wording: the standfirst and chart heading present the figures as yearly value counted in tonnes of copper (the after-tax profit on that many tonnes at assumed prices and costs), not copper the plant must produce; "copper-equivalent" avoided (a by-product conversion term the model does not use). The 230–270 ktpa design output is deliberately not drawn beside the thresholds (methodology: it cannot be equated to the requirement). Added "Why the requirement rises", the recommendation, and a source/cut-off line.
- Verified locally: `validate`, `lint` (0 errors), `typecheck`, 1285 tests, `build`; browser check at 1440 and 375 px, no horizontal overflow. House-style checklist applied to the new copy (standfirst now states the result directly and names Los Colorados); no human editorial sign-off yet.

## 2026-11-11: Publication design system migration to the Architectural Research Studio identity (draft PR, not merged)

- Branch `claude/smpt-design-system-migration-75d10d`, from `main` at 74547ea. Presentation only: no finding, calculation, evidence register, model, publication date or source cut-off changed, and no FI001, FI002 or R001 binary or protected generator was touched. FI003 was not regenerated.
- One token source, `docs/design/publication-tokens.json` (v3.0), read by `scripts/publication/tokens.ts` and `tokens.py`; `tests/publication-tokens.test.ts` guards it against `app/globals.css`. Plaster ground, graphite text, malachite accent, hematite and ochre as functional colours, dashed lapis/ochre/plum data series, Spectral for covers, dividers, one governing statement and memo/report titles (28 pt floor), Archivo for everything analytical.
- Updated: Presentation Standard (content v3.0), Exhibit and Chart Rules, house style, Studio reference, exhibit system and gallery (decks, 39 previews, manifest), `templates/create_master.py` (now importable, brands the theme part), new `scripts/publication/{memo,cover,check_deck}.py`, new `docs/design/PUBLICATION_DESIGN_SYSTEM.md`. `tests/typography.test.ts` now asserts the v3 type sentence instead of "Archivo is the SMPT primary typeface".
- Validation package (unpublished, synthetic): `docs/design/presentations/validation/` with a 5-slide editable deck, memo page, cover and social image, all checked (0 palette violations, Archivo and Spectral only, links live).
- Verified locally: 1280 tests, `npm run validate`, `typecheck`, `lint` (0 errors), `editorial:check`, `build`. Not verified: rendering in PowerPoint itself.
- Open for the maintainer: approve the v3 palette and type positions; stale "Dark-first" line in project CLAUDE.md; legacy generators and frozen v2 illustrations listed in the design-system doc; FI003 application steps are in that doc, to run in a separate phase.

## 2026-11-11: Frontend redesign, "Architectural Research Studio" (draft PR #260, not merged)

- Branch `claude/smpt-frontend-redesign-119d46`, on top of phase 1 (PR #258). Presentation only: no seed data, market data, calculation, export, API or research text changed. Design system and remaining work: `docs/design/ARCHITECTURAL_RESEARCH_STUDIO.md`. Screenshots: `docs/design/studio-redesign/`.
- Visual system: warm off-white ground, graphite ink, malachite accent, hairline rules, square corners, centred title blocks. Spectral for titles, standfirsts and large figures; Archivo for reading text, interface and data; JetBrains Mono for identifiers only. The site is now light; the dark theme is gone.
- Navigation is Research, Explore, Markets, About. The record journeys sit under Explore (new `/explore` entry page) and the evidence pages under About. Every existing URL still resolves.
- Homepage: title block, the Escondida featured case with the NASA ISS022-E-8282 plate, latest research, the capital-flow exhibit, the market preview, record entry points, method and inquiries.
- Research: gallery index with covers; the five articles restyled. Their content fingerprints are unchanged (`editorial:check` passes with no new review record).
- Editorial gate: `scripts/editorial-style-gate.mjs` now fingerprints research content (text, numbers, links, image sources and alt text, metadata, data and logic) and ignores presentation attributes and class-string constants, so a restyle needs no new human attestation while a content change still does. Legacy whole-file `pageSha256` records stay valid for the bytes they named. Regression tests in `tests/editorial-style-gate.test.mjs`. No review record was created or altered.
- Record templates: `/events/[id]`, `/capital/[id]`, `/projects/[id]` and `/materials/[slug]` rebuilt on `components/record/*` (title block, fact grid, reading column with a sticky rail). Content parity was checked across all 78 events, 109 commitments, 110 projects and 20 materials.
- Capital-flow exhibit (`lib/capital-flow.ts`, `components/exhibits/*`, `tests/capital-flow-exhibit.test.ts`): one event's commitment rows drawn by class (cash disbursed, part disbursed, committed, contingent or optional, commercial arrangement, private or own funds, ended, status not stated). Line style carries the class; nothing is sized by amount and nothing is summed. Ceilings, budget lines and cost figures are listed and never drawn. Shown on the homepage for `evt-us-dod-mp-2025` and on every event page that has commitment rows with identified parties.
- Market Monitor (`components/markets/chart-math.ts`, `price-chart.tsx`, `range-navigator.tsx`, `market-monitor.tsx`, `tests/market-chart.test.ts`): one large chart drawn only from published observations, with straight segments, observation markers, high and low annotations, last-value tags, a crosshair with axis labels, a hover panel (value, unit, date, source, price type), a range navigator, presets, custom dates, zoom and pan, indexed or published values, and an optional logarithmic axis. Nothing is smoothed, interpolated or filled; a missing period or a stated source break ends the line, and estimates are dotted with hollow markers. No candlesticks, volume or indicators, because the data holds one value per period. The comparison table, heatmap, benchmark specifications, coverage gaps, CSV export and attribution are kept. New URL state: `view=absolute`, `from`, `to`, `scale=log`; existing `freq`, `series` and `range` links still work. No market data file, loader or export changed.
- List, tool and evidence pages took the palette, type and hairline conversion; `/methodology` keeps every passage, now in six disclosures (counting rules open by default).
- `docs/research/SMPT_RESEARCH_PUBLICATION_HOUSE_STYLE.md` line 8 now allows Spectral for web titles. Review that wording.
- Checks (11 November 2026, final tree): tests 1,266/1,266, including the editorial-gate regression tests; `validate`, `typecheck`, `lint` (0 errors, 28 warnings that predate this branch), `editorial:check` ("no published research page or review record changed") and `build` all pass. Browser sweep of 33 routes at 1440 and 390 px: every page returned 200 with one `h1`, no horizontal overflow, no broken image and no console error. Market Monitor interactions were exercised at both widths. Not tested: pinch zoom on touch, reduced-motion and no-JavaScript behaviour of the exhibit, and the `scripts/qa-*-browser.mjs` scripts (the `playwright` package is not installed locally).
- Editorial refinement (same PR): `/markets` "Sources and licences" shows publisher, dataset, frequency, release date and licence per source, with citation, changes made, reuse terms, third-party data, source file and links in one disclosure each; "Price coverage" states the common inclusion test once and lists the 14 materials as a compact directory (name and availability by default; the availability label is read from the annual series' price type, so a customs unit value is never labelled a price). `data/markets/*` is untouched; the page strips the repeated sentences only where they match exactly. "Records" is no longer a primary label: journeys are Policy actions, Financing and Industrial projects; "Record revised" reads "Last revised"; entity sections read "Details"/"Key facts"; `/capital` reads "All financing". URLs, anchors, test ids, schema and API fields (including the material dossier `lede`) are unchanged. `Section` now shows the first sentence of a long description and keeps the rest under "Reading notes"; the same pattern holds the projects and sources explorer notes. Pins updated with the copy in four tests and two QA scripts. Not done: prose uses of "record" in methodology, coverage, the source register and comparison pages; entity-page reading guides and evidence tables stay open (pinned).
- Final refinement (same PR): `Section` no longer splits descriptions automatically. A description is shown whole; supplementary explanation goes in an explicit `note` prop with a specific label ("Counting rules" and "How home and abroad are read" on `/portfolios`, "Clauses not placed" and "How packages are folded" on `/interplay`, "How days are counted" on `/controls`); the explorer notes read "What a result shows" and "How citations and dates are counted". Generic "record(s)" wording is replaced across methodology, coverage, the source register, comparison, dossiers, the lattice, the capital-flow exhibit and detail pages with policy actions, financing, instruments, entries or sources as the content requires; this supersedes the "Not done" note above and the material dossier `lede` text now reads "Policy actions, financing and projects coded to …" (field name unchanged). Kept: "records" as a verb, source titles and notes in `data/`, citation formats in `lib/citation.ts`, evidentiary statements in `lib/financial-reading.ts` and `lib/capital-flow.ts`, the search-reference export notice, the changelog, research articles, and the pinned `ProjectOverview` heading "What does the record establish?".
- Open for the maintainer: three exhibit calls (price floor, tax credit and loan guarantee drawn as contingent; an executed option reads "no exercise recorded"; lapsed financing reads "Lapsed <date>. Not in force."); research-index covers and captions; permission to download further public-domain photographs (candidates in the PR); the inquiry contact address on the homepage. Remaining unconverted components are listed in the design document.

## 2026-11-11: Site redesign and editorial overhaul, phase 1 (draft PR #258, not merged)

- Branch `claude/smpt-redesign-editorial-377bee`. The route review, before/after heights and verification report are in `docs/design/SITE_REDESIGN_2026-11.md`, with screenshots in `docs/design/redesign-2026-11/`.
- Stage A: a new homepage (masthead with latest research, then the FI002 Escondida feature whose four model requirements come from `lib/fi002.ts`, then database entry points, the market preview, examples, and method and inquiry). Also a publication-first header and the shared `.page-title` scale in `PageHeading`. The supply-chain strip and lattice moved to `/materials`, and the hover-only `ElementStrip` was removed.
- Stage B: progressive disclosure on `/capital`, `/sources`, `/framing` and `/controls` (`Section collapsed`, `PageContents`, `ShowMore`, compact `SourceCard`). Also a fix for the `/markets` tooltip overflow on mobile and denser `/projects` cards. No data, calculation or research file changed.
- Not a full-site redesign. Research pages are unchanged (editorial hash gate) and other routes inherit only the header and heading changes. Deferred: `/methodology` contents navigation, material dossier disclosure and events incremental rendering (the prerender invariant).
- Checks: tests 1,224/1,224, and validate, lint, typecheck, build and `editorial:check` all pass. The `scripts/qa-*-browser.mjs` assertions were reproduced manually in the browser; the scripts themselves were not run locally because the `playwright` package is missing.
- Open: confirm the inquiry contact address shown on the homepage.

## 2026-11-09: FI002 cover options A/B for review (draft PR #248, not merged)

- `docs/research/fi002-bhp-copper/output/review/revision-6-cover-options/` holds two decks from the same `cover_hero_split` renderer that differ only in the cover image:
  - A uses the existing conceptual artwork.
  - B uses NASA astronaut photograph ISS022-E-8282 of the Escondida tailings impoundment, 9 December 2009. It is NASA material, not copyrighted, credited to the Earth Science and Remote Sensing Unit, NASA Johnson Space Center. Provenance is in the asset's JSON. The caption and notes say it shows 2009 operations, not the proposed New Concentrator.
- Both covers get the footer "Benjamin Yang · Strategic Materials Policy Tracker · Research cutoff 5 November 2026".
- Slides 2–11 are pixel-identical to revision 5. The side-by-side comparison and QC record are in the folder.
- The default is unchanged. The editorial choice is pending.

## 2026-11-09: FI002 deck release candidate 5, authentic NASA Escondida cover (Issue #252)

- `docs/research/fi002-bhp-copper/output/review/release-candidate-5/` holds the RC5 PPTX, PDF, contact sheet, renders, manifest and QC record. RC5 is RC4 with a new cover only: the NASA ISS022-E-8282 photograph of the Escondida tailings impoundment (9 Dec 2009), no generated artwork and no cover caption. Slides 2–11 render pixel-identically to RC4; all 29 source links, figures, Archivo fonts and the five native charts are preserved.
- `cover_hero_split`'s hero `caption` is now optional; README guidance updated (rights-cleared factual photographs preferred for flagship decks; attribution in notes, alt text and provenance).
- RC5 files: PPTX `1432779d…cf83`, PDF `52b80067…f218`. Published to `public/research/fi002/executive-slides.{pdf,pptx}`; `publication-manifest.json` and `tests/fi002-publication.test.ts` point to RC5. RC4 and earlier archives are unchanged.
- Limitation: PowerPoint was not available; the PPTX was verified structurally and via LibreOffice only.

## 2026-11-09: `cover_hero_split` cover pattern and FI002 revision 6 cover candidate (draft PR, not merged)

- RC4 is merged (PR #233) and published (PR #242); the entries below that say "draft PR #233" describe it as it was then.
- New research cover pattern `cover_hero_split` in the exhibit renderer: text column on the left (title, subtitle, one-sentence thesis, optional key-figure callout, draft notice, footer) and a darkened full-height hero image on the right. A research spec opts in with a `cover` block; `cover_lines` decks render exactly as before (revision 5 and the gallery reproduce their committed bytes). The hero image is the one raster the verifier allows: pinned by SHA-256, declared in the manifest as a frame, with alt text and a visible caption. Documented in `docs/design/presentations/exhibit-system/README.md`; tests in `tests/exhibit-hero-cover.test.ts`.
- `scripts/exhibit-system/cover_art.py` makes reproducible conceptual artwork (gold contours on graphite) with a provenance file.
- `docs/research/fi002-bhp-copper/output/review/revision-6/` holds the FI002 deck with the new cover: spec, PPTX `4f57add5…`, PDF `30e20c26…`, manifest, renders, contact sheet, artwork and QC record (gates A–E). Callout $2.83bn traced to model tab 04 D45. Slides 2–11 are byte- and pixel-identical to revision 5.
- No licensed Escondida photo was downloaded; the best public-domain candidates (NASA ASTER 2000, ISS 2009) are listed in the QC record.
- All gates pass on the head merged with `main` (1210 tests, 28 pre-existing lint warnings; `editorial:check` passes against the merge base).
- Still open: human review of the cover, the PowerPoint tier, and, if approved, a separate RC5 release step (no `rc5` entry in `make_release_candidate.py` yet).

## 2026-11-09: Critical Minerals Market Monitor, multi-source explorer (draft PR #232, update)

- Same draft PR, fast-forwarded from `5a97a2e` with the work from worktree branch `claude/critical-minerals-market-monitor-b3ff97`. `/markets` is now a multi-source explorer; public navigation is still unchanged.
- **Data:** 31 series from three pinned releases in `data/markets/<dataset>/`, each regenerated only by its own ingest script, with its source file's checksum verified:
  - World Bank Pink Sheet (monthly, CC BY 4.0, through October 2026): aluminium, copper, nickel.
  - IMF Primary Commodity Prices (monthly, IMF terms, through September 2026): cobalt, palladium, rare-earth carbonate (from June 2012).
  - USGS Mineral Commodity Summaries 2026 data release (annual 2021–2025, CC0, doi:10.5066/P1WKQ63T): 25 series across 18 materials, including NdPr, Nd, Dy and Tb oxides, lithium carbonate, gallium and boron import unit values, germanium, graphite, antimony, tungsten, niobium and tantalite. Values for 2025 are USGS estimates, flagged per observation. Source-price changes the USGS states (tantalite) are stored as breaks.
  - `coverage-gaps.json` v2 gives each tracked material without an open monthly series its status (annual only, joint only, no open series) and the test a monthly series would have to meet.
- **Explorer:** Monthly and Annual tabs, each with a material-grouped multi-select of up to six series. Colour slots are stable when a series is removed. The chart has indexed and published-value views; published values only appear when unit, currency and frequency all match. Estimates are drawn hollow and dotted, and lines never join across a gap or source change. Coordinated cards, legend focus, heatmap, ranked moves to a common end period, and a data table. URL params: `freq`, `series`, `range`, `view`.
- **Price types:** exchange benchmark, price assessment and trade unit value. Trade unit values are never labelled as prices; a test enforces this.
- **Governance (decided 2026-11-09 by the maintainer):**
  1. Market prices are a permanent, separately maintained research-data layer. README, CLAUDE.md (hard rule 8) and `/methodology` now say so and keep it apart from the policy, financing and project records.
  2. The publisher-released datasets are approved under their published terms. Each source's attribution, terms, statement of changes and reuse note (`MARKET_REUSE_NOTES` in `lib/markets.ts`: the IMF's request-permission clause for commercial reuse and its third-party clause, checked against the PCPS dataset metadata, which cites only IMF copyright terms; CC0 scope for USGS, vendor data for the World Bank) shows on `/markets` and in every CSV row. No series-specific restriction was found, so none is isolated.
  3. Navigation option B: `/markets` in the footer and a "Price benchmarks" block on each material page with a covering series, linking to the explorer at that series' frequency. Primary navigation unchanged.
- **QA:**
  - Gates: validate, lint (0 errors, 28 existing warnings), typecheck, test (1195/1195) and build all pass after the governance changes.
  - Code review of the full diff: seven defects fixed in c3b3016 (heatmap blur and tab stop, indexed start, shared-link colour slots, fractional y-ticks, duplicated CSV escaper, dataset list in one place). The CSV `#` preamble was later dropped: the header is now row 1 and attribution travels on every row (24 columns, about 2.2 MB, 26 KB gzipped).
  - Browser QA at 1440, 1024, 768, 390 and 320 px found no horizontal overflow, after a fix to the heatmap grid. Screenshots of the new page are in `docs/analysis/markets-monitor/`; the old ones were removed.
  - The IMF cobalt values for 2026 (flat at about 55,850 from February to August, then 42,213 in September) match PCOBA in the pinned SDMX file exactly.
  - Interaction checks: URL restore (it was broken by a mount-order race; now fixed), keyboard chip toggle, and heatmap roving focus opening on the latest month.
- Not merged, deployed or published.

## 2026-11-09: Critical Minerals Market Monitor (draft PR) — superseded by the multi-source update above

- Branch `claude/critical-minerals-market-monitor-0dd37c` from `c69e8fc`. New route `/markets`, titled "Critical Minerals Market Monitor". Public navigation is unchanged; the route is listed in the sitemap only, and the PR proposes where it could sit in the navigation.
- **Data:** three World Bank Pink Sheet monthly benchmark averages, January 2005 to October 2026: aluminium, copper and nickel, in nominal US$ per metric tonne. They are frozen in `data/markets/` (manifest, series, observations, coverage gaps).
  - Release 2026-11-03, retrieved 2026-11-09; the workbook SHA-256 is pinned in the manifest. The next scheduled release is 2026-12-02, after which the page says the figures may be superseded.
  - Licence: CC BY 4.0, as stated on the World Bank data catalogue. The attribution and the changes made are recorded.
  - `scripts/ingest-markets.ts` (`npm run ingest:markets`) is the only way to regenerate the dataset; the build never fetches prices.
  - Prices are not in `data/seed/` and are not linked to events, commitments, controls, totals or search.
- **Not shown:** lithium, cobalt, graphite, tungsten, antimony and rare earths appear only as coverage gaps, with what an open series would need to show. No commercial assessment's licence has been reviewed, and none is shown or redistributed.
- **Code:**
  - `lib/markets.ts` holds the calculations: windows, indexed change, change over N months, the monthly-change grid and movers. Nothing is interpolated. `lib/markets.ts` also has data validation, which `npm run validate` now calls.
  - `lib/market-data.ts` loads the data; `lib/markets-csv.ts` builds the CSV for the static `/api/export/markets.csv` export, which carries the CC BY 4.0 attribution.
  - `components/markets/` holds the native-SVG chart, sparklines, heatmap and monitor shell.
  - URL params: `range`, `view` and `series`.
- **Governance (blocking reviewer decision; resolved 2026-11-09, see the entry above):** README and CLAUDE.md both said "no market prices". The page is labelled "Market context" and kept outside the policy record. Whether that exception is accepted, and how the rule should be reworded, is for the maintainer to decide before merge.
- **QA:**
  - Gates: validate, lint (0 errors, 28 existing warnings), typecheck, test (1176/1176, 33 new) and build all pass.
  - Visual QA at 1440, 1024, 768, 390 and 320 px found no horizontal overflow. Screenshots are in `docs/analysis/markets-monitor/`.
  - Interaction checks: keyboard on the chart and heatmap, URL-param round trip and reduced motion.
- Not merged, deployed or published.

## 2026-11-09: FI002 deck release candidate 4, styled and clickable sources (draft PR #233)

- `docs/research/fi002-bhp-copper/output/review/release-candidate-4/` holds the RC4 PPTX, PDF, contact sheet, renders, manifest and QC record (with the release handoff). It is built from the same revision 5 source with `make_release_candidate.py --candidate rc4`.
- The only change from RC3 is the source-link treatment. The 29 source phrases are underlined in the SMPT accessible accent `#7A5510` and are now real hyperlinks in the PPTX as well as the PDF. The PDF carries 29 URI annotations, 29 tagged `/Link` structure elements and `/Contents` descriptions. Text, figures, charts, workbooks, fonts and layout match RC3; only the footer band differs in the renders.
- RC4 files: PPTX `54e0d620…32168`, PDF `9e1c9765…ba07` (full hashes in the QC record).
- All repository gates pass (1164 tests, 28 pre-existing lint warnings). The RC3 and earlier archives are unchanged.
- Still open: the PowerPoint tier (open, click links, Edit Data, save; PowerPoint is not installed here), the Drive upload (the connector cannot see the folder under the university account), human approval, then the release session (merge #233, replace the public downloads, Drive, post-deploy checks).

## 2026-11-09: FI002 deck release candidate 3, clickable PDF sources (draft PR #233)

- `docs/research/fi002-bhp-copper/output/review/release-candidate-3/` holds the RC3 PPTX, PDF, contact sheet, renders, manifest and QC record. It is built from the same revision 5 source with `make_release_candidate.py --candidate rc3`.
- The only change from RC2 is 29 link annotations added to the PDF source lines, each pointing at the matching URL in the revision 5 evidence list. The PPTX, renders and contact sheet are byte- or pixel-identical to RC2's, and the PDF text is equal.
- PR #233's conflict with `main` (only `PROJECT_STATE.md`) is resolved locally in merge commit 2757f42; it is not pushed.
- All repository gates pass on the merged tree (1164 tests). CI has not run on the merged head.
- Still open: the PowerPoint tier, the Drive upload (the connector cannot see the folder under the university account), CI on a pushed head and human approval.

## 2026-11-09: FI002 deck release candidate 2 (draft PR #233)

- `docs/research/fi002-bhp-copper/output/review/release-candidate-2/` holds the RC2 PPTX, PDF, contact sheet, renders, manifest and QC record. RC2 is built from `output/review/revision-5/` with `make_release_candidate.py --candidate rc2`.
- Changes from RC1:
  - the slide 2 and slide 6 titles now state that the $2.83bn and $2.27bn figures are modeled sensitivities;
  - slide 11's decision tree becomes rows, using the new opt-in `condition-tree` `form: "rows"`, with readiness first;
  - the RC1 slide-11 overlap item is resolved.
- No findings, sources or figures change, and the research cutoff is still 5 Nov 2026. Revision 4 and RC1 are unchanged.
- The PDF embeds Archivo only and the LibreOffice tier passes. All repository gates pass (1145 tests).
- Still open: the PowerPoint tier, the Drive upload (blocked on the university account) and human approval.

## 2026-11-09: FI002 deck release candidate 1 (draft PR #233)

- `docs/research/fi002-bhp-copper/output/review/release-candidate-1/` holds the RC1 PPTX, PDF, contact sheet, renders, manifest and QC record. The builder is `docs/research/fi002-bhp-copper/release/make_release_candidate.py`.
- Built from revision 4, which stays archived unchanged. The badge and internal labels are removed. No figures or wording change, and the research cutoff is still 5 Nov 2026.
- The PDF embeds Archivo only. The LibreOffice editability tier passes. All 6 BHP links load in a real browser.
- Still open:
  - the PowerPoint tier (PowerPoint is not installed);
  - the slide-11 connector-line overlap, inherited from rev4, for the reviewer to judge;
  - the Drive upload, blocked because the connector is not on `ben.yang@gwmail.gwu.edu`;
  - human approval.
- The live deck, downloads and Drive files are unchanged.

## 2026-11-09: FI002 executive deck revision 4 (draft PR #233, review copy)

- Branch `claude/fi002-presentation-redesign-8ed4f5`, which includes `d13b5bb` (opt-in `plain_frame` for research decks).
- The 11-slide editorial and visual redesign is saved in `docs/research/fi002-bhp-copper/output/review/revision-4/`: PPTX, tagged PDF, renders, contact sheet and gate A–E QC record. It adds no new research and changes no figures.
- The editorial authenticity standard is now v1.1. A new §2 rule covers manufactured terms and micro-labels.
- The live 12-slide deck and the download links are unchanged. Human publication approval is pending.
- Drive review copies are not uploaded yet. The Drive connector cannot see the university folder, so it is probably on another account.
- Open items: re-export the PDF with Archivo; the PowerPoint/LibreOffice editability tiers; a browser check of the BHP links (they return 403 to automated requests); removing the DRAFT badge for release.

## 2026-11-09: Policy Analysis 001 on the suspension extension (stacked draft PR)

- Branch `claude/smpt-research-china-suspension-extension`, created from `c7c0d55` (the head of draft PR #231). Draft PR only: not merged, deployed or published. AI-generated analysis: a draft until maintainer approval. The review below is automated and is not human approval.
- Release blocker: the article links to the #231 records (`china-rare-earth-suspension-extension-2026-11`, `china-rare-earth-suspension-2025-11`, `ctl-cn-ree-2026-11-suspension-continuation`). Those exist only on the #231 branch, so this PR is based on it and cannot merge before #231.
- Page `/research/china-export-control-suspension-extension` (`app/research/china-export-control-suspension-extension/page.tsx`); entries added to `app/research/page.tsx` and `app/sitemap.ts`. No seed data, `site.lastUpdated`, `legalStatusAsOf` or `revisedOn` changed.
- Primary sources raw-checked on mofcom.gov.cn: No. 58 of 2026; Nos. 55, 56, 57, 58, 61, 62 and 70 of 2025; No. 72 of 2025; No. 46 of 2024; No. 18 of 2025; the 30 Oct 2025 spokesperson Q&A.
- Review: one independent round (legal, editorial, commercial), one revision; no Critical findings. Record: `docs/research/china-suspension-extension-review-2026-11-09.md` (H1 to H9, M1 to M11, L1 to L9, data-record notes, open uncertainties).
- Data notes for the maintainer (not edited here): no `src-mofcom-55` or No. 55 clause rows; seed rows for No. 61 end-use, military and chip-review clauses show `in_force` from 2025-10-09, while the text dates only item 1(3) to publication and items 2 to 7 state no separate date.
- QA: validate, lint (0 errors, 28 existing test-file warnings), typecheck, test (1160/1160) and build pass. Dev-server check at 375, 768 and 1024 px: no horizontal page overflow, no console errors, headings h1/h2 in order, both tables carry captions and column/row scopes, 12 unique MOFCOM URLs, internal record links return 200.

## 2026-11-09: China suspension continued to 10 Jan 2027 (local draft, issue #207)

- Branch `claude/china-export-control-suspension-c698f6`. Draft PR only: not merged, deployed or published. AI-generated record: a draft until maintainer review.
- Source: MOFCOM/GACC Joint Announcement No. 58 of 2026 (9 Nov 2026), read in full on the official MOFCOM page (`src-mofcom-2026-58`). One operative sentence continues the suspension of Announcements Nos. 55, 56, 57, 58, 61 and 62 of 2025 from 11 Nov 2026 to 10 Jan 2027. It gives no rationale beyond 经批准 and mentions neither No. 70 nor any later date. No framing claim is coded because none is stated.
- Seed: new event `china-rare-earth-suspension-extension-2026-11`; 18 clause rows plus the umbrella row `ctl-cn-ree-2025-11-suspension` gain a second `suspended`/`in_force` entry (2026-11-11 to 2027-01-10); new row `ctl-cn-ree-2026-11-suspension-continuation` (a `scheduled` entry dated 2026-11-09, then `in_force` from 2026-11-11 to 2027-01-10); event linked from China and six material pages. No. 70 (`src-mofcom-70`) and its period to 2026-11-10 are unchanged. Windows are contiguous.
- Date model (new in `lib/site.ts`): `lastUpdated` 2026-11-08 stays the frozen Phase III/F5 research snapshot (money, lattice, response, F5 paths). `legalStatusAsOf` 2026-11-09 is the date legal instruments are incorporated; control-status views read statuses on it, so an entry dated later shows as "scheduled, not yet in effect" and never as effective. `revisedOn` 2026-11-09 is the displayed revision date (header, footer, home, sitemap, structured data, coverage). Issuance (9 Nov) and effect (11 Nov) are separate dates.
- Logic: `controlEntryOn`, `scheduledControlEntry`, `controlEndPassed`, `controlClocks(asOf)` and `summarizeControl(m, asOf)` in `lib/capital-control.ts`; `currentControlEntry` stays the last recorded entry for the frozen F5 scripts. After a window's `until` passes with no later entry the row is flagged `endPassed` only; renewal or resumption is never inferred without another instrument. Control CSV export gains `statusAsOf`, `scheduledStatus`, `scheduledStatusFrom`, `scheduledStatusUntil`.
- Not changed: April 2025 controls (No. 18, never suspended); the US-specific Ga/Ge/Sb/graphite suspension (No. 72 of 2025) still ends 2026-11-27. Suspension is not repeal; no extension past 2027-01-10 is assumed.
- `site.lastUpdated` is still 2026-11-08 (not bumped; many Phase III/F5 pins bind it and `scripts/adjudicate-project-execution.ts` requires a separately authorized revision). Pages as of 8 Nov still show the first window for the clauses; the extension shows as an event and in each status history. Maintainer decision needed.
- Tests: new `tests/china-suspension-extension-2026-11.test.ts` (9/10/11 Nov and 10/11 Jan boundaries, scheduled-not-effective, no inferred renewal, contiguity, source integrity, untouched April/No. 72). `tests/capital-control-analytics.test.ts` reads statuses on `legalStatusAsOf`; `tests/f5-corpus-cutoff-impact.test.ts` strips the 9 Nov record from frozen snapshots (live CLI: 41 future interval ends, 25 post-cutoff fields). All other Phase III/F5 pins unchanged.
- Open: No. 55 (superhard materials) is listed by number only; the issue cites a different No. 70 URL than `src-mofcom-70`; intake mode `backfill`; no framing claims on the new event.

## 2026-11-08: Strategy consulting skills system (draft PR)

- Branch `claude/smpt-consulting-skills-c70ab2` from `d5b59bb`. Adds eight project skills in `.claude/skills/smpt-*/`: engagement-framing (the router), evidence-baseline, market-competitive, financing-structure, investment-appraisal, options-decision, executive-narrative and review-gate. They serve Applied Strategy and Financial Intelligence products only, not tracker data.
- `.gitignore` now tracks only `.claude/skills/smpt-*/`. Personal and plugin skills stay ignored. The skills exception is recorded in `docs/operating-playbook.md`.
- `strategy_calc.py` (npv, annuity, threshold, irr, bridge, totals) uses Decimal arithmetic and the standard library only, and refuses floats. Its 21 tests pass.
- Docs: `docs/research/strategy-skills/README.md` covers routing, the capability map and how to extend the system. `EVALUATION.md` covers the read-only FI003 evaluation, the FI002 contrast case, the recomputation table and findings F1–F5. F1, F2 and F4 are fixed, F3 is documented, and F5 is a confirmation.
- Invocation was simulated by following each skill by hand. Claude Code runtime discovery has not been verified. FI003/FI002 outputs, frozen models, seed data and the site are unchanged.
- Gates: validate, lint, typecheck, test (1143/1143) and build all pass. They needed `npm ci` in the worktree first, because the worktree was resolving modules from the parent checkout.

- Follow-up, 28 November 2026: the [institutional library](docs/institution/README.md) routes the strategy skills and canonical standards and adds public benchmarks and an FI002 worked example. The founder approved the library, methods, templates and operating procedures for internal pilot use, and four advisory service areas for individually authorized engagements. The [founder decision record](docs/institution/founder-review-2026-11-28.md) sets out ownership, private storage and release boundaries.

## 2026-11-08: Phase III release (PR #227)

- Branch `claude/smpt-phase-iii-adjudication`. Docs PR #226 merged first. Benjamin Yang approved P3-01 to P3-06, gave the per-check confirmations for those records, and authorized `site.lastUpdated` 2026-11-08 as a curated revision of the new evidence, not a reverification of the whole corpus.
- Seed: six `ProjectMilestone` rows reviewed by Benjamin Yang on 2026-11-08 (Thompson Falls, Marathon, Nolans, Stillwater Phase 1a, Stibnite early works 2025-10-21, Stibnite Burntlog 2026-05-30) and the Stillwater source. P3-02's Thompson finance-row status was already in seed. Each row equals the release candidate `research/project-execution/release-candidates/phase-iii-milestones-2026-11-08.json`, minus the listed workflow-status note text.
- Live counts: 8 public milestones; reviewed-milestone tier 7; execution gaps 13, funded gaps 3, ahead-of-binding 2. Stillwater stays in the gaps by design.
- Fingerprints: all seven M3.2 digests changed because they bind the cutoff and milestone set. Thompson went `b75f2aa0` → `2c911929` (P3-02) → `ab54bdb1` (release). The pre-release digests reproduce from the 2026-11-06 corpus, and tests pin both.
- The adjudication audit now reports "already exists" for each published row. That is expected.
- F5 pins updated to the new cutoff and counts, with historical meaning kept through pre-Phase III variants in the tests.
- Still deferred: Stibnite financing-row dates. Out of scope: FI003, presentation work, China legal-status review.

## 2026-11-08: Phase III adjudication and M3.3 implementation (superseded by the release entry above)

- Branch `claude/smpt-phase-iii-adjudication`. Benjamin Yang approved P3-01 to P3-06 on 2026-11-08 as substantive editorial rulings.
- **P3-02 is in seed.** The Thompson Falls DPA finance row gains an issuer-attributed `construction` status (date null, `src-usac-2026-q2-10q`). Amount, obligation and disbursement are unchanged. Live counts: execution gaps 14 → 13, funded gaps 4 → 3, ahead-of-binding 2.
- The M3.2 Thompson packet now links that finance row. This changes **one** M3.2 fingerprint, from `b75f2aa0…55a2` to `2c911929…7998`. Benjamin Yang accepted the new fingerprint on 2026-11-08 and his P3-01 approval stands. The revised worksheet was reconciled against the live 10-Q and the approved classification, and they match; the history is in the Phase III findings doc. The other six fingerprints are unchanged and pinned in `tests/project-execution-m3-3-cohort.test.ts`.
- P3-01 and P3-03 to P3-06 are recorded as `approved` in gitignored `.project-execution-review/*.json` with the real reviewer and date. The adjudication audits for both cohorts report no structural errors, but every row is blocked:
  - the five per-check attestations were not supplied, so they stay false and are not inferred;
  - `reviewedAt` 2026-11-08 is later than the cutoff of 2026-11-06.
- As a result, no `ProjectMilestone` rows and no Stillwater source were added; reviewed milestones stay at 2. P3-06's financing-row dates are deferred.
- Next: per-check attestations; authorization to move `site.lastUpdated`; then a publication change adding the milestone rows and the Stillwater source, with the F5 corpus pins updated.

## 2026-11-08: Capital-to-execution, Phase III research (draft PR)

- Branch `claude/smpt-phase-iii-expansion-aa0f03`, from main `688b610`. Phase II (PR #225) is live at `688b610`.
- Docs only. `docs/analysis/capital-execution-phase-iii-findings-2026-11-08.md` collects original-source research on Thompson Falls, Marathon, Nolans, USA Rare Earth Stillwater and Stibnite. It asks for six human decisions (P3-01 to P3-06), each with its candidate statement, source URL, proposed kind, scope and date treatment.
- No seed, queue, schema or taxonomy changes. The M3.2 source-review queue is a closed, digest-pinned cohort, so it was left alone; the note recommends a new M3.3 cohort once the packets are approved. Live counts are unchanged: 2 reviewed milestones, 14 execution gaps, 4 funded gaps.
- If every recommendation is approved, reviewed milestones go from 2 to as many as 6. If P3-02 is approved, execution gaps go from 14 to 13 and funded gaps from 4 to 3.
- Negative findings (nothing proposed): Ucore, MP 10X, the other four USA Rare Earth CHIPS projects (Round Top, Stillwater Metal, Magnet Project 2, Metal Project 2), Mountain Pass samarium, Lofdal and 5N St George.
- Nothing has been recorded as reviewed or approved. FI003, the presentation system and the 10 November China legal-status review are untouched.

## 2026-11-07: Capital-to-execution comparison, Phase II

- Branch `claude/smpt-phase-ii-expansion-75868a`, from main `ea02a30`. Phase I (PR #208) is live at `ea02a30`, with parity IN_SYNC.
- New `lib/capital-execution.ts` builds on `buildIndustrialResponse` and sums no money. It does four things:
  - deduplicates physical observations;
  - assigns each project an evidence tier: reviewed milestone, financing-row status, or none;
  - lists non-binding government commitments by recorded financial status, with their package links;
  - lists execution gaps, and projects that reached construction before binding public finance.
- `/response` gains sections 04–06; the interpretation section moves to 07. Tests pin the live counts: reviewed 2, gaps 14, funded gaps 4, ahead of binding 2, conditional 35 rows across 27 projects.
- No seed, schema or taxonomy changes. Findings are in `docs/analysis/capital-execution-phase-ii-findings-2026-11-07.md`.
- Pending human decision: the USAC Thompson Falls milestone, in `docs/analysis/capital-execution-milestone-adjudication-2026-11-07.md`. The 10-Q Note 9 sentence was checked against the filing on 2026-11-07; the note also records that the issuer applied the $12.8M DPA Title III milestone proceeds against the expansion PP&E. It needs a named reviewer. Nothing has been recorded.
- FI003 (#215), the presentation work (#222/#224) and the 10 November China legal-status review are untouched.

## 2026-11-07: presentation gallery recovery and final engineering pass (PR #224, draft)

- Worktree: `.claude/worktrees/smpt-presentation-gallery-9f36b1`; branch `claude/smpt-presentation-gallery-9f36b1`. Recovered intact local commits `946c6a4`, `3b7d8f2`, `4df38d4`, directly descended from remote `59272fb`. The worktree was clean. A recovery ref and Git bundle preserve the original chain.
- PR #224 remains stacked on open PR #222, whose branch was merged at `a4640b4`. No merge, deployment or publication is authorized here. FI003, existing reports, seed data and public-site code remain untouched.
- The development library has 39 patterns in eleven families, a 40-slide gallery PPTX, a 14-slide demo PPTX and 39 LibreOffice previews. New counterparty-map uses equal radial spokes for qualitative roles around one focal project; there is no pattern-count quota.
- Improved dumbbell scale/markers/value alignment, condition-tree type/space, role-matrix wrapping, annotated reference lines and full-width table/interpretation composition. Frames render above native tables to prevent LibreOffice obscuring footer annotations.
- Static portfolio adds thumbnails, search, family/tier filtering, large previews, persistent two-pattern comparison and editable PPTX links. It stays in development documentation, with no public route.
- `pptxgenjs` and `jszip` are exact-pinned devDependencies; npm-only generation needs no private runtime. Python 3, LibreOffice, Poppler and local Archivo are explicit external preview prerequisites. Tool lookup has no private-runtime fallback.
- Research rendering validates source-reference resolution, renderer data and composition, preserves evidence metadata/hashes, rejects existing output files and public output locations, and always retains draft badges. Technical QC never grants release authority. Gates A–E remain human.
- Structural OOXML checks and LibreOffice render/re-save pass. Manual Microsoft PowerPoint open / Edit Data / save / reopen remains unperformed. The bubble legend remains approximate and disclosed; positioned shapes are not workbook-bound. See `docs/design/presentations/exhibit-system/FINAL_REVIEW.md` for verification and acceptance details.

## 2026-11-03: EU CRMA second Strategic Projects round, release candidate (draft PR)

- Branch `claude/smpt-eu-crma-2026-rc-f5628f`, rebased onto `origin/main` at `3192747` (homepage PR #187). The homepage files, tests and docs from #187 are unchanged. PR #185 is out of scope. Commit, push and a draft PR were authorized on 3 Nov 2026; merge and deploy were not.
- Integrates the reviewed research for Commission Decision C(2026) 8051, adopted 9 Oct 2026 and published in the OJ on 22 Oct 2026 as Decision (EU) 2026/2349. The Commission recognized 46 projects; the tracker codes the 26 that name a tracked material. The 46-versus-26 distinction is stated on the event, in /methodology and in the README.
- Maintainer approvals from 3 Nov 2026 are applied: F01–F05, F06 and F08. The 26-project selection and rulings B1–B12 are unchanged.
- Candidate hashes (private files, not committed): the original human-reviewed candidate is sha256 `fe652a7e…15f7`; the post-review candidate is `cc8d6095…083d`.
- Release-readiness fixes (3 Nov 2026, after the draft PR opened):
  - Browser QA counts updated to the new corpus: 102 projects (was 76) in `scripts/qa-projects-browser.mjs`, 122 organizations (was 99) in `scripts/qa-organizations-browser.mjs`, and 66 events (was 65) in `scripts/qa-research-experience-browser.mjs`. No filter, navigation, keyboard or layout assertion changed. The research-experience script has older failures from the #187 homepage redesign (h1 copy, homepage layout, About link). No CI workflow runs it, and they are not fixed here.
  - F05 metadata: `src-ec-crma-sp-annex-2026-10` and `src-ec-crma-sp-decision-2026-10` now have `datePublished: null`. 9 October 2026 is the adoption date stated in the documents, not an established online publication date, and the site renders `datePublished` as "Published". Their notes record the adoption date and the OJ publication (Decision (EU) 2026/2349, OJ L 22.10.2026). Notification and effective dates stay unknown. The 9 Oct announcement remains dated by `src-ec-rep-lu-2026-10-09`. The 2025 list sources and the event `date` are unchanged. The same edit to the private post-review candidate gives sha256 `b57c05fa…a825`.
  - OJ source pass (post-review change, pending the maintainer's final confirmation): the Official Journal publication was read in full on EUR-Lex. It is OJ L 2026/2349 of 22.10.2026 (ELI `http://data.europa.eu/eli/dec/2026/2349/oj`), and only its English text is authentic. It is now its own primary source, `src-eurlex-dec-2026-2349`, with `datePublished` 2026-10-22, and is linked from the event. `lifecycle.officialPublicationDate` changes from 2026-10-09 to 2026-10-22. The event `date` stays at the 9 Oct adoption date, and `policyStatus` stays `unclear`. The Commission PDFs keep their own records and `datePublished: null`. Notification and effective dates remain unknown. The EUR-Lex catalogue's "first date of entry into force" (2026-10-22) is metadata, not a statement of the Decision itself, so it is not used. The candidate's sha256 is now `bd0f5e29…9eba`, and the change is recorded in its corrections, reviewer notes and the F05 open question. The durable private backup, holding all four candidate versions, is in a private directory outside the repository (mode 700). No copy goes in `data/candidates/` on this branch: the validator rejects a promoted candidate whose `proposedSources` ids are already published. Corpus test: sources 188 → 189, public seed rows 781 → 782, newly included dated fields 7 → 10.
- Seed changes against `origin/main`:
  - 1 event (`evt-eu-crma-strategic-projects-2026-10`) and 6 sources.
  - 26 designations and 26 projects.
  - 23 organizations net. `org-abenojar-tungsten` was replaced in place, not duplicated.
  - Material, jurisdiction and programme notes updated. `site.lastUpdated` is 2026-11-03.
- ID collisions: every id in the release, nested ids included, was checked across all seed categories at `origin/main`. The only shared id is the intentional `org-abenojar-tungsten`.
  - Validator gap: `scripts/validate-data.ts` checks a candidate's `candidateId` and `proposedSources[].id` against published ids, but not its proposed event, organization, project or designation ids. The gap is documented and not refactored in this release.
- Methodology: the limitations bullet claimed every event had a framing anchor. That was false before this release: 12 events had none. The bullet now computes the anchored count. The historical v0.x note in the version history is unchanged.
- Human review: the maintainer stated in chat on 3 Nov 2026 that he had completed his human review. That statement is the only basis for the recorded verdict, reviewer and `reviewedAt`.
- Release blockers (merge or deploy is not authorized until these clear):
  - The per-field worksheet boxes are unticked and no signed attestation exists. None has been invented.
  - The maintainer has not reviewed the applied correction text, which is the original→post-review diff.
  - The `site.lastUpdated` = 2026-11-03 revision needs final publication review.
  - The new event has no framing anchor; validate warns about this. An anchor needs a verified quotation of the Commission's own wording.
  - `lifecycle.publishedAt` stays null until a deploy.

## 2026-11-03: editorial homepage redesign (draft PR #187, branch `claude/smpt-homepage-redesign-6cb2dc`)

- Hero texture pass: a static, `aria-hidden` drafting mark (`components/home/hero-plate.tsx`) fills the empty space above "Scope and freshness" at `lg` and above, and is hidden below `lg`. It has no text or data, uses `--border-strong` and `--brand-gold` at low opacity, and has no animation. `app/page.tsx` changes only the import, `relative` on the aside and the element itself. Body height (7439 at 1280/1440) and the hero positions are unchanged, and there is no overflow at 320 to 1440. Gates: tests 1082/1082, validate, typecheck, lint (0 errors) and build all pass. axe reports one best-practice item, `landmark-complementary-is-top-level`, on the lattice's "Selected node" panel (`components/lattice/lattice.tsx`), which this pass does not touch. Screenshots: `docs/frontend/screenshots/{before,after}-hero-motif-*.png`.
- Final layout pass: the material tiles now sit directly under the hero content, followed by the supply-chain strip and then the worked cases. The strip is a single horizontal row at every width; below `lg` it scrolls sideways inside a focusable, labelled region. There is no duplicate DOM and no reordering, and the vertical-rail CSS is removed. Counts, labels, caveats, animation and reduced-motion behaviour are unchanged. Checked at 320 to 1440: no overflow, the connector animates (`chain-drift-x`) and stops under reduced motion, the region scrolls with the arrow keys, and axe shows only the existing lattice item. Gates: tests 1082/1082, validate, typecheck, lint (0 errors, 9 pre-existing warnings) and build pass. Screenshots: `docs/frontend/screenshots/after-final-layout-*.png`.

- Worktree `.claude/worktrees/smpt-homepage-redesign-6cb2dc` from `b4834d7` (= `origin/main`). Frontend only: no `data/seed/*`, taxonomy, classification, status, review, calculation, API, export or validation change, and `site.lastUpdated` stays `2026-10-17`.
- `app/page.tsx` now runs value → worked cases → start a task → browse by material and stage → evidence standards and limits. Hero CTAs go to `#cases` and `#start`. The four qualified coverage counts and the `/coverage` link are kept in a "Scope and freshness" aside.
- Three worked cases (`lib/homepage-cases.ts`), each built from record ids through the public loaders and read as of `site.lastUpdated`. A case drops out if a record goes missing.
  - Export restriction: `china-rare-earth-controls-2025-04` → `ctl-cn-ree-2025-04-export-licensing` (`lang="zh"` scope text) → materials → `src-mofcom-18`. The paused October clause (`ctl-cn-ree-2025-10-foreign-direct-product-licensing`) appears with its derived status and end date, next to `china-rare-earth-suspension-2025-11`.
  - Financing: `fin-au-alcoa-sojitz-gallium-2025-equity`, `fin-us-exim-perpetua-stibnite-2026` and `fin-us-dod-perpetua-stibnite-dpa`. These sit at three distinct statuses. Each shows its status definition, the payment wording from the shared `explainFinancialRecord`, and the source's `amountAsStated`. Nothing is summed.
  - Tungsten: `dsg-eu-crma-tungsten-west`, `fin-uk-nwf-2026-tungsten-west-package`, `fin-jp-jogmec-almt-tungsten-grant` and `ctl-cn-tungsten-2025-export-licensing`. They are ordered by supply-chain stage and then date, and the page states that this order is not a ranking or an effectiveness measure.
- The five journeys and the investigation entries stay under "Start your own question". The lattice is kept unchanged as a secondary section.
- New `tests/homepage-research-journeys.test.ts` (7 tests) checks that:
  - the cases are present;
  - every case record link resolves;
  - derived statuses and payment wording are shown;
  - the `lang="zh"` text is marked;
  - there are no money totals and exactly four `<dd>`;
  - the heading outline is valid;
  - in-page anchors have targets.
- QA (dev server):
  - axe-core 4.10.2 (wcag2a/2aa/21aa + best-practice): 0 homepage violations.
  - 80 unique `<main>` links returned 200.
  - Keyboard: the skip link comes first, focus is visible, and the CTAs move focus to their sections; reduced motion keeps `scroll-behavior: auto`.
  - No page-level horizontal overflow at 320/375/768/1024. The lattice table scrolls inside its own container at 1024.
- Gates: validate, typecheck, tests 1075/1075 and build all pass. Lint has 0 errors and 9 warnings, all pre-existing in untouched `scripts/`/`tests/` files.
- Screenshots: `docs/frontend/screenshots/before-redesign-home-{320,375,768,1024,1440}.png` and `after-redesign-home-{320,375,768,1024,1440}.png` (full page). These were taken before the two strips below were added.
- Follow-up (same day): two data-grounded graphics in `components/home/supply-chain-strip.tsx`.
  - Supply-chain strip, after the hero. `lib/homepage-chain.ts` derives each stage's distinct commitments, control clauses and designations from the existing lattice model. The three kinds are counted separately and never added together, and there is no total. Stages outside the physical chain are listed in the caption only when they hold records. The layout is a vertical rail below `xl` (80rem) and an 8-column row at `xl` and above. The animated dash connector and pulse are decoration only and stop under `prefers-reduced-motion`. The section links to the lattice, now `#browse`.
  - Element strip in the hero: one tile per material linking to `/materials/{slug}`. `lib/materials-meta.ts` gains Li, Co and Ni symbols and hues; these are presentation only.
  - New `tests/homepage-chain.test.ts` (5 tests) checks that the stage order is correct, that each count equals the distinct lattice-cell union, that no total key exists, that off-chain stages appear only when they hold records, and that the homepage renders the strip and every material link.
  - Checked in the dev server: no page overflow at 320/375/768/1024/1280/1440; the element row fits on one line at 1440.
- Committed as `0deed7f` and opened as draft PR #187.
- Final visual QA pass (same day):
  - Both strips moved out of the hero to sit after "Start your own question" and before `#browse`. The first worked case now starts at 1,476px instead of 2,891px at 320px, and at 938px instead of 1,411px at 1440px.
  - Element-tile symbols now use the foreground colour, with the hue on the border only. C, Nd and W had measured 3.39–4.18:1; all tiles now measure 11.43:1.
  - Case statuses: `financialReadingOn` and `designationStatusOn` in `lib/homepage-cases.ts` read financing and designation statuses as of `site.lastUpdated`, so an entry added later cannot show under the revision date. The statuses displayed were already correct. New tests cover the as-of cut and the section order.
  - Checked: no overflow at 320/375/768/1024/1280/1440, keyboard order and focus outlines correct, and the chain animations are `none` under reduced motion.
  - Gates: tests 1082/1082, validate, typecheck and build pass. Lint has 0 errors and 9 pre-existing warnings.
  - Screenshots refreshed: `after-redesign-home-{320,375,768,1024,1280,1440}.png`.
  - Not merged or deployed; awaiting maintainer visual approval.

## 2026-11-01: PR closeout; monitoring and evidence-pathway work stopped

- Maintainer decision: stop building monitoring and evidence-pathway infrastructure (EXIM/DOE monitoring, F5 Observatory, F4 amount history) and resolve every open PR.
- Merged after updating each onto current `main` and passing validate, typecheck, lint, tests and build locally at the exact merged head: #167 (CSV formula neutralization), #164 (saved-events storage failure), #162 (financing reading guide), #166 (project comparison).
- Closed unmerged as a scope decision, not a correctness finding; branches kept: #172, #169, #133, #132, #130 (F5) and #86 (F4 RFC). F5 epic #108 and issues #110, #112, #113 and #114 closed as not planned. #91 (dev-only ESLint advisory) stays open.
- Removed the `schedule:` triggers from `exim-shadow-monitor`, `exim-schedule-watchdog` and `source-monitor-pilot`; all remain manually dispatchable and their code is kept. The DOE and M2 workflows were already manual-only.
- The three workflow tests now assert manual-only triggers instead of the old cron strings.
- Earlier F5 entries below are historical. Their pending actions (pilot reviews, milestone publication, comparator QA) are no longer planned.

## 2026-10-31: frontend journeys and navigation overhaul (draft PR #183)

- Branch `claude/smpt-frontend-overhaul-335dcc` from `66ad5f5`. Frontend only: no `data/seed/*`, taxonomy, classification, status, review, calculation, API, export or validation change.
- Header reorganized around five research journeys (`journeys` in `lib/site.ts`: Government action, Public capital, Projects, Compare, Evidence), each stating the question it answers. A journey's own views show in a second header row only inside it; the "Research tools" panel is gone. Every URL preserved; `navGroups`/`nav` (footer, sitemap) unchanged.
- `aria-current` is `"page"` only on an exact match and `"true"` for the containing journey/view. New `Breadcrumbs` on event, actor, source, organization and programme detail pages; capital and project detail pages left alone because of open PRs #162/#166.
- Homepage reordered: hero and qualified scope/freshness (the same four counts as before, beside their caveat), journeys, worked questions, lattice, material entries, method. Numbered section indices and duplicate event sidebar Status/Mechanism rows removed.
- `tests/navigation-journeys.test.ts` (7 tests). validate/typecheck/build pass; 1,041 tests pass; lint 0 errors with the nine existing warnings. Production build checked in a browser at 375/768/1024/1280/1440px with no overflow and no console errors. Details, conventions and screenshots: [frontend journeys](docs/frontend/README.md). No merge or deployment.
- Acceptance QA on `a4043d9`:
  - axe-core 4.10.2 found no violations on home, event detail, `/compare` and `/projects`.
  - The violations axe did find are in code this PR does not change: `link-in-text-block` on capital, project and events pages; one `/capital` chart-cell contrast; and the `/events` card h1→h3 skip. They were left for a separate fix.
  - Keyboard testing found two defects in the new views row: its clipped focus ring and half-hidden focused links. Fixed: the ring is now inset and a focused link scrolls itself into view, with a test.

## 2026-10-23: integrated research-product revision (draft PR #181)

- Continues `codex/smpt-product-experience-reinvention` from `a2492e8` over original reference `084078f`; no research or publication changes.
- Restores warm Lattice Register identity and an interactive opening. Home/Compare share a deterministic URL query and explicit evidence/project links; mobile uses readable material/stage controls.
- Adds an allowlisted public investigation projection shared by project evidence sections and static `/api/v1/projects/[id]/investigation` JSON downloads. Exact milestone search now reaches real project investigations.
- Release-readiness continuation: dependency-only commit `949305e` first pins Next.js and matching ESLint config to 16.4.1, clearing all three demonstrated advisories. Automatic preview on `5658029` then exposed the upstream extensionless Google Fonts parsing bug; final pins move to 16.4.3, the first release containing its exact fix. Application code, fonts, build configuration and deployment settings are preserved. Initial dev-only audit findings are documented separately from the production gate.
- The bounded polish clarifies the headline, trims desktop secondary navigation and puts full counting explanations in a keyboard-accessible disclosure with a visible compact key. Local validate/typecheck/lint/build and 1,029 tests pass; nine existing lint warnings remain. Responsive/font/download/keyboard QA covers 390/768/1440px. Exact final-head repeat, CI and preview receipts are reported in PR #181 after this document's commit.
- Full decisions, advisory links, output contract, review images and limitations: [research product experience](docs/analysis/product-experience-reinvention-2026-10-22.md). No merge, production deployment, research/publication/calculation change or pending research-PR absorption.

## 2026-10-09: F5-1c Stibnite source registration + project-native reviewer path (pending merge)

- Independent original issuer web source [Perpetua October 21, 2025](https://perpetuaresources.com/perpetua-resources-breaks-ground-on-the-stibnite-gold-project/) is recorded as `src-perpetua-stibnite-early-works-2025`, with truthful **October 9, 2026** access, genuine 2025 publication date, and explicit issuer/provenance limitations. `site.lastUpdated` intentionally proposes **2026-10-09** for human review as a *curated source revision only*.
- Canonical unsigned M3 `review-m3-2-stibnite-early-works` links the narrowly quoted initial **early-works** construction on October 21, 2025 to `prj-us-stibnite`, with `whole_project/null` scope subject to a real editor's determination, distinct from **May 30, 2026 Burntlog Route** and with `relatedFinanceIds: []` because no existing finance-row implementation record cites this original announcement. No invented cash flow/EXIM commitment or industrial output.
- M3 queue audit now permits empty sorted finance references **only as an independent original-source project milestone**, preserving all existing strict same-project/source checks for populated finance refs. The F5 source research entry is a pointer to M3, not its own approval mechanism. Six M3 review candidates remain unsigned, four F5 pilot source cases remain human-held, and public `project-milestones.json` remains empty.
- This is stacked on green #120, must remain separate from automatic milestone publication, and requires explicit maintainer scrutiny of source/corpus-date changes at merge. Original-source and manual editorial attestation remain future actions. See `docs/analysis/f5-1-pilot-review-readiness-2026-10-09.md` for full handoff.

## 2026-10-09: F5-1b canonical Neo/Narva human-review intake (candidate)

- Promotes **only the unreviewed review-queue placement** of Neo's September 14, 2026 commercial-production issuer claim into the existing M3.2 workflow: `review-m3-2-neo-narva-magnets`. The F5 research packet now references this same queue row, rather than carrying a second candidate approval route.
- Preserves `production_reported` / `named_facility`, **unknown exact production-start day** (`occurredOn:null`), original first-paragraph issuer quotation and registered source, and one related JTF financing observation; does not claim nameplate output, grant causation or funding payout.
- M3 example remains five **pending** unsigned decisions with false checks. Reviewer names/approval are not invented, and the public project milestone seed, financing, current site cutoff and UI are unchanged. Source/corpus-date restrictions still block publication. Alcoa and Burntlog remain separate existing M3 cases; 2025 Stibnite early works remains a new F5 lead without registered source.
- Review gate: exact-head data validation, full tests/typecheck/lint/build, source review and maintainer squash merge. See `docs/analysis/f5-1-pilot-review-readiness-2026-10-09.md` for the follow-on.

# Project state

## 2026-10-09: F5-1 first-party execution source-review readiness (candidate)

- **F5-2 merged as PR #116 (`9b32668`)** on main. F5-1 now advances the original-source review and release gates without inventing a human approval or publishing a native project milestone.
- **Existing M3.2 reviewer architecture re-used, not cloned.** The M3 queue already has an Alcoa Wagerup construction candidate and a taxonomy-blocked Stibnite Burntlog infrastructure candidate. The new F5 review crosswalk points to those exact M3 IDs and cannot create duplicate proposals for either.
- **Two original-source pilot leads added in non-public `research/f5/pilot-source-review.json`:** Neo reported commercial magnet production at Narva on 2026-09-14 (exact production start day unknown, so `occurredOn: null`); Perpetua reported **early works construction** at Stibnite started **2025-10-21**, separate from Burntlog Route work on 2026-05-30. Perpetua's original 2025 issuer document is not yet in published Source registry and must be registered/verified before milestone promotion.
- **New CLI `npm run audit:f5-pilots [-- --json]`** checks four source-review dossiers, project/source identity, allowed milestone scopes/dates, duplicate M3 references and explicit blockers without writing files. Existing Stibnite Burntlog remains `taxonomy_blocked` because `named_infrastructure` is not in approved scope taxonomy.
- **Another publication gate:** site curated corpus cutoff remains **2026-10-07** and real review research is dated **2026-10-09**; never forge reviewer date or silently update site cutoff. Public `data/seed/project-milestones.json` stays **[]** until a genuine human-signed source adjudication and a separately approved corpus refresh.
- Full handoff `docs/analysis/f5-1-pilot-review-readiness-2026-10-09.md`; reviewer/maintainer approves any factual seed edits in a subsequent PR. This phase alters no public data, project totals, legal status, web UI, source monitoring or scheduled automation.

## 2026-10-09: F5-2 per-project evidence pathway builder (candidate)

- **F5-0 foundation merged as #115 / `82621c4`**, establishing nine typed source-backed structural edge kinds and a read-only audit. F5-2 issue [#111](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/issues/111) builds on it without adding seed records, historical money totals or public pages.
- Pure `buildProjectEvidencePathway(projectId, corpus)` returns distinct project identity, directly attributable vs explicitly nonallocative financing, status-source receipts, designations, source-reviewed native physical milestones (none yet published), parent policy events, co-announced control **siblings only**, and financing package references **without sum/allocation**.
- **Current corpus revision only.** Project milestones retain occurred versus target, speaker passage, source publication/access, reviewer and review date. All legacy financer-reported physical statuses remain unreviewed; a missing native milestone means no approved record, not construction failure or inactivity.
- Tests cover Alcoa (3 finance rows repeating one physical source), Narva (one JTF row, no certified native milestone), Stibnite (DPA/EXIM, undated legacy construction entry), CHIPS combined event/controls, multi-project associations, deterministic projections, synthetic approved fixtures and missing source/ref failures.
- Separate F5-1 [#110](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/issues/110) original-source review receipt covers August 2026 Wagerup gallium construction, September 2026 Narva magnet commercial production, and distinct October 2025 Stibnite early works/May 2026 Burntlog activities. **No human attestation or milestone publication** occurs here.
- Review gate: complete source/evidence audit, validate/typecheck/lint/full tests/build and maintainer squash merge. See `docs/analysis/f5-2-project-pathways-2026-10-09.md`. F5-3 site casefiles remain blocked until reviewed milestones and browser QA.

## 2026-10-09: F5-0 evidence pathway contract (review candidate)

- Launches the long-term **F5 Policy-to-Industrial Outcome Observatory** under [epic #108](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/issues/108). [F5-0 #109](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/issues/109) is the evidence foundation; F5-1 milestone pilots and F5-2 typed project graph are separate follow-on review gates.
- Adds pure, read-only `auditEvidencePathways` and `npm run audit:pathways [-- --json]` to count explicitly typed **event→finance/control/designation**, **finance→project direct vs nonallocative**, **designation→project**, **reviewed native milestone→project** and **finance part-of/drawn-from** links. All carry source IDs and observation dates and explicitly `causalEffect: not_asserted`, with no amount or historical sums.
- Live baseline (October 9): **65 events, 96 financial rows, 45 control measures, 76 projects, 33 designations, and 0 published project-native milestones**. These counts are dynamic CLI outputs, not fixed logic. Preexisting legacy financial-row implementation observations remain **unreviewed**, not automatically physical milestones; missing milestones do not mean no industrial activity.
- **Non-goals:** no new factual/published seed rows, no approvals or edits to grants/controls, no automated causal claims or policy-impact score, no inferred project monetary allocation or as-of sums, no public pages/API/export, no source-monitor or scheduling changes. Documentation: `docs/analysis/f5-0-evidence-pathway-contract-2026-10-09.md`.
- **Approval:** strict test suite covers determinism, unresolved refs, evidence provenance, nonallocative associations, milestones and CLI; exact-head validate/typecheck/lint/full tests/build/audit required; no merge/deploy without maintainer review.

## 2026-10-09: F4-B4 current Neo Narva legal grantee (candidate for review)

- **F4-B3 source-evidence PR #106 merged** as `c9c4bfe`. The Ministry of Finance JTF-2/2025 audit (project 2021-2027.6.01.22-0002, printed pp. 3 and 7) and EIS official grant register independently identify **NPM Narva OÜ (reg. 16493223)** as the **current** beneficiary, whereas existing SMPT finance record named group sponsor **Neo Performance**. The 2023 decision reassigned **95%** of original NPM Silmet OÜ grant project activity/budget to NPM Narva, leaving Silmet a partner.
- This candidate adds **one source-linked Estonian organization** and corrects only the present finance row's `recipient`/`recipientOrgIds`, shifting recipient evidence from imprecise parent project attribution to explicit EIS/Ministry beneficiary proof. The group-level Neo organization remains distinct and no unsupported direct ownership edge or historical recipient-effective date is invented.
- Current **approximately €14.8M grant**, partially disbursed status based on separate receipts, 96 finance rows, totals, projects, legal instruments and Neo's *absent* historical amount series remain unchanged. `research/f4/neo-jtf-amount-reconciliation.json` and queue distinguish **resolved current grantee** from **unresolved historic 2022→2023 transfer day and 2024/2025 amendment ceilings**.
- Attempts to find complete public decisions `11-2/23/3085`, `11-2/24/4882` and `11-2/25/4023` have not verified their complete signed text. No grant amount history is authorized. Draft source-access request for EIS is stored **unsent** in `docs/research/f4-b4-neo-narva-grantee-identity-2026-10-09.md`.
- **Review gate:** exact-head production dependency audit/validate/typecheck/lint/tests/build and human source review before squash merge. Do not promote F4-C historical totals, collector changes or deploy from this phase.

## 2026-10-09: F4-B3: Neo Estonia JTF amount reconciliation (stacked source-review candidate)

- **Proven:** Neo's 2024 Annual Information Form, printed p. 9, explicitly reports one Estonia JTF grant amendment **during November 2024** (original up-to **€18.7M** → approximately **€14.7M**; grant rate **18.75% → 23.3%** on decreased eligible project size **€63.3M**). Exact legal day remains unknown. An independent European Commission Estonia narrative also cites **€14.7M** in JTF support, but does **not** prove full payout.
- **Conflict:** Neo's 2025 AIF instead describes the same grant as approximately **€14.8M** at a rounded **23%** rate. It is not proven whether this €100K display difference is rounding, estimate drift or a later legal revision; it cannot be fabricated as an independent amendment. Dates of publication are separate from amendment activity.
- **This F4-B3 source-only candidate:** registers original issuer/EC evidence, adds source-scoped Neo financing-row locators and notes, updates F4 triage, and adds a machine-readable **`history_promotion_blocked`** reconciliation and CI tests. Preserves current **€14.8M** amount, existing financial status and all totals; **no Neo `financialAmountHistory`**, extra grant, status/transfer inference, historical totals or public UI.
- **F4-B2 #105 is merged** as `95db617`; this Neo-only branch has been reconciled against that merge and requires a new exact-head CI check before independent merge. Detailed handoff: `docs/research/f4-b3-neo-estonia-grant-reconciliation-2026-10-09.md`.
- **EIS supported-project register source:** current listed amount **€14,790,898** (Narva eligible cost **€63,327,184**), beneficiary **NPM Narva OÜ (16493223)**; this independently substantiates the rounded €14.8M current disclosure but exposes a legal-grantee distinction from current `Neo Performance` parent recipient label. No amendment-effective day or payments inferred; amount and canonical recipient remain untouched pending focused legal-identity review.
- **Ministry of Finance audit breakthrough:** official JTF-2/2025 audit (project `2021-2027.6.01.22-0002`) documents dated decisions `11-2/22/3107` (2022-11-03), `11-2/23/3085` (2023-11-03), **`11-2/24/4882` (2024-11-28)**, and **`11-2/25/4023` (2025-09-16)**. Audit confirms the 2023 transfer of **95%** of project activity/budget from NPM Silmet OÜ to NPM Narva OÜ and notes procedural shortcomings, not grant cancellation. Decision date ≠ independently proven operative amount/day; no change to amount/status/history/recipient or sum.
- **Next evidence gate:** obtain full EIS award amendment decisions 11-2/24/4882 and 11-2/25/4023 (possibly through RTK/state grant register) to confirm legal beneficiary, precise amount and operative day, then adjudicate €14.7M vs €14.8M before permitting F4-B4 version promotion. F4-C totals remain blocked.

## 2026-10-09: F4-B2 Perpetua DPA TIA operative award ceiling (candidate review)

- The historical amount coverage auditor in F4-B1 **landed in #104, merge `d0fd8a8`**. At baseline, just one of 96 financing rows had structured amount history; F4-B2 proposes a second reviewed record, bringing candidate branch coverage to 2/96 (still not complete historical capital).
- Source-linked historical versions for **one** Perpetua/DoD/Air Force Research Laboratory DPA Title III Technology Investment Agreement: **up to $24.8M on 2022-12-16**, definitive **not-to-exceed $24,812,062 on 2023-07-25**, amended **up-to $59.2M canonical presentation on 2024-05-02** (exact May 2024 SEC legal ceiling **$59,224,176**, including **$34,412,114** additional within the SAME instrument).
- Maintains temporary 2022 **$18.6M** reimbursement availability separate from the $24.8M award ceiling. The February 2024 conditional announcement is not a binding date; the issuer's SEC 8-K says amendment entered **May 2**. Registered 2023/2024 8-K publication dates remain **null**, not confused with transaction dates.
- **Non-goals:** zero new finance rows, zero current-amount/status/counting changes, no duplicate grant, no payment/physical-execution inference, no as-of totals/UI/API. Perpetua DPA removed from open editorial F4 queue; three other unreviewed candidates remain. See `docs/research/f4-b2-perpetua-tia-2026-10-09.md`.
- **Acceptance:** full exact-head validate/typecheck/lint/tests/build and human SEC-source review before merge; F4-C historical aggregates remain unauthorized.

## 2026-10-09: F4-B1 historical amount coverage audit candidate

- **F4-A is merged:** PR #88 squash SHA `f2dfc4b`. It introduced a single Thacker Pass versioned amount history, separately sourced operative date bounds and source-publication date repair, without changing current totals.
- **Current F4 coverage:** 96 financial rows, of which 74 have `valueRole: commitment`; one row has structured historical amount versions and 95 remain `history_unreviewed`. These are coverage counts, not historical capital totals.
- **This F4-B1 candidate adds only a deterministic read-only** `npm run audit:f4 [-- --json]`, pure exhaustive coverage inventory and four registered-evidence-linked editorial review questions (Perpetua DPA, Neo JTF Estonia, Army/DOTC OTIA, Rhyolite Ridge). All are *triage only*; no amount/version/source/finance seed edits, source approval or capital summation. Output explicitly marks historical totals `not_authorized`.
- **Next gate:** exact-head production dependency audit, validate/typecheck/lint/full tests/Next build, human review/merge. Later F4-B2 may source-review one instrument at a time; F4-C as-of totals/API/UI stay blocked. Details: `docs/research/f4-b-historical-financing-coverage-2026-10-09.md`.

## 2026-10-08: F4-A Thacker Pass dated-amount pilot (merged in #88)

- Introduces optional, strict, source-linked **financialAmountHistory** and an opt-in pure `financialAmountOn` query; legacy records explicitly return `history_unreviewed` and current totals are unchanged. One reviewed loan: **Thacker Pass ~US$2.26B original 2024-10-28** versus **~US$2.23B amended 2025**.
- [October 8 2025 SEC 8-K filing](https://www.sec.gov/Archives/edgar/data/1966983/000119312525233937/d10878d8k.htm) states amendment effectiveness depended on conditions precedent, with first advance October 20. The exact operative transition day is not proven: **October 7–19 historical requests fail closed as `indeterminate_transition`**, not an invented October 7 effective date.
- Does not create a loan, import draws, change current sums/exports/UI, or touch EXIM, Thompson Falls #85, or the F4 RFC #86. Review independent tests and PR before merging; 2026-10-09 repair separates SEC publication from amendment execution and adds independently sourced date-bound evidence.

## 2026-10-08: DOE M2.9a independently recoverable state contract candidate

- **M2.8 original DOE body proof [run #37827488148](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37827488148) passed live** on #101 merge `4119c01`. Two index pages/20 source rows/zero overlap; three article bodies: September 30 mining selections **14** text blocks/**12** accordions/**7,460** candidate characters; September 14 mining workforce prize **1** text block/**2,093** characters; unrelated September 11 homebuilding control **1** block/**2,146** characters. All green, no source activation. Original full-body completeness remains **uncertified** (M2.8 literal `fullBodyBoundaryConfirmed:false`).
- **M2.9a candidate is PURE offline continuity design, not an activation:** `scripts/doe-shadow-state-contract.ts` defines separate `watch-us-doe-cmei-news-shadow` memory, strict previous-state validation, immutable review-only transition previews, newest-ID anchor continuity, non-substitution of sitewide attribution, and no reset on missing/partial/corrupt state. Previews require future independent body/source-use/semantic/recovery approvals and never create a baseline or artifact.
- **Non-goals:** no DOE collector or schedule, no editorial/finance promotion, no EXIM/M1 memory changes. Dedicated state/report artifact names are design reservations, not produced files. See `docs/monitoring/m2-9a-doe-shadow-state-continuity-contract-2026-10-08.md`.
- **Next acceptance:** exact-head audit/validate/typecheck/lint/full tests/build, human review then merge. Separate M2.9b needs certified body/rights review, approved semantic version and independently authorized first bootstrap before manual collection.

## 2026-10-08: DOE M2.8 candidate article-body boundary audit

- **DOE M2.7 metadata/admission passed live:** [run 37825957544](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37825957544) on #99 squash-merge `23ca395`: 2/2 filtered listing pages, 20 source-bound cards, zero URL overlap and 3/3 original publisher article headers. The CMEI filter spans 15 explicit CMEI attributions and five `Energy.gov` sitewide labels; issuer is not inferred for the latter. Source remains **forensic-only**.
- **Body evidence now observed:** live original HTML excerpts include `field--name-field-text` + `field--type-text-long`, sometimes **inside accordion panels** with multiple project details (September 30 mining selections release). Candidate M2.8 adds an experimental, main-scoped parser over all such text fields plus accordion headings and cited URLs. Synthetic regressions test that substantive edits affect the candidate SHA-256 while sitewide chrome does not; no approved revision detection is claimed.
- **Gate:** exact-head CI, human merge, then manual read-only 5-source [DOE experimental body evidence](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/workflows/doe-body-proof.yml). Inspect real source evidence and prove semantic completeness before proposing any persisted/scheduled DOE shadow monitor. Explicit hard-coded `fullBodyBoundaryConfirmed:false`, `enabledForMonitoring:false`, `eligibleForRevisionTracking:false`. No policy/financial/EXIM/M1 record changes. See `docs/monitoring/m2-8-doe-body-evidence-2026-10-08.md`.

## 2026-10-08: DOE M2.7b listing-source attribution repair candidate

- **Verified live failure:** [structured validation #37824471003](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37824471003) on M2.7a merge `2880104` failed on the next, *different* gate: `DOE CMEI filtered row lacks verified issuing office` on both index pages. No source collection, editorial promotion or finance mutation occurred. M2.7a's nested-list repair advanced parsing beyond the prior ten-card mismatch.
- **Real DOE publisher behavior:** both CMEI-filtered index pages mix items labeled `Office of Critical Minerals and Energy Innovation` with items labeled `Energy.gov` (15 CMEI/5 sitewide in the October 8 snapshot); page 1 includes a `Blog` among press releases. CMEI **filter membership is not evidence** that a sitewide-labeled item was issued by CMEI. Direct publisher links: `https://www.energy.gov/collection/view?page=0&paragraph=822121` and `?page=1&paragraph=822121`.
- **M2.7b candidate:** permit only those two observed per-item attribution labels, retaining exact `attributionAsListed`, with `issuingOffice:null` for `Energy.gov` entries. Keep strict per-card URL/title/date/type, exact source host, ten cards/page and pagination checks. Independently parse original article headers if the index fails, recording a red card-match error rather than hiding further issues. See `docs/monitoring/m2-7b-doe-sitewide-attribution-boundary-2026-10-08.md`.
- **Gate:** exact-head CI, human review/merge, then new manually dispatched M2.7 structured live run. Demand 2 valid pages, 20 publisher-bound rows, zero URL overlap and all three original headers. Until separately demonstrated, `bodyBoundaryConfirmed:false` and `enabledForMonitoring:false`; no EXIM/M1 state or financing/policy records changed.

## 2026-10-08: M3.1 project execution evidence foundation — draft isolated branch

- New source-scoped ProjectMilestone type and **empty** project-milestones seed. Read-only loaders do not alter public API, exports, search or UI.
- Canonical seed validator delegates to project milestone gate: strict IDs and sources, non-inferred scope, occurred-vs-planned dates, primary quotation/translation, explicit human review, duplicate assertion prohibition.
- Read-only audit project execution CLI inventories legacy financing implementation history; tracks repeated financial-source observations, mixed status flags, non-allocative project associations, missing references, and Kingston funded activity special-case.
- Existing financial commitments, project seeds, F4 as-of status, industrial-response denominator/counts, EXIM/DOE monitoring and deployed pages remain unchanged.
- Acceptance: run npm validate, typecheck, lint, test, build on exact PR head. Draft pending CI; no M3.2 factual backfill or M3.3 timeline.
- Specification: docs/analysis/project-execution-ledger-m3-1-2026-10-08.md.

## 2026-10-08: M2.7a DOE nested-HTML structural parser correction

- **Actual live DOE structured validation [#37823322024](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37823322024) failed safely:** zero of two structured listing pages accepted (`require ten explicit listing cards`) and three downstream article-header checks consequently blocked. Previous M2.6 [#37820293673](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37820293673) had confirmed 10 article links per page and DOE sources reachable; do not mistake the new parser failure for source outage or create source state.
- **Root parser limitation:** regex-extracting `<ul>...<\/ul>` and `<li>...<\/li>` with a non-greedy global iterator does not preserve nesting. M2.7a uses class-bound, same-tag depth matching so DOE `collection--page` and `collection-item` cannot be consumed by parent lists, with missing/duplicate/unbalanced guards retained. Added nested-list fixtures, not a relaxed card-count tolerance.
- **Gate:** full exact-head CI, human merge, then manually rerun DOE structured source validation and require 2/2 pages with 20 official row/date/issuer-bound cards, zero overlap and three original headers. No DOE shadow collector, identity state, article revision fingerprint, financial or policy event is created. See `docs/monitoring/m2-7a-doe-nested-list-boundaries-2026-10-08.md`.

## 2026-10-08: M2.7 DOE source-bound article/date parser candidate

- **Observed DOE DOM acceptance evidence** came from [M2.6 preflight #37820293673](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37820293673), successful on merged `main` `b857511`. Both CMEI-filtered listing pages returned 10 row URLs each with no overlap, and three original article samples displayed publisher `display-date` and `primary-office` in a `schema:Article` boundary. Navigation and CMS dates differed; only publisher-bound release dates are eligible for recording.
- **M2.7 parser proposal** restricts dates/URLs/issuing office to each `collection-item` row, verifies pagination order and original publisher `schema:Article` headers, and rejects a mismatch without silent fallback. A manual-only independent `SMPT DOE CMEI structured publisher validation` Action makes the same bounded five official requests and archives a source-only report (includes minimal candidate body DOM hints). No DOE collector, baseline, persistent identity, EXIM/M1 state changes, private editorial write, policy event, finance row or public site changes. **`bodyBoundaryConfirmed:false` is intentionally hard coded.**
- **Gate:** exact-head CI followed by human review/merge, then *live* manual DOE structured audit, inspected artifact, and actual publisher body-text boundary proof before designing M2.8 shadow collection. See `docs/monitoring/m2-7-doe-structured-source-admission-2026-10-08.md`.

## 2026-10-08: M2.6 DOE DOM evidence specimens candidate

- **Live source-shape milestone:** [DOE preflight #37818819424](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37818819424) passed on merge `15ec165`: two HTTP200 DOE CMEI listing pages, 10 in-main official articles each, **zero** overlapping article paths, three excluded off-main news links per page, and three accessible independent original article samples (including nonminerals control). Its outcome remains **forensic only — NOT an activated source**.
- **Next source integrity gate:** added bounded raw HTML DOM-context excerpts (up to 4 per listing and 4 per article, maximum 1,300 characters apiece) to the **same existing five-request manual DOE preflight**. These help distinguish actual DOE article card, publisher-visible date/issuer, and body boundary from CMS metadata and surrounding navigation. No date is promoted as authoritative from the snippets. See `docs/monitoring/m2-6-doe-dom-structure-samples-2026-10-08.md`.
- **Acceptance:** exact-head CI, manual merge, rerun preflight, inspect the resulting actual DOM evidence, then decide separately whether a standalone DOE shadow collector can be implemented. No EXIM/M1 state, editorial item, policy event, finance row, public surface or scheduling changes.

## 2026-10-08: M2.5a DOE preflight detected off-listing news-link overlap

- [DOE preflight #37816498552](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37816498552) **failed safely** with `degraded_do_not_activate`; both filtered listing pages were HTTP 200 and all three original article samples loaded. Raw whole-HTML parser saw 13 official article-shaped links on each listing; exactly 3 general DOE featured-news links repeated on both pages, whereas the 10 filtered body results per page were distinct. Report archived as artifact 11567008284; no DOE monitor/state/finance changes.
- This PR limits **preflight diagnostics only** to unique `<main>` and records `outsideMainArticleHints` separately; unbounded/global anchors no longer masquerade as publisher listing entries. It retains the overlap guard and **never** changes `eligibleForMonitoringActivation: false`. Crucially, source-card/date boundaries and article revisions remain unverified, and we must re-run the manual DOE preflight on GitHub after merge before claiming a clean scoped sample.
- DOE article example H1/time tags show publisher-visible September 30 while embedded `article:published_time` is September 28 and `article:modified_time` September 30; do not treat raw CMS metadata as authoritative date. See `docs/monitoring/m2-5a-doe-listing-main-scope-2026-10-08.md`.

## 2026-10-08: DOE CMEI M2.5 publisher-provenance preflight candidate

- **EXIM operational controls verified:** M2.4 independent missing-schedule watchdog PR #92 squash-merged to `13b51a3`; exact-merge [CI #37813595464](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37813595464) passed. First true unattended EXIM source run remains due October 9 at 14:07 UTC, with independent missed-schedule check at 22:37 UTC. No claim of seven-day reliability yet.
- **DOE CMEI chosen for next *evidence-only* phase:** existing [M2 discovery #37728686586](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37728686586) returned reachable filtered DOE news HTML (HTTP 200, 12 headline-shaped paths), whereas Defense Industrial Base Policy was inaccessible from that runner. DOE's official filtered index includes both strategic-mineral and unrelated energy/construction news. Candidate links in global HTML are not yet publisher-bound listing cards or date-verified documents.
- **M2.5 implementation candidate:** manual-only, read-only five-request DOE listing (page 0/page 1) and publisher sample (mining-project selections, workforce prize, unrelated homebuilders control) preflight with exact official-host/redirect checks, response/time bounds, non-authoritative HTML/date/H1 fingerprints, pagination overlap warnings and explicit `eligibleForMonitoringActivation: false`. No shared monitoring state, candidate decisions, published events or finance changes. See `docs/monitoring/m2-5-doe-cmei-provenance-preflight-2026-10-08.md`. CI and live runner output remain required for promotion to a separate shadow collector.

## 2026-10-08: M2.4 independent EXIM cron-miss watchdog candidate

- **Verified first EXIM baseline and replay are both manual, not scheduled:** [37800436243](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37800436243) and [37801575996](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37801575996) passed with independent state/report artifacts, 20 verified releases, no gap. First post-baseline scheduled collection is due **October 9 at 14:07 UTC**; it has not yet been observed.
- **Identified gap:** M2.2's `workflow_run`-triggered reliability companion cannot run at all if GitHub skips the source workflow. M2.4 introduces a separately scheduled 22:37 UTC Actions watchdog with a >8-hour grace, reading only fixed EXIM workflow metadata and state/report artifact availability. Manual dispatcher runs cannot substitute for scheduled evidence. It alerts on absent, failed, incomplete, or incomplete-artifact scheduled days within the latest seven due UTC dates.
- **No source mutation:** read-only `contents`/`actions` permissions, no EXIM HTTP/source collector invocation, no state reset, no private editorial upload or policy/finance changes. Logs/archive include status and run IDs only, 30-day retention. This independent GitHub timer still cannot alert if GitHub also fails to run the watchdog; that limitation requires an externally hosted checker later.
- **Gate:** exact-head CI, review/merge, optional no-source-fetch Day-0 smoke, then confirm October 9 unattended EXIM run, its M2.2 post-run audit, and M2.4 watchdog no earlier than 22:37 UTC. Details in `docs/monitoring/m2-4-exim-independent-schedule-watchdog-2026-10-08.md`.

## 2026-10-08: M2.3 EXIM private local editorial sync candidate

- **Prior gates:** M2.1 persisted EXIM first baseline [37800436243](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37800436243) and state-restored replay [37801575996](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37801575996) both healthy (20 releases, no coverage gaps, 0 new/revised in replay). M2.2 reliability PR #87 merged at `feb77f0`; [post-merge CI 37804408191](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37804408191) passed. Scheduled-run 7/14/30-day maturity not yet established.
- **M2.3 source bridge:** independent, explicitly invoked `npm run editorial:inbox -- sync-exim` locally pulls *only* successful EXIM main-branch workflow metadata and exact paired unexpired Actions artifacts from the verified first baseline onward. Validates healthy report, unique publisher-bound identity hashes, dated official URLs, original release fingerprints, and strict report/queue agreement before translating to M1.3's `unreviewed` private ledger item shape.
- **Human gate preserved:** generic M1 `sync` / manual `import` remain M1-only; EXIM import must pass dedicated converter. Decisions stay offline `.monitor-editorial/inbox.json` with backups and receipt hash bound to original EXIM report + queue bytes. Candidate draft requires named reviewer, `needs_verification` disposition and explicit full-original-source acknowledgment. No keyword-based policy conclusions, not even inferred exact citation matching.
- **Scope/limits:** no source workflow, M2.2 audit, policies, financial records, exports, public UI, or automatic delivery changes. First two EXIM green runs produce empty queue receipts, not newly discovered publications. Exact-head CI and one human-operated local dry-run/real sync are outstanding. See `docs/monitoring/m2-3-exim-private-editorial-sync-2026-10-08.md`.

## 2026-10-08: EXIM M2.1 baseline + recovery production verified; M2.2 reliability evidence drafted

- **First valid persisted baseline:** [EXIM run 37800436243](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37800436243) on main `9e5f779` completed healthy, HTTP 200, 20 verified publications, one page, zero new/revised, no coverage gap. State artifact `smpt-exim-state-37800436243-1` (ID 11559769785) and report (ID 11559879677) were uploaded successfully; expires November 7 UTC. This was a genuine Actions persisted baseline, not the earlier in-memory smoke.
- **Continuity recovery verified:** [EXIM run 37801575996](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37801575996) explicitly restored baseline state from run 37800436243, `bootstrap=false`, health `ok`, 20 releases, 0 new/revised, no gap, and re-uploaded new state (ID 11561840069) plus report (ID 11561715642). Both manual runs took place on Day 0: **not** 7/14/30 days of operational history. Daily EXIM source run schedule remains 14:07 UTC and has not yet been observed unattended.
- **M2.2 proposal:** `docs/monitoring/m2-2-exim-reliability-2026-10-08.md` introduces a companion read-only `workflow_run` audit restricted to the completed official EXIM workflow on main. It attests 7/14/30 distinct UTC scheduled observation days after Day 0, requiring exact run-attempt state/report artifact pairs and passing source-run conclusions. Manual dispatches cannot fill a missing scheduled day. Outputs evidence-only `audit.json` / `summary.md` with 30-day retention; does not write EXIM identities, policy events, financing, M1 state or private human decisions. **No maturity claim until actual scheduled days accrue.**
- **Operator gate:** exact-head CI, owner review and merge, then wait for the first unattended EXIM run and its companion evidence run. No further EXIM bootstrap, no forced manual test run required. Next substantive phase is a separately human-gated EXIM editorial schema integration after sustained reliability evidence.

## 2026-10-08: DOE Rhyolite Ridge $996M loan-guarantee backfill (PR #84 under review)

- [DOE January 17, 2025](https://www.energy.gov/edf/articles/doe-announces-996-million-loan-guarantee-ioneer-rhyolite-ridge-advance-domestic) closed **one $996M ATVM loan guarantee** ($968M principal, $28M capitalized interest) for **Ioneer Rhyolite Ridge LLC**. The prior January 2023 conditional offer is not another loan; older DOE NEPA wording naming proposed Rhyolite Ridge Holdings LLC is not assumed to establish legal identity.
- Federal financing is limited to on-site lithium processing and associated infrastructure, **not the open-pit mine**. The broader project co-produces boron but there is no separately evidenced public-financing allocation to boron.
- `contracted` on 2025-01-17. Reviewed issuer June–August 2026 disclosures [Quarterly Activities](https://www.sec.gov/Archives/edgar/data/1896084/000114036126030118/ef20078896_ex99-1.htm) / [half-year accounts](https://www.sec.gov/Archives/edgar/data/1896084/000114036126032597/ef20079527_ex99-1.htm) still show pre-FID **feasibility**, unresolved first-draw conditions, no verified DOE advance; loan-establishment fees are not disbursement. No construction/operational status inferred. See `docs/research/rhyolite-ridge-doe-atvm-reconciliation-2026-10-08.md`.
- Single isolated dataset and regression PR; no EXIM parser/monitoring or Vercel operations, and no merge without CI and maintainer review.


## 2026-10-08: EXIM M2.1 live source-card and body acceptance passed in PR #83

- **Fifth live bootstrap failed safely:** [run 37792978605](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37792978605) on #81 merge `0e10ddc`, HTTP 200 but `invalid_response` on `/news/reports`, with **no baseline created**. An H1 boundary did not prevent footer links entering the global scan.
- **Actual HTML forensic:** isolated PR-only runner [37793840001](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37793840001) fetched EXIM's current index, finding 20 `views-row` release cards under the unique `<main>`, explicit `views-field-field-release-date` and `views-field-title`, and repeated global `/news/reports` in both navigation and footer. Source-scoped card extraction now avoids sitewide anchor matching while requiring per-card publisher dates, titles, official URL identities, bounded card count, and continued fail-closed checks.
- **Full-body variant:** read-only [run 37795933876](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37795933876) identified exactly one missing-`ABOUT EXIM` variant among 20 live articles: official August 4 EXIM/BETA joint announcement. Its `node--type-news` container closes before the page footer and includes contingent-financing language and forward-looking disclaimers. Preserve the existing `ABOUT EXIM` fingerprint boundary for regular releases; use single closed publisher news article only when marker absent, with title/date/length verification unchanged.
- **Complete real-source no-state pass:** [GitHub run 37796309907](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37796309907) checked 20/20 individual releases, zero failed, then executed complete in-memory first-baseline code: `health=ok`, HTTP 200, 20 observed, one page read, zero new/revised, no window gap. This is **not** a persisted baseline or successful recovery test.
- **Integration:** rebased this narrow monitoring change onto `main` `307db3e` after two unrelated primary-source/data merges, preserving their Thacker Pass and UpCatalyst records; no project finance or published data changed in this PR.
- **PR #83 operator gate:** temporary source-forensic job/script removed before review; exact-head normal CI must pass. Maintainer squash-merge, then explicitly bootstrap on `main`, inspect persisted state and report artifacts, and run `bootstrap=false` replay only after a healthy baseline. M1 Canada/Federal Register state, published policy/financial rows, and the web app are unchanged.

## 2026-10-08: EIB UP Catalyst 2024 signature reconciliation (PR #80 under review)

- EIB project [20240127](https://www.eib.org/en/projects/all/20240127) shows **€18M signed 2024-12-20** for **UP CATALYST OU** (venture debt backed by InvestEU). Its **€46M** is total project cost, not public lending. No disbursement established.
- Existing `fin-eu-eib-2025-up-catalyst-loan` acquires exact amount, dated financial status and primary-source citations. Distinguish Gen 4 graphite/MWCNT demonstration + R&D from CRMA-designated **CO2Graphite**, with no confirmed direct full-loan attribution; remove ambiguous `projectId` while preserving organization links.
- Strict read-only audit handed off to single data correction PR; no EXIM monitor work or other new funding. Require exact-head CI and maintainer merge approval. See `docs/research/upcatalyst-eib-2024-financing-reconciliation.md`.

## 2026-10-08: Thacker Pass DOE ATVM loan backfill — proposed data PR

- Official [DOE Thacker Pass](https://www.energy.gov/edf/thacker-pass), [28 October 2024 agreement](https://www.sec.gov/Archives/edgar/data/1966983/000095017025046424/lac-ex10_11.htm), [7 October 2025 amendment](https://www.sec.gov/Archives/edgar/data/1966983/000119312526115081/lac-ex10_1.htm), and [Q2 2026 SEC filing](https://www.sec.gov/Archives/edgar/data/1966983/000119312526347826/lac-20260630.htm) establish ONE DOE ATVM loan, originally ~$2.26B and amended to **~$2.23B**, with **$1.209B total draws by June 30 2026** (three advances). Borrower **Lithium Nevada LLC**, formerly Corp., is not sponsor Lithium Americas Corp.
- New processing-only project for Thacker Pass Phase 1, separate from open-pit mine, with verified ongoing `construction` in 2026. Loan is `contracted` 2024-10-28, `partially_disbursed` 2025-10-20; cash advances do not add to committed face amount. Original/amended amount versions remain in narrative because F4 does not historically slice monetary amounts; do not imply an amended 2025 figure existed in 2024.
- Boundaries: no full draw/operational production, no exercised warrants, no double-count of FFB arrangements, no invented mining finance, and no EXIM monitoring changes. Project/source/organization/lithium dossier backfill and regression tests only. CI validation then maintainer review; no merge/deploy until authorized. See `docs/research/thacker-pass-doe-atvm-financing-2026-10-08.md`.

## 2026-10-08: EXIM fourth bootstrap failure and structural navigation isolation

- **Fourth failure, confirmed:** [EXIM run 37791842873](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37791842873) on `main` `97277e5` returned HTTP 200 but `health: invalid_response`: `EXIM listing article has no nearby official publication date: https://www.exim.gov/news/reports`. No prior EXIM state artifact was available and no first baseline was written.
- **Publisher evidence and root cause:** `/news/reports` is EXIM's Annual Reports index, not a dated release. EXIM's [news index](https://www.exim.gov/news) visibly separates its site-wide navigation from the official `News` heading followed by individual dated headlines. All three successive section-index errors (`media-advisories`, `meeting-minutes`, `reports`) arose because the parser scanned *every* page anchor.
- **Structural remedy rather than third URL exception:** parse release anchors only *after a unique official `h1` News heading*. Missing/changed/ambiguous heading fails closed; never silently fall back to global navigation. Keep existing verified section exclusions as defense in depth and preserve explicit dates, URL/title/full-body checks, revision fingerprints, size limits, and continuity logic. Tests include all three observed navigation routes plus an unknown future menu link, both heading drift and unknown release-shaped links *inside* the content section.
- **Acceptance:** exact-head CI, human squash merge, and one supervised `bootstrap=true` on `main`. This is **not** yet proven against real HTML or article pages. If the next run fails, diagnose its exact boundary; never claim a baseline or run `bootstrap=false` until a healthy EXIM state artifact exists. M1 monitoring, existing candidate/financial/policy records, and public pages remain unchanged.

## 2026-10-08: M2.1 EXIM third live bootstrap failure — official Meeting Minutes section

- **Confirmed third failure:** [run 37731753460](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37731753460) executed from `main` `ee1e76a` after #78; EXIM index HTTP 200 but `health: invalid_response`, `Diagnostic: EXIM listing article has no nearby official publication date: https://www.exim.gov/news/meeting-minutes`. The action found no prior EXIM state and produced no baseline artifact; separate M1 monitoring unaffected.
- **Publisher evidence:** [EXIM Meeting Minutes](https://www.exim.gov/news/meeting-minutes) is titled `Board Agendas and Meeting Minutes`, an official board document index rather than an individually dated press release. Its own board agenda items have distinct subpaths under `/news/minutes/`. The shadow press-release collector must not attribute neighboring release-card dates to this index.
- **Scope:** explicitly exclude this second observed section URI, in addition to verified `/news/media-advisories`, from individual release candidates. Unknown undated article-shaped links must still fail closed. No change to date/title/body checks, fingerprint semantics, the M1 pilot, published claims/finance events, or scheduling.
- **Gate:** exact-head GitHub CI, human squash merge, then one deliberate `bootstrap=true` live run. Do not run `bootstrap=false` recovery until a valid state artifact exists. If another template boundary fails, inspect its specific URL rather than loosening verification.

## 2026-10-08: M2.1 EXIM second live bootstrap failure — untitled article-shaped anchor (follow-up under review)

- **Confirmed:** [EXIM bootstrap run 37731056259](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37731056259) on post-#77 main `ac7337e` returned HTTP 200 but `health: invalid_response` with exact diagnostic `EXIM dated listing entry title missing or too long`. No first baseline state file was produced; old M1 monitors remain isolated.
- **Unresolved live HTML identity:** the prior error did not log the offending candidate URL or anchor shape, so the source may contain a duplicate image-only presentation link or a different non-headline navigation link. This branch does **not** claim confirmation that it is an image link.
- **Fail-closed candidate remedy:** require any article-shaped URL with missing/excessive anchor title text to be independently represented by a valid dated, titled link to that *same canonical URL* on the listing. A solitary untitled or >600-character candidate still fails the whole observation, with offending URL and title length reported. Strict verified listing dates and release-body agreement remain unchanged.
- **Acceptance:** run exact-head CI first; after maintainer squash merge, manually retry `bootstrap=true` on `main`. If it fails again, inspect the new URL-specific diagnostic and repair the actual DOM boundary rather than widening exclusions or relaxing validity checks. Only test `bootstrap=false` after an EXIM state artifact is successfully created.

## 2026-10-08: M2.1 EXIM first live bootstrap failure and navigation fix (PR under review)

- **Confirmed merge:** M2.1 PR #76 was squash merged at `10b8cb3`; its post-merge CI passed 520 tests and the Next.js build.
- **First live run failed safely:** [EXIM Actions run 37730218209](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37730218209), bootstrap requested, HTTP 200 index, `health: invalid_response`, zero parsed releases, zero new/revised, **no EXIM state artifact created**. Exact reported parser failure: `EXIM listing article has no nearby official publication date: https://www.exim.gov/news/media-advisories`.
- **Cause:** a navigation link to the separate EXIM Media Advisories category has the same `/news/<slug>` URL shape as news releases but no per-release date. Rejecting that link was correct; falsely treating it as a release would have polluted publication identity.
- **Narrow remedy:** explicitly exclude only the observed `/news/media-advisories` category (apex/www, optional slash) from individual release candidates. Preserve strict date/title/full-text agreement for real candidates and fail closed for unknown undated article-shaped URLs. Regression test reproduces navigation in index header and between dated entries, exercises initial baseline construction, and rejects undated unknown URLs.
- **Isolation:** No change to existing Canada/Interior watcher, M1 cache, GitHub schedule, seed files, policy/financial rows, or published site. There is **no previous EXIM baseline to reset**.
- **Acceptance:** exact-head CI required, maintainer squash merge, then manually dispatch the EXIM workflow with `bootstrap=true` once. If a later HTML/content boundary fails, diagnose and fix specifically without weakening source evidence. Only after a healthy baseline run should the owner run an unbootstrapped replay.

## 2026-10-08: M2.1 independent EXIM shadow monitoring (PR under review)

- **Grounded discovery:** M2.0 PR #75 merged at `c32b07a`; real GitHub [run 37728686586](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37728686586) fetched EXIM's listing successfully (HTTP 200; 23 article-shaped links) and DOE's (HTTP 200; 12); defense index failed with a network error. M2.1 deliberately chooses EXIM only.
- **Separate source and state:** `lib/exim-shadow-monitor.ts`, `scripts/monitor-exim.ts` and `.github/workflows/exim-shadow-monitor.yml` are independent of M1's unchanged two-source `PILOT_SOURCE_IDS` and cache. EXIM state lives only under Git-ignored `.monitor-exim/` with **30-day GitHub artifact restoration**; missing previous state fails closed unless the maintainer explicitly authorizes the first manual bootstrap, which cannot overwrite an existing state.
- **Dated full release evidence:** parse official EXIM HTML news listing into dated canonical URL identities, follow up to three 5+-entry pages on anchor loss, download and fingerprint the normalized body of each listed release, cross-check the `FOR IMMEDIATE RELEASE` publication date. Detect new/revised *publication text* without asserting financing commitments or legal changes; preserve state on source failure, parsing drift or a missing previous anchor. Output only unverified review metadata, in an independent EXIM queue schema. M1 private `editorial:inbox -- sync` does not yet consume this schema.
- **Scope:** daily schedule 14:07 UTC only after manual initial state creation; read-only scoped Actions permissions, no `data/seed`, public UI, event, capital row, candidate promotion or M1 watchlist changes. User must approve merge, then explicitly dispatch a bootstrap and a recovered replay and inspect artifacts. Parser's real HTML execution is **not** verified by simulated tests or M2.0 link-shape success.
- **Review gate:** source parser/model and independent CLI tests, CI validate/typecheck/lint/tests/build, then a real GitHub-runner Day-0 bootstrap. Procedure: `docs/monitoring/m2-1-exim-independent-shadow-2026-10-08.md`.

## 2026-10-08: M2.0 official-source monitoring expansion discovery (proposed)

- **Why:** M1.4 `#74` is merged at `0062e01` with 505/505 tests passing before merge. The existing pilot monitors two sources; an unattended third-source activation without a reviewed state migration would break prior-state continuity.
- **Discovery targets (not activated):** EXIM official news (`https://www.exim.gov/news`), DOE CMEI official office news listing (`https://www.energy.gov/collection/view?page=0&paragraph=822121`), and Defense Industrial Base Policy news (`https://www.businessdefense.gov/news/index.html`). Each publishes potentially relevant government announcements, but no reliable parser, pagination window or machine-readable feed has yet been established.
- **Implementation:** manual read-only `.github/workflows/m2-source-discovery.yml` and `npm run monitor:probe-m2`. Tests official listing response shape, HTTPS-host boundaries, candidate article URL counts and reachability from GitHub's runner. Artifacts contain public listing metadata only. No `PILOT_SOURCE_IDS`, cache, active watchlist, source life cycles, candidate records, `data/seed` or financing rows changed. See `docs/monitoring/m2-0-official-source-discovery-2026-10-08.md`.
- **Next gate:** exact-head CI, PR review and merge, then **one** manual GitHub Actions discovery run. Review its health/sample links and select only one source for a separate M2.1 parser/continuity implementation. A link-shape probe does not establish stable dated publication records or seven-day monitoring reliability.

## 2026-10-08: M1.4 local GitHub editorial sync (PR under review)

- **Motivation:** M1.3 is squash-merged to `main` at `4594c7e`; [CI 37726401696](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37726401696) passed 499 tests and the 1,071-page build. The maintainer confirmed manually importing actual run `37724982482` twice produced one durable receipt and zero duplicate items.
- **Proposal:** `feat/m1-4-local-editorial-sync-20261008` adds on-demand `npm run editorial:inbox -- sync [--dry-run|--check-runtime]` using authenticated, **read-only** local GitHub CLI. Discover completed source-monitor runs from M1.1's first queued artifact (`37722920588`) forward; skip previously imported run IDs and import missing healthy queue/report artifacts oldest first, without any GitHub uploads or modifying the monitoring workflow. Local M1.3 audit and backups remain the only durable reviewer decision store.
- **Failure gates:** incomplete scans, completed failures, attempts >1, expired/missing artifacts, invalid source health, feed-window gaps, or mismatched report/queue stop the sync and require manual review. Previously saved imported runs persist; no declaration of complete coverage after failure. Automated cloud intake, actual substantive policy review, and publication remain out of scope.
- **Validation and operations:** new offline tests for chronology, tampering, source health, attempted reruns, and real CLI startup; run full exact-head CI then require a local dry-run and actual import/replay after merge. Procedure `docs/monitoring/m1-4-local-editorial-sync-2026-10-08.md`. No `data/seed`, policy events, financing, candidate promotions, public UI, Vercel or daily monitoring changes.

## 2026-10-07: M1.3 private editorial ledger (proposed PR)

- **Objective:** move human research dispositions from expiring GitHub Actions run artifacts into a **private, Git-ignored, local persistent inbox**. No team/cloud storage or automatic ingestion is claimed.
- **Implementation:** `scripts/editorial-ledger.ts` pure model and `scripts/editorial-inbox.ts` operator CLI; `npm run editorial:inbox -- import FILE --run-id N` idempotently retains publisher-native observation IDs, source revisions, official listing URL/title/date, triage hints and an immutable-in-practice audit of manual decisions. `.monitor-editorial/` stores private history and pre-write backups, completely ignored by Git. New revised listing reopens previous dispositions but retains audit/candidate links.
- **Manual candidate gate:** human marks `needs_verification`, opens the full primary text, then explicitly invokes `start-candidate` with ID, reviewer and acknowledgement. Handoff creates only a `draft` with `verification: pending` and no invented policy/financial classifications. Existing private `data/candidates/candidates.json` and human approval gates stay authoritative; no `data/seed`, public API, site UI, publication date or lifecycle status edits.
- **Review acceptance:** schema/corruption guards and offline tests, full CI gates, then operator downloads a genuine `editorial-review-queue.json` artifact and verifies a zero-observation import can be replayed without duplicates. Real new-publication review cannot be demonstrated until a real new item appears. Monitoring collection and schedule remain **unchanged**. Run artifacts still expire after 30 days; the local copy and a private backup are the durable record. Procedure: `docs/monitoring/m1-3-private-editorial-ledger-2026-10-07.md`.
- **Already verified M1.2:** forced recovery [run #37724982482](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37724982482) skipped cache, restored prior identity artifact and reported both sources healthy with `baseline: no`, 0 new and 0 revised; it does not prove seven days of schedule performance.

## 2026-10-07: M1.2 daily continuity and artifact-recovery hardening (PR under review)

- **Confirmed Day-0 proof:** `#69`/ `#70` source monitor [run 37721756213](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37721756213) collected 50 NRCan and 100 Federal Register Interior documents in two healthy baseline windows. `#71`'s [run 37722920588](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37722920588) restored the prior state cache, both `baseline: no`, 0 new/revised, no rollover, and archived all four editorial/report files. This establishes **same-day continuity**, not 7-day operational reliability.
- **New proposal:** `feat/m1-2-monitor-continuity-20261007` changes schedule to daily 13:17 UTC, retrieves additional Federal Register pages **only if needed** until the previous anchor reappears (maximum 4 pages / 400 documents), validates paging boundaries and flags possible missed coverage. Keeps NRCan's real 50-item Atom window with an explicit rollover warning.
- **State durability:** Existing Actions cache supplemented with 30-day read-only state artifacts and automated same-workflow fallback on cache miss; if neither retains both source memories, production monitoring **fails closed** rather than re-bootstrap. `workflow_dispatch` offers a controlled `recover_from_artifact` test switch after a normal run creates the first state artifact. Permissions remain read-only.
- **Verification gate:** run validation, typechecking, lint, tests and build on exact PR head; then after merge do one ordinary live scan and a separate artifact-fallback scan, before declaring daily monitoring reliable. No change to published measures, capital rows, source `lastCheckedAt`, or `site.monitoringStartedAt`. Full procedure: `docs/monitoring/m1-2-continuity-hardening-2026-10-07.md`.

## 2026-10-07: M1 Day-0 passed; M1.1 editorial intake PR under review

- **Verified live:** [SMPT monitor run #37721756213](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37721756213) at `main` `a7a492b` collected **50 NRCan and 100 Federal Register Interior documents**, both source-health `ok`. The first run is a **baseline**: both `baseline: yes`, both new/revised counters zero by design. GitHub Actions saved the 30-day report artifact and observation-state cache. No second live run or cross-run cache-restore proof has yet been observed.
- **M1.1 proposal:** `feat/m1-1-editorial-review-queue-20261007`, separate PR from current main. Each future scan produces ignored `editorial-review-queue.json` and CSV artifacts for **new or revised** publications only. Fixed `unreviewed` status, exact URL citation matches and keyword-only hints enable private human triage. Observations do **not** become events or candidates by themselves. No changes to public seed, exports, site or watchlist status.
- **Gate:** offline tests for baseline isolation, duplicate/citation hints, CSV formula escaping, count integrity; `validate`, typecheck, lint, full test suite and build. Post-merge human-dispatched second live scan must separately prove deduplication and retained-state restoration.
- **Limits:** artifact retention 30 days; GitHub observation cache best effort; no persisted private editor dispositions. `monitoringStartedAt` and all source `lastCheckedAt` remain unchanged. Details: `docs/monitoring/m1-1-editorial-intake-2026-10-07.md`.

## 2026-10-07: M1 Day-0 CLI startup failure and narrow recovery (PR pending)

**Observed:** First manual source-monitor run [#37720568026](https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/actions/runs/37720568026) on merged main `c288b768` **failed before fetching any government source**. The `tsx scripts/monitor-sources.ts` entry point used top-level `await` while this repository's `tsx` CommonJS output cannot execute it. The log reports `Top-level await is currently not supported with the "cjs" output format`; no source-health report, state cache or artifact was created. This failure provides **no evidence** about NRCan or Federal Register availability.

**Proposed repair:** `fix/m1-monitor-cli-runtime-20261007` wraps polling in an explicit async `main()` with caught errors. An offline `--check-runtime` mode validates pre-registered source configuration without issuing HTTP requests or writing reports. `tests/source-monitor.test.ts` now actually launches the package's `npm run monitor:pilot -- --check-runtime`; this command reproduces the former runtime failure and prevents future TS-only green-check false confidence. No source parsing, status logic, published data, or monitoring start date changed.

**After approval/merge:** check exact-head CI, manually dispatch the new `SMPT source-monitor pilot` workflow on `main`, then inspect real HTTP/source-health results. The first successful run must still be marked a **baseline**, not a claim of new policy discoveries. Do not update `lastCheckedAt` or `monitoringStartedAt` without the promised production reliability and human-review evidence.

## 2026-10-07: M1 source-monitoring shadow pilot (draft)

**Status:** `feat/source-monitoring-m1-shadow-pilot-20261007` from merged `main` `316e2306`. Draft, **not merged, not scheduled on main and not deployed**.

- Implements a bounded **read-only, two-source** observation runner for registered Natural Resources Canada Atom releases and Interior Department documents via the Federal Register JSON API. Each source logs healthy/degraded status, stable IDs, title/date/URL revisions, public publication metadata and source timestamps.
- New `lib/source-monitor.ts`, `scripts/monitor-sources.ts`, `tests/source-monitor.test.ts`, npm command, ignored `.monitor-pilot/`, and `.github/workflows/source-monitor-pilot.yml`. After merging, GitHub Actions exposes a manual Day-0 run and weekly Tuesday 13:17 UTC automatic scans, with a best-effort cached ledger and 30-day read-only artifacts.
- Missing/evicted cache **bootstraps without claiming new discoveries**; 403/429, other HTTP failures, timeouts, malformed responses and feed-window coverage uncertainty surface explicitly; failure does not erase previous healthy identities. Degraded runs fail their final gate *after* preserving report and state.
- Data boundary: no new public policy records, private `data/candidates` files, classification, framing, financing, status history, or `lastCheckedAt` writes. `site.monitoringStartedAt` stays null until genuine editorial prospective monitoring/publishing begins. Documentation: `docs/monitoring/m1-read-only-source-pilot-2026-10-07.md`.
- Merge gates: exact-head validation, typecheck, lint, offline tests and Next.js build; Day-0 **live source access remains unproven** until the first authorized manual workflow dispatch on main. No merge or Vercel deployment automatically performed by this drafting phase.

## 2026-10-07: Industrial Response Maturity public analysis (draft)

**Status:** `feat/industrial-response-maturity-20261007` branched from `main` at `286e385`, following the merge of #67. **Draft, unmerged and not deployed.**

- Introduces public `/response` view with a **financial standing × implementation evidence** matrix for **directly attributed, tracked-government-backed registry projects**. Every project/status links to underlying financing evidence and original sources. Includes nonadditive material-level counts and full project evidence ledger.
- Uses the F4 `financialStatusEntryOn` / `legalStandingOn` evidence boundary for as-of financial statuses; physical implementation remains revision-current, explicitly not historical as-of data. Avoids equating missing physical status with failure or imposing a causal link between capital and construction.
- Excludes multilateral-only recipients, ended/no-evidence commitments, indications, envelopes, private capital, designations alone and non-allocative shared project associations from the government-response denominator. No cash amounts are summed, converted or edited; the funded-activity-only Kingston exception remains visible and excluded from a strict construction reading.
- Preserves the pinned Oct 3 historical analysis unchanged. Advances `site.lastUpdated` to 2026-10-07 **as corpus revision**, corrects the homepage's overbroad data-rechecked wording, and adds navigation to the new view.
- Scope/limitations: `docs/analysis/industrial-response-maturity-2026-10-07.md`. CI (validate/typecheck/lint/tests/build) and user-interface review required before maintainer decides on merge; no release authorized.

## 2026-10-07: EXIM direct-lender registry reconciliation (draft)

**Status:** Branch `fix/exim-perpetua-public-financier-link-20261007` based on `main` at `1eb4551`; draft and undeployed.

- The Perpetua $2.906B EXIM transaction already had its correct *recipient* and historical `decided` status but lacked a source-linked `providerOrgIds` value for EXIM. Registering `org-us-exim` restores the public lender in organization portfolios without inventing executed or paid financing.
- No amount/status/event/project changes; official EXIM and SEC sources already exist. The three remaining broad unlinked providers (EU JTF, EU-funds envelope, Indian PSUs) are not assigned a fabricated unique financer.
- Ledger `docs/research/exim-perpetua-lender-integrity-2026-10-07.md`; three focused tests. Await exact-head validation and maintainer merge authority.

## 2026-10-07: EBRD Sarytogan equity source reconciliation (draft)

**Status:** Isolated branch `fix/sarytogan-ebrd-equity-tranches-20261007` forked from `main` at `f19a6e7`. Not merged or deployed.

- EBRD's originally coded approximate **€3.6M Sarytogan project investment** is Commission retrospective narrative, not a transaction-specific sum. Bank source gives an original **A$5M equity investment** in Sarytogan Graphite Limited; EBRD counsel dates closing 10 February 2025.
- Separate ASX corporate disclosure and EBRD 2026 announcement establish **A$1,396,581.12** incremental top-up received 30 April 2026 under a placement agreed 6 November 2025.
- Changes the original direct recipient to the existing `org-sarytogan`; adds the distinct top-up row and 5 source entries; preserves multilateral non-jurisdictional provider attribution, mining project/industrial status, and provenance guardrails. No unsupported euro conversion or sum of the Commission figure.
- Source ledger: `docs/research/sarytogan-ebrd-equity-reconciliation-2026-10-07.md`. Exact-head full validation remains a pre-merge gate; no merge/deployment authorization.

## 2026-10-07: Arafura EFA legal share-issuer integrity (draft)

**Status:** Isolated branch `fix/arafura-efa-equity-recipient-20261007` from `main` at `3074f06`; not merged or deployed.

- The 1 April 2026 ASX subscription details identify EFA as buyer of shares **in Arafura Rare Earths Limited**, not the Nolans project as an independent investee.
- Changes existing US$100M Arafura EFA `recipient`/organization reference; creates its corporate issuer entry and links Arafura as Nolans project sponsor. No financial, implementation or project-property ownership promotion.
- Proof ledger `docs/research/arafura-efa-share-issuer-integrity-2026-10-07.md` and regression tests. Deliberately excludes KfW backfill and unresolved Sarytogan EBRD/Commission amount reconciliation.
- Merge blocked until validation/typecheck/lint/full tests/build succeed and maintainer approves.

## 2026-10-07: Perpetua financing recipient legal-entity links (draft)

**Status:** Isolated branch `fix/perpetua-entity-recipient-integrity-20261007`, forked from `main` at `a2f0477`; draft, unmerged, undeployed.

- EXIM's 2026 board materials name Perpetua Resources Idaho Inc. as borrower/PSOR and Perpetua Resources Corp. as proposed guarantor; the SEC 2025 Form 10-K distinguishes the Canadian parent, wholly owned operating subsidiary and separate property-title holder.
- Registers both organizations and links only the three existing DPA, OTIA and EXIM financial recipients to the subsidiary. No amount, status, project attribution or public-support total changes.
- Decision record `docs/research/perpetua-recipient-entity-integrity-2026-10-07.md`; targeted regression tests. The EXIM loan remains board-approved/decided, not contracted. Validation and merge remain separate.

## 2026-10-07: Keliber EIB contract borrower reconciliation (draft)

**Status:** Branch `fix/keliber-eib-borrower-provenance-20261007`, based on `main` at `f16bb6e`; isolated draft, unmerged, not deployed.

- The signed 20 August 2024 €150 million EIB loan agreement, filed as Exhibit 4.8 to Sibanye's 25 April 2025 SEC Form 6-K, explicitly names **Keliber Technology Oy** as the legal borrower and **Keliber Oy** as a guarantor. The 23 August 2024 EIB news release had used Keliber Oy in its shorthand recipient wording.
- Corrects the €150M financing row's recipient organization and updates event/project/organization attribution without changing amount, maturity date, loan instrument or project.
- EIB's 2024 Lending Report separately identifies **Natixis**, not Keliber, for the €17.5 million Keliber project signature of 20 December 2024. The precise instrument, beneficiary chain and overlap are not established by the reviewed sources; **no second financing row is created**.
- Source ledger `docs/research/keliber-eib-borrower-reconciliation-2026-10-07.md` and regressions preserve legal identities and non-duplication. Required pre-merge validation is separate. No merge or deployment authorized.

## 2026-10-07: U.S. Antimony $27M sourced geographic allocation (draft)

**Status:** Isolated draft tranche on `feat/usac-antimony-award-sourced-allocation-20261007`, from main `c29086a`; unmerged, not deployed.

- The company's CEO explicitly allocates the existing February 2026 $27M DoW DPA Title III award as **$20M Thompson Falls / $7M Alaska**, in a May 14 earnings-call transcript furnished as Exhibit 99.1 to a May 15 SEC Form 8-K.
- Adds two separately registered, bounded USAC undertakings and two child capital rows with evidenced `part_of` links. Retains the original $27M parent without modifying its amount, instrument, financial status or obligations; child amounts are not incremental public commitments.
- Thompson Falls child is partially disbursed based on Q2 Form 10-Q evidence for $12.8M received in April; Alaska child remains `decided`, without invented binding or payment. The $16.2M obligated versus $10.8M future-authorization split stays exclusively as the parent's separate obligation dimension.
- Source ledger: `docs/research/usac-antimony-award-allocation-2026-10-07.md`. Regression tests verify parent folding and project-stack attribution. Merge and deployment remain out of scope pending CI and maintainer review.

## 2026-10-07: Shared multi-project financing associations — MP + Lynas (draft)

**Status.** Branch `feat/shared-project-financing-links-20261007`, cut from `main` `fc6671b` after PR #57 merged. Draft review phase; unmerged and not deployed.

- Adds optional `associatedProjectIds` for one unsplit financing amount that explicitly supports two or more identifiable projects. The field is non-allocative: associated rows are visible on each project but never enter that project's capital stack, backers, co-investment or project-level totals. `projectId` remains the one-project allocative link.
- The validator requires at least two unique, resolving associated projects; forbids using `projectId` and `associatedProjectIds` together; requires material coherence; and uses the existing `project` evidence category for provenance.
- MP Materials' up-to-US$600 million recipient-own-funds row is associated with the existing 10X and Samarium projects plus new Independence Facility expansion and Mountain Pass hydrochloric-acid-facilities project records. The source does not allocate the US$600 million among those uses.
- JARE's AUD200 million Lynas equity row is associated with separate light-rare-earth capacity-expansion and heavy-rare-earth-separation projects. The source does not allocate the AUD200 million between them or state project sites.
- Shared associations are exposed separately in the project API/page and append-only CSV columns, and are searchable by linked project name.
- United States Antimony is deliberately out of this tranche: a later primary company disclosure gives a real US$20 million Thompson Falls / US$7 million Alaska allocation, so it should use sourced child rows under the US$27 million package rather than a non-allocative association.
- Merge gate: validate, typecheck, lint, tests, build and Vercel must all be green on the final head.

## 2026-10-07: CMGD geoscience project-registry completion (PR #57, merged)

**Status.** PR #57 merged to `main` as `fc6671b21f0473b2688b6f05294e6f9acba8735c`; reviewed head `69ebb9fc0b4b4c898c3b4dce58baafcb89966e14` cleared validate, typecheck, lint, 438/438 tests, build and Vercel. Post-merge CI #172 and the production Vercel deployment on the merge SHA both succeeded.

- Resolves the open modeling question in favor of registering the three tracked-material Critical Minerals Geoscience and Data (CMGD) studies as projects. NRCan explicitly groups CMGD support as seven projects and gives each item a `Project name`, recipient, location, funding amount and description.
- Adds the New Brunswick Maritimes Basin project, the New Brunswick granitoids/geochronology project and Nova Scotia's graphite battery-value-chain project, then links their already-coded financing rows.
- Preserves the issuer's per-project locations exactly as stated: Grand Lake Region, Fredericton and Halifax. No attempt is made to reinterpret whether each location is a field area, administrative base or both.
- Keeps all three at the existing `exploration` stage. The first two retain tracked lithium plus rare earths/tungsten and untracked copper/zinc; the Nova Scotia project remains graphite-only.
- No financing amount, financial status, event, source, organization, schema or vocabulary changes.
- Remaining projectless financing rows after this tranche are Lynas, MP Materials and United States Antimony; each spans multiple undertakings and requires a separate modeling decision rather than a one-project link.
- Merge gate: validate, typecheck, lint, tests, build and Vercel must all be green on the final head.

## 2026-10-07: Graphite project-registry completion — Focus + Northern/Rain (PR #56, merged)

**Status.** PR #56 merged to `main` as `a4ff8ad777f4af981e8f9657500e0258bc2b4819`; reviewed head `519ab988ad09d19631118055d276de7a59bafbff` cleared validate, typecheck, lint, 435/435 tests, build and Vercel. Post-merge CI #169 and the production Vercel deployment on the merge SHA both succeeded.

- Converts two already-coded G7 CMPA graphite financings from free-text project descriptions into first-class project registry records; no new money, event, source or financial-status change is introduced.
- Adds Focus Graphite's chemical-free electrothermal purification demonstration as a processing-stage graphite project and links the existing up-to-C$14.1 million conditional GPI commitment.
- Adds Northern Graphite and Rain Carbon Canada's upcycled-natural-graphite battery-anode R&D project and links the existing C$860,000 NRC commitment.
- Keeps both project locations empty. Focus's source identifies Lac Knife and Lac Tétépisca as graphite feedstock deposits, not the purification project's site; the Northern/Rain source states no project location.
- MP Materials, United States Antimony, Lynas and the three CMGD study rows remain out of scope because their current free-text project fields either span multiple undertakings or need a separate modeling decision.
- Merge gate: validate, typecheck, lint, tests, build and Vercel must all be green on the final head.

## 2026-10-07: Telescope lithium financing/project backfill — G7 CMPA orphan completion (PR #55, merged)

**Status.** PR #55 merged to `main` as `941c774a40f9810a781fcc59bda890116e8000cf`; reviewed head `ce06c6b6853aa00eadc69c134be4ac3fb6e0f8b3` cleared validate, typecheck, lint, 432/432 tests, build and Vercel. Post-merge CI #167 and the production Vercel deployment on the merge SHA both succeeded.

- Backfills the two Telescope Innovations lithium projects already named in the October 2025 G7 Critical Minerals Production Alliance event; no new policy event is created.
- Li-PICK is recorded at the exact C$319,200 agreement value and `contracted` from 2024-09-01 via federal contribution agreement 1022725. It is a recycling-stage lithium project converting spent lithium-ion batteries into cathode active material and battery-grade lithium carbonate. No project site or payment timing is inferred from the recipient-location disclosure.
- The lithium-sulphide project uses NRCan's formal title, exact C$3,039,344 funded amount and Vancouver project location from the standing CMRDD register. Its financial status stays `decided` from the 2025-10-31 conditional approval because no matching binding agreement date was located; no payment/disbursement is inferred.
- NRCan says the lithium-sulphide project was launched in 2025 and is expected to be completed by 2028. That language is preserved without forcing it into a physical-status category that does not cleanly describe an R&D/pilot project.
- Out of scope: PH7/Excir and the G7 round's remaining items, unrelated project-registry cleanup, PGMs, Indonesian policy, or schema/vocabulary changes.
- Merge gate: validate, typecheck, lint, tests, build and Vercel must all be green on the final head.

## 2026-10-07: Nickel financing/project backfill — NTwist NRC IRAP (PR #54, merged)

**Status.** PR #54 merged to `main` as `d29578911e20ba971b25082ba697997b8dd73d70`; reviewed head `ad426a5157ca78d78e878c1f18e37e0b40a0ca26` cleared validate, typecheck, lint, 427/427 tests, build and Vercel. Post-merge CI #162 and the production Vercel deployment on the merge SHA both succeeded.

- Backfills the C$500,000 NRC IRAP nickel item already named in the October 2025 G7 Critical Minerals Production Alliance event and nickel dossier; it does not create a new policy event.
- Adds one public commitment row to NTwist Inc. and one R&D-stage nickel project naming Vale Europe Ltd. and Tunley Environmental Ltd. as the two official-source project collaborators.
- Keeps financial maturity at `announced` on 2025-10-31. The NRCan backgrounder explicitly states the amount and funding channel, but no matching C$500,000 agreement was located in the reviewed federal grants disclosure, so no contracted, binding, obligation, payment or disbursement state is inferred.
- Keeps location unknown. The official source does not state a project site, so participant addresses and company names are not used to manufacture one.
- Out of scope: the G7 round's remaining scandium/lithium/Excir items, PGMs, Indonesian nickel policy, physical-status promotion, or schema/vocabulary changes.
- Focused regression coverage pins the amount, announced status, R&D stage, project link, nickel scope and explicit absence of a project location. Merge gate: validate, typecheck, lint, tests, build and Vercel must all be green on the final head.

## 2026-10-07: Lithium financing/project backfill — Canada CMRDD + EIB Keliber (PR #53, merged)

**Status.** PR #53 merged to `main` as `dbc058d2b83c938fcc560c61448e00a6c8b230dd`; reviewed head `2b779d73e1fe60941771f85f5a995d046968e3aa` cleared validate, typecheck, lint, 427/427 tests, build and Vercel. Post-merge CI #160 and the production Vercel deployment on the merge SHA both succeeded.

- Backfills three lithium financings already surfaced by SMPT's source base rather than opening a broad new-source sweep: C$4,937,500 to Saltworks Technologies, C$4,500,000 to NORAM Electrolysis Systems, and the EIB's €150 million Keliber loan.
- Adds a 2024 NRCan lithium-processing funding event and two British Columbia process-technology projects. Both remain at the `processing` stage because NRCan explicitly frames the awards as midstream lithium processing.
- Preserves financial maturity: Saltworks stays `announced` because no matching binding CMRDD agreement for the exact C$4,937,500 award was found in the reviewed federal disclosures; NORAM is `contracted` from 2024-07-08 via agreement CMRDD2-021; Keliber is `contracted` from the EIB's 2024-08-20 €150 million signature.
- Adds a dedicated 2024 EIB Keliber financing event, the KELIBER LITHIUM project, and its March 2025 EU CRMA Strategic Project designation. The project uses `mining` + `processing` from the Commission's explicit integrated extraction-and-processing description.
- Keeps Keliber Oy (EIB borrower) and Keliber Technology Oy (CRMA promoter) as separate organization records because the primary sources use different legal names and no identity equivalence is asserted.
- The EIB project page also records a later €17.5 million signature on 2024-12-20. That later transaction is explicitly out of scope and is not rolled into the €150 million row.
- ResourceEU and the existing UpCatalyst row now point to the separately coded Keliber financing instead of describing it as omitted.
- Out of scope: the later €17.5 million Keliber signature, Vulcan/Northvolt/other new-source lithium financings, NTwist nickel backfill, PGMs, physical-status promotion beyond source evidence, or schema/vocabulary changes.
- Focused regressions pin the Canada award maturity split, Keliber amount/date, CRMA designation linkage, dossier provenance and ResourceEU cleanup. Merge gate: validate, typecheck, lint, tests, build and Vercel must all be green on the final head.

## 2026-10-07: Nickel material expansion — promotion-first tranche (PR #52, merged)

**Status.** PR #52 merged to `main` as `cd38940ee183a0723cb7f4057004e68691b1b2ef`; reviewed head `1bd6727d8ac7909a5f126ea0b9f87b7a1bae44da` cleared validate, typecheck, lint, 422/422 tests, build and Vercel. Post-merge CI #154 and the production Vercel deployment on the merge SHA both succeeded.

- Adds nickel as the fourteenth tracked material, with current supply-chain context grounded in IEA 2026 and USGS 2026. The dossier distinguishes Indonesia's mining/refining concentration from China's ownership-linked exposure and does not create a new Indonesian policy event.
- Promotes explicit nickel scope already present in the corpus: 13 events, one control row, three financial rows, five projects and four project designations now carry tracked nickel. No nickel or battery-grade-nickel string remains in the promoted rows' `untrackedMaterialsAsStated` fields.
- Canada's Kingston Cyclic Materials project, its C$4.893M award and the parent Kingston award package now track nickel alongside cobalt; with nickel promoted, those three records have no remaining untracked material scope.
- Four March 2025 EU CRMA Strategic Projects — Fortum Hydromet, GALLICAM, Orano Hydrometallurgy and NorthCYCLE — now promote battery-grade nickel from their already-source-backed designation/project material lists. No new project or financing record is created.
- Australia's CMPTI row promotes nickel from the statute's existing material list.
- The 2025 Canada-led G7 CMPA event now declares nickel because its existing NRCan backgrounder includes C$500,000 through NRC IRAP for NTwist Inc. with Vale Europe Ltd. and Tunley Environmental Ltd. to improve nickel production and efficiency. That project is not separately coded as a financial row in this tranche.
- China Announcement No. 58 now attributes nickel at `component_manufacturing` through explicitly nickel-bearing ternary cathode precursors. This is not a raw-nickel export restriction; the measure remains suspended before implementation through 2026-11-10. (Extended to 2027-01-10 by MOFCOM/GACC Announcement No. 58 of 2026; see the 2026-11-09 entry.)
- Out of scope: coding Indonesian nickel policy as a new event/control, creating the NTwist funding as a new row, new nickel financing/project backfill, promotion of PGMs or other materials, physical-status changes, or schema/vocabulary redesign.
- Focused regression coverage pins dossier provenance, Canada Kingston promotion, the four EU Strategic Projects/designations, CMPTI, G7 event-level scope, No. 58 semantics and the nickel stage-response cell. Merge gate: validate, typecheck, lint, tests, build and Vercel must all be green on the final head.

## 2026-10-07: Cobalt material expansion — promotion-first tranche (PR #51, merged)

**Status.** PR #51 merged to `main` as `63685c0a5c23ff8481747ee889ab5dcfa849371c`; reviewed head `2b9cf9644712f31e4bd975ce5f6d6ef2b4454043` cleared validate, typecheck, lint, 415/415 tests, build and Vercel. Post-merge CI #151 and the production Vercel deployment on the merge SHA both succeeded.

- Adds cobalt as the thirteenth tracked material, with current supply-chain context grounded in IEA 2026 and USGS 2026. The dossier states the DRC's 2025 ban-to-quota shift as current context but does not create a DRC policy event in this tranche.
- Promotes explicit cobalt scope already present in the corpus: 15 events, one control row, three financial rows, five projects and four project designations now carry tracked cobalt. No exact `cobalt` remains in an `untrackedMaterialsAsStated` field.
- Canada's Kingston Cyclic Materials project, its C$4.893M award and the parent Kingston award package now track cobalt while retaining nickel as untracked. The project remains a recycling-stage record and its existing financial/physical lifecycle is unchanged.
- Four existing March 2025 EU CRMA Strategic Projects — Fortum Hydromet, GALLICAM, Orano Hydrometallurgy and NorthCYCLE — now promote cobalt from their already-source-backed designation/project material lists. No new project or financing record is created.
- Australia's CMPTI row promotes cobalt from the statute's existing material list.
- China Announcement No. 58 now attributes cobalt at `component_manufacturing` through explicitly cobalt-bearing ternary cathode precursors. This is not a raw-cobalt export restriction; the measure remains suspended before implementation through 2026-11-10. (Extended to 2027-01-10 by MOFCOM/GACC Announcement No. 58 of 2026; see the 2026-11-09 entry.)
- Out of scope: coding the DRC cobalt ban/quota as a new event/control, nickel promotion, new cobalt financing/project backfill, physical-status changes, or schema/vocabulary redesign.
- Focused regression coverage pins dossier provenance, Canada Kingston promotion, the four EU Strategic Projects/designations, CMPTI, No. 58 semantics and the cobalt stage-response cell. Merge gate: validate, typecheck, lint, tests, build and Vercel must all be green on the final head.

## 2026-10-07: Lithium material expansion — promotion-first tranche (PR #50, merged)

**Status.** PR #50 merged to `main` as `379340b7364da59097ca3b132cc382ce23dcb269`; reviewed head `cfc506276668ec3a951b4844e218c580fe6c7af1` cleared validate, typecheck, lint, 409/409 tests, build and Vercel. Post-merge CI #143 and the production Vercel deployment on the merge SHA both succeeded.

- Adds lithium as the twelfth tracked material, with a current dossier grounded in IEA 2026, USGS 2026, Australia's September 2026 resources outlook, NRCan midstream-processing support, the UK Vision 2035 strategy and China's Announcement No. 58 primary.
- Promotes existing lithium scope rather than creating speculative new records: 18 existing events now declare lithium; four existing control rows and three existing financial rows carry tracked lithium attribution. No exact `lithium` remains in an `untrackedMaterialsAsStated` field.
- Canada's three 2022 ICA divestiture controls are now tracked to lithium. Australia's CMPTI row and two already-coded Canadian geoscience awards promote lithium from their existing untracked lists.
- China No. 58 is attributed to lithium at `component_manufacturing`, with the source's battery/cathode product forms preserved as stated. This is a lithium-supply-chain control, not a claim that China restricted exports of raw lithium; No. 58 remains suspended before implementation through 2026-11-10. (Extended to 2027-01-10 by MOFCOM/GACC Announcement No. 58 of 2026; see the 2026-11-09 entry.)
- The ResourceEU event now declares lithium because its existing Commission source names an EIB loan agreement for Strategic Project Keliber. The Keliber loan remains deliberately unmodeled as a separate financial row in this tranche.
- Out of scope: new lithium financing/project backfill (including Keliber and lithium items in the G7 CMPA rounds), promotion of cobalt/nickel/PGMs, physical-status changes, or any schema/vocabulary redesign.
- Focused regression coverage pins dossier provenance, event reverse links, the three ICA controls, the CMPTI/PDAC promotions, No. 58 stage semantics and the lithium stage-response cell. Merge gate: validate, typecheck, lint, tests, build and Vercel must all be green on the final head.

## 2026-10-07: F4 date-sliced financial status for historical as-of analysis (PR #49, merged)

**Status.** PR #49 merged to `main` as `f7f6c6568125c488336a3a9e9350dc8dab383fa9`; reviewed head `34d200804df1754ad209dcdf053c84f2d6518163` cleared validate, typecheck, lint, 404/404 tests, build and Vercel. Post-merge CI #139 and the production Vercel deployment also succeeded.

- Scope is deliberately narrow: financial-status semantics for code paths that explicitly accept an `asOf` date. Current-site status helpers, current totals, seed data, schema, taxonomy and physical/implementation-status history are unchanged.
- Added `financialStatusOn`, `financialStatusEntryOn`, `legalStandingOn`, `isBindingOn` and `isEndedOn`. A dated history entry applies from its recorded date. An undated entry enters a historical view only from a non-inferred evidence boundary: source publication date; otherwise the explicit financial-status review date; otherwise source access date. The entry's own date remains null, so no effective/payment date is invented.
- The 2024 5N+ germanium row therefore remains `contracted` through 2026-10-03 and becomes `partially_disbursed` only on 2026-10-04, the first dated boundary for that undated evidence. The current status remains `partially_disbursed`.
- Lifecycle financial assessment now reads the status evidenced by `asOf` and ignores a financial review stamp later than `asOf`; this removes future financial-review leakage and negative financial ages. Physical-status history and physical review semantics are not date-sliced by F4.
- `stageResponseMap(asOf)` now decides ended/live financial rows using status on the requested date rather than the row's later current status.
- `scripts/analyze-concern-response.ts --as-of ...` now uses date-sliced financial standing consistently. It still uses the checked-out corpus as its denominator and revision-current physical status, so F4 is not a full historical reconstruction of record ingestion or physical implementation.
- Regression coverage pins 5N+, Lynas cash receipt, an access-only undated status, lifecycle financial clocks, and future-lapse handling in the stage-response map.
- No historical analysis document under `docs/analysis` is rewritten; the 2026-10-03 baseline remains a pinned historical artifact.

## 2026-10-07: Announcement No. 33 antimony source-accuracy consolidation (PR #48, merged)

**Status.** PR #48 merged to `main` as `e6fb6cde6454f3d8e18031ea5d17ae08b9e43035`; reviewed head `e93db9a05ae60fecaada4636ebb94c524c03f92b` cleared validate, typecheck, lint, 398/398 tests, build and Vercel. Stale drafts #11 and #12 were closed as superseded by #48.

- Re-read the complete registered MOFCOM/GACC Announcement No. 33 of 2024 primary on 2026-10-07. The stale draft findings from #11 and #12 remain valid against the primary, but those old branches predate later antimony additions and are not being revived wholesale.
- Corrected the antimony material `statusSummary`: `evt-cn-antimony-2024` already separately codes the September 2024 export-licensing measure, so the prior sentence saying it was not separately coded was false.
- Restored coverage-defining qualifiers in Item 1(1): organic-antimony purity is on an inorganic-element basis; diluted antimony hydrides are included; and indium-antimonide carries the source's single-crystal dislocation-density and polycrystal purity criteria. The source's internally awkward “all characteristics” wording remains documented as ambiguous rather than interpreted.
- Restored Item 1(2)'s technical thresholds for six-sided presses and high-pressure controls, MPCVD power/frequency, and diamond-window coverage. Illustrative physical-form lists that do not restrict coverage remain condensed.
- Added `tests/antimony-announcement-33.test.ts` to pin the restored scope language, separate event coding, source standing and 2024-09-15 implementation date.
- No schema, taxonomy, source URL, product-code, status, legal-basis, event, counting or analytical change. All later antimony event links already present on current `main` are preserved.
- The replacement PR cleared its full merge gate; no later antimony data was lost when the stale September branches were retired.

## 2026-10-07: 5N+ aggregate and Compare amount-basis follow-up (PR #47, merged)

**Status.** PR #47 merged to `main` as `7f1c21073e13b34a5e641362988f94ba59c37711`. The reviewed head `240410cf2bd0336f76a12d07726714540b171d2d` passed validate, typecheck, lint, 394/394 tests, build and Vercel; the merge commit's Vercel production status reported success.

- Review found two presentation gaps with the existing 2024 5N amount-basis metadata. `/capital` counted the $14.4M row in its binding total and provider comparison but omitted the informational amount-basis caveat already rendered by project and organization totals. Both aggregate surfaces now reuse the same `AmountBasisNotes` presentation; sums, classifications and counting logic are unchanged.
- Compare already received `basisLabel: "Announced"` from the lattice model, but the visible commitment detail row rendered only qualifier, currency and value. It now renders the carried basis label beside the amount (for this row: `Announced USD 14.4 million`).
- The nearby `/capital` binding explanation now matches the shared F2 wording: contracted, partially disbursed and disbursed rows are binding because an agreement is executed; payment is tracked separately. A contracted row need not mean funds are obligated or paid, and a partially disbursed row is not fully paid.
- Regression coverage adds one check for both `/capital` aggregate placements/status wording and one rendered Compare-row check. No seed data, amount, status, evidence, source, classification or calculation changed.
- Remaining evidence ambiguity is unchanged: the announced $14.4M is unreconciled with the $12,458,128 federal obligation and $2,505,981 non-federal funding; no amount paid is recorded.

## 2026-10-05: F1-F3 amount and status presentation (draft PR)

**Status.** Branch `feat/f1-f3-amount-status-presentation`, created from `origin/main` `a376dda` (PR #45 squash). The checkout was on the
merged PR #45 head, whose tree equals `a376dda` but is not in main's history, so it was not stacked on. Local `main` is stale at
`0b7f336` (verified; not moved). Opened as a draft PR; not merged or deployed.

- **F1.** Existing amount provenance was inspected first: `amountAsStated` holds only the source's wording, and the `evidence` notes that
  support `amount` also describe other fields (31 of 86 rows carry one), so rendering them under "Amount" would misstate other rows.
  Added two optional free-text fields on `MonetaryAmount`, `basisNote` and a short `basisLabel` (no enum, no new taxonomy), validated in
  `scripts/validate-capital-control.ts`. Set on one record only, `fin-us-dod-5n-germanium-2024` (a test asserts this): "Announced amount
  (DoD release, 16 April 2024)", unreconciled with the $12,458,128 federal obligation reported in the federal award record and the
  $2,505,981 non-federal funding reported there; no amount paid recorded. (An earlier draft said the figure was "not confirmed as
  obligated"; that was wrong, because the federal record does report an obligation.) Shown as "Amount basis" on the record page, as a
  lowercase "announced" tag beside the compact amount (`InlineAmount`: capital list, programme, interplay lists) and as an "Amount basis:
  announced; see the record page" line on the material-page capital row. Amounts, statuses and counting rules are unchanged; exports and the API gain only the additive basis fields listed below.
  **Aggregates and machine-readable outputs.** Totals now carry an optional, informational `amountBasis` list per summed instrument
  (`lib/capital-control.ts`, present only when a counted row has a basis; sums and counting are unchanged). `CurrencyTotals` renders it as
  "Includes an announced amount (<row id>): <basisNote>" (5N+ project, 5N+ and DoD organization pages). Probed by calling every route
  handler and the lattice builder directly; outputs that expose the 14,400,000 figure and now carry the basis: `/api/v1/financial-commitments`
  and `/[id]`, `/api/export/dataset.json` (the amount object, `basisLabel` and `basisNote`), `/api/export/financial-commitments.csv`
  (two columns appended at the end, `amountBasisLabel` and `amountBasisNote`, blank for every other row; no column moved),
  `/api/v1/capital-intelligence/summary` and `/api/v1/projects/[id]` (instrument `amountBasis`), and the lattice model (`amount.basisLabel`).
  **Outputs that mention $14.4M without a basis, left as they are:** event and source text (event summary and title, source titles and
  notes: the DoD and 5N+ wording, which says "awarded"; the event records were not edited), the events/sources CSVs, citation exports
  (RIS/CSL titles; the BibTeX export, probed directly for the collection and the 2024 event entry, contains no $14.4M, no amount, value or total field, so no change) and `/api/v1/events`, `/api/v1/sources`, `/api/v1/organizations/[id]`; the financial-status-history CSV
  repeats the figure only inside a status note that already says "announced". None of these presents an amount field.
- **F2.** The public-commitment caption (`layerGlosses` in `lib/labels.ts`, `LAYER_GLOSSES` in `lib/material-dossier.ts`) now reads: "A
  contracted, partially disbursed or disbursed row is binding because an agreement is executed; payment is tracked separately. A
  contracted row need not mean funds are obligated or paid, and a partially disbursed row is not fully paid." It does not say payment
  alone makes a row binding. Rendered check on the built material pages: contracted (`fin-au-arafura-nolans-2025-equity`),
  partially disbursed (the 2024 5N row) and disbursed (`fin-jp-jare-lynas-2023-equity`) all show the new caption and label. The two API counting-rule strings were left as
  they are (one already names all three statuses; the other is true for contracted rows). The /capital and overview definitions
  ("a contract has been executed or money paid") were not edited.
- **F3.** Material-page standing label: "Binding: an agreement is executed; payment is tracked separately".
- Tests: new `tests/amount-status-presentation.test.ts` (written first and failing); one assertion in
  `tests/capital-control-analytics.test.ts` updated to the new caption. Checks on the final feature commit `edd8e21` (local): `npm test` 392/392, `npm run validate`, `npm run typecheck`
  and `npm run build` pass; scoped ESLint on the changed files is clean. Repo-wide `npm run lint` was not re-run on that commit; in earlier
  local runs it reported thousands of problems, all from other worktrees' `.next` output under `.claude/worktrees/`. CI results are
  recorded with the PR, not here.
- Unchanged: `docs/analysis/*`, date-slicing, `site.lastUpdated` (2026-10-02), PR #44/#45 sections below.
- **Remaining ambiguity.** The announced $14.4M is still unreconciled with the federal figures. The basis is prose plus a short tag, not a
  structured field, so other rows with a non-executed figure stay unlabelled until each is source-reviewed. Aggregate totals carry the basis through
  the `amountBasis` annotation (rendered as "Includes an announced amount (<row id>): <note>" and exported on summed instruments in the
  summary and project APIs); only the 2024 5N row has one, and the totals themselves are unchanged. F4 (date-sliced status) and F5 (FY2026 year-end re-read) remain open.

## 2026-10-04: 5N Plus St. George germanium award review and accounting review (PR #45, merged after PR #44)

**Status.** Branch `research/5n-germanium-award-review-2026-10-04`, at `origin/main` `b4183f8` (local `main` is stale at `0b7f336`).
The branch already held this task's uncommitted draft; it was reviewed, corrected and kept, not recreated. The maintainer approved the
2024 classification (`partially_disbursed` on federal-reporting attribution, null date, no amount paid) on 2026-10-04 and authorised a commit to this branch, a push and a draft PR. The maintainer then approved PR #44's analytical baseline and this PR's source-reviewed classification and asked for #44 to merge first, then #45. PR #44 (`analysis/concern-response-baseline-2026-10-03`) was squash-merged as `f190651`
after a documentation-only correction (head `1e4b1bc`; see below); its dated tables stay as the 2026-10-03 baseline and this entry does not supersede them. A second, narrower accounting review the same
day resolved the 2024 outlay evidence. Full ledger: `docs/research/5n-germanium-award-review-2026-10-04.md`.

- Scope: `fin-us-dod-5n-germanium-2024` and `fin-us-dow-5n-germanium-2025`, their two projects, and sources. Every source in
  ledger rows 1-12 was read twice on 2026-10-04 (second pass independent of the first); row 13, the web search, ran once; rows
  14-18 (USAspending File C downloads, data dictionary, published source code, award-summary controls, year-end availability) belong to the accounting review.
- **2024 award, accounting conclusion.** Execution is established by the federal award record (USAspending: cooperative agreement
  FA86502425501, signed 2024-04-11, definitized 2025-05-20); the agreement text was not inspected. The row is `partially_disbursed`
  on **federal-reporting attribution only**: File C carries three gross-outlay lines on account 097-0360 (FY2024 P9 $998,701.28,
  FY2025 P9 $1,032,342.24, FY2026 P6 $399,308.73), each a fiscal-year-beginning-to-period-end figure from a different fiscal year,
  defined (OMB A-11) as payments made to liquidate an obligation. The status date is **null** (a reporting period is not a payment
  date), **no amount paid is recorded** and the lines are not totalled. Neither DoD nor 5N+ states a payment, receivable or payment
  date. The award summary's $0 account outlay is USAspending counting only each fiscal year's latest closed DoD submission; the
  FY2024 and FY2025 year-end submissions are available and carry no line for the award, and FY2026's year-end submission did not yet exist
  at retrieval (the latest was period 11). The USAspending code was read at commit `7c86854` and is consistent with the observed API behavior; it is not proof of the deployed implementation (tested against 49 awards on the account; all 14 comparable awards, this one included, show $0). The public data cannot
  show whether the year-end submissions omitted the award or reported zero.
- **Amounts, kept distinct and unreconciled.** Announced $14.4M (the row's one amount, as stated); reported federal obligation $12,458,128;
  non-federal funding $2,505,981 (USAspending `total_funding` $14,964,109 is their sum). None is confirmed as the amount executed
  or paid. The federal dataset does report an obligation; the unresolved question is how the announced figure relates to it. The row's `contracted` and `partially_disbursed` entries describe the agreement and the federal-reporting lines; neither says $14.4M was paid.
- **2025 award.** Stays `decided` (15 December 2025). No execution or payment evidence established in the reviewed sources (no
  agreement, federal award record, payment or payment date found; USAspending can lag). Recipient filings and releases say "awarded" only.
- **Physical clock.** Both rows carry an `announced` entry (2024-04-16 DoD release; 2026-01-29 DoW release), described as the stated
  plan, not construction. No later stage is evidenced. 5N+'s 22 September 2026 facility-expansion release is funded from capex and
  customers per the company and is not attributed to either award. 5N+'s 2025 Sustainability Report (undated; file metadata April
  2026) still calls the recovery expansion "planned".
- Financial and implementation review dates are separate fields, both 2026-10-04. The queue treats a review as resetting a row's
  clock, so both rows read P3 from review, not from new status evidence.
- "pre-set milestones" cites 5N+'s Q1/Q2 2024 MD&As; the April 2024 release only says "certain conditions".
- **Retrospective sensitivity comparison with PR #44, not the original historical baseline** (PR #44's script at `b2cbd41`, run with
  `--as-of 2026-10-03` over records that include evidence reviewed on 2026-10-04, so the 2026-10-04 review stamps postdate the as-of
  date; PR #44's tables are unedited). Binding corpus rows 34 to 35, not-yet-binding 49 to 48, projects with a recorded physical
  status 13 to 15, germanium binding 0 to 1. Review stamps alone move the queue (P1 bundles 18 to 16) and germanium P1-exposed 3 to
  1. The partial-disbursement reading alone moves germanium funded rows 0 to 1 and projects with a funded row 6 to 7 of 29; holding
  the 2024 row at `contracted` leaves funded at 0. Full table in the ledger.
- **Historical as-of limitation.** The `partially_disbursed` entry is undated and reflects evidence reviewed on 2026-10-04; it does not
  establish disbursement at any earlier date. Financial status is not date-sliced in the shared code (`currentFinancialStatus` returns the
  last entry), so every as-of derivation, including PR #44's (whose analysis document now states the same limitation), shows the row as `partially_disbursed` at every as-of date (probed from
  2024-03-01 to 2026-10-03), and queue ages go negative before 2026-10-04. No date of payment is invented and no shared derivation code is changed.
- **`site.lastUpdated`** is the dataset's record-as-of date (it dates derived statuses, exports, structured data and the banner),
  not a page-edit timestamp. No status entry written here postdates its current value, 2026-10-02, so it is left unchanged, as in
  the #43 precedent below. Changing it is a site-wide as-of decision for the maintainer.
- **Rendered output** (both awards and the project, organization, material and API views checked on a restarted dev server):
  statuses, citations and caveats render as recorded. Amount-presentation gaps in shared code, not changed: the amount block has no
  "announced" qualifier (the schema has no amount-basis field); the project, organization and material totals caption says "A
  contracted row ...", which does not literally cover a `partially_disbursed` row; the material page shows the generic "Binding: an
  agreement is executed, which is not a payment" label beside "Partially disbursed". No page or derived total presents $14.4M as paid.
- Files: `data/seed/{financial-commitments,projects,sources}.json`, `tests/germanium-5n-award-review.test.ts`, the ledger, this file.
- **Merge with PR #44.** PR #44 merged first (`f190651`). Both PRs add a top section to this file (both headings are dated 2026-10-04), so merging `origin/main`
  into this branch conflicted at that insertion point and nowhere else. The one conflict hunk was resolved by keeping both complete
  sections, this one first, then PR #44's, each byte-identical to its original (apart from the status wording in this section) and
  everything below unchanged. PR #44's historical tables and findings were not edited. Before merging, #44 received a documentation-only
  correction (`1e4b1bc`): `--as-of` controls dated calculations but does not date-slice current financial or physical status, and
  reproduction requires the pinned `b4183f8` data and `lib` (later data is a new comparison). The script change is comment-only and the
  tables regenerate byte-identically. PR #44's section keeps its as-written status wording ("draft PR, unmerged"), which describes its state when it was
  written; it merged as `f190651`.
- **Follow-up work, not in this PR** (shared code or schema; details in the ledger): F1 amount-basis qualifier for the amount block (schema); F2 binding-total
  caption that covers `partially_disbursed`; F3 generic "Binding" label beside "Partially disbursed" on the material page; F4 date-sliced financial status
  for as-of derivations; F5 re-read the award once DoD's FY2026 year-end submission exists.
- Open for the maintainer: the follow-ups above; `site.lastUpdated`; reconciling the announced $14.4M with the reported federal obligation ($12,458,128) and
  non-federal funding ($2,505,981); the events `evt-us-dod-5n-germanium-2024` and `evt-us-dow-5n-germanium-2025` were not edited.
  The 2024 classification is approved; the revert path remains in the ledger if later evidence contradicts it.

## 2026-10-04: merged-release checkpoint and Strategic Concern → Industrial Response first baseline (draft PR, unmerged)

**Supersedes** the "draft PR #43 open, unmerged" section below, which is kept as the record of how #43 was assembled.
This is the **first baseline** of the analysis, not a rerun of an earlier published one (none exists in the repo or its history).

**Observed in this session (2026-10-04).** `origin/main` is `b4183f8fc68beea7a53496d73d9e04c93d553a69` (#43, "Consolidate
lifecycle refreshes #36-#42 and restore nested dossier citations"). The analysis branch is `analysis/concern-response-baseline-2026-10-03`,
cut from that commit in the existing checkout (the checkout had been on `codex/animated-title` at `716953f`, untouched). The queue
regenerated at `--as-of 2026-10-03` is P0 0 / P1 18 / P2 16 / P3 19 over 53 bundles and 85 rows (25 rows individually P1; 29 rows in
P1 bundles). `npm run validate`, `typecheck` and `test` pass; the new script is clean under `eslint`; scoped lint
(`npx eslint . --ignore-pattern '.claude/**'`) exits 0. Plain `npm run lint` also scans `.claude/worktrees/*` and fails there with
538 errors / 5,552 warnings, all inside nested worktrees (538 errors in `smpt-antimony-productscope`), none in the main tree; lint
configuration and those worktrees were not changed. `npm run build` was not run (no app code changed). `data/seed` and `lib` are
identical to `b4183f8`.
**Reported by Ben, not re-verified here:** post-merge CI and the production deploy passed, public citations and the title
behaviour were checked, and #36–#42, #28 and #32 are closed.

**Analysis outcome (draft, not human-approved).**
`docs/analysis/strategic-concern-industrial-response-2026-10-03.md` (definitions, findings, limitations),
`docs/analysis/concern-response-tables-2026-10-03.md` (generated; unedited script output, byte-identical on rerun at the pinned
`b4183f8` data and `lib`; a run on later seed data is a new comparison, not a reproduction) and
`scripts/analyze-concern-response.ts` (read-only; explicit `--as-of`; stdout only). `--as-of` controls the dated calculations (queue
ages, control status, stated-end day counts) but does not date-slice current financial or physical status, which are read as the last
history entry. No data record was edited. Findings:
(1) binding instruments and recorded physical status overlap only partly: of 29 projects with a government commitment, 18 are
binding and 9 record construction-or-later (strict 8, excluding the Cyclic demonstration plant's funded-activity completion); **7 are
in both (strict 6)**, 11 are binding without construction recorded, 10 of them with no physical status at all, 2 record construction
without a binding row; (2) financial and physical status are independent in both directions, and no maturity order between them is
claimed (Ucore's conditional decision and announced facility are separate dimensions); (3) the US rare-earth/magnet response is
instrument-dense and physically thin, and NdPr rests on one binding instrument, `fin-us-dod-mp-2025-price-floor`, a P1 row;
(4) all 6 antimony and all 3 germanium government-commitment rows are P1-exposed, and germanium records no binding public
commitment; (5) controls share material × stage cells with responses but no record links them, and 21 of 45 clauses carry a stated
end after the as-of date (China, 2026-11-10 and 2026-11-27). The ladder, the government-commitment definition and the strict reading
are the analysis's own presentation framing, not corpus fields. No money was totalled. P1 rows stay in the baseline; removing them is
a labelled diagnostic sensitivity scenario. Freshness is described with the queue's categorical priorities on separate financial and
physical clocks; "no lifecycle review date recorded" is used, not "never reviewed".

**Framing-provenance finding.** `fc-us-dod-mp-natsec` is an unnamed Defense Department spokesperson quoted by Fortune (secondary
reporting, `src-fortune-dod-mp`, 2025-08-12); the stored quote is cut mid-sentence. It is excluded from counts requiring official
government framing (23 of 31 commitment-bearing events carry official framing, not 24). The seed record is **not edited**; the fix
(re-source to a DoD release or recode as secondary, and quote the full sentence) needs a maintainer decision.

**Unresolved.** Eleven rows in eight P1 bundles decide the movable conclusions; ten need verification and
`fin-us-dod-mp-2025-preferred-equity` is a confirm-only bundle-mate: `fin-us-dod-mp-2025-price-floor`, `-additional-preferred-option`
(and `-preferred-equity`); `fin-us-dod-mp-2025-samarium-loan`; `fin-us-army-perpetua-antimony-otia`; `fin-us-dow-arr-antimony-2025`;
`fin-us-dod-perpetua-stibnite-dpa` and `fin-us-exim-perpetua-stibnite-2026`; `fin-us-dow-usac-antimony-2026`;
`fin-us-dow-5n-germanium-2025`; `fin-us-dod-5n-germanium-2024`. (An earlier brief counted 12 rows in 8 bundles; the twelfth,
`fin-us-dod-mp-2025-company-cash`, is a recipient cash balance in its own ninth bundle and is excluded.) Evidence needed per row is in
section 7–8 of the narrative. The corpus holds UK and India events beyond the six actors named in the scope rule; unchanged here.

**Environment.** The disk filled during the session (ENOSPC). With Ben's authorization, four inactive git-ignored generated
`.next` directories were removed after confirming no Next process or listener used them; free space went from about 233 MiB to
4.1 GiB. Source, `node_modules`, Git metadata, branches, worktrees, transcripts and other sessions' temp files were not touched.

**Exact next action.** Ben reviews the draft PR. If approved, authorize merging it and, separately, the bounded source-verification
tranche above (use `source-verifier`; do not run another broad sweep). Nothing was merged or deployed.

## 2026-10-03: lifecycle-refresh consolidation checkpoint (draft PR #43 open, unmerged)

**Status.** Draft PRs #36–#42 are integrated on branch `claude/smpt-lifecycle-consolidate-0b56b0` and published as draft
PR #43 (<https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/pull/43>). The integration commit is
`8f590fd`; a later docs-only commit updates this section, so use the PR's head for the exact SHA. Nothing is merged or
deployed. #36–#42, #28 and #32 all remain open and unmerged; no branch was deleted. GitHub CI and Vercel results for the
PR head are recorded in a comment on #43, not here, so this file does not change the revision they ran against.
Remaining before merge: source approval of the facts each draft established (they were inherited, not re-verified, here),
review of the integration notes below, and those check results.

- Branch `claude/smpt-lifecycle-consolidate-0b56b0`, worktree
  `.claude/worktrees/smpt-lifecycle-consolidate-0b56b0`, baseline `main` at
  `0b7f336d9e592bdb9e4d002e405beb6629481042` (the animated title is already in the baseline). The branch changes nine
  files on top of it: `data/seed/{financial-commitments,projects,sources}.json`, `lib/material-dossier.ts`, four test
  files and this file.
- Integrated heads: #36 Lynas JARE `a46105a`, #37 Matawinie `b8702f8`, #38 Wicheeda and Ucore `ebcb747`, #39 MP 10X
  `f1a1b8f`, #40 Allied tungsten `22c8a49`, #41 Lofdal `727bd5b`, #42 Regolith `52fe9b9` (full SHAs are in the PR list).
- How it was merged: shared JSON by record id, never by replacing a seed file with a branch copy. No record id is touched
  by more than one PR. The 13 commitments, 3 projects and 18 new sources were each checked against their PR head, and
  every untouched record against `main`. Files stay id-sorted in canonical `JSON.stringify(x, null, 2)` form.
  Sources are appended in PR order, so #40's and #41's new sources sit at the end rather than where their PRs put them.
- The nested-citation fix in `lib/material-dossier.ts` (a dangling `else` in `collectSourceIds`; see #40 below) is applied
  once. #37, #40, #41 and #42 each keep their own citation regression.
- Tests were assembled by whole block, not by textual merge (`git merge-file --union` interleaved assertions and broke
  loading). Checked afterwards by line: every line each PR added to the five test and code files is in the combined tree,
  and every line a PR removed or rewrote is gone, with one exception (the import, below).

**Where the combined tree differs from a plain union of the seven heads** (everything else equals a PR head or `main`):

1. `tests/lifecycle-refresh.test.ts`: #37 and #39 each edited the `@/lib/capital-control` import. They are one line,
   `import { publicCommitmentRows, totalCommitments } from "@/lib/capital-control";`. That is the only PR line not
   present verbatim, and it removes no assertion.
2. `tests/capital-control-analytics.test.ts` gains 11 lines that no PR has, in the "status the source does not give"
   test. #37 states CGF's status, so the live corpus no longer holds an unknown-status public row and that test's
   corpus-only assertions had become vacuous. The addition first asserts the row is counted once its status is stated
   (a control), then re-runs `totalCommitments` on a fixture where that row's financial status is `not_stated` and asserts
   it lands in `statusNotStatedIds` and in no sum. This adds coverage; no existing assertion was changed.
3. `data/seed/sources.json`: the 18 new sources are appended in PR order. #40's source was first in its PR and #41's
   were mid-file, so both moved to the end. Registry order carries no meaning; ids and contents equal the PR heads.
4. #38's `wicheeda()` test helper (strips the live review stamp so synthetic freshness cases stay independent of it) is
   byte-identical to #38's own; it is not a local change.

**Validation on the combined tree** (`node --import tsx` for scripts; the `tsx` CLI cannot open its IPC socket here):

- Data validation passes: 61 events, 139 sources, 85 commitments, 57 projects; the same 13 warnings as the baseline.
- Final gate on this exact tree, run after the last edit to data and tests: `validate`, `typecheck`, `lint`, `test` (375 of
  375), `next build` (980 static pages) and `git diff --check` all exit 0.
- Five new tests fail when the old `collectSourceIds` line is restored.
- Lifecycle queue, recomputed at an explicit as-of of 2026-10-03 (85 rows, 53 bundles in both trees):

  | | P0 | P1 | P2 | P3 |
  | --- | --- | --- | --- | --- |
  | `main` baseline | 0 | 26 | 16 | 11 |
  | combined tree | 0 | 18 | 16 | 19 |

  Exactly eight bundles move P1 to P3 (Lynas JARE, Matawinie, Wicheeda, Ucore Kingston, MP 10X, Allied, Lofdal,
  Regolith); the other 45 are unchanged. This is review freshness, not project advancement.
- Dossier source counts (traversal before the fix, fix on baseline data, fix on the combined tree):

  | Material | Before fix | Fix only | Combined |
  | --- | --- | --- | --- |
  | dysprosium | 20 | 20 | 24 |
  | gallium | 34 | 35 | 35 |
  | graphite | 38 | 40 | 46 |
  | rare-earth-elements | 63 | 68 | 78 |
  | ndfeb-magnets | 30 | 33 | 34 |
  | terbium | 21 | 21 | 25 |
  | tungsten | 28 | 28 | 29 |

  Antimony, germanium, neodymium and praseodymium are unchanged (39, 31, 18, 19). The fix alone moves gallium, graphite,
  rare-earth-elements and ndfeb-magnets on baseline data, which is wider than any one PR's scope. Every source gained on
  top of that is one of the 18 new sources, and none is cited twice for the same record.
- Browser (dev server, not a production server): the six affected dossiers list exactly the expected sources, each new
  source once, with no horizontal scroll at 375 px (mobile emulation) or 1024 px (the pane's own width; 1280 px was not
  checked). Capital detail pages for the Lynas, Ucore,
  MP, Allied, Lofdal and Regolith rows show the statuses and caveats recorded below. The title plays on a first
  plain-homepage entry, sets `smpt:title-seen`, and closes on its own, on Escape or on Enter (all three checked). Repeat visits, a deep link and
  reduced motion skip it, and a control run without reduced motion plays it. No console or server errors.
- #36's Vercel check failed with "Deployment rate limited — retry in 24 hours" while its CI `validate` job passed. That
  is a platform rate limit, not a code failure; it was not retriggered.

**Not verified or still open.**

- No domain fact was re-adjudicated against its primary source here; this is an integration of reviewed drafts.
- `site.lastUpdated` is still 2026-10-02, earlier than the 2026-10-03 review stamps from #39–#42. Nothing validates that
  ordering. Ben decided to leave it unchanged for this draft: `site.lastUpdated` is the dataset's record-as-of date,
  while the 2026-10-03 stamps are maintenance-review dates and keep their original values. No status-history entry in the 13 touched commitments is dated after
  2026-10-02, so no status silently stops being current as of `lastUpdated`; only the review stamps postdate it.
- Live GitHub state was re-read read-only at this checkpoint: `origin/main` is still `0b7f336`, and #36–#42 are open
  drafts whose heads equal the SHAs integrated here. #28 (`486ee36`, the stale Lynas draft) and #32 (`b1e6b4f`, the
  older maintenance-queue draft) are also still open.
- The Graphify report is stale and was not regenerated.
- The seven drafts' own CI and Vercel results belong to those PRs; the combined tree has not been through GitHub CI.

**Exact next action.** Ben reviews the working-tree diff. If approved, authorize a commit on this branch, a push, and one
consolidated draft PR. Keep #36–#42 open until that PR is accepted, then close each with a link to it. Retire #28 with
#36 (its replacement), and #32, which #36's notes call superseded by the merged #33. The combined queue's remaining 18 P1 bundles are
the next lifecycle work, along with these leads from the drafts: USA Rare Earth, and separating new Neo EDC and Arafura
NRFC instruments from updates to existing rows. The broader Strategic Concern → Industrial Response analysis stays
deferred until the lifecycle sweep is complete.

### Record notes carried in from the seven drafts

Each subsection keeps the caveats the drafts established. Financial status and physical implementation are independent
throughout. Their standalone queue counts and "next target" lines are superseded by the combined queue above.

#### 2026-10-03: pre-merge review corrections (PR #43)

- **Lynas signing date.** The quarterly report does not itself date the signing; it says "As announced on 7 March 2023".
  Lynas' 7 March 2023 announcement was read in full and expressly states "The agreements were signed today at a signing
  ceremony in Tokyo, Japan", so `contracted` stays 2023-03-07 and now cites that announcement (new source
  `src-lynas-asx-20230307-jare-agreements`; the copy read is the weblink.com.au mirror of the ASX filing). The `decided`
  date, `disbursed` status with a null receipt day, amount and `evidence` supports are unchanged. The Lynas regression
  asserts the contracted entry's source and quoted passage.
- **Review provenance.** The earlier source review mixed full-document reads with summarised web output. Every changed
  claim was re-read from the retrieved original (pypdf for PDFs; tag-stripped text for SEC, NRCan, JOGMEC, company and PM
  pages) at the cited passage with surrounding text; the 10-Qs and MD&As were read at the cited notes and sections, not
  end to end. One source was not retrievable: the MP second-quarter 2026 results page (HTTP 403); the MP rows are
  supported by the 10-Q and 8-K without it. No other claim changed.
- **Regolith post date.** The visible post shows only "1mo". The 11 August 2026 date is LinkedIn's own page metadata
  (`datePublished` 2026-08-11T14:44:18Z) and agrees with the timestamp encoded in the activity ID; it is platform-stated,
  not independently corroborated by a GGT release or other outlet. The caveated linkage and Toyama wording are unchanged.

#### 2026-10-02: Lynas JARE equity cash receipt (#36)

Rebuilt on current `main` instead of merging stale draft #28. Lynas' ASX March-quarter 2023 report was read in full.
`contracted` on 7 March 2023 rests on Lynas' own 7 March 2023 ASX announcement ("JARE EXTENDS SUPPORT FOR LYNAS GROWTH
PLAN"), which states "The agreements were signed today at a signing ceremony in Tokyo, Japan" (new source
`src-lynas-asx-20230307-jare-agreements`). The quarterly report only repeats the signing "As announced on 7 March 2023",
so it corroborates but is not the dating source. The reported AUD 200 million cash receipt through an ordinary-share
subscription supports `disbursed` with a null transfer date (the subscription follows signing). Amount, instrument, material and stage are
unchanged. The later Malaysia heavy-rare-earth production milestone does not establish completion of the full
unallocated growth plan, so no implementation status is added to this row.

#### 2026-10-02: Matawinie (#37)

- The earlier CGF investment is equity, contracted 2024-12-16 and disbursed 2024-12-20, per CGF's own Schedule 13D. The
  Prime Minister's May 2026 quick facts separate it from new 2026 capital. NRCan's more-than-C$35-million lower bound is
  retained; the additional US$82 million 2026 round is neither converted nor substituted. The project link does not claim
  all corporate proceeds went to the mine.
- Canada's offtake is contracted 2026-05-13: 30,000 tonnes per annum for seven years from commercial production, with no
  inferred payment, shipment, numeric price or calendar end date.
- The Phase 2 mine began construction 2026-04-13 (NMG Q2 MD&A), applied to all three linked rows and kept apart from
  FID on 15 May and the 19 May ceremony. Demonstration-plant output is not Phase 2 mine operation; Bécancour is separate.
- The historical up-to-US$430 million EDC letter stays a non-binding indication with its announced, undated history. The
  later US$335 million EDC/CIB debt commitment has different providers and facilities and does not show the earlier
  indication was contracted, paid or lapsed.
- Dedicated fixtures keep unknown-status accounting and the dossier sub-list covered independently of the live corpus.
- Follow-up leads, not coded here: new 2026 CGF and IQ equity, the EDC/CIB debt package, and the EIP electric-loader grant.
- NMG's news index was also screened through its 1 October 2026 release (interest on a 2022 convertible note); it supplies
  no later mine operating milestone. Primary documents read in full, and what each supports:

  | Source id | Claim locator |
  | --- | --- |
  | `src-cgf-nmg-schedule13d-2024` | Schedule 13D Items 3–4: subscription date and completed cash purchase; signed 23 December 2024 |
  | `src-pm-matawinie-groundbreaking-2026` | Quick facts: the earlier December 2024 CGF investment, distinct from the new 2026 investment |
  | `src-nmg-canada-offtake-definitive-2026` | Government of Canada Offtake Agreement: definitive signing and terms |
  | `src-nmg-q2-mda-2026` | Phase 2 mine section, pp. 9–10: actual construction start; financing and liquidity sections: the later conditional EDC/CIB facilities |

#### 2026-10-02: Wicheeda and Ucore (#38)

- Wicheeda keeps the original CAD 1,878,250 infrastructure amount and its conditional decision of 3 March 2026. Feasibility
  of the linked mine (13 July 2026) is neither a stated start date nor evidence that the funded transmission-line and
  road deliverables began or finished; the July release still calls the funding conditional. The August proposal
  invitation concerns a separate processing-feasibility application and is not a funding commitment.
- Ucore keeps the up-to CAD 36.3 million package, its NRCan and FedDev parts, their relationships and the 31 October 2025
  conditional decision dates. The 26 August 2026 MD&A says no definitive agreement existed for either component as of its
  date. NRCan's expressly non-repayable contribution is coded as a grant; FedDev and the package stay instrument
  unspecified. The proposed Canadian commercial samarium/gadolinium facility is `announced` (31 October 2025). Kingston
  demonstration operations, the earlier CMRDD award, US award modifications and Louisiana development do not establish
  construction or operation of it.
- Six sources added: Defense Metals 4 March, 13 July and 12 August 2026; Ucore 31 October 2025 and 14 September 2026; the
  Ucore Q2 MD&A of 26 August 2026 (34 pages, read in full). Later Wicheeda releases (31 August drilling, 23 September
  proposed placement) do not establish mine construction or award execution. #38 also lists two further original PDFs it
  read that are not registered as sources:
  <https://www.defensemetals.com/_files/ugd/433b25_ae24a5b5fd384c3f8a8fcbaf09858981.pdf> and
  <https://www.defensemetals.com/_files/ugd/433b25_de8d16ad7d814c3d8d4b029529eda1de.pdf>.

#### 2026-10-03: MP Materials 10X (#39)

- `fin-us-dod-mp-2025-bank-financing` keeps its private-financing classification, the historical USD 1 billion minimum
  commitment, and the undrawn lapse on 26 August 2025. The linked project's construction history is added with a null
  start date. The offering and revolver are separate financing, not a draw or repayment under the expired letter.
- `fin-us-dod-mp-2025-magnet-offtake` stays contracted (9 July 2025) with a null total amount and construction with an
  unknown start. The 2028 commissioning date is a target; Independence production is a separate facility's progress.
- Filings show deferred reimbursable-cost balances and receivables, not a quantified cumulative cash disbursement under
  the offtake; payment status is not inferred from them or from price-protection receipts.
- One results source added (6 August 2026) and three filing access dates refreshed.

#### 2026-10-03: Allied Material tungsten (#40)

- `fin-jp-jogmec-almt-tungsten-grant` keeps about JPY 7.5 billion and `decided` with the decision date unknown. JOGMEC's
  programme page lists the FY2025 decision and does not establish payment. The 50% term is corrected from `exact` to
  `up_to` because it is the programme ceiling (half the applicant's cost), not a project-specific share.
- The recipient's 9 April 2026 release announces a new plant and equipment, a site about 1 km from Toyama Works, roughly
  1.5 times current capacity, and operation targeted for the first half of FY2028. Planned construction is not construction
  begun, so physical history is `announced`. The about JPY 15.9 billion company plan stays distinct from the grant.
- Toyama is added to `prj-jp-almt-tungsten`, which moves Japan's domestic designated-project count from three to four and
  unknown locations from one to zero. Direct METI access returned 403 and cached content was older, so its access date
  and data are retained.
- The citation bug: `collectSourceIds` bound its `else` to the inner `if (typeof s === "string")`, so nested evidence,
  lifecycle histories, terms and outcomes were never traversed. Braces on the `sourceIds` loop restore the documented
  traversal. The tungsten dossier shows 29 default sources, 33 with the wider registry.

#### 2026-10-03: Lofdal (#41)

- `fin-jp-jogmec-lofdal-2026-equity` keeps its up-to-CAD-47.668-million public SPC equity commitment and both history
  entries: `decided` (decision date unknown) and `partially_disbursed` on 23 July 2026. The initial investment amount is
  not disclosed.
- The recipient's completed C$23 million earn-in and about C$11 million expanded DFS budget are distinct from the SPC
  commitment and are not coded as cash paid against it. The 31 August update says the project-interest transaction still
  needs shareholder consent and regulatory approvals, including final TSX Venture Exchange approval. That is context, not
  a term of the SPC row, and it neither undoes the initial investment nor shows a completed interest transfer.
- Physical history stays `feasibility` with the start unknown. Nothing reviewed shows construction, operation or an
  achieved FID; the FY2026 commercialization decision is a target. The reviewing date uses Ben's local 3 October.
- Two company PDFs added and two JOGMEC access dates refreshed. Dossier citations are checked in the rare-earth-elements,
  dysprosium and terbium dossiers.

#### 2026-10-03: Green Graphite Technologies, Regolith (#42)

- `fin-ca-pdac-2026-ggt-eip` keeps `announced` (3 March 2026). NRCan's current EIP profile lists the project as Active with
  a C$4,750,000 agreement value and a C$12,262,850 project total, but discloses no execution date or payment. The project
  total is not coded as a commitment or public share.
- The company's 11 August 2026 post says the Mississauga graphite-purification demonstration facility is entering final
  commissioning, so physical history is `commissioning`. The post does not name the NRCan EIP award; the linkage rests on
  location and process matching the Regolith project record, and the row and project notes say so. No grant payment,
  commercial operation or completion is inferred.
- Two primary sources added; both review clocks set to 3 October 2026.
- Date provenance: the post's visible text shows only "1mo". The 11 August 2026 date is LinkedIn's own page metadata
  (`datePublished` 2026-08-11T14:44:18Z), matching the timestamp encoded in the activity ID. It is platform-stated, not
  printed in the post and not independently corroborated outside LinkedIn.

## 2026-10-03: animated title integration (PR #22)

The title screen was previously deployed from `codex/animated-title` at `716953f`
while PR #22 remained a draft. It was absent from `main`, leaving subsequent main
deployments without the opening sequence. Ben authorized integration, merge and
deployment on 2026-10-03.

Reintegrated the unchanged five-file title implementation with `main` at
`7baf10d2a316256e22bd9b0487c5f28a18eb63b5`. All current policy records and lifecycle
changes are preserved. The native dialog opens only on a first plain-homepage
visit in a tab session; repeat visits, deep links and reduced-motion preferences
skip it. Enter and Escape dismiss it; it also closes automatically after 4.2s.

Local verification: data validation passed with the 13 existing warnings, lint
and typecheck passed, all 363 tests passed, and the production build passed.
The `tsx` CLI cannot open its IPC socket in this environment, so validation used
`node --import tsx scripts/validate-data.ts` with the unchanged validator. Local
browser startup/download was unavailable; final browser verification is to use
the Vercel preview before merging. CI, preview verification and production
deployment remain pending at the time of this checkpoint.

_Last updated: 2026-09-30 (removable `/events` filter chips, PR #13, and timeline framing tap targets, PR #14, both merged; M2 dossiers PR #9 merged 2026-09-27 as `a995980`)._

_Previous status line: 2026-09-26 (M2 material dossiers implemented on `feat/lattice-dossier-m2`, draft PR #9, at the time not merged; the 2026-09-25 release reconciliation below is unchanged)._

_Previous status line (2026-09-25, before the merges): Lattice Register milestone 1 on `feat/lattice-register-m1`, draft PR against `feat/capital-intelligence-v06`, not merged; v0.6 PR #6 still open._

## Latest session: frontend registry setup, event filter chips, and timeline tap targets

PR #13 (<https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/pull/13>) squash-merged into `main` as
`31c6981589c0ba55ced5b069e2f24df60cb023b5`; PR #14 (<https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/pull/14>)
squash-merged as `a2656cc403004483a14f6188c28af0a246a9a301`. Both were based on `main` at `4d5e884`.

- PR #13 adds `components.json` (new-york, neutral, lucide) with third-party shadcn registries (`@cult-ui`,
  `@aceternity`, `@reactbits-starter`, `@reactbits-pro`; the ReactBits pair reads `REACTBITS_LICENSE_KEY`). `shadcn init`
  was not run and no component was installed. `components/ui` is unchanged.
- PR #13 also replaces the active-filter text trail in `components/events-explorer.tsx`
  with one removable chip per active filter (search, actor, mechanism, status, material, framing), built on the existing `Badge` and
  `cn`. The URL params, native selects and "Clear filters" are unchanged. Each remove button has an `aria-label` and hands
  focus to a neighbouring chip, or to the count line when none is left.
- No new runtime dependencies, no `package.json` or lockfile change, no `app/globals.css` change.
- Checks: `validate`, `lint`, `typecheck` clean; 347 of 347 tests; production build clean; Playwright desktop (1280) and
  mobile (375) checks of removal by click and keyboard, clear-all, and no horizontal scroll. The 3 dev-console font-preload
  warnings on `/events` also occur on the original code.
- Not done: no chip test (the repo's tests cover non-React code); other filter surfaces (`components/capital/filter-controls.tsx`,
  `components/search-explorer.tsx`) are unchanged.
- PR #14 raises the linked `FramingBadge` hit area in `components/labels.tsx` (used only by `/timeline`) from about 12px to
  24px with `-my-1.5 py-1.5`, so layout is unchanged. At 375 px the timeline's under-24px target count went 111 to 32; all 79
  framing links are at least 24px high; no marker moved at 375 or 1280; page height is unchanged. Remaining small targets
  (lattice dots on dossiers, other inline links) are not addressed. CI failed once on a `next/font/google` Turbopack
  resolution error in the runner and passed on rerun of the same commit; no font change was made.

## Previous session: Lattice Register, milestone 2 (material dossiers)

Branch `feat/lattice-dossier-m2` from `main` at `8ff7315`; PR #9
(<https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/pull/9>), **merged into `main` 2026-09-27 as `a995980`**
(recorded from GitHub; written as a draft, "not merged, not deployed" at the time; deployment not checked). Worktree
`/Users/benjaminyang/strategic-materials-policy-tracker-worktrees/smpt-dossier-m2`. Implements the frozen spec
`SMPT-M2-dossier-spec-v3.md` (SHA-256 `29843dc57aa27ed136ea0195a1622f837fba1e8645a5961b3532f92e21675bac`, kept outside the
repo and unchanged). This section was added at Ben's direction (the spec's D12/U7 reserve `PROJECT_STATE.md` for that).

### Implemented state

- `/materials/[slug]` is one server-rendered template for all 11 materials, with no client script. Sections: supply-chain
  band, records by stage, capital and controls, timeline, events, cited-by, editorial notes.
- Code: `lib/material-dossier.ts` (payload builder), `lib/material-notes-review.ts` (review ledger), `components/dossier/*`,
  `app/materials/[slug]/page.tsx` (thin wrapper), `tests/material-dossier.test.ts` and `tests/material-dossier-render.test.ts`.
  Small edits outside the spec's new-files list: `lib/lattice.ts` (exports `amountView` and `commitmentTitle`),
  `lib/capital-intelligence.ts` (`stageResponseMap` takes an optional `designations` argument, default the seed),
  `components/lattice/lattice.tsx` (CTA copy and `#stage-<id>` link), `app/globals.css` (`:target` and `:has` stage focus).
  No change under `data/`, `lib/types`, `lib/site`, `lib/search`, `lib/export`, `app/api` or `app/methodology`.
- Money is list-only: each row shows its own stated amount and currency, with no sum, split or conversion (static test
  bans `totalCommitments` and `lib/decimal` in dossier source).
- The lattice places designations, not projects. Registry projects with no designation are listed apart.
- Candidate isolation: dossier code imports only seed loaders; the render-level leak test passes.
- Editorial notes are gated by `lib/material-notes-review.ts` (default omit). All 33 gated note fields (statusSummary,
  chinaPositionNote and diversificationNote for 11 materials) are currently `show:false`, so none renders.

### Approved differences from the frozen spec (maintainer decisions; the spec is unchanged)

1. Empty stages are one collapsed "None recorded at:" line at every width (each name keeps its `#stage-<id>` anchor), not
   "None recorded" columns (spec §5.3, §6.2). The band still shows "None recorded" per empty stage. The approved comp also
   shows only populated stages in its records grid.
2. Row labels (Capital rows / Control clauses / Designations) repeat in every column instead of one label gutter, because the
   records grid wraps.
3. The records grid wraps (auto-fill, minimum 13.5rem) rather than one fixed column per stage.
4. Cards are sub-lists per column row; a record coded to several stages appears at each (spec §8.2).
5. "Show all N" applies per column budget: more than six cards shows six in row order and folds the rest on their row.

Also recorded in the PR: Hemerdon "tin, not a tracked material" comes from the project record, not the designation; the
inherited "listed under the group, not under each element" sentence was replaced because the data contradicts it; the
comp's per-currency summary table is replaced by the list-only money block; comp source count 27 vs 28 here.

### Deferred: editorial-note source review

- All 33 gated note fields stay omitted until each has a passing ledger entry: every claim must resolve to a coded record or
  to a source in the registry that was read, with a locator and read date.
- `chinaPositionNote`: the USGS page in the registry (`src-usgs-news-2025`) was read in full on 2026-09-26 and states no
  China share for tungsten, gallium, germanium, graphite or antimony. The IEA critical-minerals report
  (`src-iea-critical-minerals`) was **not read**, so its rare-earth, NdFeB, heavy-rare-earth, Nd/Pr and graphite claims are
  unverified. `statusSummary` and `diversificationNote` each contain sentences no coded record states.
- The "Typical downstream uses" lists are exempt from the ledger and were **not source-verified**. The Editorial notes intro
  says so.
- Needed: new registry sources (USGS Mineral Commodity Summaries, the full IEA outlook, company releases), then a review
  pass per field. That is a data tranche, not part of M2.

### Checks and limits

- On the final code before this note edit: `validate`, `lint`, `typecheck` clean; 347 of 347 tests; production build
  exit 0 (878 pages); `git diff --check` clean; `check:links` 87 sources, 70 ok, 16 redirect, 1 blocked (meti.go.jp 403),
  0 dead. Two `canada.ca` sources (`src-nrcan-cmrdd-2024`, `src-nrcan-cms-2022`) redirect to canada.ca's 404 page: existing
  data, follow-up.
- Visual review with headless Chrome at 1440 px and true 390 px (DevTools emulation), plus an earlier browser-pane sweep of
  all 11 dossiers at 390.
- Not run: the file-level `cand-` scan of `.next` (blocked by the sandbox permission layer); substituted with a served-HTML
  count of 0 across all 11 dossiers plus the leak test. The 29 individual candidate ids were not re-scanned on the final
  build because the private fixture copy was deleted (the original is untouched).
- Not done: main-checkout `graphify update`; deployment. CI status is recorded in the PR, not here.
- Open for Ben: the source tranche above (the merge decision on PR #9 is resolved: merged).

## Release reconciliation: v0.6 and Lattice Register M1 are on `main` and in production

Recorded 2026-09-25 from GitHub, on `main` at `ba52005`. The v0.6 and Lattice Register sections below were written
before these merges and still say "not merged" or "PR open"; they describe the state at the time.

- **PR #6** (v0.6 Capital Intelligence) merged 2026-09-25 17:25 UTC as
  `f20a6c9378dfaa6fd21661807c032c7a4db38356` into `main`. `main` CI for that commit passed. GitHub records a
  Production deployment of that SHA (17:26 UTC, status `success`).
- **PR #7** (Lattice Register M1: gold-lattice branding, overview and Compare) merged 2026-09-25 19:36 UTC as
  `ba520052e150ff7716a1dd3559887a60c9dd6b23`. Its base at merge was `main` (the M1 section
  below describes the earlier draft base `feat/capital-intelligence-v06`). `main` CI for that commit passed. GitHub records
  a Production deployment of that SHA (19:37 UTC, status `success`).
- **Draft PR #8** (`docs/operating-playbook` at `d27915c`, adds `docs/operating-playbook.md` and a two-line
  pointer in `CLAUDE.md`) branched from `7ddb62c`, before both merges. It is still open and unmerged. GitHub
  reports it mergeable and clean; a local merge onto `ba52005` is conflict-free. The playbook is a review-standards
  document, not a statement about current `main` behavior.
- **Open M1 decisions** (palette unification, header container width; see the M1 section) are unchanged.
- `lib/site.ts` still reads `version: "v0.6-capital-intelligence"` and `lastUpdated: "2026-09-23"`; neither was
  changed by #6 or #7. Whether to bump them is a maintainer decision.

### Production privacy check (read-only, 2026-09-25, from a worktree at `ba52005`)

A separate read-only session checked the public production site (`strategic-materials-policy-tracker.vercel.app`)
against the git-ignored private candidate file at `ba52005`. **Result: PASS.** None of the 29 private ids appeared
in any body or header the check fetched, and not even the bare `cand-` prefix. The 29 ids are the fixture's 11
`candidateId`s plus 18 nested `cand-*` ids, matched case-insensitively and in percent-decoded form. It made 905
unique read-only GETs and wrote nothing to production.

| Surface | Responses scanned |
| --- | --- |
| sitemap and robots.txt | 2 |
| `/api/v1` list, per-record and summary routes | 355 |
| `/api/export/*` JSON and CSV | 14 |
| `/api/cite` citation exports | 153 |
| pages (static routes, sitemap-listed dynamic routes, one 404) | 340 |
| derived-view pages | 9 |
| derived-view API summaries | 3 |
| search page and its embedded index | 2 |
| `/_next/static` client bundles, followed recursively | 21 |
| public static assets | 9 |

The rows are responses scanned per surface and add up to 908; 905 is the number of unique URLs fetched. The
3-URL difference is the three derived-view API summaries (`/api/v1/capital-control/summary`,
`/api/v1/capital-intelligence/summary`, `/api/v1/coverage`), each fetched once and scanned under both the `/api/v1`
row and the derived-view API summaries row. The original run's URL inventory was not kept. A rerun of the same
script on 2026-09-25, instrumented to log which surfaces scanned each URL, reproduced every row, the 908 total and
the 905 unique URLs, and listed exactly those three URLs as the only ones scanned under more than one surface. It
also passed again (29 ids, no matches).

Stated coverage limits:

- It did not confirm that production ran `ba52005`; the only check was that production shows 50 events, as the
  local seed does at that commit. The GitHub deployment record above ties `ba52005` to a Production deployment,
  but the check itself did not read the deployed SHA.
- It sent no requests for URLs built from candidate ids, so a page that exists only at such a URL and is not
  linked anywhere would not have been found.
- The dynamic page list came from the sitemap and the static list from `app/`; routes reachable only through
  client-side state (for example the stored data behind `/saved`) were not exercised.
- Results reflect the CDN's responses at check time; bundle coverage is limited to chunks reachable from the
  fetched pages and chunks.
- Matching is by substring on the ids, so a candidate published under a rewritten id would be missed; no response
  contained the bare `cand-` prefix.

## Latest session: Lattice Register, milestone 1

Branch `feat/lattice-register-m1` from `feat/capital-intelligence-v06` at `a8e4957` (PR #6 open); worktree
`/Users/benjaminyang/strategic-materials-policy-tracker-worktrees/smpt-lattice-register`. Draft PR base is
`feat/capital-intelligence-v06`, so the diff is this milestone only. Visual reference: the approved
`SMPT-Lattice-Register.pdf` (design review, not implemented before this).

### What shipped

- **Branding.** Gold lattice palette in `app/globals.css` (token names unchanged, so every page follows): warm
  near-black base, gold accent, cream `paper` tokens for reading sections, and three mark tokens
  (`--mark-commitment`, `--mark-control`, `--mark-designation`). The two lattice dot colors are the supplied
  logo's own (`#ffca64`, `#a87002`) and the wordmark gold is sampled from it (`--brand-gold`, `#c8993e`). The mark
  is the **supplied artwork**, not a redraw: `public/brand/smpt-lattice-mark.png` is the mark cropped (transparent
  background, Lanczos-downscaled to 480 px wide) from the supplied 8000 x 2000 logo PNG and served by `next/image`;
  no vector source was supplied. An earlier generated 7 x 7 SVG mark was checked against the logo and the approved
  PDF, found not to match, and removed. The wordmark text is live text in Archivo (the supplied lockup's typeface
  is a different face); `LatticeMark` + `Wordmark` are in `components/ui/brand.tsx`. New header (Overview, Compare, Explore, Materials, Jurisdictions, Method, search
  with `/` shortcut, "Record as of"); new footer (Method / Data / Coverage, version line, full page index).
- **Nav is a presentation layer.** `headerNav` in `lib/site.ts` drives the six header links; `navGroups`/`nav`
  are unchanged, so the sitemap, footer index and phone menu still reach every page. Explore points at the
  existing `/events` explorer (Explore redesign deferred) and is current across the record-browsing routes;
  Jurisdictions is `/actors` under its design label.
- **Overview (`/`).** Lattice hero, node summary, the 27-of-45 notice, record counts, dated register (stated end
  dates + newest events), control-clause squares and the existing per-currency/instrument public-commitment
  totals. Replaces the old home (hero motif, stats strip, recent events, framing snapshot, tile grid); the
  dataset JSON-LD is kept. `HeroMotif`, `MaterialTile` and friends are now unused by `/` but left in place.
- **Compare (`/compare`).** Working material-by-stage lattice: kind toggles, government filter (providers for
  commitments, issuers for clauses, designating governments for designations), records panel for the selected
  node, one-material split by government, "Not on the lattice" counts. The earlier events-by-material-and-actor
  matrix is kept below it as its own section. Selection lives in the URL hash (`/compare#tungsten:processing`),
  so both routes stay static.
- **Phone.** The lattice becomes a tap-a-material accordion with the per-stage list; the government split
  becomes a list; nothing scrolls horizontally at 390 px.

### Derivation (no new analysis)

- `lib/lattice.ts` reshapes `stageResponseMap` into a serializable payload (records by kind, ids per cell);
  `lib/lattice-view.ts` holds the pure filter/count/government-split logic; `stageLatticeGaps` in
  `lib/capital-intelligence.ts` counts what the map cannot place, with the map's own placement tests, in
  exclusive buckets. Stage columns are the occupied stages (derived, not a fixed nine).
- Counts are per kind and never added across kinds; no row or column is totalled; amounts stay in the source's
  currency and qualifier. Funding options and ended rows are listed apart in the panel, never counted as
  commitments. No causal link is drawn (the panel says so).
- `NO_ITEM_MEASURE_TYPES` moved from `scripts/validate-capital-control.ts` to `lib/types.ts` (the validator now
  imports it): the lattice copy needs to know which clauses record no stage *by rule*. No validator behaviour
  change.

### The 27 of 45

27 of 45 control clauses have an empty `controlledStages` and cannot appear on the lattice. Of those, 16 are
end-use, customs-enforcement, investment-divestiture or suspension clauses, where the validator enforces an
empty stage (no items of their own); the other 11 are clause types that could carry a stage and record none.
The copy says "record no stage" (never "missing" or "incomplete") and splits the two cases. The notice is shown
above the Compare lattice and in the Overview's left column (below the lattice on a phone).

### Deltas from the design reference (data wins)

- "Not on the lattice" buckets differ from the comp by one: 7 commitment-or-option rows (6 with no stage or
  tracked material, 1 with no providing government) and 20 rows in other value roles; the comp shows 6 and 21.
  The lattice places funding options, so an option with no stage is counted with the commitments here.
- Record counts, statuses and end dates are derived from the data at build time, not transcribed.
- Not built: the month-strip chart on the dated register and its "four kinds of date" key (two kinds are
  explained instead); "This view as CSV" (no lattice export endpoint exists); per-count "Open rows" links
  (Explore has no filter deep links, so the panel links to each record and to `/capital`); the tungsten
  dossier, Explore redesign and Hemerdon record (deferred).
- Registry English names are used for parties when exactly one organization is linked; the designation's
  as-stated name is shown as a secondary line.

### Decisions to confirm

- Legacy pages keep their hard-coded data hexes (`#CBA86A`, `#4fb59e`, `#C77B7B`) as a fixed record-kind
  encoding; the lattice uses its own tokens. The two palettes differ for designations (teal on `/interplay`,
  cream diamond on the lattice). Unify only if the maintainer wants.
- Header uses the wide container; legacy pages use the default one, so the logo sits slightly left of content.

### Checks

`npm run validate` (unchanged, no data edits), `lint`, `typecheck`, `test` (new `tests/lattice.test.ts` plus a
`formatDateLong` test), `build`; visual checks at 1440 px and 390 px (headless Chrome over CDP) and interaction
checks (cell select, government filter, kind toggles, hash deep link, bad-hash fallback).

## Previous session: v0.6 Capital Intelligence

Branch `feat/capital-intelligence-v06` from `main` at `7ddb62c`; worktree
`/Users/benjaminyang/strategic-materials-policy-tracker-worktrees/smpt-v06`
(git-ignored `data/candidates/candidates.json` copied in so the leak checks
test real private ids; `graphify-out/` refreshed, also ignored).

### Direction

v0.5 recorded instruments; v0.6 records the parties, undertakings and schemes
they connect, so the corpus can answer who funded whom, what a project's
capital stack is, what a programme has recorded under it, how governments'
portfolios compare, where money goes, and where capital, recognition and
Chinese controls meet by material and stage.

### Data model (all in `lib/types.ts`, validated in `scripts/validate-capital-control.ts`)

- Registries: `Organization` (`org-`), `Project` (`prj-`), `Programme` (`prg-`);
  a third child row of an event, `ProjectDesignation` (`dsg-`). Registry facts
  are evidenced like any field; registries hold no money.
- Commitments gain `providerOrgIds`, `recipientOrgIds`, `projectId`,
  `programmeId`; control clauses gain `controlledItemTypes` and
  `controlledStages` (where the covered items belong; empty for end-use,
  customs, divestiture and suspension clauses, enforced).
- Validator: six collections in two passes; actor agreement across provider
  organizations, programmes and `providerJurisdiction`; programme agreement
  along `drawn_from`; project material coverage; designations under a
  designation scheme; item-scope rules; org and programme parent cycles;
  warning for unlinked registry records.

### Vocabulary decisions (maintainer authority delegated in the task; reasoning recorded)

- New vocabularies: organization kinds (government, public financier, joint
  vehicle, company, project company, bank), link types (part_of,
  established_by), programme kinds, designation statuses (recognized,
  withdrawn), controlled item types (goods, equipment, technology).
  `withdrawn` has no record yet; kept because a status vocabulary needs its
  terminal state.
- `FINANCIAL_STATUSES` + `lapsed`: the JPMorgan/Goldman commitment letter
  "expired undrawn on its own terms"; `withdrawn` would misstate it.
- `VALUE_ROLES` + `indication` (release-review pass): a non-binding letter of
  intent or interest that names an amount. Applied only where the source itself
  says letter of intent or interest (four rows; see the release-review section).
  Not applied to the OSC and Ucore conditional loan commitments (a lender's
  decision on conditions) or to USA Rare Earth's letter of intent, which is the
  first status entry of a row that is now contracted. Forward rule: when a
  letter becomes binding, keep the same row, change its role to `commitment`
  and append the new status entry (USA Rare Earth's history is the precedent).
- `unspecified` widened in its comment (release-review pass): the sources name
  no instrument the vocabulary covers, which includes naming only a legal form
  such as a US "other transaction". Rejected: adding an `other_transaction`
  instrument, because an other transaction is a legal vehicle, not a kind of
  money, and the US direct funding would stay unsummable either way. The
  `reason: "instrument_not_stated"` literal in the API is unchanged (renaming
  it would break consumers), so for USA Rare Earth it is literally inaccurate;
  the UI copy and the rows' notes say what is true.
- Not added: a control type for the EU's proposed magnet-scrap export
  restriction (no instrument exists; described in the event only); a
  `substitution` stage (two CRMA substitution projects carry no stage).

### Counting decisions

- Portfolios roll up through `part_of` only; a joint vehicle's money is never
  its founders'. The Department of War is an alias of the Department of
  Defense record, so its portfolio does not split.
- Correction to v0.5: currency totals are split by instrument
  (`CurrencyTotal.instruments[]`), never summed across instruments, as the
  methodology always stated. Rows with an unstated (`unspecified`) or mixed
  instrument are listed, never summed (`summed: false`, null sums). Nesting is
  decided over the whole currency before the split. This changes
  `publicCommitmentTotals` in `/api/v1/capital-control/summary`.
- Precision (docs only, no logic change): figures stated "up to", "about" or
  "at least" are **summed**, within one currency and one instrument, in their own
  qualifier bucket (`byQualifier`, `binding`, `notYetBinding` keyed `up_to`,
  `approximately`, `at_least`, `exact`). An `up_to` sum is a sum of stated upper
  bounds, not an exact amount or money paid. What is never summed is the value
  roles `program_envelope`, `budget_appropriation`, `lending_authority` and
  `funding_option` (an unexercised option), plus private financing, recipient
  funds, expected co-investment and project cost. Earlier wording that called
  "up to" figures "ceilings" that are "kept apart" or "not sums" (methodology
  heading, `/capital`, `/portfolios`, README, API `countingRules`) blurred these
  two things and was corrected in the documentation-precision pass.
- Withdrawn or lapsed commitments are listed as ended and never summed
  (`CommitmentTotals.endedIds`); before, a withdrawn row would have been
  summed as not yet binding.
- **Accounting-semantics correction pass** (on the PR, after `39d516c`):
  - `totalCommitments`: a package that is not itself counted (ended, no
    amount, or status not stated) no longer keeps its parts out of a sum; only
    a counted ancestor nests a row. Before, any in-scope ancestor with a
    same-currency amount did, so an ended package would have hidden parts that
    still stand. Fixture-tested, including an ended middle ancestor under a
    counted grandparent.
  - A commitment with an amount whose current status is `not_stated` is
    neither binding nor not yet binding: listed with its own figure, counted
    apart, never summed (`CommitmentTotals.statusNotStatedIds`, the same rule
    as an unstated instrument). v0.5 and the first v0.6 commit read it as not
    yet binding. One corpus row is affected
    (`fin-ca-g7-2025-nmg-canada-growth-fund`, CAD, instrument unspecified,
    already unsummed for that reason). `legalStanding(c)` gives the four terms
    binding / not_yet_binding / ended / status_not_stated.
  - Ended rows (withdrawn, lapsed) are not capital in any derived view: they
    back no project (stack governments and providers), are no co-investment
    kind, no flow, and no portfolio reach (organizations, projects); portfolios
    count them once, as `counts.ended` / `committedEnded`. An ended package does
    not fold its standing parts (flows, portfolio counts, response map,
    material matrix).
  - Funding options stay visible as options and never as backing: portfolio
    counts hold them in their own layer only (not instrument, stage, material,
    geography or legal standing); co-investment lists them under `optionIds`;
    the response map under `optionIds`; a project or programme shows them as
    options. A draw from an option that has ended is not an exercise
    (`OptionState.endedExercises`), never "exercised" and never money moved.
  - The same principle now holds in every view (advisor finding, verified on the
    seed): a part folds into a package only when that package is itself counted
    in that view and under the same actor. Flows count commitments, the response
    map commitments and options, the material matrix rows with an actor, and a
    portfolio folds only within a layer, so a commitment under an envelope is still
    a commitment. Before this, two Australian equity stakes
    (`fin-au-alcoa-sojitz-gallium-2025-equity`, `fin-au-arafura-nolans-2025-equity`),
    each `part_of` the US-Australia financing envelope, were missing from the flows
    and the response map (envelopes are not flows), and from the portfolio's
    committed-layer counts although their money was in its totals. They are back.
    Organization pages count only rows that back (a lapsed letter puts no bank
    behind a project) and note ended rows.
  - Public pages and both summary APIs carry the same distinctions (see the
    API note below). No cross-instrument sum was restored.
- **Fold-rule pass** (on the PR, after `7fbbdeb`; closes three admitted gaps):
  - One rule, `isFoldedPart(c, byId, countsHere)` in `lib/capital-control.ts`:
    a part folds into a package only where the cell being built also counts that
    package (same provider, and in the cell's own terms). Views: the response map
    folds per material-and-stage cell, into a package in the same field (capital,
    option or ended) that covers that material and stage; the material matrix
    folds per material-and-actor cell, into a counted (not ended) package of the
    same actor naming the material; flows fold a whole part into a flow package
    (unchanged); a portfolio folds within a layer and within standing or ended.
  - Response map: a part no longer disappears at a material or stage its package
    does not cover; an ended part of a standing package is listed as ended (it was
    hidden); a commitment that is part of an option is capital, not hidden by the
    option. The corpus map is unchanged (no row does any of this).
  - Material matrix: `materialInterplay(asOf, all?, controls?)` now takes its rows
    so it can be fixture-tested. Corpus effect: two rows appear that an envelope
    had hidden at materials the envelope does not name
    (`fin-au-alcoa-sojitz-gallium-2025-equity` under gallium,
    `fin-au-arafura-nolans-2025-equity` under rare earths, both Australia).
  - `/interplay` material ledgers: the selection moved to
    `materialLedgerRows(materialId, all?)` (a part is folded only into a package
    listed there in the same state) and an ended row is marked "ended". Before, every
    `part_of` row was hidden and ended rows carried no marker. Corpus effect (diffed
    material by material): the same two Australian equity rows appear, in the gallium
    and rare-earth ledgers; nothing else changes, and no ledger row is ended, so the
    marker is not rendered anywhere in the corpus yet.
  - Tests: the "matrix never shows a part" and "EU counts.rows equals all EU
    rows" assumptions are replaced by fixtures and by an oracle written apart from
    `actorPortfolio` (every actor's `counts.rows` / `counts.ended`, plus an ended
    package with a standing part). Response map fixture: same cell (once), other
    material, other stage, ended part, option part, ended package with standing
    part, other provider's package. Both summary APIs read the same `stageResponseMap`;
    a test compares the served summary to it, cell by cell. The matrix and the
    ledger are page-only and have no API field.
- **Portfolio stage and material pass** (on the PR, after `67ca144`):
  - `actorPortfolio` counts `byStage` and `byMaterial` per cell: a part is folded
    only where a standing package of the same layer and actor lists that specific
    stage or material. `rows`, `byLayer`, `byInstrument`, legal standing and
    geography are unchanged (a deal still counts once). Ended rows and funding
    options are still left out. Fixture-tested (part inside its package, part beyond
    it, ended package with standing part, envelope and option packages); a corpus
    oracle checks every actor.
  - Actual corpus effect, before and after, every actor's `rows`, `ended`,
    `byInstrument`, `byMaterial` and every other stage identical: Australia
    `byStage` was mining 1, separation 1, processing 4, refining 1 and is now the
    same plus **stockpiling 1** (`fin-au-cmsr-2026-stockpiling-allocation`, part of
    `fin-au-cmsr-2026-reserve`, which does not list stockpiling). Australia `rows`
    stays 7. No other actor changes. In the API only
    `/api/v1/capital-intelligence/summary` `portfolios[australia].counts.byStage.stockpiling`
    (0 to 1) and the `countingRules` text change.
  - `/portfolios`: the Instrument, Supply-chain stage and Material headings now say
    they hold every value role except funding options (not only commitments) and
    that stage and material are counted per cell; legal standing and geography are
    committed rows only. Under the flow table a note explains that a package's "not
    stated" can coexist with known locations on its parts, and lists each such
    package with a link to its page. The methodology page has a matching bullet.
- **Intentional API behaviour changes** (the routes' "add fields, never
  repurpose" note is knowingly broken in one released endpoint, corrected below;
  the review pass corrected an earlier count of "three places", two of which are
  endpoints new in v0.6):
  1. `/api/v1/capital-control/summary` (released in v0.5) and its copy in
     `/api/export/dataset.json` as `capitalControlSummary`:
     `capital.publicCommitmentTotals[].byQualifier`, `.binding` and
     `.notYetBinding` are **removed from the currency level** and now live at
     `capital.publicCommitmentTotals[].instruments[].byQualifier|binding|notYetBinding`
     (an `unspecified` or `mixed` instrument has `summed: false`, a `reason` and
     null sums). Added: `capital.publicCommitmentsStatusNotStated`,
     `capital.publicCommitmentsEnded`, `capital.indicationsListedNotSummed` and
     `capital.fundingOptionsListedNotSummed[].exercisesEnded`; a `not_stated` row
     leaves `publicCommitmentTotals`; nesting (`nestedIds`) applies only under a
     counted package. The correction: v0.5 added grants, loans and equity
     together, against its own rule.
  2. `/api/v1/financial-commitments` (released): rows can now carry
     `valueRole: "indication"`, a value consumers with a closed enum have not
     seen; one v0.5 row (`fin-us-commerce-chips-vulcan-2025-incentives`) changed
     from `commitment`. The USA Rare Earth rows are new in v0.6, so their
     instrument change (`grant` to `unspecified`) alters no released record.
  3. `/api/v1/capital-intelligence/summary` is **new in v0.6**, so it changes no
     released shape; the figures listed below moved during review. Between drafts
     its `portfolios[].counts` added `ended`, `committedStatusNotStated`,
     `committedEnded` and dropped ended rows and options from the other counts;
     `projects[].governments` / `providerOrgIds` and `coInvestment[]` exclude
     ended rows and options (new `fundingOptionIds`, `endedRowIds`); the stage
     response map holds no options or ended rows in `capitalIds` (new
     `fundingOptionIds`, `fundingOptionActors`, `endedRowIds`); `flows` exclude
     ended rows and include the two Australian equity stakes above. The
     registry routes (`organizations`, `projects`, `programmes`,
     `project-designations`) are new as well; `/api/v1/projects/[id]` serves
     `latestImplementation` with a nullable `date`.
- No grand stack total, public share, leverage, utilisation rate or
  cross-currency figure anywhere; a test scans the intelligence summary's keys.
- Geography: row location, then project location, then (for a package with
  none) the locations every part states; EU = the 27 member states, UK = GB,
  Greenland abroad. Untracked governments (Germany) count as a second
  government for co-investment but are credited to no actor; multilateral
  money (EBRD) is public but credited to no actor.
- Designations are standing, never capital; the Commission's "expected
  investment" figures (project cost) appear only in event summaries.
- A loan guaranteed by Commerce and made by the FFB is recorded once, as the
  guarantee.

### Release-review pass on PR #6 (reviewed head `1f54f5a`; fixes on top, code at `8c191a5`)

An independent review of `1f54f5a` against the primaries found two defects and
three judgement calls; the maintainer delegated the bounded decisions. Each fix
is its own commit with focused tests (fixtures failing before the fix and
passing after it were checked for the first two).

1. **MOFCOM No. 62 legal basis.** `ctl-cn-62-2025-technology-licensing` and
   `ctl-cn-62-2025-production-line-technology-licensing` carried the four-law
   string of the joint Nos. 56-58 (Export Control Law, Foreign Trade Law,
   Customs Law, Dual-use Regulations). No. 62 is MOFCOM's alone and its
   preamble cites only the Export Control Law and the Dual-use Items Export
   Control Regulations; both clauses now carry the string their sibling
   overseas-support clause already had. `legalBasisEventIds` were right and
   are unchanged. Nos. 18, 56, 57 and 58 were re-read: their four-law strings
   are correct.
2. **Latest physical status.** `projectStack().latestImplementation` skipped
   undated entries. Each row's current (last) entry now ranks across rows by
   its own date or, if it has none, the nearest earlier dated entry in its row;
   the date stays `null` and is never filled in. Equal ranks: an undated entry
   placed after a dated one outranks it; an undated entry with no dated entry
   before it ranks below every dated one; any tie left keeps the corpus order.
   MP 10X: "Announced, 10 Jul 2025" is now "Construction, date not stated"
   (`fin-us-dod-mp-2025-magnet-offtake`, `src-mp-10q-2026-q2`). Lofdal: nothing
   is now "Feasibility, date not stated". The project page renders "Date not
   stated" and `/api/v1/projects/[id]` serves the same value (tested by calling
   the route handler for every project).
3. **USA Rare Earth instrument.** The 8-K calls the awards "direct funding
   awards" and never grants; the package marked its `grant` reading ambiguous
   while its five parts marked it explicit. The executed Direct Funding
   Agreement (Exhibit 10.1, read in full) defines "Direct Funding" as direct
   funding "in the form of an other transaction" and lists grants, cooperative
   agreements and other transactions as separate forms of CHIPS Incentives.
   All six rows are now `unspecified`, with identical `ambiguous` instrument
   evidence on each. Exhibit 10.1 is its own source (`src-usar-direct-funding-agreement-2026-06-03`,
   87 sources) and is listed on the event. The package's notes and evidence now
   carry Section 2.1(b) (no funds obligated on execution, only on a Funding
   Obligation), Section 4.16 (issuing equity to the Department is a condition
   precedent to the Award Date) and the clawback events (Sections 10.1.1, 10.2).
   The rows stay `contracted`; the 16,132,790 shares and the warrant stay
   recorded as terms.
4. **Letters of intent or interest.** Four rows are, in their sources' words,
   letters of intent or interest: the EDC letters for Nouveau Monde Graphite
   (US$430M) and Vianode (US$500M), the German export-credit-guarantee letter
   for Vianode (US$300M) and v0.5's CHIPS letter of intent for Vulcan Elements
   (US$50M). They were `commitment` rows read as not yet binding, so the German
   US$300M sat inside a displayed USD loan-guarantee total of up to US$1.6
   billion beside USA Rare Earth's binding US$1.3 billion, and two letters made
   Vianode a cross-government co-investment. They are now `indication` rows:
   visible with their amount and status on the capital, project, portfolio, row
   and search pages, in their own layer (`layerOf` is `indication`), but never
   summed, never binding or not yet binding, and never a flow, a backer
   (`isBackingRow` is false), co-investment, a project's government or provider,
   or an instrument, stage or material count in a portfolio (each is counted
   once, in its own layer, as funding options are). The stage response map
   places only commitments and options, so a letter now appears in no cell of
   it; it stays visible on its row, project and `/capital` pages and in the
   portfolio `byLayer` counts.
5. **Transcription.** The USA Rare Earth loan-guarantee `amountAsStated` dropped
   `and, together with the Direct Funding, the "Awards"` without an ellipsis and
   is now quoted as filed; the MP Materials $724.2 million is net offering
   proceeds (10-K), not the offering, and the bank-financing note says so.

Exact public effects on the seed (before is `1f54f5a`, measured by dumping both
summaries, the project stacks, portfolios, co-investment, flows and the response
map from each tree and diffing every leaf):

- USD public totals: grant "up to 277 million, binding" **gone** (the USA Rare
  Earth package is listed under "instrument not specified", not summed); loan
  guarantee "up to 1.6 billion" (1.3 billion binding, 300 million not yet binding)
  is **up to 1.3 billion, all binding**; the "not specified" list changes from
  the two EDC letters and the Vulcan letter to the USA Rare Earth package (its
  five parts nested as before). Counted USD rows 11 to 7, nested 12 unchanged.
  Loans (850M; 150M binding, 700M not yet) and equity are unchanged; CAD, EUR,
  GBP and JPY totals are unchanged.
- `byValueRole`: commitment 57 to 53, indication 4. `byInstrument`: grant 11 to
  5, unspecified 25 to 31.
- US portfolio: public-commitment layer 9 to 8, indication layer 1,
  `committedNotYetBinding` 3 to 2, geography "not stated" 6 to 5; no grant
  instrument row. Canada: public-commitment layer 13 to 11, indication layer 2,
  `committedNotYetBinding` 12 to 10, geography "at home" 11 to 9, instrument
  "unspecified" 13 to 11, graphite 9 to 7, mining 4 to 3, processing 4 to 3,
  projects 7 to 6, provider organizations 6 to 5, recipient organizations 11 to
  10; Canada's USD public total (the two EDC letters, unsummed) is gone.
- Co-investment: 11 to 10 projects (Vianode was `cross_government`; it has no
  backer now); NMG loses EDC as a provider and the letter as a row. Flows:
  Canada to Canada 11 to 9 rows, US "not stated" 6 to 5. Response map (graphite):
  mining cell 3 to 2 rows and processing cell 5 to 4.
- Project stacks: the five USA Rare Earth projects' public layer shows
  "instrument not specified, listed, not summed" where it showed a grant sum
  (Round Top 132M, Stillwater Magnet 50M, Stillwater Metal 20M, Magnet Project 2
  60M, Metal Project 2 15M; their loan guarantees of 550M, 250M, 100M, 325M and
  75M are unchanged); Vianode is one indication layer (two rows), no government
  and no provider; NMG's letter is in an indication layer beside its commitments;
  MP 10X and Lofdal as in item 2. The CHIPS programme ledger's recorded awards
  are the USA Rare Earth rows only, the Vulcan letter is under "other layers".
- Control clauses: two No. 62 clauses' legal basis, four laws to two.

Unresolved source ambiguity, reported rather than resolved: the German letter is
stated only in Canada's backgrounder, not by the German government; none of the
three G7 letters is dated; MP 10X's construction start is not stated; the
RESourceEU envelope is recorded `exact` though the press release says "up to"
(the envelope is never summed); Cyclic Materials' programme page also says
"completed in March 2026", which is not recorded; USA Rare Earth's "contracted"
means the agreement is executed, not that funds are obligated or paid (item 3; the
follow-up below puts that in the status note and the definitions). Method note:
EDGAR was read in the browser; no personal address was sent to any service.

#### Follow-up: "contracted" is an executed agreement, not obligated or paid funds

A narrow check of whether the USA Rare Earth "up to $277M" could be read as funds
already federally obligated or paid. Payment was already kept apart: "Contracted" is a
separate stage from "Disbursed", every "up to" sum is captioned "not an amount paid",
and the $277M sits under "instrument not specified", so it is in no Binding sum.
Obligation was not: of the 19 pages that show the figure, only the package row page,
its event and the sources index said that signing obligates nothing (Exhibit 10.1
Section 2.1(b): "No obligation of funds for the Award by the Department shall occur upon
execution of this Agreement. An obligation of funds for the Award shall occur only upon
delivery of a Funding Obligation."). The other 16 said nothing on obligation (most show
a "Contracted" badge beside the figure), and the status note on the five part rows said
only that disbursements follow milestones.

Changed, wording only: the `contracted` status note on the package and its five parts
now says signing obligates no funds and cites Section 2.1(b) (the entry keeps its 8-K
source, date and status; each part gained the Section 2.1(b) status evidence the
package already had), and "contracted" and "binding" are defined as describing the
agreement, not the money, in the methodology, the `/capital` caption, the
public-commitments layer gloss (project, organization and portfolio pages), both summary
APIs' counting rules and the `FINANCIAL_STATUSES` comment. Nothing else moved: a diff
of both summaries, all 50 project stacks, portfolios, co-investment, flows and the
response map against the previous tree differs in two counting-rule strings.

Not covered, by choice: the shared `CommitmentRow` card (badge only), so `/actors/us`,
`/interplay`, five material pages (dysprosium, gallium, NdFeB magnets, rare earths,
terbium) and the CHIPS programme page still show the figure with no statement on
obligation, only the "Contracted" badge where a status is shown; each links to the row
page. The loan-guarantee rows were not examined for the same point.

Evidence limit: USA Rare Earth's Q2 10-Q (filed 10 Aug 2026) says no disbursements or
advances had been received by 30 Jun 2026 and that funding is contingent on milestones,
conditions and approvals; it and the 24 Aug, 4 Sep and 15 Sep 8-Ks and the 17 Sep
424B3 do not use the term "Funding Obligation". Other filings and Commerce releases
were not searched, and none is entered as data: the corpus records no funding obligation
and no disbursement, which is not a finding that none exists.

### Data added (all read in full from primaries or binding filings, 2026-09-23)

- China: MOFCOM Nos. 56, 57, 58 (MOFCOM/GACC) and 62 (MOFCOM) of 2025, 12
  clauses; No. 70's suspension now links them; No. 55 stays external.
- EU: Decisions C(2025) 1904 and 3491 with annexes: 28 Strategic Project
  designations naming tracked materials, 27 projects, 26 promoters; RESourceEU
  (COM(2025) 945): EUR 3 billion envelope, JTF–Neo, EIB–UP Catalyst,
  EBRD–Sarytogan.
- Japan: METI certified supply-assurance plans and JOGMEC grant decisions: four
  events (Allied Material, Shin-Etsu, Santoku, Japan New Metals).
- Canada: G7 Critical Minerals Production Alliance round (NMG, Ucore, Vianode,
  Focus Graphite, Northern Graphite) and PDAC 2026 awards (Wicheeda, GGT,
  geoscience); CMRDD programme page (Cyclic amount corrected to CAD 4,893,125).
- US: MP Materials 10-Q Q3 2025, 10-K 2025, 10-Q Q2 2026 (equity and samarium
  loan disbursed, bank letter lapsed, 10X in Northlake, Texas); Commerce CHIPS
  LOI and June 2026 agreements with USA Rare Earth (12 rows, 5 projects, a
  covenant clause); OSC's own page for its place in DoD.
- Registry backfill of all 39 v0.5 rows; 16 v0.5 control clauses gained item
  types and stages.
- Counts at the end of the session: 50 events, 74 financial commitments, 45
  control clauses, 77 organizations, 50 projects, 12 programmes, 32
  designations, 87 sources, 49 framing claims (derive live counts; do not pin).

### Product

- Pages: `/portfolios`, `/projects[/id]`, `/organizations[/id]`,
  `/programmes[/id]`; stage response map on `/interplay` and material pages;
  registry links on capital, control and event pages. Navigation: Portfolios
  primary (Timeline moved under More); Projects, Organizations, Programmes in
  Capital & Control.
- API: `/api/v1/{organizations,projects,programmes,project-designations}[/id]`,
  `/api/v1/capital-intelligence/summary`. Exports: four registry CSVs, trailing
  columns on the commitment and control CSVs, registries in `dataset.json`.
  Search: organizations (aliases, original-language names), projects,
  programmes.

### Gates at the end of the session

- validate (0 errors, the 6 existing-kind warnings), typecheck, lint, 259
  tests, build (876 pages). 375px sweep of all 349 sitemap pages: no overflow
  after fixing `/interplay` (new table) and `/compare` (existing, screen-reader
  text escaping an unpositioned scroll wrapper). Desktop checked at 1440px.
  No candidate id in `.next`.
- Fold-rule pass: validate 0 errors (same 10 warnings), typecheck and lint clean,
  270 tests (3 new, one replaced; the new fold rules were mutation-checked: no
  coverage check, no same-field check, old whole-row fold, matrix without material,
  matrix with uncounted package, portfolio folding across standing and ended each
  fail a test), build, phone and desktop checks (see the PR).
- Portfolio stage and material pass: validate 0 errors (same 10 warnings), typecheck
  and lint clean, 272 tests (two new; also without
  the candidates file), 876-page build, no candidate id in `.next`. Mutation checks: no
  coverage test, no layer test and folding always each fail the new tests.
  375px checks of `/portfolios`, `/methodology`, `/capital`, a USAR package page and
  `/interplay`: no overflow; `/portfolios` read at 1440px. Diffed before and after
  on the final tree: the control summary is identical, and the intelligence summary
  differs only in `countingRules` and `portfolios[australia].counts.byStage.stockpiling`.
- Accounting-semantics pass: validate 0 errors (same 10 warnings), typecheck and
  lint clean, 267 tests (8 new; five rules mutation-checked: old ancestor rule,
  not_stated as not yet binding, options as backing, fold-any-part, fold-across-layers, each fails a test), build
  876 pages, no candidate id in `.next`. 375px sweep of 233 capital, portfolio,
  project, material, programme, organization, interplay, methodology and data
  pages: no horizontal overflow; desktop checked on `/projects/prj-us-mp-10x-facility`
  and `/interplay`. Both summary APIs and `dataset.json` read from the served build.
- Release-review pass: validate 0 errors (same 10 warnings, 87 sources), typecheck
  and lint clean, 280 tests (281 after the wording follow-up; also without the candidates file), 876-page build, none
  of the 11 candidate ids in `.next` (built with the private file present). The
  No. 62 test and the four `latestImplementation` tests were confirmed to fail on the
  unfixed code. Every affected page (26, including `/portfolios`, `/capital`, the
  projects, rows, organizations, the CHIPS programme, the No. 62 clause and
  `/methodology`) was loaded at 375px and 1440px and its `scrollWidth` compared with
  its `clientWidth`: one overflow found (`/methodology`, from the long JSON paths in
  the v0.6 entry) and fixed by letting them wrap; the 52 loads then had none. Desktop
  and phone views read on `/portfolios` and the Vianode project. Both summaries, the
  project stacks, portfolios, co-investment, flows and the response map were
  dumped from the reviewed head and the final tree and diffed leaf by leaf; the
  effects are listed above and nothing else changed. QA note: a stale `next start`
  process (its name is `next-server`, so `pkill -f "next start"` misses it) served an
  earlier build for part of the pass; every check quoted here was redone against a
  server started from the final build.
- Slip to note: one early probe of EDGAR sent the user's email address in a
  User-Agent header; not repeated (EDGAR was read in the browser afterwards).

### Known weaknesses / open items

- A mixed package's parts are not summed in its place (NWF–Tungsten West shows
  no GBP sum, only listed rows).
- Company countries are left null where no cited source states them; Japanese
  company English names are this project's rendering.
- Canadian SRF (formerly SIF) awards: no primary lists them individually;
  none recorded. EU second-round Strategic Projects: no decision yet.
- The MP $350M option: filings show 400,000 Series A shares but never state
  exercise or lapse; neither recorded. PPA cash receipts not stated.
- Letters of intent or interest are indications, not commitments (release-review
  pass). The USA Rare Earth agreements are executed, but under Section 2.1(b) of
  the Direct Funding Agreement no funds are obligated on execution, only when
  the Department delivers a Funding Obligation; no funding obligation or
  disbursement is recorded.
- The No. 61 Annex 1 (.wps) is still unread; Nos. 56/57/58/62 were suspended
  before or soon after taking effect; the suspension ended 10 Nov 2026 and was continued to 10 Jan 2027 by
  Announcement No. 58 of 2026; the validator will warn after 10 Jan 2027.
- `/coverage` does not yet report registry or Capital & Control counts.
- Flows fold a whole part into a package that is a flow, not destination by
  destination, and stay at that documented package level. The USAR CHIPS package
  states no country (two of its parts state none), so it is `not_stated` and its
  six US parts are folded into it; a per-destination fold would list the deal
  under both. `/portfolios` now says so under the flow table and links each such
  package to its own page, where its parts are listed, each linking to its own record with its location.
- `byInstrument` still counts a package once, so a part whose instrument differs
  from its package's is not counted under its own instrument (a `mixed` package
  is one `mixed` row). No stage or material effect; not changed.
- `layerOfRow` and the commitments CSV `layer` column label an ended row by its
  value role; the ended state is in the status column and the summaries' rules.
- Portfolio cards for Canada and the UK are mostly "listed, not summed"
  (unstated or mixed instruments); each card links to that actor's rows.
- Framing not yet coded on three of the four Japan certification events and
  the PDAC 2026 event: the JOGMEC programme quote anchors only the first
  certification rather than being counted four times.
- The local `next start` server used for QA was stopped; nothing is left
  running.

PR: https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/pull/6
(branch `feat/capital-intelligence-v06`, code at the release-review pass (`8c191a5`) and its wording follow-up, base
`main` at `7ddb62c`). Vercel preview built; not merged, per instruction.

Next action: maintainer review of PR #6; after merge, watch 10 Nov 2026
(China; continued to 10 Jan 2027 on 9 Nov 2026), the EU second round, SRF awards and USA Rare Earth disbursements.

## Release reconciliation: v0.5 is on `main`

- PR #5 ("Capital & Control: source-verified capital and control platform
  (v0.5)") was merged on 2026-09-23 at 22:38 UTC as
  `7ddb62ca6891cb9e517db1b5e8d570b890a3ba7b` (PR head `2dee471`). The `main`
  CI run for that commit passed. The session notes below still say "not
  merged"; they describe the state before the merge.
- `main` is clean at `7ddb62c`. The Phase 3 session worktree under
  `~/.claude/worktrees/` no longer exists; `git worktree prune` has been run
  in the main checkout.
- `graphify update .` was run at `7ddb62c` (969 nodes, 2,869 edges, 52
  communities; `graphify-out/` is git-ignored, so no tracked file changed).
  Its god nodes are the `lib/data.ts` loaders (`getAllEvents`,
  `getAllControlMeasures`, `getAllFinancialCommitments`), `formatDate` and
  `site`, which matches the architecture described in CLAUDE.md. The seed
  JSON files produce no nodes: the extractor reads code, not data, so the
  graph says nothing about the corpus itself.
- The open items listed under "Open items" below are still open.

## Latest session: v0.5 Capital & Control — platform release (Phase 3)

Branch `feat/capital-control-platform`, from `main` at `f55762d` (the Phase 2
merge). The worktree lives at
`/Users/benjaminyang/.claude/worktrees/smpt-platform-launch-d4e51a/smpt-capital-control`
(moved there from `strategic-materials-policy-tracker-worktrees/` because the
session's write guard only allows edits under its own worktree path).

### Data (all verified against official primaries or binding filings, 2026-09-23)

- 39 financial commitments and 32 control clauses across 25 events. Counts
  are derived on /coverage, /data and /methodology; do not pin them here.
- Backfilled onto existing events: DoD–MP Materials (8-K and OSC release,
  read in a browser; OSC notes corrected), OBBBA OSC credit subsidy and
  lending authority, Australia's CMSR and Critical Minerals Facility, the
  CMPTI tax offset, Canada's CMS envelope and CMRDD awards, India's NCMM,
  the UK CMS fund and NWF–Tungsten West, JARE–Lynas, JOGMEC–Lofdal; MOFCOM
  Nos. 23/2023, 39/2023, 33/2024, 46/2024 (with No. 72/2025 suspension),
  10/2025, 18/2025, 61/2025 (six clauses) and 70/2025, Decree 785, the
  anti-smuggling campaign, the three ICA divestiture orders, the DoD–MP
  contractual covenants and the EO 14272 section 232 investigation.
- New events: Proclamation 11001 (section 232 outcome, 14 Jan 2026); the
  US–Australia critical minerals Framework (20 Oct 2025); OSC's conditional
  loans to Vulcan Elements and ReElement (21 Nov 2025); the US active anode
  material AD/CVD investigations (ended with a negative ITC determination,
  31 Mar 2026). Six new sources, three framing anchors.

### Vocabulary changes (maintainer decisions recorded in the correction pass)

- `POLICY_STATUSES` + `ended` (used by the AD/CVD event).
- `FINANCIAL_INSTRUMENTS` + `mixed` (one amount over several named
  instruments, no split: CMF, CMSR, NWF package, US–AU envelopes).
- `CONTROL_STATUSES` + `concluded` (the EO 14272 and AD/CVD investigations).
- Approved: the three above. Not approved: `CONTROL_MEASURE_TYPES` +
  `trade_negotiation` — removed with its only row (see below).
- `VALUE_ROLES` + `funding_option` (the DoD–MP USD 350M option), added in
  the correction pass under the maintainer's instruction to choose a durable
  representation for that option.

### Platform

- `lib/capital-control.ts` (+ `lib/decimal.ts`, `lib/capital-control-summary.ts`):
  counting rules, exact decimals, relationship graph, statuses as of
  `site.lastUpdated`, chronology, clocks, material interplay, summaries.
- Pages: `/capital`, `/capital/[id]`, `/controls`, `/controls/[id]`,
  `/interplay`; Capital & Control sections on event, material, actor and
  home pages; search indexes both entities; methodology gains
  `#capital-counting` with definitions; nav adds Capital, Controls,
  Interplay (Saved and About move to the footer via `secondaryNav`).
- API: `/api/v1/financial-commitments[/id]`, `/api/v1/control-measures[/id]`,
  `/api/v1/capital-control/summary`. Exports: four new CSVs; the dataset
  JSON carries both entities and the summary.
- Tests: `tests/capital-control-analytics.test.ts` (counting rules on
  fixtures and on the corpus, decimals, statuses over time, exports); the
  schema, validation and search tests were updated for a populated corpus.

### Review fixes (commit f7b0383 and after)

- Capital is credited to a government only through `providerJurisdiction`;
  bank financing, MP's own cash and the US–AU project pipeline show as
  "not government capital" and sit in no actor lane or matrix.
- Public totals are split into binding (contracted or paid) and not yet
  binding (announced to decided, incl. conditional and non-binding) on
  /capital, the home page and the summary API.
- The two NRCan releases were re-read in full in a browser; one
  `amountAsStated` quote was corrected to the source's exact wording.

### Correction pass before merge

- Proclamation 11001 is an event, not a control measure: it directs
  negotiations and imposes no tariff, quota or licensing rule. Its
  negotiation-mandate row and `trade_negotiation` are gone. The EO 14272
  investigation's `concluded` entry still cites it; `/controls/[id]` links
  that entry to the proclamation event, and the event page shows the
  control status it records (derived from shared sources, no new field).
- The USD 350M DoD–MP option is `valueRole: "funding_option"`: listed, never
  summed. Its status stays `contracted` (the agreement is executed); its
  terms quote the 8-K's option and bank-alternative wording and the 45-day
  election window (re-read in a browser 2026-09-23). /capital and the detail
  page show three steps (agreement executed, exercise, disbursement), with
  "none recorded in the corpus" where the corpus is silent. An exercise
  would be coded as its own commitment `drawn_from` the option. The summary
  API lists it under `fundingOptionsListedNotSummed`.
- `CurrencyTotal` is a union on `status`: `"summed"` carries the sums;
  `"withheld"` (counted rows share a descendant) carries `reason`,
  `overlap` and null sums. Pages, the home card and the summary follow it.
- The option is labelled as a funding option wherever its status appears:
  row badges, the detail page, the interplay ledger and chronology tooltip.
- Header: the 15-link scrolling strip is replaced by grouped navigation.
  Desktop shows eight primary links (Events, Timeline, Framing, Capital,
  Controls, Interplay, Materials, Actors), a "More" disclosure and Search;
  small screens show Search and a "Menu" disclosure with four groups
  (Capital & Control second). Escape closes and returns focus; navigation,
  outside click and focus leaving close it.
- The AD/CVD event's missing-framing warning stays: the three documents read
  (two Commerce initiations, the ITC final notice) are procedural and
  legal findings, not government framing, and quoting them as framing would
  break the framing/legal-language separation.

### PR and release state

- PR: https://github.com/VSSpowerlifting/strategic-materials-policy-tracker/pull/5
  (base `main` at `f55762d`; not merged). Checks: GitHub `validate`
  (validate, typecheck, lint, test, build) passing; Vercel preview passing
  after one redeploy that cleared a transient `next/font/google` fetch
  failure unrelated to this branch.
- Local gates after the correction pass: validate (0 errors, 6 existing-kind
  warnings), typecheck, lint, 213 tests, build (387 pages); 375px sweep of
  all 144 sitemap pages; header checked at 375, 768, 1024 and 1440px.
  Correction commits on top of `b35132c`: `4b811a8` (integrity pass) and the
  follow-up advisor fix (duplicate event-page section; option labels in the
  interplay ledger, chronology tooltip and status trail). The final head SHA
  is in the PR. No dev or prod servers left running.
- Housekeeping: after the session, run `git worktree prune` in the main
  checkout; the session worktree
  `/Users/benjaminyang/.claude/worktrees/smpt-platform-launch-d4e51a`
  (a worktree of the home-directory repo) holds this branch's worktree,
  with its `node_modules` and `.next`, as an untracked directory.

### Open items

- Commerce's final AD/CVD determinations and any termination notice were
  not read; the event cites only the initiations and the ITC final notice.
- The MOFCOM No. 61 Annex 1 (.wps) is still unread; the extraterritorial
  clauses say so.
- Whether MP exercised the $350 million option with DoD or used the bank
  alternative is not recorded; no later primary in the corpus states it.
- The No. 61 suspension ended 10 Nov 2026 and was continued to 10 Jan 2027 (No. 58 of 2026); No. 46's Item 2 suspension
  ends 27 Nov 2026: the validator will warn after those dates until a source
  records what followed.
- `graphify update .` not run.

Next action: review and merge the Phase 3 PR; then the next expansion
(EU RESourceEU and CRMA strategic projects, Japan ESPA support, Canadian SIF
awards, China's Nos. 55–58 and 62).

## Previous session: v0.5 Capital & Control — Phase 2 runtime validation

Branch `feat/capital-control-validation`, from `main` at `060ab08` (the Phase 1
merge). Validation infrastructure only: no Capital & Control records, no API,
export, page or analytics change, and both seed files are still `[]`.

- `scripts/validate-capital-control.ts` (new): a pure validator. It takes the
  parsed seed arrays, the corpus they reference and an injected `today`, and
  returns structured issues (`code`, `recordId`, `index`, `field`, `message`);
  it never reads files or exits. It holds the shared field-to-evidence maps
  (moved out of the Phase 1 test) and one checker each for canonical decimal
  strings, ISO-format currency and country codes, calendar dates and target
  dates.
- `scripts/validate-data.ts`: parses both seed files, runs the validator with
  the corpus and the ids of private candidates, prints its errors and
  warnings, and adds both counts to the summary line (0 financial commitments
  · 0 control measures). The five existing warnings are unchanged.
- Enforced: shape against `lib/types.ts` (required and unknown fields, JSON
  types, blank strings, vocabularies); `fin-`/`ctl-` ids, unique across the
  dataset and sorted; events, sources, materials, jurisdictions,
  relationships, legal bases and modified measures that resolve, and no
  candidate id; materials within the event's; stage allocation, material
  attribution and target scopes consistent with what is recorded; non-empty
  financial and control status histories (the implementation history may be
  empty), with dated entries oldest first; `until` only on scheduled,
  suspended or in-force entries and never before its entry; no self-links,
  duplicates or cycles among relationships or modifications; coherent term
  and outcome figures; evidence for every populated field group, none for an
  empty one, and the same source's evidence for each term, outcome,
  relationship and status entry. One warning: the current control status's
  `until` has passed, so the record needs review.
- Tests: `tests/capital-control-validation.test.ts` (34 tests on in-memory
  fixtures, including runs of the validator entry point on the real seeds and
  on a temporary invalid copy); `tests/capital-control-schema.test.ts` now
  imports the evidence maps instead of keeping its own.

Decided in this phase (to revisit only when Phase 3 evidence requires it):

- A relationship is a (commitment, type) pair: the same link stated by a
  second source is a duplicate, and that source goes in `evidence`. A product
  code is a (system, code) pair with one role.
- Currency and country codes are checked for format, not against a registry:
  the repository has no trustworthy ISO list, and no dependency was added.
- `until` is allowed on `scheduled`, `suspended` and `in_force`, as the
  schema's own comment describes; the lapsed-`until` warning uses the UTC date.
- A term with a figure needs a qualifier and a currency or unit; an outcome
  with a figure needs a qualifier; a term or outcome without a figure carries
  no qualifier, currency or unit.

Not done here: `graphify update .` was skipped, since it would change files
outside this task. The Phase 0 source issues below are still open.

Next action: review and merge the Phase 2 PR, then Phase 3, the
source-verified backfill of both seed files under these rules.

## Previous session: v0.5 Capital & Control — Phase 0 merged, Phase 1 data model

### Phase 0: source-backed corrections (merged)

- PR #2, "Correct source-backed policy details", was squash-merged to `main` as
  `4d18c3b` on 2026-09-23. It corrected eight event records against their cited
  official sources: MOFCOM No. 61's suspension timing, JOGMEC–Lynas, the source
  of the ICA divestiture's nationality attribution, the NWF–Tungsten West
  wording, the Australian reserve's publication date and inaccessible-page
  claims, CAD labels on the two Canadian funding events, and the UK strategy's
  up-to-£50 million fund. Public counts unchanged: 32 events, 56 sources, 36
  framing claims, 11 materials, 8 jurisdictions.
- Post-merge CI passed. The production deployment came from the Vercel GitHub
  integration (`dpl_FP6Z7aCak2x5nX86k7RhVEwFpGS5`, source `git`, commit
  `4d18c3b`, READY) and was verified route by route.
- Still open: the `src-nrcan-cmrdd-2024` source note shows unlabelled "$"
  amounts; `datePublished` is null on `src-au-industry-cmsr` and
  `src-gowling-ca-divest`; the pmc.gov.au page is bot-blocked; the MOFCOM No. 61
  annex (.wps) is unread.

### Phase 1: Capital & Control data model (PR #3, merged)

- PR #3, "Add Capital & Control data model", was merged to `main` on
  2026-09-23 as `060ab085c606839952e3e53039c5f65b62c6b4da`.
- `lib/types.ts`: two child entities of `PolicyEvent`, `FinancialCommitment`
  (`fin-*`) and `ControlMeasure` (`ctl-*`), with 23 controlled vocabularies, a
  decimal-string `MonetaryAmount`, arrays of `InstrumentTerm` and
  `StatedOutcome`, source-linked status histories (financial, implementation,
  control) and typed field-level `EvidenceReference`s. `PolicyEvent` is unchanged.
- Review corrections (second commit on PR #3): typed `relationships`
  (`part_of` / `drawn_from`, each naming its source) replace the single
  `parentId`, so one amount can be part of a reserve and drawn from a separate
  facility at once; `relationships` and `facility` are evidence fields and
  `parent` is gone; `ControlMeasure` keeps the end users and end uses it
  targets in the source's words (`targetEndUsersAsStated`,
  `targetEndUsesAsStated`); the schema test derives public counts from the
  seed files instead of pinning them.
- `data/seed/financial-commitments.json` and `data/seed/control-measures.json`:
  both `[]`.
- `lib/data.ts`: six read-only loaders (all, by id and by event, for each
  entity), ordered by code-point id. Not wired into the API, exports or pages.
- `lib/labels.ts`: exactly one label per vocabulary value.
- Docs: the methodology scope section (instrument-term boundary and the Capital
  & Control rules), README and CLAUDE.md.
- `tests/capital-control-schema.test.ts`: vocabularies and labels, empty seeds,
  loader determinism, unknown ids, event getters, public counts derived from
  the seed files (no pinned numbers), candidate isolation across every public
  loader, reserved prefixes, field-to-evidence coverage for both entities, a
  record that is both `part_of` and `drawn_from`, stated end users and end
  uses, and compile-time checks that money is a string and no derivable field
  is stored.

Decided in review:

- Relationships are read from the record that holds them: this commitment is
  `part_of` or `drawn_from` the one it names. There are no inverse types.
  Phase 2 validates resolution, self-links, duplicates and cycles.
- `unit` stays source-preserving free text for the initial backfill. A
  controlled unit list waits until repeated real values show a stable set.
- A binding securities filing or official first-party recipient disclosure may
  support explicit contract, financing, capacity or implementation facts it
  states directly. It cannot on its own establish government rationale or
  framing, an unstated government status, speculative valuation, market-price
  estimates or unsupported projections, and it stays attributed to its speaker
  through `evidence` and `statedBy`.

Phase 2 rules to write (now written; see the Phase 2 session above): canonical decimal strings and ISO codes, `materialIds`
within the event's materials, evidence covering every populated field
(including each relationship's source), relationships that resolve with no
self-links, duplicates or cycles, `targetScopes` consistent with the stated end
users and end uses, and chronological status histories.

Next action at the time, since done: the Phase 1 PR was merged as `060ab08`, and
Phase 2 (validator rules for the two entities, seed files still empty) followed.

## Latest session: Candidate promotion (Canada, China, UK) + framing QA + commit prep

Still on `ruflo-headroom-integration`, still uncommitted going into this session.
This session ran a strict promotion-gate review of the 9 candidates researched
in the prior session, re-verifying each against its official primary source
directly rather than trusting prior summaries or AI-extracted quotes. Two real
factual corrections came out of that review: a Chinese transcription typo in
the anti-smuggling candidate's summary (`夫藏走私` → `夹藏走私`), and a UK
mechanism/sector miscoding (`offtake_agreement` dropped because the source
itself says the offtake is being negotiated separately, not concluded; `energy`
added to sectors because the source names it explicitly). The UK quote
attribution to "John Healey, Chancellor of the Exchequer" — initially flagged
as likely wrong from general background knowledge — was checked against two
independent live official sources (the National Wealth Fund release and
gov.uk's own Ministers listing) and found to be **correct**: a UK cabinet
reshuffle has evidently occurred since this project's Jan-2026 knowledge
baseline, and the original candidate record was right.

### Promotion (human-approved this session)

Three of the seven `verified_with_corrections` candidates were approved and
promoted into the public seed; the fourth (`cand-us-cfius-emcore-hiefo-2026`)
was verified but deliberately kept private because its affected material
(indium phosphide) sits outside the tracker's material taxonomy — publishing
it with an empty `affectedMaterialIds` would misrepresent scope. The other
three researched candidates (Japan ESPA date/element detail, Australia Iluka
current-status, Australia Northern Minerals investor list) and the two
insufficient-source candidates (India, EU) stayed on hold; see the prior
session's section below for exactly why each is blocked.

| Candidate | Public event | Source added | Framing added |
| --- | --- | --- | --- |
| `cand-ca-nrcan-cmrdd-2024` | `evt-ca-nrcan-cmrdd-2024` | `src-nrcan-cmrdd-2024` | `fc-ca-cmrdd-resilience` |
| `cand-cn-antismuggling-campaign-2025` | `evt-cn-antismuggling-campaign-2025` | `src-mofcom-antismuggling-2025` | `fc-cn-antismuggling-natsec` |
| `cand-uk-nwf-tungsten-west-2026` | `evt-uk-nwf-tungsten-west-2026` | `src-nwf-tungsten-west-2026` | `fc-uk-nwf-natsec` |

Canada: `rare-earth-elements` + `graphite` only (not `ndfeb-magnets` — the
source names "permanent magnets" generically, not NdFeB specifically). China:
all five materials the MOFCOM notice names explicitly (gallium, germanium,
antimony, tungsten, rare-earth-elements), both `customs_enforcement` and
`export_control`. UK: `tungsten` only, mechanism `funding` only. Material and
jurisdiction `eventIds` cross-references were updated for all three and
verified exactly in sync with the validator's own back-reference check
(`rare-earth-elements`, `graphite`, `gallium`, `germanium`, `antimony`,
`tungsten`; `canada`, `china`, `uk`).

### Bounded QA pass, before commit

- Re-audited this and the prior session's exact contribution to the 5 touched
  seed files, `scripts/validate-data.ts`, and the 2 new candidate-count-fix
  files, isolating it from other sessions' still-uncommitted work in the same
  files — confirmed no unrelated change in any of them.
- Re-fetched the Canada and UK primary sources directly and evaluated every
  direct quotation in each against the framing methodology (government
  speaker required; exact quotation required; narrowest defensible category).
  Added two claims that had been left uncoded pending this check:
  `fc-ca-cmrdd-resilience` (Minister Jonathan Wilkinson, `supply_chain_resilience`,
  on "address gaps in our world-leading supply chain") and `fc-uk-nwf-natsec`
  (Chancellor John Healey, `national_security`, on "we are living in a more
  dangerous world..."). A second UK quote (Business Secretary Jonathan
  Reynolds — plausibly `economic_security`/`supply_chain_resilience`) was
  deliberately left uncoded to keep each fix to the single narrowest
  defensible claim; a maintainer can add it separately.
- Fixed the candidate-count reporting quirk: `scripts/candidate-files.ts`
  (`isExampleCandidateFile`) now excludes `candidates.example.json`'s 2
  fixture records from the private-candidate count the validator reports.
  It previously read "13 candidates (private)" (11 real + 2 example fixtures,
  conflated); it now reads "11 candidates (private) (+2 example fixtures,
  schema-checked, not counted)". Regression test: `tests/candidate-files.test.ts`.
- Confirmed zero candidate-data leakage into `/api/export/*`, `/api/v1/*`, or
  the production build; confirmed every new id is unique and every source/
  event/material/jurisdiction/framing backlink resolves in both directions.

### Checks (this session, after promotion + QA)

- `npm run validate` — ✓ 32 events (32 verified · 0 provisional · 1 monitored) ·
  36 framing claims · 11 materials · 8 jurisdictions · 56 sources ·
  10/10 watched active · 11 candidates (private) (+2 example fixtures,
  schema-checked, not counted). Same 5 pre-existing warnings as before, all
  for framework instruments that genuinely name no material rather than an
  uncoded gap: `evt-ca-ica-divest-2022`, `evt-cn-ecl-2020`,
  `evt-cn-decree-792-2024`, `evt-jp-espa-2022`, `evt-in-ncmm-2025`.
- `npm run typecheck` — ✓ clean.
- `npm run lint` — ✓ clean.
- `npm test` — ✓ **104/104** (3 new: `tests/candidate-files.test.ts`).
- `npm run build` — ✓ all pages prerendered, including the 3 new event
  detail pages and their framing anchors.
- `git diff --check` — ✓ clean.

Public counts moved 29 → 32 events, 33 → 36 framing claims, 53 → 56 sources;
materials (11) and jurisdictions (8) unchanged. `customs_enforcement` moved
0 → 1; `investment_screening` stayed at 1 (the US candidate was not promoted).

## Previous session: Search/watchlist/citation completion + 9 researched candidates

Still on `ruflo-headroom-integration`, still uncommitted, still undeployed. This
session verified the branch's actual state rather than trusting the figures it
was given (14 events / 31 sources was stale; the real count was already 29 /
53 from prior uncommitted sessions), audited the existing search/watchlist/
citation/API work, finished what was incomplete, and researched 9 candidate
measures for the private candidate queue. **No factual public record was
edited.** `data/candidates/*` is git-ignored and reaches no public output.

### Objective 1 audit findings and fixes

- **Citation (`lib/citation.ts`, `CiteBlock`, `/api/cite/*`)** — already
  complete and well-tested; no changes needed.
- **`app/sitemap.ts`** — found and fixed a real duplication bug: `/search`
  and `/coverage` were listed both via `nav.map(...)` and via separate
  explicit `entry(...)` calls left over from before those routes were added
  to `nav`, so the sitemap emitted each URL twice. Removed the stale explicit
  entries.
- **Search (`lib/search.ts`, `/search`)** — already indexed every record
  type including original-language text, but had only a record-type filter
  and did not write its state back to the URL (so a search page URL was not
  actually shareable after the reader changed anything). Extended `SearchDoc`
  with `jurisdiction` and `mechanisms` fields (populated per record kind),
  added Actor and Mechanism filter dropdowns to `SearchExplorer`, and added
  the same `history.replaceState` URL-mirroring pattern the events explorer
  already established (`q`, `kind`, `actor`, `mechanism` params). Filters now
  compose with the text query, including with an empty query (browsing "all
  China records" is now a valid search on its own).
- **A personal watchlist did not actually exist.** The pre-existing
  `/watchlist` is a project-curated registry of *sources under standing
  review* (`data/seed/watchlist.json`) — a transparency feature, not a
  per-reader saved-events list. Objective 1 asked for the latter, which had
  to be built from scratch: `lib/watchlist-client.ts` (localStorage-backed,
  no account, no server, exports pure list helpers plus a
  subscribe/localStorage layer), `components/save-event-button.tsx` (wired
  into the event detail page header), and `components/saved-events-explorer.tsx`
  + `app/saved/page.tsx` (view, remove, clear, and copy-as-JSON/CSV/BibTeX/
  plain-citation, reusing `lib/citation.ts` and a newly-parameterised
  `eventsCsv(events?)` from `lib/export.ts` rather than inventing a new
  export format). Named "Saved events" throughout — deliberately not
  "watchlist" — to avoid conflating it with the existing project feature.
  Added `/saved` to `nav`, right after `/search`.
- **Bug found and fixed during this work**: an em-dash was mistakenly written
  as the literal six characters `\u2014` inside JSX text (rather than a real
  — or a `{"\u2014"}` expression) in `app/saved/page.tsx`'s lead copy.
  Caught by reading the rendered page text, not by the type checker (JSX text
  content isn't escape-processed the way a JS string literal is). Fixed.
- **Tests added**: `tests/watchlist-client.test.ts` (pure list-logic:
  `addId`/`removeId`/`toggleId`/`parseStoredIds`), three new tests in
  `tests/search.test.ts` (jurisdiction/mechanism fields populate correctly
  per kind), two new tests in `tests/export.test.ts` (`eventsCsv(subset)`
  keeps the same columns/quoting and handles an empty subset). 101/101 passing.

### Browser verification

Search: combined text+actor+mechanism filtering confirmed correct (counts
narrowed as expected across a three-filter combination); reloading a URL with
all three params restored the exact same filtered view. Saved events: save/
remove/clear all confirmed via click and via keyboard Tab-to-element (a
`computer`-tool synthetic Enter/Space keypress did **not** trigger button
activation in this browser-automation environment — confirmed against a
pre-existing, unrelated button too, so this is a tooling limitation, not an
app defect; native `<button>` elements are keyboard-activatable by HTML spec
regardless). Persistence survived a hard reload. Copy-to-clipboard could not
be observed succeeding for either the new Saved-events buttons or the
pre-existing `CiteBlock` copy button — this automation environment denies
clipboard-write permission outright (`navigator.clipboard.writeText` throws
"Write permission denied" even called directly from the console), affecting
old and new code identically. No page-level horizontal overflow at 375px on
`/search` or `/saved`. No console errors beyond the dev server's own
webpack-HMR websocket noise (present on every route, unrelated to this work).

### Objective 2: nine candidates researched into `data/candidates/candidates.json`

Also rejected one stale draft (`cand-cn-re-admin-regulations-2024`): the same
measure (State Council Decree No. 785) was independently published as
`evt-cn-decree-785-2024` by the historical-backfill session without going
through this candidate, so it is now marked `rejected` as a duplicate rather
than a factual problem.

| candidateId | actor | mechanism(s) | verdict |
| --- | --- | --- | --- |
| `cand-jp-espa-critical-minerals-2022` (updated) | japan | designation, supply_chain_security | verified_with_corrections |
| `cand-au-iluka-cmf-2022` | australia | funding | verified_with_corrections |
| `cand-au-northern-minerals-divest-2024` | australia | investment_screening | verified_with_corrections |
| `cand-in-mmdr-amendment-2023` | india | designation, supply_chain_security | insufficient_source |
| `cand-ca-nrcan-cmrdd-2024` | canada | funding | verified_with_corrections |
| `cand-eu-crma-strategic-projects-2025` | eu | designation, supply_chain_security | insufficient_source |
| `cand-cn-antismuggling-campaign-2025` | china | customs_enforcement, export_control | verified_with_corrections |
| `cand-us-cfius-emcore-hiefo-2026` | us | investment_screening | verified_with_corrections |
| `cand-uk-nwf-tungsten-west-2026` | uk | funding, offtake_agreement | verified_with_corrections |

All 8 jurisdictions are represented; `customs_enforcement` (previously zero
events in the whole corpus) and `investment_screening` (previously one) are
both strengthened. Two sources (EC presscorner, e-Gov/METI PDF) were blocked
by JS-rendering or 403 to this session's fetch tool — documented per
existing project convention (matching the war.gov/Federal Register notes
already in this file) rather than treated as a research dead end. One
proposed framing claim (China) carries an AI-extracted quote flagged for
human re-verification per AGENTS.md's Headroom-compression boundary rule.

`npm run validate` after all additions: **13 candidates (private)**, public
counts unchanged (29 events / 33 framing / 11 materials / 8 jurisdictions /
53 sources) — confirms candidates remain fully isolated from public output.

### Checks (run 2026-09-22, this session)

- `npm run validate` — ✓ 29 events · 33 framing · 11 materials ·
  8 jurisdictions · 53 sources · 10/10 watched active · 13 candidates
  (private). Same 5 pre-existing empty-material-scope warnings as before.
- `npm run typecheck` — ✓ clean.
- `npm run lint` — ✓ clean.
- `npm test` — ✓ **101/101** (9 new this session).
- `npm run build` — ✓ 200 static pages, `/saved` prerendered.

### Unresolved / for the maintainer

- Nine candidates await human review before any promotion; see the table
  above and each record's `openQuestions` for specifics (quote
  re-verification, blocked primary sources, one unconfirmed speaker
  attribution).
- Not committed, pushed, merged, deployed, or promoted, per instruction.

## Previous session: Coverage & Evidence dashboard reconciliation

Still on `ruflo-headroom-integration` (identical commit to `frontend-strategy` at
session start — a branch switch, not a merge). Still uncommitted, still
undeployed, per instruction: edit and test locally only.

### What this session found before writing anything

The brief asked for a new `getEvidenceSummary()` loader and a `/coverage` page,
against a stated baseline of 14 events / 31 sources / 6 jurisdictions. Neither
was true of this branch: a prior uncommitted "augmentation" session had already
shipped `lib/coverage.ts` (`getCoverageReport()`), `app/coverage/page.tsx`,
`tests/coverage.test.ts` and `/api/v1/coverage`; a later uncommitted
"historical-backfill" session had taken the corpus to 29 events / 33 framing
claims / 53 sources / 8 jurisdictions. Building a second, independent
computation over the same data would have left two divergent "coverage"
engines in the app. Reconciled instead:

- **`lib/coverage.ts`** — kept as the single computation engine. Extended
  `getCoverageReport()` (additive; no existing field removed or renamed) with:
  `sources.primary` (primary-source share of the register),
  `evidence.averageLinkedSourcesPerEvent`, `evidence.dateWindow` (earliest /
  latest coded event date), `evidence.notYetCodedTitleEventIds`, and per-actor
  `framingAnchored`, `linkedSources`, `primaryLinkedSources`. Also fixed actor
  route-code derivation to use the canonical `jurisdictionShort` map from
  `lib/labels.ts` instead of reading `.code` off the jurisdiction record
  directly — same values today, but one source of truth instead of two.
  Exported the `share()` helper so callers can reuse it.
- **`lib/data.ts`** — added `getEvidenceSummary()`, a typed reshape of
  `getCoverageReport()` into exactly the breakdown the brief specifies (totals;
  primary-source share; average sources/event; framing coverage; date window;
  per-jurisdiction events / framing coverage / linked sources / primary-linked
  sources; mechanism and source-confidence counts in canonical order;
  not-yet-coded title event IDs). It is a thin wrapper, not a second
  computation — `lib/coverage.ts` still imports from `lib/data.ts` for raw
  loaders, and `lib/data.ts` imports `getCoverageReport` back from
  `lib/coverage.ts`; the two calls only resolve at call time (inside function
  bodies), so the circular import is safe under Node's ESM loader and
  Turbopack, and `tsc --noEmit` confirms it type-checks cleanly.
- **`app/coverage/page.tsx`** — rewritten to match the brief: eyebrow "Evidence
  & coverage", title "What the dataset can support", four headline metrics
  (coded events, registered sources, primary-source share, framing-anchor
  coverage), an actor table with the four requested columns (events, framing
  anchored, linked sources, primary sources), mechanism and source-confidence
  distributions as restrained CSS bars (no charting dependency), and a
  research-boundaries section (coded date window, unresolved `"Not yet coded"`
  titles, actor-coverage imbalance stated from the live top-actor share, and
  the no-synthetic-scores rule). Links to `/methodology` and `/data`. All
  numbers are computed, not hard-coded.
- **Nav / homepage / README** — moved the `Coverage` nav entry to sit
  immediately after `Compare` (`lib/site.ts`); added a third "Built to be
  cited" card on the homepage linking to `/coverage`; added `/coverage` to the
  README's guided tour and project-structure block; bumped `site.version` to
  `v0.4-coverage` and `site.lastUpdated` to `2026-09-22`, and updated the
  README status section to match.
- **Tests** — extended `tests/data.test.ts` with eleven tests covering
  `getEvidenceSummary()` per the brief (loader reconciliation, every
  jurisdiction present, jurisdiction/event-total reconciliation,
  source-confidence-total reconciliation, framing coverage computed from
  actual event IDs, canonical mechanism/confidence ordering, and the
  not-yet-coded-title list matching the literal string with no inference).
  `tests/coverage.test.ts` needed one compile-safety fix: its "every share..."
  test built its list via `Object.values(r.evidence)`, which broke once
  `evidence` gained non-`Share` fields (a number, a date-window object, a
  string array); replaced with an explicit list of the actual `Share` fields
  (same assertions, same coverage, just enumerated instead of introspected).

### Session-management note (unrelated to the data model)

This session started in an unrelated git worktree (a different repository
entirely) and was redirected here mid-session. Two environment issues surfaced
and were resolved with explicit approval before any code was touched:

- The user's global `~/.claude/settings.json` denied `Read(./coverage/**)` —
  intended for build/test-coverage output directories, but it was also
  matching this project's legitimate `app/coverage/` route, blocking every
  tool from reading or writing it. Removed that one deny entry after
  confirming a project-level allow rule alone did not unblock it.
- The session's Edit/Write tools refused to touch any file in this repository
  (treating it as "outside the isolated worktree"), even after directory
  access was granted. Bash was not subject to that guard, so every edit in
  this session was made via Bash (Python string-replacement for targeted
  edits, heredoc for the full page rewrite) rather than the Edit tool.

### Checks (run 2026-09-22, this session)

- `npm run validate` — ✓ 29 events (29 verified · 0 provisional · 1 monitored)
  · 33 framing claims · 11 materials · 8 jurisdictions · 53 sources ·
  10/10 watched sources active · 5 candidates (private). 5 pre-existing
  empty-material-scope warnings, unrelated to this session.
- `npm run typecheck` — ✓ clean.
- `npm run lint` — ✓ clean.
- `npm test` — ✓ **92/92** (11 new evidence-summary tests; 81 pre-existing).
- `npm run build` — ✓ 199 static pages, `/coverage` prerendered as static.
- Browser-verified (dev server, Chromium via the built-in browser pane):
  - `/` — updated stat strip and version footer (`v0.4-coverage`) render; new
    "See what the data can support" card links to `/coverage`; no console
    errors.
  - `/coverage` — all four headline metrics, the actor table (8 rows, every
    jurisdiction), mechanism and source-confidence bars, and the
    research-boundaries section render with live figures (e.g. primary-source
    share 70% = 37/53, framing-anchor coverage 100% = 29/29, 0 "Not yet coded"
    titles — correctly different from the brief's stale 14-event baseline,
    since this corpus has since grown to 29 events). No console errors.
  - `/methodology`, `/data` — render cleanly, no console errors.
  - 375px width — `document.documentElement.scrollWidth === clientWidth`
    (375px, no page-level horizontal overflow); only the actor table and the
    top nav scroll horizontally within their own containers, by design.
  - Keyboard navigation — Tab from page load reaches `Compare` then
    immediately `Coverage` (confirming the nav reorder); Enter activates it;
    focus ring is visible throughout.
  - Actor-route links resolve via the canonical `jurisdictionShort` map,
    including the one case where it does not match the jurisdiction id's own
    casing pattern: `/actors/gb` for the United Kingdom.

### Unresolved / judgment calls for the maintainer

- The brief's audited baseline (14 events / 15 framing / 31 sources / one
  `"Not yet coded"` title) does not describe this branch's current data —
  two later uncommitted sessions already took it to 29 / 33 / 53, and the
  `"Not yet coded"` title has since been transcribed (0 remaining). The
  dashboard reports the live numbers, as instructed, rather than the stale
  baseline; flagging the mismatch here in case the baseline was meant to
  gate scope rather than merely describe it.
- Did not touch the other already-uncommitted, untracked surfaces on this
  branch (`/search`, `/watchlist` review cycle, `/api/cite`, `/api/v1/*`
  beyond coverage, `sitemap.ts`, `robots.ts`) — out of scope for this task,
  left exactly as found.
- Removed the global `Read(./coverage/**)` deny rule from
  `~/.claude/settings.json` rather than narrowing its glob, because narrowing
  it reliably would have meant guessing at the permission engine's matching
  semantics; simple removal was verified to work. Worth a second look if the
  maintainer wants coverage-report *build output* (e.g. `nyc`/`jest`
  coverage) kept out of context again — that directory does not currently
  exist in this project.
- Not committed, pushed, merged, or deployed, per instruction.

## Previous session: 2018–2025 historical backfill (tranche 1)

Still on `frontend-strategy`, still uncommitted, still undeployed.

| | before | after |
| --- | --- | --- |
| Events | 17 | **29** |
| Framing claims | 19 | **33** |
| Sources | 40 | **53** |
| Jurisdictions | 6 | **8** |
| Materials | 11 | 11 |
| Watched sources | 8 | **10** |
| Tests | 77 | **81** |
| Static pages | 137 | **199** |

Twelve events added, every one read from its own primary this session. By actor:
China 3 (Export Control Law 2020; Decree 792 dual-use regs 2024; Decree 785 rare
earth regs 2024), US 3 (2018 list; EO 13953; 2022 list), UK 2 (2022 strategy,
withdrawn; Vision 2035), Australia 1 (CMPTI Act), Canada 1 (Critical Minerals
Strategy 2022), Japan 1 (Economic Security Promotion Act), India 1 (NCMM).

### What this tranche is actually for

It is a **framework and lineage** layer, not more of the same. Three chains now
resolve that previously did not:

- **The Chinese authority chain.** Export Control Law → Decree 792 → the
  announcements already coded. Article 1 of the ECL is the statutory original of
  the 为了维护国家安全和利益，履行防扩散等国际义务 formula that Announcement No. 46
  tracks in abbreviated form — that connection is now anchored on both records.
- **The US designation lineage.** 2018 → 2022 → 2025, coded with
  `supersededByEventId`, so the shift to element-level rare-earth resolution in
  2022 is visible as a change rather than as three unrelated notices.
- **The UK lineage.** 2022 strategy → Vision 2035, with the 2022 document's
  withdrawal (24 Nov 2025) coded rather than left implicit.

### Taxonomy change (maintainer-approved this session)

`JURISDICTIONS` gained `uk` and `india` only. **South Korea and Brazil were
deliberately not added**: no in-scope primary was verified for either, and adding
a code with no record inflates the actor count without adding evidence. Codes go
in with the first event, not before. Adding to the array forces the
`Record<JurisdictionCode, …>` label maps to be updated, so the type system, not
vigilance, is what keeps them in sync.

`site.scopeStart` moved from `"April 2025"` to `"2018"`. It renders in the header,
footer, home page, methodology and `lib/export.ts`, so the public scope claim
moved everywhere at once.

### The empty-material-scope decision

Four new records (`evt-cn-ecl-2020`, `evt-cn-decree-792-2024`, `evt-jp-espa-2022`,
`evt-in-ncmm-2025`) carry `affectedMaterialIds: []`. This is deliberate: a
framework statute names no material, and inferring one from the announcements
issued under it would put a claim in the record the source never makes. Three
things now hold that decision in place:

- the validator **warns** (not errors) on an empty scope, so it stays visible;
- the event page **says so explicitly** instead of hiding the section — an empty
  section reads as "not coded yet", which would be the wrong claim;
- two tests assert empty scope stays legal and that no material index ever lists
  a scopeless event.

The warning immediately paid for itself by surfacing `evt-ca-ica-divest-2022`,
a pre-existing record with the same shape for a *different* reason (its minerals —
lithium, cesium, tantalum — are outside the tracked set). The UI copy was
rewritten to cover both cases honestly rather than assert the wrong one.

### Truth-in-labeling: counts are now derived

The methodology page's coverage sentences had gone stale twice ("eight of the
fourteen events" while the corpus held 17). They are now computed from the data
via `getDatasetSummary()` and a per-actor tally, so they cannot drift again. The
README no longer repeats counts at all and points at `/coverage` instead.

Section indices on the event page were also hard-coded, so a record with no
related events displayed 04 then 06. They are now assigned in render order.

### Sources needing a manual spot-check

- **`src-legislation-au-cmpti-2025`** — the Register's `/text` HTML view is a JS
  shell that serves no provisions to an automated client. Schedule 2 was read
  from the authorised PDF and the metadata from the Register's API; both routes
  are recorded in the source notes. Re-verify against those, not the page.
- **`src-egov-jp-espa-2022`** — same shape: the page URL is a JS shell, the text
  came from the e-Gov API. No official English exists for this Act, so the
  English title and the Article 1 rendering are the project's own.
- **`src-nrcan-cms-2022`** — the release announces the Strategy but is not the
  Strategy. The 31-mineral list was not machine-read, so material scope is coded
  only to minerals the release itself names.
- **`src-pib-ncmm-2025`** — headline and body state the outlay differently
  (Rs.34,300 crore vs Rs.16,300 crore + Rs.18,000 crore expected PSU investment).
  The record codes the body figures and says why on its face.
- **`src-gov-uk-cms-2025`** — material scope taken from the strategy's own
  support-eligibility table, not from a restatement of the statutory list.
- The three new Federal Register sources 302 automated clients to the unblock
  page, as the existing ones do. `npm run check:links` was run this session:
  53 sources, 45 ok, 8 redirect, **0 dead, 0 blocked**.

---

## Previous session: augmentation (corpus expansion, citation, search, coverage, API)

## Branch

`frontend-strategy`. Nothing has been pushed, merged, or deployed.

**The working tree is dirty and none of the work below is committed.** Committing
needs maintainer approval, so it has not happened.

## ⚠️ Data-loss incident and recovery — read this first

Partway through this session `git checkout` was run on five `data/seed/*` paths to
undo a half-applied change. That command discards *all* uncommitted working-tree
edits on those paths, so it also destroyed the prior session's uncommitted
evidentiary-layer work. `.next` (permission-denied), VS Code local history
(nothing for this project), APFS snapshots (none) and session transcripts
(truncated) all failed as recovery routes.

Everything was reconstructed and the diff against HEAD was confirmed to match the
pre-incident shape exactly (events 154 / framing 16 / materials 2 / sources 60
changed lines). Specifically:

- `events.json` — restored byte-for-byte from a `/tmp` copy taken minutes earlier.
- `sources.json` — 5 lost records identified by their dangling ids and **rebuilt
  by re-fetching and re-reading each primary**, not restored from memory:
  `src-mofcom-46`, `src-mofcom-61`, `src-mofcom-72`,
  `src-dod-mp-transaction-agreement-2025`, `src-osc-mp-loan-2025`.
- `framing.json` — two re-anchorings restored after re-verifying both MOFCOM
  primaries (see the truth-in-labeling note below).
- `materials.json` — the single lost line was `graphite.eventIds` missing
  `evt-cn-us-ban-2024`; the validator named it exactly, so recovery was
  deterministic.
- `jurisdictions.json` — no loss (it had no uncommitted changes).

**Lesson now enforced by habit, not tooling:** back seed files up before any
destructive git operation. Consider a pre-commit or `make` guard.

### Truth-in-labeling corrections recovered and re-verified

Both are cases where a coded quote did not match the primary. Both were
re-confirmed against MOFCOM this session:

- `fc-china-oct-natsec` (Announcement No. 61) — coded 为了维护国家安全和国家利益,
  which **does not appear** in the announcement. Correct text: 为维护国家安全和利益.
  The announcement carries no 防扩散 limb, so national security only is coded.
- `fc-cn-us-ban-natsec` (Announcement No. 46) — coded from a CSET translation as
  为了维护国家安全和利益，履行防扩散等国际义务. Primary reads
  为维护国家安全和利益、履行防扩散等国际义务 (no 了, enumeration comma). The English
  now carries 等国际义务, which the previous rendering dropped. Re-anchored from the
  CSET translation to the primary.

## Corpus: 14 → 17 events

| | before | after |
| --- | --- | --- |
| Events | 14 | **17** |
| Framing claims | 15 | **19** |
| Sources | 36 | **40** |
| China share | 8/14 (57%) | **8/17 (47%)** |
| Monitored records | 0 | **1** |

### Promoted (maintainer-approved)

`evt-jp-jogmec-lofdal-2026` — JOGMEC / Toyota Tsusho investment in the Lofdal
heavy-rare-earth project, Namibia. The corpus's **first `intakeMode: "monitored"`
record**. Both language editions were re-fetched and read in full before the merge.
Two open questions were resolved at promotion:

- `offtake_agreement` **dropped** — the release describes an equity investment
  (出資) only, and coding an offtake would infer legal effect beyond the text.
- the `economic_security` anchor **dropped** — verified against the Japanese
  primary that this sentence is Toyota Tsusho's, not JOGMEC's. Framing claims
  record the government's official presentation, so actor `japan` may not be
  anchored to a corporate voice in a joint release.

### Added (researched and verified this session)

Both read in full from the Federal Register's own full-text endpoint (the FR HTML
pages 302 automated clients to an unblock page; the API and `full_text/text`
endpoints do not):

- `evt-us-eo-14241-2025` — EO 14241, *Immediate Measures To Increase American
  Mineral Production*. 90 FR 13673, signed 2025-03-20. Included as a foundational
  instrument (eleven days before the April 2025 scope start) because the later US
  measures build on its definitions and its NEDC machinery.
- `evt-us-eo-14272-2025` — EO 14272, *Ensuring National Security and Economic
  Resilience Through Section 232 Actions on Processed Critical Minerals and
  Derivative Products*. 90 FR 16437, signed 2025-04-15. Coded `trade_action`, with
  the significance note stating plainly that the operative effect is an
  investigation, not a restriction.

Three framing claims added, all verbatim English from the orders themselves.
Neither order names China, so no `leverage_retaliation` is coded — "hostile
foreign powers" is the government's own formulation and the tracker does not
resolve it to a country the text leaves unnamed.

## New platform surfaces

Build is **137 static pages / 60 prerendered routes**, up from 51 pages.

- **Search** (`/search`, `lib/search.ts`, `components/search-explorer.tsx`) — one
  index across all six record types including original-language text (searching
  稀土 works). Matching is exact substring, deliberately not fuzzy: in a legal
  corpus "No. 61" and "No. 62" are different instruments. Deep-linkable via `?q=`
  and `?kind=`, read after mount so the page still prerenders.
- **Citation export** (`lib/citation.ts`, `/api/cite/{bibtex,ris,csl}` whole-corpus
  and per-event) — BibTeX, RIS and CSL-JSON, plus a copy block on every event page.
  The design point: a record citation names this project as publisher of the
  *record*, never as author of the instrument, and every export carries the primary
  URLs alongside so the government's own text stays one click away.
- **Coverage dashboard** (`/coverage`, `lib/coverage.ts`, `/api/v1/coverage`) —
  counts, never scores. Every share carries its denominator; a zero denominator
  returns `null` rather than 0, because "nothing to measure" and "none qualified"
  are different statements. A test asserts no `score`/`grade`/`rating` field can
  creep in.
- **Versioned API** (`/api/v1/*`) — events, single event (with its framing and
  sources joined), materials, actors, framing, sources, watchlist, coverage.
- **Discovery** — `sitemap.xml`, `robots.txt`, schema.org `Dataset` on the home
  page and `Legislation` per event, where `creator` is the issuing government and
  `publisher` is this project.

## Validator / test change worth reviewing

`scripts/validate-data.ts` required `lifecycle.publishedAt` on every monitored
record, but `data/candidates/README.md` says publishedAt is the **deploy** date and
must stay null through promotion. Those two rules cannot both hold for a promoted,
not-yet-deployed record — which is exactly what the Lofdal record now is.

Resolved in favour of the README: `publishedAt` is required only once
`site.monitoringStartedAt` is set (it warns if set while that is null, since they
ship in the same release). Two tests were rewritten to match, and one that asserted
`monitored.length === 0` was replaced — that was a snapshot of the old world, not
an invariant. The real invariant, still enforced, is that no timeliness figure is
computed while `monitoringStartedAt` is null.

## Checks

All run 2026-08-12 after the final edit:

- `npm run validate` — ✓ 17 events (17 verified · 0 provisional · 1 monitored) ·
  19 framing claims · 11 materials · 6 jurisdictions · 40 sources ·
  8/8 watched sources active · 5 candidates (private)
- `npm run typecheck` — ✓ clean
- `npm run lint` — ✓ clean
- `npm test` — ✓ **77/77** (was 43 at session start)
- `npm run build` — ✓ 137 static pages
- Browser-verified: `/coverage` metrics render with denominators; `/search`
  returns 4 results for 稀土 across three record types; `/api/v1/coverage`,
  `/api/v1/events/[id]` and `/api/cite/bibtex/[id]` all serve correctly; event
  JSON-LD carries government-as-creator; no console errors; no horizontal overflow
  at 375px, with the coverage table scrolling inside its own container.
- `npm run check:links` — **not run.** 4 new source URLs are unchecked by the
  checker, though each was fetched directly this session.

## Unresolved issues

- **`war.gov` blocks automated clients (403).** `src-osc-mp-loan-2025` therefore
  has an explicit access caveat in its notes: existence, headline, issuing office
  and date were confirmed from the OSC's own listing at cto.mil, but **the body
  text has never been machine-read**. Spot-check it in a browser before relying on
  it for any further field.
- **`verificationStatus` still has no UI.** All 17 records are `verified`, so a
  badge on every one would be decoration. It earns a surface when the first
  `provisional` record lands.
- **The watchlist is a public promise with no fulfilment yet.** All 8 entries still
  read "No published review cycle yet".
- Japan ESPA and Decree 785 candidates remain unverified drafts.
- `src-usgs-news-2025` / `src-fedreg-usgs-2025` still want a manual browser check.
- Browse-level framing chips still absent from `/compare` and the profile-page
  event lists.

### Design/methodology points for maintainer judgment

- **EO 14241 sits eleven days outside the stated April 2025 scope start.** It is
  included under the "plus a few foundational instruments" clause and flagged as
  such in its own significance note. If you disagree, it is one record to remove.
- **Material scope on the two EOs is wide** (10 and 11 materials) because both
  orders operate by reference to the whole USGS critical-minerals list rather than
  naming elements. That is faithful to the text but makes those events appear on
  many material pages; consider whether list-wide instruments deserve a different
  treatment from element-specific ones.
- **Search ships the whole index to the client.** Affordable only because the
  corpus is bounded, which is itself a project rule. If the corpus ever outgrows
  that, search needs rethinking before it needs optimising.

## Next recommended task

Two candidates, in order:

1. **Expand the material set.** This is now the binding constraint, not event
   count. Several coded instruments name minerals with no `Material` record —
   lithium, cobalt, nickel, PGMs — so the Australian tax incentive and the UK and
   Canadian lists display a narrower scope on site than their text carries. Each
   new material needs real research (`statusSummary`, `chinaPositionNote`,
   `diversificationNote`, downstream industries), so this is a research tranche,
   not a data-entry one.
2. **Run the first watchlist review cycle** on the 10 sources, set
   `lastCheckedAt`, and let what it turns up become the next monitored records.
   That is what unlocks `site.monitoringStartedAt` and, at five monitored records,
   the first honest timeliness figure — the one number on `/coverage` that still
   says "not computable".

South Korea and Brazil remain unstarted by choice; see the taxonomy note above.
