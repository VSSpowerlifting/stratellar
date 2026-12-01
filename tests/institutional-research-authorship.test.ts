import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { buildSearchIndex } from "../lib/search";
import { researchReportJsonLd } from "../lib/structured-data";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const slugs = ["antimony-supply-resilience","china-export-control-suspension-extension","escondida-copper","hemerdon-financing","mp-materials-10x-financing","second-source-traction-magnets","tungsten-supply-security"] as const;

test("corporate research web pages use institutional bylines and metadata", () => {
  assert.doesNotMatch(read("app/research/page.tsx"), /<p>Benjamin Yang<\/p>/);
  for (const slug of slugs) {
    const page = read(`app/research/${slug}/page.tsx`);
    assert.match(page, /authors: \[\{ name: site.name, url: site.url \}\]/, slug);
    assert.match(page, /authors: \[site.url\]/, slug);
    assert.doesNotMatch(page, /Benjamin Yang|Yang, Benjamin|DC\.contributor|Research contribution by \{fi002\.contributors/, slug);
  }
});

test("site search does not index research under a personal byline", () => {
  const fi002 = buildSearchIndex().find((doc) => doc.id === "smpt-fi002");
  assert.ok(fi002, "FI002 search entry");
  assert.doesNotMatch(fi002.haystack, /Benjamin|Yang/i);
});

test("web research JSON-LD identifies the institutional author and publisher", () => {
  const report = researchReportJsonLd({
    slug: "example", title: "Example", description: "Example", identifier: "TEST",
    datePublished: "2026-12-01",
  });
  assert.equal(report.author["@type"], "Organization");
  assert.equal(report.author.name, "Stratellar");
  assert.deepEqual(report.author, report.publisher);
});
