/**
 * The private layer: loading a private corpus, projecting it for an audience, and writing and
 * verifying a package. Every corpus here is the synthetic fixture (tests/fixtures/distribution/),
 * copied to a temporary directory outside the repository and edited per test.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { SYNTHETIC_CANARY } from "../lib/distribution-contract";
import { buildPublishedIntelligenceGraph } from "../lib/intelligence-graph-data";
import { loadLifecycleRegistry } from "../lib/lifecycle";
import { loadPrivateCorpus, loadPublicSeed, mergeCorpus, PrivateCorpusError, reviewPermitsPackaging, type PrivateReview } from "../lib/private/corpus";
import { FsGuardError, guardOutputDir, PACKAGE_MANIFEST_SCHEMA } from "../lib/private/fs-guard";
import { projectGraph } from "../lib/private/graph-projection";
import { buildPackage, readPreviousPackage, stableJson, verifyPackage, writePackage, PackageError, validatePackageSpec } from "../lib/private/package";
import { assertNoLeak, LeakError, normalizeScope, projectCorpus } from "../lib/private/projection";
import { canonicalJson } from "../lib/record-index";
import { createHash } from "node:crypto";

const sha256 = (t: string) => createHash("sha256").update(t, "utf8").digest("hex");

const ROOT = process.cwd();
/** The resolved temporary directory: on macOS tmpdir() sits behind the /var symlink, which the output guard refuses. */
const TMP = realpathSync(tmpdir());
/** One scratch root per run under TMP, removed on exit, so corpus copies and packages never accumulate. */
const SCRATCH = mkdtempSync(path.join(TMP, "stratellar-private-layer-"));
process.on("exit", () => rmSync(SCRATCH, { recursive: true, force: true }));
const FIXTURE = path.join(ROOT, "tests", "fixtures", "distribution", "private-corpus");
const SPECS = path.join(ROOT, "tests", "fixtures", "distribution", "specs");
const publicSeed = loadPublicSeed(ROOT);
const publicLifecycle = loadLifecycleRegistry(ROOT);

type Json = Record<string, unknown>;
const readJson = (p: string) => JSON.parse(readFileSync(p, "utf8")) as Json;
const writeJson = (p: string, v: unknown) => writeFileSync(p, JSON.stringify(v, null, 2));
const spec = (name: string) => validatePackageSpec(readJson(path.join(SPECS, `${name}.json`)));

/** A temporary copy of the fixture corpus outside the repository, optionally edited. */
function corpusCopy(edit?: (docs: { corpus: Json; rights: Json; review: Json; lifecycle: Json }, dir: string) => void): string {
  const dir = path.join(mkdtempSync(path.join(SCRATCH, "stratellar-corpus-")), "corpus");
  cpSync(FIXTURE, dir, { recursive: true });
  if (edit) {
    const docs = {
      corpus: readJson(path.join(dir, "corpus.json")),
      rights: readJson(path.join(dir, "rights.json")),
      review: readJson(path.join(dir, "review.json")),
      lifecycle: readJson(path.join(dir, "lifecycle.json")),
    };
    edit(docs, dir);
    for (const [k, v] of Object.entries(docs)) writeJson(path.join(dir, `${k}.json`), v);
  }
  return dir;
}

const load = (dir: string) => loadPrivateCorpus({ dir, repoRoot: ROOT, publicSeed, publicLifecycle });
const merged = (dir = corpusCopy()) => mergeCorpus(publicSeed, publicLifecycle, load(dir));
const orgs = (docs: { corpus: Json }) => (docs.corpus.collections as Json).organizations as Json[];
const privRights = (docs: { rights: Json }) => docs.rights.private as Json;

function expectCorpusError(dir: string, code: string, pattern?: RegExp) {
  assert.throws(
    () => load(dir),
    (e: unknown) => e instanceof PrivateCorpusError && e.code === code && (!pattern || pattern.test(e.message)),
  );
}

// ---- loading ---------------------------------------------------------------------------------

test("corpus: the synthetic fixture loads from outside the repository", () => {
  const c = load(corpusCopy());
  assert.equal(c.synthetic, true);
  assert.deepEqual(Object.keys(c.collections).sort(), ["financialCommitments", "organizations", "projects", "sources"]);
});

