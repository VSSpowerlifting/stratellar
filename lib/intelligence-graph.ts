/**
 * Intelligence graph, Phase I: an internal, deterministic projection of the
 * published corpus as typed nodes and typed, source-cited edges.
 *
 * It is a read model, not a second source of truth. Every node is a published
 * record (its digest equals the record-index digest), and every edge is read
 * from a canonical field of a published record through the relationship
 * registry below. Nothing here is stored in the seed, and nothing is inferred:
 *
 * - A shared material, stage, date or jurisdiction never creates an edge.
 * - No edge asserts cause, impact, exposure or money allocation beyond what the
 *   canonical field states. `causalEffect` is always "not_asserted".
 * - No money is totalled on the graph. Totals stay in `totalCommitments`.
 * - Free-text fields (issuingBody, legalAuthority, targetEntities, locations)
 *   are never resolved to nodes; that would be new coding work for review.
 * - Market series, the watchlist and private candidates are outside the graph.
 *
 * Phase I keeps the graph internal: there is no public route. See
 * docs/engineering/graph/README.md for the architecture, lifecycle policy,
 * API roadmap and the Explorer data contract.
 */
import {
  BINDING_FINANCIAL_STATUSES,
  controlEndPassed,
  controlEntryOn,
  ENDED_FINANCIAL_STATUSES,
  NOT_YET_BINDING_FINANCIAL_STATUSES,
  type FinancialStatusEvidenceBasis,
  type LegalStanding,
} from "./capital-control";
import { envelopeDigestOf } from "./intelligence-digests";
import { identityRedirects, loadLifecycleRegistry, normName, type IdentityRedirect, type LifecycleRegistry } from "./lifecycle";
import { recordDigest, sha256 } from "./record-index";
import type {
  ControlMeasure,
  ControlStatus,
  DesignationStatus,
  FinancialCommitment,
  FinancialStatus,
  FinancialStatusEntry,
  FramingClaim,
  ImplementationStatus,
  Jurisdiction,
  Material,
  Organization,
  PolicyEvent,
  Programme,
  Project,
  ProjectDesignation,
  ProjectMilestone,
  Source,
  StatusEntry,
} from "./types";

export const INTELLIGENCE_GRAPH_SCHEMA = "stratellar-intelligence-graph/0.2";

// --- Node types -------------------------------------------------------------------

export const GRAPH_NODE_TYPES = [
  "event",
  "framing_claim",
  "material",
  "jurisdiction",
  "source",
  "financial_commitment",
  "control_measure",
  "organization",
  "project",
  "programme",
  "project_designation",
  "project_milestone",
] as const;
export type GraphNodeType = (typeof GRAPH_NODE_TYPES)[number];

/** A node key is `type:id`. Materials and jurisdictions use bare slugs and six legacy events lack an `evt-` prefix, so the type is part of identity. */
export const nodeKey = (type: GraphNodeType, id: string) => `${type}:${id}`;

// --- Evidence classes ---------------------------------------------------------------

/**
 * The four classes are not interchangeable and are never merged:
 *
 * - structural_reference: containment or citation (a clause belongs to an event).
 * - evidenced_relationship: a substantive link a canonical field states and a
 *   cited source supports (a commitment funds a project).
 * - derived_association: computed deterministically from other edges. Phase I
 *   emits none; derivations (stacks, roll-ups, co-occurrence) stay in
 *   lib/capital-*.ts and are not graph edges.
 * - analytical_hypothesis: a judgment no record states. Never emitted.
 */
export const EVIDENCE_CLASSES = [
  "structural_reference",
  "evidenced_relationship",
  "derived_association",
  "analytical_hypothesis",
] as const;
export type EvidenceClass = (typeof EVIDENCE_CLASSES)[number];

/**
 * How precisely the cited sources support the edge:
 * - link: the link names its own source and locator (financial relationships,
 *   organization parents, milestones, framing quotes).
 * - field_group: sources whose evidence `supports` the field group the link is
 *   read from. When a list names several targets, a source supports the group,
 *   not necessarily each target.
 * - record: the record's own citation list; the link has no field-level evidence.
 */
export const EVIDENCE_GRANULARITIES = ["link", "field_group", "record"] as const;
export type EvidenceGranularity = (typeof EVIDENCE_GRANULARITIES)[number];

// --- Relationship registry -------------------------------------------------------------

/**
 * What kind of statement stands behind an edge. The set has no "independently
 * verified" value: Phase I records hold none, and a value is added only when a
 * record type carries that review.
 */
export const ATTESTATIONS = [
  "recorded_field", // a coded field of a published record, cited to its sources
  "publisher_statement_reviewed", // a publisher's own statement, checked by a named human reviewer against the source
  "quoted_official_framing", // an attributed quotation of official text; framing, not established fact
] as const;
export type Attestation = (typeof ATTESTATIONS)[number];

export type RelationshipDefinition = {
  /** Defaults to "recorded_field". */
  attestation?: Attestation;
  from: GraphNodeType;
  to: GraphNodeType;
  evidenceClass: EvidenceClass;
  granularity: EvidenceGranularity;
  /** The canonical field the edge is read from, on the `from` record unless stated. */
  field: string;
  /** The evidence `supports` key that must cite the edge (field_group edges). */
  supportsKey: string | null;
  meaning: string;
  doesNotMean: string;
  moneyAllocation: "attributable_reference_only" | "nonallocative" | "not_applicable";
};

const rel = (d: RelationshipDefinition) => d;

/**
 * The single registry of relationship types. Edge ids embed the type name, so
 * a type is never renamed: a successor type is added and the old one retired.
 * The nine F5-0 kinds keep their names (`PATHWAY_EDGE_KINDS`).
 */
