/**
 * The intelligence graph of a projection (contract section 5).
 *
 * The graph is built with the unchanged builder over every eligible projected record, so a
 * reference to an eligible record outside the scope still resolves. When the scope selects fewer
 * records than are eligible, the graph is then restricted to the selected nodes and to the edges
 * whose two endpoints are both selected, and its counts, coverage, graphDigest, identity redirects
 * and envelopeDigest are recomputed with the builder's own formulas. When the selection is the
 * eligible set, the builder output is returned unchanged. For the public audience over the public
 * seed its nodes, edges and graphDigest equal the public graph's. Its envelopeDigest differs: a
 * package graph carries corpus: null, because the package manifest states the public release it
 * was built from (release.publicCorpusDigest) and a restricted package is not that release.
 *
 * Builder errors are redacted before they are rethrown, and the finished graph passes the leak
 * sweep.
 */
import {
  buildIntelligenceGraph,
  GRAPH_NODE_TYPES,
  nodeKey,
  RELATIONSHIP_TYPE_NAMES,
  type GraphCoverage,
  type GraphInputs,
  type IntelligenceGraph,
} from "../intelligence-graph";
import { envelopeDigestOf } from "../intelligence-digests";
import { identityRedirects } from "../lifecycle";
import { canonicalJson, recordDigest, sha256 } from "../record-index";
import { type ReleaseRecord } from "../release-changes";
import { nodeTypeOf, type Collections } from "./corpus";
import { assertNoLeak, redact, registryOf, type Projection } from "./projection";

/** Map record-index collection keys onto the builder's input names. */
export function graphInputsOf(c: Collections): GraphInputs {
  const rows = (k: string) => (c[k] ?? []) as unknown as never[];
  return {
    events: rows("events"),
    framing: rows("framing"),
    materials: rows("materials"),
    jurisdictions: rows("jurisdictions"),
    sources: rows("sources"),
    finances: rows("financialCommitments"),
    controls: rows("controlMeasures"),
    organizations: rows("organizations"),
    projects: rows("projects"),
    programmes: rows("programmes"),
    designations: rows("projectDesignations"),
    milestones: rows("projectMilestones"),
  };
}

export class GraphProjectionError extends Error {
  constructor(message: string) {
    super(`graph projection: ${message}`);
    this.name = "GraphProjectionError";
  }
}

/** The graphDigest formula of lib/intelligence-graph.ts. */
export const graphDigestOf = (g: Pick<IntelligenceGraph, "nodes" | "edges">) =>
  sha256(g.nodes.map((n) => `N\t${n.key}\t${recordDigest(n)}\n`).join("") + g.edges.map((e) => `E\t${e.id}\t${e.fingerprint}\n`).join(""));

type AnyRow = Record<string, unknown> & { id: string };

function coverageOf(records: readonly ReleaseRecord[], type: "financialCommitments" | "controlMeasures", cov: GraphCoverage): void {
  for (const r of records as AnyRow[]) {
    if (type === "financialCommitments") {
      const impl = (r.implementationStatusHistory as unknown[] | undefined) ?? [];
      const fin = (r.financialStatusHistory as { date: string | null }[] | undefined) ?? [];
      cov.financialCommitments.total++;
      if (impl.length === 0) cov.financialCommitments.implementationStatusNotRecorded++;
      else cov.financialCommitments.implementationStatusRecorded++;
      if (fin.some((e) => e.date === null)) cov.financialCommitments.withUndatedFinancialStatusEntry++;
    } else {
      const hist = (r.statusHistory as { date: string | null; until?: string | null }[] | undefined) ?? [];
      cov.controlMeasures.total++;
      if (hist.some((e) => e.until)) cov.controlMeasures.withStatedUntil++;
      if (hist.some((e) => e.date === null)) cov.controlMeasures.withUndatedStatusEntry++;
    }
  }
}

/** Build the graph of a projection. Pure apart from the builder; no clock or filesystem reads. */
export function projectGraph(projection: Projection): IntelligenceGraph {
  const forbidden = projection.operator.forbidden;
  const eligibleRegistry = registryOf(projection.graphLifecycle);
  let built: IntelligenceGraph;
  try {
    built = buildIntelligenceGraph(graphInputsOf(projection.eligible), { corpus: null, registry: eligibleRegistry, asOf: null });
  } catch (e) {
    throw new GraphProjectionError(redact((e as Error).message, forbidden));
  }

  const selectedKeys = new Set<string>();
  for (const [k, rows] of Object.entries(projection.collections)) for (const r of rows) selectedKeys.add(nodeKey(nodeTypeOf(k), r.id));
  const eligibleCount = Object.values(projection.eligible).reduce((n, rows) => n + rows.length, 0);
  const sameRegistry = canonicalJson(projection.lifecycle) === canonicalJson(projection.graphLifecycle);

  let graph: IntelligenceGraph;
  if (selectedKeys.size === eligibleCount && sameRegistry) {
    graph = built;
  } else {
    const nodes = built.nodes.filter((n) => selectedKeys.has(n.key));
    const edges = built.edges.filter((e) => selectedKeys.has(e.from) && selectedKeys.has(e.to));
    if (nodes.length !== selectedKeys.size) throw new GraphProjectionError("a selected record has no graph node");
    const nodeCounts: Record<string, number> = {};
    for (const t of GRAPH_NODE_TYPES) nodeCounts[t] = 0;
    for (const n of nodes) nodeCounts[n.type]++;
    const edgeCounts: Record<string, number> = {};
    for (const t of RELATIONSHIP_TYPE_NAMES) edgeCounts[t] = 0;
    for (const e of edges) edgeCounts[e.type]++;
    const coverage: GraphCoverage = {
      financialCommitments: { total: 0, implementationStatusNotRecorded: 0, implementationStatusRecorded: 0, withUndatedFinancialStatusEntry: 0 },
      controlMeasures: { total: 0, withStatedUntil: 0, withUndatedStatusEntry: 0 },
    };
    coverageOf(projection.collections.financialCommitments ?? [], "financialCommitments", coverage);
    coverageOf(projection.collections.controlMeasures ?? [], "controlMeasures", coverage);
    // Same field order as the builder's assemble().
    const { envelopeDigest: _drop, ...rest } = built;
    void _drop;
    const body = {
      ...rest,
      identity: { ...built.identity, redirects: identityRedirects(registryOf(projection.lifecycle)) },
      counts: { nodes: nodeCounts, edges: edgeCounts },
      coverage,
      graphDigest: graphDigestOf({ nodes, edges }),
      nodes,
      edges,
      exclusions: built.exclusions,
    };
    graph = { ...body, envelopeDigest: envelopeDigestOf(body) };
  }
  assertNoLeak(graph, forbidden, "graph");
  return graph;
}
