/**
 * Intelligence Explorer: the relationship document as an index, and the trail rules.
 *
 * Everything here is read from `/api/v1/relationships` as served (contract 1.x). Nothing is derived beyond
 * adjacency: no path search, no ranking by degree, no association between records that share a material or an
 * actor. A trail is a list of records the reader stepped through, each step one served edge.
 *
 * Client-safe: no imports from `lib/data.ts` or any server module.
 */

export type EvidenceClass = "structural_reference" | "evidenced_relationship";

export type GraphNode = {
  key: string;
  type: string;
  id: string;
  label: string;
  digest: string;
  firstEvidenced: { date: string; basis: string } | null;
};

export type Citation = {
  sourceId: string;
  locator: string | null;
  sourcePublishedOn: string | null;
  sourceAccessedOn: string | null;
};

export type GraphEdge = {
  id: string;
  type: string;
  evidenceClass: EvidenceClass;
  granularity: string;
  attestation: string;
  from: string;
  to: string;
  citations: Citation[];
  evidenceBoundary: { date: string; basis: string } | null;
  validity: string;
  causalEffect: string;
  moneyAllocation: string;
  fingerprint: string;
};

export type RelationshipType = {
  type: string;
  from: string;
  to: string;
  evidenceClass: EvidenceClass;
  granularity: string;
  attestation: string;
  meaning: string;
  doesNotMean: string;
  moneyAllocation: string;
  count: number;
};

export type NodeTypeInfo = { type: string; collection: string; list: string; record: string | null; count: number };

export type RelationshipsDoc = {
  schema: string;
  contractVersion: string;
  corpus: { version: string; releasedOn: string; legalStatusAsOf: string; corpusDigest: string; recordIndex: string; manifest: string };
  graph: { schema: string; graphDigest: string; graphDigestRule: string };
  reading: { kind: string; statement: string; notAHistoricalReconstruction: boolean; statusReadings: string; archivedReleases: string };
  rules: {
    evidenceClasses: Record<string, string>;
    granularities: Record<string, string>;
    attestations: Record<string, string>;
    edgeFields: Record<string, string>;
    [k: string]: unknown;
  };
  nodeTypes: NodeTypeInfo[];
  relationshipTypes: RelationshipType[];
  counts: { nodes: number; edges: number };
  license: { name: string; url: string; statement: string; commercialLicense: string; [k: string]: unknown };
  nodes: GraphNode[];
  edges: GraphEdge[];
  responseDigest: string;
};

export const RELATIONSHIPS_SCHEMA = "stratellar-relationships/1";

/**
 * Context records. A material or an actor is named by a large share of the corpus, so two records that both
 * link to one have nothing established between them. A source carries no edges of its own. A trail may begin or
 * end at a context record and never passes through one.
 */
export const CONTEXT_TYPES: readonly string[] = ["material", "jurisdiction", "source"];
export const isContextType = (type: string) => CONTEXT_TYPES.includes(type);
export const typeOfKey = (key: string) => key.slice(0, key.indexOf(":"));
export const idOfKey = (key: string) => key.slice(key.indexOf(":") + 1);

export const NODE_TYPE_LABELS: Record<string, { one: string; other: string }> = {
  event: { one: "Policy action", other: "Policy actions" },
  framing_claim: { one: "Official framing", other: "Official framing" },
  material: { one: "Material", other: "Materials" },
  jurisdiction: { one: "Actor", other: "Actors" },
  source: { one: "Source", other: "Sources" },
  financial_commitment: { one: "Financial commitment", other: "Financial commitments" },
  control_measure: { one: "Control clause", other: "Control clauses" },
  organization: { one: "Organization", other: "Organizations" },
  project: { one: "Project", other: "Projects" },
  programme: { one: "Programme", other: "Programmes" },
  project_designation: { one: "Project designation", other: "Project designations" },
  project_milestone: { one: "Reviewed milestone", other: "Reviewed milestones" },
};
export const nodeTypeLabel = (type: string, n = 1) => {
  const l = NODE_TYPE_LABELS[type];
  return l ? (n === 1 ? l.one : l.other) : humanize(type);
};

