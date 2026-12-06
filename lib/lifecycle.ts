/**
 * Identity lifecycle: what happened to a Stratellar identifier after it was published.
 *
 * Identity is the pair (collection, id). An id, once released, is permanent: it is never
 * reused for a different thing, and it keeps resolving after the record leaves the corpus.
 * A correction or a new development changes a record's content and keeps its id. Only four
 * things end or move an identity, and each needs an explicit, reviewed registry entry:
 *
 *   withdrawn   the record left the published corpus; a rights-safe tombstone remains
 *   merged      two or more records turned out to describe one thing; the ids redirect
 *   split       one record turned out to describe several things; the id lists its successors
 *
 * Two further entry kinds annotate content changes without touching identity:
 *
 *   corrected   the earlier content misdescribed the evidence; bound to the exact change
 *   development the world changed (a new status, amount, decision); bound to the exact change
 *
 * and one records a fact about names: `name_disambiguation` declares that organizations sharing
 * a name are distinct, so the intelligence graph can represent them without assuming a duplicate.
 *
 * Legal supersession (`events.supersededByEventId`) is not identity succession: a superseded
 * instrument stays a current record with its own id. Publication status (in the corpus, withdrawn)
 * is never real-world status (in force, lapsed); a tombstone's date is Stratellar's publication
 * action date, not an event in the world.
 *
 * Every entry carries a review. Entries prepared by Stratellar staff tools, by AI assistance or
 * (later) by an automated research engine stay `pending_maintainer` until a named maintainer
 * approves them; validate accepts pending entries and the release check reports them. Nothing
 * admits itself.
 *
 * The registry lives in data/lifecycle/registry.json, outside data/seed, so the record index and
 * its digests are unchanged by it. It holds no record content.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

export const LIFECYCLE_SCHEMA = "stratellar-lifecycle-registry/1";
export const LIFECYCLE_REGISTRY_PATH = path.join("data", "lifecycle", "registry.json");

export const IDENTITY_KINDS = ["withdrawn", "merged", "split"] as const;
export const CHANGE_KINDS = ["corrected", "development"] as const;
export const ENTRY_KINDS = [...IDENTITY_KINDS, ...CHANGE_KINDS, "name_disambiguation"] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];

/** Why a record left the corpus. Deliberately coarse: the tombstone repeats no record content. */
export const WITHDRAWAL_REASONS = [
  "source_unavailable", // the only supporting source can no longer be retrieved
  "not_substantiated", // review found the evidence does not support the record
  "out_of_scope", // the record falls outside the tracker's stated scope
  "duplicate_without_merge", // a duplicate whose content did not carry over to a survivor
  "rights", // a rights holder's request or a licence problem
  "other",
] as const;
export type WithdrawalReason = (typeof WITHDRAWAL_REASONS)[number];

export const REVIEW_STATUSES = ["pending_maintainer", "approved"] as const;
export const REVIEW_BASES = ["repository_history", "source_review", "maintainer_decision"] as const;
/** Who prepared the entry. Machine-prepared entries can be approved only by a named maintainer. */
export const PREPARERS = ["maintainer", "ai_assisted", "automated"] as const;

export type Review = {
  status: (typeof REVIEW_STATUSES)[number];
  basis: (typeof REVIEW_BASES)[number];
  preparedBy: (typeof PREPARERS)[number];
  /** A Git commit that evidences the action, where the basis is repository history. */
  commit?: string;
  /** Required when approved: the maintainer and the date of approval. */
  approvedBy?: string;
  approvedOn?: string;
};

type Base = {
  collection: string;
  /** Stratellar's publication action date (YYYY-MM-DD). Not a real-world date. */
  publicationActionOn: string;
  note?: string;
  review: Review;
};

export type WithdrawnEntry = Base & { kind: "withdrawn"; id: string; reasonCode: WithdrawalReason };
export type MergedEntry = Base & { kind: "merged"; fromIds: string[]; toId: string };
export type SplitEntry = Base & { kind: "split"; fromId: string; toIds: string[] };
export type ChangeEntry = Base & {
  kind: "corrected" | "development";
  id: string;
  /** recordDigest of the record before and after the change (lib/record-index.ts). */
  fromDigest: string;
  toDigest: string;
  /** The normalized field paths (lib/field-paths.ts) the change touches. */
  fields: string[];
};
export type NameDisambiguationEntry = Omit<Base, "publicationActionOn"> & {
  kind: "name_disambiguation";
  ids: string[];
  publicationActionOn?: string;
};

