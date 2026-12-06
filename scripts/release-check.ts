/**
 * Release check: compare the working tree with a base Git ref and classify every record
 * (lib/release-changes.ts).
 *
 *   npx tsx scripts/release-check.ts --base <git-ref> [--require-approved] [--strict] [--json]
 *
 * Base release: `git show <ref>:data/seed/<file>.json` for every collection in the record index, and
 * `git show <ref>:data/lifecycle/registry.json` (a ref that predates the registry has an empty one).
 * A seed file absent at the base ref is an empty collection; the report names it.
 * Head release: the working tree. Exit status 1 when any failure is reported, and 2 when the base ref
 * does not name a commit.
 *
 * `--require-approved` (release mode, used by CI) fails on any lifecycle entry still `pending_maintainer`.
 * `--strict` also fails on modified.unclassified. It is off by default because edits made before the
 * lifecycle registry existed have no annotation.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { LIFECYCLE_REGISTRY_PATH, type LifecycleRegistry } from "../lib/lifecycle";
import { compareReleases, RECORD_CLASSES, RELEASE_COLLECTIONS, type Release, type ReleaseComparison } from "../lib/release-changes";

const EMPTY: LifecycleRegistry = { schema: "stratellar-lifecycle-registry/1", entries: [] };

function gitShow(ref: string, file: string): string | null {
  try {
    return execFileSync("git", ["show", `${ref}:${file.split(path.sep).join("/")}`], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

/** The commit a ref names, or null when the ref does not resolve to a commit. */
export function resolveCommit(ref: string): string | null {
  try {
    return execFileSync("git", ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || null;
  } catch {
    return null;
  }
}

export function readBase(ref: string) {
  if (resolveCommit(ref) === null) throw new Error(`release check: base ref "${ref}" does not name a commit`);
  const collections: Release["collections"] = {};
  const missing: string[] = [];
  for (const c of RELEASE_COLLECTIONS) {
    const text = gitShow(ref, `data/seed/${c.file}.json`);
    if (text === null) missing.push(c.key);
    collections[c.key] = text === null ? [] : JSON.parse(text);
  }
  const reg = gitShow(ref, LIFECYCLE_REGISTRY_PATH);
  return { release: { collections } as Release, registry: (reg === null ? EMPTY : JSON.parse(reg)) as LifecycleRegistry, missing };
}

export function readHead(root = process.cwd()) {
  const collections: Release["collections"] = {};
  for (const c of RELEASE_COLLECTIONS) collections[c.key] = JSON.parse(readFileSync(path.join(root, "data", "seed", `${c.file}.json`), "utf8"));
  const registry = JSON.parse(readFileSync(path.join(root, LIFECYCLE_REGISTRY_PATH), "utf8")) as LifecycleRegistry;
  return { release: { collections } as Release, registry };
}

export function formatReport(ref: string, r: ReleaseComparison, missing: string[]): string {
  const lines = [`Release check: ${ref} -> working tree`];
  if (missing.length) lines.push(`  seed files absent at ${ref} (read as empty): ${missing.join(", ")}`);
  for (const c of RECORD_CLASSES) if (r.counts[c]) lines.push(`  ${c.padEnd(22)} ${r.counts[c]}`);
  if (r.failures.length) {
    lines.push(`Failures (${r.failures.length}):`);
    for (const f of r.failures.slice(0, 50)) lines.push(`  ${f.code} ${f.collection ?? ""}/${f.id ?? ""}: ${f.detail}`);
    if (r.failures.length > 50) lines.push(`  ... ${r.failures.length - 50} more (use --json)`);
  }
  if (r.warnings.length) {
    lines.push(`Warnings (${r.warnings.length}):`);
    for (const w of r.warnings) lines.push(`  ${w.code} ${w.collection ?? ""}: ${w.detail}`);
  }
  lines.push(r.ok ? "OK" : "FAILED");
  return lines.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const i = args.indexOf("--base");
  const ref = i >= 0 ? args[i + 1] : undefined;
  if (!ref || ref.startsWith("--")) {
    console.error("usage: npx tsx scripts/release-check.ts --base <git-ref> [--require-approved] [--strict] [--json]");
    process.exit(2);
  }
  if (resolveCommit(ref) === null) {
    console.error(`release check: base ref "${ref}" does not name a commit`);
    process.exit(2);
  }
  const base = readBase(ref);
  const head = readHead();
  const result = compareReleases(base.release, head.release, head.registry, {
    baseRegistry: base.registry,
    strict: args.includes("--strict"),
    requireApproved: args.includes("--require-approved"),
  });
  console.log(args.includes("--json") ? JSON.stringify({ base: ref, missingAtBase: base.missing, ...result }, null, 2) : formatReport(ref, result, base.missing));
  process.exit(result.ok ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
