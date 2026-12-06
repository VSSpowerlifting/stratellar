/**
 * Distribution packages (contract section 6): build, write and verify.
 *
 * A package is a directory of deterministic JSON files built from one projection:
 *
 *   manifest.json             schema stratellar-package/1 (see ManifestKeys below)
 *   records/<collection>.json projected records of each collection in scope, sorted by id, each with _rights
 *   graph.json                the projection's intelligence graph
 *   lifecycle.json            the projected lifecycle entries
 *   record-index.json         { <collection>: { <id>: recordDigest } } over the records without _rights
 *   changes.json              only when the spec names a previous package
 *
 * Every file is written with stableJson (keys sorted in UTF-16 code unit order, two-space indent,
 * trailing newline). Nothing here reads the clock. The manifest carries counts of included
 * material only; it never states how much was withheld.
 */
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  CATEGORY_AUDIENCES,
  CATEGORY_LICENCE,
  IP_BASES,
  isCategory,
  LICENCE_REFS,
  PACKAGE_AUDIENCES,
  SOURCE_TERMS,
  type DistributionCategory,
  type PackageScope,
  type RightsAssignment,
} from "../distribution-contract";
import { MANIFEST_VERSION } from "../dataset-manifest";
import { envelopeDigestOf } from "../intelligence-digests";
import { INTELLIGENCE_GRAPH_SCHEMA, type IntelligenceGraph } from "../intelligence-graph";
import { LIFECYCLE_SCHEMA, type LifecycleEntry } from "../lifecycle";
import { RECORD_INDEX_VERSION, recordDigest, sha256 } from "../record-index";
import { buildReleaseIndex, COLLECTION_KEYS, type ReleaseRecord } from "../release-changes";
import { lifecycleIds, type MergedCorpus } from "./corpus";
import { guardOutputDir, PACKAGE_MANIFEST_SCHEMA, writeDirectoryAtomically, type OutputGuardOptions } from "./fs-guard";
import { graphDigestOf, projectGraph } from "./graph-projection";
import { assertNoLeak, collectionDigestOf, normalizeScope, projectCorpus, projectionDigestOf, scopeDigestOf, type NormalizedScope, type Projection } from "./projection";

export { PACKAGE_MANIFEST_SCHEMA };
export const PACKAGE_SPEC_SCHEMA = "stratellar-package-spec/1";

export type PackageSpec = {
  schema: typeof PACKAGE_SPEC_SCHEMA;
  packageId: string;
  /** Opaque code for the recipient; never a name. */
  recipientRef: string;
  /** Opaque code for the written agreement. */
  agreementRef: string;
  releasedOn: string;
  packageVersion: string;
  scope: PackageScope;
  previousPackage?: { packageId: string; projectionDigest: string };
};

