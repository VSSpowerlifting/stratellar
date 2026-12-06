import { test } from "node:test";
import assert from "node:assert/strict";
import {
  declaredDistinctNames,
  identityRedirects,
  loadLifecycleRegistry,
  resolveId,
  validateLifecycleRegistry,
  type LifecycleEntry,
  type LifecycleRegistry,
  type PresentIds,
} from "../lib/lifecycle";
import { buildRecordIndex } from "../lib/record-index";

const pending = { status: "pending_maintainer", basis: "maintainer_decision", preparedBy: "ai_assisted" } as const;
const approved = { status: "approved", basis: "source_review", preparedBy: "maintainer", approvedBy: "Maintainer", approvedOn: "2026-12-01" } as const;
const D1 = "1".repeat(64);
const D2 = "2".repeat(64);

const present: PresentIds = {
  organizations: new Set(["org-a", "org-b", "org-c", "org-d", "org-twin-1", "org-twin-2"]),
  events: new Set(["evt-old", "evt-new"]),
  sources: new Set(["src-live"]),
};

const reg = (entries: LifecycleEntry[]): LifecycleRegistry => ({ schema: "stratellar-lifecycle-registry/1", entries });

const fixture = reg([
  { kind: "merged", collection: "organizations", fromIds: ["org-dup"], toId: "org-a", publicationActionOn: "2026-10-01", review: approved },
  { kind: "merged", collection: "organizations", fromIds: ["org-older"], toId: "org-dup", publicationActionOn: "2026-09-01", review: approved },
  { kind: "split", collection: "organizations", fromId: "org-jv", toIds: ["org-b", "org-c"], publicationActionOn: "2026-10-02", review: approved },
  { kind: "split", collection: "organizations", fromId: "org-group", toIds: ["org-d", "org-dup"], publicationActionOn: "2026-10-03", review: approved },
  { kind: "withdrawn", collection: "sources", id: "src-gone", reasonCode: "source_unavailable", publicationActionOn: "2026-07-09", review: pending },
  { kind: "corrected", collection: "organizations", id: "org-a", fromDigest: D1, toDigest: D2, fields: ["name"], note: "Misspelled name.", publicationActionOn: "2026-11-01", review: approved },
  { kind: "name_disambiguation", collection: "organizations", ids: ["org-twin-1", "org-twin-2"], note: "Different countries of incorporation.", review: approved },
]);

test("resolve: a present id is current", () => {
  assert.deepEqual(resolveId(fixture, present, "organizations", "org-a"), { status: "current", collection: "organizations", id: "org-a" });
});

test("resolve: a merged id resolves to the surviving record, following chains", () => {
  const r = resolveId(fixture, present, "organizations", "org-older");
  assert.equal(r.status, "merged");
  if (r.status !== "merged") return;
  assert.deepEqual(r.path, ["org-older", "org-dup", "org-a"]);
  assert.deepEqual(r.current.map((c) => c.id), ["org-a"]);
});

test("resolve: a split id lists every current successor, through further merges", () => {
  const jv = resolveId(fixture, present, "organizations", "org-jv");
  assert.equal(jv.status, "split");
  if (jv.status === "split") assert.deepEqual(jv.current.map((c) => c.id), ["org-b", "org-c"]);
  const group = resolveId(fixture, present, "organizations", "org-group");
  if (group.status !== "split") return assert.fail("expected split");
  assert.deepEqual(group.current.map((c) => c.id), ["org-d", "org-a"]);
});

test("resolve: a withdrawn id resolves to its tombstone, which repeats no record content", () => {
  const r = resolveId(fixture, present, "sources", "src-gone");
  assert.deepEqual(r, { status: "withdrawn", collection: "sources", id: "src-gone", reasonCode: "source_unavailable", publicationActionOn: "2026-07-09" });
});

