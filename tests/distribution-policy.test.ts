import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { checkSeedPolicy, fieldRule, founderReviewFields, SEED_FIELD_POLICY, SEED_PATH_POLICY } from "../lib/distribution-policy";
import { fieldPaths, leaves, pathCovers } from "../lib/field-paths";

const seedDir = join(process.cwd(), "data", "seed");
function seed(): Record<string, unknown[]> {
  const out: Record<string, unknown[]> = {};
  for (const f of readdirSync(seedDir).filter((f) => f.endsWith(".json"))) {
    const j = JSON.parse(readFileSync(join(seedDir, f), "utf8"));
    out[f.replace(/\.json$/, "")] = Array.isArray(j) ? j : (Object.values(j).find(Array.isArray) as unknown[]);
  }
  return out;
}

test("policy: every field of the public seed is classified open", () => {
  const r = checkSeedPolicy(seed());
  assert.deepEqual(r.errors, []);
});

test("policy: an unclassified field fails closed", () => {
  const s = seed();
  s.organizations = [...s.organizations, { id: "org-syn-x", internalMargin: "secret" }];
  const r = checkSeedPolicy(s);
  assert.ok(r.errors.some((e) => e.collection === "organizations" && e.path === "internalMargin"));
});

test("policy: a seed field classed as restricted is rejected, because the seed is public", () => {
  const prev = SEED_FIELD_POLICY.organizations.aliases;
  SEED_FIELD_POLICY.organizations.aliases = { role: "fact", category: "commercial" };
  try {
    const r = checkSeedPolicy(seed());
    assert.ok(r.errors.some((e) => e.path.startsWith("aliases") && /public repository/.test(e.problem)));
  } finally {
    SEED_FIELD_POLICY.organizations.aliases = prev;
  }
});

test("policy: an unknown collection fails closed", () => {
  const r = checkSeedPolicy({ ...seed(), "secret-deals": [{ id: "x" }] });
  assert.ok(r.errors.some((e) => e.collection === "secret-deals"));
});

test("field paths: arrays normalize to [] and empty containers are leaves", () => {
  assert.deepEqual(fieldPaths([{ a: [{ b: 1 }, { b: 2, c: [] }], d: {} }]), ["a[].b", "a[].c[]", "d"]);
  assert.equal(leaves({ x: [null] })[0].path, "x[]");
});

test("policy: founder-review flags cover notes and review bookkeeping", () => {
  const f = founderReviewFields().map((x) => `${x.collection}.${x.field}`);
  for (const k of ["financial-commitments.lifecycleReview", "project-milestones.reviewedBy", "events.verificationStatus", "organizations.notes"])
    assert.ok(f.includes(k), k);
});

test("policy: the founder-review set is pinned at twenty fields over eight names", () => {
  const f = founderReviewFields();
  assert.equal(f.length, 20);
  assert.deepEqual([...new Set(f.map((x) => x.field))].sort(), ["intakeMode", "lifecycle", "lifecycleReview", "note", "notes", "reviewedAt", "reviewedBy", "verificationStatus"]);
});

test("nested rules: the longest covering override wins, else the top-level key", () => {
  assert.equal(fieldRule("financial-commitments", "terms[].sourceId")?.role, "evidence");
  assert.equal(fieldRule("financial-commitments", "terms[].kind")?.role, "fact");
  assert.equal(fieldRule("financial-commitments", "financialAmountHistory[].effectiveNotBeforeEvidence.sourceId")?.role, "evidence");
  assert.ok(pathCovers("a.b", "a.b[].c") && pathCovers("a.b", "a.b.c") && !pathCovers("a.b", "a.bc"));
});

test("nested rules: a restricted nested rule is rejected, so a sub-field cannot claim confidentiality the seed lacks", () => {
  const prev = SEED_PATH_POLICY.organizations["parents[].sourceId"];
  SEED_PATH_POLICY.organizations["parents[].sourceId"] = { role: "evidence", category: "private_ip" };
  try {
    const r = checkSeedPolicy(seed());
    assert.ok(r.errors.some((e) => e.collection === "organizations" && e.path.startsWith("parents[].sourceId")));
  } finally {
    SEED_PATH_POLICY.organizations["parents[].sourceId"] = prev;
  }
});

test("nested rules: a stale override that matches no seed path is reported", () => {
  SEED_PATH_POLICY.organizations["parents[].noSuchField"] = { role: "fact", category: "open" };
  try {
    const r = checkSeedPolicy(seed());
    assert.ok(r.warnings.some((w) => w.path === "parents[].noSuchField"));
  } finally {
    delete SEED_PATH_POLICY.organizations["parents[].noSuchField"];
  }
});
