#!/usr/bin/env node
/**
 * Independent downstream consumer of two successive Stratellar releases. Plain Node ESM with only
 * `node:` built-ins and no import from lib/: it recomputes canonical JSON and SHA-256 itself, so a
 * mismatch with the publisher shows up as an integrity failure.
 *
 *   node docs/engineering/graph/release-consumer.mjs <prevReleaseDir> <nextReleaseDir>
 *
 * A release directory holds record-index.json (the shape of /api/v1/record-index), lifecycle.json
 * (the lifecycle registry as of that release) and records/<collection>.json. The synthetic fixtures
 * in tests/fixtures/lifecycle/ are releases of that shape. The output is one JSON report with seven
 * sections, one per capability:
 *
 *   1 identities     resolve stable ids: current, merged, split, withdrawn or unknown
 *   2 changes        compare releases through record-index digests
 *   3 classification correction, development or unclassified, from annotations bound to digests
 *   4 withdrawals    drop the record from the local store, keep the tombstone, repoint nothing
 *   5 references     keep the consumer's stored references valid through merges and splits
 *   6 controlStatus  the status in force on a date, from a control measure's statusHistory
 *   7 integrity      recompute every digest; check that each source reference resolves
 *
 * tests/release-consumer.test.ts runs these functions on the fixtures.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ---- canonical JSON and digests -------------------------------------------------------------

/** JSON with object keys sorted by UTF-16 code unit at every depth; array order kept; no whitespace. */
export function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined ? "null" : canonicalJson(v))).join(",")}]`;
  const keys = Object.keys(value)
    .filter((k) => value[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}`;
}
export const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
export const recordDigest = (record) => sha256(canonicalJson(record));

// ---- loading --------------------------------------------------------------------------------

export function loadRelease(dir) {
  const read = (...p) => JSON.parse(readFileSync(path.join(dir, ...p), "utf8"));
  const index = read("record-index.json");
  const registry = read("lifecycle.json");
  const records = {};
  for (const c of index.collections) records[c.key] = read("records", `${c.key}.json`);
  const byId = Object.fromEntries(Object.entries(records).map(([k, rs]) => [k, new Map(rs.map((r) => [r.id, r]))]));
  return { dir, index, registry, records, byId };
}

const has = (release, collection, id) => release.byId[collection]?.has(id) ?? false;

// ---- 1. resolve stable ids ------------------------------------------------------------------

/**
 * Resolve an id within one collection against a release. Identity never crosses collections.
 * Returns {status: "current" | "merged" | "split" | "withdrawn" | "unknown" | "cycle", ...}.
 * A merged or split id lists the ids that are current now in `current`.
 */
export function resolveId(release, collection, id, seen = []) {
  if (seen.includes(id)) return { status: "cycle", collection, id };
  if (has(release, collection, id)) return { status: "current", collection, id, current: [id] };
  const entry = release.registry.entries.find(
    (e) =>
      e.collection === collection &&
      ((e.kind === "withdrawn" && e.id === id) || (e.kind === "merged" && e.fromIds.includes(id)) || (e.kind === "split" && e.fromId === id)),
  );
  if (!entry) return { status: "unknown", collection, id, current: [] };
  if (entry.kind === "withdrawn")
    return { status: "withdrawn", collection, id, reasonCode: entry.reasonCode, publicationActionOn: entry.publicationActionOn, current: [] };
  const targets = entry.kind === "merged" ? [entry.toId] : entry.toIds;
  const next = targets.map((t) => resolveId(release, collection, t, [...seen, id]));
  const current = [...new Set(next.flatMap((n) => n.current))].sort();
  return entry.kind === "merged"
    ? { status: "merged", collection, id, publicationActionOn: entry.publicationActionOn, current }
    : { status: "split", collection, id, publicationActionOn: entry.publicationActionOn, successors: [...entry.toIds], current };
}

// ---- 2. compare releases through record-index digests ---------------------------------------

