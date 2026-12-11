/**
 * The connected Intelligence API (/api/v1/relationships): contract, parity with the canonical graph,
 * release identity, the distribution boundary, and an independent consumer.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { GET } from "../app/api/v1/relationships/route";
import { buildRecordIndex, recordDigest } from "../lib/record-index";
import { buildPublishedIntelligenceGraph } from "../lib/intelligence-graph-data";
import {
  RELATIONSHIPS_SCHEMA,
  SERVED_EVIDENCE_CLASSES,
  buildPublicRelationships,
  publicRelationships,
  responseDigestOf,
} from "../lib/public-relationships";
import {
  getAllControlMeasures,
  getAllEvents,
  getAllFinancialCommitments,
  getAllFramingClaims,
  getAllOrganizations,
  getAllProgrammes,
  getAllProjectDesignations,
  getAllProjectMilestones,
  getAllProjects,
  getAllSources,
} from "../lib/data";
import { SYNTHETIC_CANARY, SYNTHETIC_ID_MARK } from "../lib/distribution-contract";
import { checkPublicSurface, knownPublicIds, type PublicResponse, type SurfaceAllowlist } from "../lib/public-surface";
import { ALLOWLIST_PATH, publicDataValues } from "../scripts/distribution-check";

const ROOT = path.resolve(__dirname, "..");
const CONSUMER = path.join(ROOT, "docs/engineering/graph/relationships-consumer.mjs");
const body = publicRelationships();
type Doc = ReturnType<typeof buildPublicRelationships>;
const clone = (): Doc => JSON.parse(JSON.stringify(body));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const consumer = (): Promise<any> => import(pathToFileURL(CONSUMER).href);

const strings = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
};

test("relationships: the route serves exactly the projection, deterministically", async () => {
  const res = GET();
  assert.equal(res.headers.get("content-type"), "application/json; charset=utf-8");
  const text = await res.text();
  assert.equal(text, JSON.stringify(body, null, 2));
  assert.equal(JSON.stringify(buildPublicRelationships()), JSON.stringify(buildPublicRelationships()));
  assert.equal(body.schema, RELATIONSHIPS_SCHEMA);
  assert.ok(text.length < 4 * 1024 * 1024, `payload ${text.length} bytes`);
});

test("relationships: nodes and edges are the canonical graph's, field for field and in order", () => {
  const g = buildPublishedIntelligenceGraph(null);
  assert.deepEqual(body.nodes, g.nodes.map((n) => ({ key: n.key, type: n.type, id: n.id, label: n.label, digest: n.digest, firstEvidenced: n.firstEvidenced })));
  assert.deepEqual(body.edges, g.edges);
  assert.equal(body.graph.graphDigest, g.graphDigest);
  assert.deepEqual(body.counts, { nodes: g.nodes.length, edges: g.edges.length });
});

test("relationships: every node digest equals the record index, and the node set is the indexed corpus", () => {
  const ri = buildRecordIndex();
  assert.equal(body.corpus.corpusDigest, ri.corpusDigest);
  const indexed = new Map<string, string>();
  for (const c of ri.collections) for (const r of c.records) indexed.set(`${c.key}\t${r.id}`, r.sha256);
  const col = new Map(body.nodeTypes.map((t) => [t.type, t.collection]));
  for (const n of body.nodes) assert.equal(indexed.get(`${col.get(n.type)}\t${n.id}`), n.digest, n.key);
  assert.equal(indexed.size, body.nodes.length);
  for (const t of body.nodeTypes) assert.equal(t.count, ri.collections.find((c) => c.key === t.collection)!.count, t.type);
});

test("relationships: fingerprints, graph digest and response digest recompute", () => {
  for (const e of body.edges) {
    const { fingerprint, ...rest } = e;
    assert.equal(fingerprint, recordDigest(rest), e.id);
  }
  assert.equal(body.responseDigest, responseDigestOf(body));
});

test("relationships: only structural and evidenced classes, no validity window, no causal claim, resolvable citations", () => {
  const keys = new Set(body.nodes.map((n) => n.key));
  for (const t of body.relationshipTypes) assert.ok((SERVED_EVIDENCE_CLASSES as readonly string[]).includes(t.evidenceClass), t.type);
  for (const e of body.edges) {
    assert.ok((SERVED_EVIDENCE_CLASSES as readonly string[]).includes(e.evidenceClass), e.id);
    assert.equal(e.validity, "not_stated");
    assert.equal(e.causalEffect, "not_asserted");
    assert.ok(keys.has(e.from) && keys.has(e.to), e.id);
    assert.ok(e.citations.length > 0, e.id);
    for (const c of e.citations) assert.ok(keys.has(`source:${c.sourceId}`), `${e.id} cites ${c.sourceId}`);
  }
  for (const t of body.relationshipTypes) assert.equal(t.count, body.edges.filter((e) => e.type === t.type).length, t.type);
  assert.equal(body.reading.kind, "current_corpus");
  assert.equal(body.reading.notAHistoricalReconstruction, true);
});

test("relationships: firstEvidenced and record-level citations follow the served rules", () => {
  // Recomputed from the seed using only the wording of rules.nodeFields.firstEvidenced and
  // rules.granularities.record, so the served text and the served values cannot drift apart.
  const sources = new Map(getAllSources().map((s) => [s.id, s]));
  const dateOf = (id: string) => {
    const s = sources.get(id)!;
    return s.datePublished ? { date: s.datePublished, basis: "source_published" } : { date: s.dateAccessed, basis: "source_accessed" };
  };
  type D = { date: string; basis: string } | null;
  const earliest = (ids: readonly string[]): D =>
    ids.map(dateOf).reduce<D>((m, d) => (m === null || d.date < m.date ? d : m), null);
  const later = (a: D, b: D): D => (a === null ? b : b === null ? a : b.date > a.date ? b : a);
  const events = new Map(getAllEvents().map((e) => [e.id, e]));
  const expected = new Map<string, D>();
  for (const s of sources.values()) expected.set(`source:${s.id}`, dateOf(s.id));
  for (const e of events.values()) expected.set(`event:${e.id}`, earliest(e.sourceIds));
  for (const f of getAllFramingClaims()) expected.set(`framing_claim:${f.id}`, earliest([f.sourceId]));
  for (const m of getAllProjectMilestones()) expected.set(`project_milestone:${m.id}`, earliest([m.sourceId]));
  for (const [type, rows] of [["organization", getAllOrganizations()], ["project", getAllProjects()], ["programme", getAllProgrammes()]] as const)
    for (const r of rows) expected.set(`${type}:${r.id}`, earliest(r.evidence.map((x) => x.sourceId)));
  const child = (type: string, r: { id: string; eventId: string; evidence: readonly { sourceId: string }[] }, history: readonly { sourceId: string }[]) =>
    expected.set(`${type}:${r.id}`, later(earliest((history.length ? history : r.evidence).map((x) => x.sourceId)), earliest(events.get(r.eventId)!.sourceIds)));
  for (const r of getAllFinancialCommitments()) child("financial_commitment", r, r.financialStatusHistory);
  for (const r of getAllControlMeasures()) child("control_measure", r, r.statusHistory);
  for (const r of getAllProjectDesignations()) child("project_designation", r, r.statusHistory);
  for (const n of body.nodes) {
    if (n.type === "material" || n.type === "jurisdiction") assert.equal(n.firstEvidenced, null, n.key);
    else assert.deepEqual(n.firstEvidenced, expected.get(n.key), n.key);
  }
  const ids = (e: { citations: readonly { sourceId: string }[] }) => [...new Set(e.citations.map((c) => c.sourceId))].sort();
  const rows = new Map<string, readonly { sourceId: string }[]>([
    ...getAllFinancialCommitments().map((r) => [`financial_commitment:${r.id}`, r.evidence] as const),
    ...getAllControlMeasures().map((r) => [`control_measure:${r.id}`, r.evidence] as const),
    ...getAllProjectDesignations().map((r) => [`project_designation:${r.id}`, r.evidence] as const),
  ]);
  const idOf = (key: string) => key.slice(key.indexOf(":") + 1);
  const recordEdges = body.edges.filter((x) => x.granularity === "record");
  assert.ok(recordEdges.length > 0);
  for (const e of recordEdges) {
    const listed =
      e.type === "event_superseded_by" ? events.get(idOf(e.to))!.sourceIds
      : e.type === "event_jurisdiction" || e.type === "event_affects_material" ? events.get(idOf(e.from))!.sourceIds
      : rows.get(e.to)?.map((x) => x.sourceId);
    assert.ok(listed, `${e.id}: a record-level type the served rule does not name`);
    assert.deepEqual(ids(e), [...new Set(listed)].sort(), e.id);
  }
});

test("relationships: no restricted marker, candidate, internal path, lifecycle or founder-review text is served", () => {
  const text = JSON.stringify(body);
  assert.ok(!text.includes(SYNTHETIC_CANARY));
  assert.ok(!text.includes(SYNTHETIC_ID_MARK));
  assert.ok(!/(?<![A-Za-z0-9_-])cand-[a-z0-9]/.test(text), "candidate id");
  assert.ok(!/\blib\/|\bdata\/|\.ts\b|smpt-private|redirects/.test(text), "internal path or registry");
  for (const k of ["lifecycle", "lifecycleReview", "reviewedBy", "reviewedAt", "internal"]) assert.ok(!text.includes(`"${k}"`), k);
  assert.ok(!("identity" in body), "the lifecycle registry (graph identity) is not served; only rules.identity describes keys");
  // No served string reproduces a record's working note.
  const served = new Set(strings(body));
  const leaks: string[] = [];
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object")
      for (const [k, x] of Object.entries(v)) {
        if (/^(notes?|basisNote)$/.test(k) && typeof x === "string" && x.length > 20 && served.has(x)) leaks.push(x.slice(0, 60));
        walk(x);
      }
  };
  for (const f of readdirSync(path.join(ROOT, "data/seed"))) if (f.endsWith(".json")) walk(JSON.parse(readFileSync(path.join(ROOT, "data/seed", f), "utf8")));
  assert.deepEqual(leaks, []);
});

test("relationships: a configured private corpus does not change the served bytes", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "stratellar-rel-"));
  try {
    const corpus = path.join(tmp, "corpus");
    cpSync(path.join(ROOT, "tests/fixtures/distribution/private-corpus"), corpus, { recursive: true });
    const env = { ...process.env };
    delete env.STRATELLAR_PRIVATE_CORPUS_DIR;
    const run = (e: NodeJS.ProcessEnv) =>
      execFileSync(process.execPath, ["--import", "tsx", "tests/print-public-relationships.ts"], { cwd: ROOT, encoding: "utf8", env: e, maxBuffer: 64 * 1024 * 1024 });
    const without = run(env);
    const withCorpus = run({ ...env, STRATELLAR_PRIVATE_CORPUS_DIR: corpus });
    assert.equal(without, JSON.stringify(body, null, 2));
    assert.equal(withCorpus, without);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("relationships: the public-surface gate rejects an injected field and an unknown citation", () => {
  const allowlist = JSON.parse(readFileSync(ALLOWLIST_PATH, "utf8")) as SurfaceAllowlist;
  const known = knownPublicIds(publicDataValues());
  const res = (v: unknown): PublicResponse => ({
    url: "/api/v1/relationships",
    template: "/api/v1/relationships",
    status: 200,
    contentType: "application/json; charset=utf-8",
    body: new TextEncoder().encode(JSON.stringify(v)),
  });
  assert.deepEqual(checkPublicSurface([res(body)], allowlist, known), []);
  const a = clone() as Doc & { edges: (Doc["edges"][number] & { lifecycle?: unknown })[] };
  a.edges[0].lifecycle = { state: "superseded" };
  assert.ok(checkPublicSurface([res(a)], allowlist, known).some((f) => f.kind === "path" && f.detail.includes("edges[].lifecycle")));
  const b = clone();
  b.edges[0].citations[0].sourceId = "src-syn-x";
  const fb = checkPublicSurface([res(b)], allowlist, known);
  assert.ok(fb.some((f) => f.kind === "marker"));
  assert.ok(fb.some((f) => f.kind === "id" && f.detail.includes("src-syn-x")));
});

test("consumer: imports only Node built-ins", () => {
  const src = readFileSync(CONSUMER, "utf8");
  const specs = [...src.matchAll(/^\s*import\s[^;]*?from\s+["']([^"']+)["']/gm)].map((m) => m[1]);
  assert.ok(specs.length > 0);
  for (const s of specs) assert.match(s, /^node:/, s);
  assert.ok(!/\bimport\(/.test(src.replace(/import\.meta/g, "")), "no dynamic import");
});

test("consumer: verifies the real representation against the record index and runs the workflow", async () => {
  const c = await consumer();
  const ri = JSON.parse(JSON.stringify(buildRecordIndex()));
  const v = c.verify(clone(), ri);
  assert.deepEqual(v.errors, []);
  assert.deepEqual(v.warnings, []);
  assert.deepEqual(v.recordIndex, { indexedRecords: 960, nodesMatched: 960 });
  const w = c.projectWorkflow(clone(), "prj-us-usar-stillwater-magnet");
  assert.equal(w.found, true);
  assert.ok(w.financing.length >= 1 && w.financing.every((f: { providers: unknown[] }) => f.providers.length >= 1));
  assert.ok(w.milestones.every((m: { attestation: string }) => m.attestation === "publisher_statement_reviewed"));
  assert.ok(w.materialContext.every((m: { path: string }) => m.path === "material_level"));
});

test("consumer: rejects tampered, dangling, misclassed and undigested representations", async () => {
  const c = await consumer();
  const reject = (mutate: (d: Doc) => void, pattern: RegExp) => {
    const d = clone();
    mutate(d);
    const v = c.verify(d);
    assert.equal(v.ok, false);
    assert.ok(v.errors.some((e: string) => pattern.test(e)), `${pattern}: ${v.errors.slice(0, 3).join(" | ")}`);
  };
  reject((d) => (d.edges[0].to = "material:does-not-exist"), /does not resolve to a node/);
  reject((d) => ((d.edges[0] as { evidenceClass: string }).evidenceClass = "derived_inference"), /never served/);
  reject((d) => (d.edges[0].citations[0].sourceId = "src-syn-x"), /does not resolve to a published source/);
  reject((d) => ((d.edges[0] as { causalEffect: string }).causalEffect = "asserted"), /causalEffect/);
  reject((d) => (d.nodes[0].label = "changed"), /graphDigest|responseDigest/);
  reject((d) => (d.edges[1].fingerprint = d.edges[0].fingerprint), /fingerprint/);
  reject((d) => d.edges.push({ ...d.edges[0] }), /duplicate id|counts/);
  const d = clone();
  const ri = JSON.parse(JSON.stringify(buildRecordIndex()));
  ri.collections[0].records[0].sha256 = "0".repeat(64);
  assert.ok(c.verify(d, ri).errors.some((e: string) => /digest differs from the record index/.test(e)));
});

test("consumer: the CLI exits 0 on the served body and 1 on a tampered one", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "stratellar-rel-cli-"));
  try {
    const good = path.join(tmp, "relationships.json");
    const bad = path.join(tmp, "tampered.json");
    const idx = path.join(tmp, "record-index.json");
    writeFileSync(good, JSON.stringify(body, null, 2));
    writeFileSync(idx, JSON.stringify(buildRecordIndex(), null, 2));
    const t = clone();
    t.edges[0].from = t.edges[0].to;
    writeFileSync(bad, JSON.stringify(t));
    const out = JSON.parse(execFileSync(process.execPath, [CONSUMER, good, idx], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
    assert.equal(out.ok, true);
    assert.throws(() => execFileSync(process.execPath, [CONSUMER, bad], { encoding: "utf8", stdio: "pipe", maxBuffer: 64 * 1024 * 1024 }), (e: { status?: number }) => e.status === 1);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
