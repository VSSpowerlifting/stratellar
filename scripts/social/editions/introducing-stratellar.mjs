/**
 * Social edition introducing Stratellar: what it studies, how it works, its three capabilities, published work, and
 * how to engage.
 *
 * Every claim comes from the live site: the About, Intelligence, Advisory and methodology pages, `lib/site.ts`,
 * and the published studies (through `lib/work-examples.ts` and `lib/fi002.ts`, whose figures are already checked
 * against the studies). The strings in `sources` must appear verbatim in those files; tests/social-editions.test.ts
 * checks them. The edition names no client, partner, employee, price or licence term, because the site states none.
 */
import { getAllSources } from "../../../lib/data.ts";
import { hemerdonFinding } from "../../../lib/work-examples.ts";
import { site } from "../../../lib/site.ts";
import { C, esc, foot, formatDate, head, logo, photo, photoCaption, strata } from "../system.mjs";

const LABEL = "Introducing Stratellar";
const TOTAL = 7;
const h = (n, tone = "paper") => head({ label: LABEL, n, total: TOTAL, tone });

/** The public register's size at the release named in site.lastUpdated (computed, never typed). */
const SOURCE_COUNT = getAllSources().length;
const RELEASE = formatDate(site.lastUpdated, { us: true });

const css = `
/* 01 Cover */
.icover .kicker{position:absolute;left:72px;top:96px}
.icover .lockup{position:absolute;left:72px;top:156px}
.icover .tagline{position:absolute;left:72px;right:72px;top:338px;font-family:"Spectral";font-weight:400;font-size:76px;line-height:1.08;letter-spacing:-0.01em;color:${C.paper}}
.icover .launch{position:absolute;left:72px;right:300px;top:470px;font-size:30px;line-height:1.36;color:${C.mist}}
.icover figure{position:absolute;left:0;right:0;top:648px}
.icover figure img{display:block;width:1080px;height:470px;object-fit:cover;object-position:50% 52%}
.icover figcaption{margin:14px 72px 0}
.icover .strata{bottom:0}

/* 02 Question */
.question .title-l{margin-top:16px}
.question .body{margin-top:34px;max-width:900px}
.question .body + .body{margin-top:18px;color:${C.slate}}
.register{margin-top:auto;display:grid;grid-template-columns:auto 1fr;column-gap:32px;align-items:end;border-top:2px solid ${C.ink};padding-top:22px}
.register .n{font-size:150px;font-weight:600;letter-spacing:-0.045em;line-height:.8;color:${C.malachite};font-variant-numeric:lining-nums tabular-nums}
.register p{font-size:27px;line-height:1.36;color:${C.slate};padding-bottom:4px}
.register p b{color:${C.ink};font-weight:600}

/* 03 Framework: a core-log column of four beds, one per question; no arrows, no implied causation */
.framework .lede{margin-top:20px}
.log{margin-top:40px;border-top:2px solid ${C.ink}}
.log li{list-style:none;display:grid;grid-template-columns:150px 1fr;column-gap:36px;border-bottom:1px solid ${C.rule}}
.log .bed{display:flex;align-items:flex-start;padding:18px 0 0 18px;font-size:24px;font-weight:600;font-variant-numeric:tabular-nums}
.log li:nth-child(1) .bed{background:${C.elevated};color:${C.ink}}
.log li:nth-child(2) .bed{background:${C.ruleStrong};color:${C.ink}}
.log li:nth-child(3) .bed{background:${C.slate};color:${C.paper}}
.log li:nth-child(4) .bed{background:${C.malachite};color:${C.paper}}
.log .txt{padding:26px 0 30px}
.log h3{font-size:42px;font-weight:600;letter-spacing:-0.015em;line-height:1.1}
.log p{margin-top:8px;font-size:27px;line-height:1.36;color:${C.slate}}

/* 04 Capabilities */
.caps{margin-top:44px;border-top:2px solid ${C.ink}}
.caps li{list-style:none;display:grid;grid-template-columns:330px 1fr;column-gap:36px;padding:52px 0 54px;border-bottom:1px solid ${C.rule}}
.caps h3{font-size:62px;font-weight:600;letter-spacing:-0.025em;line-height:1}
.caps p{font-size:30px;line-height:1.38;color:${C.slate};padding-top:4px}
.caps .route{display:block;margin-top:18px;font-size:24px;font-weight:600;color:${C.malachite};text-decoration:none}

/* 05 Escondida interlude */
.interlude figure img{display:block;width:1080px;height:640px;object-fit:cover;object-position:50% 44%}
.interlude .panel{position:absolute;left:72px;right:72px;top:686px;bottom:52px;display:flex;flex-direction:column}
.interlude .etitle{margin-top:14px;font-family:"Spectral";font-weight:400;font-size:44px;line-height:1.12;letter-spacing:-0.006em;text-wrap:balance}
.interlude .fig{margin-top:26px;display:grid;grid-template-columns:auto 1fr;column-gap:28px;align-items:center}
.interlude .fig .n{font-size:96px;font-weight:600;letter-spacing:-0.04em;line-height:.9;color:${C.malachite};font-variant-numeric:lining-nums;white-space:nowrap}
.interlude .fig .n small{font-size:30px;font-weight:600;letter-spacing:0;margin-left:10px;color:${C.malachite}}
.interlude .fig p{font-size:25px;line-height:1.36;color:${C.slate}}
.interlude .fig p b{color:${C.ink};font-weight:600}
.interlude .caption{margin-top:auto;display:flex;justify-content:space-between;gap:32px;border-top:1px solid ${C.ruleStrong};padding-top:14px}
.interlude .caption .folio{white-space:nowrap;font-variant-numeric:tabular-nums}

/* 06 Published work */
.work{margin-top:30px;border-top:2px solid ${C.ink}}
.work > li{list-style:none;padding:24px 0 26px;border-bottom:1px solid ${C.rule}}
.work .k{font-size:22px;font-weight:600;color:${C.malachite}}
.work .row{margin-top:10px;display:grid;grid-template-columns:330px 1fr;column-gap:36px;align-items:start}
.work .n .arrow{display:inline-block;margin:0 12px;vertical-align:.08em}
.work .n{font-size:54px;font-weight:600;letter-spacing:-0.035em;line-height:1;font-variant-numeric:lining-nums;white-space:nowrap}
.work p{font-size:24px;line-height:1.38;color:${C.slate}}
.stack{display:flex;margin-top:16px;height:44px}
.stack span{display:flex;align-items:center;padding-left:10px;font-size:20px;font-weight:600;white-space:nowrap}
.stack .equity{background:${C.ink};color:${C.paper}}
.stack .loan{background:${C.malachite};color:${C.paper}}
.stack .accordion{border:2px dashed ${C.faint};color:${C.slate}}
.stackkey{display:flex;margin-top:8px;font-size:20px;color:${C.slate}}
.stackkey span{padding-left:10px}

/* 07 Close */
.iclose .title{margin-top:16px;color:${C.paper}}
.ways{margin-top:40px;border-top:2px solid ${C.malachiteLight}}
.ways li{list-style:none;display:grid;grid-template-columns:330px 1fr;column-gap:32px;padding:20px 0 22px;border-bottom:1px solid ${C.seamBed}}
.ways h3{font-size:30px;font-weight:600;line-height:1.15;color:${C.malachiteLight}}
.ways p{font-size:25px;line-height:1.38;color:${C.mist}}
.iclose .free{margin-top:22px;font-size:25px;line-height:1.38;color:${C.mist}}
.iclose .url a{color:inherit;text-decoration:none}
.iclose .url{position:absolute;left:72px;top:1050px;font-size:56px;font-weight:600;letter-spacing:-0.02em;color:${C.paper}}
.iclose .boundary{position:absolute;left:72px;right:360px;bottom:84px;font-size:19px;line-height:1.42;color:${C.onMalachite}}
.iclose .brand{position:absolute;right:72px;bottom:90px}
.iclose .strata{bottom:0}
`;