export const RELATIONSHIP_TYPES = {
  // Structural references
  event_finance: rel({
    from: "event", to: "financial_commitment", evidenceClass: "structural_reference", granularity: "record",
    field: "financialCommitments.eventId", supportsKey: null,
    meaning: "The commitment is a row announced in or cited by the event.",
    doesNotMean: "The event caused, funded or approved the commitment beyond what the row records.",
    moneyAllocation: "not_applicable",
  }),
  event_control: rel({
    from: "event", to: "control_measure", evidenceClass: "structural_reference", granularity: "record",
    field: "controlMeasures.eventId", supportsKey: null,
    meaning: "The clause is an operative limb of the event's instrument.",
    doesNotMean: "The clause applies to any company, project or transaction.",
    moneyAllocation: "not_applicable",
  }),
  event_designation: rel({
    from: "event", to: "project_designation", evidenceClass: "structural_reference", granularity: "record",
    field: "projectDesignations.eventId", supportsKey: null,
    meaning: "The designation is recognised by the event's decision.",
    doesNotMean: "Recognition carries money.",
    moneyAllocation: "not_applicable",
  }),
  framing_event: rel({
    attestation: "quoted_official_framing",
    from: "framing_claim", to: "event", evidenceClass: "structural_reference", granularity: "link",
    field: "framing.eventId", supportsKey: null,
    meaning: "The quoted framing is attached to the event; it cites its own quote source.",
    doesNotMean: "The framing describes the operative legal effect.",
    moneyAllocation: "not_applicable",
  }),
  event_jurisdiction: rel({
    from: "event", to: "jurisdiction", evidenceClass: "structural_reference", granularity: "record",
    field: "events.jurisdiction", supportsKey: null,
    meaning: "The tracked actor that issued or announced the instrument.",
    doesNotMean: "Where the measure applies or whom it targets.",
    moneyAllocation: "not_applicable",
  }),
  // Evidenced relationships (F5-0 kinds first)
  allocative_finance_project: rel({
    from: "financial_commitment", to: "project", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "financialCommitments.projectId", supportsKey: "project",
    meaning: "The row's amount is attributable to this one project.",
    doesNotMean: "The money has been paid, or that the project is built.",
    moneyAllocation: "attributable_reference_only",
  }),
  nonallocative_finance_project_association: rel({
    from: "financial_commitment", to: "project", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "financialCommitments.associatedProjectIds", supportsKey: "project",
    meaning: "One unsplit amount explicitly supports several projects, this one among them.",
    doesNotMean: "Any part of the amount belongs to this project; never add it to a project total.",
    moneyAllocation: "nonallocative",
  }),
  project_designation: rel({
    from: "project_designation", to: "project", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "projectDesignations.projectId", supportsKey: "project",
    meaning: "The scheme recognises this project.",
    doesNotMean: "The project receives money because of the recognition.",
    moneyAllocation: "not_applicable",
  }),
  reviewed_project_milestone: rel({
    attestation: "publisher_statement_reviewed",
    from: "project", to: "project_milestone", evidenceClass: "evidenced_relationship", granularity: "link",
    field: "projectMilestones.projectId", supportsKey: null,
    meaning: "A human-reviewed publisher statement about the project's execution.",
    doesNotMean: "Independent on-site or financial verification, or a whole-project status beyond the milestone's scope.",
    moneyAllocation: "not_applicable",
  }),
  finance_part_of: rel({
    from: "financial_commitment", to: "financial_commitment", evidenceClass: "evidenced_relationship", granularity: "link",
    field: "financialCommitments.relationships[part_of]", supportsKey: null,
    meaning: "The row is a component of the target row.",
    doesNotMean: "The two amounts can be added.",
    moneyAllocation: "not_applicable",
  }),
  finance_drawn_from: rel({
    from: "financial_commitment", to: "financial_commitment", evidenceClass: "evidenced_relationship", granularity: "link",
    field: "financialCommitments.relationships[drawn_from]", supportsKey: null,
    meaning: "The row is paid out of the target row (an authority, envelope or facility).",
    doesNotMean: "The two amounts can be added, or that the parent is exhausted.",
    moneyAllocation: "not_applicable",
  }),
  finance_provided_by: rel({
    from: "financial_commitment", to: "organization", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "financialCommitments.providerOrgIds", supportsKey: "provider",
    meaning: "The organization provides the row's money or instrument.",
    doesNotMean: "Public support, unless the row's capitalSource says so.",
    moneyAllocation: "not_applicable",
  }),
  finance_received_by: rel({
    from: "financial_commitment", to: "organization", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "financialCommitments.recipientOrgIds", supportsKey: "recipient",
    meaning: "The organization is the row's named recipient.",
    doesNotMean: "The recipient's parent or sponsor received it.",
    moneyAllocation: "not_applicable",
  }),
  finance_under_programme: rel({
    from: "financial_commitment", to: "programme", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "financialCommitments.programmeId", supportsKey: "programme",
    meaning: "The row is awarded or managed under the programme.",
    doesNotMean: "The programme's other rows share this row's terms.",
    moneyAllocation: "not_applicable",
  }),
  finance_covers_material: rel({
    from: "financial_commitment", to: "material", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "financialCommitments.materialIds", supportsKey: "materials",
    meaning: "The row names this tracked material.",
    doesNotMean: "A quantity of the material is supplied or financed.",
    moneyAllocation: "not_applicable",
  }),
  control_covers_material: rel({
    from: "control_measure", to: "material", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "controlMeasures.materialIds", supportsKey: "materials",
    meaning: "The clause's scope names this tracked material.",
    doesNotMean: "Any company, project or transaction handling the material is affected.",
    moneyAllocation: "not_applicable",
  }),
  control_legal_basis: rel({
    from: "control_measure", to: "event", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "controlMeasures.legalBasisEventIds", supportsKey: "legal_basis",
    meaning: "The clause is issued under the target event's instrument.",
    doesNotMean: "The target instrument has no other operative clauses.",
    moneyAllocation: "not_applicable",
  }),
  control_modifies_control: rel({
    from: "control_measure", to: "control_measure", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "controlMeasures.modifiesMeasureIds", supportsKey: "modified_measures",
    meaning: "The clause modifies, suspends or replaces the target clause; the verb is read from the clause's measureType.",
    doesNotMean: "The target clause has ended; read its own status history.",
    moneyAllocation: "not_applicable",
  }),
  project_sponsored_by: rel({
    from: "project", to: "organization", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "projects.sponsorOrgIds", supportsKey: "sponsors",
    meaning: "The organization is a named developer or owner of the project.",
    doesNotMean: "Ownership shares, or that the sponsor receives the project's financing.",
    moneyAllocation: "not_applicable",
  }),
  project_covers_material: rel({
    from: "project", to: "material", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "projects.materialIds", supportsKey: "materials",
    meaning: "The sources name this tracked material for the project.",
    doesNotMean: "Output, capacity or available supply of the material.",
    moneyAllocation: "not_applicable",
  }),
  designation_under_programme: rel({
    from: "project_designation", to: "programme", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "projectDesignations.programmeId", supportsKey: "programme",
    meaning: "The designation is made under the scheme.",
    doesNotMean: "Money from the scheme.",
    moneyAllocation: "not_applicable",
  }),
  designation_held_by: rel({
    from: "project_designation", to: "organization", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "projectDesignations.holderOrgIds", supportsKey: "holders",
    meaning: "The organization is a named promoter or holder of the designation.",
    doesNotMean: "Ownership of the project.",
    moneyAllocation: "not_applicable",
  }),
  programme_administered_by: rel({
    from: "programme", to: "organization", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "programmes.administeringOrgIds", supportsKey: "administrators",
    meaning: "The organization administers the programme.",
    doesNotMean: "The organization provides every row under it.",
    moneyAllocation: "not_applicable",
  }),
  programme_part_of: rel({
    from: "programme", to: "programme", evidenceClass: "evidenced_relationship", granularity: "field_group",
    field: "programmes.parentProgrammeId", supportsKey: "parent",
    meaning: "The programme is funded from or forms part of the wider programme.",
    doesNotMean: "Their rows can be added together.",
    moneyAllocation: "not_applicable",
  }),
  organization_part_of: rel({
    from: "organization", to: "organization", evidenceClass: "evidenced_relationship", granularity: "link",
    field: "organizations.parents[part_of]", supportsKey: null,
    meaning: "The organization is a unit inside the target; portfolios roll up along this link.",
    doesNotMean: "Anything about ownership percentages.",
    moneyAllocation: "not_applicable",
  }),
  organization_established_by: rel({
    from: "organization", to: "organization", evidenceClass: "evidenced_relationship", granularity: "link",
    field: "organizations.parents[established_by]", supportsKey: null,
    meaning: "The target helped set up the organization.",
    doesNotMean: "The vehicle's money is its founders'; portfolios never roll up along this link.",
    moneyAllocation: "not_applicable",
  }),
  event_superseded_by: rel({
    from: "event", to: "event", evidenceClass: "evidenced_relationship", granularity: "record",
    field: "events.supersededByEventId", supportsKey: null,
    meaning: "The target instrument replaces this one.",
    doesNotMean: "Every clause carried over unchanged.",
    moneyAllocation: "not_applicable",
  }),
  event_affects_material: rel({
    from: "event", to: "material", evidenceClass: "evidenced_relationship", granularity: "record",
    field: "events.affectedMaterialIds", supportsKey: null,
    meaning: "The instrument names this tracked material.",
    doesNotMean: "Every clause or row of the event covers the material.",
    moneyAllocation: "not_applicable",
  }),
  framing_stated_by: rel({
    attestation: "quoted_official_framing",
    from: "framing_claim", to: "jurisdiction", evidenceClass: "evidenced_relationship", granularity: "link",
    field: "framing.actor", supportsKey: null,
    meaning: "The tracked actor whose official text the quote comes from.",
    doesNotMean: "The framing is an established fact.",
    moneyAllocation: "not_applicable",
  }),
} as const satisfies Record<string, RelationshipDefinition>;

