/**
 * The ten demonstration items, checked by the independent consumer in
 * docs/engineering/distribution/package-consumer.mjs against packages built from the synthetic
 * fixtures. The consumer imports nothing from the repository; this test only builds the packages
 * and hands their directories over.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { SYNTHETIC_CANARY, SYNTHETIC_ID_MARK } from "../lib/distribution-contract";
import { buildFixtures } from "../scripts/build-distribution-fixtures";
import * as consumerModule from "../docs/engineering/distribution/package-consumer.mjs";

const ROOT = process.cwd();
const TMP = realpathSync(tmpdir());
const OUT = mkdtempSync(path.join(TMP, "stratellar-consumer-"));
process.on("exit", () => rmSync(OUT, { recursive: true, force: true }));
const DIGESTS = buildFixtures(OUT, ROOT);
const dir = (name: string) => path.join(OUT, name);

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- package JSON is read untyped, as a consumer would
type Json = Record<string, any>;
/** The consumer as a downstream user sees it: functions over untyped package JSON. */
const consumer = consumerModule as unknown as Record<string, (...args: unknown[]) => Json>;
const readJson = (p: string): Json => JSON.parse(readFileSync(p, "utf8"));
function allText(d: string): string {
  let s = "";
  for (const e of readdirSync(d, { withFileTypes: true, recursive: true })) if (e.isFile()) s += readFileSync(path.join(e.parentPath, e.name), "utf8");
  return s;
}
/** A copy of a package to tamper with. */
function copyOf(name: string): string {
  const d = mkdtempSync(path.join(OUT, `tamper-${name}-`));
  cpSync(dir(name), d, { recursive: true });
  return d;
}

test("1 open projection: the open package carries the public corpus and graph only", () => {
  const r = consumer.report(dir("open"));
  assert.equal(r.ok, true, JSON.stringify(r, null, 1).slice(0, 2000));
  assert.deepEqual(Object.keys(r.rights.byCategory), ["open"]);
  const g = readJson(path.join(dir("open"), "graph.json"));
  const pub = readJson(path.join(dir("open"), "manifest.json"));
  assert.equal(g.graphDigest, pub.graphDigest);
  // Only the package's own references (pkg-syn-, rcp-syn-, agr-syn-) are synthetic; no record or edge is.
  assert.ok(!allText(path.join(dir("open"), "records")).includes(SYNTHETIC_ID_MARK));
  for (const f of ["graph.json", "record-index.json", "lifecycle.json"]) assert.ok(!readFileSync(path.join(dir("open"), f), "utf8").includes(SYNTHETIC_ID_MARK), f);
});

test("2 commercial projection: approved commercial records arrive; private and unapproved ones do not", () => {
  const p = consumer.loadPackage(dir("commercial"));
  const r = consumer.report(dir("commercial"));
  assert.equal(r.ok, true, JSON.stringify(r.integrity.errors));
  const orgs = p.records.organizations.map((o: Json) => o.id);
  assert.ok(orgs.includes("org-syn-alpha"));
  assert.ok(orgs.includes("org-syn-delta"));
  assert.ok(!orgs.includes("org-syn-epsilon"), "private_ip never ships");
  assert.ok(!orgs.includes("org-syn-zeta"), "an unapproved review never ships");
  assert.ok(p.records.projects.some((x: Json) => x.id === "prj-syn-beta"));
  assert.ok(r.rights.byCategory.commercial >= 3);
});

test("3 rights and coverage metadata: licence references, counts and limitations are stated and agree", () => {
  for (const name of ["open", "evaluation", "commercial"]) {
    const r = consumer.report(dir(name));
    assert.equal(r.accepted.ok && r.rights.ok && r.coverage.ok, true, name);
    assert.ok(r.coverage.limitations.length > 0);
  }
  assert.deepEqual(consumer.report(dir("open")).rights.licences, { open: "CC-BY-4.0" });
  assert.equal(consumer.report(dir("commercial")).rights.licences.commercial, "stratellar-written-agreement");
});

test("4 stable ids: public records keep their public ids and digests in every package", () => {
  const open = consumer.loadPackage(dir("open")).recordIndex;
  const com = consumer.loadPackage(dir("commercial")).recordIndex;
  for (const [k, ids] of Object.entries(open as Json))
    for (const [id, digest] of Object.entries(ids as Json)) {
      if (k === "sources" && id === "src-5n-germanium-2024") continue; // annotated, still the same record
      assert.equal(com[k]?.[id], digest, `${k}/${id}`);
    }
  assert.equal(com.sources["src-5n-germanium-2024"], open.sources["src-5n-germanium-2024"]);
});

