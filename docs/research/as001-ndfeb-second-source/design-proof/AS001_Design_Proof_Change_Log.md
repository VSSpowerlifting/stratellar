# AS001 reader design proof: change log

Private design proof for Ben's review. It is not published, committed or approved.

## What this proof is

- **Source.** `AS001_Decision_Memo.md` at local commit `7a9335e` (research draft 0.5.3, approved by Ben on 30 November 2026). The build reads the memo, claim register and source register at that commit. Before it renders, it asserts two things. Every sentence reused verbatim on the executive pages must be found in the memo. Every supporting-analysis edit must match memo text exactly once. Deliberate departures on the executive pages are listed in rows E1–E8 below.
- **Audit copy unchanged.** This pass did not modify `AS001_Decision_Memo.md`, `AS001_Claim_Register.csv`, `AS001_Source_Register.csv`, `AS001_Review_Record.md` or `output/AS001_Decision_Memo.pdf`. Commit `7a9335e` remains the approved research record. Nothing was committed, pushed or published.
- **Files.** `build_proof.py` assembles the executive pages and converts the supporting analysis. `reader_edits.py` holds the supporting-analysis edits, `sources.py` the short source names, and `proof.css` the layout. Running `python3 -I build_proof.py` rebuilds `AS001_Design_Proof.html` and `.pdf` and writes `edit_log.tsv`. Running `make_change_log.py` regenerates the tables in this log.

## Design

