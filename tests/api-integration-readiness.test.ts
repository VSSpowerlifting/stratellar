/**
 * API integration readiness (manifest 1.1.0): record-level change detection,
 * JSON control status on the legal-status cutoff, the machine-readable licence,
 * CORS on every /api response, the documented field rules, and a sweep of every
 * served API body for unpublished records.
 *
 * Route handlers are called directly; the seed corpus is never edited.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { inflateRawSync } from "node:zlib";

import { buildDatasetManifest, CONTROL_STATUS_URL, MANIFEST_VERSION, RECORD_INDEX_URL } from "@/lib/dataset-manifest";
import { datasetLicense } from "@/lib/dataset-metadata";
import {
  NODE_COLLECTIONS,
  RELATIONSHIPS_CONTRACT_VERSION,
  RELATIONSHIPS_PATH,
  RELATIONSHIPS_SCHEMA,
  SERVED_EVIDENCE_CLASSES,
} from "@/lib/public-relationships";
import { buildDataset, controlMeasuresCsv } from "@/lib/export";
import { buildRecordIndex, canonicalJson, recordDigest, sha256 } from "@/lib/record-index";
import { buildControlStatusReport, controlStatusOn } from "@/lib/control-status";
import { controlEndPassed, controlEntryOn, scheduledControlEntry } from "@/lib/capital-control";
import { getAllControlMeasures, getAllFinancialCommitments } from "@/lib/data";
import { site } from "@/lib/site";
import nextConfig from "../next.config";

const ROOT = process.cwd();
const manifest = buildDatasetManifest();

type Params = Record<string, string>;
type RouteModule = {
  GET: (request: Request, context?: { params: Promise<Params> }) => Response | Promise<Response>;
  generateStaticParams?: () => Params[] | Promise<Params[]>;
};

const routeFile = (path: string) => resolve(ROOT, "app", `.${path.replace("{id}", "[id]")}`, "route.ts");

async function load(file: string): Promise<RouteModule> {
  return (await import(pathToFileURL(file).href)) as RouteModule;
}

async function call(path: string, id?: string): Promise<Response> {
  const file = routeFile(path);
  assert.ok(existsSync(file), `no route file for ${path}`);
  const { GET } = await load(file);
  return id === undefined
    ? GET(new Request(`http://localhost${path}`))
    : GET(new Request(`http://localhost${path.replace("{id}", id)}`), { params: Promise.resolve({ id }) });
}

const getJson = async (path: string, id?: string) => (await call(path, id)).json();

// --- Manifest 1.1.0 ----------------------------------------------------------

test("manifest 1.3.0 keeps every 1.0.0, 1.1.0 and 1.2.0 key in place and appends the corrections and relationships keys", () => {
  assert.equal(MANIFEST_VERSION, "1.3.0");
  assert.deepEqual(Object.keys(manifest), [
    "manifestVersion", "manifestUrl", "corpus", "dates", "coverage", "counts", "fullExport", "formats", "collections",
    "histories", "summaries", "projectPackets", "joins", "outOfCorpusFields", "controlStatus", "financialCounting",
    "outOfScope",
    "license", "changeDetection", "http", "citations", "fieldNotes", "stability",
    // Appended in 1.2.0.
    "corrections",
    // Appended in 1.3.0.
    "relationships",
  ]);
  const join = manifest.joins.find((x) => x.from === "projectDesignations" && x.field === "projectId");
  assert.equal(join?.nullable, false);
  assert.deepEqual(manifest.corrections, [
    {
      version: "1.2.0",
      path: "joins[from=projectDesignations,field=projectId].nullable",
      was: true,
      now: false,
      reason: manifest.corrections[0].reason,
    },
  ]);
  assert.match(manifest.stability.corrections, /listed in the top-level corrections array/);
  // Every endpoint the manifest names has a route.
  for (const path of [
    RECORD_INDEX_URL,
    CONTROL_STATUS_URL,
    ...manifest.citations.formats.flatMap((f) => [f.all, f.record]),
  ]) {
    assert.ok(existsSync(routeFile(path)), `manifest names ${path} but no route serves it`);
  }
});

// --- Record index ------------------------------------------------------------


test("manifest 1.3.0: the relationships key identifies /api/v1/relationships exactly as it serves itself", async () => {
  const r = manifest.relationships;
  assert.equal(r.url, RELATIONSHIPS_PATH);
  assert.equal(r.schema, RELATIONSHIPS_SCHEMA);
  assert.equal(r.contractVersion, RELATIONSHIPS_CONTRACT_VERSION);
  assert.deepEqual(r.evidenceClasses, [...SERVED_EVIDENCE_CLASSES]);
  assert.deepEqual(
    r.nodeTypes,
    Object.entries(NODE_COLLECTIONS).map(([type, v]) => ({ type, collection: v.collection })),
  );
  const body = await getJson(RELATIONSHIPS_PATH);
  assert.equal(body.schema, r.schema);
  assert.equal(body.contractVersion, r.contractVersion);
  assert.deepEqual(body.nodeTypes.map((n: { type: string }) => n.type), r.nodeTypes.map((n) => n.type));
  assert.ok(r.limitations.length > 0);
  // The 1.3.0 corrections array is unchanged: 1.3.0 adds, it corrects nothing.
  assert.equal(manifest.corrections.length, 1);
});

test("manifest 1.3.0: the independent relationships consumer discovers the endpoint from the served manifest", async () => {
  const consumer = await import(pathToFileURL(join(ROOT, "docs/engineering/graph/relationships-consumer.mjs")).href);
  const served = await getJson("/api/v1/dataset-manifest");
  assert.deepEqual(consumer.discover(served), { ok: true, url: RELATIONSHIPS_PATH, contractVersion: RELATIONSHIPS_CONTRACT_VERSION });
  assert.equal(consumer.discover({ ...served, relationships: undefined }).ok, false);
  assert.equal(consumer.discover({ ...served, relationships: { ...served.relationships, schema: "stratellar-relationships/2" } }).ok, false);
});
test("record index digests are recomputable from the list endpoints", async () => {
  const index = await getJson(RECORD_INDEX_URL);
  assert.deepEqual(index, JSON.parse(JSON.stringify(buildRecordIndex())));
  assert.equal(index.indexUrl, RECORD_INDEX_URL);
  assert.equal(index.algorithm, "sha256");
  assert.deepEqual(
    index.collections.map((c: { key: string }) => c.key),
    manifest.collections.map((c) => c.key),
    "the index covers the manifest's collections in manifest order",
  );

  for (const collection of index.collections) {
    const described = manifest.collections.find((c) => c.key === collection.key)!;
    assert.equal(collection.url, described.json, `${collection.key} is hashed from its list endpoint`);
    assert.equal(collection.count, manifest.counts[collection.key as keyof typeof manifest.counts]);

    // A consumer's recomputation from the served list body, with no access to this repository.
    const served: { id: string }[] = await getJson(collection.url);
    const recomputed = served
      .map((r) => ({ id: r.id, sha256: sha256(canonicalJson(r)) }))
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    assert.deepEqual(collection.records, recomputed, `${collection.key} record digests`);
    assert.equal(new Set(recomputed.map((r) => r.id)).size, recomputed.length, `${collection.key} ids are unique`);
    assert.equal(collection.digest, sha256(recomputed.map((r) => `${r.id}\t${r.sha256}\n`).join("")));
  }
  assert.equal(
    index.corpusDigest,
    sha256(index.collections.map((c: { key: string; digest: string }) => `${c.key}\t${c.digest}\n`).join("")),
  );
});

test("record digests track content, not key order or release labels", () => {
  assert.equal(canonicalJson({ b: 1, a: [2, { d: null, c: "x" }] }), '{"a":[2,{"c":"x","d":null}],"b":1}');
  const record = structuredClone(getAllFinancialCommitments()[0]);
  const reordered = Object.fromEntries(Object.entries(record).reverse());
  assert.equal(recordDigest(reordered), recordDigest(record), "key order does not change a digest");
  const edited = { ...record, notes: `${(record as { notes?: string }).notes ?? ""} revised` };
  assert.notEqual(recordDigest(edited), recordDigest(record), "a content change changes the digest");
  assert.equal(buildRecordIndex().corpusDigest, buildRecordIndex().corpusDigest, "deterministic");
  // Date-evaluated views are outside the digests, so the index carries the dates they follow.
  const dated = buildRecordIndex();
  assert.equal(dated.legalStatusAsOf, site.legalStatusAsOf);
  assert.equal(dated.releasedOn, site.lastUpdated);
  assert.match(buildDatasetManifest().changeDetection.derivedViews, /legalStatusAsOf/);
});

// --- Control status on the cutoff ----------------------------------------------

test("control-status JSON applies the shared status rules on legalStatusAsOf", async () => {
  const report = await getJson(CONTROL_STATUS_URL);
  assert.equal(report.asOf, site.legalStatusAsOf);
  assert.equal(report.asOf, manifest.controlStatus.asOfDate);
  const measures = getAllControlMeasures();
  assert.deepEqual(report.measures.map((m: { id: string }) => m.id), measures.map((m) => m.id));
  for (const [i, m] of measures.entries()) {
    const row = report.measures[i];
    assert.equal(row.eventId, m.eventId);
    assert.deepEqual(row.inEffect, controlEntryOn(m, site.legalStatusAsOf), m.id);
    assert.deepEqual(row.scheduled, scheduledControlEntry(m, site.legalStatusAsOf), m.id);
    assert.equal(row.endPassed, controlEndPassed(m, site.legalStatusAsOf), m.id);
    // Entries are verbatim copies of recorded history entries.
    for (const entry of [row.inEffect, row.scheduled].filter(Boolean)) {
      assert.ok(m.statusHistory.some((e) => JSON.stringify(e) === JSON.stringify(entry)), `${m.id} entry is recorded`);
    }
  }
  assert.deepEqual(report, JSON.parse(JSON.stringify(buildControlStatusReport())));
});

test("control-status JSON agrees with the control-measures CSV, except where nothing is yet in effect", () => {
  const [cols, ...rows] = parseCsv(controlMeasuresCsv().replace(/^﻿/, ""));
  const csvRows = new Map(rows.map((cells) => [cells[cols.indexOf("id")], Object.fromEntries(cols.map((c, i) => [c, cells[i]]))] as const));
  const report = buildControlStatusReport();
  let notYetEffective = 0;
  for (const row of report.measures) {
    const csv = csvRows.get(row.id)!;
    assert.ok(csv, `${row.id} in CSV`);
    assert.equal(csv.statusAsOf, report.asOf);
    assert.equal(csv.scheduledStatus, row.scheduled?.status ?? "", `${row.id} scheduledStatus`);
    assert.equal(csv.scheduledStatusFrom, row.scheduled?.date ?? "", `${row.id} scheduledStatusFrom`);
    assert.equal(csv.scheduledStatusUntil, row.scheduled?.until ?? "", `${row.id} scheduledStatusUntil`);
    if (row.inEffect) {
      assert.equal(csv.currentStatus, row.inEffect.status, `${row.id} currentStatus`);
      assert.equal(csv.currentStatusDate, row.inEffect.date ?? "", `${row.id} currentStatusDate`);
      assert.equal(csv.currentStatusUntil, row.inEffect.until ?? "", `${row.id} currentStatusUntil`);
    } else {
      // Documented difference: JSON says nothing is in effect; the CSV falls back to the first entry.
      notYetEffective++;
      const first = getAllControlMeasures().find((m) => m.id === row.id)!.statusHistory[0];
      assert.equal(csv.currentStatus, first.status, `${row.id} CSV fallback`);
    }
  }
  console.log(`control-status: ${report.measures.length} clauses, ${notYetEffective} with nothing in effect on ${report.asOf}`);
});

test("a clause with nothing yet in effect reports inEffect null and its scheduled entry", () => {
  // Fixture: a cloned clause whose only entry is dated after the cutoff. The seed is not edited.
  const m = structuredClone(getAllControlMeasures()[0]);
  m.statusHistory = [{ status: "scheduled", date: "2099-01-01", sourceId: m.statusHistory[0].sourceId }] as typeof m.statusHistory;
  const on = controlStatusOn(m, site.legalStatusAsOf);
  assert.equal(on.inEffect, null);
  assert.deepEqual(on.scheduled, m.statusHistory[0]);
  assert.equal(on.endPassed, false);
});

test("control-measure detail endpoints append statusOn matching the report", async () => {
  const report = buildControlStatusReport();
  for (const row of report.measures) {
    const body = await getJson("/api/v1/control-measures/{id}", row.id);
    assert.equal(Object.keys(body).at(-1), "statusOn", "statusOn is appended after the 1.0.0 keys");
    const { asOf, inEffect, scheduled, endPassed } = row;
    assert.deepEqual(body.statusOn, JSON.parse(JSON.stringify({ asOf, inEffect, scheduled, endPassed })), row.id);
  }
  const m = getAllControlMeasures()[0];
  assert.deepEqual(controlStatusOn(m).asOf, site.legalStatusAsOf);
});

// --- Licence -------------------------------------------------------------------

test("the machine-readable licence mirrors the /data terms and nothing more", async () => {
  const license = datasetLicense();
  assert.deepEqual(manifest.license, license);
  const dataset = buildDataset();
  assert.deepEqual(dataset.license, license);
  assert.equal(Object.keys(dataset).at(-1), "license");

  const page = readFileSync(join(ROOT, "app/data/page.tsx"), "utf8")
    .replace(/<[^>]+>/g, " ")
    .replace(/\{" "\}/g, " ")
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, " ");
  assert.ok(page.includes(license.statement.replace(/\s+/g, " ")), "statement is the /data wording verbatim");
  assert.ok(page.includes("A commercial license is a separate written agreement"));
  assert.ok(readFileSync(join(ROOT, "app/data/page.tsx"), "utf8").includes('href="/intelligence#licensing"'));
  assert.ok(page.includes("please cite the original publisher as well as this database"));
  // The licence-scope notice (N-1) is on the page first and carried verbatim in `quotations`; each named
  // exception appears on the page too.
  const n1 = license.quotations.slice(0, license.quotations.indexOf(" Quotations are reproduced"));
  assert.match(n1, /^Stratellar's CC BY 4\.0 licence applies to the rights Stratellar holds/);
  assert.ok(page.includes(n1), "the N-1 licence-scope notice is the /data wording verbatim");
  for (const term of ["quoteOriginal", "quoteEnSource", "/markets", "Photographs shown on the website"]) {
    assert.ok(page.includes(term), `/data names the exception: ${term}`);
  }
  // No prices, fees or new licence terms are introduced.
  assert.doesNotMatch(JSON.stringify(license), /\$|USD|price|fee|subscription|per seat/i);
  assert.ok(license.excludes.some((e) => e.includes("/markets")), "market data is excluded");
});

// --- CORS and HTTP semantics -----------------------------------------------------

test("every /api response, including 404s, is readable cross-origin", async () => {
  const rules = await nextConfig.headers!();
  const api = rules.find((r) => r.source === "/api/:path*");
  assert.ok(api, "a headers rule covers /api/:path*");
  const h = Object.fromEntries(api.headers.map((x) => [x.key.toLowerCase(), x.value]));
  assert.equal(h["access-control-allow-origin"], "*");
  assert.match(h["access-control-allow-methods"], /\bGET\b/);
  assert.match(h["access-control-allow-headers"], /If-None-Match/i);
  assert.match(h["access-control-expose-headers"], /\bETag\b/);
  assert.ok(!("access-control-allow-credentials" in h), "no credentials are ever involved");
  // The rule has no `has`/`missing` condition, so it applies to error responses too.
  assert.equal(api.has, undefined);
  assert.equal(api.missing, undefined);
});

test("unknown ids return the documented 404 bodies", async () => {
  for (const c of manifest.collections.filter((c) => c.record)) {
    const res = await call(c.record!, "no-such-record");
    assert.equal(res.status, 404, c.record!);
    assert.deepEqual(await res.json(), { error: "not found", id: "no-such-record" });
  }
  for (const f of manifest.citations.formats) {
    const res = await call(f.record, "no-such-record");
    assert.equal(res.status, 404, f.record);
    assert.equal(await res.text(), "not found");
  }
});

// --- Documented field rules -------------------------------------------------------

test("targetScopes rule: all_jurisdictions clauses name no jurisdiction codes", () => {
  const note = manifest.fieldNotes.find((n) => n.field === "controlMeasures.targetScopes[]")!;
  assert.match(note.meaning, /all_jurisdictions/);
  const all = getAllControlMeasures().filter((m) => m.targetScopes.includes("all_jurisdictions"));
  assert.ok(all.length > 0);
  for (const m of all) assert.deepEqual(m.targetJurisdictions, [], `${m.id} is all_jurisdictions with codes`);
});

test("optional keys documented in fieldNotes are genuinely optional in the served data", () => {
  const commitments = getAllFinancialCommitments();
  for (const key of ["lifecycleReview", "associatedProjectIds", "financialAmountHistory"] as const) {
    const present = commitments.filter((c) => key in c).length;
    assert.ok(present < commitments.length, `${key} is documented optional but present everywhere`);
    assert.ok(manifest.fieldNotes.some((n) => n.field === `financialCommitments.${key}` || n.field === `financialCommitments.${key}[]`));
  }
});

// --- Served-output boundary sweep ---------------------------------------------------

const ID_TOKEN = /^(?:cand|org|prj|fin|ctl|dsg|prg|mil|src|fc|rc|review)-[a-z0-9][a-z0-9-]*$/;

function walk(dir: string, ext: RegExp): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, ext));
    else if (ext.test(name)) out.push(p);
  }
  return out;
}

function stringsIn(value: unknown, out: Set<string>) {
  if (typeof value === "string") out.add(value);
  else if (Array.isArray(value)) value.forEach((v) => stringsIn(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => stringsIn(v, out));
}

/** Ids that exist in private or unpublished material (candidates, research queues) but not in the public seed. */
function restrictedIds(): string[] {
  const seed = new Set<string>();
  for (const f of walk(join(ROOT, "data/seed"), /\.json$/)) stringsIn(JSON.parse(readFileSync(f, "utf8")), seed);
  const found = new Set<string>();
  for (const f of [...walk(join(ROOT, "data/candidates"), /\.json$/), ...walk(join(ROOT, "research"), /\.json$/)]) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(f, "utf8"));
    } catch {
      continue;
    }
    const strings = new Set<string>();
    stringsIn(parsed, strings);
    for (const s of strings) if (ID_TOKEN.test(s) && !seed.has(s)) found.add(s);
  }
  return [...found].sort();
}