export type RelationshipType = keyof typeof RELATIONSHIP_TYPES;
export const RELATIONSHIP_TYPE_NAMES = Object.keys(RELATIONSHIP_TYPES).sort() as RelationshipType[];

/** What the graph deliberately leaves out; each is a rule, not a backlog item. */
export const GRAPH_EXCLUSIONS = [
  "A shared material, stage, date or jurisdiction never creates an edge. Reaching a clause through a material node is a material-level path, not entity or transaction exposure.",
  "No money totals, shares, ratios or scores are stored on nodes or edges; totals come only from totalCommitments in lib/capital-control.ts.",
  "Free-text fields (events.issuingBody, legalAuthority, targetEntities, locations) are not resolved to nodes. Doing so is new coding work that needs human review.",
  "Market series (data/markets), the watchlist and unpublished draft records are outside the graph.",
  "Links carry no validity window unless the record states one; the graph does not infer validity from event dates.",
  "No analytical hypothesis and no derived association is emitted in Phase I.",
] as const;

// --- Inputs and output types --------------------------------------------------------------

export type GraphInputs = {
  events: readonly PolicyEvent[];
  framing: readonly FramingClaim[];
  materials: readonly Material[];
  jurisdictions: readonly Jurisdiction[];
  sources: readonly Source[];
  finances: readonly FinancialCommitment[];
  controls: readonly ControlMeasure[];
  organizations: readonly Organization[];
  projects: readonly Project[];
  programmes: readonly Programme[];
  designations: readonly ProjectDesignation[];
  milestones: readonly ProjectMilestone[];
};

export type GraphCitation = {
  sourceId: string;
  locator: string | null;
  sourcePublishedOn: string | null;
  sourceAccessedOn: string;
};

/** When a source first made something public: its publication date, else Stratellar's access date. */
export type PublicDate = { date: string; basis: "source_published" | "source_accessed" };

export type GraphNode = {
  key: string;
  type: GraphNodeType;
  id: string;
  label: string;
  /** SHA-256 of the record's canonical JSON; equals its /api/v1/record-index digest. */
  digest: string;
  /** Earliest public date among the record's own sources; null for reference nodes (materials, jurisdictions). */
  firstEvidenced: PublicDate | null;
};

export type GraphEdge = {
  id: string;
  type: RelationshipType;
  evidenceClass: EvidenceClass;
  granularity: EvidenceGranularity;
  attestation: Attestation;
  from: string;
  to: string;
  citations: GraphCitation[];
  /** Earliest public date among the citations. */
  evidenceBoundary: PublicDate;
  validity: "not_stated";
  causalEffect: "not_asserted";
  moneyAllocation: RelationshipDefinition["moneyAllocation"];
  /** SHA-256 of the edge's canonical JSON without this field. */
  fingerprint: string;
};

/**
 * The date from which the entry behind a reading counts, and what kind of date it is:
 * - stated: the entry's own date.
 * - source_published / source_accessed: the entry is undated and counts from its source's public date.
 * - review_checked: a financial entry counted from the review date (record clock only).
 * - undated_follows_dated_entry: an undated control entry that follows a dated one in the recorded
 *   sequence; the record gives it no date, so `date` is null.
 */
export type EvidenceBasis = {
  date: string | null;
  basis: "stated" | "source_published" | "source_accessed" | "review_checked" | "undated_follows_dated_entry";
};

export type StatusReading<S extends string> = {
  /**
   * What the current record says held on the date. Each entry counts from its own date or, when
   * undated, from its evidence boundary (the date its source became public; for a financial row with
   * an unpublished source date, the review or access date). This is a counting rule, not a stated
   * effective date: the record gives none for an undated entry.
   */
  recordSaysOn: S | null;
  /**
   * The same, counting only entries whose own source was public by the date. Undated entries count
   * from their source's publication date, else its access date; a review date is never used here.
   */
  publiclyEvidencedOn: S | null;
  /** The date basis of the entry each clock selected; null when the clock selected none. */
  evidenceBasis: { recordSaysOn: EvidenceBasis | null; publiclyEvidencedOn: EvidenceBasis | null };
};

/** A control reading also carries the stated end of the selected entry and whether that end has passed (until is inclusive). */
export type ControlStatusReading = StatusReading<ControlStatus> & {
  statedUntil: { recordSaysOn: string | null; publiclyEvidencedOn: string | null };
  endPassed: { recordSaysOn: boolean; publiclyEvidencedOn: boolean };
};

/** "not_recorded" means the row's implementationStatusHistory is empty, which is not the same as a recorded status. */
export type ImplementationReading = StatusReading<ImplementationStatus | "not_recorded">;

export type AsOfNode = GraphNode & {
  financialStatus?: StatusReading<FinancialStatus>;
  legalStanding?: StatusReading<LegalStanding>;
  implementationStatus?: ImplementationReading;
  controlStatus?: ControlStatusReading;
  designationStatus?: StatusReading<DesignationStatus>;
};

export type CorpusMeta = {
  version: string;
  releasedOn: string;
  legalStatusAsOf: string;
  corpusDigest: string;
};

/** How much of the corpus a status reading can rest on. Counts are over the nodes in the view. */
export type GraphCoverage = {
  financialCommitments: {
    total: number;
    /** Rows whose implementationStatusHistory is empty. */
    implementationStatusNotRecorded: number;
    implementationStatusRecorded: number;
    /** Rows with at least one undated financial-status entry. */
    withUndatedFinancialStatusEntry: number;
  };
  controlMeasures: {
    total: number;
    /** Measures with at least one status entry that states an end date. */
    withStatedUntil: number;
    /** Measures with at least one undated status entry. */
    withUndatedStatusEntry: number;
  };
};

export type GraphView =
  | { kind: "current" }
  | {
      kind: "source_evidence_as_of";
      asOf: string;
      rule: string;
      /** This view is computed from the current corpus. It is not an archived release. */
      notARelease: true;
      releases: string;
      /** True when asOf is later than the corpus release date; null when the build has no corpus metadata. */
      afterCorpusCutoff: boolean | null;
      evidenceDateBasis: string;
    };

export type IntelligenceGraph = {
  schema: typeof INTELLIGENCE_GRAPH_SCHEMA;
  internal: true;
  corpus: CorpusMeta | null;
  view: GraphView;
  identity: {
    nodeKey: string;
    edgeId: string;
    withdrawn: string;
    redirects: IdentityRedirect[];
  };
  counts: { nodes: Record<string, number>; edges: Record<string, number> };
  coverage: GraphCoverage;
  graphDigest: string;
  nodes: AsOfNode[];
  edges: GraphEdge[];
  exclusions: readonly string[];
  /** Digest of every other field of this object (lib/intelligence-digests.ts). Always the last field. */
  envelopeDigest: string;
};

// --- Build ------------------------------------------------------------------------------

const lex = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const UNPUBLISHED_PREFIX = "cand-";

