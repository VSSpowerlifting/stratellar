/**
 * Build the synthetic demonstration packages from the committed fixture corpora.
 *
 *   npm run fixtures:distribution -- --out <absolute directory outside the repository>
 *
 * Builds four packages under the output directory, from the public seed and the synthetic corpora
 * in tests/fixtures/distribution/private-corpus{,-v2}/:
 *
 *   open           public audience, open material only
 *   evaluation     evaluation audience, open and public_evaluation material
 *   commercial     licensee audience, open, public_evaluation and commercial material
 *   commercial-v2  the commercial package's next version, built from the -v2 corpus against the
 *                  first, so it carries changes.json
 *
 * The packages are not committed: each is a full copy of the public corpus, and its digests move
 * with every seed edit. The tests build them into a temporary directory. The committed v2 spec has
 * no previousPackage; this script adds the first package's id and projectionDigest to a copy of the
 * spec written beside the packages (<out>/specs/commercial-v2.json).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { main as buildPackage } from "./build-package";
import { stableJson } from "../lib/private/package";

export const FIXTURES_DIR = path.join("tests", "fixtures", "distribution");
export const FIXTURE_PACKAGES = ["open", "evaluation", "commercial", "commercial-v2"] as const;

/** Build every fixture package under `outDir`; returns each package's manifest digest. */
export function buildFixtures(outDir: string, repoRoot = process.cwd()): Record<string, string> {
  if (!path.isAbsolute(outDir)) throw new Error(`--out must be an absolute path: ${outDir}`);
  const fx = (...p: string[]) => path.join(repoRoot, FIXTURES_DIR, ...p);
  const out: Record<string, string> = {};
  const build = (name: string, spec: string, corpus: string, extra: string[] = []) => {
    out[name] = buildPackage(
      ["--spec", spec, "--out", path.join(outDir, name), "--corpus", fx(corpus), "--allow-synthetic-fixture-corpus", "--replace", ...extra],
      repoRoot,
    );
  };

  for (const name of ["open", "evaluation", "commercial"]) build(name, fx("specs", `${name}.json`), "private-corpus");

  const v1 = JSON.parse(readFileSync(path.join(outDir, "commercial", "manifest.json"), "utf8")) as { packageId: string; projectionDigest: string };
  const v2Spec = JSON.parse(readFileSync(fx("specs", "commercial-v2.json"), "utf8")) as Record<string, unknown>;
  v2Spec.previousPackage = { packageId: v1.packageId, projectionDigest: v1.projectionDigest };
  mkdirSync(path.join(outDir, "specs"), { recursive: true });
  const v2SpecPath = path.join(outDir, "specs", "commercial-v2.json");
  writeFileSync(v2SpecPath, stableJson(v2Spec));
  build("commercial-v2", v2SpecPath, "private-corpus-v2", ["--previous", path.join(outDir, "commercial")]);
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args.length !== 2 || args[0] !== "--out") {
    console.error("usage: build-distribution-fixtures --out <absolute directory outside the repository>");
    process.exit(2);
  }
  try {
    for (const [name, digest] of Object.entries(buildFixtures(args[1]))) console.log(`${name}\t${digest}`);
  } catch (e) {
    console.error(`build-distribution-fixtures: ${(e as Error).message}`);
    process.exit(1);
  }
}
