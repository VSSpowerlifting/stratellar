# Precedents for a small, source-linked graph

Brief §4. The question for each precedent: what does it settle that the graph would otherwise have to decide, and does it fit a corpus of about 900 curated records published as static files? Public documentation only, read in December 2026. Commercial providers were read only from their public pages; nothing here describes their internals.

| Precedent | What it settles | Fit at Stratellar's scale |
| --- | --- | --- |
| [W3C PROV-O](https://www.w3.org/TR/prov-o/) | A link that carries metadata becomes an object of its own: a qualified primary source holds the document, a locator and who recorded it. | **Partly.** Use the pattern and its field names in JSON. RDF serialization adds nothing at this size. |
| [GLEIF relationship records (RR-CDF 2.1)](https://www.gleif.org/en/lei-data/access-and-use-lei-data/level-2-data-relationship-record-rr-cdf-2-1-format) | Every relationship is its own record with typed periods (relationship, accounting, filing). Two status axes are kept apart: the real-world relationship (active or inactive) and the record's own registration (published, retired, annulled, duplicate). Records are never deleted, and the Golden Copy ships with delta files. | **Yes, the closest model.** Status histories already cover the real-world axis. A record-status axis and per-release deltas are the missing parts. Publishing three times a day is not needed. |
| [Wikidata ranks and merges](https://www.wikidata.org/wiki/Help:Deprecation) | A wrong but sourced claim is ranked deprecated, with a reason, rather than removed, so it is not re-added later. Merged items become redirects, and ids are never reused. | **Yes,** for deprecation-with-reason and redirects. The three-rank system is more than most fields need. |
| [Open Ownership BODS 0.4](https://standard.openownership.org/en/main/standard/modelling/information-updates.html) | A stable `recordId` with a status of new, updated or closed. The date a claim was made, the date it was published and the real-world dates are separate fields. A correction is a new statement annotated "correcting". | **Yes** for the date separation and correction annotations. **Partly** for immutable per-change statements: git history plus an annotation covers that at this size. |
| [Open Supply Hub](https://info.opensupplyhub.org/resources/a-free-universal-id-matching-algorithm) | An id is minted once when a facility is first created. Likely duplicates in a middle confidence band go to human moderation. | **Partly.** Mint-once ids and human review of possible duplicates fit. Automated fuzzy matching does not: the corpus is curated by hand. |
| [Bitemporal modelling (XTDB)](https://docs.xtdb.com/about/time-in-xtdb.html) | Valid time (when a fact holds) is distinct from system time (when the system learned it). "Known as of" needs history that is never overwritten. | **Partly.** No temporal database is needed. Git and dated releases already provide system time at release granularity. |
| [OpenAlex sync](https://help.openalex.org/access/sync/) | Snapshots partitioned by update date, plus an explicit list of deleted ids. | **Yes.** A per-release change file is cheap and fits a static site. |
| [FactSet Entity API](https://developer.factset.com/api-catalog/factset-entity-api), [S&P company relationships](https://xpressapi.marketplace.spglobal.com/swagger/swagger.html?urls.primaryName=companyrelationships) | An opaque permanent entity id plus a separate typed relationship table, with derived ultimate parents. Their public pages do not document id permanence after mergers. | **Partly.** Stratellar's registries and `part_of`/`established_by` links already follow this shape. Their taxonomies are not copied. |
| [Benchmark](https://www.benchmarkminerals.com/api/docs), [Fastmarkets](https://www.fastmarkets.com/platform/api/) | Public API pages describe price and assessment data. | **Provisional:** no public entity or relationship model was found in the pages read. |

## What this means for Stratellar

**Adopt**

1. Two status axes. Real-world status stays in the existing status histories. A separate record status (`published`, `retired`, `annulled`, `duplicate_of`) would describe the record itself. Proposed in [`lifecycle.md`](lifecycle.md); not built.
2. Ids are never reused, and a merge leaves a redirect from the old id to the surviving one.
3. A per-release change file listing ids added, updated, retired, annulled and merged.
4. A correction annotation on a corrected field, so a correction is told apart from a real-world development.

**Adapt**

5. PROV-style qualified evidence in plain JSON: each graph citation already carries a source id, a locator and the source's dates.
6. Typed periods where announcement, effect and filing dates could be confused. The graph's two clocks are the first step.
7. "Known as of" from dated release snapshots, claimed only at release granularity.
8. Deprecation with a reason for a sourced claim later shown to be wrong, kept visible and left out of counts.

**Reject**

9. RDF, a triple store or a bitemporal database: the cost is out of proportion to about 900 records, and the brief rules out new infrastructure spending.
10. Immutable statement-per-change publication, automated fuzzy entity matching and intraday publication.
11. Copying a commercial taxonomy. The `as const` arrays in `lib/types.ts` govern.