export class GraphIntegrityError extends Error {
  constructor(message: string) {
    super(`intelligence graph: ${message}`);
    this.name = "GraphIntegrityError";
  }
}
const fail = (message: string): never => {
  throw new GraphIntegrityError(message);
};

type AnyRecord = { id: string };
type Collection = { type: GraphNodeType; records: readonly AnyRecord[] };

function collections(input: GraphInputs): Collection[] {
  return [
    { type: "event", records: input.events },
    { type: "framing_claim", records: input.framing },
    { type: "material", records: input.materials },
    { type: "jurisdiction", records: input.jurisdictions },
    { type: "source", records: input.sources },
    { type: "financial_commitment", records: input.finances },
    { type: "control_measure", records: input.controls },
    { type: "organization", records: input.organizations },
    { type: "project", records: input.projects },
    { type: "programme", records: input.programmes },
    { type: "project_designation", records: input.designations },
    { type: "project_milestone", records: input.milestones },
  ];
}

function nodeLabel(type: GraphNodeType, r: AnyRecord): string {
  const x = r as Record<string, unknown>;
  switch (type) {
    case "event": return String(x.titleEn);
    case "framing_claim": return `Framing of ${String(x.eventId)}`;
    case "material": return String(x.nameEn);
    case "jurisdiction": return String(x.name);
    case "source": return String(x.title);
    case "financial_commitment": return `${String(x.instrument)} · ${String(x.valueRole)}`;
    case "control_measure": return x.clause ? `${String(x.measureType)} · ${String(x.clause)}` : String(x.measureType);
    case "organization": return String(x.name);
    case "project": return String(x.name);
    case "programme": return String(x.name);
    case "project_designation": return String(x.projectNameAsStated);
    case "project_milestone": return `${String(x.kind)} (${String(x.claimMode)})`;
  }
}

/** The record's own sources. Every node other than a material or jurisdiction must have at least one. */
function ownSourceIds(type: GraphNodeType, r: AnyRecord): string[] {
  const x = r as Record<string, unknown>;
  switch (type) {
    case "material":
    case "jurisdiction":
      return [];
    case "source":
      return [r.id];
    case "event":
      return x.sourceIds as string[];
    case "framing_claim":
    case "project_milestone":
      return [x.sourceId as string];
    default:
      return (x.evidence as { sourceId: string }[]).map((e) => e.sourceId);
  }
}

/**
 * One reference a record holds: the label used in error messages, the id, the node type it must
 * resolve to, and the normalized schema path (lib/field-paths.ts) the value sits at. The path is
 * what lib/reference-coverage.ts declares a treatment for.
 */
export type ReferenceField = [field: string, id: string, want: GraphNodeType, path: string];

/** Every id-bearing field of a record, with the type it must resolve to. Edge fields are checked again when the edge is added. */
export function referenceFields(type: GraphNodeType, r: AnyRecord): ReferenceField[] {
  const out: ReferenceField[] = [];
  const many = (field: string, ids: readonly string[] | undefined, want: GraphNodeType, path = `${field}[]`) => {
    for (const id of ids ?? []) out.push([field, id, want, path]);
  };
  const one = (field: string, id: string | null | undefined, want: GraphNodeType, path = field) => {
    if (id !== null && id !== undefined) out.push([field, id, want, path]);
  };
  const cited = (field: string, rows: readonly { sourceId: string }[] | undefined) =>
    many(field, (rows ?? []).map((x) => x.sourceId), "source", `${field}[].sourceId`);
  switch (type) {
    case "event": {
      const e = r as PolicyEvent;
      many("sourceIds", e.sourceIds, "source");
      many("affectedMaterialIds", e.affectedMaterialIds, "material");
      one("jurisdiction", e.jurisdiction, "jurisdiction");
      one("supersededByEventId", e.supersededByEventId, "event");
      break;
    }
    case "framing_claim": {
      const f = r as FramingClaim;
      one("sourceId", f.sourceId, "source");
      one("eventId", f.eventId, "event");
      one("actor", f.actor, "jurisdiction");
      break;
    }
    case "material":
    case "jurisdiction": {
      const x = r as Material | Jurisdiction;
      many("eventIds", x.eventIds, "event");
      many("sourceIds", x.sourceIds, "source");
      break;
    }
    case "financial_commitment": {
      const c = r as FinancialCommitment;
      one("eventId", c.eventId, "event");
      cited("evidence", c.evidence);
      cited("financialStatusHistory", c.financialStatusHistory);
      cited("implementationStatusHistory", c.implementationStatusHistory);
      cited("terms", c.terms);
      cited("outcomes", c.outcomes);
      cited("relationships", c.relationships);
      for (const v of c.financialAmountHistory ?? []) {
        one("financialAmountHistory", v.sourceId, "source", "financialAmountHistory[].sourceId");
        one("financialAmountHistory.effectiveNotBeforeEvidence", v.effectiveNotBeforeEvidence?.sourceId, "source", "financialAmountHistory[].effectiveNotBeforeEvidence.sourceId");
        one("financialAmountHistory.effectiveNoLaterThanEvidence", v.effectiveNoLaterThanEvidence?.sourceId, "source", "financialAmountHistory[].effectiveNoLaterThanEvidence.sourceId");
      }
      many("relationships.commitmentId", c.relationships.map((x) => x.commitmentId), "financial_commitment", "relationships[].commitmentId");
      one("providerJurisdiction", c.providerJurisdiction, "jurisdiction");
      many("providerOrgIds", c.providerOrgIds, "organization");
      many("recipientOrgIds", c.recipientOrgIds, "organization");
      one("projectId", c.projectId, "project");
      many("associatedProjectIds", c.associatedProjectIds, "project");
      one("programmeId", c.programmeId, "programme");
      many("materialIds", c.materialIds, "material");
      break;
    }
    case "control_measure": {
      const m = r as ControlMeasure;
      one("eventId", m.eventId, "event");
      cited("evidence", m.evidence);
      cited("statusHistory", m.statusHistory);
      many("materialIds", m.materialIds, "material");
      many("legalBasisEventIds", m.legalBasisEventIds, "event");
      many("modifiesMeasureIds", m.modifiesMeasureIds, "control_measure");
      break;
    }
    case "organization": {
      const o = r as Organization;
      cited("evidence", o.evidence);
      cited("parents", o.parents);
      many("parents.organizationId", o.parents.map((x) => x.organizationId), "organization", "parents[].organizationId");
      one("actor", o.actor, "jurisdiction");
      break;
    }
    case "project": {
      const p = r as Project;
      cited("evidence", p.evidence);
      many("sponsorOrgIds", p.sponsorOrgIds, "organization");
      many("materialIds", p.materialIds, "material");
      break;
    }
    case "programme": {
      const g = r as Programme;
      cited("evidence", g.evidence);
      many("administeringOrgIds", g.administeringOrgIds, "organization");
      one("parentProgrammeId", g.parentProgrammeId, "programme");
      one("actor", g.actor, "jurisdiction");
      break;
    }
    case "project_designation": {
      const d = r as ProjectDesignation;
      one("eventId", d.eventId, "event");
      one("programmeId", d.programmeId, "programme");
      one("projectId", d.projectId, "project");
      cited("evidence", d.evidence);
      cited("statusHistory", d.statusHistory);
      many("holderOrgIds", d.holderOrgIds, "organization");
      many("materialIds", d.materialIds, "material");
      break;
    }
    case "project_milestone": {
      const m = r as ProjectMilestone;
      one("projectId", m.projectId, "project");
      one("sourceId", m.sourceId, "source");
      break;
    }
    case "source":
      break;
  }
  return out;
}

