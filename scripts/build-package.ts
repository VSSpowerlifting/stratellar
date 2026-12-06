/**
 * Build a distribution package from the public seed and an optional private corpus.
 *
 *   npx tsx scripts/build-package.ts --spec <spec.json> --out <absolute dir>
 *     [--corpus <absolute dir>]       private corpus (default: STRATELLAR_PRIVATE_CORPUS_DIR)
 *     [--public-only]                 build from the public seed alone; no private corpus is read
 *     [--previous <package dir>]      previous package, required when the spec names previousPackage
 *     [--replace]                     replace a non-empty output directory that is not a package
 *     [--allow-synthetic-fixture-corpus]  accept a synthetic corpus under tests/fixtures/distribution/
 *     [--allow-fixture-output]        write under tests/fixtures/distribution/packages/ (synthetic corpus only)
 *
 * Prints the manifest digest (sha256 of manifest.json) on success. Errors name the problem; they
 * are for the operator. Package specs and private corpora are kept outside the repository.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { isSyntheticId } from "../lib/distribution-contract";
import { loadLifecycleRegistry } from "../lib/lifecycle";
import { loadPrivateCorpus, loadPublicSeed, mergeCorpus, type PrivateCorpus } from "../lib/private/corpus";
import { buildPackage, readPreviousPackage, validatePackageSpec, writePackage } from "../lib/private/package";

type Args = Record<string, string | true>;
const FLAGS = new Set(["--replace", "--public-only", "--allow-fixture-output", "--allow-synthetic-fixture-corpus"]);
const VALUES = new Set(["--spec", "--out", "--corpus", "--previous"]);

function parseArgs(argv: string[]): Args {
  const out: Args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (FLAGS.has(a)) out[a] = true;
    else if (VALUES.has(a)) {
      const v = argv[++i];
      if (v === undefined || v.startsWith("--")) throw new Error(`${a} needs a value`);
      out[a] = v;
    } else throw new Error(`unknown argument ${a}`);
  }
  return out;
}

export function main(argv: string[], repoRoot = process.cwd()): string {
  const args = parseArgs(argv);
  if (typeof args["--spec"] !== "string" || typeof args["--out"] !== "string") throw new Error("--spec and --out are required");
  if (args["--public-only"] && args["--corpus"]) throw new Error("--public-only and --corpus cannot be combined");
  const spec = validatePackageSpec(JSON.parse(readFileSync(path.resolve(args["--spec"]), "utf8")));

  const publicSeed = loadPublicSeed(repoRoot);
  const publicLifecycle = loadLifecycleRegistry(repoRoot);
  let priv: PrivateCorpus | null = null;
  if (!args["--public-only"])
    priv = loadPrivateCorpus({
      dir: typeof args["--corpus"] === "string" ? args["--corpus"] : undefined,
      repoRoot,
      allowSyntheticFixture: args["--allow-synthetic-fixture-corpus"] === true,
      publicSeed,
      publicLifecycle,
    });
  const merged = mergeCorpus(publicSeed, publicLifecycle, priv);
  const previous = typeof args["--previous"] === "string" ? readPreviousPackage(path.resolve(args["--previous"])) : null;
  const built = buildPackage({ merged, spec, previous });

  const allPrivateIdsSynthetic = !priv || Object.values(priv.collections).every((rows) => rows.every((r) => isSyntheticId(r.id)));
  writePackage(args["--out"], built, {
    repoRoot,
    corpusDir: priv?.dir ?? null,
    replace: args["--replace"] === true,
    allowFixtureOutput: args["--allow-fixture-output"] === true,
    syntheticCorpus: priv !== null && priv.synthetic && allPrivateIdsSynthetic,
  });
  return built.manifestDigest;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(main(process.argv.slice(2)));
  } catch (e) {
    console.error(`build-package: ${(e as Error).message}`);
    process.exit(1);
  }
}
