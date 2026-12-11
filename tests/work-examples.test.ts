import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Work from "@/app/work/page";
import Advisory from "@/app/advisory/page";
import { antimonyTradeoff, hemerdonFinding, suspensionStatus, tungstenStages } from "@/lib/work-examples";

const examples = [hemerdonFinding, antimonyTradeoff, suspensionStatus, tungstenStages];

/** A study's page source with JSX whitespace and HTML entities flattened, so a quoted sentence matches across line breaks. */
function studySource(href: string) {
  return readFileSync(`app${href}/page.tsx`, "utf8")
    .replace(/&rsquo;/g, "’")
    .replace(/\s+/g, " ");
}

test("every figure in a work example is quoted from its published study", () => {
  for (const e of examples) {
    const source = studySource(e.study);
    assert.ok(source.includes(e.studyTitle), `${e.study} carries the title the example cites`);
    for (const q of e.quoted) assert.ok(source.includes(q), `${e.study} contains “${q}”`);
  }
});

test("the Hemerdon split keeps the accordion apart from the committed instruments", () => {
  const committed = hemerdonFinding.parts.filter((p) => p.committed).map((p) => p.amount);
  assert.deepEqual(committed, ["£36m", "£25m"]);
  assert.deepEqual(hemerdonFinding.parts.filter((p) => !p.committed).map((p) => p.amount), ["£10m"]);
});

test("the antimony example is labeled illustrative and draws the ceiling on the same scale as the options", () => {
  const html = renderToStaticMarkup(createElement(Advisory));
  assert.match(html, /Illustrative · hypothetical buyer/);
  assert.ok(html.includes(`left:${(antimonyTradeoff.ceiling.value / antimonyTradeoff.scaleMax) * 100}%`));
  for (const o of antimonyTradeoff.options) {
    assert.ok(html.includes(`width:${(o.value / antimonyTradeoff.scaleMax) * 100}%`));
    assert.ok(html.includes(o.cash));
  }
});

test("the work index distinguishes the commercial delivery and the illustrative decision study", () => {
  const html = renderToStaticMarkup(createElement(Work));
  assert.match(html, /Commercial data licensing/);
  assert.match(html, /href="\/work\/interzona"/);
  assert.match(html, /Independent research · Illustrative sourcing decision/);
  assert.match(html, /hypothetical manufacturer/);
  assert.match(html, /href="\/research\/second-source-traction-magnets"/);
});

test("Advisory shows each web-native example from a published study and says the research is independent", () => {
  const html = renderToStaticMarkup(createElement(Advisory));
  for (const e of examples) assert.ok(html.includes(`href="${e.study}"`), `${e.study} is linked from Advisory`);
  assert.ok(!html.includes(".pdf#page="), "the examples no longer open archival PDF pages");
  assert.ok(!html.includes("/images/work-examples/"));
  assert.ok(html.includes("Selected publications from Stratellar’s independent research portfolio."));
});
