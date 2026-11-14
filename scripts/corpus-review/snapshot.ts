/**
 * Materialize the published corpus of one Git revision. Read-only: the tree is
 * extracted with `git archive` into a temporary directory outside the
 * repository and removed afterwards. Nothing in the checkout is written.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  CORPUS_COLLECTIONS,
  SEED_FILE,
  type ControlStatusRule,
  type CorpusCollection,
  type CorpusRecord,
  type CorpusSnapshot,
  type IntegrityCheck,
  type JsonValue,
  type NotComparedPath,
  type PublishedControlStatus,
  type PublishedDesignationStatus,
  type PublishedFinancingStatus,
} from "./model";
import { canonicalString } from "./normalize";

export type GitRunner = (args: string[], input?: Buffer) => Buffer;

export function gitRunner(repoRoot: string): GitRunner {
  return (args, input) => execFileSync("git", args, { cwd: repoRoot, input, maxBuffer: 1 << 30 });
}

const text = (b: Buffer) => b.toString("utf8").trim();

export function resolveCommit(git: GitRunner, rev: string): string {
  return text(git(["rev-parse", "--verify", `${rev}^{commit}`]));
}

export function hasCommit(git: GitRunner, rev: string): boolean {
  try {
    resolveCommit(git, rev);
    return true;
  } catch {
    return false;
  }
}

// --- CSV -------------------------------------------------------------------------------

/** RFC 4180 parser for the repository's own exports (CRLF, quoted cells, tab formula guard). */
export function parseCsv(src: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [header, ...body] = rows;
  if (!header) return [];
  return body
    .filter((r) => r.length > 1 || r[0] !== "")
    .map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").replace(/^\t/, "")])));
}

const orNull = (s: string | undefined) => (s === undefined || s === "" ? null : s);

// --- Snapshot --------------------------------------------------------------------------

