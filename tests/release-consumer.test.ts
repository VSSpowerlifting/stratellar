/**
 * The independent release consumer (docs/engineering/graph/release-consumer.mjs) run on the
 * synthetic fixtures R1, R2 and R3, one assertion group per capability.
 */
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { controlEntryOn } from "../lib/capital-control";
import type { ControlMeasure } from "../lib/types";
import * as consumer from "../docs/engineering/graph/release-consumer.mjs";

const FIX = path.join("tests", "fixtures", "lifecycle");
const SCRIPT = path.join("docs", "engineering", "graph", "release-consumer.mjs");
const load = (n: string) => consumer.loadRelease(path.join(FIX, n));
const run = (a: string, b: string) => JSON.parse(execFileSync("node", [SCRIPT, path.join(FIX, a), path.join(FIX, b)], { encoding: "utf8" }));

test("the consumer imports nothing but node: built-ins", () => {
  const text = readFileSync(SCRIPT, "utf8");
  const specs = [...text.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]);
  assert.ok(specs.length > 0);
  for (const s of specs) assert.match(s, /^node:/, s);
});

test("1. resolves current, merged, split, withdrawn and unknown ids", () => {
  const r = run("R1", "R2");
  const by = Object.fromEntries(r.identities.map((i: { id: string }) => [i.id, i]));
  assert.equal(by["src-syn-gamma"].status, "withdrawn");
  assert.equal(by["src-syn-gamma"].reasonCode, "source_unavailable");
  assert.deepEqual([by["org-syn-aurora-b"].status, by["org-syn-aurora-b"].current], ["merged", ["org-syn-aurora-a"]]);
  assert.deepEqual([by["org-syn-delta-holdings"].status, by["org-syn-delta-holdings"].successors], ["split", ["org-syn-delta-north", "org-syn-delta-south"]]);
  assert.equal(by["org-syn-does-not-exist"].status, "unknown");
  assert.equal(consumer.resolveId(load("R2"), "organizations", "org-syn-aurora-a").status, "current");
  // Identity never crosses collections.
  assert.equal(consumer.resolveId(load("R2"), "events", "org-syn-aurora-b").status, "unknown");
});

test("2. compares releases through record-index digests", () => {
  const r12 = run("R1", "R2");
  assert.equal(r12.changes.corpusChanged, true);
  assert.deepEqual(r12.changes.collections.organizations, {
    added: ["org-syn-delta-north", "org-syn-delta-south"],
    removed: ["org-syn-aurora-b", "org-syn-delta-holdings"],
    changed: ["org-syn-meridian-ca"],
  });
  assert.equal(r12.changes.collections.materials, undefined, "an unchanged collection is skipped by its digest");
  const r23 = run("R2", "R3");
  assert.deepEqual(r23.changes.collections.projects, { added: ["prj-syn-ford"], removed: [], changed: [] });
  assert.deepEqual(Object.keys(r23.changes.collections).sort(), ["financialCommitments", "projects", "sources"]);
  assert.equal(consumer.compareIndexes(load("R2").index, load("R2").index).corpusChanged, false);
});

test("3. separates corrections, developments and unclassified changes", () => {
  const cls = (name: string[]) => Object.fromEntries(run(name[0], name[1]).classification.map((c: { id: string; class: string }) => [c.id, c.class]));
  assert.deepEqual(cls(["R1", "R2"]), {
    "evt-syn-2024-measure": "development",
    "src-syn-alpha": "correction",
    "fin-syn-grant-1": "correction",
    "ctl-syn-licensing": "development",
    "org-syn-meridian-ca": "unclassified",
    "prj-syn-ridge": "correction",
  });
  assert.deepEqual(cls(["R2", "R3"]), { "src-syn-alpha": "unclassified", "fin-syn-loan-1": "development" });
});

test("4. withdrawals drop the record, keep the tombstone and repoint nothing", () => {
  const prev = load("R1");
  const next = load("R2");
  const store = consumer.processWithdrawals(consumer.storeOf(prev), next);
  assert.equal(store.records.sources["src-syn-gamma"], undefined);
  assert.deepEqual(store.tombstones, [{ collection: "sources", id: "src-syn-gamma", reasonCode: "source_unavailable", publicationActionOn: "2026-03-10" }]);
  // evt-syn-2023-old still cites the withdrawn source; its stored reference is untouched.
  assert.deepEqual(store.records.events["evt-syn-2023-old"].sourceIds, ["src-syn-gamma", "src-syn-beta"]);
  // A merged or split id is not a withdrawal.
  assert.ok(store.records.organizations["org-syn-aurora-b"]);
});

