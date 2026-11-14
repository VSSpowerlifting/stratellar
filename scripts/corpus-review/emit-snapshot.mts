/**
 * Runs INSIDE an extracted historical tree (cwd = that tree). Imports that
 * revision's own `lib/export.ts` and `lib/site.ts` and writes what it published
 * to the JSON path given. Read-only; never touches the repository checkout.
 *
 *   node --import tsx emit-snapshot.mts <treeDir> <outFile>
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [tree, out] = process.argv.slice(2);
if (!tree || !out) throw new Error("usage: emit-snapshot.mts <treeDir> <outFile>");

const exp = (await import(pathToFileURL(join(tree, "lib/export.ts")).href)) as Record<string, unknown>;
const siteMod = (await import(pathToFileURL(join(tree, "lib/site.ts")).href)) as { site: Record<string, unknown> };
if (typeof exp.buildDataset !== "function") throw new Error("This revision's lib/export.ts has no buildDataset()");

const csv: Record<string, string> = {};
for (const name of ["controlMeasuresCsv", "financialCommitmentsCsv", "projectDesignationsCsv"]) {
  const fn = exp[name];
  if (typeof fn === "function") csv[name] = (fn as () => string)();
}
const s = siteMod.site;
const pick = (k: string) => (typeof s[k] === "string" ? (s[k] as string) : null);
writeFileSync(
  out,
  JSON.stringify({
    site: { lastUpdated: pick("lastUpdated"), legalStatusAsOf: pick("legalStatusAsOf"), revisedOn: pick("revisedOn") },
    dataset: (exp.buildDataset as () => unknown)(),
    csv,
  }),
);
