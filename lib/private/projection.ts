/**
 * Projection of the merged corpus (public seed + private corpus) for one package scope
 * (contract section 4).
 *
 * Two reasons keep a record out of a package:
 *
 *   withheld      not eligible for the audience: its category does not qualify, its review does not
 *                 permit packaging, or it depends on a withheld record. References to withheld
 *                 records are removed.
 *   out of scope  eligible, but the scope's collection, material or jurisdiction filter does not
 *                 select it. References to it stay unchanged and are reported as externalReferences.
 *
 * Rules, applied in order and repeated to a fixed point: record eligibility; field eligibility
 * (leaves whose effective category does not qualify are dropped); reference closure over withheld
 * records; scope selection; lifecycle selection; leak sweep. Public records are never narrowed:
 * a public record that any rule would change is an internal error.
 *
 * Materials and jurisdictions are public lookup tables: the private corpus cannot add to them, the
 * material and jurisdiction filters do not apply to them, and they are selected whenever their
 * collection is in scope.
 *
 * The result separates what may be written (`collections`, `rights`, `lifecycle`,
 * `externalReferences`, `digests`) from the operator report (`operator`), which names withheld
 * material and must never be written to a package.
 */
import {
  CATEGORY_ORDER,
  categoryQualifies,
  effectiveFieldCategory,
  isCategory,
  mayReach,
  PACKAGE_AUDIENCES,
  PUBLIC_LOOKUP_COLLECTIONS,
  SYNTHETIC_CANARY,
  type DistributionCategory,
  type PackageScope,
  type RightsAssignment,
} from "../distribution-contract";
import { leaves } from "../field-paths";
import { LIFECYCLE_SCHEMA, retiredIds, type LifecycleEntry, type LifecycleRegistry } from "../lifecycle";
import { canonicalJson, recordDigest, sha256 } from "../record-index";
import { COLLECTION_KEYS, type ReleaseRecord } from "../release-changes";
import {
  lifecycleIds,
  recordCategory,
  recordReferences,
  reviewPermitsPackaging,
  type Collections,
  type MergedCorpus,
  type MergedRecord,
  type PrivateReview,
} from "./corpus";

export const PROJECTION_DOMAIN = "stratellar-projection/1";

export type WithholdReason = "category" | "review" | "depends_on_withheld" | "unsupported_after_projection" | "unreadable_after_projection";

/** Material and jurisdiction fields a record filter reads, per collection. A record without the field passes the filter. */
export const MATERIAL_FILTER_FIELDS: Record<string, string> = {
  events: "affectedMaterialIds",
  financialCommitments: "materialIds",
  controlMeasures: "materialIds",
  projects: "materialIds",
  projectDesignations: "materialIds",
};
export const JURISDICTION_FILTER_FIELDS: Record<string, string> = {
  events: "jurisdiction",
  framing: "actor",
  financialCommitments: "providerJurisdiction",
  organizations: "actor",
  programmes: "actor",
};
/** Fields whose emptying by projection leaves a record unsupported (the evidence rule). */
const EVIDENCE_FIELDS = ["evidence", "sourceIds"];

export type NormalizedScope = Required<Pick<PackageScope, "audience" | "categories" | "collections">> &
  Pick<PackageScope, "materialIds" | "jurisdictionCodes">;

/** Leak tokens: ids are matched as whole tokens, values as substrings. */
export type ForbiddenTokens = { ids: string[]; values: string[] };

export type Projection = {
  scope: NormalizedScope;
  /** Selected, projected records per collection key (every key in COLLECTION_KEYS), in merge order. */
  collections: Collections;
  /** Rights of each selected record, by id. */
  rights: Map<string, RightsAssignment>;
  /** Every eligible projected record, selected or not (input to the graph build). */
  eligible: Collections;
  /** Lifecycle entries the package carries. */
  lifecycle: LifecycleEntry[];
  /** Entries whose every id is eligible: used to build the graph, never written. */
  graphLifecycle: LifecycleEntry[];
  /** Ids referenced by selected records but not selected, by target collection, sorted. */
  externalReferences: Record<string, string[]>;
  digests: { scopeDigest: string; collections: Record<string, string>; projectionDigest: string };
  /** Operator report. Names withheld material; never written to a package. */
  operator: {
    withheld: { collection: string; id: string; reason: WithholdReason }[];
    narrowed: { collection: string; id: string }[];
    excludedLifecycleEntries: number;
    forbidden: ForbiddenTokens;
  };
};

