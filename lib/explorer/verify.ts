/**
 * Intelligence Explorer: integrity check of the files the browser loaded.
 *
 * The check recomputes every digest the contract publishes: each record against its node digest and the record
 * index, each edge fingerprint, the graph digest, the response digest and the corpus digest. A pass means the
 * relationship document, the record lists and the record index agree with one another byte for byte under the
 * published canonical form. It says nothing about who published them: the digests travel with the files, so
 * this is an integrity check, never authentication of the publisher.
 *
 * Runs on WebCrypto (`crypto.subtle`), which browsers expose in a secure context and Node exposes globally.
 */
import { RELATIONSHIPS_SCHEMA, type RelationshipsDoc } from "./graph";

/** Canonical JSON as `lib/record-index.ts` defines it: keys sorted by UTF-16 code unit, `undefined` dropped. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined ? "null" : canonicalJson(v))).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(",")}}`;
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  let out = "";
  for (const b of new Uint8Array(buf)) out += b.toString(16).padStart(2, "0");
  return out;
}

export const canHash = () => typeof globalThis.crypto?.subtle?.digest === "function";

export type RecordIndexDoc = {
  indexVersion: string;
  corpusVersion: string;
  releasedOn: string;
  legalStatusAsOf: string;
  corpusDigest: string;
  collections: { key: string; url: string; count: number; digest: string; records: { id: string; sha256: string }[] }[];
};

export type IntegrityCheck = { id: string; label: string; ok: boolean; detail: string };
export type IntegrityResult = { ok: boolean; checks: IntegrityCheck[]; failures: string[] };

async function mapChunked<T, R>(items: readonly T[], fn: (item: T) => Promise<R>, size = 128): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  return out;
}

/**
 * @param records every loaded record, keyed by node key (`type:id`), exactly as its list endpoint served it.
 */