export function sourcePublicDate(source: Source): PublicDate {
  return source.datePublished
    ? { date: source.datePublished, basis: "source_published" }
    : { date: source.dateAccessed, basis: "source_accessed" };
}

const earliest = (dates: PublicDate[]): PublicDate | null =>
  dates.reduce<PublicDate | null>((min, d) => (min === null || d.date < min.date ? d : min), null);

type Cite = { sourceId: string; locator?: string | null };

export type BuildOptions = {
  corpus?: CorpusMeta | null;
  /** Lifecycle registry for identity redirects and declared name distinctions. Defaults to data/lifecycle/registry.json. */
  registry?: LifecycleRegistry;
  /** Build the source-evidence view on this ISO date (see README, "Clocks"). */
  asOf?: string | null;
};

export function buildIntelligenceGraph(input: GraphInputs, options: BuildOptions = {}): IntelligenceGraph {
  const asOf = options.asOf ?? null;
  const registry = options.registry ?? loadLifecycleRegistry();
  if (asOf !== null && !/^\d{4}-\d{2}-\d{2}$/.test(asOf)) fail(`as-of date must be YYYY-MM-DD: ${asOf}`);

  // 1. Identity: one record per id per type, no unpublished ids, no id shared across types.
  const records = new Map<string, { type: GraphNodeType; record: AnyRecord }>();
  const typeOfId = new Map<string, GraphNodeType>();
  for (const { type, records: rows } of collections(input)) {
    for (const r of rows) {
      if (typeof r.id !== "string" || !r.id) fail(`${type} record without id`);
      if (r.id.startsWith(UNPUBLISHED_PREFIX)) fail(`unpublished candidate id in published input: ${r.id}`);
      const key = nodeKey(type, r.id);
      if (records.has(key)) fail(`duplicate ${type} id: ${r.id}`);
      const other = typeOfId.get(r.id);
      if (other && other !== type) fail(`id ${r.id} is used by both ${other} and ${type}`);
      typeOfId.set(r.id, type);
      records.set(key, { type, record: r });
    }
  }
  const sources = new Map(input.sources.map((s) => [s.id, s]));
  const sourceDate = (id: string): PublicDate => {
    const s = sources.get(id);
    if (!s) return fail(`unresolved source: ${id}`);
    return sourcePublicDate(s);
  };

  // 1b. References: every id-bearing field resolves to a published record of the right type,
  // including fields that never become edges (status-history, term and outcome sources, a
  // designation's materials, a material's or jurisdiction's event and source lists).
  for (const [key, { type, record }] of records) {
    for (const [field, id, want] of referenceFields(type, record)) {
      if (typeof id !== "string" || !id) fail(`${key}: empty reference in ${field}`);
      if (id.startsWith(UNPUBLISHED_PREFIX)) fail(`${key}: ${field} names an unpublished candidate id ${id}`);
      const got = want === "source" ? (sources.has(id) ? "source" : undefined) : typeOfId.get(id);
      if (got !== want) fail(`${key}: ${field} names ${id}, which is not a published ${want}`);
    }
  }

  // 1c. Lifecycle identity. A supersession names a newer event, agrees with the superseded
  // status and never loops; no two organizations share a name or alias, so a lookup by name
  // cannot resolve to two records.
  const eventsById = new Map(input.events.map((e) => [e.id, e]));
  for (const e of input.events) {
    if ((e.policyStatus === "superseded") !== Boolean(e.supersededByEventId))
      fail(`event:${e.id}: policyStatus ${e.policyStatus} disagrees with supersededByEventId ${e.supersededByEventId ?? "null"}`);
    const successor = e.supersededByEventId ? eventsById.get(e.supersededByEventId) : undefined;
    if (successor && successor.date < e.date) fail(`event:${e.id}: superseded by an older event ${successor.id}`);
    const seen = new Set<string>();
    for (let at: string | null | undefined = e.id; at; at = eventsById.get(at)?.supersededByEventId) {
      if (seen.has(at)) fail(`event:${e.id}: supersession cycle through ${at}`);
      seen.add(at);
    }
  }
  // Two organizations may share a name only when one name_disambiguation entry lists both.
  const distinctPairs = (a: string, b: string) =>
    registry.entries.some((e) => e.kind === "name_disambiguation" && e.collection === "organizations" && e.ids.includes(a) && e.ids.includes(b));
  const nameOwners = new Map<string, string[]>();
  for (const o of input.organizations) {
    for (const n of new Set([o.name, ...o.aliases].map(normName).filter(Boolean))) {
      const owners = nameOwners.get(n) ?? [];
      for (const owner of owners)
        if (owner !== o.id && !distinctPairs(owner, o.id)) fail(`organization name or alias "${n}" names both ${owner} and ${o.id}`);
      if (!owners.includes(o.id)) owners.push(o.id);
      nameOwners.set(n, owners);
    }
  }

  // 2. Nodes.
  const nodes = new Map<string, AsOfNode>();
  for (const [key, { type, record }] of records) {
    const own = ownSourceIds(type, record);
    if (!own.length && type !== "material" && type !== "jurisdiction") fail(`uncited ${type} node: ${record.id}`);
    for (const id of own) sourceDate(id); // fail closed on an unresolved citation
    nodes.set(key, {
      key, type, id: record.id,
      label: nodeLabel(type, record),
      digest: recordDigest(record),
      firstEvidenced: type === "source" ? sourcePublicDate(record as Source) : earliest(own.map(sourceDate)),
    });
  }
  // A child row (financing, control clause, designation) is first evidenced by the sources of its
  // own status history, never before its event. Evidence entries for peripheral fields (a location,
  // a material list) may predate the row and do not date it.
  const parentEvent = new Map<string, string>();
  for (const [key, { type, record }] of records) {
    if (type !== "financial_commitment" && type !== "control_measure" && type !== "project_designation") continue;
    const row = record as FinancialCommitment | ControlMeasure | ProjectDesignation;
    const history: readonly { sourceId: string }[] = "financialStatusHistory" in row ? row.financialStatusHistory : row.statusHistory;
    const eventKey = nodeKey("event", row.eventId);
    const event = nodes.get(eventKey);
    if (!event) return fail(`dangling parent event ${eventKey} of ${key}`);
    parentEvent.set(key, eventKey);
    const node = nodes.get(key)!;
    const own = history.length ? earliest(history.map((e) => sourceDate(e.sourceId))) : node.firstEvidenced;
    node.firstEvidenced = [own, event.firstEvidenced].reduce<PublicDate | null>(
      (max, d) => (d === null ? max : max === null || d.date > max.date ? d : max),
      null,
    );
  }

  // 3. Edges, read through the registry.
  const edges = new Map<string, Omit<GraphEdge, "fingerprint" | "evidenceBoundary">>();
  const add = (type: RelationshipType, fromId: string, toId: string, cites: readonly Cite[]) => {
    const def: RelationshipDefinition | undefined = (RELATIONSHIP_TYPES as Record<string, RelationshipDefinition>)[type];
    if (!def) return fail(`unknown relationship type: ${type}`);
    const from = nodeKey(def.from, fromId);
    const to = nodeKey(def.to, toId);
    if (!nodes.has(from)) fail(`dangling ${type} source endpoint: ${from}`);
    if (!nodes.has(to)) fail(`dangling ${type} target endpoint: ${to} (from ${from})`);
    if (from === to) fail(`self-relationship: ${type} ${from}`);
    if (!cites.length) fail(`uncited ${def.evidenceClass} edge: ${type} ${from} -> ${to}`);
    const citations = cites.map((c) => {
      const s = sources.get(c.sourceId);
      if (!s) return fail(`unresolved source ${c.sourceId} on ${type} ${from} -> ${to}`);
      return { sourceId: c.sourceId, locator: c.locator ?? null, sourcePublishedOn: s.datePublished ?? null, sourceAccessedOn: s.dateAccessed };
    });
    const id = `${type}|${from}|${to}`;
    const existing = edges.get(id);
    if (existing) existing.citations.push(...citations);
    else
      edges.set(id, {
        id, type, evidenceClass: def.evidenceClass, granularity: def.granularity,
        attestation: def.attestation ?? "recorded_field", from, to, citations,
        validity: "not_stated", causalEffect: "not_asserted", moneyAllocation: def.moneyAllocation,
      });
  };
  const supporting = (row: { evidence: readonly (Cite & { supports: readonly string[] })[] }, key: string) =>
    row.evidence.filter((e) => e.supports.includes(key));
  const recordCites = (ids: readonly string[]) => ids.map((sourceId) => ({ sourceId, locator: null }));

  for (const e of input.events) {
    add("event_jurisdiction", e.id, e.jurisdiction, recordCites(e.sourceIds));
    for (const m of e.affectedMaterialIds) add("event_affects_material", e.id, m, recordCites(e.sourceIds));
    // A supersession is attested by the successor's sources; the superseded event's own documents predate it.
    if (e.supersededByEventId) {
      const successor = input.events.find((x) => x.id === e.supersededByEventId);
      add("event_superseded_by", e.id, e.supersededByEventId, recordCites(successor?.sourceIds ?? []));
    }
  }
  for (const f of input.framing) {
    add("framing_event", f.id, f.eventId, [{ sourceId: f.sourceId }]);
    add("framing_stated_by", f.id, f.actor, [{ sourceId: f.sourceId }]);
  }
  for (const c of input.finances) {
    add("event_finance", c.eventId, c.id, c.evidence);
    if (c.projectId !== null) add("allocative_finance_project", c.id, c.projectId, supporting(c, "project"));
    for (const p of c.associatedProjectIds ?? []) {
      if (p === c.projectId) fail(`one project cannot be both allocated and only associated: ${c.id}`);
      add("nonallocative_finance_project_association", c.id, p, supporting(c, "project"));
    }
    for (const r of c.relationships) {
      const type = r.relationship === "part_of" ? "finance_part_of" : r.relationship === "drawn_from" ? "finance_drawn_from" : null;
      if (!type) fail(`unsupported financial relationship: ${String(r.relationship)} on ${c.id}`);
      add(type as RelationshipType, c.id, r.commitmentId, [r]);
    }
    for (const o of c.providerOrgIds) add("finance_provided_by", c.id, o, supporting(c, "provider"));
    for (const o of c.recipientOrgIds) add("finance_received_by", c.id, o, supporting(c, "recipient"));
    if (c.programmeId) add("finance_under_programme", c.id, c.programmeId, supporting(c, "programme"));
    for (const m of c.materialIds) add("finance_covers_material", c.id, m, supporting(c, "materials"));
  }
  for (const m of input.controls) {
    add("event_control", m.eventId, m.id, m.evidence);
    for (const mat of m.materialIds) add("control_covers_material", m.id, mat, supporting(m, "materials"));
    for (const e of m.legalBasisEventIds) add("control_legal_basis", m.id, e, supporting(m, "legal_basis"));
    for (const t of m.modifiesMeasureIds) add("control_modifies_control", m.id, t, supporting(m, "modified_measures"));
  }
  for (const o of input.organizations) {
    for (const p of o.parents) {
      const type = p.relationship === "part_of" ? "organization_part_of" : p.relationship === "established_by" ? "organization_established_by" : null;
      if (!type) fail(`unsupported organization link: ${String(p.relationship)} on ${o.id}`);
      add(type as RelationshipType, o.id, p.organizationId, [p]);
    }
  }
  for (const p of input.projects) {
    for (const o of p.sponsorOrgIds) add("project_sponsored_by", p.id, o, supporting(p, "sponsors"));
    for (const m of p.materialIds) add("project_covers_material", p.id, m, supporting(p, "materials"));
  }
  for (const g of input.programmes) {
    for (const o of g.administeringOrgIds) add("programme_administered_by", g.id, o, supporting(g, "administrators"));
    if (g.parentProgrammeId) add("programme_part_of", g.id, g.parentProgrammeId, supporting(g, "parent"));
  }
  for (const d of input.designations) {
    add("event_designation", d.eventId, d.id, d.evidence);
    add("project_designation", d.id, d.projectId, supporting(d, "project"));
    add("designation_under_programme", d.id, d.programmeId, supporting(d, "programme"));
    for (const o of d.holderOrgIds) add("designation_held_by", d.id, o, supporting(d, "holders"));
  }
  for (const m of input.milestones) {
    if (!m.reviewedBy.trim()) fail(`milestone lacks a human reviewer: ${m.id}`);
    if ((m.claimMode === "occurred" && m.targetOn !== null) || (m.claimMode === "planned" && m.occurredOn !== null))
      fail(`milestone conflates occurred and target clocks: ${m.id}`);
    add("reviewed_project_milestone", m.projectId, m.id, [{ sourceId: m.sourceId, locator: m.locator }]);
  }

  // 4. Normalize citations; compute boundaries and fingerprints.
  let finalEdges: GraphEdge[] = [...edges.values()].map((e) => {
    const unique = new Map<string, GraphCitation>();
    for (const c of e.citations) unique.set(JSON.stringify([c.sourceId, c.locator]), c);
    const citations = [...unique.values()].sort((a, b) => lex(a.sourceId, b.sourceId) || lex(a.locator ?? "", b.locator ?? ""));
    return finishEdge({ ...e, citations });
  });
  let finalNodes = [...nodes.values()];

  // 5. Source-evidence as-of view.
  if (asOf !== null) {
    const visibleOn = (n: AsOfNode) =>
      n.firstEvidenced === null ? n.type === "material" || n.type === "jurisdiction" : n.firstEvidenced.date <= asOf;
    finalNodes = finalNodes
      .filter((n) => visibleOn(n) && (!parentEvent.has(n.key) || visibleOn(nodes.get(parentEvent.get(n.key)!)!)))
      .map((n) => withStatus(n, records.get(n.key)!.record, asOf, (id) => sources.get(id)));
    const present = new Set(finalNodes.map((n) => n.key));
    finalEdges = finalEdges.flatMap((e) => {
      if (!present.has(e.from) || !present.has(e.to)) return [];
      const citations = e.citations.filter((c) => (c.sourcePublishedOn ?? c.sourceAccessedOn) <= asOf);
      return citations.length ? [finishEdge({ ...e, citations })] : [];
    });
  }

  finalNodes.sort((a, b) => lex(a.key, b.key));
  finalEdges.sort((a, b) => lex(a.id, b.id));
  return assemble(finalNodes, finalEdges, options.corpus ?? null, asOf, registry, (key) => records.get(key)!.record);
}

