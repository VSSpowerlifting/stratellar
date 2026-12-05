#!/usr/bin/env node
/**
 * Reference consumer for the Stratellar public JSON API (/api/v1).
 *
 * Zero dependencies (Node 18+ global fetch). Every function takes a `fetch`
 * implementation and a base URL, so the same code runs against production,
 * a local `next start`, or the route handlers in tests.
 *
 * Three workflows, each returning plain data:
 *   regulatoryClauses   – control clauses covering a material and reaching a
 *                         jurisdiction, with dated legal status and sources.
 *   projectEvidence     – a project's financing rows, designations and
 *                         reviewed milestones, each status printed as recorded.
 *   syncPlan            – what changed between two record indexes.
 *
 * Nothing here infers beyond the records: an announced commitment is not a
 * disbursement, a reported milestone is not independently verified output,
 * and a clause's status is only what its dated sources state.
 *
 * Usage: node docs/engineering/api/consumer.mjs [baseUrl]
 */

export const DEFAULT_BASE_URL = "https://stratellar.com";

export function client({ fetch: fetchImpl = globalThis.fetch, baseUrl = DEFAULT_BASE_URL } = {}) {
  const base = baseUrl.replace(/\/$/, "");
  return async function get(path) {
    const res = await fetchImpl(`${base}${path}`, { headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`GET ${path} → ${res.status}`);
    return res.json();
  };
}

const byId = (rows) => new Map(rows.map((r) => [r.id, r]));
const last = (history) => (history && history.length ? history[history.length - 1] : null);

/**
 * Regulatory workflow. A clause reaches `jurisdiction` when it lists it in
 * targetJurisdictions or its targetScopes include "all_jurisdictions" (those
 * clauses leave targetJurisdictions empty). Material matching uses materialIds
 * only; a material named only in untrackedMaterialsAsStated is not matched,
 * and the result says how many clauses mention the term there.
 */
export async function regulatoryClauses(get, { materialId, jurisdiction }) {
  const [measures, status, sources, manifest] = await Promise.all([
    get("/api/v1/control-measures"),
    get("/api/v1/control-status"),
    get("/api/v1/sources"),
    get("/api/v1/dataset-manifest"),
  ]);
  const statusById = byId(status.measures);
  const sourceById = byId(sources);
  const reaches = (m) =>
    m.targetJurisdictions.includes(jurisdiction) || m.targetScopes.includes("all_jurisdictions");
  const clauses = measures
    .filter((m) => m.materialIds.includes(materialId) && reaches(m))
    .map((m) => {
      const s = statusById.get(m.id);
      const cite = (entry) => {
        if (!entry) return null;
        const src = sourceById.get(entry.sourceId);
        return { ...entry, source: src ? { id: src.id, title: src.title, publisher: src.publisher, url: src.url } : null };
      };
      return {
        id: m.id,
        eventId: m.eventId,
        measureType: m.measureType,
        direction: m.direction,
        reachedBy: m.targetJurisdictions.includes(jurisdiction) ? "named" : "all_jurisdictions",
        productScopeAsStated: m.productScopeAsStated,
        legalBasisAsStated: m.legalBasisAsStated,
        inEffect: cite(s.inEffect),
        scheduled: cite(s.scheduled),
        endPassed: s.endPassed,
      };
    });
  const untrackedMentions = measures.filter((m) =>
    (m.untrackedMaterialsAsStated ?? []).some((t) => t.toLowerCase().includes(materialId.toLowerCase())),
  ).length;
  return {
    materialId,
    jurisdiction,
    legalStatusAsOf: status.asOf,
    corpusVersion: manifest.corpus?.version ?? null,
    clauses,
    untrackedMentions,
  };
}

/**
 * Industrial workflow. Reads the project envelope for its row ids, then the
 * financial rows, designations and reviewed milestones. Amounts stay in their
 * source currency and wording; nothing is summed across rows here (use
 * /api/v1/capital-intelligence/summary for double-count-safe totals).
 */
export async function projectEvidence(get, projectId) {
  const [envelope, commitments, designations] = await Promise.all([
    get(`/api/v1/projects/${encodeURIComponent(projectId)}`),
    get("/api/v1/financial-commitments"),
    get("/api/v1/project-designations"),
  ]);
  const rowsById = byId(commitments);
  const designationById = byId(designations);
  const row = (id, link) => {
    const c = rowsById.get(id);
    return {
      id,
      link,
      provider: c.provider,
      instrument: c.instrument,
      valueRole: c.valueRole,
      amountAsStated: c.amount?.amountAsStated ?? null,
      financialStatus: last(c.financialStatusHistory),
      implementationStatus: last(c.implementationStatusHistory),
    };
  };
  return {
    project: { id: envelope.project.id, name: envelope.project.name, stages: envelope.project.stages },
    financing: [
      ...envelope.layers.flatMap((l) => l.rowIds.map((id) => row(id, `allocated (${l.layer})`))),
      ...envelope.associatedRowIds.map((id) => row(id, "associated, unallocated")),
    ],
    designations: envelope.designationIds.map((id) => {
      const d = designationById.get(id);
      return { id, programmeId: d.programmeId, status: last(d.statusHistory) };
    }),
    milestones: envelope.reviewedProjectMilestones.map((m) => ({
      id: m.id,
      kind: m.kind,
      claimMode: m.claimMode,
      date: m.occurredOn ?? m.targetOn,
      scopeAsStated: m.scopeAsStated,
      statementEn: m.statementEn,
      sourceId: m.sourceId,
    })),
    milestoneEvidenceBasis: envelope.reviewedMilestoneEvidenceBasis,
  };
}

/**
 * Sync workflow. Compares a stored record index with the current one and
 * lists the records to fetch again. Pass `previous = null` for a first sync.
 */
export function syncPlan(previous, current) {
  if (previous && previous.corpusDigest === current.corpusDigest) return { unchanged: true, collections: [] };
  const prevByKey = new Map((previous?.collections ?? []).map((c) => [c.key, c]));
  const collections = [];
  for (const c of current.collections) {
    const p = prevByKey.get(c.key);
    if (p && p.digest === c.digest) continue;
    const before = new Map((p?.records ?? []).map((r) => [r.id, r.sha256]));
    const now = new Map(c.records.map((r) => [r.id, r.sha256]));
    collections.push({
      key: c.key,
      url: c.url,
      added: [...now.keys()].filter((id) => !before.has(id)),
      changed: [...now.keys()].filter((id) => before.has(id) && before.get(id) !== now.get(id)),
      removed: [...before.keys()].filter((id) => !now.has(id)),
    });
  }
  return { unchanged: false, collections };
}

async function main() {
  const baseUrl = process.argv[2] ?? DEFAULT_BASE_URL;
  const get = client({ baseUrl });
  const out = (title, value) => console.log(`\n## ${title}\n${JSON.stringify(value, null, 2)}`);

  out("Regulatory: gallium clauses reaching the United States", await regulatoryClauses(get, { materialId: "gallium", jurisdiction: "US" }));
  out("Industrial: Alcoa–Sojitz gallium project at Wagerup", await projectEvidence(get, "prj-au-alcoa-sojitz-gallium"));

  const index = await get("/api/v1/record-index");
  // Simulate an older stored copy so the diff has something to show:
  // one record edited, one not yet seen.
  const stale = structuredClone(index);
  const events = stale.collections.find((c) => c.key === "events");
  events.records[0].sha256 = "0".repeat(64);
  events.records.pop();
  events.digest = "stale";
  stale.corpusDigest = "stale";
  out("Sync: plan against a simulated older index", syncPlan(stale, index));
  out("Sync: plan against the same index", syncPlan(index, index));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