export type LifecycleEntry = WithdrawnEntry | MergedEntry | SplitEntry | ChangeEntry | NameDisambiguationEntry;

export type LifecycleRegistry = { schema: string; note?: string; entries: LifecycleEntry[] };

export function loadLifecycleRegistry(root = process.cwd()): LifecycleRegistry {
  return JSON.parse(readFileSync(path.join(root, LIFECYCLE_REGISTRY_PATH), "utf8")) as LifecycleRegistry;
}

/** The ids present in each collection of a corpus. */
export type PresentIds = Record<string, ReadonlySet<string>>;

export const presentIdsOf = (corpus: Record<string, readonly { id: string }[]>): PresentIds =>
  Object.fromEntries(Object.entries(corpus).map(([k, rs]) => [k, new Set(rs.map((r) => r.id))]));

const key = (collection: string, id: string) => `${collection}\u0000${id}`;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const SHA = /^[0-9a-f]{40}$/;

/** The ids an identity entry ends (withdrawn, merged away, split away). */
export function retiredIds(e: LifecycleEntry): string[] {
  if (e.kind === "withdrawn") return [e.id];
  if (e.kind === "merged") return e.fromIds;
  if (e.kind === "split") return [e.fromId];
  return [];
}

export type LifecycleIssue = { entry: number; problem: string };

/**
 * Structural check of a registry against the current corpus. It does not bind correction and
 * development annotations to a base release: that comparison needs two releases and belongs to the
 * release check (lib/release-changes.ts), so a later legitimate edit to a corrected record never
 * breaks validation.
 */