test("corpus: a corpus inside the repository is refused unless it is the synthetic fixture and the flag is set", () => {
  expectCorpusError(FIXTURE, "private_corpus_inside_repository");
  const c = loadPrivateCorpus({ dir: FIXTURE, repoRoot: ROOT, allowSyntheticFixture: true, publicSeed, publicLifecycle });
  assert.equal(c.synthetic, true);
  // The flag does not open any other in-repository directory.
  assert.throws(
    () => loadPrivateCorpus({ dir: path.join(ROOT, "data", "seed"), repoRoot: ROOT, allowSyntheticFixture: true, publicSeed, publicLifecycle }),
    (e: unknown) => e instanceof PrivateCorpusError && e.code === "private_corpus_inside_repository",
  );
});

test("corpus: an unset, relative or missing directory fails closed", () => {
  const saved = process.env.STRATELLAR_PRIVATE_CORPUS_DIR;
  delete process.env.STRATELLAR_PRIVATE_CORPUS_DIR;
  try {
    assert.throws(() => loadPrivateCorpus({ repoRoot: ROOT }), (e: unknown) => e instanceof PrivateCorpusError && e.code === "private_corpus_not_configured");
  } finally {
    if (saved !== undefined) process.env.STRATELLAR_PRIVATE_CORPUS_DIR = saved;
  }
  expectCorpusError("relative/corpus", "private_corpus_path_not_absolute");
  expectCorpusError(path.join(TMP, "stratellar-no-such-corpus-dir"), "private_corpus_missing_file");
});

test("corpus: a symlinked corpus file is refused", () => {
  const dir = corpusCopy();
  const elsewhere = mkdtempSync(path.join(SCRATCH, "stratellar-elsewhere-"));
  cpSync(path.join(dir, "rights.json"), path.join(elsewhere, "rights.json"));
  rmSync(path.join(dir, "rights.json"));
  symlinkSync(path.join(elsewhere, "rights.json"), path.join(dir, "rights.json"));
  expectCorpusError(dir, "private_corpus_symlink");
});

test("corpus: ids that collide with public or retired public ids, or break the grammar, are refused", () => {
  expectCorpusError(corpusCopy((d) => (orgs(d)[0].id = "org-5n-plus")), "private_corpus_invalid", /collides with public/);
  expectCorpusError(corpusCopy((d) => (orgs(d)[0].id = "Org_Syn_Bad")), "private_corpus_invalid", /id grammar/);
  const sources = (d: { corpus: Json }) => (d.corpus.collections as Json).sources as Json[];
  expectCorpusError(
    corpusCopy((d) => (sources(d)[0].id = "src-interos-graphite-2023")),
    "private_corpus_invalid",
    /retired in the public lifecycle registry/,
  );
});

test("corpus: rights cannot open a private record, widen a field, rule on id, or narrow a public record", () => {
  expectCorpusError(corpusCopy((d) => ((privRights(d)["organizations/org-syn-alpha"] as Json).category = "open")), "private_corpus_invalid", /cannot be open/);
  expectCorpusError(
    corpusCopy((d) => ((privRights(d)["organizations/org-syn-alpha"] as Json).fieldCategories = { notes: "public_evaluation" })),
    "private_corpus_invalid",
    /would widen/,
  );
  expectCorpusError(corpusCopy((d) => ((privRights(d)["organizations/org-syn-alpha"] as Json).fieldCategories = { id: "private_ip" })), "private_corpus_invalid", /identity field/);
  expectCorpusError(
    corpusCopy((d) => ((d.rights.public as Json)["sources/src-5n-germanium-2024"] = { category: "commercial", ipBasis: "third_party_source" })),
    "private_corpus_invalid",
    /never narrow/,
  );
  expectCorpusError(corpusCopy((d) => delete privRights(d)["projects/prj-syn-beta"]), "private_corpus_invalid", /no rights.json private entry/);
  // A field rule must be a field path that covers a field of the record; otherwise the field would ship.
  for (const key of ["Notes", "notes[0]", "notes ", "note", "notes.x"])
    expectCorpusError(
      corpusCopy((d) => ((privRights(d)["organizations/org-syn-delta"] as Json).fieldCategories = { [key]: "commercial" })),
      "private_corpus_invalid",
      /not a field path|covers no field/,
    );
  // A public source is published openly: an annotation cannot call its terms confidential.
  expectCorpusError(
    corpusCopy((d) => (((d.rights.public as Json)["sources/src-5n-germanium-2024"] as Json).sourceTerms = "confidential_source")),
    "private_corpus_invalid",
    /public_web or not_assessed/,
  );
});