test("5. stored references follow merges, and splits are flagged with the successor list", () => {
  const refs = run("R1", "R2").references as Record<string, unknown>[];
  const grant = refs.find((r) => (r.holder as { id: string }).id === "fin-syn-grant-1" && r.was === "org-syn-aurora-b");
  assert.deepEqual({ action: grant?.action, now: grant?.now, status: grant?.status }, { action: "rewrite", now: "org-syn-aurora-a", status: "merged" });
  const ridge = refs.find((r) => (r.holder as { id: string }).id === "prj-syn-ridge" && r.was === "org-syn-delta-holdings");
  assert.equal(ridge?.action, "flag");
  assert.equal(ridge?.status, "split");
  assert.deepEqual(ridge?.successors, ["org-syn-delta-north", "org-syn-delta-south"]);
  assert.equal(ridge?.now, undefined, "the consumer never picks a successor");
  const cited = refs.find((r) => r.was === "src-syn-gamma");
  assert.equal(cited?.action, "flag");
  assert.equal(cited?.status, "withdrawn");
  assert.equal(refs.filter((r) => r.status === "current").length, 0);
});

test("6. historical status: the entry in force on a date, undated first entries skipped, until inclusive", () => {
  const susp = load("R3").byId.controlMeasures.get("ctl-syn-suspension").statusHistory;
  const at = (d: string) => consumer.statusOn(susp, d);
  assert.equal(at("2025-11-30").status, null, "an undated first entry is skipped; the next is dated after the query");
  assert.equal(at("2025-12-01").status, "scheduled");
  assert.equal(at("2026-03-01").status, "suspended");
  assert.equal(at("2026-06-30").ended, false, "until is inclusive");
  assert.equal(at("2026-07-01").ended, true, "the suspension lapses between these two dates");
  assert.equal(at("2026-07-01").status, "suspended", "a passed end is not read as expiry");
  const lic = load("R3").byId.controlMeasures.get("ctl-syn-licensing").statusHistory;
  assert.equal(consumer.statusOn(lic, "2026-02-28").ended, false);
  assert.equal(consumer.statusOn(lic, "2026-03-01").ended, false, "the renewal entry is in force");
  assert.equal(consumer.statusOn(lic, "2025-01-01").status, null);
  const out = run("R2", "R3");
  assert.ok(out.controlStatus.length > 0);
});

test("6. the consumer's status rule agrees with controlEntryOn on the real control measures", () => {
  const measures = JSON.parse(readFileSync("data/seed/control-measures.json", "utf8")) as ControlMeasure[];
  for (const date of ["2020-01-01", "2023-08-01", "2025-04-15", "2025-11-10", "2026-01-01", "2026-11-10", "2027-01-10", "2030-01-01"])
    for (const m of measures) {
      const mine = consumer.statusOn(m.statusHistory, date);
      assert.equal(mine.entry, controlEntryOn(m, date), `${m.id} on ${date}`);
    }
});

test("7. integrity: every digest recomputes and every source reference resolves or hits a tombstone", () => {
  for (const name of ["R1", "R2", "R3"]) {
    const v = consumer.verifyRelease(load(name));
    assert.deepEqual(v.problems, [], name);
    assert.equal(v.ok, true);
  }
  const r2 = consumer.verifyRelease(load("R2"));
  assert.deepEqual(r2.provenance.citingWithdrawnSource, [{ holder: { collection: "events", id: "evt-syn-2023-old" }, sourceId: "src-syn-gamma", status: "withdrawn" }]);
  assert.deepEqual(r2.provenance.unresolved, []);
});

