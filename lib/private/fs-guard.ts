/**
 * Filesystem guards for the private layer: where a private corpus may be read from and where a
 * package may be written to.
 *
 * "Outside the repository" means outside both the working tree (`git rev-parse --show-toplevel`)
 * and the main checkout that holds `.git` (the parent of `git rev-parse --git-common-dir`), which
 * contains `.claude/worktrees/`. Both roots are resolved with the native realpath, which also
 * returns the canonical letter case on case-insensitive volumes (macOS), and containment is decided
 * with path.relative on resolved paths, never on a raw string prefix. If git cannot name the
 * roots, the guard fails closed.
 *
 * Package output is written into a fresh sibling temporary directory (mkdtempSync), every file
 * with flag "wx", and the directory is then renamed into place. An existing target is moved aside
 * first and removed only after the new directory is in place.
 */
import { execFileSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

export type FsGuardErrorCode =
  | "repository_roots_unknown"
  | "path_not_absolute"
  | "path_has_symlink"
  | "path_inside_repository"
  | "path_inside_public_output"
  | "path_inside_private_corpus"
  | "path_contains_private_corpus"
  | "path_contains_repository"
  | "target_not_a_package"
  | "path_changed_during_write"
  | "target_not_directory"
  | "target_not_empty"
  | "fixture_write_not_allowed";

export class FsGuardError extends Error {
  constructor(
    readonly code: FsGuardErrorCode,
    message: string,
  ) {
    super(`${code}: ${message}`);
    this.name = "FsGuardError";
  }
}

/** Whether `child` is `parent` or lies beneath it. Both must already be resolved absolute paths. */
export function isWithin(child: string, parent: string): boolean {
  const rel = path.relative(parent, child);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

export type RepositoryRoots = {
  /** realpath of `git rev-parse --show-toplevel`. */
  workTree: string;
  /** realpath of the directory containing `git rev-parse --git-common-dir` (the main checkout). */
  mainCheckout: string;
};

/** Both repository roots of invariant 7, resolved. Throws when git cannot name them. */
export function repositoryRoots(repoRoot: string): RepositoryRoots {
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  try {
    const top = git("rev-parse", "--show-toplevel");
    let common = git("rev-parse", "--path-format=absolute", "--git-common-dir");
    if (!path.isAbsolute(common)) common = path.resolve(repoRoot, common);
    if (!top || !common) throw new Error("empty git answer");
    return { workTree: realpathSync.native(top), mainCheckout: realpathSync.native(path.dirname(common)) };
  } catch (e) {
    throw new FsGuardError("repository_roots_unknown", `git could not name the repository roots from ${repoRoot} (${(e as Error).message.split("\n")[0]})`);
  }
}

/** The existing path components of an absolute path, shortest first. */
function existingComponents(abs: string): string[] {
  const out: string[] = [];
  const parts = abs.split(path.sep).filter(Boolean);
  let at = path.parse(abs).root;
  for (const p of parts) {
    at = path.join(at, p);
    if (!existsSync(at) && !isSymlink(at)) break;
    out.push(at);
  }
  return out;
}

function isSymlink(p: string): boolean {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}

/** Refuse a path any existing component of which is a symlink. */
export function assertNoSymlinkComponents(abs: string): void {
  for (const c of existingComponents(abs))
    if (isSymlink(c))
      throw new FsGuardError(
        "path_has_symlink",
        `path component ${c} is a symlink; pass the resolved path (${safeRealpath(c) ?? "unresolvable"}) instead`,
      );
}

const safeRealpath = (p: string) => {
  try {
    return realpathSync.native(p);
  } catch {
    return null;
  }
};

/** realpath of the nearest existing ancestor, joined with the components that do not exist yet. */
export function resolveThroughNearestAncestor(abs: string): string {
  let at = abs;
  const rest: string[] = [];
  while (!existsSync(at)) {
    const parent = path.dirname(at);
    if (parent === at) break;
    rest.unshift(path.basename(at));
    at = parent;
  }
  return path.join(realpathSync.native(at), ...rest);
}

export const PACKAGE_MANIFEST_SCHEMA = "stratellar-package/1";

/**
 * Whether a directory is a previously built package: a regular manifest.json naming the package
 * schema, and no file, directory or symlink beyond the manifest and the files it lists. Only such a
 * directory may be replaced.
 */
export function isPackageDirectory(dir: string): boolean {
  const manifest = path.join(dir, "manifest.json");
  try {
    if (!lstatSync(manifest).isFile()) return false;
    const m = JSON.parse(readFileSync(manifest, "utf8")) as { schema?: unknown; files?: unknown };
    if (m.schema !== PACKAGE_MANIFEST_SCHEMA || typeof m.files !== "object" || m.files === null) return false;
    const listed = new Set(["manifest.json", ...Object.keys(m.files)]);
    const walk = (rel: string): boolean => {
      for (const name of readdirSync(path.join(dir, rel))) {
        const r = rel ? `${rel}/${name}` : name;
        const st = lstatSync(path.join(dir, r));
        if (st.isSymbolicLink()) return false;
        if (st.isDirectory()) {
          if (![...listed].some((f) => f.startsWith(`${r}/`)) || !walk(r)) return false;
        } else if (!st.isFile() || !listed.has(r)) return false;
      }
      return true;
    };
    return walk("");
  } catch {
    return false;
  }
}

/** The one in-repository directory synthetic fixture packages may be written under. */
export const FIXTURE_PACKAGES_DIR = path.join("tests", "fixtures", "distribution", "packages");

export type OutputGuardOptions = {
  repoRoot: string;
  /** Private corpus directory in use, if any; the output may be neither inside it nor contain it. */
  corpusDir?: string | null;
  /** Replace an existing previous package at the target. Nothing else is ever replaced. */
  replace?: boolean;
  /**
   * The synthetic fixture exception: allows a target under tests/fixtures/distribution/packages/
   * of the working tree, and only when `syntheticCorpus` is true.
   */
  allowFixtureOutput?: boolean;
  syntheticCorpus?: boolean;
};

/**
 * Check a package output path and return its resolved form. Pure check: creates nothing.
 * Refuses: a relative path; any symlink component; a target inside either repository root
 * (except the synthetic fixture exception), inside public/ or .next/, inside the private corpus
 * directory or containing it; a target containing either repository root; an existing target that
 * is not a directory; an existing non-empty directory, unless it is a previous package (only the
 * manifest and the files it lists) and `replace` is set.
 */
export function guardOutputDir(target: string, opts: OutputGuardOptions): string {
  if (!path.isAbsolute(target)) throw new FsGuardError("path_not_absolute", `output path must be absolute: ${target}`);
  const abs = path.normalize(target);
  assertNoSymlinkComponents(abs);
  const resolved = resolveThroughNearestAncestor(abs);
  const roots = repositoryRoots(opts.repoRoot);

  for (const root of [roots.workTree, roots.mainCheckout]) {
    if (isWithin(root, resolved) && root !== resolved)
      throw new FsGuardError("path_contains_repository", `output path ${resolved} contains the repository at ${root}`);
    for (const sub of ["public", ".next"])
      if (isWithin(resolved, path.join(root, sub)))
        throw new FsGuardError("path_inside_public_output", `output path ${resolved} is inside ${path.join(root, sub)}`);
  }
  const fixtureRoot = path.join(roots.workTree, FIXTURE_PACKAGES_DIR);
  const inRepo = isWithin(resolved, roots.workTree) || isWithin(resolved, roots.mainCheckout);
  if (inRepo) {
    const fixtureOk = opts.allowFixtureOutput === true && opts.syntheticCorpus === true && isWithin(resolved, fixtureRoot) && resolved !== fixtureRoot;
    if (!fixtureOk) {
      if (opts.allowFixtureOutput && isWithin(resolved, fixtureRoot) && !opts.syntheticCorpus)
        throw new FsGuardError("fixture_write_not_allowed", "fixture packages may be written only from an all-synthetic corpus");
      throw new FsGuardError("path_inside_repository", `output path ${resolved} is inside the repository (${roots.workTree} or ${roots.mainCheckout})`);
    }
  }
  if (opts.corpusDir) {
    const corpus = realpathSync.native(opts.corpusDir);
    if (isWithin(resolved, corpus)) throw new FsGuardError("path_inside_private_corpus", `output path ${resolved} is inside the private corpus directory`);
    if (isWithin(corpus, resolved)) throw new FsGuardError("path_contains_private_corpus", `output path ${resolved} contains the private corpus directory`);
  }
  if (existsSync(resolved)) {
    const st = lstatSync(resolved);
    if (!st.isDirectory()) throw new FsGuardError("target_not_directory", `output path ${resolved} exists and is not a directory`);
    const empty = readdirSync(resolved).length === 0;
    if (!empty) {
      if (!isPackageDirectory(resolved))
        throw new FsGuardError("target_not_a_package", `output path ${resolved} is a non-empty directory that is not a previous package; it is never replaced`);
      if (!opts.replace) throw new FsGuardError("target_not_empty", `output path ${resolved} holds a previous package; pass --replace to replace it`);
    }
  }
  return resolved;
}

/**
 * Write `files` (relative path -> content) as the directory `resolvedTarget`, which must come from
 * guardOutputDir. Files go into a fresh sibling temporary directory with flag "wx"; the directory
 * is then renamed into place. An existing target is moved aside, then removed after the rename.
 */
export function writeDirectoryAtomically(resolvedTarget: string, files: ReadonlyMap<string, string | Uint8Array>): void {
  const parent = path.dirname(resolvedTarget);
  mkdirSync(parent, { recursive: true });
  // The parent must still be the directory the guard resolved: no component swapped for a symlink.
  const stillParent = () => {
    assertNoSymlinkComponents(parent);
    if (safeRealpath(parent) !== parent) throw new FsGuardError("path_changed_during_write", `${parent} no longer resolves to itself`);
  };
  stillParent();
  const tmp = mkdtempSync(path.join(parent, `.${path.basename(resolvedTarget)}.tmp-`));
  try {
    for (const [rel, content] of [...files].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error(`package file path must be relative and stay inside the package: ${rel}`);
      const file = path.join(tmp, rel);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, content, { flag: "wx" });
    }
  } catch (e) {
    rmSync(tmp, { recursive: true, force: true });
    throw e;
  }
  let aside: string | null = null;
  try {
    stillParent();
    if (existsSync(resolvedTarget) && readdirSync(resolvedTarget).length > 0 && !isPackageDirectory(resolvedTarget))
      throw new FsGuardError("target_not_a_package", `${resolvedTarget} changed into a directory that is not a package`);
  } catch (e) {
    rmSync(tmp, { recursive: true, force: true });
    throw e;
  }
  if (existsSync(resolvedTarget)) {
    aside = mkdtempSync(path.join(parent, `.${path.basename(resolvedTarget)}.old-`));
    // mkdtemp created an empty directory; rename(2) may replace an empty directory with another.
    renameSync(resolvedTarget, path.join(aside, "previous"));
  }
  renameSync(tmp, resolvedTarget);
  if (aside) rmSync(aside, { recursive: true, force: true });
}