/** Added, removed and changed ids per collection, from two record indexes. Unchanged collection digests are skipped. */
export function compareIndexes(prevIndex, nextIndex) {
  const out = { corpusChanged: prevIndex.corpusDigest !== nextIndex.corpusDigest, collections: {} };
  for (const next of nextIndex.collections) {
    const prev = prevIndex.collections.find((c) => c.key === next.key);
    if (prev && prev.digest === next.digest) continue;
    const before = new Map((prev?.records ?? []).map((r) => [r.id, r.sha256]));
    const after = new Map(next.records.map((r) => [r.id, r.sha256]));
    out.collections[next.key] = {
      added: [...after.keys()].filter((id) => !before.has(id)).sort(),
      removed: [...before.keys()].filter((id) => !after.has(id)).sort(),
      changed: [...after.keys()].filter((id) => before.has(id) && before.get(id) !== after.get(id)).sort(),
    };
  }
  // A collection the next index no longer lists: every one of its records is removed.
  for (const prev of prevIndex.collections)
    if (!nextIndex.collections.some((c) => c.key === prev.key))
      out.collections[prev.key] = { added: [], removed: prev.records.map((r) => r.id).sort(), changed: [], collectionRemoved: true };
  return out;
}

// ---- 3. correction, development or unclassified ---------------------------------------------

/**
 * The paths that changed between two versions of a record. Every array index is written "[]"
 * (`statusHistory[].sourceId`). A leaf path counts when its multiset of values differs, including a
 * path present on one side only. An array whose elements were reordered or re-paired, with no changed
 * leaf under it, counts by its own path (`relationships[]`). Only identical records give no path.
 */
export function changedPaths(before, after) {
  const tally = (value) => {
    const leaves = new Map();
    const arrays = new Map();
    const add = (m, p, v) => {
      const values = m.get(p) ?? new Map();
      const c = canonicalJson(v);
      values.set(c, (values.get(c) ?? 0) + 1);
      m.set(p, values);
    };
    const walk = (v, p) => {
      if (Array.isArray(v)) {
        add(arrays, `${p}[]`, v);
        if (v.length === 0) add(leaves, `${p}[]`, v);
        for (const x of v) walk(x, `${p}[]`);
      } else if (v !== null && typeof v === "object") {
        const entries = Object.entries(v);
        if (entries.length === 0) add(leaves, p, v);
        for (const [k, x] of entries) walk(x, p ? `${p}.${k}` : k);
      } else add(leaves, p, v);
    };
    walk(value, "");
    return { leaves, arrays };
  };
  const same = (x, y) => Boolean(x && y) && x.size === y.size && [...x].every(([k, n]) => y.get(k) === n);
  const a = tally(before);
  const b = tally(after);
  const out = [...new Set([...a.leaves.keys(), ...b.leaves.keys()])].filter((p) => !same(a.leaves.get(p), b.leaves.get(p)));
  for (const p of new Set([...a.arrays.keys(), ...b.arrays.keys()])) {
    if (same(a.arrays.get(p), b.arrays.get(p))) continue;
    if (out.some((leaf) => leaf === p || leaf.startsWith(`${p}.`) || leaf.startsWith(`${p}[]`))) continue;
    out.push(p);
  }
  return out.sort();
}

/**
 * A changed record is a correction or a development only when lifecycle annotations of the next release
 * are bound to the change. They must link the digest this consumer stored to the digest now published:
 * one entry, or a chain in which each fromDigest is the previous toDigest. A single entry binds only when
 * its `fields` equal the changed paths. A chain binds when its fields together cover them. Both kinds
 * in one chain make the change "mixed". An annotation that names either digest without binding is
 * flagged `annotation_mismatch`. Every other change is unclassified: the consumer does not guess.
 */