test("5 relationship and evidence filtering: every edge and citation resolves inside the audience's view", () => {
  const ev = consumer.loadPackage(dir("evaluation"));
  assert.equal(consumer.references(ev).ok, true);
  const delta = ev.records.organizations.find((o: Json) => o.id === "org-syn-delta");
  assert.ok(delta, "the public_evaluation record arrives");
  assert.equal(delta.notes, undefined, "its commercial field does not");
  assert.ok(!ev.graph.nodes.some((n: Json) => n.key.includes("org-syn-alpha")));
  assert.ok(!ev.graph.edges.some((e: Json) => `${e.from}${e.to}`.includes("prj-syn-beta")));
  // A consumer would catch an edge whose endpoint is missing.
  const broken = { ...ev, graph: { ...ev.graph, edges: [...ev.graph.edges, { id: "x", from: "organizations/org-syn-alpha", to: ev.graph.nodes[0].key, fingerprint: "0" }] } };
  assert.equal(consumer.references(broken).ok, false);
});

test("6 lifecycle and sync: a v1 store reaches v2 through changes.json; retired ids resolve", () => {
  const r: Json = consumer.report(dir("commercial"), dir("commercial-v2"));
  assert.equal(r.sync.ok, true, JSON.stringify(r.sync.errors));
  assert.equal(r.sync.modified, 1);
  assert.deepEqual(r.sync.removed.map((x: Json) => [x.id, x.now.status, x.now.into]), [["org-syn-delta", "merged", "org-syn-alpha"]]);
  const v2 = consumer.loadPackage(dir("commercial-v2"));
  assert.deepEqual(consumer.resolveId(v2, "organizations", "org-syn-old-alpha"), { status: "merged", id: "org-syn-old-alpha", into: "org-syn-alpha" });
  // Changes made against another package are refused.
  assert.equal(consumer.sync(consumer.loadPackage(dir("open")), v2).ok, false);
});

test("7 determinism and integrity: a rebuild is byte-identical, and any tampering is caught", () => {
  const again = mkdtempSync(path.join(OUT, "again-"));
  buildFixtures(again, ROOT);
  for (const name of ["open", "evaluation", "commercial", "commercial-v2"]) assert.equal(allText(path.join(again, name)), allText(dir(name)), name);
  const t = copyOf("open");
  const f = path.join(t, "records", "organizations.json");
  writeFileSync(f, readFileSync(f, "utf8").replace('"name"', '"name "'));
  const r = consumer.report(t);
  assert.equal(r.integrity.ok, false);
  assert.ok(r.integrity.errors.some((e: string) => e.startsWith("records/organizations.json")));

  // The delivered manifest digest anchors the package; without it, a consistent rewrite would pass.
  assert.equal(consumer.report(dir("open"), null, { expectManifestDigest: DIGESTS.open }).ok, true);
  assert.equal(consumer.report(dir("open"), null, { expectManifestDigest: DIGESTS.evaluation }).ok, false);

  const errs = (edit: (d: string) => void) => {
    const d = copyOf("commercial");
    edit(d);
    const rr = consumer.report(d);
    return rr.ok ? "" : JSON.stringify(rr);
  };
  // A rewrite that updates the file's own hash still fails the row order and rights-count checks.
  const rewrite = (d: string, rel: string, edit: (v: Json) => Json) => {
    const f = path.join(d, rel);
    const text = JSON.stringify(edit(readJson(f)), null, 2) + "\n";
    writeFileSync(f, text);
    const m = readJson(path.join(d, "manifest.json"));
    m.files[rel] = { ...m.files[rel], sha256: consumer.sha256(text), bytes: Buffer.byteLength(text) };
    writeFileSync(path.join(d, "manifest.json"), JSON.stringify(m, null, 2) + "\n");
  };
  assert.match(errs((d) => rewrite(d, "records/organizations.json", (v) => [...(v as unknown as Json[])].reverse() as unknown as Json)), /not sorted by id/);
  assert.match(errs((d) => rewrite(d, "records/organizations.json", (v) => ((v as unknown as Json[])[0]._rights.ipBasis = "stratellar_analysis", v))), /ipBasisCounts/);
  assert.match(errs((d) => {
    unlinkSync(path.join(d, "lifecycle.json"));
    const m = readJson(path.join(d, "manifest.json"));
    delete m.files["lifecycle.json"];
    writeFileSync(path.join(d, "manifest.json"), JSON.stringify(m, null, 2) + "\n");
  }), /required file lifecycle.json/);
  // A record label the contract does not define, and a category stated to reach an audience it does not.
  assert.match(errs((d) => rewrite(d, "records/organizations.json", (v) => ((v as unknown as Json[])[0]._rights.audiences = ["public"], v))), /unknown _rights key/);
  assert.match(errs((d) => {
    const f = path.join(d, "manifest.json");
    const m = readJson(f);
    m.rights.categories.commercial.audiences = ["public", "licensee"];
    writeFileSync(f, JSON.stringify(m, null, 2) + "\n");
  }), /states audiences/);
  // A change file that names a different previous package than the manifest.
  {
    const d = copyOf("commercial-v2");
    rewrite(d, "changes.json", (v) => ((v.previousPackage = { ...v.previousPackage, packageId: "other-package" }), v));
    const rr = consumer.report(d);
    assert.equal(rr.ok, false);
    assert.match(JSON.stringify(rr), /different earlier package/);
  }
  assert.match(errs((d) => {
    unlinkSync(path.join(d, "graph.json"));
    symlinkSync(path.join(dir("commercial"), "graph.json"), path.join(d, "graph.json"));
  }), /symlink/);
});

