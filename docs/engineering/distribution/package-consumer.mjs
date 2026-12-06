#!/usr/bin/env node
/**
 * Independent downstream consumer of Stratellar distribution packages. Plain Node ESM with only
 * `node:` built-ins and no import from the repository: it recomputes canonical JSON and SHA-256
 * itself, so any disagreement with the publisher shows up as a failure here.
 *
 *   node docs/engineering/distribution/package-consumer.mjs <packageDir> [<nextPackageDir>] [--expect-manifest-digest <sha256>]
 *
 * A package directory holds manifest.json, records/<collection>.json, graph.json, lifecycle.json,
 * record-index.json and, for a later version, changes.json. The report has one section per check:
 *
 *   accepted    the manifest schema, categories, licence references and audience are known
 *   integrity   every file's sha256, byte and row count; every record digest; the graphDigest
 *   rights      each record's category belongs to the package and may reach its audience
 *   coverage    record counts per collection match the manifest; limitations are stated
 *   references  evidence, citations and edge endpoints resolve in the package or are external
 *   identities  stable ids resolve through the package's lifecycle entries
 *   sync        (two packages) applying changes.json to the first gives the second's record index
 *
 * Every check recomputes from the package's own files, so a consistent rewrite of the whole package
 * would pass them. The manifest digest the publisher records at delivery is the trust anchor: pass
 * it with --expect-manifest-digest to bind the package to what was delivered. The publisher's own
 * verifier (scripts/verify-package.ts) also recomputes projectionDigest; this consumer does not.
 *
 * The consumer refuses what it does not know rather than guessing. tests/package-consumer.test.ts
 * runs it on packages built from the synthetic fixtures.
 */
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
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

// ---- what this consumer knows ----------------------------------------------------------------

export const KNOWN = {
  manifestSchema: "stratellar-package/1",
  changesSchema: "stratellar-package-changes/1",
  manifestKeys: [
    "agreementRef", "audience", "categories", "coverage", "externalReferences", "files", "graphDigest", "lifecycle",
    "packageId", "packageVersion", "projectionDigest", "recipientRef", "release", "releasedOn", "rights", "schema", "scope",
  ],
  /** category -> licence reference and the audiences it may reach. */
  categories: {
    open: { licenceRef: "CC-BY-4.0", audiences: ["public", "evaluation", "licensee"] },
    public_evaluation: { licenceRef: "stratellar-written-agreement", audiences: ["evaluation", "licensee"] },
    commercial: { licenceRef: "stratellar-written-agreement", audiences: ["licensee"] },
  },
  audiences: ["public", "evaluation", "licensee"],
};

// ---- loading --------------------------------------------------------------------------------

/** Regular files under `dir`; symlinks and other special files go to `links`, never followed. */
function listFiles(dir, rel = "", links = []) {
  const out = [];
  for (const name of readdirSync(path.join(dir, rel)).sort()) {
    const r = rel ? `${rel}/${name}` : name;
    const st = lstatSync(path.join(dir, r));
    if (st.isSymbolicLink() || (!st.isDirectory() && !st.isFile())) links.push(r);
    else if (st.isDirectory()) out.push(...listFiles(dir, r, links));
    else out.push(r);
  }
  return out;
}

export function loadPackage(dir) {
  const links = [];
  const files = listFiles(dir, "", links);
  if (lstatSync(dir).isSymbolicLink() || links.includes("manifest.json")) throw new Error("the package or its manifest is a symlink");
  const text = (rel) => {
    if (!files.includes(rel)) throw new Error(`${rel} is not a regular file in the package`);
    return readFileSync(path.join(dir, rel), "utf8");
  };
  const manifest = JSON.parse(text("manifest.json"));
  const records = {};
  for (const f of files) {
    const m = /^records\/([A-Za-z]+)\.json$/.exec(f);
    if (m) records[m[1]] = JSON.parse(text(f));
  }
  const optional = (rel) => (files.includes(rel) ? JSON.parse(text(rel)) : null);
  return {
    dir,
    manifest,
    manifestDigest: sha256(text("manifest.json")),
    files,
    links,
    text,
    records,
    graph: optional("graph.json"),
    lifecycle: optional("lifecycle.json"),
    recordIndex: optional("record-index.json"),
    changes: optional("changes.json"),
  };
}

/** A record as the publisher digested it: without the package's `_rights` label. */
const bare = (record) => {
  const copy = { ...record };
  delete copy._rights;
  return copy;
};

// ---- checks ---------------------------------------------------------------------------------

