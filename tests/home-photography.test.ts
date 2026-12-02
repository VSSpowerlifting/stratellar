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

test("the triptych is three full-panel links, each named by its text and credited under the panels", () => {
  const html = renderToStaticMarkup(createElement(Home));
  const start = html.indexOf('aria-label="Capabilities"');
  const end = html.indexOf('id="capabilities"');
  assert.ok(start >= 0 && start < end);
  const triptych = html.slice(start, end);

  assert.equal(triptych.split('class="home-panel-link"').length - 1, 3);
  for (const [id, href] of Object.entries(panels)) {
    const photo = homePhotographs[id as keyof typeof homePhotographs];
    assert.match(triptych, new RegExp(`<a[^>]*href="${href}"[^>]*class="home-panel-link"|<a[^>]*class="home-panel-link"[^>]*href="${href}"`), id);
    // Credit line: a link to the original, the photographer, and a link to the license.
    assert.ok(triptych.includes(`href="${photo.sourceUrl}"`), `${id}: source link`);
    assert.ok(triptych.includes(`href="${photo.rights.url}"`), `${id}: license link`);
    assert.ok(triptych.includes(photo.byline), `${id}: photographer`);
    assert.ok(triptych.includes(photo.license), `${id}: license name`);
  }
  // The picture is decorative inside a link that its heading and sentence already name.
  assert.equal(triptych.split('alt=""').length - 1, 3);
  assert.equal(triptych.split("<h2").length - 1, 3);
  assert.match(triptych, /Photographs, each cropped/);
  assert.match(triptych, /none shows a site, shipment or facility in the record/);
});

test("the masthead is type on the ground: one headline, the descriptor, and no photograph before the triptych", () => {
  const html = renderToStaticMarkup(createElement(Home));
  const hero = html.slice(0, html.indexOf('aria-label="Capabilities"'));
  assert.match(hero, /<h1[^>]*id="home-heading"/);
  assert.match(hero, /<p class="home-tagline">Strategic Materials Intelligence\.<\/p>/);
  // The only image before the triptych is the decorative ground still: hidden from assistive technology, empty alt.
  const ground = hero.slice(hero.indexOf('class="home-ground"'), hero.indexOf('class="home-masthead"'));
  assert.match(html.slice(0, html.indexOf('class="home-ground"')), /aria-hidden="true"[^>]*$/);
  assert.equal((ground.match(/<img/g) ?? []).length, 1);
  assert.match(ground, /<img[^>]*alt=""/);
  assert.doesNotMatch(hero.slice(hero.indexOf('class="home-masthead"')), /<img|<figure/);
  assert.doesNotMatch(hero, /<figure/);
});
