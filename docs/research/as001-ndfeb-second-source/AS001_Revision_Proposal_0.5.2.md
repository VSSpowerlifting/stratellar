# AS001 draft 0.5.2: proposed corrections for sign-off

**Status: proposal only. The committed draft 0.5.1 (commit dba87dd) is unchanged.** Nothing here is applied, committed, pushed or published until Ben approves it.

## What changes and why

The approved 0.5.1 text has two passages that contradict its own registers, and a third that the first two depend on:

1. **Europe paragraph.** It said Regulation (EU) 2026/1455's content, origin rules and publication date "were not retrieved". Draft 0.5.1 had already added PX13, which cites the Regulation itself.
2. **Verification bullet.** It gave the draft 0.5 counts (181 claims, 67 sources, 121 cited, 52 single readings) and a handoff note about 0.5.1.
3. **Single-reading list in the holds.** It left out FX12 and PX13, so the sentence "Every single-reading claim the judgment depends on is listed above" was false.

Four independent AI reviewers checked the first draft of these corrections: legal source, legal precision, register consistency, and editorial and governance. Their findings changed the proposal in five ways:

- **CD01100 is a footnote, not a condition (correction to approved wording).** The lead checked this directly. On the TARIC page for the US preference (measure 4227915, the same measure on all 15 saved subcode pages), CD01100 is a footnote link whose text restates Article 6. The measure's conditions page ([TARIC conditions, measure 4227915](https://ec.europa.eu/taxation_customs/dds2/taric/measures_conditions.jsp?MeasureSid=4227915&Lang=en&SimDate=20261129)) lists B1, presentation of document U190 ("Proof of origin established in accordance with Article 6 of Regulation (EU) 2026/1455"), which applies the 0% duty, and B9, no presentation, which makes the measure not applicable. The approved text's "with condition CD01100" and "the proof the condition requires" are corrected, and so are the PX12 and PX13 register notes.
- **Suspension powers.** The text now gives both routes, checked against the Regulation: Article 3, which allows suspension in whole or in part by implementing act, including where the United States fails to implement the 21 August 2025 Joint Statement or otherwise undermines its objectives; and Article 4, a safeguard against serious injury to Union industry. The Article 3(2) steel and aluminium trigger covers only CN chapters 72, 73 and 76, so it is left out.
- **The header ties the approval to 0.5.1.** The first draft's "Ben approved the research draft" could be read as approval of 0.5.2. Until he signs, the header says 0.5.2 "awaits Ben's approval". On sign-off, that clause becomes "Ben approved it on [date]".
- **"Lead analyst" becomes "lead agent".** All six lead-only readings were made by the lead AI agent, and "analyst" could be read as a person.
- **Smaller fixes.** "Those rules" becomes "the non-preferential rules". Serial commas are added. The Regulation is named once at first mention. The paragraph is split before the fallback-duty sentences. A stray comma in the June row's EU duty cell is removed.

The recommendation, the holds and the register counts (184 claims, 70 sources, 124 cited, 55 single readings, 6 of them lead-only) are unchanged.

## Required and optional

- **Required** (the approved text is wrong or contradicts its registers without them): A, the header; B and B′, the Europe paragraph and evidence line, including the CD01100 → U190 correction; C, the single-reading list; D, the Verification bullet, including "lead agent"; and the matching PX12, PX13 and review-record changes.
- **Optional** (presentation only; any of them can be dropped): B″, splitting the Europe paragraph; G, the stray comma in the June row; and the CJK font change in the renderer. Dropping B″ or G changes only the layout of page 9 or page 3 (the June table), and the page markers would need re-checking.

## One decision on PX12 and PX13 status

A reviewer agent checking the proposed wording read the Regulation (via the Publications Office Cellar) and the TARIC conditions page. The draft treats that as a review of the memo text, not a register re-check.

