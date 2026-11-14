/**
 * Compare two pinned SMPT corpus revisions (release review). Local and read-only.
 *
 *   npm run review:corpus-diff -- --from 6c2f3fc --to e5f3c0e [--out DIR] [--no-steps]
 *
 * Writes DIR/corpus-diff.json (machine-readable) and DIR/corpus-diff.html
 * (self-contained preview). DIR defaults to .corpus-review/<from>-to-<to>.
 * Output contains no timestamps or absolute paths: the same revisions give
 * byte-identical files. Exit 0 when the comparison ran, 2 when it could not.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { compareSnapshots } from "./corpus-review/engine";
import { renderHtml } from "./corpus-review/render-html";
import { corpusSteps, loadSnapshot, notComparedPaths } from "./corpus-review/snapshot";
import type { CorpusSnapshot } from "./corpus-review/model";

const USAGE = "Usage: npm run review:corpus-diff -- --from <rev> --to <rev> [--out <dir>] [--no-steps]";

function main() {
  const args = process.argv.slice(2);
  let from: string | null = null;
  let to: string | null = null;
  let out: string | null = null;
  let steps = true;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--from" && args[i + 1]) from = args[++i];
    else if (a === "--to" && args[i + 1]) to = args[++i];
    else if (a === "--out" && args[i + 1]) out = args[++i];
    else if (a === "--no-steps") steps = false;
    else throw new Error(USAGE);
  }
  if (!from || !to) throw new Error(USAGE);
  const repoRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();

  const cache = new Map<string, CorpusSnapshot>();
  const load = (rev: string) => {
    const snap = cache.get(rev) ?? loadSnapshot(repoRoot, rev);
    cache.set(snap.revision.sha, snap);
    return snap;
  };
  const a = load(from);
  const b = load(to);
  let chain: CorpusSnapshot[] | null = null;
  let stepsNote = "Per-revision breakdown skipped (--no-steps).";
  if (steps) {
    const s = corpusSteps(repoRoot, a.revision.sha, b.revision.sha);
    stepsNote = s.note;
    chain = s.shas.length ? [a, ...s.shas.map(load)] : null;
  }
  const diff = compareSnapshots(a, b, { notCompared: notComparedPaths(repoRoot, a.revision.sha, b.revision.sha), steps: chain, stepsNote });

  const dir = resolve(out ?? join(repoRoot, ".corpus-review", `${a.revision.short}-to-${b.revision.short}`));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "corpus-diff.json"), JSON.stringify(diff, null, 2) + "\n");
  writeFileSync(join(dir, "corpus-diff.html"), renderHtml(diff));
  const rel = relative(process.cwd(), dir) || ".";
  process.stdout.write(
    [
      `SMPT corpus comparison ${a.revision.short} → ${b.revision.short} (read-only)`,
      diff.summary.sentence,
      `Items: ${diff.items.length} (${diff.summary.reviewItems} flagged for review). Records changed: ${diff.records.length}.`,
      ...diff.clocks.warnings.map((w) => `Note: ${w}`),
      `Wrote ${join(rel, "corpus-diff.json")} and ${join(rel, "corpus-diff.html")}`,
    ].join("\n") + "\n",
  );
}

try {
  main();
} catch (e) {
  console.error(e instanceof Error ? e.message : String(e));
  process.exitCode = 2;
}