export async function verifyBundle(
  doc: RelationshipsDoc,
  recordIndex: RecordIndexDoc,
  records: ReadonlyMap<string, unknown>,
): Promise<IntegrityResult> {
  const checks: IntegrityCheck[] = [];
  const failures: string[] = [];
  const add = (id: string, label: string, bad: string[], passDetail: string) => {
    checks.push({ id, label, ok: bad.length === 0, detail: bad.length ? `${bad.length} failed, first: ${bad[0]}` : passDetail });
    failures.push(...bad.slice(0, 5));
  };

  // Shape and identity.
  const shape: string[] = [];
  if (doc.schema !== RELATIONSHIPS_SCHEMA) shape.push(`schema is ${String(doc.schema)}`);
  if (!Array.isArray(doc.nodes) || !Array.isArray(doc.edges)) shape.push("nodes or edges missing");
  if (doc.counts?.nodes !== doc.nodes?.length || doc.counts?.edges !== doc.edges?.length) shape.push("stated counts differ from the arrays");
  const nodeKeys = new Set<string>();
  for (const n of doc.nodes ?? []) {
    if (n.key !== `${n.type}:${n.id}`) shape.push(`node ${n.key}: key is not type:id`);
    if (nodeKeys.has(n.key)) shape.push(`node ${n.key}: duplicate`);
    nodeKeys.add(n.key);
  }
  const typeNames = new Map(doc.relationshipTypes.map((t) => [t.type, t]));
  const edgeIds = new Set<string>();
  for (const e of doc.edges ?? []) {
    if (e.id !== `${e.type}|${e.from}|${e.to}`) shape.push(`edge ${e.id}: id is not type|from|to`);
    if (edgeIds.has(e.id)) shape.push(`edge ${e.id}: duplicate`);
    edgeIds.add(e.id);
    if (!nodeKeys.has(e.from) || !nodeKeys.has(e.to)) shape.push(`edge ${e.id}: endpoint is not a served node`);
    const def = typeNames.get(e.type);
    if (!def) shape.push(`edge ${e.id}: unknown relationship type`);
    else if (def.evidenceClass !== e.evidenceClass) shape.push(`edge ${e.id}: evidence class differs from its type`);
    if (e.evidenceClass !== "structural_reference" && e.evidenceClass !== "evidenced_relationship") shape.push(`edge ${e.id}: evidence class is never served`);
    if (e.validity !== "not_stated" || e.causalEffect !== "not_asserted") shape.push(`edge ${e.id}: states a validity or a causal effect`);
    if (!e.citations?.length) shape.push(`edge ${e.id}: no citation`);
  }
  add("shape", "Document structure", shape, `${doc.nodes.length} records and ${doc.edges.length} relationships are well formed`);
  if (shape.length) return { ok: false, checks, failures };

  // Release identity: the document and the record index describe the same corpus.
  const identity: string[] = [];
  if (doc.corpus.corpusDigest !== recordIndex.corpusDigest) identity.push("corpus digest differs between the relationship document and the record index");
  if (doc.corpus.version !== recordIndex.corpusVersion) identity.push("corpus version differs between the relationship document and the record index");
  add("identity", "Release identity", identity, `${doc.corpus.version}, corpus digest ${doc.corpus.corpusDigest.slice(0, 12)}…`);

  // Record index is internally consistent (collection digests and the corpus digest).
  const indexBad: string[] = [];
  const indexed = new Map<string, string>();
  const collectionType = new Map(doc.nodeTypes.map((t) => [t.collection, t.type]));
  for (const c of recordIndex.collections) {
    const d = await sha256Hex(c.records.map((r) => `${r.id}\t${r.sha256}\n`).join(""));
    if (d !== c.digest) indexBad.push(`collection ${c.key}`);
    const type = collectionType.get(c.key);
    if (type) for (const r of c.records) indexed.set(`${type}:${r.id}`, r.sha256);
  }
  const corpus = await sha256Hex(recordIndex.collections.map((c) => `${c.key}\t${c.digest}\n`).join(""));
  if (corpus !== recordIndex.corpusDigest) indexBad.push("corpus digest");
  add("index", "Record index", indexBad, `${recordIndex.collections.length} collection digests and the corpus digest recomputed`);

  // Every record, as loaded, hashes to its node digest and its record-index entry.
  const recordDigests = await mapChunked(doc.nodes, async (n) => {
    const rec = records.get(n.key);
    return rec === undefined ? null : sha256Hex(canonicalJson(rec));
  });
  const recordBad: string[] = [];
  doc.nodes.forEach((n, i) => {
    const d = recordDigests[i];
    if (d === null) recordBad.push(`${n.key}: record not in its list`);
    else if (d !== n.digest) recordBad.push(`${n.key}: record differs from its node digest`);
    else if (indexed.get(n.key) !== d) recordBad.push(`${n.key}: record differs from the record index`);
  });
  if (indexed.size !== doc.nodes.length) recordBad.push("the record index and the relationship document list different records");
  add("records", "Records", recordBad, `${doc.nodes.length} records match their digests`);

  // Every edge fingerprint.
  const prints = await mapChunked(doc.edges, (e) => {
    const { fingerprint: _omit, ...rest } = e;
    void _omit;
    return sha256Hex(canonicalJson(rest));
  });
  const edgeBad: string[] = [];
  doc.edges.forEach((e, i) => {
    if (prints[i] !== e.fingerprint) edgeBad.push(e.id);
  });
  add("edges", "Relationships", edgeBad, `${doc.edges.length} relationship fingerprints match`);

  // Graph digest over nodes and edges in served order.
  const nodeHashes = await mapChunked(doc.nodes, (n) => sha256Hex(canonicalJson(n)));
  const graph = await sha256Hex(
    doc.nodes.map((n, i) => `N\t${n.key}\t${nodeHashes[i]}\n`).join("") + doc.edges.map((e) => `E\t${e.id}\t${e.fingerprint}\n`).join(""),
  );
  add("graph", "Graph digest", graph === doc.graph.graphDigest ? [] : ["graph digest differs"], `${doc.graph.graphDigest.slice(0, 12)}… recomputed`);

  // Response digest over the whole document.
  const { responseDigest, ...unsigned } = doc;
  const response = await sha256Hex(canonicalJson(unsigned));
  add("response", "Response digest", response === responseDigest ? [] : ["response digest differs"], `${responseDigest.slice(0, 12)}… recomputed`);

  return { ok: checks.every((c) => c.ok), checks, failures };
}
