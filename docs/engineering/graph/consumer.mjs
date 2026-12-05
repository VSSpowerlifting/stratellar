#!/usr/bin/env node
/**
 * Dependency-free example of a downstream consumer of an intelligence-graph
 * organization slice (internal, Phase I). It reads the slice JSON written by
 *
 *   npm run graph:intel -- --slice org-mp-materials --out slice.json
 *
 * and answers the four workflows from the slice's nodes, edges and records:
 *
 *   node docs/engineering/graph/consumer.mjs slice.json [previous-slice.json]
 *
 * tests/intelligence-graph.test.ts runs these functions against a freshly built
 * slice, so the example breaks the suite if the slice contract changes under it.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const REFERENCE = /^(material|jurisdiction|source):/;

/** A. Which control clauses reach the organization through recorded links, and which only share a material. */
export function exposure(slice) {
  const adj = new Map();
  for (const e of slice.edges) {
    if (REFERENCE.test(e.from) || REFERENCE.test(e.to)) continue;
    for (const [a, b] of [[e.from, e.to], [e.to, e.from]]) adj.set(a, [...(adj.get(a) ?? []), b]);
  }
  const seen = new Set([slice.root]);
  for (const queue = [slice.root]; queue.length; )
    for (const next of adj.get(queue.shift()) ?? [])
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
  const linked = [...seen].filter((k) => k.startsWith("control_measure:")).sort();
  return {
    linkedClauses: linked.map((key) => {
      const record = slice.records[key];
      return { key, measureType: record.measureType, targetEntitiesAsStated: record.targetEntities, targetEndUsersAsStated: record.targetEndUsersAsStated };
    }),
    materialLevelOnly: slice.materialContext.materials.map((m) => ({ material: m.material, clauses: m.controls.length })),
    caution: "Material-level clauses are not company or transaction exposure.",
  };
}

/** B. Each financing row's stage on the capital clock. Never adds amounts. */
export function investmentStage(slice) {
  return slice.answers.investmentStage.rows
    .filter((r) => r.role === "row")
    .map((r) => ({
      key: r.commitment,
      instrument: r.instrument,
      valueRole: r.valueRole,
      amount: r.amount ? `${r.amount.qualifier} ${r.amount.value} ${r.amount.currency}` : "no stated amount",
      stage: r.statusOn,
      paymentRecorded: r.paymentRecorded,
      fullDisbursementRecorded: r.fullDisbursementRecorded,
      basis: r.statusBasis?.basis ?? null,
      caveats: [
        r.listedNotSummed && "listed, never summed",
        r.unsplitAcrossProjects > 0 && `one unsplit amount across ${r.unsplitAcrossProjects} projects; no project's share is stated`,
        r.paymentRecorded && !r.fullDisbursementRecorded && "some payment recorded, not full payment",
        r.valueRole === "funding_option" && "option, not backing",
        r.optionEndNotRecorded && "no exercise or lapse recorded",
        r.statusBasis && r.statusBasis.basis !== "stated" && `undated entry; counted from its ${r.statusBasis.basis.replace("_", " ")} date, not a stated effective date`,
        r.legalStandingOn === "ended" && "ended: backs nothing",
      ].filter(Boolean),
    }));
}

/** C. Per project: recorded terms, recognition and reviewed execution evidence. */
export function opportunities(slice) {
  return slice.answers.opportunity.projects.map((p) => ({
    key: p.project,
    name: slice.records[p.project].name,
    offtake: p.offtakeRows,
    allocated: p.allocatedRows.length,
    sharedUnsplit: p.associatedUnsplitRows.length,
    reviewedMilestones: p.reviewedMilestones,
    executionEvidence: p.reviewedMilestones > 0 ? "reviewed publisher statements" : "none recorded",
  }));
}

/** D. What changed between two slices, by stable key and content digest. */
export function syncPlan(previous, current) {
  if (previous.sliceDigest === current.sliceDigest) return { unchanged: true, added: [], removed: [], changed: [] };
  const index = (s) => new Map([...s.nodes.map((n) => [n.key, n.digest]), ...s.edges.map((e) => [e.id, e.fingerprint])]);
  const before = index(previous);
  const after = index(current);
  return {
    unchanged: false,
    added: [...after.keys()].filter((k) => !before.has(k)).sort(),
    removed: [...before.keys()].filter((k) => !after.has(k)).sort(),
    changed: [...after.keys()].filter((k) => before.has(k) && before.get(k) !== after.get(k)).sort(),
    note: "A removed key is no longer served; the slice does not say why. A change may be a correction or a real-world development.",
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, previousFile] = process.argv.slice(2);
  if (!file) {
    console.error("Usage: node docs/engineering/graph/consumer.mjs slice.json [previous-slice.json]");
    process.exit(2);
  }
  const slice = JSON.parse(readFileSync(file, "utf8"));
  const out = { root: slice.root, corpus: slice.answers.integration.corpus, exposure: exposure(slice), investmentStage: investmentStage(slice), opportunities: opportunities(slice) };
  if (previousFile) out.sync = syncPlan(JSON.parse(readFileSync(previousFile, "utf8")), slice);
  process.stdout.write(JSON.stringify(out, null, 2) + "\n");
}