export class ProjectionError extends Error {
  constructor(message: string) {
    super(`projection: ${message}`);
    this.name = "ProjectionError";
  }
}

export class LeakError extends Error {
  constructor(readonly where: string) {
    super(`leak sweep: withheld material found at ${where}`);
    this.name = "LeakError";
  }
}

const lex = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const uniqSorted = (xs: readonly string[]) => [...new Set(xs)].sort(lex);
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const isObj = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);

/** Validate and normalize a package scope. Throws on an unknown or unreachable value. */
export function normalizeScope(scope: PackageScope, lookups: { materialIds: ReadonlySet<string>; jurisdictionCodes: ReadonlySet<string> }): NormalizedScope {
  if (!isObj(scope)) throw new ProjectionError("scope is not an object");
  for (const k of Object.keys(scope))
    if (!["audience", "categories", "collections", "materialIds", "jurisdictionCodes"].includes(k)) throw new ProjectionError(`unknown scope key ${k}`);
  if (!(PACKAGE_AUDIENCES as readonly string[]).includes(scope.audience)) throw new ProjectionError(`audience must be one of ${PACKAGE_AUDIENCES.join(", ")}`);
  if (!Array.isArray(scope.categories) || scope.categories.length === 0) throw new ProjectionError("scope names at least one category");
  for (const c of scope.categories) {
    if (!isCategory(c)) throw new ProjectionError(`unknown distribution category ${JSON.stringify(c)}`);
    if (c === "private_ip") throw new ProjectionError("private_ip material is never packaged");
    if (!mayReach(c, scope.audience)) throw new ProjectionError(`category ${c} does not reach audience ${scope.audience}`);
  }
  const categories = CATEGORY_ORDER.filter((c) => scope.categories.includes(c));
  let collections = [...COLLECTION_KEYS];
  if (scope.collections !== undefined) {
    if (!Array.isArray(scope.collections) || scope.collections.length === 0) throw new ProjectionError("scope.collections, when given, names at least one collection");
    for (const c of scope.collections) if (!COLLECTION_KEYS.includes(c)) throw new ProjectionError(`unknown collection ${JSON.stringify(c)}`);
    collections = COLLECTION_KEYS.filter((c) => scope.collections!.includes(c));
  }
  const out: NormalizedScope = { audience: scope.audience, categories, collections };
  if (scope.materialIds !== undefined) {
    if (!Array.isArray(scope.materialIds) || scope.materialIds.some((m) => !lookups.materialIds.has(m))) throw new ProjectionError("scope.materialIds names an unknown material");
    out.materialIds = uniqSorted(scope.materialIds);
  }
  if (scope.jurisdictionCodes !== undefined) {
    if (!Array.isArray(scope.jurisdictionCodes) || scope.jurisdictionCodes.some((c) => !lookups.jurisdictionCodes.has(c)))
      throw new ProjectionError("scope.jurisdictionCodes names an unknown jurisdiction code");
    out.jurisdictionCodes = uniqSorted(scope.jurisdictionCodes);
  }
  return out;
}

export const scopeDigestOf = (scope: NormalizedScope) => sha256(canonicalJson(scope));

/** Digest over `id<TAB>sha256<LF>` lines sorted by id (the record index's collection digest). */
export const collectionDigestOf = (records: readonly ReleaseRecord[]) =>
  sha256([...records].sort((a, b) => lex(a.id, b.id)).map((r) => `${r.id}\t${recordDigest(r)}\n`).join(""));

