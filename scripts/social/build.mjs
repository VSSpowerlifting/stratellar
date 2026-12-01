/**
 * Builds Stratellar social editions: `npm run social:build` renders every edition, and
 * `npm run social:build -- <edition-id> [...]` renders only the ones named.
 *
 * Output goes to brand/social/editions/<edition-id>/<version>/: the PDF for LinkedIn's document post, one 2160 × 2700
 * PNG per page, and a contact sheet. The edition modules in ./editions hold the copy and the source phrases that
 * tests/social-editions.test.ts checks; this script only composes and renders them.
 */
import { join } from "node:path";
import { documentFor, ROOT } from "./system.mjs";
import { checkLayout, renderEdition } from "./render.mjs";
import { edition as as001 } from "./editions/as001-second-source-magnets.mjs";
import { edition as introducing } from "./editions/introducing-stratellar.mjs";

export const EDITIONS = [as001, introducing];

export function compose(edition) {
  const bodies = edition.pages.map((page) => page());
  return {
    document: documentFor(edition.title, bodies.join("\n"), edition.css),
    pages: bodies.map((body) => documentFor(edition.title, body, edition.css)),
  };
}

export function outDirFor(edition) {
  return join(ROOT, "brand", "social", "editions", edition.id, edition.version);
}

async function main() {
  const wanted = process.argv.slice(2);
  const unknown = wanted.filter((id) => !EDITIONS.some((e) => e.id === id));
  if (unknown.length) throw new Error(`Unknown edition: ${unknown.join(", ")}. Known: ${EDITIONS.map((e) => e.id).join(", ")}`);
  for (const edition of EDITIONS.filter((e) => !wanted.length || wanted.includes(e.id))) {
    const { document, pages } = compose(edition);
    // Nothing is written while any page has overflowing, clipped, overlapping or out-of-margin text.
    const issues = checkLayout(document);
    if (issues.length) {
      console.error(`${edition.id}: layout check failed\n  ${issues.join("\n  ")}`);
      process.exitCode = 1;
      continue;
    }
    const outDir = outDirFor(edition);
    const { pdf, pngs } = await renderEdition({ id: edition.id, title: edition.title, document, pages, outDir });
    console.log(`${edition.id} ${edition.version}: ${pngs.length} pages → ${pdf.replace(`${ROOT}/`, "")}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
