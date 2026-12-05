import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(path, "utf8");

test("editorial typesetting follows display, title and small analytical roles", () => {
  const css = read("app/globals.css");
  // One family, Newsreader: light for the homepage headline, regular for titles, medium for section headings.
  const home = read("app/homepage.css");
  assert.match(home, /\.bed-headline \{[^}]*font-family: var\(--type-text\);[^}]*font-weight: 300/);
  assert.match(home, /\.bed-word \{[^}]*color: var\(--accent\)/);
  assert.doesNotMatch(home + css, /font-(boska|switzer)/);
  assert.match(css, /\.article-title \{ font-family: var\(--type-editorial\); font-weight: 400/);
  assert.match(css, /\.article-h2 \{ font-family: var\(--type-editorial\); font-weight: 500/);
  assert.match(css, /\.article-figure \{ font-family: var\(--type-text\); font-weight: 400/);
  assert.match(css, /\.display-3, \.figure-xl, \.standfirst \{ font-family: var\(--type-text\)/);
  assert.match(read("components/ui/brand.tsx"), /font-lockup [^"]*font-medium/);
  assert.match(read("components/ui/brand.tsx"), /font-descriptor/);
  const fi = read("app/research/escondida-copper/publication.module.css");
  // FI002 opens on the shared research standard: its title is `.article-title`, with no title rule of its own.
  assert.match(read("app/research/escondida-copper/page.tsx"), /<h1 className="article-title /);
  assert.doesNotMatch(fi, /h1 \{/);
  assert.match(fi, /\.publication h2 \{[^}]*var\(--type-editorial\)[^}]*font-weight: 500/);
  assert.match(read("app/sheet.css"), /\.article-hero \{ display: grid;/);
  assert.match(fi, /fi-result\) \{[^}]*var\(--type-text\)[^}]*font-weight: 500/);
  assert.doesNotMatch(fi, /archivo|spectral/);
});

test("fixed-width typography remains for technical identifiers and literal URLs", () => {
  assert.match(read("app/globals.css"), /--type-mono: var\(--font-jetbrains\)/);
  assert.match(read("components/capital/primitives.tsx"), /font-mono text-xs text-faint">\{sourceId\}/);
  assert.match(read("components/source-ref.tsx"), /break-all font-mono text-xs/);
  assert.match(read("components/material-tile.tsx"), /font-mono font-medium leading-none/);
  assert.match(read("app/coverage/page.tsx"), /className="font-mono text-xs text-accent hover:text-accent-strong"/);
});

test("house style distinguishes institutional and formal publication type", () => {
  const style = read("docs/research/SMPT_RESEARCH_PUBLICATION_HOUSE_STYLE.md");
  assert.match(style, /\*\*Web research\*\* is set in Newsreader throughout/);
  assert.match(style, /\*\*New social editions\*\* use Boska 500/);
  assert.match(style, /Formal research PDFs[^\n]*use Spectral[^\n]*Archivo/);
  assert.match(style, /Existing publication binaries remain frozen/);
});
