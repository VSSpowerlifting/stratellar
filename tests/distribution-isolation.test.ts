/**
 * Import boundary: no public code reaches lib/private/.
 *
 * Walks the module graph from every public root (the app, components, the public data and
 * export modules, the distribution contract and policy, the public-surface gate, the validation
 * script and the Next.js config) and fails on any edge into lib/private/, including type-only
 * imports, re-exports, dynamic import() and require(). The walk follows relative and "@/"
 * imports; bare package imports are leaves.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = process.cwd();
const PRIVATE = join(ROOT, "lib", "private") + "/";
const EXT = [".ts", ".tsx", ".mts", ".js", ".mjs", ".cjs", ".json"];

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) out.push(...files(p));
    else if (/\.(tsx?|mjs|js)$/.test(n)) out.push(p);
  }
  return out;
}

const ROOTS = [
  ...files(join(ROOT, "app")),
  ...files(join(ROOT, "components")),
  ...[
    "lib/data.ts",
    "lib/export.ts",
    "lib/search.ts",
    "lib/record-index.ts",
    "lib/dataset-manifest.ts",
    "lib/distribution-contract.ts",
    "lib/distribution-policy.ts",
    "lib/public-surface.ts",
    "lib/structured-data.ts",
    "scripts/validate-data.ts",
    "scripts/distribution-check.ts",
    "next.config.ts",
  ].map((p) => join(ROOT, p)),
].filter((p) => existsSync(p));

/** Every module specifier a source file names: static, type-only, export-from, dynamic and require. */
export function specifiers(src: string): string[] {
  const out: string[] = [];
  const patterns = [
    /\bimport\s+(?:type\s+)?(?:[^'"`;]*?\s+from\s+)?["']([^"']+)["']/g,
    /\bexport\s+(?:type\s+)?(?:\*|\{[^}]*\})(?:\s+as\s+\w+)?\s+from\s+["']([^"']+)["']/g,
    /\bimport\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/g,
    /\brequire\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/g,
  ];
  for (const re of patterns) for (const m of src.matchAll(re)) out.push(m[1]);
  return out;
}

function resolveSpec(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = join(ROOT, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(from), spec);
  else return null;
  if (base.startsWith(PRIVATE) || base === PRIVATE.slice(0, -1)) return base; // the edge itself is the finding
  for (const c of [base, ...EXT.map((e) => base + e), ...EXT.map((e) => join(base, "index" + e))]) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
}

function privateEdges(roots: string[]): string[] {
  const seen = new Set<string>();
  const bad: string[] = [];
  const stack = [...roots];
  while (stack.length) {
    const f = stack.pop()!;
    if (seen.has(f)) continue;
    seen.add(f);
    if (f.endsWith(".json")) continue;
    for (const spec of specifiers(readFileSync(f, "utf8"))) {
      const target = resolveSpec(f, spec);
      if (!target) continue;
      if (target.startsWith(PRIVATE) || target === PRIVATE.slice(0, -1)) bad.push(`${relative(ROOT, f)} → ${spec}`);
      else stack.push(target);
    }
  }
  return bad;
}

test("import boundary: no public module reaches lib/private/", () => {
  assert.ok(ROOTS.length > 50, `expected many public roots, found ${ROOTS.length}`);
  assert.deepEqual(privateEdges(ROOTS), []);
});

test("import boundary: the walker sees every edge form, type-only included", () => {
  const src = [
    `import type { X } from "../lib/private/corpus";`,
    `import { y } from "@/lib/private/projection";`,
    `export * from "./private/package";`,
    `export { z } from "./private/fs-guard";`,
    `const m = await import("../lib/private/graph-projection");`,
    `const r = require("../lib/private/rights");`,
  ].join("\n");
  assert.deepEqual(specifiers(src), [
    "../lib/private/corpus",
    "@/lib/private/projection",
    "./private/package",
    "./private/fs-guard",
    "../lib/private/graph-projection",
    "../lib/private/rights",
  ].sort((a, b) => src.indexOf(a) - src.indexOf(b)));
});

test("import boundary: lib/private is reachable only from scripts and tests", () => {
  const importers: string[] = [];
  for (const f of [...files(join(ROOT, "lib")), ...files(join(ROOT, "app")), ...files(join(ROOT, "components"))]) {
    if (f.startsWith(PRIVATE)) continue;
    for (const spec of specifiers(readFileSync(f, "utf8"))) {
      const t = resolveSpec(f, spec);
      if (t && t.startsWith(PRIVATE)) importers.push(relative(ROOT, f));
    }
  }
  assert.deepEqual(importers, []);
});

test("import boundary: a public root with a type-only import of lib/private fails the walk", () => {
  const dir = mkdtempSync(join(tmpdir(), "stratellar-boundary-"));
  try {
    const root = join(dir, "page.tsx");
    writeFileSync(root, `import type { Corpus } from "@/lib/private/corpus";\nexport default function P() { return null; }\n`);
    assert.equal(privateEdges([root]).length, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("build scan: finds the canary, a synthetic id and a corpus id in any build file", async () => {
  const { scanBuild } = await import("../scripts/scan-build-artifacts");
  const dir = mkdtempSync(join(tmpdir(), "stratellar-scan-"));
  try {
    writeFileSync(join(dir, "clean.js"), "export const a = 1;");
    writeFileSync(join(dir, "leak.html"), "<p>org-syn-acme SYNTHETIC-RESTRICTED-CANARY</p>");
    const clean = scanBuild(dir, ["prj-private-only"]);
    assert.equal(clean.files, 2);
    assert.deepEqual(clean.findings, []);
    const r = scanBuild(dir, ["SYNTHETIC-RESTRICTED-CANARY", "-syn-", "org-syn-acme"]);
    assert.equal(r.findings.length, 3);
    assert.ok(r.findings.every((f) => f.file.endsWith("leak.html")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