/** projectionDigest = sha256(domain|audience|scopeDigest LF, then `key TAB collectionDigest LF` per collection in COLLECTION_KEYS order). */
export function projectionDigestOf(audience: string, scopeDigest: string, collectionDigests: Record<string, string>): string {
  return sha256(`${PROJECTION_DOMAIN}|${audience}|${scopeDigest}\n` + COLLECTION_KEYS.map((k) => `${k}\t${collectionDigests[k]}\n`).join(""));
}

/** Rights a public record carries in a public package: the public build's default, never a private annotation. */
const PUBLIC_RECORD_RIGHTS: RightsAssignment = { category: "open", ipBasis: "not_assessed" };

const canaryValues = (v: unknown): string[] =>
  leaves(v)
    .map((l) => l.value)
    .filter((x): x is string => typeof x === "string" && x.includes(SYNTHETIC_CANARY));

/** Drop every leaf whose effective category does not qualify. Emptied objects and arrays are dropped as a whole. */
function pruneFields(record: ReleaseRecord, rights: RightsAssignment, scope: NormalizedScope, dropped: string[]): ReleaseRecord {
  const qualifies = (p: string) => categoryQualifies(effectiveFieldCategory(rights, p), scope);
  const DROP = Symbol("drop");
  const walk = (v: unknown, p: string): unknown => {
    if (Array.isArray(v)) {
      if (v.length === 0) return qualifies(`${p}[]`) ? v : DROP;
      const kept = v.map((x) => walk(x, `${p}[]`)).filter((x) => x !== DROP);
      return kept.length ? kept : DROP;
    }
    if (isObj(v)) {
      const entries = Object.entries(v);
      if (entries.length === 0) return qualifies(p) ? v : DROP;
      const out: Record<string, unknown> = {};
      for (const [k, x] of entries) {
        const w = walk(x, p ? `${p}.${k}` : k);
        if (w !== DROP) out[k] = w;
      }
      return Object.keys(out).length ? out : DROP;
    }
    if (qualifies(p)) return v;
    if (typeof v === "string") dropped.push(v);
    return DROP;
  };
  const out = walk(record, "");
  if (out === DROP || !isObj(out) || out.id !== record.id) throw new ProjectionError(`field rules removed the identity of a ${typeof record.id === "string" ? "record" : "row"}`);
  return out as ReleaseRecord;
}

/**
 * Remove references to withheld ids. Returns null when a scalar reference names a withheld id
 * (the record then depends on withheld material). Removed array elements' canary text is recorded.
 */
function removeWithheldReferences(collection: string, record: ReleaseRecord, withheld: ReadonlySet<string>, removed: string[]): ReleaseRecord | null {
  const refs = recordReferences(collection, record).filter((r) => withheld.has(r.id));
  if (!refs.length) return record;
  const out = clone(record) as Record<string, unknown>;
  for (const refPath of uniqSorted(refs.map((r) => r.path))) {
    const i = refPath.indexOf("[]");
    if (i < 0) return null; // scalar reference
    const arrayPath = refPath.slice(0, i).split(".");
    const rest = refPath.slice(i + 2).replace(/^\./, "");
    let holder: unknown = out;
    for (const k of arrayPath.slice(0, -1)) holder = isObj(holder) ? holder[k] : undefined;
    const last = arrayPath[arrayPath.length - 1];
    if (!isObj(holder) || !Array.isArray(holder[last])) continue;
    const arr = holder[last] as unknown[];
    holder[last] = arr.filter((el) => {
      const value = rest ? rest.split(".").reduce<unknown>((o, k) => (isObj(o) ? o[k] : undefined), el) : el;
      const drop = typeof value === "string" && withheld.has(value);
      if (drop) removed.push(...canaryValues(el));
      return !drop;
    });
  }
  return out as ReleaseRecord;
}

const evidenceCount = (r: Record<string, unknown>, k: string) => (Array.isArray(r[k]) ? (r[k] as unknown[]).length : 0);

