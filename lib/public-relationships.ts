/**
 * The connected Intelligence API, served at `/api/v1/relationships` (Phase III).
 *
 * A public, read-only projection of the intelligence graph: every published record as a node and
 * every structural or evidenced relationship between them as an edge, with the rules a consumer
 * needs to read them. It is built field by field from the published-corpus graph
 * (lib/intelligence-graph-data.ts, which reads only the public loaders in lib/data.ts). The graph
 * object itself is internal and is never serialized: this module copies the fields a public
 * consumer may see and writes its own public statements for the rest.
 *
 * What is served:
 * - nodes and edges verbatim, so a consumer can recompute every edge fingerprint, every node
 *   digest against /api/v1/record-index and the graphDigest;
 * - only the two evidence classes the graph emits (structural_reference, evidenced_relationship);
 * - the relationship-type registry (meaning, what a type does not mean, the canonical field);
 * - release identity (corpus version, dates, corpusDigest) and a responseDigest by exclusion.
 *
 * What is not served: the lifecycle registry and its redirects, coverage counts, as-of views, any
 * status reading, money totals, the watchlist, market series and anything outside the published
 * seed. Nothing here imports lib/private/ or reads STRATELLAR_PRIVATE_CORPUS_DIR.
 *
 * Deterministic: no wall-clock reads, no randomness; the result is memoized per process.
 */
import { datasetLicense, type DatasetCollectionKey } from "./dataset-metadata";
import { MANIFEST_PATH, RECORD_INDEX_URL } from "./dataset-manifest";
import { omit } from "./intelligence-digests";
import {
  RELATIONSHIP_TYPES,
  RELATIONSHIP_TYPE_NAMES,
  type GraphCitation,
  type GraphEdge,
  type GraphNode,
  type GraphNodeType,
  type PublicDate,
  type RelationshipType,
} from "./intelligence-graph";
import { buildPublishedIntelligenceGraph } from "./intelligence-graph-data";
import { recordDigest } from "./record-index";

export const RELATIONSHIPS_SCHEMA = "stratellar-relationships/1";
export const RELATIONSHIPS_CONTRACT_VERSION = "1.0.0";
export const RELATIONSHIPS_PATH = "/api/v1/relationships";

/** The evidence classes this endpoint serves. Derived associations and analytical hypotheses are never served. */
export const SERVED_EVIDENCE_CLASSES = ["structural_reference", "evidenced_relationship"] as const;
export type ServedEvidenceClass = (typeof SERVED_EVIDENCE_CLASSES)[number];

/** Node type → the public collection that serves the record. Every node is one record of one collection. */
export const NODE_COLLECTIONS: Record<GraphNodeType, { collection: DatasetCollectionKey; list: string; record: string | null }> = {
  event: { collection: "events", list: "/api/v1/events", record: "/api/v1/events/{id}" },
  framing_claim: { collection: "framing", list: "/api/v1/framing", record: null },
  material: { collection: "materials", list: "/api/v1/materials", record: null },
  jurisdiction: { collection: "jurisdictions", list: "/api/v1/actors", record: null },
  source: { collection: "sources", list: "/api/v1/sources", record: null },
  financial_commitment: { collection: "financialCommitments", list: "/api/v1/financial-commitments", record: "/api/v1/financial-commitments/{id}" },
  control_measure: { collection: "controlMeasures", list: "/api/v1/control-measures", record: "/api/v1/control-measures/{id}" },
  organization: { collection: "organizations", list: "/api/v1/organizations", record: "/api/v1/organizations/{id}" },
  project: { collection: "projects", list: "/api/v1/projects", record: "/api/v1/projects/{id}" },
  programme: { collection: "programmes", list: "/api/v1/programmes", record: "/api/v1/programmes/{id}" },
  project_designation: { collection: "projectDesignations", list: "/api/v1/project-designations", record: "/api/v1/project-designations/{id}" },
  project_milestone: { collection: "projectMilestones", list: "/api/v1/project-milestones", record: null },
};

export type PublicNode = {
  key: string;
  type: GraphNodeType;
  id: string;
  label: string;
  digest: string;
  firstEvidenced: PublicDate | null;
};

export type PublicEdge = {
  id: string;
  type: RelationshipType;
  evidenceClass: ServedEvidenceClass;
  granularity: GraphEdge["granularity"];
  attestation: GraphEdge["attestation"];
  from: string;
  to: string;
  citations: GraphCitation[];
  evidenceBoundary: PublicDate;
  validity: "not_stated";
  causalEffect: "not_asserted";
  moneyAllocation: GraphEdge["moneyAllocation"];
  fingerprint: string;
};

