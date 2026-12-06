/**
 * Private corpus loader (Phase II-B, contract section 3).
 *
 * The private corpus is a directory outside the repository named by STRATELLAR_PRIVATE_CORPUS_DIR:
 *
 *   corpus.json     { schema: "stratellar-private-corpus/1", corpusId, collections: { <collectionKey>: [records] } }
 *   rights.json     { schema: "stratellar-private-rights/1", public: { "<collection>/<id>": RightsAssignment }, private: { ... } }
 *   review.json     { schema: "stratellar-private-review/1", records: { "<collection>/<id>": PrivateReview } }
 *   lifecycle.json  optional; same schema as data/lifecycle/registry.json, entries for private ids only
 *
 * The loader reads and validates; it never writes, and nothing public imports it. Its error
 * messages name collections and private ids for the operator. They must never be copied into a
 * package or a public response.
 *
 * Every private record needs a `private` rights entry and a review entry. So does every id a
 * private lifecycle entry retires: the rights entry records the category the record had, which
 * decides which packages may carry its tombstone.
 */
import { lstatSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import {
  CATEGORY_ORDER,
  IP_BASES,
  isCategory,
  isSyntheticId,
  PUBLIC_LOOKUP_COLLECTIONS,
  SOURCE_TERMS,
  type DistributionCategory,
  type RightsAssignment,
} from "../distribution-contract";
import { leaves, pathCovers } from "../field-paths";

/** A field-rule path: dot-separated keys, each optionally followed by "[]" markers. No indices, no spaces. */
const FIELD_RULE_PATH = /^[A-Za-z_][A-Za-z0-9_]*(?:\[\])*(?:\.[A-Za-z_][A-Za-z0-9_]*(?:\[\])*)*$/;
import { referenceFields, type GraphNodeType } from "../intelligence-graph";
import {
  ENTRY_KINDS,
  LIFECYCLE_SCHEMA,
  loadLifecycleRegistry,
  PREPARERS,
  presentIdsOf,
  retiredIds,
  REVIEW_BASES,
  REVIEW_STATUSES,
  validateLifecycleRegistry,
  type LifecycleEntry,
  type LifecycleRegistry,
  type Review,
} from "../lifecycle";
import { NODE_TYPE_OF_COLLECTION, type CollectionKey } from "../reference-coverage";
import { COLLECTION_KEYS, RELEASE_COLLECTIONS, type ReleaseRecord } from "../release-changes";
import { isWithin, repositoryRoots } from "./fs-guard";

export const PRIVATE_CORPUS_SCHEMA = "stratellar-private-corpus/1";
export const PRIVATE_RIGHTS_SCHEMA = "stratellar-private-rights/1";
export const PRIVATE_REVIEW_SCHEMA = "stratellar-private-review/1";
export const PRIVATE_CORPUS_ENV = "STRATELLAR_PRIVATE_CORPUS_DIR";
export const SYNTHETIC_FIXTURE_DIR = path.join("tests", "fixtures", "distribution");

/** Id prefix of each collection a private record may belong to. Lookup collections take no private records. */
export const PRIVATE_ID_PREFIX: Record<string, string> = {
  events: "evt-",
  framing: "fc-",
  sources: "src-",
  financialCommitments: "fin-",
  controlMeasures: "ctl-",
  organizations: "org-",
  projects: "prj-",
  programmes: "prg-",
  projectDesignations: "dsg-",
  projectMilestones: "mil-",
};
const ID_BODY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A review entry for a private record: the lifecycle Review plus, optionally, who prepared it. */
export type PrivateReview = Review & {
  /** Name or handle of the person or system that prepared the record; approvedBy must differ from it. */
  preparerIdentity?: string;
};
const REVIEW_KEYS = new Set(["status", "basis", "preparedBy", "commit", "approvedBy", "approvedOn", "preparerIdentity"]);

export type PrivateCorpusErrorCode =
  | "private_corpus_not_configured"
  | "private_corpus_path_not_absolute"
  | "private_corpus_inside_repository"
  | "private_corpus_symlink"
  | "private_corpus_escape"
  | "private_corpus_missing_file"
  | "private_corpus_invalid";

export class PrivateCorpusError extends Error {
  constructor(
    readonly code: PrivateCorpusErrorCode,
    readonly problems: string[],
  ) {
    super(`${code}: ${problems.slice(0, 20).join("; ")}${problems.length > 20 ? `; and ${problems.length - 20} more` : ""}`);
    this.name = "PrivateCorpusError";
  }
}

export type Collections = Record<string, ReleaseRecord[]>;

export type PrivateCorpus = {
  dir: string;
  corpusId: string;
  collections: Collections;
  rights: { public: Record<string, RightsAssignment>; private: Record<string, RightsAssignment> };
  review: Record<string, PrivateReview>;
  lifecycle: LifecycleRegistry;
  /** True when every private id (records and retired ids) carries the synthetic mark. */
  synthetic: boolean;
  warnings: string[];
};

export const recordKey = (collection: string, id: string) => `${collection}/${id}`;
const lex = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** The public seed as the record index digests it: raw rows of data/seed/*.json, keyed by collection. */
export function loadPublicSeed(repoRoot: string): Collections {
  const out: Collections = {};
  for (const c of RELEASE_COLLECTIONS)
    out[c.key] = JSON.parse(readFileSync(path.join(repoRoot, "data", "seed", `${c.file}.json`), "utf8")) as ReleaseRecord[];
  return out;
}

/** The node type of a collection key (reference-coverage's table). */
export const nodeTypeOf = (collection: string): GraphNodeType => NODE_TYPE_OF_COLLECTION[collection as CollectionKey];
const COLLECTION_OF_TYPE = new Map<GraphNodeType, string>(Object.entries(NODE_TYPE_OF_COLLECTION).map(([k, t]) => [t, k]));
export const collectionOfType = (type: GraphNodeType): string => COLLECTION_OF_TYPE.get(type)!;

/**
 * Every reference a record holds, as the graph reads it (referenceFields), with the collection the
 * target belongs to.
 */
export function recordReferences(collection: string, record: ReleaseRecord) {
  return referenceFields(nodeTypeOf(collection), record).map(([field, id, want, refPath]) => ({ field, id, collection: collectionOfType(want), path: refPath }));
}

/** Lower-case NFKC words: every run of whitespace, underscores, hyphens, dashes and punctuation is one break. */
function nameWords(s: string): string[] {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * Words that mark an approver label as a preparer, a model or a process rather than a person.
 * A heuristic against an AI or automated preparer approving its own record; approval authenticity
 * itself rests on the operating procedure for the private corpus (phase-ii-c-decisions.md).
 */
const NON_PERSON_APPROVER_WORDS = new Set([
  "ai", "assisted", "assistant", "automated", "automation", "automatic", "auto", "bot", "robot", "agent",
  "model", "llm", "gpt", "claude", "engine", "pipeline", "script", "system", "machine", "generated",
]);

/** Whether a review lets the record into a package (invariant 6). */
export function reviewPermitsPackaging(review: PrivateReview | undefined | null): { ok: true } | { ok: false; reason: string } {
  if (!review) return { ok: false, reason: "no review entry" };
  if (review.status !== "approved") return { ok: false, reason: `review status is ${String(review.status)}` };
  const approver = typeof review.approvedBy === "string" ? review.approvedBy.trim() : "";
  const words = nameWords(approver);
  if (!words.length) return { ok: false, reason: "approved without a named approvedBy" };
  if (review.preparedBy === "ai_assisted" || review.preparedBy === "automated") {
    const identity = typeof review.preparerIdentity === "string" ? nameWords(review.preparerIdentity) : [];
    if (!identity.length) return { ok: false, reason: `a record prepared by ${review.preparedBy} needs a preparerIdentity` };
    if (words.some((w) => NON_PERSON_APPROVER_WORDS.has(w)))
      return { ok: false, reason: `approvedBy reads as a preparer, model or process, not a person` };
    const a = words.join(" ");
    const id = identity.join(" ");
    if (a === id || ` ${a} `.includes(` ${id} `) || ` ${id} `.includes(` ${a} `))
      return { ok: false, reason: "approvedBy names the recorded preparer identity" };
  }
  return { ok: true };
}

function readJson(file: string, problems: string[]): unknown {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    problems.push(`${path.basename(file)} is not readable JSON (${(e as Error).message})`);
    return null;
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);

function checkRights(where: string, r: unknown, collection: string, problems: string[]): RightsAssignment | null {
  if (!isObj(r)) {
    problems.push(`${where}: rights entry is not an object`);
    return null;
  }
  for (const k of Object.keys(r)) if (!["category", "fieldCategories", "ipBasis", "sourceTerms"].includes(k)) problems.push(`${where}: unknown rights key ${k}`);
  if (!isCategory(r.category)) problems.push(`${where}: unknown distribution category ${JSON.stringify(r.category)}`);
  if (!(IP_BASES as readonly unknown[]).includes(r.ipBasis)) problems.push(`${where}: unknown ipBasis ${JSON.stringify(r.ipBasis)}`);
  if (r.sourceTerms !== undefined) {
    if (collection !== "sources") problems.push(`${where}: sourceTerms applies to sources only`);
    if (!(SOURCE_TERMS as readonly unknown[]).includes(r.sourceTerms)) problems.push(`${where}: unknown sourceTerms ${JSON.stringify(r.sourceTerms)}`);
  }
  if (r.fieldCategories !== undefined) {
    if (!isObj(r.fieldCategories)) problems.push(`${where}: fieldCategories is not an object`);
    else
      for (const [p, c] of Object.entries(r.fieldCategories)) {
        if (!isCategory(c)) problems.push(`${where}: unknown distribution category ${JSON.stringify(c)} at ${p}`);
        else if (isCategory(r.category) && CATEGORY_ORDER.indexOf(c) < CATEGORY_ORDER.indexOf(r.category))
          problems.push(`${where}: field rule ${p} (${c}) would widen the record category ${r.category}`);
        if (!FIELD_RULE_PATH.test(p)) problems.push(`${where}: field rule ${JSON.stringify(p)} is not a field path (keys joined by ".", arrays written "[]")`);
        else if (pathCovers(p, "id") || p === "id") problems.push(`${where}: the identity field id cannot carry a field rule`);
      }
  }
  return r as unknown as RightsAssignment;
}

function checkReview(where: string, v: unknown, problems: string[]): PrivateReview | null {
  if (!isObj(v)) {
    problems.push(`${where}: review entry is not an object`);
    return null;
  }
  for (const k of Object.keys(v)) if (!REVIEW_KEYS.has(k)) problems.push(`${where}: unknown review key ${k}`);
  if (!(REVIEW_STATUSES as readonly unknown[]).includes(v.status)) problems.push(`${where}: unknown review status ${JSON.stringify(v.status)}`);
  if (!(REVIEW_BASES as readonly unknown[]).includes(v.basis)) problems.push(`${where}: unknown review basis ${JSON.stringify(v.basis)}`);
  if (!(PREPARERS as readonly unknown[]).includes(v.preparedBy)) problems.push(`${where}: unknown preparedBy ${JSON.stringify(v.preparedBy)}`);
  if (v.status === "approved" && (typeof v.approvedBy !== "string" || !v.approvedBy.trim() || typeof v.approvedOn !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v.approvedOn)))
    problems.push(`${where}: an approved review names approvedBy and approvedOn`);
  if (v.status === "pending_maintainer" && (v.approvedBy !== undefined || v.approvedOn !== undefined)) problems.push(`${where}: a pending review carries no approval`);
  return v as unknown as PrivateReview;
}

export type LoadOptions = {
  /** Corpus directory; defaults to process.env.STRATELLAR_PRIVATE_CORPUS_DIR. */
  dir?: string;
  /** Repository the public seed and lifecycle registry are read from, and whose roots the corpus must lie outside. */
  repoRoot: string;
  /** Allow a corpus under tests/fixtures/distribution/ when every private id is synthetic. */
  allowSyntheticFixture?: boolean;
  /** Public seed and registry, when the caller has already loaded them. */
  publicSeed?: Collections;
  publicLifecycle?: LifecycleRegistry;
};

/** Resolve and check the corpus directory location (no reads of its content). */
export function resolveCorpusDir(opts: Pick<LoadOptions, "dir" | "repoRoot">): { dir: string; inRepository: boolean; inFixtureDir: boolean } {
  const raw = opts.dir ?? process.env[PRIVATE_CORPUS_ENV];
  if (raw === undefined || raw === "") throw new PrivateCorpusError("private_corpus_not_configured", [`${PRIVATE_CORPUS_ENV} is not set`]);
  if (!path.isAbsolute(raw)) throw new PrivateCorpusError("private_corpus_path_not_absolute", [`corpus directory must be an absolute path: ${raw}`]);
  let dir: string;
  try {
    dir = realpathSync.native(raw);
  } catch {
    throw new PrivateCorpusError("private_corpus_missing_file", [`corpus directory does not exist: ${raw}`]);
  }
  const roots = repositoryRoots(opts.repoRoot);
  const inRepository = isWithin(dir, roots.workTree) || isWithin(dir, roots.mainCheckout) || isWithin(dir, realpathSync.native(opts.repoRoot));
  const inFixtureDir = isWithin(dir, path.join(roots.workTree, SYNTHETIC_FIXTURE_DIR));
  return { dir, inRepository, inFixtureDir };
}

/**
 * Load and validate a private corpus. Throws PrivateCorpusError listing every problem found.
 * See the file header for the layout; contract section 3 for the rules.
 */
export function loadPrivateCorpus(opts: LoadOptions): PrivateCorpus {
  const { dir, inRepository, inFixtureDir } = resolveCorpusDir(opts);
  const fixtureAllowed = opts.allowSyntheticFixture === true && inFixtureDir;
  if (inRepository && !fixtureAllowed)
    throw new PrivateCorpusError("private_corpus_inside_repository", [
      `corpus directory ${dir} resolves inside the repository; restricted material must be stored outside it`,
    ]);

  // Every entry of the directory: no symlinks, nothing resolving outside it.
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (lstatSync(p).isSymbolicLink()) throw new PrivateCorpusError("private_corpus_symlink", [`${name} in the corpus directory is a symlink`]);
    if (!isWithin(realpathSync.native(p), dir)) throw new PrivateCorpusError("private_corpus_escape", [`${name} resolves outside the corpus directory`]);
  }
  const need = (name: string) => {
    const p = path.join(dir, name);
    try {
      if (!lstatSync(p).isFile()) throw new Error("not a file");
    } catch {
      throw new PrivateCorpusError("private_corpus_missing_file", [`${name} is missing from the corpus directory`]);
    }
    return p;
  };

  const problems: string[] = [];
  const warnings: string[] = [];
  const corpusDoc = readJson(need("corpus.json"), problems);
  const rightsDoc = readJson(need("rights.json"), problems);
  const reviewDoc = readJson(need("review.json"), problems);
  let lifecycleDoc: unknown = { schema: LIFECYCLE_SCHEMA, entries: [] };
  try {
    if (lstatSync(path.join(dir, "lifecycle.json")).isFile()) lifecycleDoc = readJson(path.join(dir, "lifecycle.json"), problems);
  } catch {
    /* lifecycle.json is optional */
  }
  if (problems.length) throw new PrivateCorpusError("private_corpus_invalid", problems);

  const bad = (p: string) => problems.push(p);
  if (!isObj(corpusDoc) || corpusDoc.schema !== PRIVATE_CORPUS_SCHEMA) bad(`corpus.json schema must be ${PRIVATE_CORPUS_SCHEMA}`);
  if (!isObj(rightsDoc) || rightsDoc.schema !== PRIVATE_RIGHTS_SCHEMA) bad(`rights.json schema must be ${PRIVATE_RIGHTS_SCHEMA}`);
  if (!isObj(reviewDoc) || reviewDoc.schema !== PRIVATE_REVIEW_SCHEMA) bad(`review.json schema must be ${PRIVATE_REVIEW_SCHEMA}`);
  if (!isObj(lifecycleDoc) || lifecycleDoc.schema !== LIFECYCLE_SCHEMA || !Array.isArray(lifecycleDoc.entries)) bad(`lifecycle.json schema must be ${LIFECYCLE_SCHEMA} with an entries list`);
  if (problems.length) throw new PrivateCorpusError("private_corpus_invalid", problems);
  const cDoc = corpusDoc as Record<string, unknown>;
  const rDoc = rightsDoc as Record<string, unknown>;
  const vDoc = reviewDoc as Record<string, unknown>;
  const lifecycle = lifecycleDoc as unknown as LifecycleRegistry;
  if (typeof cDoc.corpusId !== "string" || !cDoc.corpusId) bad("corpus.json names a corpusId");
  if (!isObj(cDoc.collections)) bad("corpus.json collections is not an object");
  if (!isObj(rDoc.public) || !isObj(rDoc.private)) bad("rights.json needs public and private objects");
  if (!isObj(vDoc.records)) bad("review.json needs a records object");
  if (problems.length) throw new PrivateCorpusError("private_corpus_invalid", problems);

  const publicSeed = opts.publicSeed ?? loadPublicSeed(opts.repoRoot);
  const publicLifecycle = opts.publicLifecycle ?? loadLifecycleRegistry(opts.repoRoot);
  const publicIds = new Map<string, string>();
  for (const k of COLLECTION_KEYS) for (const r of publicSeed[k] ?? []) publicIds.set(r.id, k);
  const publicRetired = new Set(publicLifecycle.entries.flatMap(retiredIds));

  // Records.
  const collections: Collections = {};
  const privateIds = new Map<string, string>();
  for (const [key, rows] of Object.entries(cDoc.collections as Record<string, unknown>)) {
    if (!COLLECTION_KEYS.includes(key)) {
      bad(`corpus.json names unknown collection ${key}`);
      continue;
    }
    if ((PUBLIC_LOOKUP_COLLECTIONS as readonly string[]).includes(key)) {
      bad(`${key} is a public lookup collection; the private corpus cannot add to it`);
      continue;
    }
    if (!Array.isArray(rows)) {
      bad(`corpus.json collection ${key} is not a list`);
      continue;
    }
    const list: ReleaseRecord[] = [];
    for (const r of rows) {
      if (!isObj(r) || typeof r.id !== "string" || !r.id) {
        bad(`${key}: a record has no string id`);
        continue;
      }
      const id = r.id;
      const prefix = PRIVATE_ID_PREFIX[key];
      if (!id.startsWith(prefix) || !ID_BODY.test(id.slice(prefix.length))) bad(`${key}/${id}: id does not match the collection's id grammar ${prefix}<lowercase-words>`);
      if (publicIds.has(id)) bad(`${key}/${id}: id collides with public ${publicIds.get(id)}/${id}`);
      if (publicRetired.has(id)) bad(`${key}/${id}: id is retired in the public lifecycle registry and is never reused`);
      if (privateIds.has(id)) bad(`${key}/${id}: id is already used by private ${privateIds.get(id)}/${id}`);
      privateIds.set(id, key);
      list.push(r as ReleaseRecord);
    }
    collections[key] = list.sort((a, b) => lex(a.id, b.id));
  }

  // Lifecycle: private entries name private ids (a name disambiguation may also name public organizations).
  const privateRetired = new Map<string, string>();
  lifecycle.entries.forEach((e: LifecycleEntry, i) => {
    if (!(ENTRY_KINDS as readonly string[]).includes(e.kind)) return;
    const named = lifecycleIds(e);
    if (e.kind === "name_disambiguation") {
      if (!named.some((id) => privateIds.has(id))) bad(`lifecycle.json entry ${i}: a private name disambiguation names at least one private organization`);
    } else
      for (const id of named)
        if (publicIds.has(id) || publicRetired.has(id)) bad(`lifecycle.json entry ${i}: names ${e.collection}/${id}, which is a public id`);
    for (const id of retiredIds(e)) {
      privateRetired.set(id, e.collection);
      const prefix = PRIVATE_ID_PREFIX[e.collection];
      if (!prefix || !id.startsWith(prefix) || !ID_BODY.test(id.slice(prefix.length))) bad(`lifecycle.json entry ${i}: retired id ${e.collection}/${id} does not match the collection's id grammar`);
      if (privateIds.has(id)) bad(`lifecycle.json entry ${i}: ${e.collection}/${id} is retired but still present`);
    }
  });
  const merged: Collections = {};
  for (const k of COLLECTION_KEYS) merged[k] = [...(publicSeed[k] ?? []), ...(collections[k] ?? [])];
  const lifeCheck = validateLifecycleRegistry(lifecycle, presentIdsOf(merged));
  for (const e of lifeCheck.errors) bad(`lifecycle.json entry ${e.entry}: ${e.problem}`);
  for (const p of lifeCheck.pending) warnings.push(`lifecycle.json entry ${p.entry}: ${p.problem}`);

  // Rights.
  const rightsPrivate: Record<string, RightsAssignment> = {};
  const rightsPublic: Record<string, RightsAssignment> = {};
  for (const [k, v] of Object.entries(rDoc.private as Record<string, unknown>)) {
    const [collection, id] = splitKey(k);
    if (!(privateIds.get(id) === collection || privateRetired.get(id) === collection)) {
      bad(`rights.json private ${k}: no private record or retired private id has this key`);
      continue;
    }
    const r = checkRights(`rights.json private ${k}`, v, collection, problems);
    if (r && r.category === "open") bad(`rights.json private ${k}: a private record cannot be open (open material belongs in the public seed)`);
    // A field rule must cover a field of the record as written; a rule that matches nothing would let the field ship.
    if (r?.fieldCategories) {
      const row = privateIds.get(id) === collection ? collections[collection]?.find((x) => x.id === id) : undefined;
      const paths = row ? leaves(row).map((l) => l.path) : [];
      // A retired id keeps the rights it had; with no record left, its field rules have nothing to ship.
      if (row) for (const p of Object.keys(r.fieldCategories)) if (!paths.some((x) => pathCovers(p, x))) bad(`rights.json private ${k}: field rule ${JSON.stringify(p)} covers no field of the record`);
    }
    if (r) rightsPrivate[k] = r;
  }
  for (const [k, v] of Object.entries(rDoc.public as Record<string, unknown>)) {
    const [collection, id] = splitKey(k);
    if (publicIds.get(id) !== collection) {
      bad(`rights.json public ${k}: no public record has this key`);
      continue;
    }
    const r = checkRights(`rights.json public ${k}`, v, collection, problems);
    if (!r) continue;
    if (r.category !== "open") bad(`rights.json public ${k}: a public record is open; an annotation can add ipBasis or sourceTerms but never narrow it`);
    if (r.fieldCategories !== undefined) bad(`rights.json public ${k}: a public record takes no field rules`);
    if (r.sourceTerms !== undefined && r.sourceTerms !== "public_web" && r.sourceTerms !== "not_assessed")
      bad(`rights.json public ${k}: a public source is published openly; its sourceTerms can only be public_web or not_assessed`);
    rightsPublic[k] = r;
  }
  for (const [id, c] of privateIds) if (!rightsPrivate[recordKey(c, id)]) bad(`${c}/${id}: no rights.json private entry`);
  for (const [id, c] of privateRetired) if (!rightsPrivate[recordKey(c, id)]) bad(`lifecycle: retired ${c}/${id} has no rights.json private entry`);

  // Review.
  const review: Record<string, PrivateReview> = {};
  for (const [k, v] of Object.entries(vDoc.records as Record<string, unknown>)) {
    const [collection, id] = splitKey(k);
    if (privateIds.get(id) !== collection) {
      bad(`review.json ${k}: no private record has this key`);
      continue;
    }
    const r = checkReview(`review.json ${k}`, v, problems);
    if (r) review[k] = r;
  }
  for (const [id, c] of privateIds) if (!review[recordKey(c, id)]) bad(`${c}/${id}: no review.json entry`);

  // References from private records resolve to a public or private record of the right collection.
  const present = new Map<string, string>([...publicIds, ...privateIds]);
  for (const [key, rows] of Object.entries(collections))
    for (const r of rows) {
      let refs: ReturnType<typeof recordReferences>;
      try {
        refs = recordReferences(key, r);
      } catch (e) {
        bad(`${key}/${r.id}: record shape cannot be read for references (${(e as Error).message})`);
        continue;
      }
      for (const ref of refs)
        if (present.get(ref.id) !== ref.collection) bad(`${key}/${r.id}: ${ref.field} names ${ref.id}, which is not a public or private ${ref.collection} record`);
    }

  if (problems.length) throw new PrivateCorpusError("private_corpus_invalid", problems);

  const synthetic = [...privateIds.keys(), ...privateRetired.keys()].every(isSyntheticId);
  if (inRepository && !synthetic)
    throw new PrivateCorpusError("private_corpus_inside_repository", [
      "a corpus under tests/fixtures/distribution/ is accepted only when every private id is synthetic",
    ]);
  return {
    dir,
    corpusId: cDoc.corpusId as string,
    collections,
    rights: { public: rightsPublic, private: rightsPrivate },
    review,
    lifecycle,
    synthetic,
    warnings,
  };
}