/** Project the merged corpus for a scope. Pure: no filesystem or clock reads. */
export function projectCorpus(merged: MergedCorpus, scopeIn: PackageScope): Projection {
  const materials = merged.publicSeed.materials ?? [];
  const jurisdictions = merged.publicSeed.jurisdictions ?? [];
  const scope = normalizeScope(scopeIn, {
    materialIds: new Set(materials.map((m) => m.id)),
    jurisdictionCodes: new Set(jurisdictions.map((j) => String(j.code))),
  });

  // Merge order: public seed order per collection, then private corpus order. Collections keep it,
  // so the public projection of the public seed is the seed itself; digests sort by id.
  const all = [...merged.records.values()];
  const withheld = new Map<string, WithholdReason>();
  const dropped: string[] = [];

  // 1. Record eligibility. 2. Field eligibility.
  const pruned = new Map<string, ReleaseRecord>();
  for (const m of all) {
    if (m.origin === "public") {
      if (recordCategory(m) !== "open") throw new ProjectionError(`public record ${m.record.id} is not open`);
      pruned.set(m.record.id, m.record);
      continue;
    }
    const category = recordCategory(m);
    if (!categoryQualifies(category, scope)) {
      withheld.set(m.record.id, "category");
      continue;
    }
    if (!reviewPermitsPackaging(m.review).ok) {
      withheld.set(m.record.id, "review");
      continue;
    }
    pruned.set(m.record.id, pruneFields(m.record, m.rights, scope, dropped));
  }

  // 3. Reference closure over withheld records, to a fixed point.
  let current = new Map<string, ReleaseRecord>();
  let removedText: string[] = [];
  for (;;) {
    const withheldIds = new Set(withheld.keys());
    const next = new Map<string, ReleaseRecord>();
    const removed: string[] = [];
    let changed = false;
    for (const m of all) {
      const id = m.record.id;
      if (withheld.has(id)) continue;
      let r: ReleaseRecord | null;
      try {
        r = removeWithheldReferences(m.collection, pruned.get(id)!, withheldIds, removed);
      } catch {
        if (m.origin === "public") throw new ProjectionError(`public record ${id} cannot be read for references`);
        withheld.set(id, "unreadable_after_projection");
        changed = true;
        continue;
      }
      if (r === null) {
        if (m.origin === "public") throw new ProjectionError(`public record ${id} would depend on withheld material`);
        withheld.set(id, "depends_on_withheld");
        changed = true;
        continue;
      }
      const before = m.record as Record<string, unknown>;
      const after = r as Record<string, unknown>;
      if (m.collection !== "sources" && EVIDENCE_FIELDS.some((k) => evidenceCount(before, k) > 0 && evidenceCount(after, k) === 0)) {
        if (m.origin === "public") throw new ProjectionError(`public record ${id} would lose its evidence`);
        withheld.set(id, "unsupported_after_projection");
        changed = true;
        continue;
      }
      next.set(id, r);
    }
    current = next;
    removedText = removed;
    if (!changed) break;
  }

  // Public records are never narrowed.
  const narrowed: { collection: string; id: string }[] = [];
  for (const m of all) {
    const r = current.get(m.record.id);
    if (!r) continue;
    if (recordDigest(r) !== recordDigest(m.record)) {
      if (m.origin === "public") throw new ProjectionError(`public record ${m.record.id} would be narrowed`);
      narrowed.push({ collection: m.collection, id: m.record.id });
    }
  }

  // 4. Scope selection.
  const codeToId = new Map(jurisdictions.map((j) => [String(j.code), j.id]));
  const scopeJurisdictionIds = scope.jurisdictionCodes ? new Set(scope.jurisdictionCodes.map((c) => codeToId.get(c)!)) : null;
  const scopeMaterials = scope.materialIds ? new Set(scope.materialIds) : null;
  const selects = (m: MergedRecord, r: ReleaseRecord): boolean => {
    if (!scope.collections.includes(m.collection)) return false;
    if ((PUBLIC_LOOKUP_COLLECTIONS as readonly string[]).includes(m.collection)) return true;
    if (!scope.categories.includes(recordCategory(m))) return false;
    const x = r as Record<string, unknown>;
    const mf = MATERIAL_FILTER_FIELDS[m.collection];
    if (scopeMaterials && mf && Array.isArray(x[mf]) && !(x[mf] as unknown[]).some((v) => typeof v === "string" && scopeMaterials.has(v))) return false;
    const jf = JURISDICTION_FILTER_FIELDS[m.collection];
    if (scopeJurisdictionIds && jf && typeof x[jf] === "string" && !scopeJurisdictionIds.has(x[jf] as string)) return false;
    return true;
  };
  const collections: Collections = Object.fromEntries(COLLECTION_KEYS.map((k) => [k, [] as ReleaseRecord[]]));
  const eligible: Collections = Object.fromEntries(COLLECTION_KEYS.map((k) => [k, [] as ReleaseRecord[]]));
  const rights = new Map<string, RightsAssignment>();
  const selected = new Set<string>();
  for (const m of all) {
    const r = current.get(m.record.id);
    if (!r) continue;
    eligible[m.collection].push(r);
    if (!selects(m, r)) continue;
    collections[m.collection].push(r);
    // The public audience sees only what the public build states: no private annotation of a public record.
    rights.set(r.id, scope.audience === "public" && m.origin === "public" ? PUBLIC_RECORD_RIGHTS : m.rights);
    selected.add(r.id);
  }

  // External references: ids selected records name that the package does not carry.
  const external = new Map<string, Set<string>>();
  for (const k of COLLECTION_KEYS)
    for (const r of collections[k])
      for (const ref of recordReferences(k, r))
        if (!selected.has(ref.id)) {
          if (!current.has(ref.id)) throw new ProjectionError(`${k} record references an id that is neither selected nor eligible`);
          (external.get(ref.collection) ?? external.set(ref.collection, new Set()).get(ref.collection)!).add(ref.id);
        }
  const externalReferences = Object.fromEntries(COLLECTION_KEYS.filter((k) => external.has(k)).map((k) => [k, uniqSorted([...external.get(k)!])]));

  // 5. Lifecycle.
  const privateEntries = new Set<LifecycleEntry>(merged.private?.lifecycle.entries ?? []);
  const candidates = [...merged.publicLifecycle.entries, ...(merged.private?.lifecycle.entries ?? [])];
  const unchanged = (id: string) => {
    const m = merged.records.get(id);
    const r = current.get(id);
    return !!m && !!r && recordDigest(m.record) === recordDigest(r);
  };
  const tombstoneQualifies = (e: LifecycleEntry, id: string) => {
    if (!retiredIds(e).includes(id)) return false;
    if (!privateEntries.has(e)) return true; // a public tombstone is open
    const rr = merged.retiredRights.get(id);
    if (!rr || !categoryQualifies(rr.rights.category, scope)) return false;
    // A retired id has no record left to filter by material or jurisdiction: a private tombstone ships
    // only to a package whose scope takes its whole collection.
    return scope.collections.includes(rr.collection) && !scope.materialIds && !scope.jurisdictionCodes;
  };
  const entryIncluded = (e: LifecycleEntry, inSet: (id: string) => boolean) => {
    if (privateEntries.has(e) && !reviewPermitsPackaging(e.review as PrivateReview).ok) return false;
    for (const id of lifecycleIds(e)) {
      if (tombstoneQualifies(e, id)) continue;
      if (!inSet(id)) return false;
      if ((e.kind === "corrected" || e.kind === "development") && !unchanged(id)) return false;
    }
    return true;
  };
  const lifecycle = candidates.filter((e) => entryIncluded(e, (id) => selected.has(id)));
  const graphLifecycle = candidates.filter((e) => entryIncluded(e, (id) => current.has(id)));

  // Forbidden tokens: everything withheld, dropped or carried by an excluded private entry.
  const forbiddenIds = new Set<string>(withheld.keys());
  const forbiddenValues = new Set<string>([...dropped, ...removedText].filter((v) => v.includes(SYNTHETIC_CANARY)));
  for (const id of withheld.keys()) for (const v of canaryValues(merged.records.get(id)!.record)) forbiddenValues.add(v);
  const included = new Set(lifecycle);
  for (const e of privateEntries) {
    if (included.has(e)) continue;
    for (const id of retiredIds(e)) forbiddenIds.add(id);
    for (const id of lifecycleIds(e)) if (!current.has(id)) forbiddenIds.add(id);
    for (const v of canaryValues(e)) forbiddenValues.add(v);
  }
  // A token that is also legitimately carried (an id in the selection) is not forbidden.
  for (const id of current.keys()) forbiddenIds.delete(id);

  // Digests over the selected records only.
  const scopeDigest = scopeDigestOf(scope);
  const collectionDigests = Object.fromEntries(COLLECTION_KEYS.map((k) => [k, collectionDigestOf(collections[k])]));
  const projection: Projection = {
    scope,
    collections,
    rights,
    eligible,
    lifecycle,
    graphLifecycle,
    externalReferences,
    digests: { scopeDigest, collections: collectionDigests, projectionDigest: projectionDigestOf(scope.audience, scopeDigest, collectionDigests) },
    operator: {
      withheld: [...withheld].map(([id, reason]) => ({ collection: merged.records.get(id)!.collection, id, reason })).sort((a, b) => lex(a.id, b.id)),
      narrowed,
      excludedLifecycleEntries: candidates.length - lifecycle.length,
      forbidden: { ids: uniqSorted([...forbiddenIds]), values: uniqSorted([...forbiddenValues]) },
    },
  };

  // 6. Leak sweep over everything a package would carry from the projection.
  assertNoLeak(
    { collections, lifecycle, externalReferences, digests: projection.digests, rights: Object.fromEntries([...rights].map(([id, r]) => [id, r])) },
    projection.operator.forbidden,
    "projection",
  );
  return projection;
}