/** Refuse a manifest this consumer does not understand. */
export function accepted(pkg) {
  const m = pkg.manifest;
  const errors = [];
  if (m.schema !== KNOWN.manifestSchema) errors.push(`unknown manifest schema ${JSON.stringify(m.schema)}`);
  for (const k of Object.keys(m)) if (!KNOWN.manifestKeys.includes(k)) errors.push(`unknown manifest key ${k}`);
  if (!KNOWN.audiences.includes(m.audience)) errors.push(`unknown audience ${JSON.stringify(m.audience)}`);
  for (const c of m.categories ?? []) {
    const known = KNOWN.categories[c];
    if (!known) errors.push(`unknown category ${JSON.stringify(c)}`);
    else {
      if (m.rights?.categories?.[c]?.licenceRef !== known.licenceRef) errors.push(`category ${c} carries licence reference ${JSON.stringify(m.rights?.categories?.[c]?.licenceRef)}`);
      if (!known.audiences.includes(m.audience)) errors.push(`category ${c} may not reach audience ${m.audience}`);
      if (canonicalJson(m.rights?.categories?.[c]?.audiences) !== canonicalJson(known.audiences.filter((a) => KNOWN.audiences.includes(a))))
        errors.push(`category ${c} states audiences ${JSON.stringify(m.rights?.categories?.[c]?.audiences)}`);
    }
  }
  for (const c of Object.keys(m.rights?.categories ?? {})) if (!(m.categories ?? []).includes(c)) errors.push(`rights name category ${c} the package does not hold`);
  return { ok: errors.length === 0, errors };
}

/** The graph digest formula: one line per node and per edge, hashed together. */
export const graphDigestOf = (graph) =>
  sha256(graph.nodes.map((n) => `N\t${n.key}\t${recordDigest(n)}\n`).join("") + graph.edges.map((e) => `E\t${e.id}\t${e.fingerprint}\n`).join(""));

export function integrity(pkg, { expectManifestDigest } = {}) {
  const m = pkg.manifest;
  const errors = [];
  if (expectManifestDigest !== undefined && expectManifestDigest !== pkg.manifestDigest) errors.push("manifest.json digest differs from the digest recorded at delivery");
  for (const l of pkg.links ?? []) errors.push(`${l} is a symlink or special file`);
  const required = ["graph.json", "lifecycle.json", "record-index.json", ...(m.lifecycle?.previousPackage ? ["changes.json"] : [])];
  for (const f of required) if (!pkg.files.includes(f)) errors.push(`required file ${f} is missing`);
  if (!m.lifecycle?.previousPackage && pkg.files.includes("changes.json")) errors.push("changes.json is present but the manifest names no earlier package");
  const listed = Object.keys(m.files ?? {}).sort();
  const present = pkg.files.filter((f) => f !== "manifest.json");
  for (const f of present) if (!listed.includes(f)) errors.push(`unlisted file ${f}`);
  for (const f of listed) {
    if (!present.includes(f)) {
      errors.push(`listed file ${f} is missing`);
      continue;
    }
    const t = pkg.text(f);
    if (sha256(t) !== m.files[f].sha256) errors.push(`${f}: sha256 differs`);
    if (Buffer.byteLength(t, "utf8") !== m.files[f].bytes) errors.push(`${f}: byte count differs`);
    if (m.files[f].rows !== undefined) {
      const v = JSON.parse(t);
      const rows = Array.isArray(v) ? v.length : Array.isArray(v.entries) ? v.entries.length : -1;
      if (rows !== m.files[f].rows) errors.push(`${f}: row count differs`);
    }
  }
  for (const [k, rows] of Object.entries(pkg.records)) {
    const index = pkg.recordIndex?.[k] ?? {};
    if (rows.length !== Object.keys(index).length) errors.push(`${k}: record index lists ${Object.keys(index).length} records, file holds ${rows.length}`);
    for (const r of rows) if (index[r.id] !== recordDigest(bare(r))) errors.push(`${k}/${r.id}: record digest differs from the record index`);
    for (let i = 1; i < rows.length; i++) if (!(String(rows[i - 1].id) < String(rows[i].id))) errors.push(`records/${k}.json is not sorted by id`);
  }
  if (!pkg.graph) errors.push("graph.json is missing");
  else {
    const d = graphDigestOf(pkg.graph);
    if (d !== pkg.graph.graphDigest || d !== m.graphDigest) errors.push("graphDigest does not match the graph's nodes and edges");
  }
  if (pkg.lifecycle && m.lifecycle?.entries !== (pkg.lifecycle.entries ?? []).length) errors.push("lifecycle entry count differs from the manifest");
  if (pkg.changes) {
    if (canonicalJson(pkg.changes.previousPackage) !== canonicalJson(m.lifecycle?.previousPackage)) errors.push("changes.json names a different earlier package from the manifest");
    const index = pkg.recordIndex ?? {};
    const has = (r) => Object.prototype.hasOwnProperty.call(index[r.collection] ?? {}, r.id);
    for (const r of pkg.changes.added ?? []) if (!has(r)) errors.push(`changes.json adds ${r.collection}/${r.id}, which the package does not hold`);
    for (const r of pkg.changes.removed ?? []) if (has(r)) errors.push(`changes.json removes ${r.collection}/${r.id}, which the package still holds`);
    for (const r of pkg.changes.modified ?? []) if (index[r.collection]?.[r.id] !== r.toDigest) errors.push(`changes.json modifies ${r.collection}/${r.id} to a digest the package does not hold`);
  }
  return { ok: errors.length === 0, errors };
}

