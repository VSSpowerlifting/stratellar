import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "../app/page";
import ControlPage from "../app/controls/[id]/page";
import Intelligence from "../app/intelligence/page";
import {
  designationStatusOn,
  financialReadingOn,
  getFinancingCase,
  getLegalControlCase,
  getTungstenCase,
} from "../lib/homepage-cases";
import { financialStatusOn } from "../lib/capital-control";
import { site } from "../lib/site";
import {
  getProjectDesignationById,
  getControlMeasureById,
  getEventById,
  getFinancialCommitmentById,
  getProjectById,
  getSourceById,
} from "../lib/data";

const view = renderToStaticMarkup(createElement(Home));

/** Each detail link must have a route and name a published record. */
const resolves = (href: string) => {
  const [, section, id] = href.split("/");
  const lookups: Record<string, (id: string) => unknown> = {
    events: getEventById,
    controls: getControlMeasureById,
    capital: getFinancialCommitmentById,
    projects: getProjectById,
    sources: getSourceById,
  };
  return existsSync(`app/${section}/[id]/page.tsx`) && Boolean(lookups[section]?.(id));
};

test("the three evidence examples use complete source-backed case records", () => {
  const legal = getLegalControlCase();
  const financing = getFinancingCase();
  const tungsten = getTungstenCase();
  assert.ok(legal, "legal-control case records exist");
  assert.equal(financing.length, 3, "all three finance statuses remain available in the underlying research case");
  assert.equal(tungsten.length, 4, "the four cross-jurisdiction tungsten records remain available");
  assert.ok(resolves(`/controls/${legal.control.id}`));
  assert.ok(resolves(`/sources/${legal.source.id}`));
  for (const row of financing) {
    assert.ok(resolves(`/capital/${row.commitment.id}`));
    assert.ok(resolves(`/projects/${row.project.id}`));
  }
  for (const row of tungsten) assert.ok(resolves(row.href), row.href);
});

test("the underlying case records retain distinct dated statuses and the suspension expiry", () => {
  const legal = getLegalControlCase()!;
  assert.ok(legal.later.status.until);
  const financing = getFinancingCase();
  assert.equal(new Set(financing.map((r) => r.status.key)).size, 3);
  for (const row of financing) {
    assert.equal(row.status.key, financialStatusOn(row.commitment, site.lastUpdated), row.commitment.id);
    assert.equal(row.amount.currency, row.commitment.amount!.currency);
    assert.equal(row.amount.asStated, row.commitment.amount!.amountAsStated);
    assert.match(row.amount.value, /\d/);
  }
});

test("the published control clause retains and labels original-language scope", async () => {
  const { control } = getLegalControlCase()!;
  assert.ok(control.productScopeAsStated);
  const html = renderToStaticMarkup(await ControlPage({ params: Promise.resolve({ id: control.id }) }));
  assert.ok(html.includes(control.productScopeAsStated));
  assert.match(html, /lang="zh"/);
});

test("homepage licensing figures describe the delivered snapshot at its stated cutoff", () => {
  const commercial = /<article[^>]*>([\s\S]*?)<\/article>/.exec(view)?.[1] ?? "";
  assert.match(commercial, /Commercial data licensing/);
  assert.match(commercial, /<dt>Control clauses<\/dt><dd>53<\/dd>/);
  assert.match(commercial, /<dt>Historical status entries<\/dt><dd>119<\/dd>/);
  assert.match(commercial, /Coverage of the licensed dataset, as of <time dateTime="2026-11-12">12 November 2026<\/time>/i);
  assert.match(commercial, /href="\/work\/interzona"/);
  // Published studies are named as independent research, apart from the commercial case.
  assert.match(view.slice(0, view.indexOf("<article")), /<h2 id="latest-heading">Independent research<\/h2>/);
});

test("headings form one outline: a single h1 and no skipped levels", () => {
  const levels = [...view.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  assert.equal(levels.filter((l) => l === 1).length, 1);
  assert.equal(levels[0], 1);
  for (let i = 1; i < levels.length; i++)
    assert.ok(levels[i] <= levels[i - 1] + 1, `h${levels[i - 1]} is followed by h${levels[i]}`);
});

test("the licensing action opens the published intelligence licensing section", () => {
  assert.match(view, /href="\/intelligence#licensing"/);
  assert.match(renderToStaticMarkup(createElement(Intelligence)), /id="licensing"/);
});

test("case statuses are read as of the revision date, so a later entry cannot appear under it", () => {
  const dod = getFinancialCommitmentById("fin-us-dod-perpetua-stibnite-dpa")!;
  const later = {
    ...dod,
    financialStatusHistory: [
      ...dod.financialStatusHistory,
      { ...dod.financialStatusHistory.at(-1)!, status: "withdrawn" as const, date: "2099-01-01" },
    ],
  };
  const reading = financialReadingOn(later, site.lastUpdated)!;
  assert.equal(reading.key, financialStatusOn(dod, site.lastUpdated));
  assert.notEqual(reading.key, "withdrawn");
  assert.doesNotMatch(reading.payment, /ended instrument/);
  assert.equal(financialReadingOn(dod, "2000-01-01"), null);

  for (const row of getFinancingCase())
    assert.equal(row.status.key, financialStatusOn(row.commitment, site.lastUpdated), row.commitment.id);

  const dsg = getProjectDesignationById("dsg-eu-crma-tungsten-west")!;
  const laterDsg = { ...dsg, statusHistory: [...dsg.statusHistory, { ...dsg.statusHistory[0], status: "withdrawn" as never, date: "2099-01-01" }] };
  assert.equal(designationStatusOn(laterDsg, site.lastUpdated), dsg.statusHistory[0].status);
});

test("the homepage presents service destinations before the dated selected work", () => {
  const heading = view.indexOf("<h1");
  const capabilities = view.indexOf('id="capabilities"');
  const selected = view.indexOf('id="latest-heading"');
  assert.ok(heading >= 0 && heading < capabilities && capabilities < selected);
  const links = [...view.slice(capabilities, selected).matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.deepEqual(links.map((link) => link[1]), ["/intelligence#licensing", "/research", "/advisory"]);
  for (const [index, action] of ["Records and licensing", "Published studies", "Explore commissioned research"].entries())
    assert.ok(links[index][2].includes(action));
  for (const href of ["/research/mp-materials-10x-financing", "/research/second-source-traction-magnets", "/research/china-export-control-suspension-extension"]) {
    assert.ok(view.slice(selected).includes(`href="${href}"`), href);
    assert.ok(existsSync(`app${href}/page.tsx`), href);
  }
});
