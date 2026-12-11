/**
 * Graph integrity (lib/graph-integrity.ts): the published corpus passes, and each failure mode is
 * reported as an error, never thrown and never silent.
 */
import test from "node:test";
import assert from "node:assert/strict";

import { checkGraphIntegrity, comparePathways } from "@/lib/graph-integrity";
import { PATHWAY_EDGE_KINDS } from "@/lib/evidence-pathway-contract";
import { envelopeDigestOf } from "@/lib/intelligence-digests";
import { buildIntelligenceGraph, type GraphInputs, type IntelligenceGraph } from "@/lib/intelligence-graph";
import { buildPublishedIntelligenceGraph, loadPublishedGraphInputs } from "@/lib/intelligence-graph-data";

const input = loadPublishedGraphInputs();
const kinds = new Set<string>(PATHWAY_EDGE_KINDS);
/** A graph with its envelope digest recomputed, so a tampered graph fails only for the reason under test. */
const resealed = (g: IntelligenceGraph): IntelligenceGraph => ({ ...g, envelopeDigest: envelopeDigestOf(g as unknown as Record<string, unknown>) });
const plain = (i: GraphInputs) => buildIntelligenceGraph(i);

test("integrity: the published corpus has no errors, and the F5 parity is exact", () => {
  const r = checkGraphIntegrity();
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  const p = r.stats.pathwayParity!;
  assert.deepEqual(p.missingFromGraph, []);
  assert.deepEqual(p.extraInGraph, []);
  assert.deepEqual(p.citationMismatches, []);
  assert.ok(p.edges > 0);
  assert.equal(p.edges, 423, "the published corpus holds 423 F5 pathway edges");
  assert.equal(r.stats.nodes, 960);
  assert.ok(r.stats.edges > p.edges);
  assert.ok(r.stats.buildMs >= 0);
});

test("integrity: a graph that drops one F5-kind edge reports missingFromGraph", () => {
  const r = checkGraphIntegrity({
    input,
    build: (i) => {
      const g = plain(i);
      const at = g.edges.findIndex((e) => kinds.has(e.type));
      return resealed({ ...g, edges: g.edges.filter((_, k) => k !== at) });
    },
  });
  assert.equal(r.stats.pathwayParity!.missingFromGraph.length, 1);
  assert.deepEqual(r.stats.pathwayParity!.extraInGraph, []);
  assert.equal(r.errors.filter((e) => /1 F5 pathway edge\(s\) missing from the graph/.test(e)).length, 1, r.errors.join("\n"));
});

test("integrity: a graph that adds an extra F5-kind edge reports extraInGraph", () => {
  const r = checkGraphIntegrity({
    input,
    build: (i) => {
      const g = plain(i);
      const e = g.edges.find((x) => kinds.has(x.type))!;
      return resealed({ ...g, edges: [...g.edges, { ...e, id: e.id + "|extra" }] });
    },
  });
  assert.deepEqual(r.stats.pathwayParity!.extraInGraph.length, 1);
  assert.ok(r.errors.some((e) => /1 graph edge\(s\) of an F5 kind not in the pathway audit/.test(e)), r.errors.join("\n"));
});

test("integrity: an edge whose citation differs from the F5 audit reports citationMismatches", () => {
  let id = "";
  const r = checkGraphIntegrity({
    input,
    build: (i) => {
      const g = plain(i);
      const at = g.edges.findIndex((e) => kinds.has(e.type) && e.citations.length > 0);
      id = g.edges[at].id;
      const edges = g.edges.map((e, k) => (k === at ? { ...e, citations: [{ ...e.citations[0], locator: "tampered locator" }, ...e.citations.slice(1)] } : e));
      return resealed({ ...g, edges });
    },
  });
  assert.deepEqual(r.stats.pathwayParity!.citationMismatches, [id]);
  assert.ok(r.errors.some((e) => /differ in citations or money allocation/.test(e)), r.errors.join("\n"));
});

test("integrity: an altered money allocation is also a mismatch", () => {
  const graph = plain(input);
  const at = graph.edges.findIndex((e) => kinds.has(e.type));
  const edges = graph.edges.map((e, k) => (k === at ? { ...e, moneyAllocation: e.moneyAllocation === "nonallocative" ? ("not_applicable" as const) : ("nonallocative" as const) } : e));
  const p = comparePathways(input, resealed({ ...graph, edges }));
  assert.equal(p.citationMismatches.length, 1);
});

test("integrity: a tampered envelopeDigest is an error", () => {
  const r = checkGraphIntegrity({ input, build: (i) => ({ ...plain(i), envelopeDigest: "0".repeat(64) }) });
  assert.ok(r.errors.includes("graph integrity: envelopeDigest does not recompute"), r.errors.join("\n"));
  // Tampering with any covered field, with the stored digest left alone, is caught the same way.
  const r2 = checkGraphIntegrity({ input, build: (i) => ({ ...plain(i), nodes: plain(i).nodes.slice(1) }) });
  assert.ok(r2.errors.includes("graph integrity: envelopeDigest does not recompute"));
});

test("integrity: the digest of an untampered build recomputes and covers a new top-level field", () => {
  const g = buildPublishedIntelligenceGraph();
  assert.equal(envelopeDigestOf(g as unknown as Record<string, unknown>), g.envelopeDigest);
  assert.notEqual(envelopeDigestOf({ ...g, addedLater: 1 } as unknown as Record<string, unknown>), g.envelopeDigest);
});

test("integrity: a dangling reference is reported as an error, not thrown", () => {
  const broken = structuredClone(input) as { -readonly [K in keyof GraphInputs]: GraphInputs[K][number][] };
  broken.controls[0].materialIds = ["mat-does-not-exist"];
  let r!: ReturnType<typeof checkGraphIntegrity>;
  assert.doesNotThrow(() => {
    r = checkGraphIntegrity({ input: broken, build: plain });
  });
  assert.ok(r.errors.some((e) => /names mat-does-not-exist, which is not a published material/.test(e)), r.errors.join("\n"));
  assert.equal(r.stats.nodes, 0);
  assert.equal(r.stats.pathwayParity, null);
});

test("integrity: a non-integrity failure inside the build is not swallowed", () => {
  assert.throws(
    () =>
      checkGraphIntegrity({
        input,
        build: () => {
          throw new TypeError("boom");
        },
      }),
    /boom/,
  );
});

test("integrity: reference coverage errors are reported through checkGraphIntegrity", () => {
  const rec = structuredClone(input) as { -readonly [K in keyof GraphInputs]: GraphInputs[K][number][] };
  (rec.events[0] as unknown as Record<string, unknown>).zzMisspeltIds = [];
  const r = checkGraphIntegrity({ input: rec, build: plain });
  assert.ok(r.errors.some((e) => /undeclared reference field events\.zzMisspeltIds/.test(e)), r.errors.join("\n"));
});

test("integrity: a supplied input without a builder is the input built and checked", () => {
  const broken = structuredClone(input) as { -readonly [K in keyof GraphInputs]: GraphInputs[K][number][] };
  broken.controls[0].materialIds = ["mat-does-not-exist"];
  const r = checkGraphIntegrity({ input: broken });
  assert.ok(r.errors.some((e) => /names mat-does-not-exist/.test(e)), "the broken input, not the published corpus, was built");
});