export class PackageError extends Error {
  constructor(message: string) {
    super(`package: ${message}`);
    this.name = "PackageError";
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);
const lex = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const OPAQUE_REF = /^[a-z0-9][a-z0-9-]{0,63}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SEMVER = /^\d+\.\d+\.\d+$/;
const HEX64 = /^[0-9a-f]{64}$/;

/** Validate a package spec. Throws PackageError naming the first problem. */
export function validatePackageSpec(raw: unknown): PackageSpec {
  if (!isObj(raw)) throw new PackageError("spec is not an object");
  const allowed = ["schema", "packageId", "recipientRef", "agreementRef", "releasedOn", "packageVersion", "scope", "previousPackage"];
  for (const k of Object.keys(raw)) if (!allowed.includes(k)) throw new PackageError(`unknown spec key ${k}`);
  if (raw.schema !== PACKAGE_SPEC_SCHEMA) throw new PackageError(`spec schema must be ${PACKAGE_SPEC_SCHEMA}`);
  for (const k of ["packageId", "recipientRef", "agreementRef"] as const)
    if (typeof raw[k] !== "string" || !OPAQUE_REF.test(raw[k] as string)) throw new PackageError(`${k} must be an opaque lowercase code`);
  if (!(raw.packageId as string).startsWith("pkg-")) throw new PackageError("packageId must start with pkg-");
  if (typeof raw.releasedOn !== "string" || !DATE.test(raw.releasedOn) || Number.isNaN(Date.parse(`${raw.releasedOn}T00:00:00Z`)))
    throw new PackageError("releasedOn must be a YYYY-MM-DD date");
  if (typeof raw.packageVersion !== "string" || !SEMVER.test(raw.packageVersion)) throw new PackageError("packageVersion must be MAJOR.MINOR.PATCH");
  if (!isObj(raw.scope)) throw new PackageError("scope must be an object");
  if (raw.previousPackage !== undefined) {
    const p = raw.previousPackage;
    if (!isObj(p) || Object.keys(p).sort().join(",") !== "packageId,projectionDigest") throw new PackageError("previousPackage must hold exactly packageId and projectionDigest");
    if (typeof p.packageId !== "string" || !OPAQUE_REF.test(p.packageId)) throw new PackageError("previousPackage.packageId must be an opaque code");
    if (typeof p.projectionDigest !== "string" || !HEX64.test(p.projectionDigest)) throw new PackageError("previousPackage.projectionDigest must be a sha256 hex digest");
    if (p.packageId === raw.packageId) throw new PackageError("previousPackage names this package");
  }
  return raw as unknown as PackageSpec;
}

/** Two-space JSON with object keys sorted in UTF-16 code unit order at every depth, plus a trailing newline. */
export function stableJson(value: unknown): string {
  const write = (v: unknown, indent: string): string => {
    if (v === null || typeof v !== "object") return JSON.stringify(v) ?? "null";
    const inner = `${indent}  `;
    if (Array.isArray(v)) {
      if (!v.length) return "[]";
      return `[\n${v.map((x) => inner + (x === undefined ? "null" : write(x, inner))).join(",\n")}\n${indent}]`;
    }
    const o = v as Record<string, unknown>;
    const keys = Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort();
    if (!keys.length) return "{}";
    return `{\n${keys.map((k) => `${inner}${JSON.stringify(k)}: ${write(o[k], inner)}`).join(",\n")}\n${indent}}`;
  };
  return `${write(value, "")}\n`;
}

type RightsLabel = { category: DistributionCategory; ipBasis: string; sourceTerms?: string };
const rightsLabel = (r: RightsAssignment): RightsLabel => ({ category: r.category, ipBasis: r.ipBasis, ...(r.sourceTerms ? { sourceTerms: r.sourceTerms } : {}) });

/** Static statements per audience. They never depend on what was withheld. */
export const COVERAGE_LIMITATIONS: Record<(typeof PACKAGE_AUDIENCES)[number], string[]> = {
  public: [
    "Every record in this package is open material that the public API also serves, with the same record digest.",
    "The package is a selection made by its scope. References to records outside the selection are listed in externalReferences and resolve from the public API.",
  ],
  evaluation: [
    "The package is a selection made by its scope and by each record's distribution category. It is not a complete account of any subject.",
    "Material not cleared for this audience is left out without a count or a placeholder. A field missing from a record may have been left out for this reason.",
    "References to records outside the selection are listed in externalReferences. A public id resolves from the public API; any other id is outside this package's scope and is not supplied with it.",
  ],
  licensee: [
    "The package is a selection made by its scope and by each record's distribution category. It is not a complete account of any subject.",
    "Material not cleared for this audience is left out without a count or a placeholder. A field missing from a record may have been left out for this reason.",
    "References to records outside the selection are listed in externalReferences. A public id resolves from the public API; any other id is outside this package's scope and is not supplied with it.",
  ],
};

export type PackageManifest = {
  schema: typeof PACKAGE_MANIFEST_SCHEMA;
  packageId: string;
  packageVersion: string;
  releasedOn: string;
  recipientRef: string;
  agreementRef: string;
  audience: string;
  categories: DistributionCategory[];
  scope: NormalizedScope;
  rights: {
    categories: Record<string, { licenceRef: string | null; audiences: string[] }>;
    ipBasisCounts: Record<string, number>;
    sourceTermsCounts: Record<string, number>;
  };
  release: { publicCorpusDigest: string; publicManifestVersion: string; recordIndexVersion: string; graphSchema: string };
  coverage: { collections: Record<string, { records: number }>; limitations: string[] };
  externalReferences: Record<string, string[]>;
  lifecycle: { entries: number; previousPackage: { packageId: string; projectionDigest: string } | null };
  projectionDigest: string;
  graphDigest: string;
  files: Record<string, { sha256: string; bytes: number; rows?: number }>;
};

/** Allowed keys at each level of the manifest; verifyPackage rejects anything else. */
const MANIFEST_KEYS = {
  top: [
    "schema", "packageId", "packageVersion", "releasedOn", "recipientRef", "agreementRef", "audience", "categories", "scope",
    "rights", "release", "coverage", "externalReferences", "lifecycle", "projectionDigest", "graphDigest", "files",
  ],
  scope: ["audience", "categories", "collections", "materialIds", "jurisdictionCodes"],
  rights: ["categories", "ipBasisCounts", "sourceTermsCounts"],
  rightsCategory: ["licenceRef", "audiences"],
  release: ["publicCorpusDigest", "publicManifestVersion", "recordIndexVersion", "graphSchema"],
  coverage: ["collections", "limitations"],
  coverageCollection: ["records"],
  lifecycle: ["entries", "previousPackage"],
  previousPackage: ["packageId", "projectionDigest"],
  file: ["sha256", "bytes", "rows"],
};

export type PreviousPackage = {
  dir: string;
  manifest: PackageManifest;
  recordIndex: Record<string, Record<string, string>>;
  lifecycle: LifecycleEntry[];
};

/** Read and verify a previously built package, for changes.json. */
export function readPreviousPackage(dir: string): PreviousPackage {
  const v = verifyPackage(dir);
  if (!v.ok) throw new PackageError(`previous package at ${dir} does not verify: ${v.errors.join("; ")}`);
  const read = (f: string) => JSON.parse(readFileSync(path.join(dir, f), "utf8"));
  return { dir, manifest: read("manifest.json"), recordIndex: read("record-index.json"), lifecycle: read("lifecycle.json").entries };
}

export type BuiltPackage = {
  files: Map<string, string>;
  manifest: PackageManifest;
  manifestJson: string;
  /** sha256 of manifest.json's bytes: printed by the builder and recorded by the operator. */
  manifestDigest: string;
  projection: Projection;
};

const byteLength = (s: string) => Buffer.byteLength(s, "utf8");

/** Build a package in memory. Pure: no filesystem writes, no clock reads. */
export function buildPackage(opts: { merged: MergedCorpus; spec: PackageSpec; previous?: PreviousPackage | null }): BuiltPackage {
  const spec = validatePackageSpec(opts.spec);
  const previous = opts.previous ?? null;
  if (!!spec.previousPackage !== !!previous) throw new PackageError("a previous package directory is required exactly when the spec names previousPackage");
  if (previous && spec.previousPackage) {
    if (previous.manifest.packageId !== spec.previousPackage.packageId) throw new PackageError("previous package id does not match the spec");
    if (previous.manifest.projectionDigest !== spec.previousPackage.projectionDigest) throw new PackageError("previous package projectionDigest does not match the spec");
    if (previous.manifest.audience !== spec.scope.audience) throw new PackageError("previous package was built for a different audience");
    // changes.json names ids from the previous package: it must be this recipient's own, under the same agreement.
    if (previous.manifest.recipientRef !== spec.recipientRef) throw new PackageError("previous package was built for a different recipient");
    if (previous.manifest.agreementRef !== spec.agreementRef) throw new PackageError("previous package was built under a different agreement");
  }

  const projection = projectCorpus(opts.merged, spec.scope);
  const graph = projectGraph(projection);
  const scope = projection.scope;
  const files = new Map<string, string>();
  const objects: [string, unknown][] = [];
  const fileMeta: PackageManifest["files"] = {};
  const put = (rel: string, value: unknown, rows?: number) => {
    const text = stableJson(value);
    files.set(rel, text);
    objects.push([rel, value]);
    fileMeta[rel] = { sha256: sha256(text), bytes: byteLength(text), ...(rows === undefined ? {} : { rows }) };
  };

  const recordIndex: Record<string, Record<string, string>> = {};
  const ipBasisCounts: Record<string, number> = {};
  const sourceTermsCounts: Record<string, number> = {};
  const coverageCollections: Record<string, { records: number }> = {};
  for (const k of scope.collections) {
    const rows = [...projection.collections[k]].sort((a, b) => lex(a.id, b.id));
    recordIndex[k] = Object.fromEntries(rows.map((r) => [r.id, recordDigest(r)]));
    coverageCollections[k] = { records: rows.length };
    const withRights = rows.map((r) => {
      const rights = projection.rights.get(r.id)!;
      ipBasisCounts[rights.ipBasis] = (ipBasisCounts[rights.ipBasis] ?? 0) + 1;
      if (k === "sources" && rights.sourceTerms) sourceTermsCounts[rights.sourceTerms] = (sourceTermsCounts[rights.sourceTerms] ?? 0) + 1;
      return { ...r, _rights: rightsLabel(rights) };
    });
    put(`records/${k}.json`, withRights, withRights.length);
  }
  put("graph.json", graph);
  put("lifecycle.json", { schema: LIFECYCLE_SCHEMA, entries: projection.lifecycle }, projection.lifecycle.length);
  put("record-index.json", recordIndex);
  if (previous && spec.previousPackage) put("changes.json", changesAgainst(previous, recordIndex, projection.lifecycle, spec.previousPackage));

  const publicCorpusDigest = buildReleaseIndex(
    { collections: opts.merged.publicSeed },
    { indexVersion: RECORD_INDEX_VERSION, corpusVersion: "", releasedOn: spec.releasedOn },
  ).corpusDigest;
  const manifest: PackageManifest = {
    schema: PACKAGE_MANIFEST_SCHEMA,
    packageId: spec.packageId,
    packageVersion: spec.packageVersion,
    releasedOn: spec.releasedOn,
    recipientRef: spec.recipientRef,
    agreementRef: spec.agreementRef,
    audience: scope.audience,
    categories: scope.categories,
    scope,
    rights: {
      categories: Object.fromEntries(
        scope.categories.map((c) => [c, { licenceRef: CATEGORY_LICENCE[c], audiences: CATEGORY_AUDIENCES[c].filter((a) => (PACKAGE_AUDIENCES as readonly string[]).includes(a)) }]),
      ),
      ipBasisCounts,
      sourceTermsCounts,
    },
    release: { publicCorpusDigest, publicManifestVersion: MANIFEST_VERSION, recordIndexVersion: RECORD_INDEX_VERSION, graphSchema: INTELLIGENCE_GRAPH_SCHEMA },
    coverage: { collections: coverageCollections, limitations: COVERAGE_LIMITATIONS[scope.audience] },
    externalReferences: projection.externalReferences,
    lifecycle: { entries: projection.lifecycle.length, previousPackage: spec.previousPackage ?? null },
    projectionDigest: projection.digests.projectionDigest,
    graphDigest: graph.graphDigest,
    files: fileMeta,
  };

  // Leak sweep over everything written, including the manifest.
  for (const [rel, value] of objects) assertNoLeak(value, projection.operator.forbidden, rel);
  assertNoLeak(manifest, projection.operator.forbidden, "manifest.json");

  const manifestJson = stableJson(manifest);
  files.set("manifest.json", manifestJson);
  return { files, manifest, manifestJson, manifestDigest: sha256(manifestJson), projection };
}

function changesAgainst(
  previous: PreviousPackage,
  recordIndex: Record<string, Record<string, string>>,
  lifecycle: readonly LifecycleEntry[],
  previousRef: { packageId: string; projectionDigest: string },
) {
  const reasonOf = (id: string) => {
    const kinds = lifecycle.filter((e) => lifecycleIds(e).includes(id)).map((e) => e.kind);
    return kinds.length ? [...new Set(kinds)].sort() : null;
  };
  const added: { collection: string; id: string }[] = [];
  const removed: { collection: string; id: string; lifecycle: string[] | null }[] = [];
  const modified: { collection: string; id: string; fromDigest: string; toDigest: string; lifecycle: string[] | null }[] = [];
  for (const k of COLLECTION_KEYS) {
    const before = previous.recordIndex[k] ?? {};
    const after = recordIndex[k] ?? {};
    for (const id of Object.keys(after).sort(lex)) {
      if (!(id in before)) added.push({ collection: k, id });
      else if (before[id] !== after[id]) modified.push({ collection: k, id, fromDigest: before[id], toDigest: after[id], lifecycle: reasonOf(id) });
    }
    for (const id of Object.keys(before).sort(lex)) if (!(id in after)) removed.push({ collection: k, id, lifecycle: reasonOf(id) });
  }
  return { schema: "stratellar-package-changes/1", previousPackage: previousRef, added, removed, modified };
}

/** Write a built package to `outDir` after the output guard. Returns the resolved directory. */
export function writePackage(outDir: string, built: BuiltPackage, guard: OutputGuardOptions): string {
  const resolved = guardOutputDir(outDir, guard);
  writeDirectoryAtomically(resolved, built.files);
  return resolved;
}

// --- Verification -----------------------------------------------------------------------

export type VerifyResult = { ok: boolean; errors: string[]; manifestDigest: string | null };

function listFiles(dir: string, rel = "", out: string[] = [], errors: string[] = []): string[] {
  for (const name of readdirSync(path.join(dir, rel)).sort(lex)) {
    const r = rel ? `${rel}/${name}` : name;
    const st = lstatSync(path.join(dir, r));
    if (st.isSymbolicLink()) errors.push(`${r} is a symlink`);
    else if (st.isDirectory()) listFiles(dir, r, out, errors);
    else if (st.isFile()) out.push(r);
    else errors.push(`${r} is not a regular file`);
  }
  return out;
}

function checkKeys(value: unknown, allowed: readonly string[], where: string, errors: string[], required: readonly string[] = allowed): value is Record<string, unknown> {
  if (!isObj(value)) {
    errors.push(`${where} is not an object`);
    return false;
  }
  for (const k of Object.keys(value)) if (!allowed.includes(k)) errors.push(`unknown manifest key ${where}.${k}`);
  for (const k of required) if (!(k in value)) errors.push(`missing manifest key ${where}.${k}`);
  return true;
}

/**
 * Verify a package directory: file inventory and digests, manifest keys, categories and licence
 * references, record rights, the record index, projectionDigest and graphDigest.
 */
/**
 * Verify a package directory. Every check recomputes from the files themselves, so a consistent
 * rewrite of the whole package (files, digests and manifest together) would still pass. Pass
 * `expectManifestDigest`, the digest the builder printed and the operator recorded at delivery, to
 * bind the package to what was delivered: it is the trust anchor.
 */
export function verifyPackage(dir: string, opts: { expectManifestDigest?: string } = {}): VerifyResult {
  const errors: string[] = [];
  let manifestText: string;
  try {
    if (lstatSync(dir).isSymbolicLink()) return { ok: false, errors: ["package directory is a symlink"], manifestDigest: null };
    manifestText = readFileSync(path.join(dir, "manifest.json"), "utf8");
  } catch {
    return { ok: false, errors: ["manifest.json is missing or unreadable"], manifestDigest: null };
  }
  const manifestDigest = sha256(manifestText);
  if (opts.expectManifestDigest !== undefined && opts.expectManifestDigest !== manifestDigest)
    errors.push("manifest.json digest does not match the digest recorded at delivery");
  let m: Record<string, unknown>;
  try {
    m = JSON.parse(manifestText);
  } catch {
    return { ok: false, errors: ["manifest.json is not JSON"], manifestDigest };
  }
  if (!checkKeys(m, MANIFEST_KEYS.top, "manifest", errors)) return { ok: false, errors, manifestDigest };
  if (m.schema !== PACKAGE_MANIFEST_SCHEMA) errors.push(`manifest schema must be ${PACKAGE_MANIFEST_SCHEMA}`);

  // Scope and categories.
  let scope: NormalizedScope | null = null;
  if (checkKeys(m.scope, MANIFEST_KEYS.scope, "manifest.scope", errors, ["audience", "categories", "collections"])) {
    try {
      const s = m.scope as unknown as PackageScope;
      const normalized = normalizeScope(s, { materialIds: new Set(s.materialIds ?? []), jurisdictionCodes: new Set(s.jurisdictionCodes ?? []) });
      if (stableJson(normalized) !== stableJson(s)) errors.push("manifest.scope is not in normalized form");
      scope = normalized;
    } catch (e) {
      errors.push(`manifest.scope: ${(e as Error).message}`);
    }
  }
  if (scope) {
    if (m.audience !== scope.audience) errors.push("manifest.audience differs from manifest.scope.audience");
    if (stableJson(m.categories) !== stableJson(scope.categories)) errors.push("manifest.categories differ from manifest.scope.categories");
  }
  const categories = Array.isArray(m.categories) ? (m.categories as unknown[]) : [];
  for (const c of categories) if (!isCategory(c) || c === "private_ip") errors.push(`unknown or unpackageable category ${JSON.stringify(c)}`);

  if (checkKeys(m.rights, MANIFEST_KEYS.rights, "manifest.rights", errors)) {
    const rc = (m.rights as Record<string, unknown>).categories;
    if (isObj(rc)) {
      if (Object.keys(rc).sort().join(",") !== [...categories].map(String).sort().join(",")) errors.push("manifest.rights.categories must name exactly the package categories");
      for (const [c, v] of Object.entries(rc)) {
        if (!checkKeys(v, MANIFEST_KEYS.rightsCategory, `manifest.rights.categories.${c}`, errors)) continue;
        if (!isCategory(c)) {
          errors.push(`unknown category ${JSON.stringify(c)} in manifest.rights`);
          continue;
        }
        const ref = (v as Record<string, unknown>).licenceRef;
        if (typeof ref !== "string" || !(LICENCE_REFS as readonly string[]).includes(ref)) errors.push(`unknown licence ref for ${c}`);
        else if (ref !== CATEGORY_LICENCE[c]) errors.push(`licence ref for ${c} does not match the distribution contract`);
        const want = CATEGORY_AUDIENCES[c].filter((a) => (PACKAGE_AUDIENCES as readonly string[]).includes(a));
        if (stableJson((v as Record<string, unknown>).audiences) !== stableJson(want)) errors.push(`audiences for ${c} do not match the distribution contract`);
      }
    } else errors.push("manifest.rights.categories is not an object");
  }
  if (checkKeys(m.release, MANIFEST_KEYS.release, "manifest.release", errors)) {
    const r = m.release as Record<string, unknown>;
    if (r.graphSchema !== INTELLIGENCE_GRAPH_SCHEMA) errors.push("manifest.release.graphSchema is not the graph schema this verifier knows");
    if (typeof r.publicCorpusDigest !== "string" || !HEX64.test(r.publicCorpusDigest)) errors.push("manifest.release.publicCorpusDigest is not a sha256 digest");
  }
  if (checkKeys(m.coverage, MANIFEST_KEYS.coverage, "manifest.coverage", errors)) {
    const cc = (m.coverage as Record<string, unknown>).collections;
    if (isObj(cc)) for (const [k, v] of Object.entries(cc)) checkKeys(v, MANIFEST_KEYS.coverageCollection, `manifest.coverage.collections.${k}`, errors);
  }
  let previousPackage: unknown = null;
  if (checkKeys(m.lifecycle, MANIFEST_KEYS.lifecycle, "manifest.lifecycle", errors)) {
    previousPackage = (m.lifecycle as Record<string, unknown>).previousPackage;
    if (previousPackage !== null) checkKeys(previousPackage, MANIFEST_KEYS.previousPackage, "manifest.lifecycle.previousPackage", errors);
  }
  if (!isObj(m.externalReferences)) errors.push("manifest.externalReferences is not an object");
  else for (const k of Object.keys(m.externalReferences)) if (!COLLECTION_KEYS.includes(k)) errors.push(`unknown collection ${k} in manifest.externalReferences`);

  // File inventory.
  const fileMeta = isObj(m.files) ? (m.files as Record<string, unknown>) : {};
  if (!isObj(m.files)) errors.push("manifest.files is not an object");
  const expected = new Set<string>(["graph.json", "lifecycle.json", "record-index.json"]);
  for (const k of scope?.collections ?? []) expected.add(`records/${k}.json`);
  if (previousPackage !== null) expected.add("changes.json");
  const present = listFiles(dir, "", [], errors).filter((f) => f !== "manifest.json");
  for (const f of present) if (!expected.has(f)) errors.push(`unknown file ${f}`);
  for (const f of expected) if (!present.includes(f)) errors.push(`missing file ${f}`);
  for (const f of Object.keys(fileMeta)) if (!expected.has(f)) errors.push(`manifest.files lists unknown file ${f}`);
  const parsed = new Map<string, unknown>();
  for (const f of expected) {
    if (!present.includes(f)) continue;
    const meta = fileMeta[f];
    if (!checkKeys(meta, MANIFEST_KEYS.file, `manifest.files.${f}`, errors, ["sha256", "bytes"])) continue;
    const buf = readFileSync(path.join(dir, f));
    const text = buf.toString("utf8");
    const mm = meta as { sha256: unknown; bytes: unknown; rows?: unknown };
    if (mm.sha256 !== sha256(text)) errors.push(`sha256 mismatch for ${f}`);
    if (mm.bytes !== buf.length) errors.push(`byte count mismatch for ${f}`);
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch {
      errors.push(`${f} is not JSON`);
      continue;
    }
    parsed.set(f, value);
    const rows = Array.isArray(value) ? value.length : f === "lifecycle.json" && isObj(value) && Array.isArray(value.entries) ? value.entries.length : undefined;
    if (mm.rows !== rows) errors.push(`row count mismatch for ${f}`);
  }
  if (!scope) return { ok: false, errors, manifestDigest };

  // Records, rights and the record index.
  const byCollection: Record<string, ReleaseRecord[]> = Object.fromEntries(COLLECTION_KEYS.map((k) => [k, [] as ReleaseRecord[]]));
  const ids = new Set<string>();
  const ipCounts: Record<string, number> = {};
  const termsCounts: Record<string, number> = {};
  for (const k of scope.collections) {
    const rows = parsed.get(`records/${k}.json`);
    if (!Array.isArray(rows)) {
      if (parsed.has(`records/${k}.json`)) errors.push(`records/${k}.json is not an array`);
      continue;
    }
    let last = "";
    for (const row of rows) {
      if (!isObj(row) || typeof row.id !== "string") {
        errors.push(`records/${k}.json holds a row without an id`);
        continue;
      }
      if (row.id <= last) errors.push(`records/${k}.json is not sorted by id`);
      last = row.id;
      if (ids.has(row.id)) errors.push(`duplicate id in records/${k}.json`);
      ids.add(row.id);
      const { _rights, ...record } = row;
      if (!checkKeys(_rights, ["category", "ipBasis", "sourceTerms"], `_rights of ${k}/${row.id}`, errors, ["category", "ipBasis"])) continue;
      const r = _rights as Record<string, unknown>;
      if (!isCategory(r.category)) errors.push(`unknown category on ${k}/${row.id}`);
      else if (!scope.categories.includes(r.category)) errors.push(`${k}/${row.id} carries a category outside the package`);
      if (!(IP_BASES as readonly unknown[]).includes(r.ipBasis)) errors.push(`unknown ipBasis on ${k}/${row.id}`);
      if (r.sourceTerms !== undefined && (k !== "sources" || !(SOURCE_TERMS as readonly unknown[]).includes(r.sourceTerms))) errors.push(`invalid sourceTerms on ${k}/${row.id}`);
      if (scope.audience === "public" && stableJson(r) !== stableJson({ category: "open", ipBasis: "not_assessed" }))
        errors.push(`${k}/${row.id} carries a rights annotation the public audience does not receive`);
      ipCounts[String(r.ipBasis)] = (ipCounts[String(r.ipBasis)] ?? 0) + 1;
      if (k === "sources" && r.sourceTerms !== undefined) termsCounts[String(r.sourceTerms)] = (termsCounts[String(r.sourceTerms)] ?? 0) + 1;
      byCollection[k].push(record as ReleaseRecord);
    }
  }
  if (isObj(m.rights)) {
    const mr = m.rights as Record<string, unknown>;
    if (stableJson(mr.ipBasisCounts) !== stableJson(ipCounts)) errors.push("manifest.rights.ipBasisCounts do not match the records' _rights");
    if (stableJson(mr.sourceTermsCounts) !== stableJson(termsCounts)) errors.push("manifest.rights.sourceTermsCounts do not match the records' _rights");
  }
  const ri = parsed.get("record-index.json");
  if (isObj(ri)) {
    if (Object.keys(ri).sort().join(",") !== [...scope.collections].sort().join(",")) errors.push("record-index.json does not list exactly the collections in scope");
    for (const k of scope.collections) {
      const want = Object.fromEntries(byCollection[k].map((r) => [r.id, recordDigest(r)]));
      if (stableJson(want) !== stableJson(ri[k])) errors.push(`record-index.json does not match records/${k}.json`);
    }
  } else if (parsed.has("record-index.json")) errors.push("record-index.json is not an object");
  const cov = isObj(m.coverage) && isObj((m.coverage as Record<string, unknown>).collections) ? ((m.coverage as Record<string, unknown>).collections as Record<string, { records?: unknown }>) : {};
  for (const k of scope.collections) if (cov[k]?.records !== byCollection[k].length) errors.push(`coverage count mismatch for ${k}`);

  // projectionDigest.
  const scopeDigest = scopeDigestOf(scope);
  const digests = Object.fromEntries(COLLECTION_KEYS.map((k) => [k, collectionDigestOf(byCollection[k])]));
  if (m.projectionDigest !== projectionDigestOf(scope.audience, scopeDigest, digests)) errors.push("projectionDigest does not match the records");

  // Graph.
  const graph = parsed.get("graph.json") as IntelligenceGraph | undefined;
  if (graph && isObj(graph) && Array.isArray(graph.nodes) && Array.isArray(graph.edges)) {
    const recomputed = graphDigestOf(graph);
    if (graph.graphDigest !== recomputed) errors.push("graph.json graphDigest does not match its nodes and edges");
    if (m.graphDigest !== recomputed) errors.push("manifest graphDigest does not match graph.json");
    const { envelopeDigest, ...body } = graph;
    if (envelopeDigest !== envelopeDigestOf(body)) errors.push("graph.json envelopeDigest does not match");
    const recordById = new Map<string, ReleaseRecord>();
    for (const k of scope.collections) for (const r of byCollection[k]) recordById.set(r.id, r);
    const nodeKeys = new Set<string>();
    for (const n of graph.nodes) {
      nodeKeys.add(n.key);
      const r = recordById.get(n.id);
      if (!r) errors.push(`graph node ${n.key} has no record in the package`);
      else if (n.digest !== recordDigest(r)) errors.push(`graph node ${n.key} digest does not match its record`);
    }
    if (graph.nodes.length !== recordById.size) errors.push("graph node count differs from the package record count");
    const external = isObj(m.externalReferences) ? new Set(Object.values(m.externalReferences).flat() as string[]) : new Set<string>();
    for (const e of graph.edges) {
      if (!nodeKeys.has(e.from) || !nodeKeys.has(e.to)) errors.push(`graph edge ${e.id} has an endpoint outside the package`);
      for (const c of e.citations ?? []) if (!recordById.has(c.sourceId) && !external.has(c.sourceId)) errors.push(`graph edge ${e.id} cites a source neither in the package nor listed as external`);
    }
  } else if (parsed.has("graph.json")) errors.push("graph.json is not a graph");

  // Lifecycle.
  const lc = parsed.get("lifecycle.json");
  if (isObj(lc)) {
    if (lc.schema !== LIFECYCLE_SCHEMA) errors.push("lifecycle.json schema is not the lifecycle registry schema");
    const n = Array.isArray(lc.entries) ? lc.entries.length : -1;
    if (!isObj(m.lifecycle) || (m.lifecycle as Record<string, unknown>).entries !== n) errors.push("manifest lifecycle entry count does not match lifecycle.json");
  }

  // changes.json: names the manifest's previous package, and agrees with the current record index.
  const ch = parsed.get("changes.json");
  if (ch !== undefined) {
    if (!checkKeys(ch, ["schema", "previousPackage", "added", "removed", "modified"], "changes.json", errors)) return { ok: false, errors, manifestDigest };
    const c = ch as Record<string, unknown>;
    if (c.schema !== "stratellar-package-changes/1") errors.push("changes.json schema is not the changes schema");
    if (stableJson(c.previousPackage) !== stableJson(previousPackage)) errors.push("changes.json previousPackage differs from manifest.lifecycle.previousPackage");
    const index = isObj(ri) ? (ri as Record<string, Record<string, string>>) : {};
    const has = (k: unknown, id: unknown) => typeof k === "string" && typeof id === "string" && isObj(index[k]) && id in index[k];
    const list = (v: unknown) => (Array.isArray(v) ? (v as Record<string, unknown>[]) : (errors.push("changes.json lists are arrays"), []));
    for (const e of list(c.added)) if (!has(e?.collection, e?.id)) errors.push(`changes.json adds ${e?.collection}/${e?.id}, which the package does not carry`);
    for (const e of list(c.removed)) if (has(e?.collection, e?.id)) errors.push(`changes.json removes ${e?.collection}/${e?.id}, which the package still carries`);
    for (const e of list(c.modified))
      if (!has(e?.collection, e?.id) || index[e.collection as string][e.id as string] !== e.toDigest)
        errors.push(`changes.json modifies ${e?.collection}/${e?.id} to a digest the package does not carry`);
  }
  return { ok: errors.length === 0, errors, manifestDigest };
}
