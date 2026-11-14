/**
 * Shared model for the corpus comparison tool (release review).
 *
 * A snapshot is the public dataset one revision published, plus the clocks and
 * status columns that revision's own code exported. The comparison is a pure
 * function of two snapshots, so tests build snapshots directly.
 */

/** The record collections of the public dataset export (`buildDataset()`). */
export const CORPUS_COLLECTIONS = [
  "events",
  "framing",
  "materials",
  "jurisdictions",
  "sources",
  "financialCommitments",
  "controlMeasures",
  "organizations",
  "projects",
  "programmes",
  "projectDesignations",
  "projectMilestones",
] as const;
export type CorpusCollection = (typeof CORPUS_COLLECTIONS)[number];

/** Seed file behind each collection (`data/seed/<file>.json`). */
export const SEED_FILE: Record<CorpusCollection, string> = {
  events: "events",
  framing: "framing",
  materials: "materials",
  jurisdictions: "jurisdictions",
  sources: "sources",
  financialCommitments: "financial-commitments",
  controlMeasures: "control-measures",
  organizations: "organizations",
  projects: "projects",
  programmes: "programmes",
  projectDesignations: "project-designations",
  projectMilestones: "project-milestones",
};

export const COLLECTION_LABEL: Record<CorpusCollection, { one: string; many: string }> = {
  events: { one: "event", many: "events" },
  framing: { one: "framing quotation", many: "framing quotations" },
  materials: { one: "material page", many: "material pages" },
  jurisdictions: { one: "jurisdiction page", many: "jurisdiction pages" },
  sources: { one: "source", many: "sources" },
  financialCommitments: { one: "financing row", many: "financing rows" },
  controlMeasures: { one: "control clause", many: "control clauses" },
  organizations: { one: "organization", many: "organizations" },
  projects: { one: "project", many: "projects" },
  programmes: { one: "programme", many: "programmes" },
  projectDesignations: { one: "project designation", many: "project designations" },
  projectMilestones: { one: "reviewed milestone", many: "reviewed milestones" },
};

export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };
/** A corpus record. Loosely typed on purpose: historical revisions may carry older shapes. */
export type CorpusRecord = JsonObject & { id: string };

export type SnapshotClocks = {
  /** Curated corpus cutoff (`site.lastUpdated`): the research clock. */
  lastUpdated: string;
  /** Legal-status date (`site.legalStatusAsOf`), null where the revision does not define one. */
  legalStatusAsOf: string | null;
  /** Displayed revision date (`site.revisedOn`), null where not defined. */
  revisedOn: string | null;
};

/** How a revision's own export chose a control row's current status. */
export type ControlStatusRule = "last_recorded_entry" | "in_effect_on_legal_status_date";

export type PublishedControlStatus = {
  status: string | null;
  date: string | null;
  until: string | null;
  statusAsOf: string | null;
  scheduledStatus: string | null;
  scheduledFrom: string | null;
  scheduledUntil: string | null;
};
export type PublishedFinancingStatus = { financial: string | null; implementation: string | null };
export type PublishedDesignationStatus = { status: string | null; date: string | null };

export type SnapshotRevision = {
  sha: string;
  short: string;
  /** Committer date exactly as Git records it (ISO 8601 with offset). */
  commitDate: string;
  subject: string;
  /** Pull request number parsed from the subject, when it names one. */
  pullRequest: number | null;
  /** `git rev-parse <rev>:data/seed`; null for synthetic snapshots. */
  seedTree: string | null;
};

export type IntegrityCheck = { name: string; ok: boolean; detail: string };

export type CorpusSnapshot = {
  revision: SnapshotRevision;
  clocks: SnapshotClocks;
  /** Null when the snapshot does not record its export's status columns (synthetic tests). */
  publishedRule: ControlStatusRule | null;
  collections: Record<CorpusCollection, CorpusRecord[]>;
  /** Derived summaries the revision published; null when not captured. */
  summaries: { capitalControlSummary: JsonValue; capitalIntelligenceSummary: JsonValue } | null;
  /** Status columns from the revision's own CSV exports; null when not captured. */
  publishedStatus: {
    controls: Record<string, PublishedControlStatus>;
    financing: Record<string, PublishedFinancingStatus>;
    designations: Record<string, PublishedDesignationStatus>;
  } | null;
  integrity: IntegrityCheck[];
};

/** A path outside the compared corpus that changed between the revisions. */
export type NotComparedPath = { area: string; files: number; reason: string };

export const TOOL_SCHEMA_VERSION = "smpt-corpus-diff-1";
