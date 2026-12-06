/**
 * npm run scan:build — search a build directory for restricted material.
 *
 *   npm run scan:build -- [--dir .next] [--corpus <private corpus dir>]
 *
 * Reads every file under the build directory as bytes and fails if any contains the synthetic
 * canary text, a synthetic id mark, the private corpus directory's path, or (with --corpus) the
 * id of any record in that corpus. CI builds the site with STRATELLAR_PRIVATE_CORPUS_DIR pointed
 * at a copy of the synthetic fixture corpus and then runs this scan, to show that setting the
 * variable changes nothing the build emits. The corpus is read as plain JSON; this script does not
 * need the private loader.
 */
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { SYNTHETIC_CANARY, SYNTHETIC_ID_MARK } from "../lib/distribution-contract";
import { retiredIds, type LifecycleEntry } from "../lib/lifecycle";

export type ScanFinding = { file: string; needle: string };

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) yield* walk(p);
    else if (st.isFile()) yield p;
  }
}

/** Record ids in a private corpus directory's corpus.json. */
export function corpusIds(corpusDir: string): string[] {
  const file = join(corpusDir, "corpus.json");
  if (!existsSync(file)) throw new Error(`no corpus.json in ${corpusDir}`);
  const corpus = JSON.parse(readFileSync(file, "utf8")) as { collections?: Record<string, { id?: unknown }[]> };
  const ids = new Set<string>();
  for (const rows of Object.values(corpus.collections ?? {})) for (const r of rows ?? []) if (typeof r?.id === "string") ids.add(r.id);
  // Retired private ids (merged, split or withdrawn) are restricted too: take every id the lifecycle names.
  const life = join(corpusDir, "lifecycle.json");
  if (existsSync(life)) {
    const doc = JSON.parse(readFileSync(life, "utf8")) as { entries?: LifecycleEntry[] };
    for (const e of doc.entries ?? []) for (const id of retiredIds(e)) ids.add(id);
  }
  return [...ids].sort();
}

export function scanBuild(dir: string, needles: readonly string[]): { files: number; findings: ScanFinding[] } {
  const bufs = needles.filter(Boolean).map((n) => ({ n, b: Buffer.from(n, "utf8") }));
  const findings: ScanFinding[] = [];
  let files = 0;
  for (const f of walk(dir)) {
    files++;
    const data = readFileSync(f);
    for (const { n, b } of bufs) if (data.indexOf(b) !== -1) findings.push({ file: f, needle: n });
  }
  return { files, findings };
}

if (require.main === module) {
  const arg = (name: string) => {
    const i = process.argv.indexOf(name);
    return i >= 0 ? process.argv[i + 1] : undefined;
  };
  const dir = resolve(arg("--dir") ?? ".next");
  const corpus = arg("--corpus") ?? process.env.STRATELLAR_PRIVATE_CORPUS_DIR;
  if (!existsSync(dir)) {
    console.error(`✗ build directory ${dir} does not exist; run the build first`);
    process.exit(1);
  }
  const needles = [SYNTHETIC_CANARY, SYNTHETIC_ID_MARK];
  if (corpus) {
    const real = realpathSync(corpus);
    needles.push(real, resolve(corpus), ...corpusIds(real));
  }
  const { files, findings } = scanBuild(dir, [...new Set(needles)]);
  for (const f of findings) console.error(`✗ ${f.file}: contains "${f.needle}"`);
  if (findings.length) {
    console.error(`\n${findings.length} restricted-material finding(s) in ${files} build files.`);
    process.exit(1);
  }
  console.log(`✓ Build scan: ${files} files under ${dir}, ${needles.length} restricted needles${corpus ? " (with corpus ids)" : ""}; none found.`);
}