export function classifyChanges(prev, next) {
  const diff = compareIndexes(prev.index, next.index);
  const out = [];
  for (const [collection, d] of Object.entries(diff.collections)) {
    const digest = (release, id) => release.index.collections.find((c) => c.key === collection)?.records.find((r) => r.id === id)?.sha256;
    for (const id of d.changed) {
      const from = digest(prev, id);
      const to = digest(next, id);
      const changed = changedPaths(prev.byId[collection]?.get(id), next.byId[collection]?.get(id));
      const notes = next.registry.entries.filter((e) => (e.kind === "corrected" || e.kind === "development") && e.collection === collection && e.id === id);
      const walk = (at, trail) => {
        if (at === to) return trail;
        for (const n of notes)
          if (n.fromDigest === at && !trail.includes(n)) {
            const found = walk(n.toDigest, [...trail, n]);
            if (found) return found;
          }
        return null;
      };
      const chain = walk(from, []);
      const fields = chain ? chain.flatMap((n) => n.fields) : [];
      const sameSet = (x, y) => x.length === y.length && [...x].sort().join("\u0000") === [...y].sort().join("\u0000");
      const bound =
        chain && chain.length > 0 && changed.length > 0 && (chain.length === 1 ? sameSet(fields, changed) : changed.every((p) => fields.includes(p)));
      if (bound) {
        const kinds = new Set(chain.map((n) => n.kind));
        const cls = kinds.size > 1 ? "mixed" : chain[0].kind === "corrected" ? "correction" : "development";
        out.push({ collection, id, class: cls, fields: [...new Set(fields)].sort(), changedPaths: changed });
      } else {
        const mismatch = notes.some((n) => n.fromDigest === from || n.toDigest === to);
        out.push({ collection, id, class: "unclassified", fields: null, changedPaths: changed, ...(mismatch ? { flag: "annotation_mismatch" } : {}) });
      }
    }
  }
  return out;
}

// ---- 4. withdrawals -------------------------------------------------------------------------

/**
 * Apply the next release to the consumer's local store ({ records: {collection: {id: record}}, tombstones: [] }).
 * A withdrawn id is dropped from the store and a tombstone is kept; nothing that referenced it is repointed.
 */
export function processWithdrawals(store, next) {
  const records = structuredClone(store.records);
  const tombstones = [...store.tombstones];
  for (const e of next.registry.entries) {
    // A withdrawal never removes a record the next release still contains.
    if (e.kind !== "withdrawn" || !records[e.collection]?.[e.id] || has(next, e.collection, e.id)) continue;
    delete records[e.collection][e.id];
    tombstones.push({ collection: e.collection, id: e.id, reasonCode: e.reasonCode, publicationActionOn: e.publicationActionOn });
  }
  return { records, tombstones };
}

export const storeOf = (release) => ({
  records: Object.fromEntries(Object.entries(release.records).map(([k, rs]) => [k, Object.fromEntries(rs.map((r) => [r.id, r]))])),
  tombstones: [],
});

// ---- 5. stored references through merges and splits -----------------------------------------

/** Field name -> the collection the field's values point into. */
export const REFERENCE_FIELDS = {
  providerOrgIds: "organizations",
  recipientOrgIds: "organizations",
  sponsorOrgIds: "organizations",
  holderOrgIds: "organizations",
  administeringOrgIds: "organizations",
  organizationId: "organizations",
  projectId: "projects",
  associatedProjectIds: "projects",
  programmeId: "programmes",
  parentProgrammeId: "programmes",
  commitmentId: "financialCommitments",
  eventId: "events",
  eventIds: "events",
  legalBasisEventIds: "events",
  supersededByEventId: "events",
  modifiesMeasureIds: "controlMeasures",
  materialIds: "materials",
  sourceId: "sources",
  sourceIds: "sources",
};

/** Every reference a record holds: {at, field, collection, id}. */
export function referencesOf(collection, record) {
  const out = [];
  const visit = (value, at) => {
    if (value === null || typeof value !== "object") return;
    if (Array.isArray(value)) return value.forEach((v, i) => visit(v, `${at}[${i}]`));
    for (const [k, v] of Object.entries(value)) {
      const p = at ? `${at}.${k}` : k;
      const target = REFERENCE_FIELDS[k];
      if (target && typeof v === "string") out.push({ at: p, field: k, collection: target, id: v });
      else if (target && Array.isArray(v)) v.forEach((x, i) => typeof x === "string" && out.push({ at: `${p}[${i}]`, field: k, collection: target, id: x }));
      else visit(v, p);
    }
  };
  visit(record, "");
  return out.map((r) => ({ ...r, holder: { collection, id: record.id } }));
}