/* ── Pages ─────────────────────────────────────────────────────────────────────────────────────────────────────── */

function cover() {
  const p = photo("usgs-rock-core");
  return `<section class="page seam icover">
  <p class="kicker">Introducing</p>
  <div class="lockup">${logo("stratellar-lockup-horizontal-descriptor-reversed", 132)}</div>
  <p class="tagline">${esc(site.tagline)}</p>
  <p class="launch">Source-linked intelligence, research and advisory on strategic materials.</p>
  <figure><img src="${p.uri}" alt="${esc(p.alt)}"><figcaption class="caption">${esc(photoCaption("usgs-rock-core", { shows: "Rock core samples" }))}</figcaption></figure>
  ${strata({ tone: "seam", height: 40, faultAt: 0.62 })}
</section>`;
}

function question() {
  return `<section class="page question">
  ${h(2)}
  <div class="content">
    <p class="kicker">The question</p>
    <h1 class="title-l">How do regulation and capital become industrial capacity and commercial outcomes?</h1>
    <p class="body">Stratellar is an independent strategic-materials intelligence and advisory firm, founded in 2026 and led by ${esc(site.founder)}.</p>
    <p class="body">He maintains the records, leads the research, and conducts the advisory work personally. Stratellar retains editorial control over its public records and research.</p>
    <div class="register"><span class="n">${SOURCE_COUNT}</span><p><b>sources in the public register</b><br>Government and company disclosures are attributed to their publishers. Release of ${RELEASE}.</p></div>
  </div>
  ${foot("The public record and the published studies carry their sources, method, and coverage limits.")}
</section>`;
}