function finishEdge(e: Omit<GraphEdge, "fingerprint" | "evidenceBoundary"> | GraphEdge): GraphEdge {
  const rest = { ...e } as Omit<GraphEdge, "fingerprint" | "evidenceBoundary"> & Partial<Pick<GraphEdge, "fingerprint" | "evidenceBoundary">>;
  delete rest.fingerprint;
  delete rest.evidenceBoundary;
  const evidenceBoundary = earliest(
    rest.citations.map((c) =>
      c.sourcePublishedOn
        ? ({ date: c.sourcePublishedOn, basis: "source_published" } as const)
        : ({ date: c.sourceAccessedOn, basis: "source_accessed" } as const),
    ),
  )!;
  const body = { ...rest, evidenceBoundary };
  return { ...body, fingerprint: recordDigest(body) };
}

const RELEASES_POINTER =
  "Archived releases are stored under data/releases/<dataset>/<date>/ (for example data/releases/controls/2026-11-12/). This view is computed from the current corpus and is not one of them.";

function coverageOf(nodes: readonly AsOfNode[], recordOf: (key: string) => AnyRecord): GraphCoverage {
  const cov: GraphCoverage = {
    financialCommitments: { total: 0, implementationStatusNotRecorded: 0, implementationStatusRecorded: 0, withUndatedFinancialStatusEntry: 0 },
    controlMeasures: { total: 0, withStatedUntil: 0, withUndatedStatusEntry: 0 },
  };
  for (const n of nodes) {
    if (n.type === "financial_commitment") {
      const c = recordOf(n.key) as FinancialCommitment;
      cov.financialCommitments.total++;
      if (c.implementationStatusHistory.length === 0) cov.financialCommitments.implementationStatusNotRecorded++;
      else cov.financialCommitments.implementationStatusRecorded++;
      if (c.financialStatusHistory.some((e) => e.date === null)) cov.financialCommitments.withUndatedFinancialStatusEntry++;
    } else if (n.type === "control_measure") {
      const m = recordOf(n.key) as ControlMeasure;
      cov.controlMeasures.total++;
      if (m.statusHistory.some((e) => e.until)) cov.controlMeasures.withStatedUntil++;
      if (m.statusHistory.some((e) => e.date === null)) cov.controlMeasures.withUndatedStatusEntry++;
    }
  }
  return cov;
}