test("8 rejection of unknown data: unknown schema, keys, categories, licences and files are refused", () => {
  const base = consumer.loadPackage(dir("evaluation"));
  const variant = (edit: (m: Json) => void) => {
    const m = structuredClone(base.manifest);
    edit(m);
    return consumer.accepted({ ...base, manifest: m });
  };
  assert.equal(variant((m) => (m.schema = "stratellar-package/2")).ok, false);
  assert.equal(variant((m) => (m.extra = 1)).ok, false);
  assert.equal(variant((m) => m.categories.push("private_ip")).ok, false);
  assert.equal(variant((m) => (m.rights.categories.open.licenceRef = "CC0")).ok, false);
  assert.equal(variant((m) => (m.audience = "public")).ok, false, "public_evaluation may not reach the public");
  const t = copyOf("evaluation");
  writeFileSync(path.join(t, "extra.json"), "{}\n");
  assert.ok(consumer.integrity(consumer.loadPackage(t)).errors.includes("unlisted file extra.json"));
  // A row whose category the package does not hold is refused by the consumer's own check.
  const rows: Json = structuredClone(base.records);
  rows.organizations[0]._rights = { ...rows.organizations[0]._rights, category: "commercial" };
  assert.equal(consumer.rights({ ...base, records: rows }).ok, false);
});

test("9 leak prevention: open and evaluation packages hold no canary text and no restricted id", () => {
  for (const name of ["open", "evaluation"]) {
    const text = allText(dir(name));
    assert.ok(!text.includes(SYNTHETIC_CANARY), name);
    for (const id of ["org-syn-alpha", "org-syn-epsilon", "org-syn-zeta", "prj-syn-beta", "src-syn-gamma-brief", "fin-syn-eta-loan", "example.invalid"])
      assert.ok(!text.includes(id), `${name} contains ${id}`);
  }
  assert.ok(!allText(dir("commercial")).includes("org-syn-epsilon"));
});

test("10 downstream consumption: the consumer runs as a separate Node process with no repository import", () => {
  const src = readFileSync(path.join(ROOT, "docs/engineering/distribution/package-consumer.mjs"), "utf8");
  for (const m of src.matchAll(/^import .* from "([^"]+)";$/gm)) assert.ok(m[1].startsWith("node:"), m[1]);
  const out = execFileSync(process.execPath, ["docs/engineering/distribution/package-consumer.mjs", dir("commercial"), dir("commercial-v2")], { cwd: ROOT, encoding: "utf8" });
  const r = JSON.parse(out);
  assert.equal(r.ok, true);
  assert.equal(r.package.audience, "licensee");
});

test("public record index and dataset manifest are identical with the private corpus configured", () => {
  const corpus = mkdtempSync(path.join(OUT, "corpus-"));
  cpSync(path.join(ROOT, "tests/fixtures/distribution/private-corpus"), corpus, { recursive: true });
  const script = 'import { buildRecordIndex } from "./lib/record-index"; import { buildDatasetManifest } from "./lib/dataset-manifest"; process.stdout.write(JSON.stringify([buildRecordIndex(), buildDatasetManifest()]));';
  const run = (env: NodeJS.ProcessEnv) => execFileSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", script], { cwd: ROOT, encoding: "utf8", env, maxBuffer: 64 * 1024 * 1024 });
  const env = { ...process.env };
  delete env.STRATELLAR_PRIVATE_CORPUS_DIR;
  const without = run(env);
  const withCorpus = run({ ...env, STRATELLAR_PRIVATE_CORPUS_DIR: corpus });
  assert.ok(without.length > 1000);
  assert.equal(withCorpus, without);
  assert.ok(!withCorpus.includes(SYNTHETIC_ID_MARK));
});