test("7. a tampered record, a tampered index and a dangling source reference fail", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "release-consumer-"));
  try {
    cpSync(path.join(FIX, "R2"), path.join(dir, "R2"), { recursive: true });
    const file = path.join(dir, "R2", "records", "sources.json");
    const sources = JSON.parse(readFileSync(file, "utf8"));
    sources[0].title = "Tampered title";
    writeFileSync(file, JSON.stringify(sources, null, 2));
    const v = consumer.verifyRelease(consumer.loadRelease(path.join(dir, "R2")));
    assert.equal(v.ok, false);
    assert.ok(v.problems.some((p: { kind: string; id?: string }) => p.kind === "record_digest_mismatch" && p.id === sources[0].id));
    assert.ok(v.problems.some((p: { kind: string }) => p.kind === "collection_digest_mismatch"));
    assert.ok(v.problems.some((p: { kind: string }) => p.kind === "corpus_digest_mismatch"));
    const cli = spawnSync("node", [SCRIPT, path.join(FIX, "R1"), path.join(dir, "R2")], { encoding: "utf8" });
    assert.equal(cli.status, 1, "the CLI exits non-zero on an integrity failure");

    // A reference to a source that is neither present nor a tombstone.
    cpSync(path.join(FIX, "R3"), path.join(dir, "R3"), { recursive: true });
    const events = path.join(dir, "R3", "records", "events.json");
    const list = JSON.parse(readFileSync(events, "utf8"));
    list[0].sourceIds.push("src-syn-nowhere");
    writeFileSync(events, JSON.stringify(list, null, 2));
    const w = consumer.verifyRelease(consumer.loadRelease(path.join(dir, "R3")));
    assert.ok(w.problems.some((p: { kind: string; sourceId?: string }) => p.kind === "source_unresolved" && p.sourceId === "src-syn-nowhere"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("regression: an annotation whose fields do not match the change binds nothing", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "release-consumer-"));
  try {
    cpSync(path.join(FIX, "R2"), path.join(dir, "R2"), { recursive: true });
    const file = path.join(dir, "R2", "lifecycle.json");
    const reg = JSON.parse(readFileSync(file, "utf8"));
    const entry = reg.entries.find((e: { kind: string; id?: string }) => e.kind === "corrected" && e.id === "src-syn-alpha");
    entry.fields = ["notes"];
    writeFileSync(file, JSON.stringify(reg, null, 2));
    const out = consumer.classifyChanges(load("R1"), consumer.loadRelease(path.join(dir, "R2")));
    const alpha = out.find((c: { id: string }) => c.id === "src-syn-alpha") as { class: string; flag?: string; changedPaths: string[] };
    assert.equal(alpha.class, "unclassified");
    assert.equal(alpha.flag, "annotation_mismatch");
    assert.deepEqual(alpha.changedPaths, ["title"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("regression: a registry that withdraws a present record fails verification and drops nothing", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "release-consumer-"));
  try {
    cpSync(path.join(FIX, "R2"), path.join(dir, "R2"), { recursive: true });
    const file = path.join(dir, "R2", "lifecycle.json");
    const reg = JSON.parse(readFileSync(file, "utf8"));
    const gamma = reg.entries.find((e: { kind: string; id?: string }) => e.kind === "withdrawn" && e.id === "src-syn-gamma");
    reg.entries.push({ ...gamma, id: "src-syn-alpha" });
    writeFileSync(file, JSON.stringify(reg, null, 2));
    const tampered = consumer.loadRelease(path.join(dir, "R2"));
    const v = consumer.verifyRelease(tampered);
    assert.equal(v.ok, false);
    assert.ok(v.problems.some((p: { kind: string; id?: string }) => p.kind === "tombstone_for_present_id" && p.id === "src-syn-alpha"));
    const store = consumer.processWithdrawals(consumer.storeOf(load("R1")), tampered);
    assert.ok(store.records.sources["src-syn-alpha"], "a record the release still serves is kept");
    assert.ok(!store.tombstones.some((t: { id: string }) => t.id === "src-syn-alpha"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("regression: a collection the next index drops is reported, not skipped", () => {
  const prev = load("R1");
  const next = load("R2");
  const dropped = { ...next.index, collections: next.index.collections.filter((c: { key: string }) => c.key !== "materials") };
  const diff = consumer.compareIndexes(prev.index, dropped) as { collections: Record<string, { removed: string[]; collectionRemoved?: boolean }> };
  assert.equal(diff.collections.materials.collectionRemoved, true);
  assert.deepEqual(diff.collections.materials.removed, prev.index.collections.find((c: { key: string }) => c.key === "materials").records.map((r: { id: string }) => r.id).sort());
  const v = consumer.verifyRelease({ ...next, index: dropped }, prev.index.collections.map((c: { key: string }) => c.key));
  assert.ok(v.problems.some((p: { kind: string; collection?: string }) => p.kind === "collection_missing" && p.collection === "materials"));
});

test("regression: references held in administeringOrgIds and organizationId follow a merge", () => {
  const prev = load("R1");
  const records = prev.records as Record<string, Record<string, unknown>[]>;
  records.programmes = [...(records.programmes ?? []), { id: "prg-syn-test", administeringOrgIds: ["org-syn-aurora-b"] }];
  records.projectMilestones = [...(records.projectMilestones ?? []), { id: "pms-syn-test", organizationId: "org-syn-aurora-b" }];
  const refs = consumer.preserveReferences(prev, load("R2")) as { holder: { id: string }; at: string; action: string; now?: string }[];
  for (const [holder, at] of [["prg-syn-test", "administeringOrgIds[0]"], ["pms-syn-test", "organizationId"]]) {
    const r = refs.find((x: { holder: { id: string } }) => x.holder.id === holder);
    assert.deepEqual({ at: r?.at, action: r?.action, now: r?.now }, { at, action: "rewrite", now: "org-syn-aurora-a" }, holder);
  }
});
