import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "../app/page";
import { SiteFooter } from "../components/site-footer";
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

test("the masthead serves three strips of Throw, each with a still, and its studio and CGI disclosure", () => {
  const html = renderToStaticMarkup(createElement(Home));
  const frame = /<div class="bed-frame"[^>]*>([\s\S]*?)<nav/.exec(html)?.[1] ?? "";
  assert.match(html, /<div class="bed-frame" aria-hidden="true">/);
  for (const bed of ["seam", "fault", "settle"]) {
    for (const file of [`bed-${bed}.jpg`, `bed-${bed}-sm.jpg`, `bed-${bed}.mp4`, `bed-${bed}-sm.mp4`]) {
      assert.ok(frame.includes(`/home/${file}`), file);
      assert.ok(existsSync(`public/home/${file}`), file);
    }
  }
  assert.equal([...frame.matchAll(/<source[^>]*media="\(max-width: 760px\)"[^>]*srcSet=/g)].length, 3);
  assert.equal([...frame.matchAll(/<img[^>]*alt=""/g)].length, 3);
  // Only the first strip is on show before scripting; film is fetched and played by the page, never on its own.
  assert.equal([...frame.matchAll(/data-on="true"/g)].length, 1);
  const videos = [...frame.matchAll(/<video\b[^>]*>/g)].map((m) => m[0]);
  assert.equal(videos.length, 3);
  for (const video of videos) {
    assert.match(video, /muted/);
    assert.match(video, /playsInline|playsinline/);
    assert.match(video, /preload="none"/);
    assert.doesNotMatch(video, /autoplay|controls/i);
  }
  assert.doesNotMatch(html, /<audio\b/);
  // The film is part of the page, uncaptioned. Its credit and CGI disclosure are stated once, in the site footer.
  assert.doesNotMatch(html, /Film 002|Illustrative CGI/);
  const footer = renderToStaticMarkup(createElement(SiteFooter));
  assert.equal([...footer.matchAll(/Throw<\/cite>, Film 002, Stratellar Studio\. Illustrative CGI\./g)].length, 1);
});

test("the masthead keeps the founder's headline with a stable accessible name", () => {
  const html = renderToStaticMarkup(createElement(Home));
  const title = /<h1([^>]*)>([\s\S]*?)<\/h1>/.exec(html);
  assert.ok(title);
  const approved = "Intelligence for the world’s strategic materials.";
  assert.match(title[1], /aria-label="Intelligence for the world’s strategic materials\."/);
  assert.equal(title[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), approved);
  assert.match(title[2], /aria-hidden="true"[^>]*>[\s\S]*?Intelligence/);
  // The rotating word is its own element, so it alone carries the accent.
  assert.match(title[2], /<span class="home-hero-word bed-word">Intelligence<\/span>/);
  // Each capability the headline names is a link directly under the film.
  const caps = /<nav id="capabilities"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? "";
  assert.deepEqual([...caps.matchAll(/<strong>([^<]+)<\/strong>/g)].map((m) => m[1]), ["Intelligence", "Research", "Advisory"]);
});