/**
 * Reading labels for each relationship type, one per direction. `out` reads from the edge's `from` record,
 * `in` from its `to` record. They only name the link; what it means and does not mean is the served text.
 */
export const RELATIONSHIP_PHRASES: Record<string, { out: string; in: string }> = {
  allocative_finance_project: { out: "Recorded against project", in: "Commitments recorded against this project" },
  control_covers_material: { out: "Scope names material", in: "Control clauses naming this material" },
  control_legal_basis: { out: "Issued under", in: "Clauses issued under this instrument" },
  control_modifies_control: { out: "Modifies, suspends or replaces", in: "Modified, suspended or replaced by" },
  designation_held_by: { out: "Held by", in: "Designations held" },
  designation_under_programme: { out: "Made under scheme", in: "Designations made under this scheme" },
  event_affects_material: { out: "Names material", in: "Policy actions naming this material" },
  event_control: { out: "Operative clauses", in: "Clause of" },
  event_designation: { out: "Designations recognised", in: "Recognised by" },
  event_finance: { out: "Commitments announced or cited", in: "Announced in or cited by" },
  event_jurisdiction: { out: "Issued or announced by", in: "Policy actions issued or announced" },
  event_superseded_by: { out: "Superseded by", in: "Supersedes" },
  finance_covers_material: { out: "Names material", in: "Commitments naming this material" },
  finance_drawn_from: { out: "Drawn from", in: "Rows drawn from this one" },
  finance_part_of: { out: "Component of", in: "Components" },
  finance_provided_by: { out: "Provided by", in: "Provider of" },
  finance_received_by: { out: "Named recipient", in: "Named recipient of" },
  finance_under_programme: { out: "Under programme", in: "Commitments under this programme" },
  framing_event: { out: "Attached to", in: "Quoted official framing" },
  framing_stated_by: { out: "Quoted from", in: "Official framing quoted from this actor" },
  nonallocative_finance_project_association: { out: "Supports project, amount unsplit", in: "Unsplit amounts that support this project" },
  organization_established_by: { out: "Established by", in: "Helped establish" },
  organization_part_of: { out: "Unit of", in: "Units" },
  programme_administered_by: { out: "Administered by", in: "Administers" },
  programme_part_of: { out: "Part of programme", in: "Component programmes" },
  project_covers_material: { out: "Materials named", in: "Projects naming this material" },
  project_designation: { out: "Recognises project", in: "Designations" },
  project_sponsored_by: { out: "Named developer or owner", in: "Named developer or owner of" },
  reviewed_project_milestone: { out: "Reviewed milestones", in: "Milestone of" },
};