test("corpus: an unresolved reference from a private record is refused", () => {
  expectCorpusError(
    corpusCopy((d) => (((d.corpus.collections as Json).projects as Json[])[0].sponsorOrgIds = ["org-syn-nowhere"])),
    "private_corpus_invalid",
    /not a public or private organizations record/,
  );
});

test("review: nothing admits itself", () => {
  const approved: PrivateReview = { status: "approved", basis: "source_review", preparedBy: "maintainer", approvedBy: "a maintainer", approvedOn: "2026-11-03" };
  assert.deepEqual(reviewPermitsPackaging(approved), { ok: true });
  assert.equal(reviewPermitsPackaging(undefined).ok, false);
  assert.equal(reviewPermitsPackaging({ status: "pending_maintainer", basis: "source_review", preparedBy: "maintainer" }).ok, false);
  assert.equal(reviewPermitsPackaging({ ...approved, approvedBy: "  " }).ok, false);
  assert.equal(reviewPermitsPackaging({ ...approved, preparedBy: "ai_assisted", preparerIdentity: "drafting-model", approvedBy: "AI assisted" }).ok, false);
  // Near copies of a preparer label or identity are refused, and a non-maintainer preparer must be named.
  const ai = { ...approved, preparedBy: "ai_assisted" as const, preparerIdentity: "Claude" };
  for (const approvedBy of ["AI-assisted", "AI\u2011assisted", "ai_assisted", "Claude Opus", "claude", "the assistant", "research bot"])
    assert.equal(reviewPermitsPackaging({ ...ai, approvedBy }).ok, false, approvedBy);
  assert.equal(reviewPermitsPackaging({ ...approved, preparedBy: "automated", preparerIdentity: "x-engine", approvedBy: "automation" }).ok, false);
  assert.equal(reviewPermitsPackaging({ ...approved, preparedBy: "automated", approvedBy: "a maintainer" }).ok, false, "no preparerIdentity");
  assert.equal(reviewPermitsPackaging({ ...ai, approvedBy: "a maintainer" }).ok, true);
  assert.equal(reviewPermitsPackaging({ ...approved, preparedBy: "automated", approvedBy: "automated" }).ok, false);
  assert.equal(reviewPermitsPackaging({ ...approved, preparedBy: "automated", preparerIdentity: "research-engine", approvedBy: "Research-Engine" }).ok, false);
  assert.equal(reviewPermitsPackaging({ ...approved, preparedBy: "automated", preparerIdentity: "research-engine", approvedBy: "a maintainer" }).ok, true);
});

// ---- projection ------------------------------------------------------------------------------

test("projection: the public projection with a private corpus present is the public seed (F5 parity)", () => {
  const p = projectCorpus(merged(), spec("open").scope);
  for (const [k, rows] of Object.entries(publicSeed)) assert.equal(canonicalJson(p.collections[k]), canonicalJson(rows), k);
  const g = projectGraph(p);
  const pub = buildPublishedIntelligenceGraph();
  assert.equal(g.graphDigest, pub.graphDigest);
  assert.equal(canonicalJson(g.nodes), canonicalJson(pub.nodes));
  assert.equal(canonicalJson(g.edges), canonicalJson(pub.edges));
  // The public-only projection is the same projection.
  const q = projectCorpus(mergeCorpus(publicSeed, publicLifecycle, null), spec("open").scope);
  assert.equal(p.digests.projectionDigest, q.digests.projectionDigest);
  // A private annotation of a public record (ipBasis, sourceTerms) never reaches the public audience.
  for (const r of p.rights.values()) assert.deepEqual(r, { category: "open", ipBasis: "not_assessed" });
  const open = buildPackage({ merged: merged(), spec: spec("open") });
  const openPublicOnly = buildPackage({ merged: mergeCorpus(publicSeed, publicLifecycle, null), spec: spec("open") });
  for (const [f, text] of open.files) assert.equal(text, openPublicOnly.files.get(f), f);
});

