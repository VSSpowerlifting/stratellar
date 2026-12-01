/**
 * Stratellar social editions (scripts/social): source fidelity, copy guardrails and the committed outputs.
 *
 * Rendering needs Chrome, so it is not repeated here; `npm run social:build` runs the layout check and writes the
 * outputs. These tests check what can drift without a browser: that every quoted phrase still appears in the source
 * it came from, that the pages use only registered photographs and embedded assets, that the founder announcement
 * implies no clients, staff, partnerships or prices, and that each committed edition has its PDF, page PNGs, contact
 * sheet and captions at the right size.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { EDITIONS, compose, outDirFor } from "../scripts/social/build.mjs";
import { scanChangedProse } from "../scripts/editorial-style-gate.mjs";

type Edition = {
  id: string;
  version: string;
  title: string;
  pages: (() => string)[];
  sources: { file: string; quoted: string[] }[];
};

const ROOT = process.cwd();
const editions = EDITIONS as Edition[];

/** Source files are JSX/TS, so entities, curly quotes, JSX spaces and line breaks differ from the page copy. */
function normalise(s: string): string {
  return s
    .replace(/&rsquo;|&lsquo;|&#x27;|&apos;|[’‘]/g, "'")
    .replace(/&ldquo;|&rdquo;|&quot;|[“”]/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;| /g, " ")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");
}

/** The visible text of an edition: markup, styles and inline SVG removed. */
function visibleText(edition: Edition): string {
  return edition.pages
    .map((page) => page())
    .join("\n")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

function pngSize(file: string): { width: number; height: number } {
  const buf = readFileSync(file);
  assert.equal(buf.subarray(1, 4).toString("latin1"), "PNG", `${file} is not a PNG`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

test("both launch editions are registered", () => {
  assert.deepEqual(
    editions.map((e) => e.id),
    ["as001-second-source-magnets", "introducing-stratellar"],
  );
  assert.equal(editions[0].pages.length, 8);
  assert.equal(editions[1].pages.length, 7);
});

for (const edition of editions) {
  test(`${edition.id}: every quoted phrase appears verbatim in its source`, () => {
    assert.ok(edition.sources.length > 0);
    for (const source of edition.sources) {
      const text = normalise(readFileSync(join(ROOT, source.file), "utf8"));
      for (const phrase of source.quoted) {
        assert.ok(text.includes(normalise(phrase)), `"${phrase}" is not in ${source.file}`);
      }
    }
  });

  test(`${edition.id}: pages compose from registered, embedded assets only`, () => {
    // photo() throws on an unregistered photograph, so composing proves registration.
    const { document, pages } = compose(edition);
    assert.equal(pages.length, edition.pages.length);
    // Images and fonts are data URIs; the only external URLs are link targets on stratellar.com.
    assert.doesNotMatch(document, /\bsrc=["']https?:/);
    assert.doesNotMatch(document, /url\((?!data:)/);
    for (const [, href] of document.matchAll(/href="([^"]+)"/g)) {
      assert.match(href, /^https:\/\/stratellar\.com(\/|$)/);
    }
    // Every photograph carries its credit and licence.
    const photos = document.match(/<img\b/g)?.length ?? 0;
    const credits = visibleText(edition).match(/Photo: |Image courtesy/g)?.length ?? 0;
    assert.ok(credits >= photos, `${photos} photographs but ${credits} credits`);
  });

  test(`${edition.id}: copy passes the editorial screen, with one recorded exception`, () => {
    const html = edition.pages
      .map((page) => page())
      .join("\n")
      .replace(/<style[\s\S]*?<\/style>/g, "")
      .replace(/<svg[\s\S]*?<\/svg>/g, "");
    const { findings } = scanChangedProse(html, [{ start: 1, end: html.split("\n").length }]) as {
      findings: { rule: string; match: string }[];
    };
    // The Hemerdon sentence is quoted from the published finding; "rather than money already committed" carries the
    // committed-versus-option distinction (docs/design/social/SOCIAL_EDITIONS.md, "Editorial exceptions").
    const unexpected = findings.filter(
      (f) => !(edition.id === "introducing-stratellar" && f.rule === "artificial-alternative" && /rather than/.test(f.match)),
    );
    assert.deepEqual(unexpected, []);
  });

  test(`${edition.id}: committed outputs are complete and full size`, () => {
    const dir = outDirFor(edition) as string;
    const pdf = join(dir, `${edition.id}.pdf`);
    assert.ok(existsSync(pdf), `${pdf} is missing; run npm run social:build`);
    const bytes = readFileSync(pdf);
    assert.equal(bytes.subarray(0, 5).toString("latin1"), "%PDF-");
    assert.equal(bytes.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length, edition.pages.length);

    const pngs = readdirSync(join(dir, "png")).sort();
    assert.deepEqual(
      pngs,
      edition.pages.map((_, i) => `${edition.id}-${String(i + 1).padStart(2, "0")}.png`),
    );
    for (const file of pngs) assert.deepEqual(pngSize(join(dir, "png", file)), { width: 2160, height: 2700 });

    assert.ok(existsSync(join(dir, `${edition.id}-contact-sheet.png`)));
    const captions = readFileSync(join(dir, "captions.md"), "utf8");
    assert.match(captions, /READY FOR HUMAN PUBLICATION REVIEW/);
    assert.match(captions, /## Company page/);
    assert.match(captions, /## Founder post/);
  });
}

test("the founder announcement implies no clients, staff, partnerships, prices or fundraising", () => {
  const intro = editions.find((e) => e.id === "introducing-stratellar")!;
  const text = visibleText(intro);
  for (const pattern of [
    /\bclients?\b/i,
    /\bcustomers?\b/i,
    /\bour team\b/i,
    /\bemployees?\b|\bstaff\b|\banalysts\b/i,
    /\bpartner(s|ship|ships)?\b/i,
    // Licence and engagement terms; published figures such as the FI002 title's "$6 Billion" are not prices.
    /\bpric(e|es|ing)\b|\bfees?\b|\bper (year|month|seat|user)\b|\bsubscription\b/i,
    /\binvest(ors?|ment round)\b|\bfundrais|\bseed round\b|\braising\b/i,
    /\btrusted by\b|\bleading\b|\bworld[- ]class\b/i,
  ]) {
    assert.doesNotMatch(text, pattern);
  }
  // The boundary statement from lib/site.ts stays on the page.
  assert.match(text, /no legal, investment, engineering, lobbying,? or transaction/i);
});

test("the AS001 edition keeps the hypothetical buyer and its illustrative inputs", () => {
  const as001 = editions.find((e) => e.id === "as001-second-source-magnets")!;
  const text = visibleText(as001);
  assert.match(text, /hypothetical/i);
  assert.match(text, /illustrative/i);
  assert.match(text, /not supplier forecasts/i);
  assert.match(text, /does not show the Narva or Sumter plants/);
});
