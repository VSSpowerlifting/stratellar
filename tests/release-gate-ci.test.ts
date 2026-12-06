/**
 * The CI release comparison gate: .github/workflows/ci.yml runs `npm run release:check` in release mode
 * against a base that scripts/ci-release-base.sh resolves and verifies, failing closed.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";

const ZERO = "0000000000000000000000000000000000000000";
const git = (...args: string[]) => spawnSync("git", args, { encoding: "utf8" }).stdout.trim();
const base = (env: Record<string, string>) => {
  const r = spawnSync("bash", ["scripts/ci-release-base.sh"], { encoding: "utf8", env: { PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "", ...env } as unknown as NodeJS.ProcessEnv });
  return { status: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
};
const releaseCheck = (...args: string[]) => spawnSync("npx", ["tsx", "scripts/release-check.ts", ...args], { encoding: "utf8" });

test("CI runs the release check in release mode, after validation, with a verified base", () => {
  const ci = readFileSync(".github/workflows/ci.yml", "utf8");
  const step = ci.slice(ci.indexOf("- name: Release comparison gate"));
  assert.ok(ci.indexOf("- name: Release comparison gate") > ci.indexOf("- name: Validate data"));
  assert.match(step, /bash scripts\/ci-release-base\.sh/);
  assert.match(step, /npm run release:check -- --base "\$RELEASE_BASE" --require-approved/);
  assert.match(step, /exit 1/);
  assert.doesNotMatch(step.slice(0, step.indexOf("- name:", 10)), /--strict/);
  assert.match(ci, /fetch-depth: 0/);
});

test("push: the base is the previous branch tip, or HEAD's first parent for a new branch", () => {
  const head = git("rev-parse", "HEAD");
  const parent = git("rev-parse", "HEAD^1");
  assert.deepEqual(base({ EVENT_NAME: "push", PUSH_BEFORE: parent }).out, parent);
  assert.equal(base({ EVENT_NAME: "push", PUSH_BEFORE: ZERO }).out, parent);
  assert.equal(base({ EVENT_NAME: "push", PUSH_BEFORE: "" }).out, parent);
  assert.equal(base({ EVENT_NAME: "push", PUSH_BEFORE: "HEAD" }).out, head);
});

test("pull request: the base is the merge base with the target branch", { skip: git("rev-parse", "--verify", "--quiet", "origin/main") === "" }, () => {
  const r = base({ EVENT_NAME: "pull_request", BASE_REF: "main" });
  assert.equal(r.status, 0, r.err);
  assert.equal(r.out, git("merge-base", "origin/main", "HEAD"));
});

test("negative: missing or invalid comparison refs fail closed", () => {
  const cases: Record<string, string>[] = [
    { EVENT_NAME: "pull_request" }, // no target branch
    { EVENT_NAME: "pull_request", BASE_REF: "no-such-branch-for-release-gate" },
    { EVENT_NAME: "push", PUSH_BEFORE: "1111111111111111111111111111111111111111" }, // force-pushed away
    { EVENT_NAME: "push", PUSH_BEFORE: "--help" },
    { EVENT_NAME: "push", PUSH_BEFORE: "no-such-ref" },
    { EVENT_NAME: "workflow_dispatch" },
    {},
  ];
  for (const env of cases) {
    const r = base(env);
    assert.equal(r.status, 1, JSON.stringify(env));
    assert.equal(r.out, "", JSON.stringify(env));
    assert.match(r.err, /^release base: /, JSON.stringify(env));
  }
});

test("the release check CLI: release mode passes on this checkout; a bad base exits 2", () => {
  const ok = releaseCheck("--base", "HEAD", "--require-approved");
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /OK$/m);
  assert.equal(releaseCheck("--base", ZERO, "--require-approved").status, 2);
  assert.equal(releaseCheck("--base", "--require-approved").status, 2);
  assert.equal(releaseCheck("--require-approved").status, 2);
});