test("projection: categories, review and dependencies decide what a licensee sees", () => {
  const p = projectCorpus(merged(), spec("commercial").scope);
  const ids = (k: string) => new Set(p.collections[k].map((r) => r.id));
  assert.ok(ids("organizations").has("org-syn-alpha"));
  assert.ok(ids("organizations").has("org-syn-delta"));
  assert.ok(ids("projects").has("prj-syn-beta"));
  assert.ok(ids("financialCommitments").has("fin-syn-eta-loan"));
  assert.ok(!ids("organizations").has("org-syn-epsilon"), "private_ip never leaves");
  assert.ok(!ids("organizations").has("org-syn-zeta"), "an unapproved record never leaves");
  const reasons = Object.fromEntries(p.operator.withheld.map((w) => [w.id, w.reason]));
  assert.equal(reasons["org-syn-epsilon"], "category");
  assert.equal(reasons["org-syn-zeta"], "review");
});

test("projection: an evaluation package drops a commercial field and anything that depends on commercial material", () => {
  const p = projectCorpus(merged(), spec("evaluation").scope);
  const delta = p.collections.organizations.find((r) => r.id === "org-syn-delta") as Json | undefined;
  assert.ok(delta, "the public_evaluation record is present");
  assert.equal(delta.notes, undefined, "its commercial note is not");
  for (const k of Object.keys(p.collections)) assert.ok(!p.collections[k].some((r) => r.id.includes("-syn-") && r.id !== "org-syn-delta"), k);

  // Cite the commercial source as delta's only evidence: delta then depends on withheld material.
  const dir = corpusCopy((d) => {
    const delta = orgs(d).find((o) => o.id === "org-syn-delta")!;
    (delta.evidence as Json[])[0].sourceId = "src-syn-gamma-brief";
  });
  const q = projectCorpus(merged(dir), spec("evaluation").scope);
  assert.ok(!q.collections.organizations.some((r) => r.id === "org-syn-delta"));
  assert.equal(q.operator.withheld.find((w) => w.id === "org-syn-delta")?.reason, "unsupported_after_projection");
});

test("projection: an out-of-scope reference stays unchanged and is listed as external", () => {
  const scope = { ...spec("commercial").scope, collections: ["projects"], materialIds: ["neodymium"] };
  const p = projectCorpus(merged(), scope);
  const beta = p.collections.projects.find((r) => r.id === "prj-syn-beta") as Record<string, unknown> | undefined;
  assert.ok(beta, "the commercial project is in scope");
  const full = projectCorpus(merged(), spec("commercial").scope).collections.projects.find((r) => r.id === "prj-syn-beta");
  assert.equal(canonicalJson(beta), canonicalJson(full), "scoping never edits a record");
  assert.ok(p.externalReferences.organizations?.includes("org-5n-plus"), "a public sponsor outside the scope is external");
  assert.ok(p.externalReferences.organizations?.includes("org-syn-alpha"), "an eligible private sponsor outside the scope is external");
  assert.equal(p.collections.organizations?.length ?? 0, 0);
  for (const r of p.collections.projects) assert.ok(!("materialIds" in r) || (r.materialIds as string[]).includes("neodymium"), r.id as string);
});

test("projection: a private withdrawal tombstone ships only to a package that takes its whole collection", () => {
  const dir = corpusCopy((d) => {
    (d.lifecycle.entries as Json[]).push({
      kind: "withdrawn",
      collection: "organizations",
      id: "org-syn-gone",
      reasonCode: "out_of_scope",
      publicationActionOn: "2026-11-03",
      note: `Synthetic withdrawal. ${SYNTHETIC_CANARY}`,
      review: { status: "approved", basis: "source_review", preparedBy: "maintainer", approvedBy: "synthetic-fixture-approver", approvedOn: "2026-11-03" },
    });
    privRights(d)["organizations/org-syn-gone"] = { category: "commercial", ipBasis: "stratellar_compilation" };
  });
  const m = merged(dir);
  const has = (scope: Parameters<typeof projectCorpus>[1]) => projectCorpus(m, scope).lifecycle.some((e) => (e as { id?: string }).id === "org-syn-gone");
  const commercial = spec("commercial").scope;
  assert.equal(has(commercial), true);
  assert.equal(has({ ...commercial, collections: ["organizations"] }), true);
  assert.equal(has({ ...commercial, collections: ["sources"] }), false);
  assert.equal(has({ ...commercial, materialIds: ["neodymium"] }), false);
  assert.equal(has(spec("evaluation").scope), false, "a commercial tombstone never reaches evaluation");
});