const framework = [
  ["Policy", "What a government has decided, in what legal form, and whether it is in force."],
  ["Capital", "What money is committed, by whom, on what terms, and at what status."],
  ["Industrial execution", "What is financed, permitted, built, and operating."],
  ["Commercial outcomes", "What changed for supply, cost, and access, with anticipated implications kept apart from observed results."],
];

function method() {
  return `<section class="page framework">
  ${h(3)}
  <div class="content">
    <p class="kicker">Method</p>
    <h2 class="title">Policy, capital, industrial execution, commercial outcomes</h2>
    <p class="lede">Every record and study follows the same four questions.</p>
    <ol class="log">
      ${framework.map(([step, line], i) => `<li><span class="bed">${i + 1}</span><div class="txt"><h3>${esc(step)}</h3><p>${esc(line)}</p></div></li>`).join("")}
    </ol>
  </div>
  ${foot("Anticipated commercial implications are labeled as analysis. Observed outcomes are recorded only when a source reports them. Coverage varies by jurisdiction, and causal relationships require evidence beyond shared materials or timing.")}
</section>`;
}

const capabilities = [
  ["Intelligence", "intelligence", "Source-linked records of control clauses, policy actions, financial commitments, and industrial projects. Free to use under CC BY 4.0; Controls is also available under a commercial license."],
  ["Research", "research", "Published studies, free to read, each with its sources and method."],
  ["Advisory", "advisory", "Scoped research for one decision, led by the founder and accepted selectively."],
];

function capabilitiesPage() {
  return `<section class="page">
  ${h(4)}
  <div class="content">
    <p class="kicker">What Stratellar does</p>
    <h2 class="title">Three capabilities, one sourcing standard</h2>
    <ol class="caps">
      ${capabilities.map(([name, path, note]) => `<li><h3>${name}</h3><div><p>${esc(note)}</p><a class="route" href="https://stratellar.com/${path}">stratellar.com/${path}</a></div></li>`).join("")}
    </ol>
  </div>
</section>`;
}

function escondida() {
  const p = photo("escondida-tailings");
  return `<section class="page interlude">
  <figure data-bleed><img src="${p.uri}" alt="${esc(p.alt)}"></figure>
  <div class="panel">
    <p class="kicker">Research · Strategy &amp; Finance</p>
    <h2 class="etitle">Goldman Sachs’ Copper Outlook and BHP’s $6 Billion Escondida Decision</h2>
    <div class="fig">
      <span class="n">199–416<small>ktpa</small></span>
      <p><b>Modeled requirement across four cases</b> for BHP’s proposed replacement concentrator. The tonnes describe financial value, not how much copper the new plant must produce.</p>
    </div>
    <p class="caption"><span>${esc(photoCaption("escondida-tailings", { us: true }))}</span><span class="folio">05 / ${String(TOTAL).padStart(2, "0")}</span></p>
  </div>
</section>`;
}

