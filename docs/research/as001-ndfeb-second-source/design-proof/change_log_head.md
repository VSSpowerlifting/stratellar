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

{EXEC_TABLE}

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