- **Keep the statuses (as drafted).** PX12 stays "found by verifier, not independently re-checked" and PX13 stays "lead reading, not independently re-checked". Their notes say the 0.5.2 review was not a re-check. The counts stay at 69 second readings and 55 single, 6 of them lead-only.
- **Or reclassify both as second-pass confirmed.** The counts become 71 second readings and 53 single: 25 verifier-found, 5 lead-only and 23 other. PX12 and PX13 would leave the single-reading list, and the Verification bullet and the review record's Evidence gate would change to match. A person's re-reading would still be pending.

## Files in the proposal

| File | Change | Draft copy |
| --- | --- | --- |
| `AS001_Decision_Memo.md` | 11 text edits (appendix) | `SCRATCH/AS001_Decision_Memo.md` |
| `AS001_Claim_Register.csv` | PX12 and PX13: claim, locator and notes (U190; Article 4). No other row changes; statuses unchanged (see the decision above). | `SCRATCH/AS001_Claim_Register.csv` |
| `AS001_Review_Record.md` | Files line; round 6 row; Evidence-gate sentence; 0.5.1 flagged passages marked as corrected; PX12/PX13 recheck item; new "Draft 0.5.2 changes" section (approval recorded there when given) | `SCRATCH/AS001_Review_Record.md` |
| `tools/render_pdf.py` | Version string 0.5.1 → 0.5.2 (header and PDF subject). CJK font: Arial Unicode → Heiti SC Light, because the house style does not accept Arial. | `SCRATCH/tools/render_pdf.py` (its `ROOT` is hard-coded for the scratch run; it reverts to `Path(__file__).resolve().parents[4]` when applied) |
| `output/AS001_Decision_Memo.pdf` | Re-rendered | Preview: `SCRATCH/AS001_Decision_Memo_0.5.2_preview.pdf` |
| `PROJECT_STATE.md` | AS001 entry: draft 0.5.2 approved and committed | Written at apply time |

`SCRATCH` = `/private/tmp/claude-501/-Users-benjaminyang-strategic-materials-policy-tracker--claude-worktrees-stratellar-research-inventory-bc10b7/e67a57a1-2e54-4cbc-9d31-9d8c0a39c14d/scratchpad/rev052`. The scratchpad can be cleared on reboot. Appendices A to C hold every memo, register and review-record change word for word, so the change can be re-applied without the scratchpad.

## Preview checks (29 November 2026)

- 14 letter pages. The executive memo is on pages 1–2 and the supporting material starts on page 3; the renderer's page-marker assertion passes.
- Fonts embedded: Archivo Regular, Medium and SemiBold; Spectral Regular; STHeitiSC-Light (CJK limb labels on pages 7 and 13, checked visually).
- The new PX13, FX12 and SX16 citations render as working links.
- The 15 saved TARIC frames behind "all 15 subcodes" are distinct files, one per subcode in PX12's locator, and each carries US measure 4227915. The header reads "Internal draft 0.5.2". The Europe change is on page 9.
- Not checked: a person's reading of the Regulation and TARIC pages; whether any Article 3 or 4 suspension act was adopted after 30 June 2026 (TARIC at 29 November 2026 still shows the preference in force for 8505 11); EUR-Lex itself, which returned empty responses to automated requests (the reviewer read the same act from the Publications Office Cellar, CELEX 32026R1455).

## Found but not changed

- The review record's recheck list says the FX11 `.wps` attachment "could not be parsed", but FX11's register note says Annex 1 was read on the second pass from a converted `.wps` file. The memo agrees with the register. This is outside the 0.5.2 scope and is left for Ben.
- The June row still cites SX16 and FX12 by descriptive link rather than by claim ID. This was inherited from the approved 0.5.1 text.

## On sign-off

1. Apply the memo edits and the register, review-record and renderer changes. Restore the renderer's `ROOT` line. Then make these approval edits by hand:
   - Memo header: "it awaits Ben's approval" → "Ben approved it on [date]".
   - Review record, status line: record the 0.5.2 approval.
   - Review record, Governance gate row: record the 0.5.2 approval.
   - Review record, round 6 row and "Draft 0.5.2 changes": "Approval. Not yet given" → the date.
2. Re-render the PDF; check the page markers, fonts and links.
3. Update PROJECT_STATE.md.
4. Make one local commit, which needs Ben's go-ahead. Leave this proposal file out of it, because it names a local scratch path. No push, PR or publication.