export function validateLifecycleRegistry(
  registry: LifecycleRegistry,
  present: PresentIds,
  opts: { namesOf?: (collection: string, id: string) => string[] } = {},
): { errors: LifecycleIssue[]; pending: LifecycleIssue[] } {
  const errors: LifecycleIssue[] = [];
  const pending: LifecycleIssue[] = [];
  const err = (entry: number, problem: string) => errors.push({ entry, problem });
  if (registry.schema !== LIFECYCLE_SCHEMA) err(-1, `schema is "${registry.schema}", expected "${LIFECYCLE_SCHEMA}"`);
  if (!Array.isArray(registry.entries)) {
    err(-1, "entries is not a list");
    return { errors, pending };
  }

  // Ids are unique across collections, so a retired id is checked against every collection.
  const retired = new Map<string, number>();
  const has = (c: string, id: string) => present[c]?.has(id) ?? false;
  const presentAnywhere = (id: string) => Object.keys(present).filter((c) => has(c, id));

  registry.entries.forEach((e, i) => {
    if (!ENTRY_KINDS.includes(e.kind)) return err(i, `unknown kind "${(e as { kind: string }).kind}"`);
    if (!(e.collection in present)) err(i, `unknown collection "${e.collection}"`);
    if (e.publicationActionOn !== undefined && !DATE.test(e.publicationActionOn)) err(i, "publicationActionOn is not YYYY-MM-DD");
    if (e.kind !== "name_disambiguation" && !e.publicationActionOn) err(i, "publicationActionOn is required");

    const r = e.review;
    if (!r || !REVIEW_STATUSES.includes(r.status) || !REVIEW_BASES.includes(r.basis) || !PREPARERS.includes(r.preparedBy))
      err(i, "review needs a known status, basis and preparedBy");
    else {
      if (r.status === "approved" && (!r.approvedBy || !r.approvedOn || !DATE.test(r.approvedOn)))
        err(i, "an approved entry names approvedBy and approvedOn");
      if (r.status === "pending_maintainer") {
        if (r.approvedBy || r.approvedOn) err(i, "a pending entry carries no approval");
        pending.push({ entry: i, problem: `${e.kind} ${describe(e)} awaits maintainer review` });
      }
      if (r.basis === "repository_history" && !(r.commit && SHA.test(r.commit))) err(i, "repository_history needs a full 40-character commit");
      if (r.commit !== undefined && !SHA.test(r.commit)) err(i, "commit is not a full 40-character SHA");
    }

    for (const id of retiredIds(e)) {
      if (retired.has(id)) err(i, `${e.collection}/${id} is already retired by entry ${retired.get(id)}`);
      retired.set(id, i);
      for (const c of presentAnywhere(id))
        err(i, `${e.collection}/${id} is retired but ${c === e.collection ? "still present" : `present in ${c}`}: a retired id is never reused`);
    }

    if (e.kind === "withdrawn" && !WITHDRAWAL_REASONS.includes(e.reasonCode)) err(i, `unknown reasonCode "${e.reasonCode}"`);
    if (e.kind === "merged") {
      if (!Array.isArray(e.fromIds) || e.fromIds.length === 0) err(i, "a merge names at least one fromId");
      if (e.fromIds?.includes(e.toId)) err(i, "a merge cannot redirect an id to itself");
    }
    if (e.kind === "split") {
      if (!Array.isArray(e.toIds) || e.toIds.length < 2) err(i, "a split names at least two successors");
      if (new Set(e.toIds).size !== e.toIds?.length) err(i, "a split lists a successor twice");
    }
    if (e.kind === "corrected" || e.kind === "development") {
      if (!has(e.collection, e.id)) err(i, `${e.collection}/${e.id} is annotated but not present`);
      if (!HEX64.test(e.fromDigest) || !HEX64.test(e.toDigest)) err(i, "fromDigest and toDigest are 64-character sha256 hex");
      if (e.fromDigest === e.toDigest) err(i, "fromDigest equals toDigest: nothing changed");
      if (!Array.isArray(e.fields) || e.fields.length === 0) err(i, "a change annotation names the fields it touches");
      if (!e.note) err(i, "a change annotation explains itself in note");
    }
    if (e.kind === "name_disambiguation") {
      if (e.collection !== "organizations") err(i, "name disambiguation applies to organizations");
      if (!Array.isArray(e.ids) || e.ids.length < 2) err(i, "a disambiguation names at least two ids");
      for (const id of e.ids ?? []) if (!has(e.collection, id)) err(i, `${e.collection}/${id} is not present`);
      if (opts.namesOf && e.ids?.length >= 2) {
        // Each listed organization shares a normalized name or alias with another listed organization.
        const names = new Map(e.ids.map((id) => [id, new Set(opts.namesOf!(e.collection, id).map(normName).filter(Boolean))]));
        for (const id of e.ids)
          if (!e.ids.some((other) => other !== id && [...names.get(id)!].some((n) => names.get(other)!.has(n))))
            err(i, `${e.collection}/${id} shares no name or alias with another listed organization`);
      }
      if (!e.note) err(i, "a disambiguation states what distinguishes the organizations in note");
    }
  });

  // Successors resolve to something present, in the same collection, without cycles.
  registry.entries.forEach((e, i) => {
    const targets = e.kind === "merged" ? [e.toId] : e.kind === "split" ? e.toIds : [];
    for (const t of targets ?? []) {
      const res = resolveId(registry, present, e.collection, t);
      if (res.status === "unknown") err(i, `successor ${e.collection}/${t} does not resolve`);
      if (res.status === "cycle") err(i, `successor ${e.collection}/${t} is in a redirect cycle`);
      // A successor may be withdrawn later; it may not already be withdrawn when the merge or split is recorded.
      for (const w of tombstonesReached(res))
        if (!(w.publicationActionOn > (e.publicationActionOn ?? "")))
          err(i, `successor ${e.collection}/${t} resolves to ${w.id}, withdrawn on ${w.publicationActionOn}, not after this entry`);
    }
  });

  return { errors, pending };
}

function tombstonesReached(res: Resolution): Extract<Resolution, { status: "withdrawn" }>[] {
  if (res.status === "withdrawn") return [res];
  if (res.status === "merged" || res.status === "split") return res.current.flatMap(tombstonesReached);
  return [];
}

/** The one normalization for comparing organization names and aliases (NFKC, lower case, collapsed whitespace). */
export const normName = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();

function describe(e: LifecycleEntry): string {
  if (e.kind === "merged") return `${e.collection}/${e.fromIds.join("+")} -> ${e.toId}`;
  if (e.kind === "split") return `${e.collection}/${e.fromId} -> ${e.toIds.join("+")}`;
  if (e.kind === "name_disambiguation") return `${e.collection}/${e.ids.join("|")}`;
  return `${e.collection}/${e.id}`;
}

export type Resolution =
  | { status: "current"; collection: string; id: string }
  | { status: "merged"; collection: string; id: string; current: Resolution[]; path: string[]; publicationActionOn: string }
  | { status: "split"; collection: string; id: string; current: Resolution[]; successors: string[]; publicationActionOn: string }
  | { status: "withdrawn"; collection: string; id: string; reasonCode: WithdrawalReason; publicationActionOn: string }
  | { status: "unknown"; collection: string; id: string }
  | { status: "cycle"; collection: string; id: string; path: string[] };

