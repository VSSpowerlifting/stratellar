import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "@/app/page";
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
  const html = renderToStaticMarkup(createElement(Home));
  assert.match(html, /Illustrative · hypothetical buyer/);
  assert.ok(html.includes(`left:${(antimonyTradeoff.ceiling.value / antimonyTradeoff.scaleMax) * 100}%`));
  for (const o of antimonyTradeoff.options) {
    assert.ok(html.includes(`width:${(o.value / antimonyTradeoff.scaleMax) * 100}%`));
    assert.ok(html.includes(o.cash));
  }
});

test("each homepage capability shows its own kind of evidence and links to it", () => {
  const html = renderToStaticMarkup(createElement(Home));
  assert.ok(html.includes('href="/controls/ctl-cn-ree-2025-04-export-licensing"'), "Intelligence shows a record");
  assert.ok(html.includes(`href="${hemerdonFinding.study}"`), "Research shows a finding");
  assert.ok(html.includes(`href="${antimonyTradeoff.study}"`), "Advisory shows a decision");
  assert.ok(!html.includes("/images/work-examples/"), "no raster crops of slides remain");
});

test("each Advisory engagement carries one web-native example from a published study", () => {
  const html = renderToStaticMarkup(createElement(Advisory));
  for (const e of examples) assert.ok(html.includes(`href="${e.study}"`), `${e.study} is linked from Advisory`);
  assert.ok(!html.includes(".pdf#page="), "the examples no longer open archival PDF pages");
  assert.ok(!html.includes("/images/work-examples/"));
  assert.match(html, /The questions below are illustrative/);
});