/**
 * Review the references the consumer stored from the previous release against the next release.
 *   current    keep
 *   merged     rewrite to the survivor
 *   split      flag with the successor list; the consumer never picks one
 *   withdrawn  keep the reference, flag it, point to the tombstone
 *   unknown    flag
 */
export function preserveReferences(prev, next) {
  const out = [];
  for (const [collection, records] of Object.entries(prev.records))
    for (const record of records)
      for (const ref of referencesOf(collection, record)) {
        const res = resolveId(next, ref.collection, ref.id);
        if (res.status === "current") continue;
        const base = { holder: ref.holder, at: ref.at, was: ref.id, collection: ref.collection, status: res.status };
        if (res.status === "merged" && res.current.length === 1) out.push({ ...base, action: "rewrite", now: res.current[0] });
        else if (res.status === "split") out.push({ ...base, action: "flag", successors: res.successors, current: res.current });
        else if (res.status === "withdrawn") out.push({ ...base, action: "flag", tombstone: { reasonCode: res.reasonCode, publicationActionOn: res.publicationActionOn } });
        else out.push({ ...base, action: "flag" });
      }
  return out;
}

// ---- 6. status in force on a date -----------------------------------------------------------

/**
 * The status entry in force on `date` (YYYY-MM-DD) for a control measure's statusHistory: the last
 * dated entry on or before the date; an undated entry counts only after an earlier eligible entry
 * (so an undated first entry is skipped); entries dated after `date` are never returned. `until` is
 * inclusive: the entry has ended only when until < date. A passed end with no later entry records
 * no operative status; it does not mean renewal or expiry.
 */
export function statusOn(statusHistory, date) {
  let entry = null;
  for (const e of statusHistory) {
    if (e.date === null || e.date === undefined) {
      if (entry !== null) entry = e;
      continue;
    }
    if (e.date <= date) entry = e;
    else break;
  }
  const scheduled = statusHistory.find((e) => e.date && e.date > date) ?? null;
  const ended = Boolean(entry?.until) && entry.until < date && scheduled === null;
  return { status: entry?.status ?? null, entry, ended, scheduled };
}

// ---- 7. integrity and provenance ------------------------------------------------------------

/** Every `sourceId` and `sourceIds` value a record holds. */
export function sourceRefsOf(record) {
  const out = [];
  const visit = (v) => {
    if (v === null || typeof v !== "object") return;
    if (Array.isArray(v)) return v.forEach(visit);
    for (const [k, x] of Object.entries(v)) {
      if (k === "sourceId" && typeof x === "string") out.push(x);
      else if (k === "sourceIds" && Array.isArray(x)) out.push(...x.filter((s) => typeof s === "string"));
      else visit(x);
    }
  };
  visit(record);
  return out;
}

/**
 * Recompute record, collection and corpus digests against record-index.json, check that the lifecycle
 * registry agrees with the records, and resolve source references. `expectedCollections` (for example
 * the previous release's collection keys) reports a collection the index drops or adds.
 */