/**
 * Resolve an identifier within one collection. Identity never crosses collections: an event id
 * cannot resolve to an organization. A merged or split id resolves through its successors to the
 * records that are current now; a withdrawn id resolves to its tombstone.
 */
export function resolveId(registry: LifecycleRegistry, present: PresentIds, collection: string, id: string): Resolution {
  const index = identityIndex(registry);
  const walk = (at: string, seen: string[]): Resolution => {
    if (seen.includes(at)) return { status: "cycle", collection, id, path: [...seen, at] };
    if (present[collection]?.has(at)) return seen.length ? { status: "current", collection, id: at } : { status: "current", collection, id };
    const e = index.get(key(collection, at));
    if (!e) return { status: "unknown", collection, id: at };
    const trail = [...seen, at];
    if (e.kind === "withdrawn")
      return { status: "withdrawn", collection, id: at, reasonCode: e.reasonCode, publicationActionOn: e.publicationActionOn };
    if (e.kind === "merged") {
      const next = walk(e.toId, trail);
      if (next.status === "cycle") return next;
      const path = next.status === "merged" ? [at, ...next.path] : [at, e.toId];
      const current = next.status === "merged" || next.status === "split" ? next.current : [next];
      return { status: "merged", collection, id: at, current, path, publicationActionOn: e.publicationActionOn };
    }
    // split
    const resolved = (e as SplitEntry).toIds.map((t) => walk(t, trail));
    const cyc = resolved.find((r) => r.status === "cycle");
    if (cyc) return cyc;
    const current = resolved.flatMap((r) => (r.status === "merged" || r.status === "split" ? r.current : [r]));
    return { status: "split", collection, id: at, current, successors: (e as SplitEntry).toIds, publicationActionOn: e.publicationActionOn };
  };
  return walk(id, []);
}

function identityIndex(registry: LifecycleRegistry): Map<string, WithdrawnEntry | MergedEntry | SplitEntry> {
  const m = new Map<string, WithdrawnEntry | MergedEntry | SplitEntry>();
  for (const e of registry.entries ?? [])
    if (e.kind === "withdrawn" || e.kind === "merged" || e.kind === "split")
      for (const id of retiredIds(e)) if (!m.has(key(e.collection, id))) m.set(key(e.collection, id), e);
  return m;
}

/** Every retired (collection, id), for id-reuse checks. */
export function retiredKeys(registry: LifecycleRegistry): Set<string> {
  return new Set(registry.entries.flatMap((e) => retiredIds(e).map((id) => key(e.collection, id))));
}
export const identityKey = key;

/** Redirects in the shape the intelligence graph publishes under `identity.redirects`. */
export type IdentityRedirect = {
  collection: string;
  fromId: string;
  kind: "withdrawn" | "merged" | "split";
  toIds: string[];
  publicationActionOn: string;
  reviewStatus: Review["status"];
};

export function identityRedirects(registry: LifecycleRegistry): IdentityRedirect[] {
  const out: IdentityRedirect[] = [];
  for (const e of registry.entries) {
    const base = { collection: e.collection, publicationActionOn: e.publicationActionOn as string, reviewStatus: e.review.status };
    if (e.kind === "withdrawn") out.push({ ...base, fromId: e.id, kind: "withdrawn", toIds: [] });
    if (e.kind === "merged") for (const f of e.fromIds) out.push({ ...base, fromId: f, kind: "merged", toIds: [e.toId] });
    if (e.kind === "split") out.push({ ...base, fromId: e.fromId, kind: "split", toIds: [...e.toIds] });
  }
  return out.sort((a, b) => (key(a.collection, a.fromId) < key(b.collection, b.fromId) ? -1 : 1));
}

/** Organization ids declared distinct despite sharing a name. */
export function declaredDistinctNames(registry: LifecycleRegistry): Set<string> {
  const out = new Set<string>();
  for (const e of registry.entries)
    if (e.kind === "name_disambiguation") for (const id of e.ids) out.add(key(e.collection, id));
  return out;
}

/** The change annotations for a record, oldest first as listed. */
export const changeAnnotations = (registry: LifecycleRegistry, collection: string, id: string): ChangeEntry[] =>
  registry.entries.filter(
    (e): e is ChangeEntry => (e.kind === "corrected" || e.kind === "development") && e.collection === collection && e.id === id,
  );