type Emitted = {
  site: { lastUpdated: string | null; legalStatusAsOf: string | null; revisedOn: string | null };
  dataset: Record<string, JsonValue>;
  csv: Record<string, string>;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function loadSnapshot(repoRoot: string, rev: string): CorpusSnapshot {
  const git = gitRunner(repoRoot);
  const sha = resolveCommit(git, rev);
  const [commitDate, ...subjectParts] = text(git(["log", "-1", "--format=%cI%n%s", sha])).split("\n");
  const subject = subjectParts.join("\n");
  const pr = /\(#(\d+)\)\s*$/.exec(subject)?.[1] ?? /Merge pull request #(\d+)/.exec(subject)?.[1] ?? null;
  let seedTree: string | null = null;
  try {
    seedTree = text(git(["rev-parse", `${sha}:data/seed`]));
  } catch {
    seedTree = null;
  }

  const dir = mkdtempSync(join(tmpdir(), "smpt-corpus-review-"));
  let emitted: Emitted;
  try {
    const tar = git(["archive", "--format=tar", sha, "--", "lib", "data", "tsconfig.json", "package.json"]);
    execFileSync("tar", ["-x", "-C", dir], { input: tar, maxBuffer: 1 << 30 });
    symlinkSync(join(repoRoot, "node_modules"), join(dir, "node_modules"), "dir");
    const out = join(dir, ".snapshot.json");
    execFileSync(process.execPath, ["--import", "tsx", join(repoRoot, "scripts/corpus-review/emit-snapshot.mts"), dir, out], {
      cwd: dir,
      env: { ...process.env, TSX_TSCONFIG_PATH: join(dir, "tsconfig.json") },
      stdio: ["ignore", "ignore", "pipe"],
      maxBuffer: 1 << 30,
    });
    emitted = JSON.parse(readFileSync(out, "utf8")) as Emitted;
  } catch (e) {
    const stderr = (e as { stderr?: Buffer }).stderr?.toString("utf8").trim();
    throw new Error(`Could not materialize ${rev} (${sha.slice(0, 7)}): ${stderr || (e as Error).message}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  const lastUpdated = emitted.site.lastUpdated;
  if (!lastUpdated || !ISO_DATE.test(lastUpdated)) throw new Error(`${sha.slice(0, 7)}: site.lastUpdated is missing or not an ISO date`);
  for (const k of ["legalStatusAsOf", "revisedOn"] as const)
    if (emitted.site[k] !== null && !ISO_DATE.test(emitted.site[k]!)) throw new Error(`${sha.slice(0, 7)}: site.${k} is not an ISO date`);

  // Integrity: the published collections must be exactly that revision's seed.
  const integrity: IntegrityCheck[] = [];
  const collections = {} as Record<CorpusCollection, CorpusRecord[]>;
  const counts = (emitted.dataset.counts ?? {}) as Record<string, number>;
  for (const c of CORPUS_COLLECTIONS) {
    const published = (Array.isArray(emitted.dataset[c]) ? emitted.dataset[c] : []) as CorpusRecord[];
    let seed: CorpusRecord[] = [];
    try {
      seed = JSON.parse(text(git(["show", `${sha}:data/seed/${SEED_FILE[c]}.json`]))) as CorpusRecord[];
    } catch {
      seed = [];
    }
    const byId = (xs: CorpusRecord[]) => [...xs].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const same = canonicalString(byId(published) as unknown as JsonValue) === canonicalString(byId(seed) as unknown as JsonValue);
    const countOk = published.length === seed.length && (counts[c] === undefined || counts[c] === published.length);
    integrity.push({
      name: `${c} equals data/seed/${SEED_FILE[c]}.json`,
      ok: same && countOk,
      detail: `${published.length} published, ${seed.length} in seed${counts[c] !== undefined ? `, counts.${c}=${counts[c]}` : ""}${same ? "" : "; contents differ"}`,
    });
    collections[c] = byId(published);
  }
  integrity.push({
    name: "dataset.generatedAt equals site.lastUpdated",
    ok: emitted.dataset.generatedAt === lastUpdated,
    detail: `${String(emitted.dataset.generatedAt)} / ${lastUpdated}`,
  });
  const failed = integrity.filter((c) => !c.ok);
  if (failed.length)
    throw new Error(`${sha.slice(0, 7)}: published corpus does not match the revision's seed: ${failed.map((f) => `${f.name} (${f.detail})`).join("; ")}`);

  // Status columns exactly as the revision's own exports wrote them.
  const controls: Record<string, PublishedControlStatus> = {};
  const financing: Record<string, PublishedFinancingStatus> = {};
  const designations: Record<string, PublishedDesignationStatus> = {};
  let publishedRule: ControlStatusRule | null = null;
  if (emitted.csv.controlMeasuresCsv) {
    const header = emitted.csv.controlMeasuresCsv.split(/\r?\n/, 1)[0].split(",");
    publishedRule = header.includes("statusAsOf") ? "in_effect_on_legal_status_date" : "last_recorded_entry";
    for (const r of parseCsv(emitted.csv.controlMeasuresCsv))
      controls[r.id] = {
        status: orNull(r.currentStatus), date: orNull(r.currentStatusDate), until: orNull(r.currentStatusUntil),
        statusAsOf: orNull(r.statusAsOf), scheduledStatus: orNull(r.scheduledStatus),
        scheduledFrom: orNull(r.scheduledStatusFrom), scheduledUntil: orNull(r.scheduledStatusUntil),
      };
  }
  if (emitted.csv.financialCommitmentsCsv)
    for (const r of parseCsv(emitted.csv.financialCommitmentsCsv))
      financing[r.id] = { financial: orNull(r.currentFinancialStatus), implementation: orNull(r.currentImplementationStatus) };
  if (emitted.csv.projectDesignationsCsv)
    for (const r of parseCsv(emitted.csv.projectDesignationsCsv))
      designations[r.id] = { status: orNull(r.currentStatus), date: orNull(r.currentStatusDate) };

  return {
    revision: { sha, short: sha.slice(0, 7), commitDate, subject, pullRequest: pr ? Number(pr) : null, seedTree },
    clocks: { lastUpdated, legalStatusAsOf: emitted.site.legalStatusAsOf, revisedOn: emitted.site.revisedOn },
    publishedRule,
    collections,
    summaries: {
      capitalControlSummary: emitted.dataset.capitalControlSummary ?? null,
      capitalIntelligenceSummary: emitted.dataset.capitalIntelligenceSummary ?? null,
    },
    publishedStatus: { controls, financing, designations },
    integrity,
  };
}

/** Revisions on `to`'s first-parent line that descend from `from` and touched corpus inputs. */
export function corpusSteps(repoRoot: string, fromSha: string, toSha: string): { shas: string[]; note: string } {
  const git = gitRunner(repoRoot);
  try {
    git(["merge-base", "--is-ancestor", fromSha, toSha]);
  } catch {
    return { shas: [], note: "The older revision is not an ancestor of the newer one, so no per-revision breakdown is possible." };
  }
  const out = text(git(["rev-list", "--first-parent", "--ancestry-path", "--reverse", `${fromSha}..${toSha}`, "--", "data/seed", "lib/site.ts"]));
  const shas = out ? out.split("\n") : [];
  if (!shas.includes(toSha)) shas.push(toSha);
  return {
    shas,
    note: "Revisions on the newer revision's first-parent line, descended from the older one, that touched data/seed or lib/site.ts. Steps that changed nothing published are listed as such.",
  };
}

/** Changed paths outside the compared corpus, so an empty report never implies nothing else changed. */
export function notComparedPaths(repoRoot: string, fromSha: string, toSha: string): NotComparedPath[] {
  const git = gitRunner(repoRoot);
  const files = text(git(["diff", "--name-only", fromSha, toSha])).split("\n").filter(Boolean);
  const corpusFiles = new Set(CORPUS_COLLECTIONS.map((c) => `data/seed/${SEED_FILE[c]}.json`));
  const groups: { area: string; test: (f: string) => boolean; reason: string }[] = [
    { area: "data/markets", test: (f) => f.startsWith("data/markets/"), reason: "Separate market-data layer (hard rule 8); never linked to policy records." },
    { area: "data/seed/watchlist.json", test: (f) => f === "data/seed/watchlist.json", reason: "Monitoring register; not part of the public dataset." },
    { area: "data (other)", test: (f) => f.startsWith("data/") && !f.startsWith("data/markets/") && !corpusFiles.has(f) && f !== "data/seed/watchlist.json", reason: "Other data files outside the public dataset." },
    { area: "lib", test: (f) => f.startsWith("lib/"), reason: "Code. Its effect on the published dataset is covered by the derived-summary and status-rule cross-checks." },
    { area: "app, components and other files", test: (f) => !f.startsWith("data/") && !f.startsWith("lib/"), reason: "Pages, presentation, tests and documents: not corpus records." },
  ];
  return groups
    .map((g) => ({ area: g.area, files: files.filter(g.test).length, reason: g.reason }))
    .filter((g) => g.files > 0);
}
