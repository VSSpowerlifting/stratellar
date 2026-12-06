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
  type Trail,
} from "../lib/explorer/graph";
import { FOCUS_CAP, focusScene, openingScene, type Scene } from "../lib/explorer/atlas";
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

/* ------------------------------------------------------------------------------------------------------------
 * The atlas: what is drawn is what is served
 * ---------------------------------------------------------------------------------------------------------- */

/** What every scene must hold: each mark is a served record and each line one served relationship between two drawn records. */
function assertServed(index: Bundle["index"], scene: Scene) {
  const drawn = new Set(scene.nodes.map((n) => n.key));
  assert.equal(drawn.size, scene.nodes.length);
  for (const k of drawn) assert.ok(index.nodes.has(k), `${k} is not a served record`);
  assert.equal(new Set(scene.edges.map((e) => e.id)).size, scene.edges.length);
  for (const e of scene.edges) {
    const served = index.edges.get(e.id);
    assert.ok(served, `${e.id} is not a served relationship`);
    assert.deepEqual([served.from, served.to].sort(), [e.a, e.b].sort());
    assert.equal(e.evidenceClass, served.evidenceClass);
    assert.ok(drawn.has(e.a) && drawn.has(e.b));
    // A line between two records that are both away from the current one never touches a context record:
    // a shared material, jurisdiction or source does not join the records that carry it.
    if (e.role === "cross") assert.ok(!isContextType(typeOfKey(e.a)) && !isContextType(typeOfKey(e.b)), `${e.id} joins through a context record`);
  }
  // Two lines between one pair take separate lanes; a single line is straight.
  const pairs = new Map<string, number[]>();
  for (const e of scene.edges) pairs.set([e.a, e.b].sort().join("|"), [...(pairs.get([e.a, e.b].sort().join("|")) ?? []), e.lane]);
  for (const [pair, lanes] of pairs) {
    if (lanes.length === 1) assert.equal(lanes[0], 0, pair);
    else assert.equal(new Set(lanes).size, lanes.length, pair);
  }
  for (const n of scene.nodes) {
    assert.equal(n.bed === "context", isContextType(typeOfKey(n.key)), n.key);
    assert.ok(Number.isFinite(n.x) && Number.isFinite(n.y));
    if (n.anchor && n.role !== "trail" && n.role !== "head") assert.ok(n.edges.length > 0 && n.edges.every((id) => {
      const ed = index.edges.get(id);
      return ed && [ed.from, ed.to].includes(n.key) && [ed.from, ed.to].includes(n.anchor as string);
    }), `${n.key} is drawn beside ${n.anchor} without a served link`);
  }
}

test("the opening view is one network of served records around a record of the release", async () => {
  const b = await bundle();
  const { index } = b;
  const focal = EXAMPLES.find((ex) => ex.id === "organizational")!.keys[0];
  const linked = new Set((index.adjacency.get(focal) ?? []).map((c) => c.other));
  for (const compact of [false, true]) {
    const scene = openingScene(index, focal, { compact });
    assertServed(index, scene);
    assert.equal(scene.mode, "opening");
    assert.equal(scene.head, focal);
    assert.equal(scene.nodes.filter((n) => n.role === "head").length, 1);
    assert.equal(scene.edges.filter((e) => e.role === "trail").length, 0);
    const neighbours = scene.nodes.filter((n) => n.role === "neighbor");
    for (const n of neighbours) assert.ok(linked.has(n.key));
    const remainder = scene.more.filter((m) => m.anchor === focal).reduce((sum, m) => sum + m.count, 0);
    assert.equal(neighbours.length + remainder, linked.size);
    // Linked records are expanded up to the stated number, never a context record, and none on a narrow screen.
    assert.ok(scene.expanded.length <= FOCUS_CAP.opening);
    if (compact) assert.equal(scene.expanded.length, 0);
    else assert.ok(scene.expanded.length > 0);
    for (const k of scene.expanded) assert.ok(linked.has(k) && !isContextType(typeOfKey(k)));
    const outer = scene.nodes.filter((n) => n.role === "outer");
    for (const k of scene.expanded) assert.ok(outer.filter((n) => n.anchor === k).length <= FOCUS_CAP.outer);
    for (const n of outer) assert.ok(scene.expanded.includes(n.anchor as string));
    // The network reaches in every direction from the centre: records are drawn in all four quadrants.
    if (!compact) {
      const head = scene.nodes.find((n) => n.role === "head")!;
      const quadrants = new Set(scene.nodes.filter((n) => n !== head).map((n) => `${n.x > head.x}|${n.y > head.y}`));
      assert.equal(quadrants.size, 4);
    }
  }
  // The same inputs give the same picture.
  assert.deepEqual(openingScene(index, focal, { compact: false }), openingScene(index, focal, { compact: false }));
});