function splitKey(k: string): [string, string] {
  const i = k.indexOf("/");
  return i < 0 ? [k, ""] : [k.slice(0, i), k.slice(i + 1)];
}

/** Every id a lifecycle entry names. */
export function lifecycleIds(e: LifecycleEntry): string[] {
  switch (e.kind) {
    case "withdrawn":
    case "corrected":
    case "development":
      return [e.id];
    case "merged":
      return [...e.fromIds, e.toId];
    case "split":
      return [e.fromId, ...e.toIds];
    case "name_disambiguation":
      return [...e.ids];
  }
}

/** One record of the merged corpus with its rights and review. */
export type MergedRecord = {
  collection: string;
  record: ReleaseRecord;
  origin: "public" | "private";
  rights: RightsAssignment;
  /** null for public records (treated as approved). */
  review: PrivateReview | null;
};

export type MergedCorpus = {
  publicSeed: Collections;
  publicLifecycle: LifecycleRegistry;
  private: PrivateCorpus | null;
  /** Keyed by record id (ids are unique across collections). */
  records: Map<string, MergedRecord>;
  /** Rights of retired private ids, keyed by id. */
  retiredRights: Map<string, { collection: string; rights: RightsAssignment }>;
};

const PUBLIC_DEFAULT_RIGHTS: RightsAssignment = { category: "open", ipBasis: "not_assessed" };

