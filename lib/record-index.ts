/**
 * Content-derived change detection for the curated corpus, served at
 * `/api/v1/record-index`.
 *
 * Each record is hashed exactly as its collection's list endpoint serves it:
 * SHA-256 of the record's canonical JSON (object keys sorted recursively, no
 * whitespace, UTF-8). A consumer compares these digests with the ones it
 * stored last time and fetches only what changed. Collection and corpus
 * digests let it skip a collection, or the whole corpus, in one comparison.
 *
 * The digests change when, and only when, a served record's content changes.
 * They are deliberately independent of `corpus.version` and `releasedOn`,
 * which are editorial release labels and can stay fixed while records are
 * revised. Detail envelopes (`/api/v1/{collection}/{id}`) bundle linked
 * records, so an envelope can change when a linked record changes even if the
 * record's own digest does not; use the linked records' digests for that.
 *
 * Deterministic: no wall-clock reads, no randomness, collections in manifest
 * order and records sorted by id.
 */
import { createHash } from "node:crypto";
import {
  getAllControlMeasures,
  getAllEvents,
  getAllFinancialCommitments,
  getAllFramingClaims,
  getAllJurisdictions,
  getAllMaterials,
  getAllOrganizations,
  getAllProgrammes,
  getAllProjectDesignations,
  getAllProjectMilestones,
  getAllProjects,
  getAllSources,
} from "./data";
import type { DatasetCollectionKey } from "./dataset-metadata";
import { site } from "./site";

export const RECORD_INDEX_VERSION = "1.0.0";
export const RECORD_INDEX_PATH = "/api/v1/record-index";

export const CANONICALIZATION =
  "SHA-256 (lowercase hex) of the record as its list endpoint serves it, re-serialized as JSON with object keys sorted by UTF-16 code unit order at every depth, array order kept, no insignificant whitespace, UTF-8. Strings and numbers are written as ECMAScript JSON.stringify writes them: non-ASCII characters as raw UTF-8, with only the escapes JSON requires (quotation mark, backslash, \\b \\f \\n \\r \\t, and \\u00XX for other control characters below U+0020). In Python: json.dumps(record, sort_keys=True, separators=(\",\", \":\"), ensure_ascii=False).encode(\"utf-8\").";

/** JSON with object keys sorted recursively. Array order is meaningful and kept. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    // JSON.stringify(undefined) is undefined; records never hold it at the top level.
    return JSON.stringify(value) ?? "null";
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => (v === undefined ? "null" : canonicalJson(v))).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(",")}}`;
}

export const sha256 = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");

/** Digest of one record, as a consumer can recompute it from the list endpoint. */
export const recordDigest = (record: unknown) => sha256(canonicalJson(record));

type IndexedCollection = {
  key: DatasetCollectionKey;
  /** List endpoint whose records are hashed. */
  url: string;
  load: () => readonly { id: string }[];
};

/** The corpus collections, in dataset-manifest order. The watchlist is a work register, not corpus records. */
const INDEXED: IndexedCollection[] = [
  { key: "events", url: "/api/v1/events", load: getAllEvents },
  { key: "framing", url: "/api/v1/framing", load: getAllFramingClaims },
  { key: "materials", url: "/api/v1/materials", load: getAllMaterials },
  { key: "jurisdictions", url: "/api/v1/actors", load: getAllJurisdictions },
  { key: "sources", url: "/api/v1/sources", load: getAllSources },
  { key: "financialCommitments", url: "/api/v1/financial-commitments", load: getAllFinancialCommitments },
  { key: "controlMeasures", url: "/api/v1/control-measures", load: getAllControlMeasures },
  { key: "organizations", url: "/api/v1/organizations", load: getAllOrganizations },
  { key: "projects", url: "/api/v1/projects", load: getAllProjects },
  { key: "programmes", url: "/api/v1/programmes", load: getAllProgrammes },
  { key: "projectDesignations", url: "/api/v1/project-designations", load: getAllProjectDesignations },
  { key: "projectMilestones", url: "/api/v1/project-milestones", load: getAllProjectMilestones },
];

const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Digest over `id<TAB>sha256<LF>` lines, sorted by id: independent of list order. */
const collectionDigest = (records: { id: string; sha256: string }[]) =>
  sha256(records.map((r) => `${r.id}\t${r.sha256}\n`).join(""));

export function buildRecordIndex() {
  const collections = INDEXED.map(({ key, url, load }) => {
    const records = load()
      .map((r) => ({ id: r.id, sha256: recordDigest(r) }))
      .sort(byId);
    return { key, url, count: records.length, digest: collectionDigest(records), records };
  });
  const corpusDigest = sha256(collections.map((c) => `${c.key}\t${c.digest}\n`).join(""));
  return {
    indexVersion: RECORD_INDEX_VERSION,
    indexUrl: RECORD_INDEX_PATH,
    corpusVersion: site.version,
    releasedOn: site.lastUpdated,
    legalStatusAsOf: site.legalStatusAsOf,
    algorithm: "sha256",
    canonicalization: CANONICALIZATION,
    collectionDigest: "SHA-256 of one line per record, `id` TAB `sha256` LF, records sorted by id.",
    corpusDigestRule: "SHA-256 of one line per collection, `key` TAB `digest` LF, in the order listed here.",
    notes: [
      "A digest changes when, and only when, the served record's content changes. corpus.version and releasedOn are editorial release labels; they can stay fixed while records change, so do not use them to detect updates.",
      "A record id absent from a later index is no longer served. Treat it as withdrawn from public output; the index does not say why.",
      "Detail endpoints (/api/v1/{collection}/{id}) bundle linked records and derived fields, so a detail response can change when a linked record changes. Track the linked records' digests, or the response ETag, for those.",
      "The digests cover records only. Derived views are evaluated on dates: /api/v1/control-status and the statusOn block of control-measure detail responses on legalStatusAsOf, and the capital-control and capital-intelligence summaries on legalStatusAsOf and releasedOn. They can change while every digest stays the same, so refetch them when either date changes, or revalidate them with ETag.",
    ],
    corpusDigest,
    collections,
  };
}

export type RecordIndex = ReturnType<typeof buildRecordIndex>;
