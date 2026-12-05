/**
 * Runs the reference consumer in docs/engineering/api/consumer.mjs against the
 * real route handlers, so the published example cannot drift from the API.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  client,
  projectEvidence,
  regulatoryClauses,
  syncPlan,
} from "../docs/engineering/api/consumer.mjs";
import { getAllControlMeasures, getAllFinancialCommitments, getAllProjectMilestones } from "@/lib/data";

const ROOT = process.cwd();

type RouteModule = {
  GET: (request: Request, context?: { params: Promise<{ id: string }> }) => Response | Promise<Response>;
};

/** A fetch that serves /api paths from app/api route handlers, as the build would. */
async function localFetch(url: string): Promise<Response> {
  const { pathname } = new URL(url);
  const exact = resolve(ROOT, "app", `.${pathname}`, "route.ts");
  if (existsSync(exact)) {
    const { GET } = (await import(pathToFileURL(exact).href)) as RouteModule;
    return GET(new Request(url));
  }
  const id = decodeURIComponent(pathname.slice(pathname.lastIndexOf("/") + 1));
  const dynamic = resolve(ROOT, "app", `.${pathname.slice(0, pathname.lastIndexOf("/"))}`, "[id]", "route.ts");
  if (!existsSync(dynamic)) return new Response("not found", { status: 404 });
  const { GET } = (await import(pathToFileURL(dynamic).href)) as RouteModule;
  return GET(new Request(url), { params: Promise.resolve({ id }) });
}

const get = client({ fetch: localFetch as typeof fetch, baseUrl: "http://localhost" });

test("regulatory workflow: gallium clauses reaching the US include all-jurisdiction clauses", async () => {
  const r = await regulatoryClauses(get, { materialId: "gallium", jurisdiction: "US" });
  const expected = getAllControlMeasures().filter(
    (m) =>
      m.materialIds.includes("gallium") &&
      (m.targetJurisdictions.includes("US") || m.targetScopes.includes("all_jurisdictions")),
  );
  assert.ok(expected.length > 0, "fixture: some gallium clause reaches the US");
  assert.deepEqual(r.clauses.map((c: { id: string }) => c.id).sort(), expected.map((m) => m.id).sort());
  assert.equal(r.legalStatusAsOf, "2026-11-12");
  for (const c of r.clauses) {
    // Every in-effect status carries its resolved source.
    if (c.inEffect) {
      assert.ok(c.inEffect.source, `${c.id} in-effect entry has no resolved source`);
      assert.equal(c.inEffect.source.id, c.inEffect.sourceId);
    }
    assert.ok(["named", "all_jurisdictions"].includes(c.reachedBy));
  }
});

test("industrial workflow: financing, designations and milestones are reported as recorded", async () => {
  const id = "prj-au-alcoa-sojitz-gallium";
  const r = await projectEvidence(get, id);
  const rows = getAllFinancialCommitments().filter(
    (c) => c.projectId === id || (c.associatedProjectIds ?? []).includes(id),
  );
  assert.deepEqual(r.financing.map((f) => f.id).sort(), rows.map((c) => c.id).sort());
  for (const f of r.financing) {
    const src = rows.find((c) => c.id === f.id)!;
    // Statuses are the last recorded entries, verbatim: no "funded" or "operating" inference.
    assert.deepEqual(f.financialStatus, src.financialStatusHistory.at(-1) ?? null);
    assert.equal(f.amountAsStated, src.amount?.amountAsStated ?? null);
  }
  assert.deepEqual(
    r.milestones.map((m: { id: string }) => m.id),
    getAllProjectMilestones().filter((m) => m.projectId === id).map((m) => m.id),
  );
  assert.match(r.milestoneEvidenceBasis, /not independent/);
});

test("sync workflow: diff finds edits, additions and removals, and nothing when unchanged", async () => {
  const index = await get("/api/v1/record-index");
  assert.deepEqual(syncPlan(index, index), { unchanged: true, collections: [] });

  const stale = structuredClone(index);
  const events = stale.collections.find((c: { key: string }) => c.key === "events");
  const edited = events.records[0].id;
  events.records[0].sha256 = "0".repeat(64);
  const unseen = events.records.pop().id;
  events.records.push({ id: "evt-withdrawn-example", sha256: "1".repeat(64) });
  events.digest = "stale";
  stale.corpusDigest = "stale";

  const plan = syncPlan(stale, index);
  assert.equal(plan.unchanged, false);
  assert.deepEqual(plan.collections, [
    { key: "events", url: "/api/v1/events", added: [unseen], changed: [edited], removed: ["evt-withdrawn-example"] },
  ]);

  const first = syncPlan(null, index);
  assert.equal(first.collections.length, index.collections.length);
});