/** Public statements of the rules. Written for consumers; no internal paths or working notes. */
const RULES = {
  identity: {
    nodeKey: "type:id. A record id is permanent and is never reused; the type is part of the key.",
    edgeId: "relationshipType|fromKey|toKey. A relationship type is never renamed; a successor type is added instead.",
    withdrawn: "A record withdrawn from public output is not served as a node, and edges to it are not served. Its id is not reassigned.",
  },
  evidenceClasses: {
    structural_reference: "Containment or citation read from a canonical field: a clause belongs to an event, a commitment is a row of an event, a framing quote is attached to an event.",
    evidenced_relationship: "A substantive link that a canonical field states and a cited source supports, such as a commitment recorded against a project or an organization recorded as a provider.",
    notServed: "No derived association (stacks, roll-ups, co-occurrence) and no analytical hypothesis is served. Every edge is one recorded field of one published record.",
  },
  granularities: {
    link: "The link names its own source and locator.",
    field_group: "The cited sources support the field group the link is read from. When a field lists several targets, a source supports the group, not necessarily each target.",
    record: "The citations are one record's whole source list; the link has no field-level evidence. For event_jurisdiction and event_affects_material it is the event's sourceIds. For event_finance, event_control and event_designation it is the child row's evidence entries, with their locators. For event_superseded_by it is the successor event's sourceIds, because the superseded event's own documents predate the change.",
  },
  attestations: {
    recorded_field: "A coded field of a published record, cited to its sources.",
    publisher_statement_reviewed: "A publisher's own statement, checked by a human reviewer against the source. It is the publisher's account, not independent verification.",
    quoted_official_framing: "An attributed quotation of official text. It is framing, not an established fact or the operative legal effect.",
  },
  edgeFields: {
    citations: "The sources behind the edge, each with the locator where the record gives one, the source's publication date (null when not stated) and Stratellar's access date.",
    evidenceBoundary: "The earliest public date among the citations: a source's publication date, else its access date (basis says which). It is when the evidence became public, not when the relationship began.",
    validity: "Always not_stated. An edge carries no start or end date; none is inferred from event dates.",
    causalEffect: "Always not_asserted. An edge never states that one record caused, enabled or responded to another.",
    moneyAllocation: "attributable_reference_only: a commitment is recorded against the target, but the edge carries no amount and amounts are never totalled here. nonallocative: an unsplit amount that supports several projects; no share is attributed to any one. not_applicable: no money is involved.",
    fingerprint: "sha256 of the edge's canonical JSON without the fingerprint field.",
  },
  nodeFields: {
    digest: "sha256 of the record's canonical JSON as its list endpoint serves it. It equals the record's digest in /api/v1/record-index.",
    label: "A short display label built from the record. Use the record itself for its content.",
    firstEvidenced: "The earliest public date (publication, else access; basis says which) among a record's sources. For events, framing claims, organizations, projects, programmes and milestones these are the record's own sources, and for a source node it is its own date. For a child row (financial commitment, control clause, designation) they are the sources of its status history (its evidence sources if the history is empty), and the date is never earlier than its parent event's firstEvidenced. Evidence for peripheral fields does not date a row. Null for materials and jurisdictions, which are reference records without sources.",
  },
  exclusions: [
    "A shared material, stage, date or jurisdiction never creates an edge. Reaching a control clause through a material node is a material-level path, not exposure of an entity or a transaction.",
    "No money totals, shares, ratios or scores appear on nodes or edges. Totals by currency and instrument are served by /api/v1/capital-control/summary under its counting rules.",
    "Free-text fields (issuing body, legal authority, target entities, locations) are not resolved to nodes.",
    "Market series, the watchlist and records not yet published are outside this representation.",
    "The absence of an edge is not evidence that no relationship exists. Coverage is selective and uneven across jurisdictions, materials and instruments.",
  ],
} as const;

/** Temporal scope of this representation. */
const READING = {
  kind: "current_corpus",
  statement:
    "Every node and edge is read from the current published corpus identified by corpus.version and corpus.corpusDigest. Dates on edges and nodes say when evidence became public; they do not reconstruct what Stratellar had published on an earlier date.",
  notAHistoricalReconstruction: true,
  statusReadings:
    "No legal, financial, implementation or designation status is served here. Read status from the record endpoints and /api/v1/control-status, which state the date they are evaluated on.",
  archivedReleases:
    "Earlier releases are not reconstructed from this representation. Where an archived release exists it is a separate file with its own digests; a later corpus does not change it.",
} as const;

type Obj = Record<string, unknown>;

const projectNode = (n: GraphNode): PublicNode => ({
  key: n.key,
  type: n.type,
  id: n.id,
  label: n.label,
  digest: n.digest,
  firstEvidenced: n.firstEvidenced === null ? null : { date: n.firstEvidenced.date, basis: n.firstEvidenced.basis },
});