function work() {
  const [eq, loan, acc] = hemerdonFinding.parts;
  const total = eq.value + loan.value + acc.value;
  const w = (v) => `${((v / total) * 100).toFixed(3)}%`;
  return `<section class="page">
  ${h(6)}
  <div class="content">
    <p class="kicker">Published work</p>
    <h2 class="title">Three findings, each traced to its documents</h2>
    <ol class="work">
      <li>
        <p class="k">Research · Hemerdon tungsten restart</p>
        <div class="row"><span class="n">${hemerdonFinding.headline}</span><p>The £36 million equity investment and £25 million core loan make up £61 million of the package. The remaining £10 million is a financing option, rather than money already committed.</p></div>
        <div class="stack" role="img" aria-label="£71m: £36m equity, £25m core loan, £10m accordion, uncommitted"><span class="equity" style="width:${w(eq.value)}">${eq.amount} equity</span><span class="loan" style="width:${w(loan.value)}">${loan.amount} core loan</span><span class="accordion" style="width:${w(acc.value)}">${acc.amount}</span></div>
        <div class="stackkey"><span style="margin-left:${w(eq.value + loan.value)}">Accordion, uncommitted</span></div>
      </li>
      <li>
        <p class="k">Research · Narva and Sumter magnet plants</p>
        <div class="row"><span class="n">April 1, 2027</span><p>Latest sample start for supply in October 2028, for a hypothetical Tier 1 buyer under an illustrative 18-month lead time.</p></div>
      </li>
      <li>
        <p class="k">Intelligence · Controls</p>
        <div class="row"><span class="n" aria-label="2 to 1">2<svg class="arrow" width="44" height="26" viewBox="0 0 44 26" aria-hidden="true"><path d="M2 13H38M28 3l11 10-11 10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square"/></svg>1</span><p>Chinese graphite controls applying to a U.S. destination: two clauses under two instruments on November 8, 2025, one on November 9, after MOFCOM No. 72 of 2025 suspended item 2 of No. 46 of 2024.</p></div>
      </li>
    </ol>
  </div>
  ${foot("Sources: Stratellar, “Inside Tungsten West’s £71 Million Restart Financing”; AS001, “Preparing a second source of EV magnets: Narva and Sumter”; Controls snapshot, release of November 12, 2026.")}
</section>`;
}

const ways = [
  ["Intelligence licensing", "A documented, versioned Controls package for teams integrating strategic-materials data. Delivery, updates, and permitted uses are agreed in writing."],
  ["Commissioned research", "Research support for consultancies and intelligence platforms, delivered under the same sourcing standard."],
  ["Scoped assessments", "Each one is scoped to a single question and delivered with every claim tied to the document behind it."],
];

function close() {
  return `<section class="page seam iclose">
  ${h(7, "seam")}
  <div class="content">
    <p class="kicker">Working with Stratellar</p>
    <h2 class="title">Commercial work sits beside a free public record</h2>
    <ol class="ways">
      ${ways.map(([name, line]) => `<li><h3>${name}</h3><p>${esc(line)}</p></li>`).join("")}
    </ol>
    <p class="free">The public snapshot is available under CC BY 4.0, including for commercial reuse. Published studies are free to read.</p>
  </div>
  <p class="url"><a href="https://stratellar.com">stratellar.com</a></p>
  <p class="boundary">${esc(site.boundary)}</p>
  <div class="brand">${logo("stratellar-lockup-horizontal-descriptor-reversed", 52)}</div>
  ${strata({ tone: "seam", height: 40, faultAt: 0.38 })}
</section>`;
}