test("resolve: an id never published is unknown, and identity never crosses collections", () => {
  assert.equal(resolveId(fixture, present, "organizations", "org-never").status, "unknown");
  assert.equal(resolveId(fixture, present, "events", "org-a").status, "unknown");
  assert.equal(resolveId(fixture, present, "events", "org-dup").status, "unknown");
});

test("resolve: legal supersession is not identity succession", () => {
  // Both events stay current records; supersession lives on the event, not in the registry.
  assert.equal(resolveId(fixture, present, "events", "evt-old").status, "current");
});

test("validate: the fixture registry is well formed and reports pending entries", () => {
  const r = validateLifecycleRegistry(fixture, present);
  assert.deepEqual(r.errors, []);
  assert.equal(r.pending.length, 1);
});

test("redirects and name disambiguation are exposed for the graph", () => {
  const redirects = identityRedirects(fixture);
  assert.deepEqual(
    redirects.map((r) => `${r.kind}:${r.fromId}>${r.toIds.join("+")}`),
    ["merged:org-dup>org-a", "split:org-group>org-d+org-dup", "split:org-jv>org-b+org-c", "merged:org-older>org-dup", "withdrawn:src-gone>"],
  );
  assert.equal(declaredDistinctNames(fixture).size, 2);
});

const bad = (entries: LifecycleEntry[], extraPresent: PresentIds = present) => validateLifecycleRegistry(reg(entries), extraPresent).errors.map((e) => e.problem).join("\n");

test("negative: a retired id that is present again fails (ids are never reused)", () => {
  assert.match(bad([{ kind: "withdrawn", collection: "sources", id: "src-live", reasonCode: "other", publicationActionOn: "2026-07-09", review: approved }]), /never reused/);
});

test("negative: an id retired twice fails", () => {
  assert.match(
    bad([
      { kind: "withdrawn", collection: "sources", id: "src-x", reasonCode: "other", publicationActionOn: "2026-07-09", review: approved },
      { kind: "merged", collection: "sources", fromIds: ["src-x"], toId: "src-live", publicationActionOn: "2026-07-10", review: approved },
    ]),
    /already retired/,
  );
});

test("negative: a successor that does not resolve, is withdrawn, or forms a cycle fails", () => {
  assert.match(bad([{ kind: "merged", collection: "organizations", fromIds: ["org-x"], toId: "org-nowhere", publicationActionOn: "2026-10-01", review: approved }]), /does not resolve/);
  assert.match(
    bad([
      { kind: "withdrawn", collection: "organizations", id: "org-w", reasonCode: "other", publicationActionOn: "2026-10-01", review: approved },
      { kind: "merged", collection: "organizations", fromIds: ["org-x"], toId: "org-w", publicationActionOn: "2026-10-01", review: approved },
    ]),
    /withdrawn on 2026-10-01, not after this entry/,
  );
  assert.match(
    bad([
      { kind: "merged", collection: "organizations", fromIds: ["org-p"], toId: "org-q", publicationActionOn: "2026-10-01", review: approved },
      { kind: "merged", collection: "organizations", fromIds: ["org-q"], toId: "org-p", publicationActionOn: "2026-10-01", review: approved },
    ]),
    /cycle/,
  );
});

test("negative: approval needs a named maintainer; pending entries carry none", () => {
  assert.match(
    bad([{ kind: "withdrawn", collection: "sources", id: "src-y", reasonCode: "other", publicationActionOn: "2026-07-09", review: { status: "approved", basis: "source_review", preparedBy: "automated" } }]),
    /approvedBy/,
  );
  assert.match(
    bad([{ kind: "withdrawn", collection: "sources", id: "src-y", reasonCode: "other", publicationActionOn: "2026-07-09", review: { ...pending, approvedBy: "Someone" } }]),
    /pending entry carries no approval/,
  );
  assert.match(
    bad([{ kind: "withdrawn", collection: "sources", id: "src-y", reasonCode: "other", publicationActionOn: "2026-07-09", review: { status: "pending_maintainer", basis: "repository_history", preparedBy: "ai_assisted" } }]),
    /40-character commit/,
  );
});

