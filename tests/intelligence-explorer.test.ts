/**
 * The Intelligence Explorer (/intelligence/explorer): it reads the public contract only, checks what it loads
 * against the digests the release declares, and keeps a trail honest about what it does and does not establish.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, summarize } from "../lib/explorer/describe";
import {
  connectionGroups,
  isContextType,
  parseTrail,
  RELATIONSHIP_PHRASES,
  serializeTrail,
  startTrail,
  stepTrail,
  trailCounts,
  truncateTrail,
  typeOfKey,
} from "../lib/explorer/graph";
import { loadBundle, type Bundle } from "../lib/explorer/load";
import { buildSearchEntries, searchEntries } from "../lib/explorer/search";
import { EXAMPLES, resolveKeys, sheetSteps, sheetText, TRAIL_LIMITS } from "../lib/explorer/sheet";
import { EXPLORER_PATH, queryToState, stateToQuery } from "../lib/explorer/url";
import { verifyBundle } from "../lib/explorer/verify";
import { secondaryNav } from "../lib/site";

const ROOT = path.resolve(__dirname, "..");

/** Serve a public path from its own route handler, exactly as the static build prerenders it. */
const requested: string[] = [];
const fetcher = async (url: string) => {
  requested.push(url);
  assert.match(url, /^\/api\/v1\/[a-z-]+$/, `${url} is not a public list endpoint`);
  const route = (await import(`../app${url}/route`)) as { GET: () => Response | Promise<Response> };
  const res = await route.GET();
  return { ok: res.ok, status: res.status, text: () => res.text() };
};

let cached: Promise<Bundle> | null = null;
const bundle = () => (cached ??= loadBundle(fetcher, () => 0));

test("the Explorer loads the published contract and nothing else", async () => {
  const b = await bundle();
  const { doc } = b.index;
  assert.equal(doc.nodes.length, doc.counts.nodes);
  assert.equal(doc.edges.length, doc.counts.edges);
  // Fifteen requests: the relationship document, the record index, the control-status reading, twelve lists.
  assert.equal(new Set(requested).size, 3 + doc.nodeTypes.length);
  // Every served node has its canonical record loaded, so no attribute is taken from the graph projection.
  for (const n of doc.nodes) assert.ok(b.records.has(n.key), `${n.key} has no loaded record`);
});