function projectEdge(e: GraphEdge): PublicEdge {
  if (!(SERVED_EVIDENCE_CLASSES as readonly string[]).includes(e.evidenceClass)) {
    throw new Error(`relationships: edge ${e.id} has evidence class ${e.evidenceClass}, which is never served`);
  }
  return {
    id: e.id,
    type: e.type,
    evidenceClass: e.evidenceClass as ServedEvidenceClass,
    granularity: e.granularity,
    attestation: e.attestation,
    from: e.from,
    to: e.to,
    citations: e.citations.map((c) => ({
      sourceId: c.sourceId,
      locator: c.locator,
      sourcePublishedOn: c.sourcePublishedOn,
      sourceAccessedOn: c.sourceAccessedOn,
    })),
    evidenceBoundary: { date: e.evidenceBoundary.date, basis: e.evidenceBoundary.basis },
    validity: e.validity,
    causalEffect: e.causalEffect,
    moneyAllocation: e.moneyAllocation,
    fingerprint: e.fingerprint,
  };
}

/** The digest rule for the whole response, by exclusion. */
export const RESPONSE_DIGEST_RULE =
  "sha256 of the canonical JSON of the whole response object except the responseDigest field. Canonical JSON: object keys sorted by UTF-16 code unit at every depth, array order kept, no insignificant whitespace, UTF-8 (the record-index canonicalization).";
export const GRAPH_DIGEST_RULE =
  "sha256 of the UTF-8 text formed by one line per node, in served order, `N\\t{key}\\t{sha256 of the node's canonical JSON}\\n`, followed by one line per edge, in served order, `E\\t{id}\\t{fingerprint}\\n`.";

export const responseDigestOf = (body: Obj) => recordDigest(omit(body, ["responseDigest"]));

export function buildPublicRelationships() {
  const g = buildPublishedIntelligenceGraph(null);
  if (g.view.kind !== "current") throw new Error("relationships: only the current view is served");
  if (!g.corpus) throw new Error("relationships: the published graph has no corpus identity");

  const nodes = g.nodes.map(projectNode);
  const edges = g.edges.map(projectEdge);

  const nodeCounts: Record<string, number> = {};
  for (const t of Object.keys(NODE_COLLECTIONS)) nodeCounts[t] = 0;
  for (const n of nodes) nodeCounts[n.type]++;
  const edgeCounts: Record<string, number> = {};
  for (const t of RELATIONSHIP_TYPE_NAMES) edgeCounts[t] = 0;
  for (const e of edges) edgeCounts[e.type]++;

  const nodeTypes = (Object.keys(NODE_COLLECTIONS) as GraphNodeType[]).map((type) => ({
    type,
    collection: NODE_COLLECTIONS[type].collection,
    list: NODE_COLLECTIONS[type].list,
    record: NODE_COLLECTIONS[type].record,
    count: nodeCounts[type],
  }));

  const relationshipTypes = RELATIONSHIP_TYPE_NAMES.map((type) => {
    const d = RELATIONSHIP_TYPES[type];
    return {
      type,
      from: d.from,
      to: d.to,
      evidenceClass: d.evidenceClass,
      granularity: d.granularity,
      attestation: d.attestation ?? "recorded_field",
      field: d.field,
      supportsKey: d.supportsKey,
      meaning: d.meaning,
      doesNotMean: d.doesNotMean,
      moneyAllocation: d.moneyAllocation,
      count: edgeCounts[type],
    };
  });
  for (const r of relationshipTypes)
    if (!(SERVED_EVIDENCE_CLASSES as readonly string[]).includes(r.evidenceClass))
      throw new Error(`relationships: relationship type ${r.type} has an unserved evidence class`);

  const unsigned = {
    schema: RELATIONSHIPS_SCHEMA,
    contractVersion: RELATIONSHIPS_CONTRACT_VERSION,
    corpus: {
      version: g.corpus.version,
      releasedOn: g.corpus.releasedOn,
      legalStatusAsOf: g.corpus.legalStatusAsOf,
      corpusDigest: g.corpus.corpusDigest,
      recordIndex: RECORD_INDEX_URL,
      manifest: MANIFEST_PATH,
    },
    graph: {
      schema: g.schema,
      graphDigest: g.graphDigest,
      graphDigestRule: GRAPH_DIGEST_RULE,
    },
    reading: READING,
    rules: RULES,
    nodeTypes,
    relationshipTypes,
    counts: { nodes: nodes.length, edges: edges.length },
    license: datasetLicense(),
    nodes,
    edges,
    responseDigestRule: RESPONSE_DIGEST_RULE,
  };
  return { ...unsigned, responseDigest: responseDigestOf(unsigned) };
}

let cached: ReturnType<typeof buildPublicRelationships> | null = null;
/** The served body, built once per process. */
export function publicRelationships() {
  cached ??= buildPublicRelationships();
  return cached;
}