test("projection: the scope refuses private_ip, unreachable categories and unknown keys, collections or materials", () => {
  const lookups = { materialIds: new Set(publicSeed.materials.map((m) => m.id)), jurisdictionCodes: new Set(["cn"]) };
  assert.throws(() => normalizeScope({ audience: "licensee", categories: ["private_ip"] }, lookups));
  assert.throws(() => normalizeScope({ audience: "public", categories: ["open", "commercial"] }, lookups));
  assert.throws(() => normalizeScope({ audience: "licensee", categories: ["open"], collections: ["notACollection"] }, lookups));
  assert.throws(() => normalizeScope({ audience: "licensee", categories: ["open"], extra: true } as never, lookups));
  assert.throws(() => normalizeScope({ audience: "licensee", categories: ["open"], materialIds: ["unobtainium"] }, lookups));
});

test("leak sweep: canary text and withheld ids are found anywhere and never echoed", () => {
  const tokens = { ids: ["org-syn-epsilon"], values: [`${SYNTHETIC_CANARY} private`] };
  assert.throws(() => assertNoLeak({ a: [{ b: `xx ${SYNTHETIC_CANARY} private yy` }] }, tokens, "t"), LeakError);
  assert.throws(() => assertNoLeak({ "org-syn-epsilon": 1 }, tokens, "t"), LeakError);
  try {
    assertNoLeak({ x: "see org-syn-epsilon" }, tokens, "t");
    assert.fail("expected a leak");
  } catch (e) {
    assert.ok(e instanceof LeakError);
    assert.ok(!(e as Error).message.includes("org-syn-epsilon"));
  }
  assertNoLeak({ x: "clean" }, tokens, "t");
});

// ---- packages --------------------------------------------------------------------------------

const outRoot = () => mkdtempSync(path.join(SCRATCH, "stratellar-pkg-"));