export function verifyRelease(release, expectedCollections) {
  const problems = [];
  if (expectedCollections) {
    const keys = release.index.collections.map((c) => c.key);
    for (const k of expectedCollections) if (!keys.includes(k)) problems.push({ kind: "collection_missing", collection: k });
    for (const k of keys) if (!expectedCollections.includes(k)) problems.push({ kind: "collection_unexpected", collection: k });
  }
  // The registry is not digested, so check that it agrees with the records it acts on.
  for (const e of release.registry.entries) {
    const retired = e.kind === "withdrawn" ? [e.id] : e.kind === "merged" ? e.fromIds : e.kind === "split" ? [e.fromId] : [];
    for (const id of retired)
      if (Object.keys(release.byId).some((c) => has(release, c, id))) problems.push({ kind: "tombstone_for_present_id", collection: e.collection, id });
    const targets = e.kind === "merged" ? [e.toId] : e.kind === "split" ? e.toIds : [];
    for (const t of targets) {
      const res = resolveId(release, e.collection, t);
      const laterWithdrawal = res.status === "withdrawn" && res.publicationActionOn > (e.publicationActionOn ?? "");
      const ok = res.status === "current" || ((res.status === "merged" || res.status === "split") && res.current.length > 0) || laterWithdrawal;
      if (!ok) problems.push({ kind: "successor_unresolved", collection: e.collection, id: t, status: res.status });
    }
  }
  const collectionLines = [];
  for (const c of release.index.collections) {
    const records = release.records[c.key] ?? [];
    const recomputed = records.map((r) => ({ id: r.id, sha256: recordDigest(r) })).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const published = new Map(c.records.map((r) => [r.id, r.sha256]));
    for (const r of recomputed) {
      if (!published.has(r.id)) problems.push({ kind: "record_not_in_index", collection: c.key, id: r.id });
      else if (published.get(r.id) !== r.sha256) problems.push({ kind: "record_digest_mismatch", collection: c.key, id: r.id });
    }
    for (const id of published.keys()) if (!recomputed.some((r) => r.id === id)) problems.push({ kind: "index_record_missing", collection: c.key, id });
    const digest = sha256(recomputed.map((r) => `${r.id}\t${r.sha256}\n`).join(""));
    if (digest !== c.digest) problems.push({ kind: "collection_digest_mismatch", collection: c.key });
    if (c.count !== records.length) problems.push({ kind: "count_mismatch", collection: c.key });
    collectionLines.push(`${c.key}\t${digest}\n`);
  }
  if (sha256(collectionLines.join("")) !== release.index.corpusDigest) problems.push({ kind: "corpus_digest_mismatch" });

  const viaTombstone = [];
  const unresolved = [];
  for (const [collection, records] of Object.entries(release.records))
    for (const record of records)
      for (const sourceId of new Set(sourceRefsOf(record))) {
        if (has(release, "sources", sourceId)) continue;
        const res = resolveId(release, "sources", sourceId);
        (res.status === "withdrawn" ? viaTombstone : unresolved).push({ holder: { collection, id: record.id }, sourceId, status: res.status });
      }
  for (const u of unresolved) problems.push({ kind: "source_unresolved", ...u });
  return { ok: problems.length === 0, problems, provenance: { citingWithdrawnSource: viaTombstone, unresolved } };
}

// ---- report ---------------------------------------------------------------------------------

/** All seven capabilities for one release step. `asOf` dates feed capability 6. */
export function report(prev, next, asOf = [next.index.releasedOn]) {
  const ids = [];
  for (const e of next.registry.entries)
    if (e.kind === "withdrawn") ids.push([e.collection, e.id]);
    else if (e.kind === "merged") e.fromIds.forEach((id) => ids.push([e.collection, id]));
    else if (e.kind === "split") ids.push([e.collection, e.fromId]);
  ids.push(["organizations", "org-syn-does-not-exist"]);
  const store = processWithdrawals(storeOf(prev), next);
  return {
    from: prev.index.corpusVersion,
    to: next.index.corpusVersion,
    identities: ids.map(([c, id]) => resolveId(next, c, id)),
    changes: compareIndexes(prev.index, next.index),
    classification: classifyChanges(prev, next),
    withdrawals: { dropped: prev.index.collections.flatMap((c) => c.records.filter((r) => !has(next, c.key, r.id) && resolveId(next, c.key, r.id).status === "withdrawn").map((r) => `${c.key}/${r.id}`)), tombstones: store.tombstones },
    references: preserveReferences(prev, next),
    controlStatus: asOf.flatMap((date) =>
      (next.records.controlMeasures ?? []).map((m) => ({ asOf: date, id: m.id, ...(({ status, ended }) => ({ status, ended }))(statusOn(m.statusHistory, date)) })),
    ),
    integrity: { previous: verifyRelease(prev), next: verifyRelease(next, prev.index.collections.map((c) => c.key)) },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [prevDir, nextDir] = process.argv.slice(2);
  if (!prevDir || !nextDir) {
    console.error("usage: node docs/engineering/graph/release-consumer.mjs <prevReleaseDir> <nextReleaseDir>");
    process.exit(2);
  }
  const result = report(loadRelease(prevDir), loadRelease(nextDir));
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.integrity.previous.ok && result.integrity.next.ok ? 0 : 1);
}
