/**
 * Release and change governance (lib/release-changes.ts) and the synthetic acceptance fixtures
 * (scripts/build-lifecycle-fixtures.ts, tests/fixtures/lifecycle/R1..R3).
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { buildFixtures, FIXTURE_DIR, FIXTURE_RELEASES } from "../scripts/build-lifecycle-fixtures";
import { validateLifecycleRegistry, presentIdsOf, type LifecycleRegistry } from "../lib/lifecycle";
import { buildRecordIndex, recordDigest } from "../lib/record-index";
import {
  buildReleaseIndex,
  changedFieldPaths,
  compareReleases,
  COLLECTION_KEYS,
  RELEASE_COLLECTIONS,
  type Release,
  type ReleaseComparison,
} from "../lib/release-changes";

const seed = (file: string) => JSON.parse(readFileSync(path.join("data", "seed", `${file}.json`), "utf8"));
const seedRelease = (): Release => ({ collections: Object.fromEntries(RELEASE_COLLECTIONS.map((c) => [c.key, seed(c.file)])) });

const loadRelease = (name: string): { release: Release; registry: LifecycleRegistry } => ({
  release: {
    collections: Object.fromEntries(
      COLLECTION_KEYS.map((k) => [k, JSON.parse(readFileSync(path.join(FIXTURE_DIR, name, "records", `${k}.json`), "utf8"))]),
    ),
  },
  registry: JSON.parse(readFileSync(path.join(FIXTURE_DIR, name, "lifecycle.json"), "utf8")),
});
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const R1 = loadRelease("R1");
const R2 = loadRelease("R2");
const R3 = loadRelease("R3");

const classOf = (r: ReleaseComparison, collection: string, id: string) => r.records.find((x) => x.collection === collection && x.id === id)?.class ?? "unchanged";
const codes = (r: ReleaseComparison) => r.failures.map((f) => f.code);

// --- Digest agreement with the public record index ------------------------------------------

test("raw seed rows digest exactly as the public record index publishes them", () => {
  const index = buildRecordIndex();
  const mine = buildReleaseIndex(seedRelease(), { indexVersion: index.indexVersion, corpusVersion: index.corpusVersion, releasedOn: index.releasedOn });
  assert.deepEqual(RELEASE_COLLECTIONS.map((c) => c.key), index.collections.map((c) => c.key), "collection keys and order");
  assert.deepEqual(RELEASE_COLLECTIONS.map((c) => c.url), index.collections.map((c) => c.url), "list endpoints");
  assert.deepEqual(mine.collections, index.collections.map(({ key, url, count, digest, records }) => ({ key, url, count, digest, records })));
  assert.equal(mine.corpusDigest, index.corpusDigest);
  const raw = seedRelease();
  for (const c of index.collections) {
    const byId = new Map(raw.collections[c.key].map((x) => [x.id, x]));
    for (const r of c.records) assert.equal(r.sha256, recordDigest(byId.get(r.id)), `${c.key}/${r.id}`);
  }
});

test("the current corpus compared with itself is unchanged and passes", () => {
  const head = seedRelease();
  const registry = JSON.parse(readFileSync("data/lifecycle/registry.json", "utf8"));
  const r = compareReleases(head, head, registry);
  assert.equal(r.ok, true);
  assert.equal(r.records.length, 0);
  assert.equal(r.counts.unchanged, 960);
});

// --- changedFieldPaths ----------------------------------------------------------------------

test("changedFieldPaths: value changes, one-sided paths, appended entries and the reorder edge", () => {
  assert.deepEqual(changedFieldPaths({ a: 1, b: [1, 2] }, { a: 2, b: [1, 2] }), ["a"]);
  assert.deepEqual(changedFieldPaths({ a: 1 }, { a: 1, c: { d: 1 } }), ["c.d"]);
  assert.deepEqual(changedFieldPaths({ h: [{ s: "x" }] }, { h: [{ s: "x" }, { s: "y" }] }), ["h[].s"]);
  // A reorder changes the digest and no path's multiset of values.
  const a = { v: ["x", "y"] };
  const b = { v: ["y", "x"] };
  assert.notEqual(recordDigest(a), recordDigest(b));
  assert.deepEqual(changedFieldPaths(a, b), ["v[]"]);
  // A swap of values between elements is named by its array, alongside any other change.
  const base = { notes: "old", relationships: [{ type: "part_of", commitmentId: "fin-a" }, { type: "drawn_from", commitmentId: "fin-b" }] };
  const head = { notes: "new", relationships: [{ type: "part_of", commitmentId: "fin-b" }, { type: "drawn_from", commitmentId: "fin-a" }] };
  assert.deepEqual(changedFieldPaths(base, head), ["notes", "relationships[]"]);
  // A changed leaf under the array already names it, so the array path is not added twice.
  assert.deepEqual(changedFieldPaths({ h: [{ s: "x" }] }, { h: [{ s: "z" }] }), ["h[].s"]);
  // Only identical records give an empty set.
  assert.deepEqual(changedFieldPaths(base, clone(base)), []);
});

test("negative: an annotation naming only `notes` does not bind over a swap of references", () => {
  const base = { id: "fin-x", notes: "old", relationships: [{ type: "part_of", commitmentId: "fin-a" }, { type: "drawn_from", commitmentId: "fin-b" }] };
  const head = { id: "fin-x", notes: "new", relationships: [{ type: "part_of", commitmentId: "fin-b" }, { type: "drawn_from", commitmentId: "fin-a" }] };
  const review = R3.registry.entries[0].review;
  const note = (fields: string[], from: string, to: string) => ({ kind: "corrected" as const, collection: "financialCommitments", id: "fin-x", fromDigest: from, toDigest: to, fields, note: "x", publicationActionOn: "2026-11-01", review });
  const rel = (r: unknown): Release => ({ collections: { financialCommitments: [r as never] } });
  const reg = (entries: unknown[]): LifecycleRegistry => ({ schema: "stratellar-lifecycle-registry/1", entries: entries as never });
  const single = compareReleases(rel(base), rel(head), reg([note(["notes"], recordDigest(base), recordDigest(head))]), { strict: true });
  assert.deepEqual(codes(single), ["annotation_mismatch"]);
  assert.equal(classOf(single, "financialCommitments", "fin-x"), "modified.unclassified");
  // A two-step chain through an invented digest cannot bind to a pure reordering either.
  const reordered = { ...base, relationships: [...base.relationships].reverse() };
  const mid = "9".repeat(64);
  const chain = compareReleases(rel(base), rel(reordered), reg([note(["notes"], recordDigest(base), mid), note(["notes"], mid, recordDigest(reordered))]), { strict: true });
  assert.equal(classOf(chain, "financialCommitments", "fin-x"), "modified.unclassified");
  assert.equal(chain.ok, false);
});

test("negative: a retired id reused in another collection fails", () => {
  const head = clone(R3.release);
  head.collections.projects.push({ ...clone(head.collections.projects[0]), id: "src-syn-gamma" });
  const r = compareReleases(R2.release, head, R3.registry, { baseRegistry: R2.registry });
  assert.ok(r.failures.some((f) => f.code === "identifier_reused" && f.collection === "projects" && /retired from sources/.test(f.detail)));
});

// --- Fixtures -------------------------------------------------------------------------------

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

test("the builder reproduces the committed fixtures byte for byte", () => {
  const built = buildFixtures();
  const onDisk = walk(FIXTURE_DIR).map((f) => path.relative(FIXTURE_DIR, f).split(path.sep).join("/")).sort();
  assert.deepEqual(onDisk, Object.keys(built).sort(), "no missing or stray fixture files");
  for (const [rel, content] of Object.entries(built)) assert.equal(readFileSync(path.join(FIXTURE_DIR, rel), "utf8"), content, rel);
});

test("fixtures are synthetic and each registry passes the lifecycle validator", () => {
  for (const name of FIXTURE_RELEASES) {
    const { release, registry } = loadRelease(name);
    const text = JSON.stringify(release);
    for (const rec of COLLECTION_KEYS.flatMap((k) => release.collections[k])) assert.match(rec.id, /syn-/, rec.id);
    for (const m of text.matchAll(/https?:\/\/[^"]+/g)) assert.match(m[0], /^https:\/\/example\.org\//);
    const namesOf = (c: string, id: string) => {
      const r = release.collections[c].find((x) => x.id === id) as { name?: string; aliases?: string[] } | undefined;
      return r ? [r.name ?? "", ...(r.aliases ?? [])] : [];
    };
    const { errors, pending } = validateLifecycleRegistry(registry, presentIdsOf(release.collections as never), { namesOf });
    assert.deepEqual(errors, [], name);
    assert.deepEqual(pending, [], name);
  }
});

test("each fixture record-index agrees with its records", () => {
  for (const name of FIXTURE_RELEASES) {
    const { release } = loadRelease(name);
    const index = JSON.parse(readFileSync(path.join(FIXTURE_DIR, name, "record-index.json"), "utf8"));
    assert.deepEqual(index, buildReleaseIndex(release, index));
    assert.equal(index.collections.length, 12);
  }
});

test("R1 to R2 classifications", () => {
  const r = compareReleases(R1.release, R2.release, R2.registry, { baseRegistry: R1.registry });
  assert.deepEqual(r.failures, []);
  assert.deepEqual(r.warnings, []);
  const expected: [string, string, string][] = [
    ["sources", "src-syn-alpha", "modified.correction"],
    ["sources", "src-syn-gamma", "withdrawn"],
    ["sources", "src-syn-beta", "unchanged"],
    ["events", "evt-syn-2024-measure", "modified.development"],
    ["events", "evt-syn-2025-measure", "unchanged"],
    ["organizations", "org-syn-aurora-b", "merged"],
    ["organizations", "org-syn-delta-holdings", "split"],
    ["organizations", "org-syn-delta-north", "added.successor"],
    ["organizations", "org-syn-delta-south", "added.successor"],
    ["organizations", "org-syn-meridian-ca", "modified.unclassified"],
    ["organizations", "org-syn-meridian-us", "unchanged"],
    ["financialCommitments", "fin-syn-grant-1", "modified.correction"],
    ["financialCommitments", "fin-syn-loan-1", "unchanged"],
    ["projects", "prj-syn-ridge", "modified.correction"],
    ["controlMeasures", "ctl-syn-licensing", "modified.development"],
    ["controlMeasures", "ctl-syn-suspension", "unchanged"],
  ];
  for (const [c, id, cls] of expected) assert.equal(classOf(r, c, id), cls, `${c}/${id}`);
  assert.equal(r.counts["added.successor"], 2);
  assert.equal(r.counts["modified.correction"], 3);
  assert.equal(r.counts["modified.development"], 2);
  assert.equal(r.counts["modified.unclassified"], 1);
  assert.equal(r.counts.unchanged, 7);
  assert.equal(r.ok, true);
  // The supersession is a development of the event; both events remain present.
  assert.ok(R2.release.collections.events.some((e) => e.id === "evt-syn-2024-measure") && R2.release.collections.events.some((e) => e.id === "evt-syn-2025-measure"));
});

test("R2 to R3: a record corrected earlier and edited again with no annotation is unclassified, not a mismatch", () => {
  const r = compareReleases(R2.release, R3.release, R3.registry, { baseRegistry: R2.registry });
  assert.deepEqual(r.failures, []);
  assert.equal(classOf(r, "sources", "src-syn-alpha"), "modified.unclassified");
  assert.equal(classOf(r, "financialCommitments", "fin-syn-loan-1"), "modified.development");
  assert.equal(classOf(r, "projects", "prj-syn-ford"), "added");
  assert.equal(r.counts["modified.unclassified"], 1);
  assert.equal(r.counts.added, 1);
  assert.equal(r.ok, true);
});

test("strict treats an unclassified modification as a failure; the default does not", () => {
  const strict = compareReleases(R2.release, R3.release, R3.registry, { baseRegistry: R2.registry, strict: true });
  assert.deepEqual(codes(strict), ["unclassified_modification"]);
  assert.equal(strict.ok, false);
});

test("a multi-release comparison follows the annotation chain", () => {
  const r = compareReleases(R1.release, R3.release, R3.registry, { baseRegistry: R1.registry });
  assert.equal(classOf(r, "financialCommitments", "fin-syn-grant-1"), "modified.correction");
  assert.equal(classOf(r, "financialCommitments", "fin-syn-loan-1"), "modified.development");
  // alpha: R1 to R2 is annotated, R2 to R3 is not, so no chain reaches the R3 digest.
  assert.equal(classOf(r, "sources", "src-syn-alpha"), "modified.unclassified");
  assert.ok(codes(r).includes("annotation_mismatch"), "the R1-to-R2 annotation names the base digest but does not reach the head digest");
});

// --- Negative cases (in-memory mutations of the fixtures) -----------------------------------

test("negative: an undocumented removal fails", () => {
  const head = clone(R3.release);
  head.collections.sources = head.collections.sources.filter((s) => s.id !== "src-syn-beta");
  const r = compareReleases(R2.release, head, R3.registry, { baseRegistry: R2.registry });
  assert.ok(codes(r).includes("removed_undocumented"));
  assert.equal(classOf(r, "sources", "src-syn-beta"), "removed.undocumented");
  assert.equal(r.ok, false);
});

test("negative: reusing a retired id fails, whether the head or the base registry retired it", () => {
  const head = clone(R3.release);
  head.collections.organizations.push({ ...clone(R1.release.collections.organizations.find((o) => o.id === "org-syn-aurora-b")!), name: "A different company" });
  const viaHead = compareReleases(R2.release, head, R3.registry, { baseRegistry: R2.registry });
  assert.deepEqual(codes(viaHead).filter((c) => c === "identifier_reused"), ["identifier_reused"]);
  // The head registry dropped the entry; the base registry still retires the id.
  const dropped: LifecycleRegistry = { ...R3.registry, entries: R3.registry.entries.filter((e) => e.kind !== "merged") };
  const viaBase = compareReleases(R2.release, head, dropped, { baseRegistry: R2.registry });
  assert.ok(codes(viaBase).includes("identifier_reused"));
});

test("negative: a withdrawn entry for a present id fails and is distinct from reuse", () => {
  const registry = clone(R3.registry);
  registry.entries.push({ kind: "withdrawn", collection: "sources", id: "src-syn-beta", publicationActionOn: "2026-06-20", reasonCode: "other", review: R3.registry.entries[0].review });
  const r = compareReleases(R2.release, R3.release, registry, { baseRegistry: R2.registry });
  assert.deepEqual(codes(r), ["tombstone_for_present_id"]);
});

test("negative: a mismatched annotation fails and the change is unclassified", () => {
  for (const mutate of [
    (e: { fields: string[]; toDigest: string }) => (e.fields = ["status"]),
    (e: { fields: string[]; toDigest: string }) => (e.toDigest = "0".repeat(64)),
  ]) {
    const registry = clone(R3.registry);
    mutate(registry.entries.find((e) => e.kind === "development" && e.id === "fin-syn-loan-1") as never);
    const r = compareReleases(R2.release, R3.release, registry, { baseRegistry: R2.registry });
    assert.deepEqual(codes(r), ["annotation_mismatch"]);
    assert.equal(classOf(r, "financialCommitments", "fin-syn-loan-1"), "modified.unclassified");
  }
});

test("negative: a merge or split target that is absent fails", () => {
  const head = clone(R3.release);
  head.collections.organizations = head.collections.organizations.filter((o) => o.id !== "org-syn-delta-north" && o.id !== "org-syn-aurora-a");
  const r = compareReleases(R2.release, head, R3.registry, { baseRegistry: R2.registry });
  const missing = r.failures.filter((f) => f.code === "successor_missing").map((f) => f.id).sort();
  assert.deepEqual(missing, ["org-syn-aurora-a", "org-syn-delta-north"]);
});

test("pending maintainer entries the release touches are reported as warnings", () => {
  const registry = clone(R3.registry);
  const e = registry.entries.find((x) => x.kind === "development" && x.id === "fin-syn-loan-1")!;
  e.review = { status: "pending_maintainer", basis: "maintainer_decision", preparedBy: "ai_assisted" };
  const r = compareReleases(R2.release, R3.release, registry, { baseRegistry: R2.registry });
  assert.equal(r.ok, true);
  assert.equal(r.warnings.length, 1);
  assert.equal(r.warnings[0].code, "pending_review");
});

test("the release check refuses a base ref that names no commit", async () => {
  const { readBase, resolveCommit } = await import("../scripts/release-check");
  assert.equal(resolveCommit("no-such-ref-for-release-check"), null);
  assert.throws(() => readBase("no-such-ref-for-release-check"), /does not name a commit/);
  assert.match(resolveCommit("HEAD") ?? "", /^[0-9a-f]{40}$/);
});

test("negative: the registry is append-only; a base entry removed or rewritten in head fails", () => {
  const removed: LifecycleRegistry = { ...R3.registry, entries: R3.registry.entries.filter((e) => !(e.kind === "withdrawn" && e.id === "src-syn-gamma")) };
  const r1 = compareReleases(R3.release, R3.release, removed, { baseRegistry: R3.registry });
  assert.deepEqual(codes(r1), ["lifecycle_entry_removed"]);

  const rewritten = clone(R3.registry);
  const merge = rewritten.entries.find((e) => e.kind === "merged")! as { toId: string };
  merge.toId = "org-syn-meridian-us";
  const r2 = compareReleases(R3.release, R3.release, rewritten, { baseRegistry: R3.registry });
  assert.ok(codes(r2).includes("lifecycle_entry_rewritten"));

  // Approving a pending entry is the one permitted edit.
  const pendingBase = clone(R3.registry);
  pendingBase.entries[0].review = { status: "pending_maintainer", basis: "maintainer_decision", preparedBy: "ai_assisted" };
  const approved = clone(R3.registry);
  approved.entries[0].review = { status: "approved", basis: "maintainer_decision", preparedBy: "ai_assisted", approvedBy: "maintainer", approvedOn: "2026-07-01" } as never;
  assert.equal(compareReleases(R3.release, R3.release, approved, { baseRegistry: pendingBase }).ok, true);
});

test("negative: an approved review block is final; rewriting or withdrawing an approval fails", () => {
  const reapproved = clone(R3.registry);
  reapproved.entries[0].review = { ...reapproved.entries[0].review, approvedBy: "someone else" } as never;
  const r1 = compareReleases(R3.release, R3.release, reapproved, { baseRegistry: R3.registry });
  assert.deepEqual(codes(r1), ["lifecycle_entry_rewritten"]);

  const downgraded = clone(R3.registry);
  downgraded.entries[1].review = { status: "pending_maintainer", basis: "maintainer_decision", preparedBy: "maintainer" };
  const r2 = compareReleases(R3.release, R3.release, downgraded, { baseRegistry: R3.registry });
  assert.deepEqual(codes(r2), ["lifecycle_entry_rewritten"]);
});

test("release mode: a pending lifecycle entry fails instead of warning; approved entries pass", () => {
  const registry = clone(R3.registry);
  const e = registry.entries.find((x) => x.kind === "withdrawn")!;
  e.review = { status: "pending_maintainer", basis: "maintainer_decision", preparedBy: "automated" };
  const baseRegistry = clone(R2.registry);
  baseRegistry.entries.find((x) => x.kind === "withdrawn")!.review = e.review;

  const review = compareReleases(R2.release, R3.release, registry, { baseRegistry });
  assert.equal(review.ok, true);
  assert.deepEqual(review.warnings.map((w) => w.code), []); // untouched by this release, so not reported

  const release = compareReleases(R2.release, R3.release, registry, { baseRegistry, requireApproved: true });
  assert.equal(release.ok, false);
  assert.deepEqual(codes(release), ["unapproved_lifecycle_entry"]);
  assert.equal(release.failures[0].id, "src-syn-gamma");

  assert.equal(compareReleases(R2.release, R3.release, R3.registry, { baseRegistry: R2.registry, requireApproved: true }).ok, true);
});

test("release mode on the published seed: the registry holds no pending entry", () => {
  const registry = JSON.parse(readFileSync(path.join("data", "lifecycle", "registry.json"), "utf8")) as LifecycleRegistry;
  const r = compareReleases(seedRelease(), seedRelease(), registry, { baseRegistry: registry, requireApproved: true });
  assert.equal(r.ok, true, JSON.stringify(r.failures));
  assert.ok(registry.entries.every((e) => e.review.status === "approved"));
});

test("negative: a tombstone deleted in one release cannot clear the way for reuse in the next", () => {
  const dropped: LifecycleRegistry = { ...R3.registry, entries: R3.registry.entries.filter((e) => !(e.kind === "withdrawn" && e.id === "src-syn-gamma")) };
  assert.ok(codes(compareReleases(R3.release, R3.release, dropped, { baseRegistry: R3.registry })).includes("lifecycle_entry_removed"));
});
