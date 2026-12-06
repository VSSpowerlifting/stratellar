import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "../app/page";
import { headerNav, isNavCurrent, journeys, secondaryNav } from "../lib/site";

const header = () => readFileSync("components/site-header.tsx", "utf8");

test("Selected work and research are promoted without crowding desktop navigation", () => {
  assert.equal(journeys.length, 5);
  assert.equal(headerNav.length, 5);
  assert.ok(headerNav.every((item) => item.href !== "/research"));
  assert.ok(journeys.every((item) => !item.href.startsWith("/research")));
  const html = renderToStaticMarkup(createElement(Home));
  assert.match(html, /href="\/work"/);
  assert.match(html, /href="\/research"/);
  assert.match(html, /href="\/work\/interzona"/);
  assert.match(readFileSync("app/work/page.tsx", "utf8"), /href="\/research"[^>]*>Explore all research/);
});

test("the homepage header exposes the record, Atlas, markets, company and search routes beside the capabilities", () => {
  const source = header();
  const utilities = /<nav[^>]+aria-label="Records and information"[^>]*>([\s\S]*?)<\/nav>/.exec(source)?.[1] ?? "";
  const links = [...utilities.matchAll(/href="([^"]+)"[^>]*>([^<]+)<\/Link>/g)].map(([, href, text]) => [href, text]);
  assert.deepEqual(links, [["/explore", "Records"], ["/intelligence/explorer", "Atlas"], ["/markets", "Markets"], ["/about", "About"], ["/search", "Search"]]);
  // One light header on every page: the homepage no longer swaps in the reversed lockup.
  assert.match(source, /src="\/brand\/stratellar-lockup\.svg"/);
  assert.doesNotMatch(source, /stratellar-lockup-reversed/);
});

test("Research remains accessible on mobile and in the footer", () => {
  assert.match(header(), /<Link href="\/research" onClick=\{closeMenu\}/);
  assert.ok(secondaryNav.some((item) => item.href === "/research"));
  assert.ok(headerNav.every((item) => !isNavCurrent("/research", item)));
  assert.ok(headerNav.every((item) => !isNavCurrent("/research/tungsten-supply-security", item)));
  assert.ok(isNavCurrent("/events", headerNav.find((item) => item.href === "/events")!));
});


test("Published research back links use reliable document navigation", () => {
  const articles = [
    "mp-materials-10x-financing",
    "second-source-traction-magnets",
    "escondida-copper",
    "hemerdon-financing",
    "antimony-supply-resilience",
    "tungsten-supply-security",
    "china-export-control-suspension-extension",
  ];
  for (const slug of articles) {
    const source = readFileSync(`app/research/${slug}/page.tsx`, "utf8");
    assert.match(source, /<a\s+href="\/research"/, `${slug}: native return link`);
    assert.doesNotMatch(source, /<Link\s+href="\/research"[^>]*>\s*← Research/, `${slug}: no intercepted return link`);
  }
});

test("Escondida report downloads open separately without changing approved copy", () => {
  const source = readFileSync("app/research/escondida-copper/page.tsx", "utf8");
  assert.ok(source.includes('href={`${fi002.assets}/report.html`}'));
  assert.match(source, /Read online <span>→<\/span>/);
  assert.match(source, /Full report in HTML/);
  assert.match(source, /target="_blank"\s+rel="noopener noreferrer"/);
});

test("Social previews serve the generated brand cards at their routes", () => {
  // The cards are drawn by `npm run brand:build` and committed; the routes return those files unchanged. The
  // root `/opengraph-image` stays the default card. All seven published studies name their own card.
  const root = readFileSync("app/opengraph-image.tsx", "utf8");
  assert.match(root, /socialCard\("og-default\.png"\)/);
  assert.match(root, /width: 1200, height: 630/);
  assert.match(root, /contentType = "image\/png"/);
  const studies = [
    "mp-materials-10x-financing",
    "second-source-traction-magnets",
    "escondida-copper",
    "china-export-control-suspension-extension",
    "hemerdon-financing",
    "antimony-supply-resilience",
    "tungsten-supply-security",
  ];
  for (const slug of studies) {
    const route = readFileSync(`app/research/${slug}/opengraph-image.tsx`, "utf8");
    assert.ok(route.includes(`socialCard("research/${slug}.png")`), `${slug}: route serves its card`);
    assert.match(route, /width: 1200, height: 630/);
    const page = readFileSync(`app/research/${slug}/page.tsx`, "utf8");
    const named = page.split(`/research/${slug}/opengraph-image`).length - 1 +
      page.split("/research/${SLUG}/opengraph-image").length - 1;
    assert.equal(named, 2, `${slug}: Open Graph and Twitter metadata both name the card`);
  }
  for (const file of ["og-default.png", ...studies.map(slug => `research/${slug}.png`)]) {
    const png = readFileSync(`public/brand/social/${file}`);
    assert.equal(png.readUInt32BE(16), 1200, `${file}: width`);
    assert.equal(png.readUInt32BE(20), 630, `${file}: height`);
  }
});