- **Page 1.** A Seam band (#0d211d) carries:
  - the official reversed horizontal lockup with the descriptor (`brand/logo/stratellar-lockup-horizontal-descriptor-reversed.svg`, 0.547 in high);
  - a Malachite Light kicker;
  - the Spectral title "Qualifying a second source for traction magnets" and the subtitle "Narva and Sumter";
  - one strata edge along the band's foot, ported from `strataBand` in `scripts/brand/build-brand-assets.mjs`, with the marker colour from the `documentCover` template.

  The Spectral headline and the recommendation follow immediately below the band. Narva and Sumter then sit in equal columns under the same three headings: Evidence, Remaining uncertainty and First supplier request. The headings align across the two columns.
- **Page 2.** The page is headed "The qualification decision". 31 March 2027 is set in Archivo Medium at 30 pt and labelled "Stop date in the illustrative sourcing scenario", with its derivation beside it. A not-to-scale sequence of five dates follows, then the memo's sections "What would justify qualification money", "Narva and Sumter at 29 November 2026" (the comparison table) and "Trade conditions on either route". Each block ends with its own Sources line.
- **Running pages.** A warm plaster ground (#f6f5f1) is used throughout. The running head has "Stratellar" at left and the title at right; the running foot has the evidence cutoff and the page number. A 0.72 pt hairline with a registration tick marks each section head.
- **Supporting analysis and appendix.** Sections have descriptive Archivo headings, and table header rows repeat across pages. Sources lines are kept with their paragraphs and do not split across pages. The closing Sources list gives each source once: short name (linked), issuer, document date, and the claim IDs that cite it.
- **Type and colour.** Archivo is used for text, labels, dates and figures. Spectral Regular is used for the title, the subtitle, the page-1 headline and the page heads. Links are Malachite (#1f5c4d), underlined and set in medium weight. Labels are sentence case at medium weight. The proof uses hairline rules and no gradients, shadows or tinted cards.

## How the executive pages were assembled

The executive pages reuse the memo's sentences verbatim, rearranged into the layout above. Each departure from verbatim text is listed below and is also written to `edit_log.tsv` by the build.

| # | Reason | Approved memo (7a9335e) | Reader proof |
| --- | --- | --- | --- |
| E1 | Page 1: the memo's request paragraph is split into evidence, uncertainty and request; the concessive clause becomes a full sentence and Stratellar's judgment is kept out of the Evidence block. | Narva is the more advanced plant. Neo reported ... customer, although no certificate or PPAP record appears in the documents reviewed. | Evidence: “Neo reported ... customer.” Remaining uncertainty opens: “No certificate or PPAP record appears in the documents reviewed.” “Narva is the more advanced plant.” moves to the request box. |
| E2 | Page 1: Sumter's facts and its request are shown separately, so the reason is restated as a pointer. | Continuity comes first because e-VAC is in arbitration with the customer ... purported termination. | Continuity comes first because of the arbitration and forbearance above. (request box; the arbitration and forbearance facts stay verbatim under Remaining uncertainty) |
| E3 | Page 1: keeps the reason with the request it supports. | Capacity has to be in writing because Energy Fuels' 13 October 8-K gives no tonnage ... | Same sentence, moved from the facts to the Sumter request box with its source (S12). |
| E4 | Page 1: the recommendation's last sentence is shortened; the full derivation is kept verbatim beside the stop date on page 2. | The date follows from an illustrative need date of 1 October 2028 and an assumed 18 months from sample start to approved serial supply, which puts the latest viable sample start at 1 April 2027 (see "Timing from an illustrative 2028 need date"). | The date follows from an illustrative 1 October 2028 need date and an assumed 18-month lead time (page 2). |
| E5 | Page 2: 'which sets the stop date of 31 March 2027' dropped because the date is displayed directly above. | which puts the latest viable sample start at 1 April 2027 (see "Timing from an illustrative 2028 need date"). The qualification-spend decision and the slot confirmation have to come before that date, which sets the stop date of 31 March 2027, and diligence answers have to arrive before the decision. | which puts the latest viable sample start at 1 April 2027 (see “Timing from an illustrative 2028 need date”). The qualification-spend decision and the slot confirmation have to come before that date, and diligence answers have to arrive before the decision. |
| E6 | Pages 1-2: citations sit with the claims they support. | Evidence: [N01] / [B15] / ... (one list per paragraph) | Sources lines under each block, with short source names; every claim ID kept. |
| E7 | Page 1 footer: replaces the memo preamble's 'The source checks listed below remain open.' | (no page-1 pointer) | Open source checks are listed in the notes. |
| E8 | Reader title, subtitle and kicker set by the design brief. | Stratellar AS001 Decision Memo (internal draft) | Qualifying a second source for traction magnets / Narva and Sumter / Strategy & Finance · Research memo |

## Internal material removed from the reader copy

- **Title.** "Stratellar AS001 Decision Memo (internal draft)" is replaced by the reader title.
- **The memo's opening paragraph** (approval history for drafts 0.5.1–0.5.3, "The source checks listed below remain open.", "Product ID AS001 is provisional.", and the pointer to "Notation, holds, and verification"). The proof keeps the hypothetical decision-maker sentence verbatim on page 1. The page-1 footer says "Open source checks are listed in the notes."
- **Internal file paths, record IDs, review codes (F4-B3, F4-B4) and mandate letters/option numbers** are replaced by descriptions in the supporting analysis (table below).
- **Three bullets from the notation section**: Removed wording, Four-layer map and Verification (listed at the end). The Verification bullet's counts of cited and single-reading claims are carried into the "Decision-critical claims resting on one reading" bullet.

The proof keeps the evidence cutoff (29 November 2026), the hypothetical buyer, the illustrative 1 October 2028 need date and 18-month lead time, and every uncertainty the recommendation depends on. That includes:

- the single-reading claims the decision depends on;
- the unconfirmed trade readings;
- unreviewed translations;
- items held out of the analysis;
- open conflicts;
- unchecked trade questions.

## Independent review and what changed

An independent review workflow compared the proof with the approved memo and the house style. It confirmed 42 findings, and they were addressed as follows:

- **Restored meaning.**
  - The decision-critical scope of the single-reading list and its count.
  - The single automated reading of MOFCOM No. 61 and the open person check.
  - The illustrative qualifier on the page-1 date.
  - "Human-reviewed 17 October 2026" on the Narva tracker record.
  - Stratellar's authorship of the JTF reconciliation.
- **Fragments and attribution.**
  - The memo's concessive clause on Narva is now a full sentence.
  - Stratellar's judgment that Narva is the more advanced plant moved out of the Evidence block.
  - The Sumter capacity sentence moved to the request with its source (S12).
  - The Sumter subtitle now reads "e-VAC Magnetics and VAC".
- **Typography.**
  - The stop date and the plant and section heads are set in Archivo.
  - Labels are medium weight in Malachite Deep, and the kicker has no tracking.
  - Non-breaking spaces are used in dates and in "No. N".
  - "limb 一（二）" and "e-VAC" do not break across lines.
  - Source names and claim IDs do not wrap mid-name.
  - Rules are 0.75 pt, and the running head and foot were restyled.
- **Layout.**
  - The plant rows use a subgrid so the three headings align across the columns.
  - The date sequence is labelled "not to scale".
  - Sources lines are kept with their paragraphs.
  - The Sources list marks memo-linked sources without a claim ID as "Cited in text".

## Decisions for the editor

These were left as they are. Each is a one-line change if Ben prefers otherwise.

1. **Margins.** The side margins are 0.75 in, not the 0.9 in of the longer editions; this keeps the executive section to two pages.
2. **Comparison table citations.** The page-2 comparison table has no per-cell citations, as in the memo. The facts it summarises are cited in the supporting sections.
3. **CJK glyphs.** The three Chinese limb labels (一（一）, 一（二）, 一（三）) fall back to Hiragino Sans GB. Chrome embeds that face as a Type 3 font on pages 6 and 13, according to `pdffonts`. No CJK face is approved in the brand system.
4. **Strata edge.** `brand/` has no standalone strata SVG; the graphic appears only inside the template files. The edge is therefore drawn by a port of the `strataBand` generator in `scripts/brand/build-brand-assets.mjs`, which reproduces the generator's geometry at 8.5 × 0.30 in. Its marker uses Malachite (#1f5c4d), following the `documentCover` template, while brand rule 2 calls for Malachite Light on Seam. Switching the marker colour is a single value.
5. **Running head.** The running head uses the word "Stratellar" in Archivo rather than a small lockup. The lockup appears once, on page 1.
6. **Spectral sizes.** The page-1 headline (14.5 pt) and subtitle (16 pt) use Spectral below the 28 pt display floor in the design system, as the brief asked for a Spectral title hierarchy on a Letter memo.
7. **Four-layer map.** The Four-layer map bullet was removed as internal scaffolding. It can be restored verbatim.

## Verification of this build

- 15 pages, US Letter. The executive section is pages 1–2, "Supporting analysis" opens page 3, and the Sources list is on pages 14–15.
- **Links.** 268 link annotations go to 58 unique URLs. Every URL is in `AS001_Source_Register.csv`, every URL linked in the memo is linked in the proof, and the proof links no URL the memo does not. So each link goes to the target the approved memo cites.
- **Link liveness (checked 30 November 2026).** All 58 URLs were fetched.
  - 43 returned HTTP 200 to a scripted request.
  - The 13 SEC EDGAR URLs return 403 to scripted requests, which SEC blocks. Each loaded with 200 in a browser.
  - The two EUR-Lex URLs return 202 to scripted requests. Both loaded in a browser: the 2024/1252 HTML text, and the 2026/1455 PDF as application/pdf.
- **Claim IDs.** All 129 claim IDs cited in the memo appear in the proof except SX16, which the memo cites only inside the removed Verification bullet. Its source, the Energy Fuels presentation of 23 June 2026, remains in the Sources list as cited in text.
- **Numbers and dates.** Every number in the proof text appears in the memo. The only exception is "27", from the source register's document date "27 Nov 2026" in the Sources list. In the other direction, every memo number absent from the proof traces to deliberately removed text: the draft numbers 0.5, 0.5.1, 0.5.2 and 0.5.3 (approval paragraph), 184 (Verification bullet) and 99.3 (Removed-wording bullet).
- **Internal-material sweep.** The proof text was searched for "AS001", "draft", "0.5", "verifier", "agent", "pass", ".md", ".csv", "docs/", "F4-B", "fin-", "mil-" and backticks, with no hits. The only hits for "round" are content ("rounding"; the CRMA Strategic Project round). The PDF title is "Qualifying a second source for traction magnets: Narva and Sumter (design proof)".
- **Fonts.** Spectral Regular and Archivo Regular, Medium and SemiBold are embedded as CID TrueType subsets. Hiragino Sans GB is embedded as Type 3 (see editor decision 3).
- **Visual check.** Every page was rendered and inspected at 70 dpi. The page-1 footer fits, page 2 ends with its Sources line, and table header rows repeat. No Sources line or table row splits across a page.

## Text edits in the supporting analysis

Each edit below is asserted by the build to match the approved memo exactly once. Every other sentence of the supporting analysis is reproduced from the memo unchanged.

| # | Reason | Approved memo (7a9335e) | Reader proof |
| --- | --- | --- | --- |
| 1 | Internal record ID replaced with a description. | / Stratellar record `mil-ee-neo-narva-commercial-production-reported-2026` (human-reviewed 17 October 2026) | / Stratellar tracker record on Narva's reported commercial production (human-reviewed 17 October 2026) |
| 2 | Internal review code replaced with a description. | and Stratellar's F4-B3 review leaves open whether | and a Stratellar reconciliation of Neo's reported JTF grant amounts leaves open whether |
| 3 | Internal file path replaced with a description. | / F4-B3 review (`docs/research/f4-b3-neo-estonia-grant-reconciliation-2026-10-09.md`) | / Stratellar reconciliation of Neo's reported JTF grant amounts (9 October 2026) |
| 4 | Internal review code removed. | according to Stratellar's F4-B4 review of Estonian government records | according to a Stratellar review of Estonian government records |
| 5 | Internal file path and record ID replaced with descriptions. | Evidence: F4-B4 review (`docs/research/f4-b4-neo-narva-grantee-identity-2026-10-09.md`) and Stratellar record `fin-eu-jtf-2025-neo-magnet-project` / | Evidence: Stratellar review of Estonian government records (9 October 2026) and Stratellar tracker record on the JTF grant / |
| 6 | Internal mandate test letters and option numbers removed; the options are stated directly. | ### Mandate tests, options, and hypotheses ⏎ The mandate's four tests map onto the sections above: test A is qualified product and deliveries, test B the capacity a new buyer could obtain, test C heavy rare earths and Chinese export controls, and test D financing and schedule. Of the mandate's four options, qualification money for Narva corresponds to option 1 and for Sumter to option 2. If both plants clear the conditions, the team can qualify both and award on results (option 3), at the cost of running two qualifications in parallel. If neither clears them by 31 March 2027, the team stays with the incumbent and monitors the triggers (option 4). | ### Options and the hypotheses tested ⏎ Qualification money can go to Narva, to Sumter, or to both. If both plants clear the conditions, the team can qualify both and award on results, at the cost of running two qualifications in parallel. If neither clears them by 31 March 2027, the team stays with the incumbent and monitors the triggers. |
| 7 | Column label made reader-facing. | \| Branch \| Hypothesis \| Finding \| Basis \| | \| Test \| Hypothesis \| Finding \| Basis \| |
| 8 | Mandate branch label made descriptive. | \| Mechanism \| Public support | \| Funding and access \| Public support |
| 9 | Mandate letter replaced with the test's name. | \| A \| Narva has delivered | \| Qualified product \| Narva has delivered |
| 10 | Mandate letter replaced with the test's name. | \| B \| Both plants' | \| Capacity \| Both plants' |
| 11 | Mandate letter replaced with the test's name. | \| C \| Sumter's supply | \| Heavy rare earths and controls \| Sumter's supply |
| 12 | Mandate letter replaced with the test's name. | \| D \| Narva's Phase 1B | \| Financing and schedule \| Narva's Phase 1B |
| 13 | Mandate letter replaced with the test's name. | \| E \| Stillwater's | \| Stillwater \| Stillwater's |
| 14 | Mandate letter replaced. | Anchor commitment is consistent at both plants (test B). | Anchor commitment is consistent at both plants (see the capacity row). |
| 15 | Heading made reader-facing. | ### Notation, holds, and verification | ### Notation, open questions, and limits |
| 16 | Internal file name removed. | the full quote, locator, and verification status for each ID are in `AS001_Claim_Register.csv`. | the full quote, locator, and verification status for each ID are kept in Stratellar's claim register. |
| 17 | Internal status word explained. | which is held ([S11] | which is held out of the analysis ([S11] |
| 18 | Reviewer instruction turned into a statement of the uncertainty. | - **Trade readings for a person to check.** MOFCOM No. 61 Annex 1 | - **Trade readings not yet confirmed by a person.** MOFCOM No. 61 Annex 1 |
| 19 | File-format detail simplified; the single automated reading and the open person check are kept. | was read by one automated pass from a converted .wps file. A person should confirm that | was read once, by automated means, from a converted copy of the file. A person should confirm that |
| 20 | Pass count removed. | was read from a page image by two automated passes and has not been checked by a person. | was read from a page image by automated means and has not been checked by a person. |
| 21 | Internal provenance code removed. | are Stratellar's own translations (`self` provenance) and have not been reviewed by a person. | are Stratellar's own translations and have not been reviewed by a person. |
| 22 | Internal review code replaced. | the memo names the JTF beneficiary from the F4-B4 review and takes | the memo names the JTF beneficiary from a Stratellar review of Estonian government records and takes |
| 23 | Internal review code replaced. | F4-B3 leaves open whether the difference | Stratellar's reconciliation of the reported amounts leaves open whether the difference |
| 24 | Label made reader-facing; the decision-critical scope is kept. | - **Single-reading decision-critical evidence.** | - **Decision-critical claims resting on one reading.** |
| 25 | Reviewer instruction turned into a statement of the uncertainty. | rest on one agent's reading. A person should recheck the White Mesa | rest on a single automated reading. The White Mesa |
| 26 | Sentence restructured (see next edit). | ) against Energy Fuels' Q3 2026 10-Q MD&A, and the DOE environmental assessment wording ( | ) and the DOE environmental assessment wording ( |
| 27 | Reviewer instruction turned into a statement of the uncertainty; the count of single-reading claims is carried over from the removed Verification bullet. | ) at its p. 19. | ) have not been rechecked against Energy Fuels' Q3 2026 10-Q MD&A or the assessment's p. 19. Of the 124 claims cited in this memo, 55 rest on a single reading; this list covers those the recommendation depends on. |
| 28 | Notation matched to the reader layout, where Sources lines link the source name. | Claim IDs link to the cited source; | Source names and in-text claim IDs link to the cited source; |
| 29 | Internal product wording removed. | are outside the product. The 2028 need date and the 18-month lead time are illustrative planning inputs, not findings. The product has no workbook; the derived | are outside this memo. The 2028 need date and the 18-month lead time are illustrative planning inputs, not findings. The derived |

## Bullets removed from "Notation, open questions, and limits"

- **Removed wording** (Internal record of wording removed during review.) Removed text: A retriever's note that Energy Fuels' pro forma assumes a "reasonable settlement amount" ([S22](https://www.sec.gov/Archives/edgar/data/1385849/000106299326005306/form8k.htm)) could not be found in Exhibit 99.3 by the second reader; the wording was removed from [F02](https://www.sec.gov/Archives/edgar/data/1385849/000106299326005306/form8k.htm) and the memo does not use it.

- **Four-layer map** (Internal analytical scaffolding.) Removed text: Policy: Chinese export controls (Nos. 18 and 61), US and EU tariffs, DFARS, CRMA. Capital: JTF, Innovation Fund, EDC loan; §48C, MCEIP, Sumter's forbearance, comfort letters, and the Energy Fuels merger. Execution: qualification, yield, Phase 1B, the Sumter 4,000 t step, and heavy rare-earth supply. Commercial: awards, the Bosch reservation, the disputed offtake, and a new buyer's sample slot, reservation, and allocation. Links tested: policy to capital (grants and credits tied to the plants; §48C proceeds partly applied to parent debt); capital to execution (Narva in production; Sumter output with an issuer grade statement but no confirmed programme qualification); execution to commercial (anchor commitments; uncommitted capacity undisclosed). Gap: the terms on which either supplier would take a new programme.

- **Verification** (Verification counts and round narration; the claim register remains the audit copy.) Removed text: The claim register holds 184 claims from 70 sources: 124 cited in this memo, 55 kept as context, and 5 held. Of the 124 cited claims, 30 were confirmed and 25 corrected by a second automated reader, 8 were confirmed and 6 corrected in a second pass, and 55 rest on one reading: 26 found by a verifier and not re-checked, 6 read only by the lead agent ([SX13](https://www.sec.gov/Archives/edgar/data/1385849/000138584926000029/efr-20260630.htm) in round 3; [SX14](https://www.sec.gov/Archives/edgar/data/1385849/000106299326003385/form8k.htm) and [SX15](https://www.sec.gov/Archives/edgar/data/1385849/000106299326003385/form8k.htm) in draft 0.5; [SX16](https://filecache.investorroom.com/mr5ircnw_energyfuels/1467/Investor_Presentation_Jun-2026.pdf), [FX12](https://www.mofcom.gov.cn/zcfb/blgg/art/2025/art_2ec8b9f2c6404a56b311abc82d87f486.html), and [PX13](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AL_202601455) in draft 0.5.1), and 23 others. S03's claim text was rewritten in draft 0.5 and its quote re-read against a local copy of the release. Every single-reading claim the judgment depends on is listed above. Review findings and their dispositions are in `AS001_Review_Record.md`.
