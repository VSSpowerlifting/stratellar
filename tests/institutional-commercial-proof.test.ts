import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { contact, inquiryHref, secondaryNav } from "../lib/site";

const read = (path: string) => readFileSync(path, "utf8");

test("institutional public copy preserves leadership without making each service personal", () => {
  const pages = ["app/page.tsx", "app/about/page.tsx", "app/advisory/page.tsx", "app/contact/page.tsx", "components/site-footer.tsx"];
  for (const page of pages) assert.doesNotMatch(read(page), /founder-led|write to the founder|founded and led by|every inquiry goes to the founder|every engagement is carried out by the founder/i, page);
  assert.match(read("app/about/page.tsx"), /Leadership/);
  assert.match(read("app/about/page.tsx"), /site\.founder/);
});

test("selected work distinguishes the commercial license from independent research", () => {
  const index = read("app/work/page.tsx");
  assert.match(index, /Commercial data licensing/);
  assert.match(index, /Independent research/);
  const caseStudy = read("app/work/interzona/page.tsx");
  assert.match(caseStudy, /Interzona\.ai/);
  assert.match(caseStudy, /Interzona\.ai licensed Stratellar’s Controls dataset/);
  assert.match(caseStudy, /Subsequent platform integration and use have not been assessed/);
  assert.match(caseStudy, /12 November 2026/);
  assert.ok(secondaryNav.some((item) => item.href === "/work"));
  assert.match(read("app/sitemap.ts"), /\/work\/interzona/);
  assert.match(read("app/intelligence/page.tsx"), /\/work\/interzona/);
  assert.match(read("app/page.tsx"), /\/work\/interzona/);
});

test("commercial inquiries use the staged company mailbox", () => {
  assert.equal(contact.email, "benjaminyang@stratellar.com");
  for (const kind of ["licence", "advisory", "research"] as const) assert.match(inquiryHref(kind), /^mailto:benjaminyang@stratellar\.com\?subject=/);
});