function assemble(
  nodes: AsOfNode[],
  edges: GraphEdge[],
  corpus: CorpusMeta | null,
  asOf: string | null,
  registry: LifecycleRegistry,
  recordOf: (key: string) => AnyRecord,
): IntelligenceGraph {
  const nodeCounts: Record<string, number> = {};
  for (const t of GRAPH_NODE_TYPES) nodeCounts[t] = 0;
  for (const n of nodes) nodeCounts[n.type]++;
  const edgeCounts: Record<string, number> = {};
  for (const t of RELATIONSHIP_TYPE_NAMES) edgeCounts[t] = 0;
  for (const e of edges) edgeCounts[e.type]++;
  const graphDigest = sha256(
    nodes.map((n) => `N\t${n.key}\t${recordDigest(n)}\n`).join("") + edges.map((e) => `E\t${e.id}\t${e.fingerprint}\n`).join(""),
  );
  const view: GraphView =
    asOf === null
      ? { kind: "current" }
      : {
          kind: "source_evidence_as_of",
          asOf,
          rule: "Nodes and citations whose sources were public on or before the date (publication date, else Stratellar's access date), read from the current corpus. This is not what Stratellar had published on that date: records added later about earlier sources appear. Status readings are given on two clocks, recordSaysOn and publiclyEvidencedOn.",
          notARelease: true,
          releases: RELEASES_POINTER,
          afterCorpusCutoff: corpus ? asOf > corpus.releasedOn : null,
          evidenceDateBasis:
            "Each reading names the date basis of the entry it selected (evidenceBasis). recordSaysOn counts an undated financial entry from its source's publication date, else the financial review date, else the source access date. publiclyEvidencedOn counts it from the source's publication date, else the source access date. An undated control entry counts only after an earlier dated entry, as the public control-status rule does.",
        };
  const graph = {
    schema: INTELLIGENCE_GRAPH_SCHEMA as typeof INTELLIGENCE_GRAPH_SCHEMA,
    internal: true as const,
    corpus,
    view,
    identity: {
      nodeKey: "type:id. Ids are permanent and never reused; a type is part of identity.",
      edgeId: "relationshipType|fromKey|toKey. Relationship types are never renamed.",
      withdrawn: "A withdrawn id is not served as a node. It resolves to a tombstone through the lifecycle registry (data/lifecycle/registry.json, resolveId in lib/lifecycle.ts); identity.redirects lists the retired ids with their successors, if any.",
      redirects: identityRedirects(registry),
    },
    counts: { nodes: nodeCounts, edges: edgeCounts },
    coverage: coverageOf(nodes, recordOf),
    graphDigest,
    nodes,
    edges,
    exclusions: GRAPH_EXCLUSIONS,
  };
  return { ...graph, envelopeDigest: envelopeDigestOf(graph) };
}

// --- Status on two clocks -----------------------------------------------------------------

type SourceLookup = (id: string) => Source | undefined;

/**
 * The date from which a financial-status entry counts, and what kind of date it is: its own date
 * (`stated`), else its source's publication date, else the financial-review date, else the source
 * access date. The same rule as financialStatusEvidence in lib/capital-control.ts, resolved against
 * the sources the caller passes so that a build reads only its own inputs.
 */
export function financialStatusEvidenceWith(
  c: FinancialCommitment,
  e: FinancialStatusEntry,
  source: SourceLookup,
): { date: string; basis: FinancialStatusEvidenceBasis } | null {
  if (e.date !== null) return { date: e.date, basis: "stated" };
  const s = source(e.sourceId);
  if (s?.datePublished) return { date: s.datePublished, basis: "source_published" };
  if (c.lifecycleReview?.financialStatusCheckedAt) return { date: c.lifecycleReview.financialStatusCheckedAt, basis: "review_checked" };
  return s?.dateAccessed ? { date: s.dateAccessed, basis: "source_accessed" } : null;
}

/** Last entry, in history order, whose evidence boundary is on or before `date` (financialStatusEntryOn's rule). */
export function financialStatusEntryOnWith(
  c: FinancialCommitment,
  date: string,
  source: SourceLookup,
  history: readonly FinancialStatusEntry[] = c.financialStatusHistory,
): FinancialStatusEntry | null {
  let entry: FinancialStatusEntry | null = null;
  for (const e of history) {
    const b = financialStatusEvidenceWith(c, e, source);
    if (b !== null && b.date <= date) entry = e;
  }
  return entry;
}

/** legalStandingOn's mapping from a status to its legal standing. */
export function legalStandingOf(status: FinancialStatus | null): LegalStanding | null {
  if (status === null) return null;
  if (ENDED_FINANCIAL_STATUSES.includes(status)) return "ended";
  if (BINDING_FINANCIAL_STATUSES.includes(status)) return "binding";
  if (NOT_YET_BINDING_FINANCIAL_STATUSES.includes(status)) return "not_yet_binding";
  return "status_not_stated";
}

const publicBy = (source: SourceLookup, sourceId: string, date: string) => {
  const s = source(sourceId);
  return s !== undefined && sourcePublicDate(s).date <= date;
};

/**
 * Public-clock financial boundary: the entry's own date, else its source's publication date, else
 * the source's access date. The financial review date is not a public date and never counts here.
 */
export function publicFinancialEvidence(e: FinancialStatusEntry, source: SourceLookup): EvidenceBasis | null {
  if (e.date !== null) return { date: e.date, basis: "stated" };
  const s = source(e.sourceId);
  return s ? { date: sourcePublicDate(s).date, basis: sourcePublicDate(s).basis } : null;
}

/** Last entry, in history order, that was public on `date` and whose public-clock boundary is on or before it. */
export function publicFinancialEntryOn(c: FinancialCommitment, date: string, source: SourceLookup): FinancialStatusEntry | null {
  let entry: FinancialStatusEntry | null = null;
  for (const e of c.financialStatusHistory) {
    if (!publicBy(source, e.sourceId, date)) continue;
    const b = publicFinancialEvidence(e, source);
    if (b !== null && b.date !== null && b.date <= date) entry = e;
  }
  return entry;
}

