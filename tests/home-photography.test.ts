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

test("the seam unites the tagline and linked capability panels between the masthead and the evidence", () => {
  const html = renderToStaticMarkup(createElement(Home));
  const masthead = html.indexOf('class="home-masthead"');
  const start = html.indexOf('<section id="home-capabilities" aria-label="Capabilities" data-zone="seam" class="home-band" tabindex="-1">');
  const end = html.indexOf('id="capabilities"');
  assert.ok(masthead >= 0 && masthead < start && start < end);
  assert.equal(html.split('data-zone="seam"').length - 1, 1);

  const triptych = html.slice(start, end);
  const tagline = '<p class="home-band-tagline">Materials. Policy. Capital.</p>';
  assert.equal(html.split(tagline).length - 1, 1);
  assert.ok(triptych.indexOf(tagline) < triptych.indexOf('class="home-triptych"'));
  const links = Array.from(triptych.matchAll(/<a(?=[^>]* class="home-panel-link")(?=[^>]* href="([^"]+)")[^>]*>([\s\S]*?)<\/a>/g));
  const services = [
    ["/intelligence", "Intelligence", "Source-linked data on policy, capital, and industrial development.", "Records and licensing"],
    ["/research", "Research", "Independent analysis of markets, policy, and project economics.", "Published studies"],
    ["/advisory", "Advisory", "Focused strategic analysis for consequential commercial decisions.", "Scoped work"],
  ] as const;

  assert.deepEqual(links.map((link) => link[1]), services.map(([href]) => href));
  for (const [i, [, name, description, cue]] of services.entries()) {
    const panel = links[i][2];
    assert.ok(panel.includes(`<h2 class="home-panel-title">${name}</h2>`));
    assert.ok(panel.includes(`<p class="home-panel-line">${description}</p>`));
    assert.ok(panel.includes(`<p class="home-panel-cue">${cue}`));
  }
  assert.doesNotMatch(triptych, /<img|<figure/);
});

test("the masthead has one headline, one introduction and a link to the capability band", () => {
  const html = renderToStaticMarkup(createElement(Home));
  const hero = html.slice(0, html.indexOf('aria-label="Capabilities"'));
  assert.match(hero, /<h1[^>]*id="home-heading"/);
  assert.doesNotMatch(hero, /class="home-tagline"/);
  assert.match(hero, /<p class="home-lede">Independent analysis of the forces shaping global strategic materials markets and supply chains\.<\/p>/);
  // The only image before the triptych is the decorative ground still: hidden from assistive technology, empty alt.
  const ground = hero.slice(hero.indexOf('class="home-ground"'), hero.indexOf('class="home-masthead"'));
  assert.match(html.slice(0, html.indexOf('class="home-ground"')), /aria-hidden="true"[^>]*$/);
  assert.equal((ground.match(/<img/g) ?? []).length, 1);
  assert.match(ground, /<img[^>]*alt=""/);
  const masthead = hero.slice(hero.indexOf('class="home-masthead"'));
  assert.doesNotMatch(masthead, /<img|<figure|<nav/);
  assert.equal(masthead.match(/<a /g)?.length, 1);
  assert.match(masthead, /<a href="#home-capabilities" class="home-hero-cta">Explore our capabilities/);
  assert.match(masthead, /aria-label="Pause motion"/);
  assert.doesNotMatch(hero, /<figure/);
});
