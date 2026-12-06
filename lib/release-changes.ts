/**
 * Release and change governance: compare two releases of the curated corpus and classify every
 * (collection, id) against the head lifecycle registry (lib/lifecycle.ts).
 *
 * A release is `{ collections: { [collectionKey]: record[] } }`: the ids and the full records.
 * Records are digested with `recordDigest` (lib/record-index.ts). The raw rows of data/seed/*.json
 * are what the public record index digests (lib/data.ts serves them unchanged; a test pins this),
 * so a release built from raw seed rows has the digests `/api/v1/record-index` publishes.
 *
 * Classes
 *   added                  the id is new in head
 *   added.successor        the id is new in head and is the target of a head merge or split entry
 *   modified.correction    the digest changed and a head `corrected` annotation is bound to the change
 *   modified.development   the digest changed and a head `development` annotation is bound to the change
 *   modified.mixed         bound to a chain of annotations of both kinds (multi-release comparison)
 *   modified.unclassified  the digest changed and no annotation is bound to the change
 *   withdrawn | merged | split   the id left the corpus and a head tombstone or redirect entry says why
 *   removed.undocumented   the id left the corpus with no entry (a failure)
 *   unchanged              counted only
 *
 * Binding rule for change annotations. A record changed from digest B (base) to digest H (head).
 * Its annotations are the head registry's `corrected` and `development` entries for that id.
 *   1. Chain: if annotations link B to H (an entry whose fromDigest is B, then entries whose fromDigest
 *      equals the previous toDigest, ending at toDigest H), the change is bound to that chain.
 *      A chain of one entry binds only when its `fields` equal the changed paths exactly. A longer chain
 *      binds when its `fields` together cover every changed path (an intermediate step can touch a path
 *      that a later step reverts).
 *   2. Otherwise, an annotation whose fromDigest is B or whose toDigest is H belongs to this transition
 *      and does not match it: `annotation_mismatch`, and the record is modified.unclassified.
 *   3. Otherwise the record's annotations (if any) describe earlier or later transitions: they are
 *      ignored and the record is modified.unclassified. The registry keeps the whole history of a
 *      record, so an annotation for an earlier release step must not fail a later comparison.
 * A record is never labelled correction or development without a bound annotation.
 *
 * Changed paths (`changedFieldPaths`): the normalized leaf paths (lib/field-paths.ts) whose multiset of
 * canonical-JSON values differs between base and head, including paths present on one side only, plus
 * the path of any array (`relationships[]`) whose elements were reordered or re-paired with no changed
 * leaf path under it. The result is sorted, and it is empty only when the records are identical, so an
 * annotation must name a reordering or a swap of values between elements. A chain never binds to an
 * empty set. Intermediate digests in a multi-entry chain are not checked against published releases.
 *
 * Failures: removed_undocumented, identifier_reused, tombstone_for_present_id, annotation_mismatch,
 * successor_missing, lifecycle_entry_removed, lifecycle_entry_rewritten (the registry is append-only
 * except for each entry's review block, and an approved review block is final), (option `requireApproved`)
 * unapproved_lifecycle_entry, and (option `strict`) unclassified_modification. `strict` is off by default
 * because history before the registry existed contains edits that have no annotation.
 * Warnings: lifecycle entries still `pending_maintainer` that the release touches.
 *
 * Deterministic: no clocks, no randomness; output ordered by collection order then id.
 */
import { leaves } from "./field-paths";
import {
  changeAnnotations,
  identityKey,
  identityRedirects,
  resolveId,
  retiredIds,
  presentIdsOf,
  type LifecycleEntry,
  type LifecycleRegistry,
} from "./lifecycle";
import { canonicalJson, recordDigest, sha256 } from "./record-index";