/** Entries of a stored or deflated ZIP, decoded from its central directory. */
function unzip(buf: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>();
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  assert.ok(eocd >= 0, "zip end record");
  let p = buf.readUInt32LE(eocd + 16);
  const n = buf.readUInt16LE(eocd + 10);
  for (let i = 0; i < n; i++) {
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString("utf8");
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + size);
    entries.set(name, method === 0 ? Buffer.from(data) : inflateRawSync(data));
    p += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

/**
 * Wording known to mention internal paths or draft status inside published
 * records. Each is a data-wording fix queued for human review (PROJECT_STATE.md
 * backlog); the sweep fails on any new occurrence.
 */
const KNOWN_WORDING = [
  { marker: "docs/analysis/", record: "src-mofcom-55" },
  { marker: "This candidate records", record: "mil-au-alcoa-wagerup-groundbreaking-2026-08-24" },
];
const MARKERS = [/data\/candidates/, /candidateId/, /\bcand-[a-z0-9]/, /docs\/analysis\//, /review[- ]queue/i, /This candidate records/];

test("no served API body carries an unpublished record id or internal marker", async () => {
  const restricted = restrictedIds();
  assert.ok(restricted.length > 0, "the sweep has restricted ids to look for");
  // Negative control: the matcher flags a planted id and ignores a longer id that merely starts with it.
  const planted = restricted[0];
  assert.match(`{"id":"${planted}"}`, new RegExp(`(?<![a-z0-9-])${planted}(?![a-z0-9-])`));
  assert.doesNotMatch(`{"id":"${planted}-x"}`, new RegExp(`(?<![a-z0-9-])${planted}(?![a-z0-9-])`));
  const routes = walk(join(ROOT, "app/api"), /^route\.ts$/).sort();
  let served = 0;
  const markerHits = new Map<string, Set<string>>();
  const knownHitBodies = new Map<string, string>();
  for (const file of routes) {
    const mod = await load(file);
    const template = "/" + relative(join(ROOT, "app"), file).replace(/\/route\.ts$/, "");
    const paramSets: Params[] = mod.generateStaticParams ? await mod.generateStaticParams() : [{}];
    for (const params of paramSets) {
      let url = template;
      for (const [k, v] of Object.entries(params)) url = url.replace(`[${k}]`, v);
      const res = await mod.GET(new Request(`http://localhost${url}`), { params: Promise.resolve(params) });
      assert.equal(res.status, 200, url);
      const buf = Buffer.from(await res.arrayBuffer());
      const bodies = url.endsWith(".zip") ? [...unzip(buf)].map(([n, b]) => [`${url}!${n}`, b] as const) : [[url, buf] as const];
      for (const [where, body] of bodies) {
        served++;
        const text = body.toString("utf8");
        for (const id of restricted) {
          if (!text.includes(id)) continue;
          assert.doesNotMatch(text, new RegExp(`(?<![a-z0-9-])${id}(?![a-z0-9-])`), `${where} serves unpublished id ${id}`);
        }
        for (const marker of MARKERS) {
          if (marker.test(text)) {
            const set = markerHits.get(marker.source) ?? new Set<string>();
            set.add(where);
            markerHits.set(marker.source, set);
            knownHitBodies.set(where, text);
          }
        }
      }
    }
  }
  // Only the two known wording occurrences may appear: each body that carries one must also carry the
  // known record, at least as many times as the marker occurs (see the seed-level pin below).
  for (const [marker, where] of markerHits) {
    const known = KNOWN_WORDING.find((k) => new RegExp(marker).test(k.marker));
    assert.ok(known, `marker /${marker}/ found in ${[...where].join(", ")}`);
  }
  for (const [where, text] of knownHitBodies) {
    for (const k of KNOWN_WORDING) {
      const hits = text.split(k.marker).length - 1;
      if (!hits) continue;
      const ids = text.match(new RegExp(`(?<![a-z0-9-])${k.record}(?![a-z0-9-])`, "g"))?.length ?? 0;
      assert.ok(ids >= 1, `${where}: "${k.marker}" appears without record ${k.record}`);
      assert.ok(hits <= ids, `${where}: "${k.marker}" appears ${hits} times but ${k.record} only ${ids}`);
    }
  }
  console.log(`boundary sweep: ${served} bodies from ${routes.length} routes, ${restricted.length} restricted ids, markers: ${[...markerHits.keys()].join(" | ") || "none"}`);
});

test("known internal wording sits only in its pinned seed record", () => {
  const holders = new Map<string, string[]>();
  for (const file of readdirSync(join(ROOT, "data/seed")).filter((f) => f.endsWith(".json")).sort()) {
    const json = JSON.parse(readFileSync(join(ROOT, "data/seed", file), "utf8"));
    const rows: { id?: string }[] = Array.isArray(json) ? json : (Object.values(json).find(Array.isArray) as { id?: string }[]) ?? [];
    for (const row of rows) {
      const text = JSON.stringify(row);
      for (const k of KNOWN_WORDING) {
        if (text.includes(k.marker)) holders.set(k.marker, [...(holders.get(k.marker) ?? []), `${row.id}`]);
      }
    }
  }
  for (const k of KNOWN_WORDING) assert.deepEqual(holders.get(k.marker), [k.record], k.marker);
});

test("the build graph does not load files from the research/ working directory", () => {
  // Offline tooling that reads research/ registers; none is imported by a page or route.
  const OFFLINE = new Set(["lib/controls-source-watch.ts", "lib/controls-feed-io.ts", "lib/controls-review-overlay.ts"]);
  const loadsResearch = /(?:from\s+|import\(\s*|require\(\s*|readFileSync\(\s*|join\([^)]*)['"`](?:\.\.\/)*(?:\.\/)?research\//;
  const offenders: string[] = [];
  for (const dir of ["app", "components", "lib"]) {
    for (const file of walk(join(ROOT, dir), /\.(ts|tsx|js|mjs)$/)) {
      const rel = relative(ROOT, file);
      const src = readFileSync(file, "utf8");
      if (OFFLINE.has(rel)) continue;
      if (loadsResearch.test(src) || /['"`]research\/[^'"`]*\.json['"`]/.test(src)) offenders.push(rel);
      // Routes and pages must not reach the offline modules either.
      if ((rel.startsWith("app/") || rel.startsWith("components/")) && /controls-(source-watch|feed-io|review-overlay)['"]/.test(src)) {
        offenders.push(`${rel} imports an offline research module`);
      }
    }
  }
  assert.deepEqual(offenders, []);
  // The git-tracked status of the candidates directory is unchanged: only the README and the example fixture.
  const tracked = execFileSync("git", ["ls-files", "data/candidates"], { cwd: ROOT }).toString().trim().split("\n");
  assert.deepEqual(tracked.sort(), ["data/candidates/README.md", "data/candidates/candidates.example.json"]);
});

/** RFC 4180 parser for the export CSVs (CRLF rows, quoted cells that may hold newlines). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\r" && text[i + 1] === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; i++; }
    else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