export function humanize(s: string): string {
  const t = s.replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export const relationshipPhrase = (type: string, direction: "out" | "in") =>
  RELATIONSHIP_PHRASES[type]?.[direction] ?? `${humanize(type)}${direction === "in" ? " (incoming)" : ""}`;

export const EVIDENCE_CLASS_LABELS: Record<EvidenceClass, string> = {
  evidenced_relationship: "Evidenced",
  structural_reference: "Structural",
};

export const ATTESTATION_LABELS: Record<string, string> = {
  recorded_field: "Recorded field",
  publisher_statement_reviewed: "Reviewed publisher statement",
  quoted_official_framing: "Quoted official framing",
};

export const GRANULARITY_LABELS: Record<string, string> = {
  link: "Cited for this link",
  field_group: "Cited for the field group",
  record: "The record's source list",
};

export type Connection = { edge: GraphEdge; other: string; direction: "out" | "in" };
export type ConnectionGroup = {
  type: string;
  direction: "out" | "in";
  otherType: string;
  definition: RelationshipType | undefined;
  rows: Connection[];
};

export type GraphIndex = {
  doc: RelationshipsDoc;
  nodes: Map<string, GraphNode>;
  edges: Map<string, GraphEdge>;
  types: Map<string, RelationshipType>;
  adjacency: Map<string, Connection[]>;
  citing: Map<string, GraphEdge[]>;
};

export function buildIndex(doc: RelationshipsDoc): GraphIndex {
  const nodes = new Map(doc.nodes.map((n) => [n.key, n]));
  const edges = new Map(doc.edges.map((e) => [e.id, e]));
  const types = new Map(doc.relationshipTypes.map((t) => [t.type, t]));
  const adjacency = new Map<string, Connection[]>();
  const citing = new Map<string, GraphEdge[]>();
  const push = (key: string, c: Connection) => {
    const list = adjacency.get(key);
    if (list) list.push(c);
    else adjacency.set(key, [c]);
  };
  for (const e of doc.edges) {
    push(e.from, { edge: e, other: e.to, direction: "out" });
    push(e.to, { edge: e, other: e.from, direction: "in" });
    for (const c of e.citations) {
      const k = `source:${c.sourceId}`;
      const list = citing.get(k);
      if (list) {
        if (list[list.length - 1] !== e) list.push(e);
      } else citing.set(k, [e]);
    }
  }
  return { doc, nodes, edges, types, adjacency, citing };
}

/**
 * A record's connections grouped by relationship type and direction, in the order the document lists its
 * relationship types (outgoing before incoming). Order within a group is the served edge order. Nothing is
 * ranked.
 */
export function connectionGroups(index: GraphIndex, key: string): ConnectionGroup[] {
  const rows = index.adjacency.get(key) ?? [];
  const groups = new Map<string, ConnectionGroup>();
  for (const c of rows) {
    const gk = `${c.edge.type}|${c.direction}`;
    let g = groups.get(gk);
    if (!g) {
      g = { type: c.edge.type, direction: c.direction, otherType: typeOfKey(c.other), definition: index.types.get(c.edge.type), rows: [] };
      groups.set(gk, g);
    }
    g.rows.push(c);
  }
  const order = index.doc.relationshipTypes.map((t) => t.type);
  return [...groups.values()].sort(
    (a, b) => order.indexOf(a.type) - order.indexOf(b.type) || (a.direction === b.direction ? 0 : a.direction === "out" ? -1 : 1),
  );
}

/* ------------------------------------------------------------------------------------------------------------
 * Trail
 * ---------------------------------------------------------------------------------------------------------- */

export type Trail = {
  /** Record keys in the order visited. Never empty in a valid trail. */
  keys: string[];
  /** One edge id per step; `hops[i]` joins `keys[i]` and `keys[i + 1]`. */
  hops: string[];
  /** The context record the first record was found through, if any. It is not a step. */
  via: string | null;
};

export const EMPTY_TRAIL: Trail = { keys: [], hops: [], via: null };
export const currentKey = (t: Trail): string | null => t.keys[t.keys.length - 1] ?? null;

export const startTrail = (key: string, via: string | null = null): Trail => ({ keys: [key], hops: [], via });

/**
 * Step along one served edge from the trail's current record.
 *
 * - From a context record, the step starts a new trail at the other record and notes the context record as
 *   `via`: the context record is how the reader found it, not a link in the chain.
 * - To a record already on the trail, the trail is cut back to it.
 * - Otherwise the step is appended. A context record can be the last step; nothing continues through it.
 *
 * Returns null when the edge does not touch the current record.
 */
export function stepTrail(index: GraphIndex, trail: Trail, edgeId: string): Trail | null {
  const here = currentKey(trail);
  const edge = index.edges.get(edgeId);
  if (!here || !edge) return null;
  const other = edge.from === here ? edge.to : edge.to === here ? edge.from : null;
  if (!other) return null;
  if (isContextType(typeOfKey(here))) return startTrail(other, here);
  const at = trail.keys.indexOf(other);
  if (at !== -1) return { keys: trail.keys.slice(0, at + 1), hops: trail.hops.slice(0, at), via: trail.via };
  return { keys: [...trail.keys, other], hops: [...trail.hops, edgeId], via: trail.via };
}

/** Cut the trail back to step `i` (0-based). */
export const truncateTrail = (trail: Trail, i: number): Trail =>
  i < 0 || i >= trail.keys.length ? trail : { keys: trail.keys.slice(0, i + 1), hops: trail.hops.slice(0, i), via: trail.via };

/**
 * Trail grammar: `key~type~key~-type~key`. A leading `-` on a relationship type means the edge is stored
 * against the direction of travel (`type|next|previous`). Keys and types never contain `~`.
 */
export function serializeTrail(index: GraphIndex, trail: Trail): string {
  if (!trail.keys.length) return "";
  const parts = [trail.keys[0]];
  trail.hops.forEach((id, i) => {
    const e = index.edges.get(id);
    if (!e) return;
    parts.push(e.from === trail.keys[i] ? e.type : `-${e.type}`, trail.keys[i + 1]);
  });
  return parts.join("~");
}

export type ParsedTrail = { trail: Trail; problems: string[] };

/**
 * Parse and validate a trail against the loaded document. It fails closed: the trail is kept up to the last
 * step that is a served edge between served records, and everything after it is dropped with a stated reason.
 * A trail that would pass through a context record is cut at that record.
 */
/** A key is echoed into a notice only when it has the shape of one. */
const KEY_SHAPE = /^[a-z_]+:[A-Za-z0-9._-]{1,80}$/;

export function parseTrail(index: GraphIndex, text: string | null, viaText: string | null): ParsedTrail {
  const problems: string[] = [];
  if (!text) return { trail: EMPTY_TRAIL, problems };
  const parts = text.split("~");
  const first = parts[0];
  if (!index.nodes.has(first)) return { trail: EMPTY_TRAIL, problems: [`No record with ${KEY_SHAPE.test(first) ? `the key ${first}` : "that key"} is in this release.`] };
  const keys = [first];
  const hops: string[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const rel = parts[i];
    const next = parts[i + 1];
    const prev = keys[keys.length - 1];
    if (!next) {
      problems.push("The link ended part-way through a step; the incomplete step was dropped.");
      break;
    }
    if (isContextType(typeOfKey(prev))) {
      problems.push(`${index.nodes.get(prev)?.label ?? prev} is a context record, so the steps after it were dropped.`);
      break;
    }
    const reverse = rel.startsWith("-");
    const type = reverse ? rel.slice(1) : rel;
    const id = reverse ? `${type}|${next}|${prev}` : `${type}|${prev}|${next}`;
    if (!index.edges.has(id) || keys.includes(next)) {
      problems.push("A step in the link is not a relationship in this release; the trail was kept up to the step before it.");
      break;
    }
    keys.push(next);
    hops.push(id);
  }
  let via: string | null = null;
  if (viaText) {
    const n = index.nodes.get(viaText);
    const linked = n && isContextType(n.type) && (index.adjacency.get(viaText) ?? []).some((c) => c.other === first);
    if (linked) via = viaText;
  }
  return { trail: { keys, hops, via }, problems };
}

export type TrailCounts = { steps: number; evidenced: number; structural: number };
export function trailCounts(index: GraphIndex, trail: Trail): TrailCounts {
  let evidenced = 0;
  let structural = 0;
  for (const id of trail.hops) {
    if (index.edges.get(id)?.evidenceClass === "evidenced_relationship") evidenced += 1;
    else structural += 1;
  }
  return { steps: trail.hops.length, evidenced, structural };
}

/** "3 steps: 2 evidenced, 1 structural". */
export function trailCountLine(c: TrailCounts): string {
  if (!c.steps) return "No steps yet";
  const parts = [c.evidenced ? `${c.evidenced} evidenced` : "", c.structural ? `${c.structural} structural` : ""].filter(Boolean);
  return `${c.steps} ${c.steps === 1 ? "step" : "steps"}: ${parts.join(", ")}`;
}