/** The corpus collections in the order the record index lists them (lib/record-index.ts INDEXED). */
export const RELEASE_COLLECTIONS = [
  { key: "events", url: "/api/v1/events", file: "events" },
  { key: "framing", url: "/api/v1/framing", file: "framing" },
  { key: "materials", url: "/api/v1/materials", file: "materials" },
  { key: "jurisdictions", url: "/api/v1/actors", file: "jurisdictions" },
  { key: "sources", url: "/api/v1/sources", file: "sources" },
  { key: "financialCommitments", url: "/api/v1/financial-commitments", file: "financial-commitments" },
  { key: "controlMeasures", url: "/api/v1/control-measures", file: "control-measures" },
  { key: "organizations", url: "/api/v1/organizations", file: "organizations" },
  { key: "projects", url: "/api/v1/projects", file: "projects" },
  { key: "programmes", url: "/api/v1/programmes", file: "programmes" },
  { key: "projectDesignations", url: "/api/v1/project-designations", file: "project-designations" },
  { key: "projectMilestones", url: "/api/v1/project-milestones", file: "project-milestones" },
] as const;

export const COLLECTION_KEYS: string[] = RELEASE_COLLECTIONS.map((c) => c.key);

export type ReleaseRecord = { id: string } & Record<string, unknown>;
export type Release = { collections: Record<string, ReleaseRecord[]> };