export const edition = {
  id: "introducing-stratellar",
  version: "v1",
  title: "Introducing Stratellar · Strategic Materials Intelligence",
  css,
  pages: [cover, question, method, capabilitiesPage, escondida, work, close],
  /** Phrases that must appear verbatim in each source file (after entity, quote and whitespace normalisation). */
  sources: [
    {
      file: "lib/site.ts",
      quoted: ["Strategic Materials Intelligence", "Materials. Policy. Capital.", "Benjamin Yang", "https://stratellar.com", "intelligence and advisory firm: source-linked records, published research"],
    },
    {
      file: "app/about/page.tsx",
      quoted: [
        "Stratellar LLC is an independent strategic-materials intelligence and advisory firm, founded in 2026 and led by Benjamin Yang.",
        "He maintains the records, leads the research, and conducts the advisory work personally.",
        "Stratellar retains editorial control over its public records and research.",
        "sources in the",
        "public register",
        "Government and company disclosures are attributed to their publishers",
        "The public record and the published studies carry their sources, method, and coverage limits.",
        "Policy, capital, industrial execution, commercial outcomes",
        "Every record and study follows the same four questions.",
        "What a government has decided, in what legal form, and whether it is in force.",
        "What money is committed, by whom, on what terms, and at what status.",
        "What is financed, permitted, built, and operating.",
        "What changed for supply, cost, and access, with anticipated implications kept apart from observed results.",
        "Anticipated commercial implications are labeled as analysis. Observed outcomes are recorded only when a source reports them.",
        "Source-linked records of control clauses, policy actions, financial commitments, and industrial projects. Free to use under CC BY 4.0; Controls is also available under a commercial license.",
        "Published studies, free to read, each with its sources and method.",
        "Scoped research for one decision, led by the founder and accepted selectively.",
      ],
    },
    {
      file: "app/methodology/page.tsx",
      quoted: ["Coverage varies by jurisdiction, and causal relationships require evidence beyond shared materials or timing."],
    },
    {
      file: "lib/fi002.ts",
      quoted: ["Goldman Sachs’ Copper Outlook and BHP’s $6 Billion Escondida Decision", "ktpa: 199", "ktpa: 416"],
    },
    {
      file: "app/research/escondida-copper/page.tsx",
      quoted: ["Across four cases, the requirement ranges from 199 to 416 ktpa."],
    },
    {
      file: "components/home/featured-case.tsx",
      quoted: ["Modeled requirement", "The tonnes describe financial value, not how much copper the new plant must produce.", "the four modeled requirements"],
    },
    {
      file: "app/research/hemerdon-financing/page.tsx",
      quoted: [
        "The £36 million equity investment and £25 million core loan make up £61 million of the package.",
        "The remaining £10 million is a financing option, rather than money already committed",
        "Inside Tungsten West",
        "£71 Million Restart Financing",
      ],
    },
    {
      file: "lib/work-examples.ts",
      quoted: ["£71m", "£36m", "£25m", "£10m", "Accordion, uncommitted", "Core loan", "Equity"],
    },
    {
      file: "app/research/second-source-traction-magnets/page.tsx",
      quoted: [
        "samples must start by 1 April 2027 for supply in October 2028",
        "hypothetical Tier 1",
        "18 months from the first samples",
        "Preparing a second source of EV magnets: Narva and Sumter",
      ],
    },
    {
      file: "app/intelligence/page.tsx",
      quoted: [
        "2 → 1",
        "Which Chinese graphite controls applied to a U.S. destination on November 8, 2025, and on the day after?",
        "Two clauses under two instruments on November 8. One on November 9, after MOFCOM No. 72 of 2025 suspended item 2 of No. 46 of 2024.",
        "release: \"2026-11-12\"",
        "documented, versioned Controls package for teams integrating",
        "Delivery, updates, and permitted uses are agreed in writing.",
        "The public snapshot is available under CC BY 4.0, including for commercial reuse.",
      ],
    },
    {
      file: "app/advisory/page.tsx",
      quoted: ["Research support for consultancies", "A consultancy or intelligence platform can commission", "delivered under the same sourcing standard", "Each one is scoped to a single question and delivered with every claim tied to the document behind it."],
    },
    {
      file: "lib/photography.ts",
      quoted: [
        "Shown for context; the source does not identify where the core was drilled.",
        "The open pits lie to the north, outside the frame; the proposed concentrator is not shown.",
      ],
    },
  ],
};
