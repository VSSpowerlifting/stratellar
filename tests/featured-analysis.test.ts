import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FeaturedCase } from "@/components/home/featured-case";
import { fi002, fi002Screens } from "@/lib/fi002";

test("the feature title and its exhibit preview open the Escondida study as one link", () => {
  const html = renderToStaticMarkup(createElement(FeaturedCase));
  const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(links.length, 1);
  const [, href, contents] = links[0];
  assert.equal(href, fi002.path);
  assert.ok(contents.includes(fi002.title));
  assert.ok(!contents.includes("<img"), "the preview is drawn on the page, not an image of a slide");
});

test("the preview draws every published screen on one zero-based scale with its qualifier", () => {
  const html = renderToStaticMarkup(createElement(FeaturedCase));
  for (const s of fi002Screens) {
    assert.ok(html.includes(`>${s.ktpa}<`), `${s.name} value is shown`);
    assert.ok(html.includes(`width:${(s.exact / 450) * 100}%`), `${s.name} bar is proportional on the 0–450 scale`);
  }
  assert.match(html, /thousand tonnes of copper a year/);
  assert.match(html, /not how much copper the new plant must produce/);
});