/**
 * Implementation-status and designation entries: a dated entry counts from its date, an undated
 * entry from its source's public date. Returns the entry with the basis of its date.
 */
function entryOnWithBasis<S extends string>(
  history: readonly StatusEntry<S>[],
  date: string,
  source: SourceLookup,
): { entry: StatusEntry<S>; basis: EvidenceBasis } | null {
  let hit: { entry: StatusEntry<S>; basis: EvidenceBasis } | null = null;
  for (const e of history) {
    const s = source(e.sourceId);
    const b: EvidenceBasis | null = e.date !== null ? { date: e.date, basis: "stated" } : s ? { date: sourcePublicDate(s).date, basis: sourcePublicDate(s).basis } : null;
    if (b !== null && b.date !== null && b.date <= date) hit = { entry: e, basis: b };
  }
  return hit;
}

function simpleReading<S extends string>(history: readonly StatusEntry<S>[], date: string, source: SourceLookup): StatusReading<S> {
  const said = entryOnWithBasis(history, date, source);
  const shown = entryOnWithBasis(history.filter((e) => publicBy(source, e.sourceId, date)), date, source);
  return {
    recordSaysOn: said?.entry.status ?? null,
    publiclyEvidencedOn: shown?.entry.status ?? null,
    evidenceBasis: { recordSaysOn: said?.basis ?? null, publiclyEvidencedOn: shown?.basis ?? null },
  };
}

/**
 * A control measure's status on `date` on both clocks. Both clocks use the public API's rule
 * (controlEntryOn, controlEndPassed in lib/capital-control.ts): the last dated entry on or before
 * the date, an undated entry counting only after an earlier dated one, and a stated end passing
 * only when `until` is before the date. The public clock first drops entries whose source was not
 * public by the date, so a scheduled change it cannot see does not mask a passed end.
 */
export function controlReadingOn(m: ControlMeasure, date: string, source: SourceLookup): ControlStatusReading {
  const read = (measure: ControlMeasure) => {
    const entry = controlEntryOn(measure, date);
    const basis: EvidenceBasis | null = entry === null ? null : entry.date !== null ? { date: entry.date, basis: "stated" } : { date: null, basis: "undated_follows_dated_entry" };
    return { status: entry?.status ?? null, until: entry?.until ?? null, endPassed: controlEndPassed(measure, date), basis };
  };
  const said = read(m);
  const shown = read({ ...m, statusHistory: m.statusHistory.filter((e) => publicBy(source, e.sourceId, date)) });
  return {
    recordSaysOn: said.status,
    publiclyEvidencedOn: shown.status,
    evidenceBasis: { recordSaysOn: said.basis, publiclyEvidencedOn: shown.basis },
    statedUntil: { recordSaysOn: said.until, publiclyEvidencedOn: shown.until },
    endPassed: { recordSaysOn: said.endPassed, publiclyEvidencedOn: shown.endPassed },
  };
}

function withStatus(node: AsOfNode, record: AnyRecord, asOf: string, source: SourceLookup): AsOfNode {
  switch (node.type) {
    case "financial_commitment": {
      const c = record as FinancialCommitment;
      const saidEntry = financialStatusEntryOnWith(c, asOf, source);
      const shownEntry = publicFinancialEntryOn(c, asOf, source);
      const said = saidEntry?.status ?? null;
      const shown = shownEntry?.status ?? null;
      const evidenceBasis = {
        recordSaysOn: saidEntry ? financialStatusEvidenceWith(c, saidEntry, source) : null,
        publiclyEvidencedOn: shownEntry ? publicFinancialEvidence(shownEntry, source) : null,
      };
      const impl: ImplementationReading =
        c.implementationStatusHistory.length === 0
          ? { recordSaysOn: "not_recorded", publiclyEvidencedOn: "not_recorded", evidenceBasis: { recordSaysOn: null, publiclyEvidencedOn: null } }
          : simpleReading<ImplementationStatus | "not_recorded">(c.implementationStatusHistory, asOf, source);
      return {
        ...node,
        financialStatus: { recordSaysOn: said, publiclyEvidencedOn: shown, evidenceBasis },
        legalStanding: { recordSaysOn: legalStandingOf(said), publiclyEvidencedOn: legalStandingOf(shown), evidenceBasis },
        implementationStatus: impl,
      };
    }
    case "control_measure":
      return { ...node, controlStatus: controlReadingOn(record as ControlMeasure, asOf, source) };
    case "project_designation":
      return { ...node, designationStatus: simpleReading((record as ProjectDesignation).statusHistory, asOf, source) };
    default:
      return node;
  }
}

// --- Lifecycle: compare two builds ----------------------------------------------------------

export type GraphDiff = {
  from: string;
  to: string;
  addedNodes: string[];
  removedNodes: string[];
  /** The record itself changed: its digest (the record-index sha256) differs. */
  changedNodes: string[];
  /** The record is unchanged but what the build derives from it differs: an as-of status reading or `firstEvidenced` (for example after a source's date was corrected). */
  derivedChangedNodes: string[];
  addedEdges: string[];
  /** `endpointRemoved` is true when the edge went because an endpoint record is no longer served. */
  removedEdges: { id: string; endpointRemoved: boolean }[];
  changedEdges: string[];
  note: string;
};

/**
 * Additions, removals and changes between two builds, by stable key. It cannot
 * tell a correction from a real-world change: neither the seed nor the record
 * index carries a correction annotation, so no change is labelled a correction.
 */
export function diffGraphs(prev: IntelligenceGraph, next: IntelligenceGraph): GraphDiff {
  const pn = new Map(prev.nodes.map((n) => [n.key, n.digest]));
  const nn = new Map(next.nodes.map((n) => [n.key, n.digest]));
  const pw = new Map(prev.nodes.map((n) => [n.key, recordDigest(n)]));
  const nw = new Map(next.nodes.map((n) => [n.key, recordDigest(n)]));
  const pe = new Map(prev.edges.map((e) => [e.id, e.fingerprint]));
  const ne = new Map(next.edges.map((e) => [e.id, e.fingerprint]));
  const sorted = (xs: Iterable<string>) => [...xs].sort(lex);
  const prevEdgeById = new Map(prev.edges.map((e) => [e.id, e]));
  return {
    from: prev.graphDigest,
    to: next.graphDigest,
    addedNodes: sorted([...nn.keys()].filter((k) => !pn.has(k))),
    removedNodes: sorted([...pn.keys()].filter((k) => !nn.has(k))),
    changedNodes: sorted([...nn.keys()].filter((k) => pn.has(k) && pn.get(k) !== nn.get(k))),
    derivedChangedNodes: sorted([...nn.keys()].filter((k) => pn.has(k) && pn.get(k) === nn.get(k) && pw.get(k) !== nw.get(k))),
    addedEdges: sorted([...ne.keys()].filter((k) => !pe.has(k))),
    removedEdges: sorted([...pe.keys()].filter((k) => !ne.has(k))).map((id) => {
      const e = prevEdgeById.get(id)!;
      return { id, endpointRemoved: !nn.has(e.from) || !nn.has(e.to) };
    }),
    changedEdges: sorted([...ne.keys()].filter((k) => pe.has(k) && pe.get(k) !== ne.get(k))),
    note: "Additions, removals and changes only. changedNodes are record changes; derivedChangedNodes are unchanged records whose status reading or first-evidenced date differs. A change may be a correction or a real-world development; the corpus does not record which.",
  };
}