test("the Explorer's own code reaches data only through the public endpoints", () => {
  const files = [
    ...readdirSync(path.join(ROOT, "lib/explorer")).map((f) => `lib/explorer/${f}`),
    ...readdirSync(path.join(ROOT, "components/explorer")).map((f) => `components/explorer/${f}`),
    "app/intelligence/explorer/page.tsx",
  ];
  for (const f of files) {
    const text = readFileSync(path.join(ROOT, f), "utf8");
    const imports = [...text.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
    for (const spec of imports) {
      assert.doesNotMatch(spec, /lib\/data$|lib\/private|data\/seed|data\/candidates|intelligence-graph|public-relationships|\.json$/, `${f} imports ${spec}`);
    }
  }
});

test("the integrity check passes on the release and fails on an altered record", async () => {
  const b = await bundle();
  const ok = await verifyBundle(b.index.doc, b.recordIndex, b.records);
  assert.deepEqual(ok.failures, []);
  assert.ok(ok.ok);

  const key = "project:prj-us-usar-stillwater-magnet";
  const altered = new Map(b.records);
  altered.set(key, { ...(b.records.get(key) as object), name: "Altered" });
  const bad = await verifyBundle(b.index.doc, b.recordIndex, altered);
  assert.equal(bad.ok, false);

  const edges = b.index.doc.edges.slice();
  edges[0] = { ...edges[0], citations: [] };
  const badDoc = await verifyBundle({ ...b.index.doc, edges }, b.recordIndex, b.records);
  assert.equal(badDoc.ok, false);
});

test("each worked example is a chain of served relationships and survives a link round trip", async () => {
  const b = await bundle();
  for (const ex of EXAMPLES) {
    const trail = resolveKeys(b.index, ex.keys, ex.via);
    assert.ok(trail, `${ex.id} no longer resolves`);
    assert.deepEqual(trail.keys, [...ex.keys]);
    assert.equal(trail.via, ex.via);
    const query = stateToQuery(b.index, { trail, evidence: trail.hops[0], show: "all", view: "sheet" });
    const back = queryToState(b.index, query);
    assert.deepEqual(back.problems, []);
    assert.equal(back.releaseMismatch, null);
    assert.deepEqual(back.state, { trail, evidence: trail.hops[0], show: "all", view: "sheet" });
    const counts = trailCounts(b.index, trail);
    assert.equal(counts.evidenced + counts.structural, counts.steps);
    assert.equal(counts.steps, ex.keys.length - 1);
  }
});

test("a context record ends a trail and is never passed through", async () => {
  const b = await bundle();
  const { index } = b;
  // From every context record, a step starts a new trail and notes the context record as `via`.
  for (const n of index.doc.nodes.filter((x) => isContextType(x.type))) {
    const first = (index.adjacency.get(n.key) ?? [])[0];
    if (!first) continue;
    const next = stepTrail(index, startTrail(n.key), first.edge.id);
    assert.ok(next);
    assert.deepEqual(next.keys, [first.other]);
    assert.deepEqual(next.hops, []);
    assert.equal(next.via, n.key);
  }
  // A walk of single steps never leaves a context record in the middle of a trail.
  let trail = startTrail("event:china-rare-earth-expansion-2025-10");
  for (let i = 0; i < 40; i++) {
    const options = index.adjacency.get(trail.keys[trail.keys.length - 1]) ?? [];
    const pick = options[(i * 7) % options.length];
    const next = stepTrail(index, trail, pick.edge.id);
    assert.ok(next);
    trail = next;
    for (const k of trail.keys.slice(0, -1)) assert.equal(isContextType(typeOfKey(k)), false, `${k} is inside a trail`);
    assert.equal(new Set(trail.keys).size, trail.keys.length);
    assert.equal(trail.hops.length, trail.keys.length - 1);
  }
  // A hand-written link that tries to pass through a material is cut at the material.
  const material = "material:rare-earth-elements";
  const toMaterial = (index.adjacency.get(material) ?? []).filter((c) => !isContextType(typeOfKey(c.other)));
  const [a, z] = [toMaterial[0], toMaterial[toMaterial.length - 1]];
  const through = serializeTrail(index, stepTrail(index, startTrail(a.other), a.edge.id)!) + `~${z.direction === "out" ? z.edge.type : `-${z.edge.type}`}~${z.other}`;
  const parsed = parseTrail(index, through, null);
  assert.deepEqual(parsed.trail.keys, [a.other, material]);
  assert.equal(parsed.problems.length, 1);
});

test("links fail closed", async () => {
  const { index } = await bundle();
  const none = queryToState(index, "trail=event:nope~x~y&e=zzz&view=sheet");
  assert.deepEqual(none.state.trail.keys, []);
  assert.equal(none.state.view, "explore");
  assert.equal(none.state.evidence, null);
  assert.equal(none.problems.length, 2);

  const ex = resolveKeys(index, EXAMPLES[1].keys)!;
  const good = serializeTrail(index, ex);
  const broken = queryToState(index, `trail=${good.replace("allocative_finance_project", "caused")}&r=v0.1`);
  assert.deepEqual(broken.state.trail.keys, ex.keys.slice(0, 3));
  assert.equal(broken.releaseMismatch, "v0.1");
  assert.equal(truncateTrail(ex, 1).keys.length, 2);
  // An unrelated edge cannot be opened as evidence on a view it does not belong to.
  const other = resolveKeys(index, EXAMPLES[2].keys)!;
  const stray = queryToState(index, `trail=${good}&e=${other.hops[0].split("|").join("~")}`);
  assert.equal(stray.state.evidence, null);
});

test("the trail sheet restates served meanings and states what a trail does not establish", async () => {
  const b = await bundle();
  for (const ex of EXAMPLES) {
    const trail = resolveKeys(b.index, ex.keys, ex.via)!;
    const text = sheetText(b, trail, `https://example.test${EXPLORER_PATH}`);
    for (const limit of TRAIL_LIMITS) assert.ok(text.includes(limit));
    assert.ok(text.includes(b.index.doc.corpus.corpusDigest));
    assert.ok(text.includes(b.index.doc.graph.graphDigest));
    assert.ok(text.includes(b.index.doc.license.name));
    for (const s of sheetSteps(b, trail)) {
      const def = b.index.types.get(s.view.edge.type)!;
      assert.equal(s.view.meaning, def.meaning);
      assert.equal(s.view.doesNotMean, def.doesNotMean);
      assert.ok(s.view.citations.length > 0);
      assert.ok(text.includes(def.doesNotMean));
    }
    // The sheet lists steps; it never draws its first record to its last, and never claims verification.
    assert.doesNotMatch(text, /→|\bverified\b/i);
  }
});

test("every record and relationship type has a reading, and reviewer names stay out", async () => {
  const b = await bundle();
  for (const t of b.index.doc.relationshipTypes) assert.ok(RELATIONSHIP_PHRASES[t.type], `${t.type} has no phrase`);
  for (const n of b.index.doc.nodes) {
    const d = describe(b, n.key);
    assert.ok(d.title.trim(), `${n.key} has no title`);
    assert.equal(summarize(b, n.key).title, d.title);
    const record = b.records.get(n.key) as { reviewedBy?: string };
    if (record.reviewedBy) assert.ok(!JSON.stringify(d).includes(record.reviewedBy), `${n.key} shows its reviewer`);
    const groups = connectionGroups(b.index, n.key);
    assert.equal(groups.reduce((sum, g) => sum + g.rows.length, 0), (b.index.adjacency.get(n.key) ?? []).length);
  }
});

test("search finds records by name, document number and id", async () => {
  const b = await bundle();
  const entries = buildSearchEntries(b);
  assert.equal(entries.length, b.index.doc.nodes.length);
  assert.ok(searchEntries(entries, "jogmec").rows.some((r) => r.key === "organization:org-jp-jogmec"));
  assert.ok(searchEntries(entries, "prj-us-usar-stillwater-magnet").rows.some((r) => r.key === "project:prj-us-usar-stillwater-magnet"));
  assert.ok(searchEntries(entries, "lynas", "project").rows.every((r) => r.type === "project"));
  assert.equal(searchEntries(entries, "zzzzqq").rows.length, 0);
});

test("the Explorer is reachable from navigation", () => {
  assert.ok(secondaryNav.some((i) => i.href === EXPLORER_PATH));
  for (const page of ["app/intelligence/page.tsx", "app/explore/page.tsx", "app/data/page.tsx"])
    assert.ok(readFileSync(path.join(ROOT, page), "utf8").includes(`href="${EXPLORER_PATH}"`), page);
});
