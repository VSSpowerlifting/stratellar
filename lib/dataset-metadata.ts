/**
 * Corpus identity and public collection counts, shared by the full dataset
 * export (`/api/export/dataset.json`) and the dataset manifest
 * (`/api/v1/dataset-manifest`). It reads only the seed loaders and `site`, so
 * the manifest never serializes the full corpus or computes a financial
 * summary to report what the corpus contains.
 */
import { getDatasetSummary } from "./data";
import { site } from "./site";

export const DATASET_NOTICE =
  "Categorical, source-grounded labels only — no synthetic risk scores. Framing claims are anchored to quoted passages. Not legal or compliance advice.";

/** The identity block at the head of `dataset.json`, in its published key order. */
export function datasetIdentity() {
  return {
    name: site.name,
    version: site.version,
    generatedAt: site.lastUpdated,
    scopeFrom: site.scopeStart,
    notice: DATASET_NOTICE,
  };
}

/**
 * The `counts` block of `dataset.json`, in its published key order. Keys
 * match the collection keys of the export (`framing`, not `framingClaims`).
 */
export function datasetCounts() {
  const s = getDatasetSummary();
  return {
    events: s.events,
    framing: s.framingClaims,
    materials: s.materials,
    jurisdictions: s.jurisdictions,
    sources: s.sources,
    financialCommitments: s.financialCommitments,
    controlMeasures: s.controlMeasures,
    organizations: s.organizations,
    projects: s.projects,
    programmes: s.programmes,
    projectDesignations: s.projectDesignations,
    projectMilestones: s.projectMilestones,
  };
}

export type DatasetCollectionKey = keyof ReturnType<typeof datasetCounts>;

/**
 * The public-data licence statement, mirrored from the Terms of use on /data
 * (app/data/page.tsx). It restates that page; it sets no new terms. Keep the
 * two in step: change the page first, then this block. `quotations` carries the
 * founder-approved licence-scope notice (N-1, 6 December 2026) verbatim, followed
 * by the original fair-use sentence; `excludes` names each exception the notice
 * covers, as /data does. These are clarifications, not field-level licence markers.
 */
export function datasetLicense() {
  return {
    name: "CC BY 4.0",
    url: "https://creativecommons.org/licenses/by/4.0/",
    statement:
      "The public data is free to use under CC BY 4.0 with attribution, including commercially, and is provided as-is.",
    quotations:
      "Stratellar's CC BY 4.0 licence applies to the rights Stratellar holds in the designated material, including its original contributions to compilations, analysis, and translations. Third-party material remains subject to any applicable rights and source-specific terms. Previously granted licences, public-domain status, and applicable legal exceptions remain unaffected. Quotations are reproduced from the linked originals under fair use for commentary; cite the original publisher as well as this database.",
    commercialLicense: "A commercial license is a separate written agreement, described at /intelligence#licensing.",
    termsUrl: "/data",
    excludes: [
      "The market-data layer (/markets and /api/export/markets.csv) is not covered by this statement; each release carries its publisher's own terms in its manifest.",
      "This clarifies that quoted source text in framing claims is third-party material: the original-language quotation (quoteOriginal) and any English quotation that is an official translation or an English original (quoteEn where quoteEnSource is \"official\" or \"na\"). Stratellar's own translations (quoteEnSource \"self\") are its contribution and are covered by CC BY 4.0.",
      "Photographs shown on the website are not part of the data and keep their own rights.",
    ],
  };
}