## Appendix A: memo edits, current and proposed

### A. header: tie the approval to 0.5.1; state what 0.5.2 changes and its status

**Current (0.5.1):**

> Draft 0.5.1 records Ben's approval of the research draft on 29 November 2026 and corrects the June comparison's source citations. The source checks listed below remain open.

**Proposed (0.5.2):**

> Ben approved research draft 0.5.1, which corrected the June comparison's source citations, on 29 November 2026. Draft 0.5.2 brings the Europe paragraph, the single-reading list, and the verification counts into line with the draft 0.5.1 registers and corrects how the EU preference's proof requirement is described; it awaits Ben's approval. The source checks listed below remain open.

### B. Europe paragraph: name the Regulation once, correct CD01100 (a footnote) to document U190, add Articles 3 and 4, close the retrieved items

**Current (0.5.1):**

> in force from 1 July 2026 under legal base R1455/26 with condition CD01100, against a 2.20% third-country duty. A Sumter magnet would enter the EU duty-free only if, on the actual 2027 entry date, it falls in a covered subcode, is determined to be US-originating under the rules that apply to that preference, and carries the proof the condition requires. The content of R1455/26, its origin rules, and its publication date were not retrieved, and whether a Sumter magnet made from imported alloy flake qualifies was not checked.

**Proposed (0.5.2):**

> in force from 1 July 2026 under Regulation (EU) 2026/1455 (TARIC legal base R1455/26), against a 2.20% third-country duty. TARIC applies the 0% rate only when document U190, proof of origin established under Article 6 of the Regulation, is presented; footnote CD01100 restates that article. The Regulation, published in the Official Journal on 30 June 2026 ([PX13](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AL_202601455)), applies until 31 December 2029 and provides that origin is determined under the Union Customs Code's non-preferential origin rules until preferential rules are adopted. The Commission may suspend the preference in whole or in part by implementing act, including where the United States fails to implement the 21 August 2025 EU–US Joint Statement or otherwise undermines its objectives (Article 3), or where US-origin imports cause or threaten serious injury to EU industry (Article 4). A Sumter magnet would enter the EU duty-free only if, on the actual 2027 entry date, it falls in a covered subcode, is determined to be US-originating under the rules that apply to that preference, and is entered with that proof. What evidence customs would accept as U190 proof for a Sumter magnet, and whether a magnet made from imported alloy flake is US-originating under the non-preferential rules, were not checked.

### B'. Europe evidence line

**Current (0.5.1):**

> [PX12](https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp?Lang=en&SimDate=20261129&Area=US&Taric=8505110000) / [P22]

**Proposed (0.5.2):**

> [PX12](https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp?Lang=en&SimDate=20261129&Area=US&Taric=8505110000) / [PX13](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AL_202601455) / [P22]

### C. single-reading decision-critical list

**Current (0.5.1):**