test("negative: change annotations need a real, present, explained change", () => {
  const out = bad([{ kind: "development", collection: "organizations", id: "org-missing", fromDigest: D1, toDigest: D1, fields: [], note: "", publicationActionOn: "2026-11-01", review: approved }]);
  assert.match(out, /not present/);
  assert.match(out, /nothing changed/);
  assert.match(out, /names the fields/);
  assert.match(out, /explains itself/);
});

test("negative: a disambiguation must name organizations that really share a name", () => {
  const r = validateLifecycleRegistry(
    reg([{ kind: "name_disambiguation", collection: "organizations", ids: ["org-a", "org-b"], note: "x", review: approved }]),
    present,
    { namesOf: (_c, id) => ({ "org-a": ["Alpha Ltd"], "org-b": ["Beta Ltd"] } as Record<string, string[]>)[id] ?? [] },
  );
  assert.match(r.errors.map((e) => e.problem).join("\n"), /shares no name or alias/);
});

test("a disambiguation covers organizations that share only an alias, compared after normalization", () => {
  const r = validateLifecycleRegistry(
    reg([{ kind: "name_disambiguation", collection: "organizations", ids: ["org-a", "org-b"], note: "x", review: approved }]),
    present,
    { namesOf: (_c, id) => ({ "org-a": ["5N Plus Semiconductors", "5N  Plus"], "org-b": ["5N Plus Inc.", "5n plus"] } as Record<string, string[]>)[id] ?? [] },
  );
  assert.deepEqual(r.errors, []);
});

test("the committed registry validates against the current corpus", () => {
  const index = buildRecordIndex();
  const live: PresentIds = Object.fromEntries(index.collections.map((c) => [c.key, new Set(c.records.map((r) => r.id))]));
  const registry = loadLifecycleRegistry();
  const r = validateLifecycleRegistry(registry, live);
  assert.deepEqual(r.errors, []);
  // The one historically released withdrawal resolves to its tombstone.
  const interos = resolveId(registry, live, "sources", "src-interos-graphite-2023");
  assert.equal(interos.status, "withdrawn");
  assert.equal(resolveId(registry, live, "sources", "src-mofcom-39").status, "current");
});

test("negative: a retired id reused in a different collection fails (ids are unique across types)", () => {
  const out = validateLifecycleRegistry(
    reg([{ kind: "withdrawn", collection: "sources", id: "org-a", reasonCode: "other", publicationActionOn: "2026-07-09", review: approved }]),
    present,
  ).errors.map((e) => e.problem).join("\n");
  assert.match(out, /sources\/org-a is retired but present in organizations/);
});

test("a merge survivor withdrawn after the merge stays valid; one already withdrawn does not", () => {
  const later = reg([
    { kind: "merged", collection: "organizations", fromIds: ["org-x"], toId: "org-w", publicationActionOn: "2026-09-01", review: approved },
    { kind: "withdrawn", collection: "organizations", id: "org-w", reasonCode: "other", publicationActionOn: "2026-11-01", review: approved },
  ]);
  assert.deepEqual(validateLifecycleRegistry(later, present).errors, []);
  const res = resolveId(later, present, "organizations", "org-x");
  assert.equal(res.status, "merged");
  assert.equal(res.status === "merged" && res.current[0].status, "withdrawn");
  const earlier = reg([
    { kind: "withdrawn", collection: "organizations", id: "org-w", reasonCode: "other", publicationActionOn: "2026-08-01", review: approved },
    { kind: "merged", collection: "organizations", fromIds: ["org-x"], toId: "org-w", publicationActionOn: "2026-09-01", review: approved },
  ]);
  assert.match(validateLifecycleRegistry(earlier, present).errors.map((e) => e.problem).join("\n"), /withdrawn on 2026-08-01, not after this entry/);
});