/** Merge the public seed with an optional private corpus. Public records keep their rows unchanged. */
export function mergeCorpus(publicSeed: Collections, publicLifecycle: LifecycleRegistry, priv: PrivateCorpus | null): MergedCorpus {
  const records = new Map<string, MergedRecord>();
  for (const k of COLLECTION_KEYS)
    for (const record of publicSeed[k] ?? []) {
      const ann = priv?.rights.public[recordKey(k, record.id)];
      const rights: RightsAssignment = ann ? { category: "open", ipBasis: ann.ipBasis, ...(ann.sourceTerms ? { sourceTerms: ann.sourceTerms } : {}) } : PUBLIC_DEFAULT_RIGHTS;
      records.set(record.id, { collection: k, record, origin: "public", rights, review: null });
    }
  const retiredRights = new Map<string, { collection: string; rights: RightsAssignment }>();
  if (priv) {
    for (const [k, rows] of Object.entries(priv.collections))
      for (const record of rows) {
        if (records.has(record.id)) throw new Error(`merge: id collision on ${k}/${record.id}`);
        records.set(record.id, { collection: k, record, origin: "private", rights: priv.rights.private[recordKey(k, record.id)], review: priv.review[recordKey(k, record.id)] });
      }
    for (const e of priv.lifecycle.entries)
      for (const id of retiredIds(e)) retiredRights.set(id, { collection: e.collection, rights: priv.rights.private[recordKey(e.collection, id)] });
  }
  return { publicSeed, publicLifecycle, private: priv, records, retiredRights };
}

/** Category of a record, failing closed on an unknown value. */
export function recordCategory(m: MergedRecord): DistributionCategory {
  if (!isCategory(m.rights?.category)) throw new Error(`unknown distribution category on ${m.collection} record`);
  return m.rights.category;
}