> [FX08](https://www.sec.gov/Archives/edgar/data/1385849/000138584926000037/efr-20260930.htm), [NX09]

**Proposed (0.5.2):**

> [FX08](https://www.sec.gov/Archives/edgar/data/1385849/000138584926000037/efr-20260930.htm), [FX12](https://www.mofcom.gov.cn/zcfb/blgg/art/2025/art_2ec8b9f2c6404a56b311abc82d87f486.html), [NX09]

### C. single-reading decision-critical list (part 2)

**Current (0.5.1):**

> [PX12](https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp?Lang=en&SimDate=20261129&Area=US&Taric=8505110000), [SX04]

**Proposed (0.5.2):**

> [PX12](https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp?Lang=en&SimDate=20261129&Area=US&Taric=8505110000), [PX13](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AL_202601455), [SX04]

### D. verification bullet

**Current (0.5.1):**

> The claim register holds 181 claims from 67 sources: 121 cited in this memo, 55 kept as context, and 5 held. Of the 121 cited claims,

**Proposed (0.5.2):**

> The claim register holds 184 claims from 70 sources: 124 cited in this memo, 55 kept as context, and 5 held. Of the 124 cited claims,

### D. verification bullet (part 2)

**Current (0.5.1):**

> and 52 rest on one reading: 26 found by a verifier and not re-checked, 3 read by the lead analyst

**Proposed (0.5.2):**

> and 55 rest on one reading: 26 found by a verifier and not re-checked, 6 read only by the lead agent

### D. verification bullet (part 3)

**Current (0.5.1):**

> [SX15](https://www.sec.gov/Archives/edgar/data/1385849/000106299326003385/form8k.htm) in draft 0.5), and 23 others.

**Proposed (0.5.2):**

> [SX15](https://www.sec.gov/Archives/edgar/data/1385849/000106299326003385/form8k.htm) in draft 0.5; [SX16](https://filecache.investorroom.com/mr5ircnw_energyfuels/1467/Investor_Presentation_Jun-2026.pdf), [FX12](https://www.mofcom.gov.cn/zcfb/blgg/art/2025/art_2ec8b9f2c6404a56b311abc82d87f486.html), and [PX13](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AL_202601455) in draft 0.5.1), and 23 others.

### D. verification bullet (part 4)

**Current (0.5.1):**

> Review findings and their dispositions are in `AS001_Review_Record.md`. These counts describe the draft 0.5 registers. Draft 0.5.1 adds direct primary-source citations for the June comparison. The register and review record should carry those citations at repository handoff.

**Proposed (0.5.2):**

> Review findings and their dispositions are in `AS001_Review_Record.md`.

### B''. split the Europe paragraph before the fallback-duty sentences

**Current (0.5.1):**

> were not checked. Without the preference, the 2.20% duty applies

**Proposed (0.5.2):**

> were not checked.
>
> Without the preference, the 2.20% duty applies

### G (optional nit). June row: stray comma between subject and verb

**Current (0.5.1):**

> [Regulation (EU) 2026/1455, Article 1 and Annex I](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AL_202601455), was published on 30 June.

**Proposed (0.5.2):**

> [Regulation (EU) 2026/1455, Article 1 and Annex I](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AL_202601455) was published on 30 June.

## Appendix B: claim register changes (PX12, PX13)

### PX12 `claim`

**Current:**

> In TARIC at 29 November 2026, all 15 subcodes under CN 8505 11 carry a 0 percent tariff preference for goods of United States origin, in force from 1 July 2026 (legal base R1455/26, condition CD01100), alongside the 2.20 percent third-country duty. A Sumter magnet that qualifies as US-originating under that preference would enter the EU duty-free; whether a magnet made at Sumter from imported alloy flake meets the preference's origin and proof requirements was not checked.

**Proposed:**

> In TARIC at 29 November 2026, all 15 subcodes under CN 8505 11 carry a 0 percent tariff preference for goods of United States origin, in force from 1 July 2026 (legal base R1455/26, footnote CD01100), alongside the 2.20 percent third-country duty. The measure's conditions apply the 0 percent rate on presentation of document U190, 'Proof of origin established in accordance with Article 6 of Regulation (EU) 2026/1455'; without it the measure does not apply. A Sumter magnet that qualifies as US-originating under that preference would enter the EU duty-free; whether a magnet made at Sumter from imported alloy flake meets the preference's origin and proof requirements was not checked.

### PX12 `locator`

**Current:**

> TARIC measures_details, Area=US, SimDate=20261129, all 15 subcodes 8505 11 10 10/20/23/28/30/35/74/75/76/77/78/99 and 8505 11 90 10/74/99

**Proposed:**

> TARIC measures_details, Area=US, SimDate=20261129, all 15 subcodes 8505 11 10 10/20/23/28/30/35/74/75/76/77/78/99 and 8505 11 90 10/74/99; measure conditions for the US preference (measure SID 4227915): conditions B1 and B9, document U190

### PX12 `retriever_note`

**Current:**

> Found by the round-3 reviewer; the lead read the same line on all 15 saved subcode frames. Draft 0.5.1 retrieved R1455/26 itself (PX13): origin follows the Union Customs Code's non-preferential rules (Article 6). What condition CD01100 requires as proof at entry was not retrieved. Renewal or change of the preference after the cutoff was not checked.

**Proposed:**

> Found by the round-3 reviewer; the lead read the same line on all 15 saved subcode frames. Draft 0.5.1 retrieved R1455/26 itself (PX13): origin follows the Union Customs Code's non-preferential rules (Article 6). Draft 0.5.2: CD01100 is a measure footnote that restates Article 6 of the Regulation, not a condition. The proof requirement is in the measure's conditions (https://ec.europa.eu/taxation_customs/dds2/taric/measures_conditions.jsp?MeasureSid=4227915&Lang=en&SimDate=20261129): B1, presentation of U190, applies the duty; B9, no presentation, makes the measure not applicable. Measure 4227915 is the US preference on all 15 saved subcode frames. The lead read the conditions page on 29 November 2026, after a reviewer agent checking the proposed 0.5.2 wording pointed to it; that was a review of the memo text, not a register re-check, so the verification status is unchanged. What evidence customs would accept as U190 for a Sumter magnet was not checked. Renewal or change of the preference after the cutoff was not checked.

### PX13 `claim`

**Current:**

> Regulation (EU) 2026/1455 of 25 June 2026, published in the Official Journal on 30 June 2026, sets the Common Customs Tariff duty at 0% for goods classified under the CN codes in its Annex I and originating in the United States. Annex I lists CN Chapter 85 as a whole. The Regulation applies from 1 July 2026 until 31 December 2029 (Article 8). Origin is determined under the Union Customs Code's non-preferential origin rules until preferential rules are adopted (Article 6), and the Commission may suspend the preference (Article 3).

**Proposed:**

> Regulation (EU) 2026/1455 of 25 June 2026, published in the Official Journal on 30 June 2026, sets the Common Customs Tariff duty at 0% for goods classified under the CN codes in its Annex I and originating in the United States. Annex I lists CN Chapter 85 as a whole. The Regulation applies from 1 July 2026 until 31 December 2029 (Article 8). Origin is determined under the Union Customs Code's non-preferential origin rules until preferential rules are adopted (Article 6), and the Commission may suspend the preference in whole or in part by implementing act: under Article 3, including where the United States fails to implement the Joint Statement of 21 August 2025 or otherwise undermines its objectives, and under Article 4 as a safeguard where US-origin imports cause or threaten to cause serious injury to Union industry.

### PX13 `locator`

**Current:**

> OJ L, 2026/1455, 30.6.2026: Article 1(1); Annex I, Chapter 85; Articles 3, 6 and 8

**Proposed:**

> OJ L, 2026/1455, 30.6.2026: Article 1(1); Annex I, Chapter 85; Articles 3, 4, 6 and 8

### PX13 `retriever_note`

**Current:**

> Added in draft 0.5.1 so the June column cites the Regulation directly. Lead reading of the EUR-Lex HTML at https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ:L_202601455 (ELI http://data.europa.eu/eli/reg/2026/1455/oj); the memo links the PDF form. No proof-of-origin article was found in the text read; TARIC records condition CD01100 (PX12). Whether a Sumter magnet is US-origin under non-preferential rules was not checked. Not legal or customs advice.

**Proposed:**

> Added in draft 0.5.1 so the June column cites the Regulation directly. Lead reading of the EUR-Lex HTML at https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ:L_202601455 (ELI http://data.europa.eu/eli/reg/2026/1455/oj); the memo links the PDF form. No proof-of-origin article was found in the text read; TARIC applies the preference on presentation of document U190, proof of origin under Article 6; footnote CD01100 restates Article 6 (PX12). Whether a Sumter magnet is US-origin under non-preferential rules was not checked. Not legal or customs advice. Draft 0.5.2 adds Article 4 from the lead's reading of the Publications Office Cellar text (CELEX 32026R1455), which a reviewer agent checking the proposed 0.5.2 wording also used because EUR-Lex returned empty responses to automated requests. That review was of the memo text, not a register re-check, so the verification status is unchanged.


## Appendix C: review record changes (unified diff)

```diff
--- AS001_Review_Record.md (0.5.1)
+++ AS001_Review_Record.md (0.5.2 proposed)
@@ -6 +6 @@
-- Files: `AS001_Decision_Memo.md` (draft 0.5.1), `output/AS001_Decision_Memo.pdf` (internal PDF of the same text: two-page executive memo, then the supporting material), `AS001_Claim_Register.csv` (184 claims), `AS001_Source_Register.csv` (70 sources), `MANDATE.md`, and `tools/render_pdf.py` (the PDF renderer).
+- Files: `AS001_Decision_Memo.md` (draft 0.5.2), `output/AS001_Decision_Memo.pdf` (internal PDF of the same text: two-page executive memo, then the supporting material), `AS001_Claim_Register.csv` (184 claims), `AS001_Source_Register.csv` (70 sources), `MANDATE.md`, and `tools/render_pdf.py` (the PDF renderer).
@@ -8 +8 @@
-- Review rounds 1–4 were done by AI agents. On 29 November 2026 Ben approved the research draft (draft 0.5.1, with the June citation corrections) and authorised one local commit of the AS001 files. That approval does not cover publication: the human recheck list below, editorial approval for publication and legal review remain open, and the memo stays marked internal. Nothing has been pushed, merged or published.
+- Review rounds 1–4 were done by AI agents. On 29 November 2026 Ben approved the research draft (draft 0.5.1, with the June citation corrections) and authorised one local commit of the AS001 files. Draft 0.5.2 corrects passages of that text; Ben's approval of draft 0.5.2 is recorded under "Draft 0.5.2 changes". That approval does not cover publication: the human recheck list below, editorial approval for publication and legal review remain open, and the memo stays marked internal. Nothing has been pushed, merged or published.
@@ -18,0 +19 @@
+| 6 | 0.5.2 (proposed) | Four AI reviewers: legal source (Regulation and TARIC), legal precision, register consistency, and editorial and governance | 1 blocker, 8 should-fix findings and 5 nits on the proposed text, several of them overlapping; applied in the 0.5.2 text, with one correction to approved wording (CD01100 is a footnote; U190 is the proof document) |
@@ -24 +25 @@
-| Evidence | Passed by automated review; human recheck pending | The build checks that every claim ID cited in the memo resolves to a register row with URL, locator, issuer and dates, and it stops on unresolved IDs. It does not check that every factual sentence carries a citation; reviewers in each round checked cited sentences against the register and the sources. Of 124 cited claims, 69 were checked by a second automated reader or a second pass and 55 rest on one reading. Six of those were read only by the lead agent: SX13 in round 3, SX14 and SX15 in draft 0.5, and SX16, FX12 and PX13 in draft 0.5.1. The decision-critical single-reading claims are listed in the memo's Holds. FX12, PX13 and SX16 are cited in the memo by direct link to the source rather than by claim ID; the register marks them cited. |
+| Evidence | Passed by automated review; human recheck pending | The build checks that every claim ID cited in the memo resolves to a register row with URL, locator, issuer and dates, and it stops on unresolved IDs. It does not check that every factual sentence carries a citation; reviewers in each round checked cited sentences against the register and the sources. Of 124 cited claims, 69 were checked by a second automated reader or a second pass and 55 rest on one reading. Six of those were read only by the lead agent: SX13 in round 3, SX14 and SX15 in draft 0.5, and SX16, FX12 and PX13 in draft 0.5.1. The decision-critical single-reading claims are listed in the memo's Holds. Draft 0.5.2 cites FX12 and PX13 by claim ID in the holds, PX13 also in the Europe paragraph, and SX16, FX12 and PX13 in the Verification bullet; the June row still cites SX16 and FX12 by direct link. The register marks all three cited. |
@@ -308 +309 @@
-Two passages of the approved text are inconsistent with the draft 0.5.1 registers. They were left as approved and are flagged here for the next revision:
+Two passages of the approved text are inconsistent with the draft 0.5.1 registers. They were left as approved and are corrected in draft 0.5.2:
@@ -313,0 +315,13 @@
+
+## Draft 0.5.2 changes
+
+Proposed corrections to the approved draft 0.5.1 text. They take effect only with Ben's approval, which is recorded here when given. The recommendation and the holds are unchanged.
+
+- **Header.** The approval is tied to draft 0.5.1; the header states what draft 0.5.2 changes and whether it is approved.
+- **Europe paragraph.** The paragraph now names Regulation (EU) 2026/1455 at first mention, gives its publication date, end date, origin rule and the Commission's suspension powers (Articles 3 and 4), and cites PX13. The approved text called CD01100 a condition; TARIC shows it is a footnote restating Article 6, and the proof requirement is document U190. What customs would accept as U190 for a Sumter magnet, and whether a magnet made from imported alloy flake is US-originating under the non-preferential rules, stay unchecked.
+- **Holds.** FX12 and PX13 are added to the list of decision-critical single-reading claims, so the statement that every such claim is listed is true again.
+- **Verification bullet.** The counts are the draft 0.5.1 register counts (184 claims, 70 sources, 124 cited, 55 single readings). "Lead analyst" becomes "lead agent", since all six lead-only readings were made by the lead AI agent. The handoff sentences about draft 0.5.1 are removed.
+- **June row.** A stray comma in the EU duty cell is removed.
+- **Registers.** PX12 and PX13 record the U190 condition and the Article 4 safeguard; their verification statuses are unchanged, so the counts are unchanged.
+- **PDF.** `tools/render_pdf.py` carries the 0.5.2 version string. Its CJK font changes from Arial Unicode to Heiti SC Light, because the house style does not accept Arial.
+- **Approval.** Not yet given. When given, record it here and in the status line and Governance row above.
@@ -328 +342 @@
-- **PX12 / PX13 / R1455/26:** the EU's 0% US-origin preference for CN 8505 11 from 1 July 2026. Draft 0.5.1 read Regulation (EU) 2026/1455 itself (PX13, lead reading): published in the Official Journal on 30 June 2026, applying from 1 July 2026 to 31 December 2029, with origin under the Union Customs Code's non-preferential rules (Article 6) and a Commission power to suspend (Article 3). Still open: what condition CD01100 requires as proof at entry, whether a magnet sintered at Sumter from imported alloy flake is US-origin under those rules, and the applicable measure on the actual 2027 entry date. Sumter's duty treatment stays conditional on classification, origin and proof.
+- **PX12 / PX13 / R1455/26:** the EU's 0% US-origin preference for CN 8505 11 from 1 July 2026. Draft 0.5.1 read Regulation (EU) 2026/1455 itself (PX13, lead reading): published in the Official Journal on 30 June 2026, applying from 1 July 2026 to 31 December 2029, with origin under the Union Customs Code's non-preferential rules (Article 6) and a Commission power to suspend (Article 3). Draft 0.5.2: CD01100 is a TARIC footnote restating Article 6; the measure's conditions require document U190, proof of origin under Article 6, and the Commission may also suspend under Article 4 (safeguard). Still open: what evidence customs would accept as U190 for a Sumter magnet, whether a magnet sintered at Sumter from imported alloy flake is US-origin under those rules, and the applicable measure on the actual 2027 entry date. Sumter's duty treatment stays conditional on classification, origin and proof.
@@ -340 +354 @@
-- **Lead-only readings added in draft 0.5.1:** FX12 (MOFCOM and GACC Announcement No. 70 of 2025, operative paragraph), PX13 (Regulation (EU) 2026/1455, Articles 1, 3, 6 and 8 and Annex I) and SX16 (the 23 June 2026 investor presentation). Each was read once, by the lead agent. A person should re-read them, with SX13–SX15.
+- **Lead-only readings added in draft 0.5.1:** FX12 (MOFCOM and GACC Announcement No. 70 of 2025, operative paragraph), PX13 (Regulation (EU) 2026/1455, Articles 1, 3, 4, 6 and 8 and Annex I) and SX16 (the 23 June 2026 investor presentation). Each was read once, by the lead agent. A person should re-read them, with SX13–SX15.
```
