// Stress fixtures: the same renderers, drawn with awkward but realistic data.
//
//   npm run exhibits:stress                 # check every stress fixture, build a throwaway deck
//   npm run exhibits:stress -- --out <pptx> # choose where the deck is written
//   npm run exhibits:stress -- --check      # contracts and integrity only, no deck
//
// A gallery fixture shows a pattern at its best. A stress fixture
// (fixtures/stress/<pattern-id>.json) shows whether the composition holds with
// long names, dense labels, negative and mixed-sign values, extreme ranges,
// missing observations, long source notes and the registered item limits.
// Stress fixtures are synthetic demonstration data under the same contract and
// integrity rules as gallery fixtures. The deck they build is a review aid: it
// is written outside the repository by default and is never committed.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { FIXTURES_DIR } from "./paths";
import { loadRegistry, parseFixture, type PatternSpec } from "./registry";
import { TYPE, textWidth } from "./primitives";
import { RENDERERS } from "./renderers";
import type { Fixture } from "./types";

export const STRESS_DIR = path.join(FIXTURES_DIR, "stress");

/** What a stress fixture is built to test. Each fixture names at least one. */
export const STRESS_DIMENSIONS = [
  "long-names",
  "dense-labels",
  "negative-values",
  "mixed-signs",
  "extreme-range",
  "close-values",
  "missing-observations",
  "long-source-note",
  "long-title",
  "max-items",
] as const;
export type StressDimension = (typeof STRESS_DIMENSIONS)[number];

export interface StressFixture {
  /** File stem under fixtures/stress, equal to the pattern id. */
  stem: string;
  dimensions: StressDimension[];
  fixture: Fixture;
}

export function loadStressFixtures(dir = STRESS_DIR): StressFixture[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const raw = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as { stress?: unknown };
      const dims = Array.isArray(raw.stress) ? raw.stress : [];
      const unknown = dims.filter((d) => !(STRESS_DIMENSIONS as readonly unknown[]).includes(d));
      if (dims.length === 0 || unknown.length > 0) {
        throw new Error(`stress/${f}: "stress" must list one or more of ${STRESS_DIMENSIONS.join(", ")}${unknown.length ? ` (found ${unknown.join(", ")})` : ""}`);
      }
      return { stem: f.replace(/\.json$/, ""), dimensions: dims as StressDimension[], fixture: parseFixture(raw, `stress/${f}`) };
    });
}

/** Measured width of one subtitle line: the frame width less the text box insets. */
const SUBTITLE_MAX_W = 11.85;

/** Contract and integrity problems across the stress set, plus patterns with no stress fixture. */
export function checkStressFixtures(stress: StressFixture[], registry: readonly PatternSpec[]): string[] {
  const problems: string[] = [];
  const ids = new Set(registry.map((p) => p.id));
  for (const s of stress) {
    const at = `stress/${s.stem}.json`;
    if (s.fixture.pattern !== s.stem) problems.push(`${at}: file stem must equal the pattern id (${s.fixture.pattern})`);
    if (!ids.has(s.fixture.pattern)) { problems.push(`${at}: pattern ${s.fixture.pattern} is not registered`); continue; }
    if (!/synthetic/i.test(s.fixture.source)) problems.push(`${at}: source line must say the data is synthetic`);
    // The subtitle box holds one 14 pt line above the top rule; a longer subtitle wraps onto it.
    if (s.fixture.subtitle && textWidth(s.fixture.subtitle, TYPE.subtitle) > SUBTITLE_MAX_W) {
      problems.push(`${at}: subtitle is wider than one line (${textWidth(s.fixture.subtitle, TYPE.subtitle).toFixed(2)} in > ${SUBTITLE_MAX_W} in)`);
    }
    const renderer = RENDERERS.get(s.fixture.pattern)!;
    try {
      for (const issue of renderer.check(renderer.parse(s.fixture.data))) problems.push(`${at}: ${issue.rule}: ${issue.message}`);
    } catch (e) {
      problems.push(`${at}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const covered = new Set(stress.map((s) => s.fixture.pattern));
  for (const p of registry) if (!covered.has(p.id)) problems.push(`${p.id}: no stress fixture`);
  return problems;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const registry = loadRegistry();
  const stress = loadStressFixtures();
  const problems = checkStressFixtures(stress, registry);
  for (const p of problems) console.error(`stress: ${p}`);
  if (problems.length) process.exit(1);
  console.log(`stress: ${stress.length} fixtures pass their contracts and integrity rules`);
  if (args.includes("--check")) return;
  const at = args.indexOf("--out");
  const out = path.resolve(at >= 0 && args[at + 1] ? args[at + 1] : path.join(os.tmpdir(), "stratellar-exhibit-stress", "stress-deck.pptx"));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  // Loaded here so the pure checks above never need pptxgenjs or the fonts.
  const { buildDeck } = await import("./build-gallery");
  const { assertFonts } = await import("../publication/fonts");
  assertFonts();
  const order = new Map(registry.map((p, i) => [p.id, i]));
  const entries = [...stress]
    .sort((a, b) => order.get(a.fixture.pattern)! - order.get(b.fixture.pattern)!)
    .map((s) => ({ fixture: s.fixture, label: `Stress · ${s.dimensions.join(", ")}` }));
  const manifest = await buildDeck(
    entries,
    { title: "Exhibit stress review", lines: ["Each pattern drawn with awkward, realistic data.", "Synthetic demonstration data. A review aid, never a deliverable."] },
    out,
  );
  console.log(`stress: ${manifest.length} slides → ${out}`);
  console.log("stress: open the deck, or convert it to PDF with LibreOffice, and inspect every slide for collisions and clipped text");
}

if (require.main === module) {
  main().catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