test("a focused view draws served links only, states what it leaves out, and keeps context apart", async () => {
  const b = await bundle();
  const { index } = b;
  const check = (trail: Trail, expand: string[], compact: boolean): Scene => {
    const scene = focusScene(index, trail, { show: "all", bed: null, expand, compact });
    const head = trail.keys[trail.keys.length - 1];
    assertServed(index, scene);
    assert.equal(scene.head, head);
    // Trail edges are exactly the steps taken, in order.
    assert.deepEqual(scene.edges.filter((e) => e.role === "trail").map((e) => e.id), trail.hops);
    assert.deepEqual(scene.nodes.filter((n) => n.role === "trail" || n.role === "head").map((n) => n.key), trail.keys);
    // Every record linked to the current one is drawn, already on the trail, or counted in a disclosed remainder.
    const linked = new Set((index.adjacency.get(head) ?? []).map((c) => c.other));
    const neighbours = scene.nodes.filter((n) => n.role === "neighbor");
    for (const n of neighbours) assert.ok(linked.has(n.key), `${n.key} is drawn as linked to ${head} without a served link`);
    assert.ok(neighbours.length <= (compact ? FOCUS_CAP.compact : FOCUS_CAP.wide));
    const onTrailOrVia = [...linked].filter((k) => trail.keys.includes(k) || k === trail.via).length;
    const remainder = scene.more.filter((m) => m.anchor === head).reduce((sum, m) => sum + m.count, 0);
    assert.equal(neighbours.length + remainder + onTrailOrVia, linked.size);
    return scene;
  };
  for (const ex of EXAMPLES) {
    const trail = resolveKeys(index, ex.keys, ex.via)!;
    let before: Scene | undefined;
    for (let i = 1; i <= trail.keys.length; i++) {
      const part = truncateTrail(trail, i - 1);
      const scene = check(part, [], false);
      check(part, [], true);
      // Stepping keeps the space: the record stepped to stays where it was drawn, and so does every earlier step.
      if (before) {
        for (const key of part.keys) {
          const was: Scene["nodes"][number] | undefined = before.nodes.find((n) => n.key === key);
          const now = scene.nodes.find((n) => n.key === key)!;
          if (was) assert.deepEqual([now.x, now.y], [was.x, was.y], `${key} moved when the trail stepped to ${part.keys[i - 1]}`);
        }
      }
      before = scene;
    }
  }
  // Expanding linked records adds only their own served links, capped, with the remainder stated. Any number
  // can be open at once.
  const jogmec = startTrail("organization:org-jp-jogmec");
  const first = check(jogmec, [], false);
  const picks = first.nodes.filter((n) => n.role === "neighbor" && n.bed !== "context" && (index.adjacency.get(n.key) ?? []).length > 1).slice(0, 2);
  assert.equal(picks.length, 2);
  const ring = check(jogmec, picks.map((n) => n.key), false);
  assert.deepEqual([...ring.expanded].sort(), picks.map((n) => n.key).sort());
  for (const n of first.nodes) assert.deepEqual([ring.nodes.find((x) => x.key === n.key)!.x, ring.nodes.find((x) => x.key === n.key)!.y], [n.x, n.y], `${n.key} moved when a record was expanded`);
  for (const pick of picks) {
    const outer = ring.nodes.filter((n) => n.role === "outer" && n.anchor === pick.key);
    assert.ok(outer.length <= FOCUS_CAP.outer);
    const pickLinked = new Set((index.adjacency.get(pick.key) ?? []).map((c) => c.other));
    for (const n of outer) assert.ok(pickLinked.has(n.key));
    for (const e of ring.edges.filter((e) => e.role === "outer")) assert.ok(picks.some((p) => e.a === p.key || e.b === p.key));
    const outerMore = ring.more.filter((m) => m.anchor === pick.key).reduce((sum, m) => sum + m.count, 0);
    const elsewhere = [...pickLinked].filter((k) => ring.nodes.some((n) => n.key === k && !(n.role === "outer" && n.anchor === pick.key))).length;
    assert.equal(outer.length + outerMore + elsewhere, pickLinked.size, pick.key);
  }
  // A narrow screen draws no expansion.
  assert.equal(focusScene(index, jogmec, { show: "all", bed: null, expand: picks.map((n) => n.key), compact: true }).nodes.filter((n) => n.role === "outer").length, 0);
  // One category alone draws that category only.
  const oneBed = focusScene(index, jogmec, { show: "all", bed: "execution", expand: [], compact: false });
  for (const n of oneBed.nodes.filter((n) => n.role === "neighbor")) assert.equal(n.bed, "execution");
  // The evidence-class lens removes links; it reports how many.
  const evidenced = focusScene(index, jogmec, { show: "evidenced", bed: null, expand: [], compact: false });
  for (const e of evidenced.edges) assert.equal(e.evidenceClass, "evidenced_relationship");
  const structural = (index.adjacency.get("organization:org-jp-jogmec") ?? []).filter((c) => c.edge.evidenceClass !== "evidenced_relationship").length;
  assert.equal(evidenced.hiddenByClass, structural);
});

test("a link naming an unknown record echoes the key only when it has the shape of one", async () => {
  const { index } = await bundle();
  assert.match(parseTrail(index, "event:not-a-record", null).problems[0], /the key event:not-a-record /);
  for (const hostile of ["<script>alert(1)</script>", "event:" + "a".repeat(4000), "event:x y"]) {
    const { trail, problems } = parseTrail(index, hostile, null);
    assert.equal(trail.keys.length, 0);
    assert.equal(problems[0], "No record with that key is in this release.");
  }
});
