import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { firmPhotographs, photographs } from "../lib/photography";

const placements = {
  "bayport-terminal": "app/intelligence/page.tsx",
  "bingham-canyon": "app/advisory/page.tsx",
  "usgs-rock-core": "app/about/page.tsx",
} as const;

test("every firm-page photograph is a local file with registered provenance", () => {
  assert.deepEqual(Object.keys(firmPhotographs).sort(), Object.keys(placements).sort());
  for (const [id, photo] of Object.entries(firmPhotographs)) {
    assert.ok(photo.src.startsWith("/photography/"), id);
    assert.ok(existsSync(`public${photo.src}`), `${id}: ${photo.src}`);
    if ("portrait" in photo && photo.portrait) {
      assert.ok(existsSync(`public${photo.portrait.src}`), `${id}: ${photo.portrait.src}`);
      assert.ok(photo.portrait.height > photo.portrait.width, `${id}: upright crop`);
    }
    assert.ok(photo.sourceUrl.startsWith("https://"), id);
    assert.ok(photo.rights.url.startsWith("https://"), id);
    assert.ok(photo.alt && photo.site && photo.place && photo.shows && photo.limits, id);
    assert.ok(photo.credit && photo.byline && photo.license && photo.photoId, id);
    assert.match(photo.acquired, /^\d{4}(-\d{2}-\d{2})?$/, id);
    // Every local file is a crop of its original, and the credit has to say so.
    assert.match(photo.credit, /cropped/, id);
  }
});

test("firm photographs stay out of the research cover registry", () => {
  const research = new Set<string>(Object.values(photographs).map((p) => p.src));
  for (const [id, photo] of Object.entries(firmPhotographs)) assert.ok(!research.has(photo.src), id);
});

test("each firm photograph is placed once, with its caption, credit, and rights link", () => {
  for (const [id, file] of Object.entries(placements)) {
    const page = readFileSync(file, "utf8");
    assert.equal(page.split(`photo="${id}"`).length - 1, 1, `${file} places ${id} once`);
  }
  const plate = readFileSync("components/firm/firm-plate.tsx", "utf8");
  assert.match(plate, /alt=\{p\.alt\}/);
  assert.match(plate, /href=\{p\.rights\.url\}/);
  assert.match(plate, /href=\{p\.sourceUrl\}/);
  assert.match(plate, /<figcaption/);
});

test("the Advisory photograph says it does not depict an engagement", () => {
  assert.match(firmPhotographs["bingham-canyon"].limits, /does not depict a Stratellar engagement/);
  const advisory = readFileSync("app/advisory/page.tsx", "utf8");
  assert.match(advisory, /<FirmPlate[^>]*photo="bingham-canyon"[^>]*\blimits(?!=\{false\})[^>]*\/>/);
});