const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Digest over `id<TAB>sha256<LF>` lines sorted by id (the record index's collectionDigest). */
const collectionDigest = (records: { id: string; sha256: string }[]) =>
  sha256(records.map((r) => `${r.id}\t${r.sha256}\n`).join(""));

/** The record index of a release: same collections, order, digests and corpusDigest as `/api/v1/record-index`. */
export function buildReleaseIndex(release: Release, meta: { indexVersion: string; corpusVersion: string; releasedOn: string }) {
  const collections = RELEASE_COLLECTIONS.map(({ key, url }) => {
    const records = (release.collections[key] ?? []).map((r) => ({ id: r.id, sha256: recordDigest(r) })).sort(byId);
    return { key, url, count: records.length, digest: collectionDigest(records), records };
  });
  const corpusDigest = sha256(collections.map((c) => `${c.key}\t${c.digest}\n`).join(""));
  return { indexVersion: meta.indexVersion, corpusVersion: meta.corpusVersion, releasedOn: meta.releasedOn, collections, corpusDigest };
}

/** Normalized leaf paths whose multiset of values differs between two records (see the header). */
export function changedFieldPaths(base: unknown, head: unknown): string[] {
  const tally = (v: unknown) => {
    const m = new Map<string, Map<string, number>>();
    for (const l of leaves(v)) {
      const values = m.get(l.path) ?? new Map<string, number>();
      const c = canonicalJson(l.value);
      values.set(c, (values.get(c) ?? 0) + 1);
      m.set(l.path, values);
    }
    return m;
  };
  const a = tally(base);
  const b = tally(head);
  const same = (x?: Map<string, number>, y?: Map<string, number>) => {
    if (!x || !y) return false;
    if (x.size !== y.size) return false;
    for (const [k, n] of x) if (y.get(k) !== n) return false;
    return true;
  };
  const out: string[] = [];
  for (const p of new Set([...a.keys(), ...b.keys()])) if (!same(a.get(p), b.get(p))) out.push(p);
  // An array whose elements were reordered or re-paired changes no leaf multiset. Name the array itself
  // when its contents differ and no changed leaf path lies under it, so the change must be annotated.
  const arraysA = arrayNodes(base);
  const arraysB = arrayNodes(head);
  for (const p of new Set([...arraysA.keys(), ...arraysB.keys()])) {
    if (same(arraysA.get(p), arraysB.get(p))) continue;
    if (out.some((leaf) => leaf === p || leaf.startsWith(`${p}.`) || leaf.startsWith(`${p}[]`))) continue;
    out.push(p);
  }
  return out.sort();
}

/** Every array in a value, by normalized path (`relationships[]`), as a multiset of canonical JSON. */
function arrayNodes(value: unknown): Map<string, Map<string, number>> {
  const m = new Map<string, Map<string, number>>();
  const walk = (v: unknown, p: string) => {
    if (Array.isArray(v)) {
      const path = `${p}[]`;
      const values = m.get(path) ?? new Map<string, number>();
      const c = canonicalJson(v);
      values.set(c, (values.get(c) ?? 0) + 1);
      m.set(path, values);
      for (const x of v) walk(x, path);
    } else if (v !== null && typeof v === "object") for (const [k, x] of Object.entries(v as Record<string, unknown>)) walk(x, p ? `${p}.${k}` : k);
  };
  walk(value, "");
  return m;
}

export const RECORD_CLASSES = [
  "added",
  "added.successor",
  "modified.correction",
  "modified.development",
  "modified.mixed",
  "modified.unclassified",
  "withdrawn",
  "merged",
  "split",
  "removed.undocumented",
  "unchanged",
] as const;
export type RecordClass = (typeof RECORD_CLASSES)[number];

export const FAILURE_CODES = [
  "removed_undocumented",
  "identifier_reused",
  "tombstone_for_present_id",
  "annotation_mismatch",
  "successor_missing",
  "unclassified_modification",
  "lifecycle_entry_removed",
  "lifecycle_entry_rewritten",
  "unapproved_lifecycle_entry",
] as const;
export type FailureCode = (typeof FAILURE_CODES)[number];

export type ReleaseIssue = { code: FailureCode | "pending_review"; collection?: string; id?: string; detail: string };
export type ClassifiedRecord = { collection: string; id: string; class: Exclude<RecordClass, "unchanged">; changedPaths?: string[]; detail?: string };

export type ReleaseComparison = {
  counts: Record<RecordClass, number>;
  records: ClassifiedRecord[];
  failures: ReleaseIssue[];
  warnings: ReleaseIssue[];
  ok: boolean;
};

export type CompareOptions = {
  /** The registry that was current at the base release; ids it retired may never come back. */
  baseRegistry?: LifecycleRegistry;
  /** Treat modified.unclassified as a failure. */
  strict?: boolean;
  /**
   * Release mode: every head registry entry must be approved. A pending_maintainer entry fails
   * (unapproved_lifecycle_entry) instead of warning, so an unreviewed withdrawal, merge, split or
   * annotation cannot reach the published branch. CI runs the release check in this mode.
   */
  requireApproved?: boolean;
};

const EMPTY_REGISTRY: LifecycleRegistry = { schema: "stratellar-lifecycle-registry/1", entries: [] };

function indexRelease(release: Release) {
  const out = new Map<string, Map<string, ReleaseRecord>>();
  for (const key of COLLECTION_KEYS) out.set(key, new Map((release.collections[key] ?? []).map((r) => [r.id, r])));
  return out;
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join("\u0000") === [...b].sort().join("\u0000");

type Bound = { class: "modified.correction" | "modified.development" | "modified.mixed" } | { mismatch: string } | null;

function bindAnnotation(registry: LifecycleRegistry, collection: string, id: string, from: string, to: string, changed: string[]): Bound {
  const notes = changeAnnotations(registry, collection, id);
  if (notes.length === 0) return null;
  // Depth-first search for an annotation chain from `from` to `to`.
  const walk = (at: string, trail: typeof notes): typeof notes | null => {
    if (at === to) return trail;
    for (const n of notes) {
      if (n.fromDigest === at && !trail.includes(n)) {
        const found = walk(n.toDigest, [...trail, n]);
        if (found) return found;
      }
    }
    return null;
  };
  const chain = from === to ? null : walk(from, []);
  if (chain && chain.length > 0) {
    const fields = chain.flatMap((n) => n.fields);
    // A chain never binds to an empty change set, so it cannot cover a change it does not name.
    const ok = changed.length === 0 ? false : chain.length === 1 ? sameSet(fields, changed) : changed.every((p) => fields.includes(p));
    if (ok) {
      const kinds = new Set(chain.map((n) => n.kind));
      return { class: kinds.size > 1 ? "modified.mixed" : chain[0].kind === "corrected" ? "modified.correction" : "modified.development" };
    }
    return { mismatch: `annotation fields [${fields.join(", ")}] do not match the changed paths [${changed.join(", ")}]` };
  }
  const belongs = notes.filter((n) => n.fromDigest === from || n.toDigest === to);
  if (belongs.length > 0) return { mismatch: "an annotation names this transition's base or head digest but does not bind to both" };
  return null;
}

/** Entries whose identity effect or content annotation names (collection, id) or its successors. */
/**
 * The identity of a registry entry across releases: what it retires, annotates or distinguishes.
 * A retired id keeps its entry, so the registry is append-only except for the review block.
 */
function entryKey(e: LifecycleEntry): string {
  if (e.kind === "withdrawn") return canonicalJson([e.kind, e.collection, e.id]);
  if (e.kind === "merged") return canonicalJson([e.kind, e.collection, [...e.fromIds].sort()]);
  if (e.kind === "split") return canonicalJson([e.kind, e.collection, e.fromId]);
  if (e.kind === "name_disambiguation") return canonicalJson([e.kind, e.collection, [...e.ids].sort()]);
  return canonicalJson([e.kind, e.collection, e.id, e.fromDigest, e.toDigest]);
}

/** An entry without its review block: the part a later release may not change. */
function entryBody(e: LifecycleEntry): string {
  const rest: Record<string, unknown> = { ...e };
  delete rest.review;
  return canonicalJson(rest);
}

function entryTargets(e: LifecycleEntry): string[] {
  if (e.kind === "withdrawn") return [e.id];
  if (e.kind === "merged") return [...e.fromIds, e.toId];
  if (e.kind === "split") return [e.fromId, ...e.toIds];
  if (e.kind === "name_disambiguation") return e.ids;
  return [e.id];
}

export function compareReleases(base: Release, head: Release, registry: LifecycleRegistry, opts: CompareOptions = {}): ReleaseComparison {
  const baseRegistry = opts.baseRegistry ?? EMPTY_REGISTRY;
  const baseIdx = indexRelease(base);
  const headIdx = indexRelease(head);
  const redirects = new Map(identityRedirects(registry).map((r) => [identityKey(r.collection, r.fromId), r]));
  const successors = new Set<string>();
  for (const e of registry.entries) {
    if (e.kind === "merged") successors.add(identityKey(e.collection, e.toId));
    if (e.kind === "split") for (const t of e.toIds) successors.add(identityKey(e.collection, t));
  }

  const counts = Object.fromEntries(RECORD_CLASSES.map((c) => [c, 0])) as Record<RecordClass, number>;
  const records: ClassifiedRecord[] = [];
  const failures: ReleaseIssue[] = [];
  const warnings: ReleaseIssue[] = [];
  const classOf = new Map<string, RecordClass>();
  const put = (collection: string, id: string, c: RecordClass, extra: Partial<ClassifiedRecord> = {}) => {
    counts[c] += 1;
    classOf.set(identityKey(collection, id), c);
    if (c !== "unchanged") records.push({ collection, id, class: c, ...extra } as ClassifiedRecord);
  };
  const fail = (code: FailureCode, collection: string, id: string | undefined, detail: string) => failures.push({ code, collection, id, detail });

  for (const collection of COLLECTION_KEYS) {
    const b = baseIdx.get(collection)!;
    const h = headIdx.get(collection)!;
    for (const id of [...new Set([...b.keys(), ...h.keys()])].sort()) {
      const before = b.get(id);
      const after = h.get(id);
      if (!before && after) {
        put(collection, id, successors.has(identityKey(collection, id)) ? "added.successor" : "added");
      } else if (before && after) {
        const from = recordDigest(before);
        const to = recordDigest(after);
        if (from === to) {
          put(collection, id, "unchanged");
          continue;
        }
        const changed = changedFieldPaths(before, after);
        const bound = bindAnnotation(registry, collection, id, from, to, changed);
        if (bound && "class" in bound) put(collection, id, bound.class, { changedPaths: changed });
        else {
          if (bound && "mismatch" in bound) fail("annotation_mismatch", collection, id, bound.mismatch);
          else if (opts.strict) fail("unclassified_modification", collection, id, "changed with no bound annotation");
          put(collection, id, "modified.unclassified", { changedPaths: changed });
        }
      } else if (before && !after) {
        const r = redirects.get(identityKey(collection, id));
        if (r) put(collection, id, r.kind);
        else {
          fail("removed_undocumented", collection, id, "the id left the corpus and the registry has no withdrawn, merged or split entry for it");
          put(collection, id, "removed.undocumented");
        }
      }
    }
  }

  // Identity rules over the head and base registries.
  // Ids are unique across collections, so retired ids are looked up by bare id in every collection.
  const retiredById = (reg: LifecycleRegistry) => {
    const m = new Map<string, LifecycleEntry>();
    for (const e of reg.entries) for (const id of retiredIds(e)) m.set(id, e);
    return m;
  };
  const baseRetired = retiredById(baseRegistry);
  const headRetired = retiredById(registry);
  for (const collection of COLLECTION_KEYS) {
    for (const id of [...headIdx.get(collection)!.keys()].sort()) {
      const e = headRetired.get(id);
      const elsewhere = (r: LifecycleEntry) => (r.collection === collection ? "" : ` (retired from ${r.collection})`);
      if (e?.kind === "withdrawn" && e.collection === collection) fail("tombstone_for_present_id", collection, id, "a withdrawn entry exists for an id that is present");
      else if (e) fail("identifier_reused", collection, id, `the id is retired by a ${e.kind} entry${elsewhere(e)} and is present again`);
      else if (baseRetired.has(id)) fail("identifier_reused", collection, id, `the id was retired in the base registry${elsewhere(baseRetired.get(id)!)} and is present again`);
    }
  }
  const present = presentIdsOf(Object.fromEntries(COLLECTION_KEYS.map((c) => [c, [...headIdx.get(c)!.values()]])));
  registry.entries.forEach((e) => {
    const targets = e.kind === "merged" ? [e.toId] : e.kind === "split" ? e.toIds : [];
    for (const t of targets) {
      const res = resolveId(registry, present, e.collection, t);
      // Each leaf is a present record, or a tombstone written after this entry (a survivor withdrawn later).
      const leaves = res.status === "merged" || res.status === "split" ? res.current : [res];
      const ok =
        leaves.length > 0 &&
        leaves.every((c) => c.status === "current" || (c.status === "withdrawn" && c.publicationActionOn > (e.publicationActionOn ?? "")));
      if (!ok) fail("successor_missing", e.collection, t, `${e.kind} target ${e.collection}/${t} is not a present record (resolves to ${res.status})`);
    }
  });

  // The registry is append-only: every base entry survives into head, changed at most in its review block.
  const headByKey = new Map<string, LifecycleEntry[]>();
  for (const e of registry.entries) headByKey.set(entryKey(e), [...(headByKey.get(entryKey(e)) ?? []), e]);
  for (const e of baseRegistry.entries) {
    const same = headByKey.get(entryKey(e)) ?? [];
    const label = `${e.kind} ${entryTargets(e).join(", ")}`;
    if (same.length === 0) fail("lifecycle_entry_removed", e.collection, entryTargets(e)[0], `the base registry's ${label} entry is missing from head`);
    else if (!same.some((h) => entryBody(h) === entryBody(e))) fail("lifecycle_entry_rewritten", e.collection, entryTargets(e)[0], `the base registry's ${label} entry changed beyond its review block`);
    // An approval is final: an approved base entry keeps its review block exactly. Only a pending
    // review may change, and only by being approved.
    else if (e.review?.status === "approved" && !same.some((h) => canonicalJson(h) === canonicalJson(e)))
      fail("lifecycle_entry_rewritten", e.collection, entryTargets(e)[0], `the base registry's ${label} entry was approved, and its review block changed`);
  }

  // Pending reviews the release touches: new to the registry, or naming a record that changed.
  const baseEntries = new Set(baseRegistry.entries.map((e) => canonicalJson(e)));
  registry.entries.forEach((e, i) => {
    if (e.review?.status !== "pending_maintainer") return;
    const isNew = !baseEntries.has(canonicalJson(e));
    const touched = entryTargets(e).some((id) => {
      const c = classOf.get(identityKey(e.collection, id));
      return c !== undefined && c !== "unchanged";
    });
    if (opts.requireApproved)
      fail("unapproved_lifecycle_entry", e.collection, entryTargets(e)[0], `entry ${i} (${e.kind} ${entryTargets(e).join(", ")}) is pending_maintainer; a release needs it approved`);
    else if (isNew || touched)
      warnings.push({ code: "pending_review", collection: e.collection, detail: `entry ${i} (${e.kind} ${entryTargets(e).join(", ")}) is pending_maintainer${isNew ? " and new in this release" : ""}${touched ? " and names a record this release changes" : ""}` });
  });

  return { counts, records, failures, warnings, ok: failures.length === 0 };
}
