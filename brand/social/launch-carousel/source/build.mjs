// Renders the launch carousel (or the exploration frames) to flattened PNGs with headless Chrome.
//
//   node build.mjs              final five slides -> ../export/png/, then assemble.py (PDF + contact sheet)
//   node build.mjs --explore    exploration frames -> ../export/explorations/
//
// Fonts: Boska and Switzer are fetched by scripts/fetch-brand-fonts.mjs into the git-ignored
// app/fonts/fontshare/ and referenced in place; they are never copied here. Every page asserts in
// the browser that both faces loaded, and the build refuses to capture a page that reports otherwise.
// The PDF is assembled from the rasters, so no font is embedded in any export.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const RENDER = join(HERE, ".render");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const explore = process.argv.includes("--explore");

execFileSync("node", [join(ROOT, "scripts/fetch-brand-fonts.mjs")], { stdio: "inherit" });
if (!existsSync(join(HERE, "../photography/atacama-ponds.jpg"))) {
  execFileSync("python3", [join(HERE, "prepare_photos.py")], { stdio: "inherit" });
}

const { slides } = explore ? { slides: (await import("./explorations.mjs")).explorations } : await import("./slides.mjs");
const out = join(HERE, "..", "export", explore ? "explorations" : "png");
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

for (const s of slides) {
  const file = join(RENDER, `${s.id}.html`);
  writeFileSync(file, s.html);
  const url = `file://${file}`;
  const dom = execFileSync(CHROME, [...flags, "--dump-dom", url], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  if (!/<html[^>]*data-fonts="ok"/.test(dom)) throw new Error(`${s.id}: Boska/Switzer did not load; not capturing`);
  const png = join(out, `${s.id}.png`);
  execFileSync(CHROME, [...flags, `--screenshot=${png}`, url], { stdio: "ignore" });
  console.log(`rendered ${s.id} (fonts ok)`);
}

writeFileSync(join(out, "manifest.json"), JSON.stringify(slides.map(({ id, label }) => ({ id, label })), null, 2) + "\n");
execFileSync("python3", [join(HERE, "assemble.py"), explore ? "--explore" : "--final"], { stdio: "inherit" });