test("package: the output guard refuses unsafe targets", () => {
  const corpus = corpusCopy();
  const code = (target: string, extra: Partial<Parameters<typeof guardOutputDir>[1]> = {}) => {
    try {
      guardOutputDir(target, { repoRoot: ROOT, corpusDir: corpus, ...extra });
      return "ok";
    } catch (e) {
      assert.ok(e instanceof FsGuardError, String(e));
      return (e as FsGuardError).code;
    }
  };
  assert.equal(code("relative/out"), "path_not_absolute");
  assert.equal(code(path.join(ROOT, "public", "pkg")), "path_inside_public_output");
  assert.equal(code(path.join(ROOT, ".next", "pkg")), "path_inside_public_output");
  assert.equal(code(path.join(ROOT, "tmp-pkg")), "path_inside_repository");
  assert.equal(code(path.join(ROOT, "tests", "fixtures", "distribution", "packages", "x"), { allowFixtureOutput: true, syntheticCorpus: false }), "fixture_write_not_allowed");
  assert.equal(code(path.join(corpus, "pkg")), "path_inside_private_corpus");
  assert.equal(code(path.dirname(corpus)), "path_contains_private_corpus");

  const base = outRoot();
  const real = path.join(base, "real");
  mkdirSync(real);
  symlinkSync(real, path.join(base, "link"));
  assert.equal(code(path.join(base, "link", "pkg")), "path_has_symlink");
  symlinkSync(ROOT, path.join(base, "repo-link"));
  assert.equal(code(path.join(base, "repo-link", "pkg")), "path_has_symlink");

  const busy = path.join(base, "busy");
  mkdirSync(busy);
  writeFileSync(path.join(busy, "notes.txt"), "x");
  assert.equal(code(busy), "target_not_a_package");
  assert.equal(code(busy, { replace: true }), "target_not_a_package", "--replace never replaces a directory that is not a package");
  assert.equal(code(path.join(base, "fresh")), "ok");

  // A previous package is replaced only with --replace, and only while it holds nothing it does not list.
  const prev = path.join(base, "prev");
  mkdirSync(prev);
  writeFileSync(path.join(prev, "manifest.json"), JSON.stringify({ schema: PACKAGE_MANIFEST_SCHEMA, files: { "a.json": {} } }));
  writeFileSync(path.join(prev, "a.json"), "{}");
  assert.equal(code(prev), "target_not_empty");
  assert.equal(code(prev, { replace: true }), "ok");
  writeFileSync(path.join(prev, "notes.txt"), "x");
  assert.equal(code(prev, { replace: true }), "target_not_a_package");

  // A target that contains the repository is refused outright.
  assert.equal(code(path.dirname(ROOT), { replace: true }), "path_contains_repository");
  // A case variant of the repository path is still the repository (case-insensitive volumes only).
  const variant = ROOT.replace(/\/Users\//, "/users/");
  if (variant !== ROOT && existsSync(variant)) assert.equal(code(path.join(variant, "tmp-pkg")), "path_inside_repository");
});

function build(name: string, dir = corpusCopy()) {
  const m = merged(dir);
  const built = buildPackage({ merged: m, spec: spec(name) });
  const out = path.join(outRoot(), name);
  writePackage(out, built, { repoRoot: ROOT, corpusDir: dir });
  return { out, built };
}

test("package: builds are deterministic and verify", () => {
  const a = build("commercial");
  const b = build("commercial");
  assert.equal(a.built.manifestDigest, b.built.manifestDigest);
  const files = (d: string) => readdirSync(d, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(d, path.join(e.parentPath, e.name))).sort();
  assert.deepEqual(files(a.out), files(b.out));
  for (const f of files(a.out)) assert.equal(readFileSync(path.join(a.out, f), "utf8"), readFileSync(path.join(b.out, f), "utf8"), f);
  const v = verifyPackage(a.out);
  assert.deepEqual(v.errors, []);
  assert.equal(v.manifestDigest, a.built.manifestDigest);
});

test("package: verification rejects tampering, unknown files and unknown licence references", () => {
  const { out } = build("evaluation");
  const tamper = (edit: (dir: string) => void) => {
    const copy = path.join(outRoot(), "copy");
    cpSync(out, copy, { recursive: true });
    edit(copy);
    return verifyPackage(copy);
  };
  assert.equal(tamper((d) => writeFileSync(path.join(d, "records", "materials.json"), readFileSync(path.join(d, "records", "materials.json"), "utf8").replace("Dysprosium", "Dysprosium "))).ok, false);
  assert.equal(tamper((d) => writeFileSync(path.join(d, "extra.json"), "{}\n")).ok, false);
  assert.equal(
    tamper((d) => {
      const m = readJson(path.join(d, "manifest.json"));
      ((m.rights as Json).categories as Record<string, Json>).public_evaluation.licenceRef = "CC0-1.0";
      writeJson(path.join(d, "manifest.json"), m);
    }).ok,
    false,
  );
  assert.equal(
    tamper((d) => {
      const m = readJson(path.join(d, "manifest.json"));
      m.unexpected = true;
      writeJson(path.join(d, "manifest.json"), m);
    }).ok,
    false,
  );

  // Edits that update the file's own sha256 in the manifest: the cross-checks still catch them.
  const rehashed = (dir: string, rel: string, edit: (v: Json) => void) => {
    const f = path.join(dir, rel);
    const v = readJson(f);
    edit(v);
    const text = stableJson(v);
    writeFileSync(f, text);
    const m = readJson(path.join(dir, "manifest.json"));
    (m.files as Record<string, Json>)[rel] = { ...(m.files as Record<string, Json>)[rel], sha256: sha256(text), bytes: Buffer.byteLength(text) };
    writeFileSync(path.join(dir, "manifest.json"), stableJson(m));
  };
  const errorsOf = (edit: (d: string) => void) => tamper(edit).errors.join("\n");
  assert.match(
    errorsOf((d) => rehashed(d, "records/organizations.json", (v) => (((v as unknown as Json[])[0]._rights as Json).ipBasis = "stratellar_analysis"))),
    /ipBasisCounts/,
  );
  assert.match(
    errorsOf((d) => {
      const m = readJson(path.join(d, "manifest.json"));
      ((m.rights as Json).categories as Record<string, Json>).public_evaluation.audiences = ["public", "evaluation", "licensee"];
      writeFileSync(path.join(d, "manifest.json"), stableJson(m));
    }),
    /audiences for public_evaluation/,
  );

  // The delivered manifest digest is the trust anchor: a consistent rewrite of the manifest fails against it.
  const delivered = verifyPackage(out).manifestDigest!;
  assert.equal(verifyPackage(out, { expectManifestDigest: delivered }).ok, true);
  const rewritten = tamper((d) => {
    const m = readJson(path.join(d, "manifest.json"));
    m.releasedOn = "2026-12-31";
    writeFileSync(path.join(d, "manifest.json"), stableJson(m));
  });
  assert.equal(rewritten.ok, true, "a self-consistent manifest edit passes without the anchor");
  const copy = path.join(outRoot(), "anchored");
  cpSync(out, copy, { recursive: true });
  const m = readJson(path.join(copy, "manifest.json"));
  m.releasedOn = "2026-12-31";
  writeFileSync(path.join(copy, "manifest.json"), stableJson(m));
  assert.match(verifyPackage(copy, { expectManifestDigest: delivered }).errors.join(), /recorded at delivery/);
});

test("package: changes.json must name the manifest's previous package and agree with the record index", () => {
  const first = build("commercial");
  const s = readJson(path.join(SPECS, "commercial-v2.json"));
  const prev = readPreviousPackage(first.out);
  const v2 = validatePackageSpec({ ...s, previousPackage: { packageId: prev.manifest.packageId, projectionDigest: prev.manifest.projectionDigest } });
  const built = buildPackage({ merged: merged(), spec: v2, previous: prev });
  const out = path.join(outRoot(), "v2");
  writePackage(out, built, { repoRoot: ROOT, corpusDir: corpusCopy() });
  assert.deepEqual(verifyPackage(out).errors, []);
  const edited = (edit: (c: Json) => void) => {
    const copy = path.join(outRoot(), "v2-copy");
    cpSync(out, copy, { recursive: true });
    const f = path.join(copy, "changes.json");
    const c = readJson(f);
    edit(c);
    const text = stableJson(c);
    writeFileSync(f, text);
    const m = readJson(path.join(copy, "manifest.json"));
    (m.files as Record<string, Json>)["changes.json"] = { sha256: sha256(text), bytes: Buffer.byteLength(text) };
    writeFileSync(path.join(copy, "manifest.json"), stableJson(m));
    return verifyPackage(copy).errors.join("\n");
  };
  assert.match(edited((c) => ((c.previousPackage as Json).packageId = "pkg-syn-other")), /previousPackage differs/);
  assert.match(edited((c) => (c.removed as Json[]).push({ collection: "materials", id: "neodymium", lifecycle: null })), /still carries/);
  assert.match(edited((c) => (c.added as Json[]).push({ collection: "organizations", id: "org-syn-nowhere" })), /does not carry/);
});

test("package: no package for the public or evaluation audience holds restricted text", () => {
  for (const name of ["open", "evaluation"]) {
    const { out } = build(name);
    for (const e of readdirSync(out, { recursive: true, withFileTypes: true }).filter((x) => x.isFile())) {
      const text = readFileSync(path.join(e.parentPath, e.name), "utf8");
      assert.ok(!text.includes(SYNTHETIC_CANARY), `${name}/${e.name} holds canary text`);
      for (const id of ["org-syn-alpha", "org-syn-epsilon", "org-syn-zeta", "prj-syn-beta", "src-syn-gamma-brief", "fin-syn-eta-loan", "org-syn-old-alpha"])
        assert.ok(!text.includes(id), `${name}/${e.name} names ${id}`);
    }
  }
});

test("package: a spec naming a previous package needs that package, and a spec cannot name itself", () => {
  const s = readJson(path.join(SPECS, "commercial-v2.json"));
  assert.throws(() => validatePackageSpec({ ...s, previousPackage: { packageId: s.packageId, projectionDigest: "0".repeat(64) } }), PackageError);
  const withPrev = validatePackageSpec({ ...s, previousPackage: { packageId: "pkg-syn-commercial", projectionDigest: "0".repeat(64) } });
  assert.throws(() => buildPackage({ merged: merged(), spec: withPrev }), PackageError);
  assert.throws(() => validatePackageSpec({ ...s, agreementRef: "Agreement with Customer Ltd" }), PackageError);
  // changes.json is built only against the same recipient's own package under the same agreement.
  const first = build("commercial");
  const prev = readPreviousPackage(first.out);
  const next = (edit: Json) => validatePackageSpec({ ...s, ...edit, previousPackage: { packageId: prev.manifest.packageId, projectionDigest: prev.manifest.projectionDigest } });
  assert.doesNotThrow(() => buildPackage({ merged: merged(), spec: next({}), previous: prev }));
  assert.throws(() => buildPackage({ merged: merged(), spec: next({ recipientRef: "rcp-syn-0002" }), previous: prev }), /different recipient/);
  assert.throws(() => buildPackage({ merged: merged(), spec: next({ agreementRef: "agr-syn-0002" }), previous: prev }), /different agreement/);
});