/** Consumer-side guard: no record may carry a category the package does not hold or its audience may not see. */
export function rights(pkg) {
  const m = pkg.manifest;
  const errors = [];
  const byCategory = {};
  const ipBasis = {};
  const sourceTerms = {};
  for (const [k, rows] of Object.entries(pkg.records))
    for (const r of rows) {
      const c = r._rights?.category;
      for (const key of Object.keys(r._rights ?? {}))
        if (!["category", "ipBasis", "sourceTerms"].includes(key)) errors.push(`${k}/${r.id}: unknown _rights key ${JSON.stringify(key)}`);
      ipBasis[r._rights?.ipBasis] = (ipBasis[r._rights?.ipBasis] ?? 0) + 1;
      if (k === "sources" && r._rights?.sourceTerms !== undefined) sourceTerms[r._rights.sourceTerms] = (sourceTerms[r._rights.sourceTerms] ?? 0) + 1;
      byCategory[c] = (byCategory[c] ?? 0) + 1;
      if (!(m.categories ?? []).includes(c)) errors.push(`${k}/${r.id}: category ${JSON.stringify(c)} is not one of the package's`);
      else if (!KNOWN.categories[c]?.audiences.includes(m.audience)) errors.push(`${k}/${r.id}: category ${c} may not reach ${m.audience}`);
    }
  if (canonicalJson(m.rights?.ipBasisCounts) !== canonicalJson(ipBasis)) errors.push("ipBasisCounts differ from the records' _rights");
  if (canonicalJson(m.rights?.sourceTermsCounts) !== canonicalJson(sourceTerms)) errors.push("sourceTermsCounts differ from the records' _rights");
  const licences = Object.fromEntries(Object.entries(m.rights?.categories ?? {}).map(([c, v]) => [c, v.licenceRef]));
  return { ok: errors.length === 0, errors, byCategory, licences };
}

export function coverage(pkg) {
  const m = pkg.manifest;
  const errors = [];
  for (const [k, { records }] of Object.entries(m.coverage?.collections ?? {}))
    if ((pkg.records[k]?.length ?? -1) !== records) errors.push(`${k}: manifest counts ${records}, package holds ${pkg.records[k]?.length ?? "none"}`);
  for (const k of Object.keys(pkg.records)) if (!(k in (m.coverage?.collections ?? {}))) errors.push(`${k}: not in the manifest coverage`);
  const limitations = m.coverage?.limitations ?? [];
  if (!limitations.length) errors.push("the manifest states no coverage limitations");
  return { ok: errors.length === 0, errors, limitations };
}

/** Evidence, citations and edges point at something the package holds or declares external. */
export function references(pkg) {
  const errors = [];
  const ids = new Set(Object.values(pkg.records).flatMap((rows) => rows.map((r) => r.id)));
  const external = new Set(Object.values(pkg.manifest.externalReferences ?? {}).flat());
  const resolves = (id) => ids.has(id) || external.has(id);
  for (const [k, rows] of Object.entries(pkg.records))
    for (const r of rows)
      for (const ev of Array.isArray(r.evidence) ? r.evidence : [])
        if (ev.sourceId && !resolves(ev.sourceId)) errors.push(`${k}/${r.id}: evidence cites ${ev.sourceId}, which the package neither holds nor declares`);
  if (pkg.graph) {
    const keys = new Set(pkg.graph.nodes.map((n) => n.key));
    for (const e of pkg.graph.edges) {
      if (!keys.has(e.from) || !keys.has(e.to)) errors.push(`edge ${e.id}: an endpoint is not a node`);
      for (const c of e.citations ?? []) if (!resolves(c.sourceId)) errors.push(`edge ${e.id}: cites ${c.sourceId}, which the package neither holds nor declares`);
    }
  }
  return { ok: errors.length === 0, errors };
}

