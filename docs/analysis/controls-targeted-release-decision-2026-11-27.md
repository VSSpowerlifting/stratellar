# November 27, 2026 — targeted Controls update release decisions

## Editorial decision and scope

The founder approved the recommendations of the AI-assisted source review on November 27, 2026. This records authorization to prepare the release, not an assertion that the founder personally inspected the originals. The named-human source examination and formal adjudication required by the [review runbook](../engineering/controls-feed/RUNBOOK.md) must be separately recorded before changing the overlay's review state. Keep the original candidate and its reproducible identity intact.

- [No. 46 of 2024](https://www.mofcom.gov.cn/zwgk/zcfb/art/2024/art_3d5e990b43424e60828030f58a547b60.html), [No. 72 of 2025](https://www.mofcom.gov.cn/zcfb/blgg/gg/2025/art/2025/art_bc4513421bb24faaa84e44c2e4f36dc5.html), and [No. 59 of 2026](https://www.mofcom.gov.cn/zcfb/dwmygl/art/2026/art_1bb17d2be5de433283d33f213f0824ef.html): approve the two-clause item-2 mapping. No. 59 was signed November 23, issued November 24, and is operative November 28 through January 27 inclusive. It introduces zero new restrictions. Item 1 remains unaffected. No confirmed post-window standing.
- [No. 58 of 2026](https://www.mofcom.gov.cn/zwgk/zcfb/art/2026/art_91466027f465467985942a639a9485f4.html): separate six-instrument suspension through January 10, 2027, inclusive. No. 61's undated initial entries remain unresolved.
- [No. 39 of 2023](https://aqygzj.mofcom.gov.cn/qdml/art/2023/art_28aca48820d94a1ca822047d6716c1d6.html) and [No. 51 of 2024](https://www.mofcom.gov.cn/zwgk/zcfb/art/2024/art_a429e4686e0c4df39588431afbff4b83.html): approve the limited graphite crosswalk to Annex 1 entries 1C108.b and .c; Annex 2 item VIII repeals No. 39 on December 1, 2024. This is a change in legal basis, not a first introduction of those product families. Annex 2 page 2 was visually checked; Annex 1 page 8 was visually checked and page 9's extracted text inspected (page-image retrieval failed). Other entries and repealed instruments require separate review.
- [Gazette edition of No. 51](https://www.mofcom.gov.cn/zcfb/zgdwjjmywg/art/2025/art_022ec90922004d2dba0d68d33c51a2da.html): record both November 12 and November 15 document dates; use November 15 conservatively for historical first-public-knowledge replay, with signature date unresolved. Both agree on December 1 commencement.
- [2026 official announcement index](https://www.mofcom.gov.cn/zcfb/blgg/gg/2026/index.html): No. 59 remains the newest listed notice on November 27. This is a targeted source check, not a fresh review of every jurisdiction or every measure.

## Release gates

1. Keep the issued November 12 archive, its seven member files and ZIP identity immutable. The historical download and default CLI are pinned to that issued archive. `snapshot:controls -- <dir> --live` is a staging-only build. Do not label a live rebuild an issued snapshot.
2. Retain the global November 12 legal-status cutoff. A targeted November 27 update needs its own identity and explicit cohort/source-check coverage; do not advance the global date or silently amend the issued archive.
3. Reconcile #283 with the #294 overlay's existing `evt-cn-mofcom-72-2025` identity. Do not merge #283 independently. When preparing the seed promotion, port its focused regression tests and ensure a single public event, two affected clause histories, and an unchanged military clause. Close #283 only after the replacement is verified and merged.
4. After formal human adjudication, build and verify the targeted release twice; compare the original pending overlay and new adjudicated release. Verify the Python consumer, replay boundaries, evidence joins, count semantics, and the rights allowlist. Do not invent a new global cutoff, claim comprehensive graphite coverage, or expose review candidate data through a public download.
5. Public seed changes and private integration-ready distribution are separate decisions and must be independently verified. This preparatory PR freezes the historical download and records the approved scope; it does not modify seed records, change the candidate's state, create a new issued artifact, or distribute it. No commercial terms or customer data are included.

See [the source-to-claim matrix](mofcom-59-continuation-source-adjudication-2026-11-26.md) and [#294](https://github.com/VSSpowerlifting/stratellar/pull/294).

## Named reviewer handoff

Use the [source-to-claim matrix](mofcom-59-continuation-source-adjudication-2026-11-26.md) alongside the original-language texts. The tests reproduce the proposal from the original, unchanged pending overlay. The December 2024 crosswalk and the November 2026 continuation remain out of the public seed. The earlier seed proposal can be recovered with `git diff cc3b8815bb451897bd17f41ef7534dd41221a0f4 efab79ce1582ddeab6e4542ca9195b0724717452 -- data/seed` for line-level review before any admission.

| Human decision | Exact text to examine | Proposed record change |
| --- | --- | --- |
| Confirm scope and the two suspension windows | No. 46 of 2024, items 1 and 2 and closing transfer provision. No. 72 of 2025 and No. 59 of 2026, each operative sentence, signature and issue header. | One No. 72 event with ID `evt-cn-mofcom-72-2025`. No. 59 continues the two paragraph-2 clauses from November 28, 2026 through January 27, 2027 inclusive. Item 1 remains in force. Keep post-window standing unresolved. |
| Confirm the independent six-instrument schedule | Nos. 70 of 2025 and 58 of 2026, operative sentences and signatures. No. 61 of 2025, items 2–4 and 8. | Preserve the January 10, 2027 inclusive end and three unresolved original No. 61 commencement dates. |
| Confirm the limited historical graphite correction and dating | No. 39 of 2023, items 1 and 9. No. 51 of 2024, Annex 1 pp. 8–9, entries 1C108.b–c, and Annex 2 p. 2, item VIII. Compare the announcement and Gazette dates. | Revoke the two coded predecessor rows on December 1, 2024, and record the successor licensing provision for 1C108.b–c. Use November 15 for first public knowledge pending review of the November 12 Gazette date and the unresolved signature date. |

The named reviewer should record the actual examination date, a disposition for each row, and any corrected locators or dates in the private decision record. The maintainer can then preserve the original pending overlay and prepare a separately identified adjudicated overlay with `reviewer`, `reviewedAt` and `approvedBy`. The founder's decisions on public seed promotion, targeted coverage and rights or distribution follow that review. The November 12 issued ZIP and global legal-status cutoff remain the reference.

## November 30 public-promotion candidate

The maintainer supplied confirmation of approval of all three named-human review items on November 30, 2026 and explicitly authorized public promotion. The source-check date remains November 27; the private review record is not part of the repository or distributed artifacts. The proposed public records are the limited cohort above. The issued November 12 archive and global reference date remain pinned. The original pending overlay stays intact. No separate integration-ready distribution is authorized. Merge and deployment require exact-head verification; this entry does not assert that either has happened.
