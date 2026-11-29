import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FeaturedCase } from "@/components/home/featured-case";
import { fi002 } from "@/lib/fi002";

test("the feature title and published exhibit open the Escondida study together", () => {
  const html = renderToStaticMarkup(createElement(FeaturedCase));
  const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(links.length, 1);
  const [, href, contents] = links[0];
  assert.equal(href, fi002.path);
  assert.ok(contents.includes(fi002.title));
  const exhibit = "figures/exhibit-09.svg";
  assert.ok(contents.includes(`src="${fi002.assets}/${exhibit}"`));
  assert.match(contents, /<img[^>]*alt="[^"]+net cash burdens[^"]*"/);
  const manifest = JSON.parse(readFileSync(`public${fi002.assets}/publication-manifest.json`, "utf8"));
  assert.ok(manifest.files[exhibit], "the exhibit belongs to the published research package");
});
