/**
 * Graph integrity as a validation input: builds the intelligence graph from the published
 * corpus and checks what the build itself does not.
 *
 *  1. The build succeeds (every GraphIntegrityError is reported as an error).
 *  2. Pathway parity: the nine F5-0 edge kinds (lib/evidence-pathway-contract.ts) match the graph's
 *     edges of those kinds exactly: no missing edge, no extra edge, equal citations and money
 *     allocation.
 *  3. Reference coverage (lib/reference-coverage.ts): every reference field has a declared treatment.
 *  4. The envelope digest recomputes (lib/intelligence-digests.ts).
 *
 * Nothing here writes. scripts/validate-data.ts calls checkGraphIntegrity and prints its errors.
 */
import { auditEvidencePathways, PATHWAY_EDGE_KINDS } from "./evidence-pathway-contract";
import { envelopeDigestOf } from "./intelligence-digests";
import { buildPublishedIntelligenceGraph, loadPublishedGraphInputs } from "./intelligence-graph-data";
import { buildIntelligenceGraph, GraphIntegrityError, RELATIONSHIP_TYPES, type GraphInputs, type IntelligenceGraph } from "./intelligence-graph";
import { checkReferenceCoverage } from "./reference-coverage";

export type PathwayParity = {
  /** Edges of the F5-0 kinds that the audit produced and the graph holds. */
  edges: number;
  missingFromGraph: string[];
  extraInGraph: string[];
  citationMismatches: string[];
};

export type GraphIntegrityResult = {
  errors: string[];
  warnings: string[];
  stats: { nodes: number; edges: number; buildMs: number; pathwayParity: PathwayParity | null };
};

export type GraphIntegrityOptions = {
  /** Defaults to the published corpus. */
  input?: GraphInputs;
  /** Build with these inputs instead of the published loader (tests). */
  build?: (input: GraphInputs) => IntelligenceGraph;
};

/** Compare the F5-0 pathway audit with the graph's edges of the same kinds. */
export function comparePathways(input: GraphInputs, graph: IntelligenceGraph): PathwayParity {
  const f5 = auditEvidencePathways(input);
  const expected = new Map<string, (typeof f5.edges)[number]>(
    f5.edges.map((e) => {
      const def = RELATIONSHIP_TYPES[e.kind];
      return [`${e.kind}|${def.from}:${e.fromId}|${def.to}:${e.toId}`, e];
    }),
  );
  const kinds = new Set<string>(PATHWAY_EDGE_KINDS);
  const actual = graph.edges.filter((e) => kinds.has(e.type));
  const actualIds = new Set(actual.map((e) => e.id));
  const mismatches: string[] = [];
  for (const e of actual) {
    const f = expected.get(e.id);
    if (f && (JSON.stringify(f.evidence) !== JSON.stringify(e.citations) || f.moneyAllocation !== e.moneyAllocation)) mismatches.push(e.id);
  }
  return {
    edges: expected.size,
    missingFromGraph: [...expected.keys()].filter((k) => !actualIds.has(k)).sort(),
    extraInGraph: [...actualIds].filter((k) => !expected.has(k)).sort(),
    citationMismatches: mismatches.sort(),
  };
}

export function checkGraphIntegrity(options: GraphIntegrityOptions = {}): GraphIntegrityResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const input = options.input ?? loadPublishedGraphInputs();
  const started = performance.now();
  let graph: IntelligenceGraph | null = null;
  try {
    // A supplied input is always the input checked: without a custom builder it is built as given,
    // never replaced by the published corpus.
    graph = options.build ? options.build(input) : options.input ? buildIntelligenceGraph(input) : buildPublishedIntelligenceGraph();
  } catch (e) {
    if (e instanceof GraphIntegrityError) errors.push(e.message);
    else throw e;
  }
  const buildMs = performance.now() - started;

  const coverage = checkReferenceCoverage(input);
  errors.push(...coverage.errors);
  warnings.push(...coverage.warnings);

  let pathwayParity: PathwayParity | null = null;
  if (graph) {
    try {
      pathwayParity = comparePathways(input, graph);
      const p = pathwayParity;
      if (p.missingFromGraph.length) errors.push(`graph integrity: ${p.missingFromGraph.length} F5 pathway edge(s) missing from the graph, e.g. ${p.missingFromGraph[0]}`);
      if (p.extraInGraph.length) errors.push(`graph integrity: ${p.extraInGraph.length} graph edge(s) of an F5 kind not in the pathway audit, e.g. ${p.extraInGraph[0]}`);
      if (p.citationMismatches.length) errors.push(`graph integrity: ${p.citationMismatches.length} F5 pathway edge(s) differ in citations or money allocation, e.g. ${p.citationMismatches[0]}`);
    } catch (e) {
      errors.push(`graph integrity: pathway audit failed: ${(e as Error).message}`);
    }
    if (envelopeDigestOf(graph as unknown as Record<string, unknown>) !== graph.envelopeDigest) errors.push("graph integrity: envelopeDigest does not recompute");
  }

  return { errors, warnings, stats: { nodes: graph?.nodes.length ?? 0, edges: graph?.edges.length ?? 0, buildMs, pathwayParity } };
}
