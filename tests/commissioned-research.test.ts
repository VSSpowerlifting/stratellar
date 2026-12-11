import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Advisory from "@/app/advisory/page";
import Contact from "@/app/contact/page";
import { Deliverables } from "@/components/advisory/deliverables";
import {
  legacyAnchors,
  offerings,
  sampleDeliverables,
  sampleDeliverablesFor,
  studies,
  studyHref,
  type SampleDeliverable,
  type StudySlug,
} from "@/lib/commissioned-research";
import { fi002, fi002Downloads } from "@/lib/fi002";
import { contact, researchInquiryBody, researchInquiryHref, researchInquirySubject } from "@/lib/site";

const slugs = Object.keys(studies) as StudySlug[];

/** Source text with JSX whitespace and the apostrophe entities flattened, so a title matches across line breaks. */
const flat = (path: string) =>
  readFileSync(path, "utf8")
    .replace(/&apos;|&rsquo;|'/g, "’")
    .replace(/\s+/g, " ");

/** Rendered markup with React's attribute escaping undone, for matching hrefs and names that hold `&` or `'`. */
const unescape = (html: string) => html.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");

const advisory = unescape(renderToStaticMarkup(createElement(Advisory)));

test("the five offerings carry the approved names in the approved order", () => {
  assert.deepEqual(
    offerings.map((o) => o.name),
    [
      "Targeted Intelligence Brief",
      "Bespoke Market Assessment",
      "Competitive & Supply Chain Intelligence",
      "Financial Analysis & Modelling",
      "Regulatory & Policy Assessment",
    ],
  );
  for (const o of offerings) {
    assert.ok(advisory.includes(o.description), `${o.id} description is rendered verbatim`);
    assert.ok(advisory.includes(o.deliverable), `${o.id} deliverable line is rendered verbatim`);
  }
});

test("a research inquiry opens the approved message, with the offering named in the subject", () => {
  assert.equal(researchInquirySubject(), "Research inquiry | Stratellar");
  assert.equal(researchInquirySubject("Bespoke Market Assessment"), "Research inquiry | Bespoke Market Assessment");

  const lines = researchInquiryBody.split("\r\n");
  assert.deepEqual(lines, [
    "Dear Stratellar,",
    "",
    "I would be interested in commissioning research on the following:",
    "",
    "Research question:",
    "",
    "Commercial context:",
    "",
    "Preferred delivery date:",
    "",
    "Additional information:",
    "",
    "Best regards,",
    "",
  ]);

  for (const name of [undefined, ...offerings.map((o) => o.name)]) {
    const url = new URL(researchInquiryHref(name));
    assert.equal(url.protocol, "mailto:");
    assert.equal(url.pathname, contact.email);
    const query = url.search.slice(1).split("&").map((part) => part.split("=").map(decodeURIComponent));
    assert.deepEqual(query, [
      ["subject", researchInquirySubject(name)],
      ["body", researchInquiryBody],
    ]);
    assert.ok(!url.search.includes("+"), "spaces are percent-encoded, which every mail client reads");
  }
});

test("Advisory links one general inquiry at each end and one inquiry per offering", () => {
  const hrefs = [...advisory.matchAll(/href="(mailto:[^"]+)"/g)].map((m) => m[1]);
  assert.equal(hrefs.filter((h) => h === researchInquiryHref()).length, 2);
  for (const o of offerings) {
    assert.equal(hrefs.filter((h) => h === researchInquiryHref(o.name)).length, 1, o.name);
    assert.ok(advisory.includes(`aria-label="Request a proposal: ${o.name}"`), o.name);
    assert.ok(advisory.includes(`id="${o.id}"`), `${o.id} is addressable`);
  }
  assert.equal(hrefs.length, offerings.length + 2);
  assert.ok(advisory.includes('href="#deliverables"') && advisory.includes('id="deliverables"'));
});

test("the commissioning action asks the reader to leave confidential information out of a first message", () => {
  const note = "Please omit confidential information from your initial inquiry.";
  assert.equal(advisory.split(note).length - 1, 1);
  const section = advisory.slice(advisory.indexOf('id="commission"'));
  const action = section.indexOf(`href="${researchInquiryHref()}"`);
  assert.ok(action > -1 && section.indexOf(note) > action, "the note follows the commissioning action");
});

test("every fragment identifier the previous Advisory page published still resolves", () => {
  const previous = [
    "engagements",
    "research-support",
    "regulatory",
    "capital",
    "competitive",
    "disruption",
    "studies",
    "scoping",
    "boundaries",
    "advisory-call",
  ];
  assert.deepEqual(Object.values(legacyAnchors).flat().sort(), [...previous].sort());
  for (const id of previous) assert.equal(advisory.split(`id="${id}"`).length - 1, 1, `#${id} resolves once`);
  const ids = [...advisory.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "no id is used twice");
  const within = (id: string, from: string, to: string) => {
    const at = advisory.indexOf(`id="${id}"`);
    return at > advisory.indexOf(`id="${from}"`) && at < advisory.indexOf(to);
  };
  assert.ok(within("regulatory", "regulatory-policy-assessment", 'id="commission"'));
  assert.ok(within("capital", "financial-analysis-modelling", 'id="regulatory-policy-assessment"'));
  assert.ok(within("competitive", "competitive-supply-chain-intelligence", 'id="financial-analysis-modelling"'));
  assert.ok(within("disruption", "competitive-supply-chain-intelligence", 'id="financial-analysis-modelling"'));
  for (const id of legacyAnchors.deliverables) assert.ok(within(id, "deliverables", 'id="deliverables-heading"'), id);
  for (const id of legacyAnchors.commission) assert.ok(within(id, "commission", 'id="commission-heading"'), id);
});

test("the contact page's commissioning pathway opens the same research inquiry", () => {
  const html = unescape(renderToStaticMarkup(createElement(Contact)));
  assert.ok(html.includes(`href="${researchInquiryHref()}"`));
  assert.ok(html.includes('href="/advisory#deliverables"'));
});

test("every representative study is a published page, cited by its canonical title and shown once", () => {
  const index = flat("app/research/page.tsx");
  const shown = offerings.flatMap((o) => [...o.studies]);
  assert.deepEqual([...shown].sort(), [...slugs].sort(), "each study sits beside exactly one offering");
  for (const slug of slugs) {
    const { title } = studies[slug];
    assert.ok(existsSync(`app${studyHref(slug)}/page.tsx`), `${slug} is a published study`);
    assert.ok(index.includes(title), `the research index prints “${title}”`);
    assert.ok(advisory.includes(`href="${studyHref(slug)}"`), `${slug} is linked from Advisory`);
    assert.ok(advisory.replace(/'/g, "’").includes(title), `Advisory prints “${title}”`);
  }
});

test("every listed file is a public artifact its own study already publishes", () => {
  for (const slug of slugs) {
    const page = readFileSync(`app${studyHref(slug)}/page.tsx`, "utf8");
    for (const doc of studies[slug].documents) {
      assert.ok(doc.href.startsWith("/research/"), doc.href);
      assert.ok(existsSync(`public${doc.href}`), `${doc.href} exists under public/`);
      assert.ok(doc.href.toLowerCase().endsWith(`.${doc.format.toLowerCase()}`), `${doc.href} is a ${doc.format}`);
      // The Escondida page lists its files from `fi002Downloads`; the other studies link theirs in the page source.
      const published =
        page.includes(doc.href) ||
        (slug === "escondida-copper" && fi002Downloads.some((d) => `${fi002.assets}/${d.file}` === doc.href));
      assert.ok(published, `${slug} publishes ${doc.href}`);
      assert.ok(advisory.includes(`href="${doc.href}"`), `${doc.href} is linked from Advisory`);
    }
  }
});

test("published research is labeled as such and never as client work or a sample", () => {
  assert.equal(advisory.split("Representative research").length - 1, offerings.length);
  assert.ok(advisory.includes("<p>Selected publications from Stratellar’s independent research portfolio.</p>"));
  assert.match(advisory, /Illustrative · hypothetical buyer/);
  for (const unwanted of [/coming soon/i, /available on request/i, /\bdisabled\b/, /aria-disabled/, /placeholder/i])
    assert.doesNotMatch(advisory, unwanted);
});

test("the sample register lists only committed public files, and the page prints the heading only where one exists", () => {
  const ids: ReadonlyArray<string> = offerings.map((o) => o.id);
  for (const item of sampleDeliverables) {
    assert.ok(ids.includes(item.offering), `${item.href} names an offering`);
    assert.ok(item.href.startsWith("/") && existsSync(`public${item.href}`), `${item.href} exists under public/`);
    assert.ok(item.href.toLowerCase().endsWith(`.${item.format.toLowerCase()}`), `${item.href} is a ${item.format}`);
    assert.ok(item.title.trim() && item.detail.trim(), `${item.href} has a title and a factual note`);
    assert.ok(advisory.includes(`href="${item.href}"`), `${item.href} is linked from Advisory`);
  }
  assert.equal(new Set(sampleDeliverables.map((item) => item.href)).size, sampleDeliverables.length);
  // No entry, no heading: an offering without an approved sample shows nothing in its place.
  const withSamples = offerings.filter((o) => sampleDeliverablesFor(o.id).length > 0).length;
  assert.equal(advisory.split(">Sample deliverables<").length - 1, withSamples);
});

test("an approved sample deliverable appears under its offering without any other change", () => {
  const sample: SampleDeliverable = {
    offering: "bespoke-market-assessment",
    title: "Register fixture",
    format: "PDF",
    detail: "12 pages",
    href: "/samples/register-fixture.pdf",
  };
  assert.deepEqual(sampleDeliverablesFor("bespoke-market-assessment", [sample]), [sample]);
  assert.deepEqual(sampleDeliverablesFor("targeted-intelligence-brief", [sample]), []);

  const html = unescape(renderToStaticMarkup(createElement(Deliverables, { samples: [sample] })));
  assert.equal(html.split(">Sample deliverables<").length - 1, 1, "the heading appears once, for the one offering");
  const article = html.slice(html.indexOf('id="bespoke-market-assessment"'), html.indexOf('id="competitive-supply-chain-intelligence"'));
  const heading = article.indexOf(">Sample deliverables<");
  assert.ok(heading >= 0 && heading < article.indexOf(">Representative research<"), "samples lead the published research");
  assert.ok(article.includes('href="/samples/register-fixture.pdf"'));
  assert.ok(article.includes("Register fixture") && article.includes("12 pages"));
});

test("every study drawn as a card has its card", () => {
  const html = renderToStaticMarkup(createElement(Deliverables));
  const cards = html.split('class="proof-card"').slice(1);
  const expected = slugs.filter((slug) => studies[slug].exhibit.kind === "card");
  assert.equal(cards.length, expected.length);
  for (const card of cards) assert.ok(!card.startsWith("></div>"), "no card slot is empty");
});
