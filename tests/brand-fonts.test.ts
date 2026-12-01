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
  for (const hook of ["fonts", "predev", "prebuild"]) {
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

test("Boska is scoped to the homepage, and Switzer to the homepage, the header and the homepage's footer", () => {
  const css = read("app/globals.css");
  // The two faces enter the stylesheet only through the homepage's own variables.
  assert.equal((css.match(/var\(--font-boska\)/g) ?? []).length, 1);
  assert.equal((css.match(/var\(--font-switzer\)/g) ?? []).length, 1);
  assert.match(css, /--home-serif: var\(--font-boska\)/);
  assert.match(css, /--home-sans: var\(--font-switzer\)/);
  // Every rule that uses them is scoped to .home, .site-header or the footer that follows the homepage.
  const uses = css.split("\n").filter((line) => /var\(--home-(serif|sans)\)/.test(line));
  assert.ok(uses.length > 0);
  for (const line of uses) {
    assert.match(line, /^\s*(\.home[\s.:,-]|\.site-header |main:has\(\.home\) \+ footer )/, line.trim().slice(0, 80));
    // Boska never leaves the homepage: the header and the footer take the sans only.
    if (line.includes("var(--home-serif)")) assert.match(line, /^\s*\.home[\s.:,-]/, line.trim().slice(0, 80));
  }
  assert.match(read("components/site-header.tsx"), /<header className="site-header /);
  assert.match(read("app/page.tsx"), /<div data-flush-footer className="home">/);
  // No other route opts in.
  for (const path of ["app/research/page.tsx", "app/intelligence/page.tsx", "app/advisory/page.tsx", "app/about/page.tsx"]) {
    assert.doesNotMatch(read(path), /className="home"|home-display|home-serif/, path);
  }
});
