import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "../app/page";
import { firmPhotographs, homePhotographs, photographs } from "../lib/photography";

const panels = {
  "tacoma-container-cranes": "/intelligence",
  "bamberg-wire-coils": "/research",
  "compressor-rotor-blades": "/advisory",
} as const;

test("every homepage photograph is a local upright crop with registered provenance", () => {
  assert.deepEqual(Object.keys(homePhotographs).sort(), Object.keys(panels).sort());
  for (const [id, photo] of Object.entries(homePhotographs)) {
    assert.ok(photo.src.startsWith("/photography/"), id);
    assert.ok(existsSync(`public${photo.src}`), `${id}: ${photo.src}`);
    assert.ok(photo.height > photo.width, `${id}: upright crop`);
    assert.ok(photo.sourceUrl.startsWith("https://commons.wikimedia.org/"), id);
    assert.match(photo.rights.url, /^https:\/\/creativecommons\.org\/(licenses|publicdomain)\//, id);
    assert.ok(photo.alt && photo.site && photo.shortSite && photo.place && photo.shows, id);
    assert.ok(photo.credit && photo.byline && photo.license && photo.photoId, id);
    assert.match(photo.license, /^(CC BY(-SA)? \d\.\d|CC0 1\.0)$/, id);
    // A share-alike original keeps its license on the crop, and the rights statement has to say so.
    if (photo.license.startsWith("CC BY-SA")) assert.match(photo.rights.statement, /same license/, id);
    assert.match(photo.acquired, /^\d{4}(-\d{2}-\d{2})?$/, id);
    // Every local file is a crop of its original, and the credit has to say so.
    assert.match(photo.credit, /cropped/, id);
    // These are illustration, and each registry entry says what it does not depict.
    assert.match(photo.limits, /^An illustrative photograph; .*\bdoes not depict /, id);
  }
});

test("homepage photographs stay out of the research cover and firm-page registries", () => {
  const others = new Set<string>([
    ...Object.values(photographs).map((p) => p.src),
    ...Object.values(firmPhotographs).map((p) => p.src),
  ]);
  for (const [id, photo] of Object.entries(homePhotographs)) assert.ok(!others.has(photo.src), id);
});

test("the masthead serves the responsive Throw still with its studio and CGI disclosure", () => {
  const html = renderToStaticMarkup(createElement(Home));
  const picture = /<picture[^>]*>([\s\S]*?)<\/picture>/.exec(html)?.[1] ?? "";
  for (const name of ["seam-wide.webp", "seam-portrait.webp"]) {
    assert.ok(picture.includes(`/home/${name}`), name);
    assert.ok(existsSync(`public/home/${name}`), name);
  }
  assert.match(picture, /<source[^>]*media="\(max-width: 640px\)"/);
  assert.match(picture, /<img[^>]*alt=""/);
  assert.match(html, /Throw<\/cite>, Film 002\. Stratellar Studio\. Illustrative CGI\./);
  assert.doesNotMatch(html, /<video\b|<audio\b/);
});

test("the masthead preserves the founder's descriptor, stable heading and exact emphasized lede", () => {
  const html = renderToStaticMarkup(createElement(Home));
  const title = /<h1([^>]*)>([\s\S]*?)<\/h1>/.exec(html);
  assert.ok(title);
  const approved = "Intelligence for the world’s strategic materials.";
  assert.match(title[1], /aria-label="Intelligence for the world’s strategic materials\."/);
  assert.equal(title[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), approved);
  assert.match(title[2], /aria-hidden="true"[^>]*>[\s\S]*?Intelligence/);
  assert.match(html, />Strategic Materials Intelligence<\/p>/);
  assert.match(html, /Independent <strong>intelligence<\/strong>, <strong>research<\/strong>, and <strong>advisory<\/strong> across critical minerals and strategic materials supply chains\./);
});
