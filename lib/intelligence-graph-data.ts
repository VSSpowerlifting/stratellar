/**
 * Published-corpus wrapper for the intelligence graph: the same loaders the
 * record index and the public API use, nothing from data/candidates or
 * data/markets. Kept apart from lib/intelligence-graph.ts so the builder stays
 * a pure function that tests can drive with fixtures.
 */
import {
  getAllControlMeasures,
  getAllEvents,
  getAllFinancialCommitments,
  getAllFramingClaims,
  getAllJurisdictions,
  getAllMaterials,
  getAllOrganizations,
  getAllProgrammes,
  getAllProjectDesignations,
  getAllProjectMilestones,
  getAllProjects,
  getAllSources,
} from "./data";
import { buildIntelligenceGraph, type GraphInputs, type IntelligenceGraph } from "./intelligence-graph";
import { buildRecordIndex } from "./record-index";
import { site } from "./site";

export function loadPublishedGraphInputs(): GraphInputs {
  return {
    events: getAllEvents(),
    framing: getAllFramingClaims(),
    materials: getAllMaterials(),
    jurisdictions: getAllJurisdictions(),
    sources: getAllSources(),
    finances: getAllFinancialCommitments(),
    controls: getAllControlMeasures(),
    organizations: getAllOrganizations(),
    projects: getAllProjects(),
    programmes: getAllProgrammes(),
    designations: getAllProjectDesignations(),
    milestones: getAllProjectMilestones(),
  };
}

/** The graph of the published corpus, tied to the record index's corpus digest. */
export function buildPublishedIntelligenceGraph(asOf: string | null = null): IntelligenceGraph {
  return buildIntelligenceGraph(loadPublishedGraphInputs(), {
    asOf,
    corpus: {
      version: site.version,
      releasedOn: site.lastUpdated,
      legalStatusAsOf: site.legalStatusAsOf,
      corpusDigest: buildRecordIndex().corpusDigest,
    },
  });
}
