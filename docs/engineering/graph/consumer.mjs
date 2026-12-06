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
import { createHash } from "node:crypto";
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

/**
 * Canonical JSON: object keys sorted by UTF-16 code unit at every depth, array order kept, no
 * whitespace, scalars written by JSON.stringify. An undefined object value is dropped and an
 * undefined array element becomes null, as JSON.stringify does.
 */
export function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined ? "null" : canonicalJson(v))).join(",")}]`;
  const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}`;
}

const digest = (value) => createHash("sha256").update(canonicalJson(value), "utf8").digest("hex");
const without = (object, keys) => Object.fromEntries(Object.entries(object).filter(([k]) => !keys.includes(k)));

/** answersDigest: {clocks, parentContext, materialContext, gaps, answers} with answers.integration removed. */
export const recomputeAnswersDigest = (slice) =>
  digest({
    clocks: slice.clocks,
    parentContext: slice.parentContext,
    materialContext: slice.materialContext,
    gaps: slice.gaps,
    answers: without(slice.answers, ["integration"]),
  });

/** sliceDigest: the whole slice except sliceDigest and answers.integration. */
export const recomputeSliceDigest = (slice) => digest({ ...without(slice, ["sliceDigest"]), answers: without(slice.answers, ["integration"]) });

/** Recompute both digests from the slice's own content. An empty list means the stored digests hold. */
export function verifyIntegrity(slice) {
  const failures = [];
  if (recomputeAnswersDigest(slice) !== slice.answersDigest) failures.push("answersDigest does not match the slice content");
  if (recomputeSliceDigest(slice) !== slice.sliceDigest) failures.push("sliceDigest does not match the slice content");
  return failures;
}

/**
 * D. What changed between two slices, by stable key and content digest. Both slices are verified
 * first: a slice whose stored digests do not match its content is reported as an integrity
 * failure and no plan is made from it. answersChanged is true when answersDigest differs. With
 * unchanged nodes and edges it means a status or gap reading changed, or that parentContext or
 * materialContext changed: those list records outside the slice's nodes, so a change to one of them
 * moves answersDigest without moving any key below.
 */
export function syncPlan(previous, current) {
  const failures = [
    ...verifyIntegrity(previous).map((f) => `previous: ${f}`),
    ...verifyIntegrity(current).map((f) => `current: ${f}`),
  ];
  if (failures.length) return { integrityFailure: true, failures, unchanged: false, added: [], removed: [], changed: [], answersChanged: false };
  if (previous.sliceDigest === current.sliceDigest) return { unchanged: true, added: [], removed: [], changed: [], answersChanged: false };
  const index = (s) => new Map([...s.nodes.map((n) => [n.key, n.digest]), ...s.edges.map((e) => [e.id, e.fingerprint])]);
  const before = index(previous);
  const after = index(current);
  const answersChanged = previous.answersDigest !== current.answersDigest;
  return {
    unchanged: false,
    added: [...after.keys()].filter((k) => !before.has(k)).sort(),
    removed: [...before.keys()].filter((k) => !after.has(k)).sort(),
    changed: [...after.keys()].filter((k) => before.has(k) && before.get(k) !== after.get(k)).sort(),
    answersChanged,
    note: "A removed key is no longer served; the slice does not say why. A change may be a correction or a real-world development. answersChanged with no added, removed or changed key means a status or gap reading changed on its clock, or that a record listed in parentContext or materialContext, outside the slice's nodes, changed.",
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
