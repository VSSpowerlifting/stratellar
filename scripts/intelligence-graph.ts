/**
 * Intelligence graph, Phase I: internal, read-only. Nothing here is routed publicly.
 *
 * npm run graph:intel                         summary of the published-corpus graph
 * npm run graph:intel -- --slice org-mp-materials [--out file.json]
 * npm run graph:intel -- --as-of 2025-09-01   summary of the source-evidence as-of view
 *
 * The slice JSON is a review artifact for the consumer example
 * (docs/engineering/graph/consumer.mjs), not a public export.
 */
import { writeFileSync } from "node:fs";
import { buildOrganizationSlice } from "../lib/intelligence-graph-slice";
import { buildPublishedIntelligenceGraph, loadPublishedGraphInputs } from "../lib/intelligence-graph-data";

const USAGE = "Usage: npm run graph:intel [-- --slice <org-id> [--out <file>] | --as-of YYYY-MM-DD]";
const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i === -1 ? null : args[i + 1] ?? "";
};
const known = new Set(["--slice", "--out", "--as-of"]);
const flags = args.filter((_, i) => i % 2 === 0);
if (args.length % 2 !== 0 || flags.some((f) => !known.has(f)) || (flag("--slice") !== null && flag("--as-of") !== null) || (flag("--out") !== null && flag("--slice") === null)) {
  console.error(USAGE);
  process.exitCode = 2;
} else if (flag("--slice") !== null) {
  const slice = buildOrganizationSlice(buildPublishedIntelligenceGraph(), loadPublishedGraphInputs(), flag("--slice")!);
  const json = JSON.stringify(slice, null, 2) + "\n";
  const out = flag("--out");
  if (out) {
    writeFileSync(out, json);
    console.log(`Wrote ${slice.counts.nodes} nodes and ${slice.counts.edges} edges to ${out} (slice ${slice.sliceDigest.slice(0, 12)})`);
  } else process.stdout.write(json);
} else {
  const graph = buildPublishedIntelligenceGraph(flag("--as-of"));
  const lines = [
    "Intelligence graph (internal, read-only) — " + graph.schema,
    "View: " + (graph.view.kind === "current" ? "current corpus" : "source evidence as of " + graph.view.asOf),
    "Corpus digest: " + graph.corpus?.corpusDigest,
    "Graph digest: " + graph.graphDigest,
    "Envelope digest: " + graph.envelopeDigest,
    "Identity redirects: " + graph.identity.redirects.length,
    "Coverage: financial commitments " + graph.coverage.financialCommitments.total + " (implementation status not recorded " + graph.coverage.financialCommitments.implementationStatusNotRecorded + ", recorded " + graph.coverage.financialCommitments.implementationStatusRecorded + ", with an undated financial-status entry " + graph.coverage.financialCommitments.withUndatedFinancialStatusEntry + "); control measures " + graph.coverage.controlMeasures.total + " (stated until " + graph.coverage.controlMeasures.withStatedUntil + ", with an undated status entry " + graph.coverage.controlMeasures.withUndatedStatusEntry + ")",
    "Nodes: " + graph.nodes.length,
    ...Object.entries(graph.counts.nodes).map(([t, n]) => "  " + t + ": " + n),
    "Edges: " + graph.edges.length,
    ...Object.entries(graph.counts.edges).map(([t, n]) => "  " + t + ": " + n),
  ];
  process.stdout.write(lines.join("\n") + "\n");
}
