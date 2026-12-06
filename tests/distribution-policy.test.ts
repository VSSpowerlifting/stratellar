import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { checkSeedPolicy, founderReviewFields, SEED_FIELD_POLICY } from "../lib/distribution-policy";
import { fieldPaths, leaves } from "../lib/field-paths";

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