/** Resolve an id in one collection: current, merged, split, withdrawn or unknown. */
export function resolveId(pkg, collection, id) {
  if (pkg.records[collection]?.some((r) => r.id === id)) return { status: "current", id };
  for (const e of pkg.lifecycle?.entries ?? []) {
    if (e.collection !== collection) continue;
    if (e.kind === "merged" && e.fromIds.includes(id)) return { status: "merged", id, into: e.toId };
    if (e.kind === "split" && e.fromId === id) return { status: "split", id, into: e.toIds };
    if (e.kind === "withdrawn" && e.id === id) return { status: "withdrawn", id, reasonCode: e.reasonCode };
  }
  return { status: "unknown", id };
}

export function identities(pkg) {
  const out = [];
  for (const e of pkg.lifecycle?.entries ?? []) {
    const retired = e.kind === "merged" ? e.fromIds : e.kind === "split" ? [e.fromId] : e.kind === "withdrawn" ? [e.id] : [];
    for (const id of retired) out.push({ collection: e.collection, ...resolveId(pkg, e.collection, id) });
  }
  return out;
}

/**
 * Bring a local store built from `prev` up to `next` with next's changes.json, then compare the
 * result with next's record index. The store is a map collection -> id -> digest.
 */
export function sync(prev, next) {
  const errors = [];
  const c = next.changes;
  if (!c) return { ok: false, errors: ["the later package has no changes.json"] };
  if (c.schema !== KNOWN.changesSchema) errors.push(`unknown changes schema ${JSON.stringify(c.schema)}`);
  if (c.previousPackage?.packageId !== prev.manifest.packageId || c.previousPackage?.projectionDigest !== prev.manifest.projectionDigest)
    errors.push("changes.json was not made against this earlier package");
  if (next.manifest.lifecycle?.previousPackage?.projectionDigest !== prev.manifest.projectionDigest) errors.push("the manifest names a different earlier package");
  const store = Object.fromEntries(Object.entries(prev.recordIndex).map(([k, v]) => [k, { ...v }]));
  for (const r of c.removed) delete store[r.collection]?.[r.id];
  for (const r of c.modified) {
    if (store[r.collection]?.[r.id] !== r.fromDigest) errors.push(`${r.collection}/${r.id}: local digest is not the change's fromDigest`);
    (store[r.collection] ??= {})[r.id] = r.toDigest;
  }
  for (const r of c.added) (store[r.collection] ??= {})[r.id] = next.recordIndex[r.collection]?.[r.id];
  if (canonicalJson(store) !== canonicalJson(next.recordIndex)) errors.push("the synced store differs from the later package's record index");
  const removedFollow = c.removed.map((r) => ({ ...r, now: resolveId(next, r.collection, r.id) }));
  return { ok: errors.length === 0, errors, added: c.added.length, removed: removedFollow, modified: c.modified.length };
}

export function report(dir, nextDir = null, { expectManifestDigest } = {}) {
  let pkg;
  try {
    pkg = loadPackage(dir);
  } catch (e) {
    return { ok: false, error: `package cannot be read: ${e.message}` };
  }
  const out = {
    package: { packageId: pkg.manifest.packageId, packageVersion: pkg.manifest.packageVersion, audience: pkg.manifest.audience },
    accepted: accepted(pkg),
    integrity: integrity(pkg, { expectManifestDigest }),
    rights: rights(pkg),
    coverage: coverage(pkg),
    references: references(pkg),
    identities: identities(pkg),
  };
  if (nextDir) {
    try {
      out.sync = sync(pkg, loadPackage(nextDir));
    } catch (e) {
      out.sync = { ok: false, errors: [`the later package cannot be read: ${e.message}`] };
    }
  }
  out.ok = ["accepted", "integrity", "rights", "coverage", "references", "sync"].every((k) => !out[k] || out[k].ok);
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const flag = args.indexOf("--expect-manifest-digest");
  const expectManifestDigest = flag >= 0 ? args[flag + 1] : undefined;
  const [dir, next, extra] = flag >= 0 ? args.filter((_, i) => i !== flag && i !== flag + 1) : args;
  if (!dir || extra !== undefined || (flag >= 0 && !/^[0-9a-f]{64}$/.test(expectManifestDigest ?? ""))) {
    console.error("usage: package-consumer <packageDir> [<nextPackageDir>] [--expect-manifest-digest <sha256>]");
    process.exit(2);
  }
  const r = report(path.resolve(dir), next ? path.resolve(next) : null, { expectManifestDigest });
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
}
