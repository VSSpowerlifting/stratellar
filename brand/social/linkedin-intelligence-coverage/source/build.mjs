// Renders the intelligence-coverage visual with headless Chrome, as the launch carousel does.
//
//   node build.mjs --explore   the exploratory concepts -> ../export/explorations/ (+ contact sheet)
//   node build.mjs --iterate   the refinement rounds of the chosen concept -> ../export/iterations/
//   node build.mjs             the selected final       -> ../export/ (PNG at 2160x2700 and 1080x1350,
//                                                          mobile preview, editable SVG masters)
//
// The final pages render into the git-ignored .render/png/; assemble.py writes the posting files
// from there, so the archive holds each final image once.
//
// The numbers come from export-data.ts, which reads the published intelligence graph; run it
// first (the build does so when its output is missing, as on a fresh clone). The committed
// evidence.json is the record: when the export reruns, the build keeps the committed file if every
// figure and digest is unchanged (only the commit stamp may differ), and stops if any differs.
// Pass --refresh-evidence to accept a changed corpus and restamp the record. Fonts are fetched by
// scripts/fetch-brand-fonts.mjs into the git-ignored app/fonts/fontshare/ and referenced in place;
// every page asserts in the browser that Boska and Switzer loaded, and the build refuses to capture
// a page that reports otherwise. No font is embedded in any export.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync, readFileSync, unlinkSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const RENDER = join(HERE, ".render");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const explore = process.argv.includes("--explore");
const iterate = process.argv.includes("--iterate");
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);

execFileSync("node", [join(ROOT, "scripts/fetch-brand-fonts.mjs")], { stdio: "inherit" });
const EVIDENCE = join(HERE, "evidence.json");
if (!existsSync(join(RENDER, "data.json")) || !existsSync(EVIDENCE)) {
  const recorded = existsSync(EVIDENCE) ? readFileSync(EVIDENCE, "utf8") : null;
  const sha = execFileSync("git", ["-C", ROOT, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  execFileSync("npx", ["tsx", join(HERE, "export-data.ts"), sha], { cwd: ROOT, stdio: "inherit" });
  if (recorded !== null && !process.argv.includes("--refresh-evidence")) {
    // Everything but the commit stamp: the figures, digests and corpus identity.
    const figures = (text) => JSON.stringify({ ...JSON.parse(text), commit: null });
    const regenerated = readFileSync(EVIDENCE, "utf8");
    writeFileSync(EVIDENCE, recorded);
    if (figures(regenerated) !== figures(recorded)) {
      mkdirSync(RENDER, { recursive: true });
      writeFileSync(join(RENDER, "evidence.regenerated.json"), regenerated);
      unlinkSync(join(RENDER, "data.json"));
      const changed = Object.keys(JSON.parse(regenerated)).filter(
        (k) => k !== "commit" && JSON.stringify(JSON.parse(regenerated)[k]) !== JSON.stringify(JSON.parse(recorded)[k]),
      );
      throw new Error(
        `the published graph no longer matches evidence.json (${changed.join(", ")}); ` +
          "compare .render/evidence.regenerated.json, then rerun with --refresh-evidence to accept it",
      );
    }
  }
}

const finalModule = explore ? null : await import("./final.mjs");
const pages = explore
  ? (await import("./concepts.mjs")).concepts
  : iterate
    ? finalModule.iterations
    : finalModule.pages;
const out = explore || iterate ? join(HERE, "..", "export", explore ? "explorations" : "iterations") : join(RENDER, "png");
mkdirSync(RENDER, { recursive: true });
mkdirSync(out, { recursive: true });

const flags = [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--allow-file-access-from-files",
  "--force-color-profile=srgb",
  "--window-size=1080,1350",
  "--force-device-scale-factor=2",
  "--virtual-time-budget=8000",
  "--run-all-compositor-stages-before-draw",
];

for (const p of pages) {
  if (only && !p.id.startsWith(only)) continue;
  const file = join(RENDER, `${p.id}.html`);
  writeFileSync(file, p.html);
  const url = `file://${file}`;
  const dom = execFileSync(CHROME, [...flags, "--dump-dom", url], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 << 20 });
  if (!/<html[^>]*data-fonts="ok"/.test(dom)) throw new Error(`${p.id}: Boska/Switzer did not load; not capturing`);
  const margin = dom.match(/<html[^>]*data-margin="([^"]*)"/)?.[1];
  // A page that carries the layout check must report it; a missing result is a failure, not a pass.
  if (p.html.includes("dataset.margin") && margin === undefined) throw new Error(`${p.id}: the layout check did not report`);
  if (margin !== undefined && margin !== "ok") throw new Error(`${p.id}: layout check failed: ${margin}`);
  const png = join(out, `${p.id}.png`);
  execFileSync(CHROME, [...flags, `--screenshot=${png}`, url], { stdio: "ignore" });
  console.log(`rendered ${p.id} (fonts ok)`);
}

if (!explore && !iterate && !only) {
  const master = join(HERE, "..", "export", "master");
  mkdirSync(master, { recursive: true });
  for (const m of finalModule.masters) {
    writeFileSync(join(master, m.file), m.content());
    console.log(`wrote export/master/${m.file}`);
  }
}
writeFileSync(join(out, "manifest.json"), JSON.stringify(pages.map(({ id, label }) => ({ id, label })), null, 2) + "\n");
if (!only) execFileSync("python3", [join(HERE, "assemble.py"), explore ? "--explore" : iterate ? "--iterate" : "--final"], { stdio: "inherit" });
