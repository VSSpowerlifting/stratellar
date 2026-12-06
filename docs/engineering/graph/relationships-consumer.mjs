#!/usr/bin/env node
/**
 * Independent consumer of the connected Intelligence API (/api/v1/relationships).
 *
 * Uses Node built-ins only and imports nothing from the repository, as an outside client would.
 * It reads the published representation, verifies its release identity and every fingerprint,
 * resolves relationships to canonical records, traces evidence to sources, keeps structural and
 * evidenced relationships apart, reads the temporal fields as the contract defines them, and runs
 * one institutional workflow over real published data.
 *
 *   node relationships-consumer.mjs <relationships.json|URL> [record-index.json|URL] [--project <id>]
 *
 * With a record index, it also checks that every node digest equals the record's index digest and
 * that the corpus digests agree. Prints a JSON report; exits 1 if verification fails.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import process from "node:process";
import { pathToFileURL } from "node:url";

export const SCHEMA = "stratellar-relationships/1";
export const SERVED_CLASSES = ["structural_reference", "evidenced_relationship"];
const EDGE_FIELDS = ["id", "type", "evidenceClass", "granularity", "attestation", "from", "to", "citations", "evidenceBoundary", "validity", "causalEffect", "moneyAllocation", "fingerprint"];
const NODE_FIELDS = ["key", "type", "id", "label", "digest", "firstEvidenced"];

/** Canonical JSON: keys sorted by UTF-16 code unit at every depth, arrays in order, no whitespace. */
export function canonical(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v) ?? "null";
  if (Array.isArray(v)) return `[${v.map((x) => (x === undefined ? "null" : canonical(x))).join(",")}]`;
  const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`;
}
export const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
export const digest = (v) => sha256(canonical(v));
const without = (obj, key) => Object.fromEntries(Object.entries(obj).filter(([k]) => k !== key));

/**
 * Find the endpoint from the dataset manifest (/api/v1/dataset-manifest, 1.3.0 or later), which
 * lists it under `relationships`. Returns the URL and the contract version, or an error when the
 * manifest predates the entry or names a schema this consumer does not read.
 */
export function discover(manifest) {
  const entry = manifest?.relationships;
  if (!entry || typeof entry.url !== "string") return { ok: false, error: "manifest has no relationships entry (manifestVersion 1.3.0 or later lists it)" };
  if (entry.schema !== SCHEMA) return { ok: false, error: `manifest names schema ${entry.schema}; this consumer reads ${SCHEMA}` };
  return { ok: true, url: entry.url, contractVersion: entry.contractVersion };
}

/** Read a JSON document from a file path or an http(s) URL. */
export async function load(target) {
  if (/^https?:\/\//.test(target)) {
    const res = await fetch(target);
    if (!res.ok) throw new Error(`${target}: HTTP ${res.status}`);
    return res.json();
  }
  return JSON.parse(readFileSync(target, "utf8"));
}

/** Index nodes, relationship types and adjacency. */
export function index(doc) {
  const nodes = new Map(doc.nodes.map((n) => [n.key, n]));
  const types = new Map(doc.relationshipTypes.map((t) => [t.type, t]));
  const out = new Map();
  const inc = new Map();
  for (const e of doc.edges) {
    if (!out.has(e.from)) out.set(e.from, []);
    out.get(e.from).push(e);
    if (!inc.has(e.to)) inc.set(e.to, []);
    inc.get(e.to).push(e);
  }
  const collections = new Map(doc.nodeTypes.map((t) => [t.type, t]));
  return { nodes, types, out, inc, collections };
}

/**
 * Verify the representation. Errors are contract violations; a consumer should reject the document.
 * Warnings are fields this consumer does not know, which an additive 1.x release may introduce.
 */
export function verify(doc, recordIndex = null) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  if (doc?.schema !== SCHEMA) err(`schema is ${JSON.stringify(doc?.schema)}, expected ${SCHEMA}`);
  if (!Array.isArray(doc?.nodes) || !Array.isArray(doc?.edges) || !Array.isArray(doc?.relationshipTypes) || !Array.isArray(doc?.nodeTypes)) {
    err("nodes, edges, relationshipTypes and nodeTypes must be arrays");
    return { ok: false, errors, warnings };
  }
  if (doc.responseDigest !== digest(without(doc, "responseDigest"))) err("responseDigest does not match the document");

  const { nodes, types, collections } = index(doc);
  const nodeTypeNames = new Set(doc.nodeTypes.map((t) => t.type));
  if (nodes.size !== doc.nodes.length) err("duplicate node keys");
  for (const n of doc.nodes) {
    for (const k of Object.keys(n)) if (!NODE_FIELDS.includes(k)) warnings.push(`node ${n.key}: unknown field ${k}`);
    if (n.key !== `${n.type}:${n.id}`) err(`node ${n.key}: key is not type:id`);
    if (!nodeTypeNames.has(n.type)) err(`node ${n.key}: unknown node type ${n.type}`);
    if (!/^[0-9a-f]{64}$/.test(n.digest ?? "")) err(`node ${n.key}: digest is not a sha256`);
  }
  for (const t of doc.relationshipTypes) if (!SERVED_CLASSES.includes(t.evidenceClass)) err(`relationship type ${t.type}: evidence class ${t.evidenceClass} is never served`);

  const edgeIds = new Set();
  for (const e of doc.edges) {
    const at = `edge ${e.id}`;
    for (const k of EDGE_FIELDS) if (!(k in e)) err(`${at}: missing ${k}`);
    for (const k of Object.keys(e)) if (!EDGE_FIELDS.includes(k)) warnings.push(`${at}: unknown field ${k}`);
    if (edgeIds.has(e.id)) err(`${at}: duplicate id`);
    edgeIds.add(e.id);
    if (e.id !== `${e.type}|${e.from}|${e.to}`) err(`${at}: id is not type|from|to`);
    const def = types.get(e.type);
    if (!def) {
      err(`${at}: unknown relationship type ${e.type}`);
      continue;
    }
    const from = nodes.get(e.from);
    const to = nodes.get(e.to);
    if (!from) err(`${at}: source endpoint ${e.from} does not resolve to a node`);
    if (!to) err(`${at}: target endpoint ${e.to} does not resolve to a node`);
    if (from && from.type !== def.from) err(`${at}: source is a ${from.type}, the type requires ${def.from}`);
    if (to && to.type !== def.to) err(`${at}: target is a ${to.type}, the type requires ${def.to}`);
    if (!SERVED_CLASSES.includes(e.evidenceClass)) err(`${at}: evidence class ${e.evidenceClass} is never served`);
    for (const k of ["evidenceClass", "granularity", "attestation", "moneyAllocation"]) if (e[k] !== def[k]) err(`${at}: ${k} ${e[k]} differs from its type (${def[k]})`);
    if (e.validity !== "not_stated") err(`${at}: validity must be not_stated`);
    if (e.causalEffect !== "not_asserted") err(`${at}: causalEffect must be not_asserted`);
    if (!Array.isArray(e.citations) || e.citations.length === 0) err(`${at}: no citations`);
    else {
      for (const c of e.citations) {
        const src = nodes.get(`source:${c.sourceId}`);
        if (!src) err(`${at}: citation ${c.sourceId} does not resolve to a published source`);
      }
      const dates = e.citations.map((c) => (c.sourcePublishedOn ? { date: c.sourcePublishedOn, basis: "source_published" } : { date: c.sourceAccessedOn, basis: "source_accessed" }));
      const min = dates.map((d) => d.date).sort()[0];
      if (e.evidenceBoundary?.date !== min || !dates.some((d) => d.date === min && d.basis === e.evidenceBoundary?.basis))
        err(`${at}: evidenceBoundary is not the earliest public date among its citations`);
    }
    if (e.fingerprint !== digest(without(e, "fingerprint"))) err(`${at}: fingerprint does not match the edge`);
  }

  const lines = doc.nodes.map((n) => `N\t${n.key}\t${digest(n)}\n`).join("") + doc.edges.map((e) => `E\t${e.id}\t${e.fingerprint}\n`).join("");
  if (doc.graph?.graphDigest !== sha256(lines)) err("graphDigest does not match the nodes and edges");
  if (doc.counts?.nodes !== doc.nodes.length || doc.counts?.edges !== doc.edges.length) err("counts do not match the arrays");

  let recordIndexCheck = null;
  if (recordIndex) {
    if (recordIndex.corpusDigest !== doc.corpus?.corpusDigest) err("corpusDigest differs from the record index");
    const indexed = new Map();
    for (const c of recordIndex.collections) for (const r of c.records) indexed.set(`${c.key}\t${r.id}`, r.sha256);
    let matched = 0;
    for (const n of doc.nodes) {
      const col = collections.get(n.type)?.collection;
      const want = indexed.get(`${col}\t${n.id}`);
      if (want === undefined) err(`node ${n.key}: not in the record index`);
      else if (want !== n.digest) err(`node ${n.key}: digest differs from the record index`);
      else matched++;
    }
    if (indexed.size !== doc.nodes.length) err(`record index lists ${indexed.size} records, the representation ${doc.nodes.length} nodes`);
    recordIndexCheck = { indexedRecords: indexed.size, nodesMatched: matched };
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    release: {
      schema: doc.schema,
      contractVersion: doc.contractVersion,
      corpusVersion: doc.corpus?.version,
      releasedOn: doc.corpus?.releasedOn,
      corpusDigest: doc.corpus?.corpusDigest,
      graphDigest: doc.graph?.graphDigest,
      responseDigest: doc.responseDigest,
      reading: doc.reading?.kind,
    },
    recordIndex: recordIndexCheck,
  };
}

/** Where to read a node's full record: its detail endpoint, else its list endpoint filtered by id. */
export function recordLocation(doc, key) {
  const { nodes, collections } = index(doc);
  const n = nodes.get(key);
  if (!n) return null;
  const c = collections.get(n.type);
  return c.record ? { url: c.record.replace("{id}", n.id), kind: "record" } : { url: c.list, kind: "list", match: { id: n.id } };
}

/** The evidence behind an edge: each citation with the source it resolves to. */
export function traceEvidence(doc, edgeId) {
  const { nodes } = index(doc);
  const e = doc.edges.find((x) => x.id === edgeId);
  if (!e) return null;
  return {
    edge: e.id,
    evidenceClass: e.evidenceClass,
    granularity: e.granularity,
    attestation: e.attestation,
    evidenceBoundary: e.evidenceBoundary,
    sources: e.citations.map((c) => ({
      sourceId: c.sourceId,
      title: nodes.get(`source:${c.sourceId}`)?.label ?? null,
      locator: c.locator,
      publishedOn: c.sourcePublishedOn,
      accessedOn: c.sourceAccessedOn,
    })),
  };
}

/** A node's relationships, split by evidence class so structural and evidenced links are never merged. */
export function relationshipsOf(doc, key) {
  const { nodes, out, inc } = index(doc);
  const side = (e, dir) => ({
    edge: e.id,
    type: e.type,
    direction: dir,
    other: dir === "outgoing" ? e.to : e.from,
    otherLabel: nodes.get(dir === "outgoing" ? e.to : e.from)?.label ?? null,
    attestation: e.attestation,
    evidenceBoundary: e.evidenceBoundary,
  });
  const all = [...(out.get(key) ?? []).map((e) => [e, side(e, "outgoing")]), ...(inc.get(key) ?? []).map((e) => [e, side(e, "incoming")])];
  const split = Object.fromEntries(SERVED_CLASSES.map((c) => [c, all.filter(([e]) => e.evidenceClass === c).map(([, s]) => s)]));
  return split;
}

/**
 * Institutional workflow: from one project, the government financing recorded against it (with
 * providers and programmes), its sponsors, designations and reviewed milestones, the evidence for
 * each, and, kept apart, the control clauses that cover the same materials. The material path is
 * labelled as material-level context: it is not exposure of the project, its sponsors or any
 * transaction, and nothing here is a total.
 */
export function projectWorkflow(doc, projectId) {
  const key = `project:${projectId}`;
  const { nodes, out, inc } = index(doc);
  const project = nodes.get(key);
  if (!project) return { project: projectId, found: false };
  const incoming = inc.get(key) ?? [];
  const outgoing = out.get(key) ?? [];
  const label = (k) => nodes.get(k)?.label ?? null;
  const ev = (e) => traceEvidence(doc, e.id).sources.map((s) => ({ sourceId: s.sourceId, locator: s.locator, publishedOn: s.publishedOn }));

  const financing = incoming
    .filter((e) => e.type === "allocative_finance_project" || e.type === "nonallocative_finance_project_association")
    .map((e) => {
      const fin = e.from;
      const finOut = out.get(fin) ?? [];
      const finIn = inc.get(fin) ?? [];
      return {
        commitment: fin,
        label: label(fin),
        link: e.type,
        moneyAllocation: e.moneyAllocation,
        record: recordLocation(doc, fin),
        providers: finOut.filter((x) => x.type === "finance_provided_by").map((x) => ({ organization: x.to, name: label(x.to) })),
        programmes: finOut.filter((x) => x.type === "finance_under_programme").map((x) => ({ programme: x.to, name: label(x.to) })),
        announcedIn: finIn.filter((x) => x.type === "event_finance").map((x) => ({ event: x.from, title: label(x.from) })),
        evidence: ev(e),
      };
    });
  const sponsors = outgoing.filter((e) => e.type === "project_sponsored_by").map((e) => ({ organization: e.to, name: label(e.to), evidence: ev(e) }));
  const designations = outgoing.filter((e) => e.type === "project_designation").map((e) => ({ designation: e.to, label: label(e.to), evidence: ev(e) }));
  const milestones = outgoing
    .filter((e) => e.type === "reviewed_project_milestone")
    .map((e) => ({ milestone: e.to, label: label(e.to), attestation: e.attestation, record: recordLocation(doc, e.to), evidence: ev(e) }));
  const materials = outgoing.filter((e) => e.type === "project_covers_material").map((e) => e.to);
  const materialContext = materials.map((m) => ({
    material: m,
    name: label(m),
    path: "material_level",
    note: "Control clauses that cover this material. This is a material-level path, not exposure of the project, its sponsors or any transaction.",
    controlClauses: (inc.get(m) ?? []).filter((x) => x.type === "control_covers_material").map((x) => ({ clause: x.from, label: label(x.from), record: recordLocation(doc, x.from) })),
  }));
  return {
    project: projectId,
    found: true,
    name: project.label,
    record: recordLocation(doc, key),
    reading: doc.reading?.kind,
    financing,
    sponsors,
    designations,
    milestones,
    materialContext,
    limits: [
      "No amount is carried on any edge and nothing here is totalled.",
      "Edges carry no validity window (validity: not_stated) and assert no cause (causalEffect: not_asserted).",
      "The absence of a relationship is not evidence that none exists.",
    ],
  };
}

async function main(argv) {
  const args = argv.slice(2);
  const p = args.indexOf("--project");
  const projectId = p >= 0 ? args[p + 1] : "prj-us-usar-stillwater-magnet";
  const pos = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--project");
  if (pos.length < 1) {
    process.stderr.write("usage: relationships-consumer.mjs <relationships.json|URL> [record-index.json|URL] [--project <id>]\n");
    return 2;
  }
  const doc = await load(pos[0]);
  const idx = pos[1] ? await load(pos[1]) : null;
  const verification = verify(doc, idx);
  const byClass = Object.fromEntries(SERVED_CLASSES.map((c) => [c, doc.edges.filter((e) => e.evidenceClass === c).length]));
  const report = {
    ok: verification.ok,
    verification,
    edgesByEvidenceClass: byClass,
    workflow: verification.ok ? projectWorkflow(doc, projectId) : null,
  };
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  return verification.ok ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  // Set exitCode rather than calling process.exit(): exiting at once can cut off a large report
  // still being written to a pipe (Node 20 writes to pipes asynchronously).
  main(process.argv).then(
    (code) => {
      process.exitCode = code;
    },
    (e) => {
      process.stderr.write(`${e.stack ?? e}\n`);
      process.exitCode = 1;
    },
  );
}
