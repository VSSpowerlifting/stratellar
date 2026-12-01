import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { BRAND_FONT_DIR, BRAND_FONTS } from "../scripts/fetch-brand-fonts.mjs";

const read = (path: string) => readFileSync(path, "utf8");
const fonts = BRAND_FONTS as { file: string; url: string; sha256: string; bytes: number }[];

test("Boska and Switzer are fetched from the foundry's CDN, unmodified and pinned by hash", () => {
  assert.deepEqual(
    fonts.map((f) => f.file).sort(),
    ["Boska-Variable.woff2", "Switzer-Variable.woff2"],
  );
  for (const font of fonts) {
    assert.match(font.url, /^https:\/\/cdn\.fontshare\.com\/wf\/[A-Z0-9/]+\.woff2$/, font.file);
    assert.match(font.sha256, /^[0-9a-f]{64}$/, font.file);
    assert.ok(font.bytes > 0, font.file);
  }
  const pkg = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
  for (const hook of ["fonts", "predev", "prebuild", "prebrand:build", "prebrand:templates"]) {
    assert.equal(pkg.scripts[hook], "node scripts/fetch-brand-fonts.mjs", hook);
  }
});

test("the font binaries are never committed: the licence forbids redistribution through a repository", () => {
  assert.equal(BRAND_FONT_DIR, "app/fonts/fontshare");
  assert.match(read(".gitignore"), /^\/app\/fonts\/fontshare\/$/m);
  const tracked = execFileSync("git", ["ls-files", "--", "*.woff2", "*.woff", "*.otf", "*.ttf"], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  assert.deepEqual(tracked.filter((path) => /boska|switzer/i.test(path)), []);
  assert.ok(existsSync("docs/brand/fonts/ITF-FFL-2.0.txt"));
  const readme = read("docs/brand/fonts/README.md");
  for (const font of fonts) assert.ok(readme.includes(font.sha256), `README pins ${font.file}`);
});

test("the layout loads the pinned files and nothing else under those names", () => {
  const layout = read("app/layout.tsx");
  assert.match(layout, /import localFont from "next\/font\/local"/);
  for (const font of fonts) assert.ok(layout.includes(`./fonts/fontshare/${font.file}`), font.file);
  // Every Fontshare file the layout names is one the fetch step pins; an unpinned face cannot slip in.
  const named = [...layout.matchAll(/\.\/fonts\/fontshare\/([\w-]+\.woff2)/g)].map((m) => m[1]).sort();
  assert.deepEqual(named, fonts.map((f) => f.file).sort());
  assert.match(layout, /variable: "--font-boska"/);
  assert.match(layout, /variable: "--font-switzer"/);
});

test("the root brand fonts feed institutional roles on every route", () => {
  const layout = read("app/layout.tsx");
  const css = read("app/globals.css");
  assert.match(layout, /className=\{`[^`]*\$\{boska.variable\} \$\{switzer.variable\}/);
  assert.match(css, /--type-editorial: var\(--font-boska\)/);
  assert.match(css, /--type-text: var\(--font-switzer\)/);
  assert.match(css, /--font-display: var\(--type-text\)/);
  assert.match(css, /--font-sans: var\(--type-text\)/);
  assert.match(css, /--font-editorial: var\(--type-editorial\)/);
  assert.match(css, /body \{[^}]*font-family: var\(--type-text\)/);
  assert.doesNotMatch(css, /--home-(sans|serif)/);
});