/** The projected lifecycle as a registry document. */
export const registryOf = (entries: readonly LifecycleEntry[]): LifecycleRegistry => ({ schema: LIFECYCLE_SCHEMA, entries: [...entries] });

const ID_CHAR = /[A-Za-z0-9_-]/;
function containsIdToken(s: string, id: string): boolean {
  for (let at = s.indexOf(id); at >= 0; at = s.indexOf(id, at + 1)) {
    const before = at === 0 ? "" : s[at - 1];
    const after = s[at + id.length] ?? "";
    if (!(before && ID_CHAR.test(before)) && !(after && ID_CHAR.test(after))) return true;
  }
  return false;
}

/** Whether a string carries a forbidden token. */
export function stringLeaks(s: string, tokens: ForbiddenTokens): boolean {
  return tokens.ids.some((id) => containsIdToken(s, id)) || tokens.values.some((v) => s.includes(v));
}

/**
 * Check every string leaf and every object key of `value` against the forbidden tokens. Throws
 * LeakError naming the location only; the matched token is never echoed.
 */
export function assertNoLeak(value: unknown, tokens: ForbiddenTokens, label: string): void {
  if (!tokens.ids.length && !tokens.values.length) return;
  const walk = (v: unknown, at: string) => {
    if (typeof v === "string") {
      if (stringLeaks(v, tokens)) throw new LeakError(at);
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
    else if (v !== null && typeof v === "object")
      Object.entries(v as Record<string, unknown>).forEach(([k, x], i) => {
        if (stringLeaks(k, tokens)) throw new LeakError(`${at} (key #${i})`);
        walk(x, `${at}.#${i}`);
      });
  };
  walk(value, label);
}

/** Replace every forbidden token in a message with [withheld]. */
export function redact(message: string, tokens: ForbiddenTokens): string {
  let out = message;
  for (const v of [...tokens.values].sort((a, b) => b.length - a.length)) out = out.split(v).join("[withheld]");
  for (const id of [...tokens.ids].sort((a, b) => b.length - a.length)) out = out.split(id).join("[withheld]");
  return out;
}

/** Category order helper for reports. */
export const categoryRank = (c: DistributionCategory) => CATEGORY_ORDER.indexOf(c);
