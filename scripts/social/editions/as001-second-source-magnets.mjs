/**
 * Social edition of Stratellar research AS001, "Preparing a second source of EV magnets: Narva and Sumter".
 *
 * Every figure, date, status and quotation on these pages comes from the published web edition
 * (app/research/second-source-traction-magnets/page.tsx), which follows the memo. The strings in `sources` must
 * appear there verbatim; tests/social-editions.test.ts checks them. Correct the study first, then this file.
 */
import { C, esc, foot, head, logo, photo, photoCaption, strata } from "../system.mjs";

const LABEL = "Research AS001";
const STUDY = "stratellar.com/research/second-source-traction-magnets";
const TOTAL = 8;

const h = (n, tone = "paper") => head({ label: LABEL, n, total: TOTAL, tone });
const tag = (text, kind = "") => `<span class="tag ${kind}">${esc(text)}</span>`;

const css = `
/* 01 Cover */
.cover .top{position:absolute;left:72px;right:72px;top:62px;display:flex;justify-content:space-between;align-items:center}
.cover .top span{font-size:22px;font-weight:500;color:${C.onMalachite}}
.cover .titles{position:absolute;left:72px;right:72px;top:168px}
.cover .display{margin-top:20px;font-size:84px;color:${C.paper}}
.cover .lede{margin-top:26px;max-width:880px;font-size:32px}
.cover .byline{margin-top:24px;font-size:22px;color:${C.onMalachite}}
.cover figure{position:absolute;left:0;right:0;top:744px}
.cover figure img{display:block;width:1080px;height:356px;object-fit:cover;object-position:28% 47%}
.cover figcaption{margin:14px 72px 0}
.cover .strata{bottom:0}

/* Shared */
.content .title{margin-top:14px}
.cols{display:grid;grid-template-columns:1fr 1fr;column-gap:48px}
.cols > div{border-top:6px solid ${C.ink};padding-top:18px}
.cols h3{font-size:44px;font-weight:600;letter-spacing:-0.02em;line-height:1.05}
.cols .who{font-size:22px;color:${C.faint};margin-top:6px}

/* 02 Scenario */
.scenario .lede{margin-top:24px}
.scenario .cols{margin-top:64px}
.scenario .cols h3{font-size:56px}
.scenario .cols .who{font-size:24px;line-height:1.3}
.terms{margin-top:auto;border-top:2px solid ${C.ink}}
.terms div{display:grid;grid-template-columns:250px 1fr auto;column-gap:24px;align-items:center;padding:18px 0;border-bottom:1px solid ${C.rule}}
.terms dt{font-size:24px;font-weight:600}
.terms dd{font-size:26px;line-height:1.3}

/* 03 Window */
.big{margin-top:26px;font-size:132px;font-weight:600;letter-spacing:-0.04em;line-height:.9;color:${C.malachite};font-variant-numeric:lining-nums}
.window .lede{margin-top:22px;font-size:30px}
.leadtime{margin-top:40px}
.leadtime .row{margin-bottom:22px}
.leadtime .row p{font-size:25px;line-height:1.2;margin-bottom:8px}
.leadtime .row p span{color:${C.faint}}
.leadtime .track{position:relative;height:22px;background:${C.elevated}}
.leadtime .bar{position:absolute;top:0;bottom:0;right:0;background:${C.ink}}
.leadtime .bar.base{background:${C.malachite}}
.leadtime .bar.past{background:repeating-linear-gradient(135deg,${C.ruleStrong} 0 6px,${C.elevated} 6px 12px)}
.leadtime .cut{position:absolute;top:-6px;bottom:-6px;border-left:2px dashed ${C.ink}}
.leadtime .axis{position:relative;height:30px;font-size:20px;color:${C.faint}}
.leadtime .axis span{position:absolute;top:2px;white-space:nowrap}
.leadtime .axis .cutlabel{font-weight:600;color:${C.ink}}
.context{margin-top:auto;display:grid;grid-template-columns:1fr 1fr;column-gap:40px;border-top:1px solid ${C.ruleStrong};padding-top:16px}
.context p{font-size:23px;line-height:1.36;color:${C.slate}}
.context b{display:block;color:${C.ink};font-weight:600}

/* 04 Readiness */
.ready{margin-top:40px}
.ready blockquote{margin-top:26px;font-family:"Spectral";font-style:italic;font-size:42px;line-height:1.14;color:${C.malachite};min-height:196px}
.ready cite{display:block;margin-top:12px;font-family:"Archivo";font-style:normal;font-size:21px;line-height:1.36;color:${C.slate}}
.ready ul{list-style:none;margin-top:22px;border-top:1px solid ${C.ruleStrong}}
.ready li{padding:16px 0;border-bottom:1px solid ${C.rule};font-size:25px;line-height:1.32}
.ready li .tag{display:inline-block;margin-bottom:10px}

/* 05 Capacity */
.ladder{margin-top:30px}
.ladder .hdr{display:grid;grid-template-columns:1fr 1fr;column-gap:40px;padding-bottom:10px;border-bottom:3px solid ${C.ink}}
.ladder .hdr b{font-size:34px;font-weight:600;letter-spacing:-0.015em}
.ladder .hdr span{font-size:21px;color:${C.faint};margin-left:10px}
.ladder .step{padding:12px 0 14px;border-bottom:1px solid ${C.rule}}
.ladder .m{font-size:22px;font-weight:600;color:${C.slate}}
.ladder .m i{font-style:normal;color:${C.faint};margin-right:10px;font-variant-numeric:tabular-nums}
.ladder .vals{display:grid;grid-template-columns:1fr 1fr;column-gap:40px;margin-top:8px}
.ladder .v{display:flex;flex-direction:column;align-items:flex-start;gap:6px}
.ladder .n{font-size:46px;font-weight:600;letter-spacing:-0.03em;line-height:1}
.ladder .n small{font-size:22px;font-weight:500;letter-spacing:0;color:${C.slate};margin-left:6px}
.ladder .v p{font-size:22px;line-height:1.3;color:${C.slate}}
.ladder .open{background:${C.tint};box-shadow:-72px 0 0 ${C.tint},72px 0 0 ${C.tint};border-top:3px solid ${C.malachite};border-bottom:3px solid ${C.malachite}}
.ladder .open .m{color:${C.malachite}}
.ladder .open .n{color:${C.malachite}}
.ladder .buyer p{font-size:22px;line-height:1.3;color:${C.slate};margin-top:8px}

/* 06 Upstream */
.upstream .cols{margin-top:34px}
.upstream .cols p{margin-top:10px;font-size:24px;line-height:1.36;color:${C.slate}}
.layers{margin-top:44px}
.layers h3{font-size:26px;font-weight:600}
.layers table{width:100%;border-collapse:collapse;margin-top:14px}
.layers th{font-size:21px;font-weight:600;color:${C.faint};text-align:left;padding:0 0 10px;border-bottom:3px solid ${C.ink};vertical-align:bottom}
.layers td{font-size:24px;line-height:1.3;padding:16px 16px 16px 0;border-bottom:1px solid ${C.rule};vertical-align:top}
.layers td:first-child{font-weight:600;width:300px}
.layers td .small{font-weight:400;font-size:21px}
.layers td .tag{margin-top:8px}
.layers .note{margin-top:16px;font-size:23px;line-height:1.36;color:${C.slate}}

/* 07 Calendar */
.cal{margin-top:30px;list-style:none;border-left:2px solid ${C.ink};margin-left:8px}
.cal li{position:relative;display:grid;grid-template-columns:230px 1fr auto;column-gap:20px;align-items:center;padding:12px 0 12px 30px;border-bottom:1px solid ${C.rule}}
.cal li::before{content:"";position:absolute;left:-9px;top:50%;margin-top:-8px;width:16px;height:16px;border:2px solid ${C.ink};background:${C.paper}}
.cal b{font-size:24px;font-weight:600;line-height:1.25}
.cal span{font-size:24px;line-height:1.3}
.cal li.decide{background:${C.malachite};color:${C.paper};padding-right:16px;border-bottom-color:${C.malachite}}
.cal li.decide::before{background:${C.paper};border-color:${C.paper}}
.cal li.decide .tag{border-color:${C.mist};color:${C.mist}}

/* 08 Close */
.close .content{bottom:250px}
.close .title{margin-top:18px;font-size:64px;color:${C.paper}}
.close .cols{margin-top:60px}
.close .cols > div{border-top-color:${C.malachiteLight};border-top-width:3px}
.close .cols h3{font-size:32px;color:${C.malachiteLight}}
.close .cols p{margin-top:12px;font-size:28px;line-height:1.38;color:${C.mist}}
.close .cta{margin-top:auto;border-top:1px solid ${C.seamBed};padding-top:22px}
.close .cta p:first-child{font-size:24px;color:${C.mist}}
.close .cta .url a{color:inherit;text-decoration:none}
.close .cta .url{margin-top:8px;font-size:34px;font-weight:600;letter-spacing:-0.01em;color:${C.paper}}
.close .indep{position:absolute;left:72px;right:300px;bottom:74px;font-size:19px;line-height:1.4;color:${C.onMalachite}}
.close .brand{position:absolute;right:72px;bottom:82px}
.close .strata{bottom:0}
`;

/* ── Pages ─────────────────────────────────────────────────────────────────────────────────────────────────────── */

function cover() {
  const p = photo("ornl-magnet-rotor");
  return `<section class="page seam cover">
  <div class="top">${logo("stratellar-lockup-horizontal-reversed", 40)}<span>${LABEL}</span></div>
  <div class="titles">
    <p class="kicker">Strategy &amp; Finance</p>
    <h1 class="display">Preparing a second source of EV magnets: Narva and Sumter</h1>
    <p class="lede">When could either new plant deliver qualified magnets at the volume a hypothetical Tier 1 supplier needs?</p>
    <p class="byline">Benjamin Yang · 30 November 2026 · Evidence cutoff 29 November 2026</p>
  </div>
  <figure><img src="${p.uri}" alt="${esc(p.alt)}"><figcaption class="caption">${esc(photoCaption("ornl-magnet-rotor"))}</figcaption></figure>
  ${strata({ tone: "seam", height: 40, faultAt: 0.74 })}
</section>`;
}

function scenario() {
  return `<section class="page scenario">
  ${h(2)}
  <div class="content">
    <p class="kicker">The scenario</p>
    <h2 class="title">A Tier 1 supplier wants a second source of traction magnets for 2028</h2>
    <p class="lede">The buyer is hypothetical. Its incumbent magnet supplier will carry the programme’s 2027 launch. The second source would supply finished sintered NdFeB magnets.</p>
    <div class="cols">
      <div><p class="label" style="color:${C.faint}">Estonia</p><h3>Narva</h3><p class="who">Neo Performance Materials · Phase 1A</p></div>
      <div><p class="label" style="color:${C.faint}">South Carolina</p><h3>Sumter</h3><p class="who">e-VAC Magnetics · VAC, which Energy Fuels agreed to acquire</p></div>
    </div>
    <dl class="terms">
      <div><dt>Need date</dt><dd>Serial deliveries from 1 October 2028</dd>${tag("Assumption", "quiet")}</div>
      <div><dt>Lead time</dt><dd>18 months from first samples to approval</dd>${tag("Assumption", "quiet")}</div>
      <div><dt>Evidence</dt><dd>Company filings, financing agreements and trade regulations to 29 November 2026</dd><span></span></div>
    </dl>
  </div>
  ${foot("The need date and lead time are Stratellar’s illustrative inputs. They are not supplier forecasts.")}
</section>`;
}

/* Exhibit 01, redrawn. The axis runs from 1 July 2026 (month 0) to the 1 October 2028 need date (month 27). */
const AXIS = 27;
const CUTOFF = 4.93; // 29 November 2026
const leadTimes = [
  { months: 15, start: "1 July 2027", at: 12 },
  { months: 18, start: "1 April 2027", at: 9, kind: "base", note: "Base assumption" },
  { months: 21, start: "1 January 2027", at: 6 },
  { months: 24, start: "1 October 2026", at: 3, kind: "past", note: "Already past at the cutoff" },
];
const pct = (m) => `${((m / AXIS) * 100).toFixed(2)}%`;

function window() {
  return `<section class="page window">
  ${h(3)}
  <div class="content">
    <p class="kicker">Finding 1 · Timing</p>
    <h2 class="title">The qualification window is already narrowing</h2>
    <p class="big">1 April 2027</p>
    <p class="lede">The latest sample start for supply in October 2028, under an illustrative 18-month lead time. Each added month of lead time moves it a month earlier.</p>
    <div class="leadtime" role="img" aria-label="Latest sample start for a 1 October 2028 need date: 15 months, 1 July 2027; 18 months, the base assumption, 1 April 2027; 21 months, 1 January 2027; 24 months, 1 October 2026, already past at the 29 November 2026 cutoff.">
      ${leadTimes
        .map(
          (l) => `<div class="row"><p><b>${l.months} months</b> · start by ${l.start}${l.note ? ` <span>· ${l.note}</span>` : ""}</p>
        <div class="track"><div class="bar ${l.kind ?? ""}" style="left:${pct(l.at)}"></div><div class="cut" style="left:${pct(CUTOFF)}"></div></div></div>`,
        )
        .join("")}
      <div class="axis"><span style="left:0">Jul 2026</span><span class="cutlabel" style="left:${pct(CUTOFF)};margin-left:8px">Cutoff</span><span style="left:${pct(18)};transform:translateX(-50%)">Jan 2028</span><span style="right:0">Need date</span></div>
    </div>
    <div class="context">
      <p><b>Neo, Narva</b>First commercial volumes about 16.5 months after initial samples to a Tier 1 customer in April 2025.</p>
      <p><b>MP Materials, Fort Worth</b>GM’s qualification completed about 11 months after manufacturing began in December 2025.</p>
    </div>
  </div>
  ${foot("Bars run from the latest sample start to the need date. The two public examples measure different events. Source: Stratellar, AS001 memo.")}
</section>`;
}

function readiness() {
  return `<section class="page">
  ${h(4)}
  <div class="content">
    <p class="kicker">Finding 2 · Readiness</p>
    <h2 class="title">Neo reports a qualified programme at Narva. Programme qualification at Sumter is unconfirmed.</h2>
    <div class="cols ready">
      <div>
        <h3>Narva</h3><p class="who">Neo Performance Materials</p>
        <blockquote>“through full automotive qualification”<cite>Neo, 14 September 2026, on initial programmes now shipping to a Tier 1 traction-motor customer</cite></blockquote>
        <ul>
          <li>${tag("Issuer-reported")}<br>The company’s own statement.</li>
          <li>${tag("Not disclosed", "quiet")}<br>No IATF 16949 certificate, PPAP record or customer confirmation; no yield figure since the commercial start.</li>
        </ul>
      </div>
      <div>
        <h3>Sumter</h3><p class="who">e-VAC Magnetics and VAC</p>
        <blockquote>“mass-production-grade sintered magnets for automotive traction motors”<cite>VAC, 16 July 2026, naming no customer or programme</cite></blockquote>
        <ul>
          <li>${tag("Filing")}<br>VAC’s FY2025 statements, authorised on 19 June 2026, still described e-VAC as in pre-production.</li>
          <li>${tag("Not disclosed", "quiet")}<br>Qualification for a specific customer programme.</li>
        </ul>
      </div>
    </div>
  </div>
  ${foot("Issuer statements are attributed as such. Sources: Neo release (14 September 2026); VAC release (16 July 2026); VAC FY2025 audited statements.")}
</section>`;
}

const t = (n) => `${n}<small>t a year</small>`;
function capacity() {
  return `<section class="page">
  ${h(5)}
  <div class="content">
    <p class="kicker">Finding 3 · Capacity</p>
    <h2 class="title">Both plants report about 2,000 t a year of blocks. Neither has disclosed what a new buyer could obtain.</h2>
    <div class="ladder">
      <div class="hdr"><div><b>Narva</b><span>Phase 1A</span></div><div><b>Sumter</b><span>e-VAC</span></div></div>
      <div class="step"><p class="m"><i>1</i>Block nameplate</p><div class="vals">
        <div class="v">${tag("Issuer-reported")}<span class="n">${t("~2,000")}</span></div>
        <div class="v">${tag("Issuer-reported")}<span class="n">${t("~2,000")}</span></div></div></div>
      <div class="step"><p class="m"><i>2</i>Finished-magnet capacity</p><div class="vals">
        <div class="v">${tag("Not disclosed", "quiet")}</div>
        <div class="v">${tag("Issuer-reported")}<span class="n">${t("~1,600")}</span></div></div></div>
      <div class="step"><p class="m"><i>3</i>Committed to existing customers</p><div class="vals">
        <div class="v">${tag("Issuer-reported")}<p>Three Tier 1 awards, one subject to finalising contracts. Total undisclosed.</p></div>
        <div class="v">${tag("Disputed", "alert")}<p>Anchor customer offtake in arbitration.</p></div></div></div>
      <div class="step open"><p class="m"><i>4</i>Open to a new buyer</p><div class="vals">
        <div class="v"><span class="n">—</span>${tag("Not disclosed", "quiet")}</div>
        <div class="v"><span class="n">—</span>${tag("Not disclosed", "quiet")}</div></div></div>
      <div class="step buyer"><p class="m"><i>5</i>Qualified and approved for this buyer ${tag("Buyer step", "quiet")}</p>
        <p>Samples to the buyer’s specification, PPAP approval and a firm tonnage allocation. At Sumter, also a continuity route that holds at award.</p></div>
    </div>
  </div>
  ${foot("Each step is a narrower measure. Block and finished-magnet tonnes are different measures and are not converted. Sources: Neo releases and call transcripts; Energy Fuels decks and 8-K (13 October 2026).")}
</section>`;
}

function upstream() {
  return `<section class="page upstream">
  ${h(6)}
  <div class="content">
    <p class="kicker">Finding 4 · Upstream materials</p>
    <h2 class="title">Heavy rare-earth sourcing and Chinese export controls follow the magnet to either plant</h2>
    <div class="cols">
      <div><h3>Narva</h3><p>Neo rates access to heavy rare earths from outside China as a moderate long-term risk. Carester supply is prospective.</p></div>
      <div><h3>Sumter</h3><p>Alloy-flake source undisclosed. Captive supply from 2027 depends on the Energy Fuels acquisition closing.</p></div>
    </div>
    <div class="layers">
      <h3>Chinese licensing applies in two layers</h3>
      <table>
        <thead><tr><th></th><th>At the cutoff, 29 November 2026</th><th>From 11 January 2027</th></tr></thead>
        <tbody>
          <tr><td>No. 18 of 2025<br><span class="small">Tb- and Dy-containing NdFeB magnets, among other items</span></td><td>Licences required since 4 April 2025</td><td>Unchanged</td></tr>
          <tr><td>No. 61 of 2025<br><span class="small">Three licensing limbs</span></td><td>Suspended through 10 January 2027 by No. 58 of 2026</td><td>In effect, absent a further extension<br>${tag("Stratellar reading", "quiet")}</td></tr>
        </tbody>
      </table>
      <p class="note">How the limbs apply to a sale from a plant outside China to a buyer outside China is a question for counsel.</p>
    </div>
  </div>
  ${foot("Sources: MOFCOM Announcements No. 18 and No. 61 of 2025; MOFCOM and GACC Announcement No. 58 of 2026; Neo and Energy Fuels disclosures.")}
</section>`;
}

const calendar = [
  ["December 2026", "First requests to both plants", "Recommendation", "quiet"],
  ["10 January 2027", "Last day of the No. 61 suspension", "Official text", ""],
  ["11 January 2027", "No. 61 limbs take effect, absent a further extension", "Stratellar reading", "quiet"],
  ["As early as Q1 2027", "VAC acquisition closes and e-VAC’s US credit facility is repaid, subject to approvals", "Issuer expectation", ""],
  ["23 March 2027", "Signature due on Neo’s grant of up to €126 million", "Issuer-reported", ""],
  ["31 March 2027", "Decide whether either plant justifies qualification funding", "Recommendation", "quiet", "decide"],
  ["1 April 2027", "Latest sample start under the 18-month lead time", "Assumption", "quiet"],
  ["30 September 2027", "Ara Funds’ comfort letters to the VAC group end", "Filing", ""],
  ["1 October 2028", "Need date for serial deliveries", "Assumption", "quiet"],
];

function decision() {
  return `<section class="page">
  ${h(7)}
  <div class="content">
    <p class="kicker">Finding 5 · Decision calendar</p>
    <h2 class="title">Supply for 2028 is decided by 31 March 2027</h2>
    <ol class="cal">
      ${calendar.map(([d, e, k, q, cls]) => `<li class="${cls ?? ""}"><b>${d}</b><span>${esc(e)}</span>${tag(k, q)}</li>`).join("")}
    </ol>
  </div>
  ${foot("Issuer expectations are company plans and may move. Sources: MOFCOM and GACC No. 58 of 2026; Neo Innovation Fund release (19 October 2026); Energy Fuels 8-K (13 October 2026); VAC statements.")}
</section>`;
}

function close() {
  return `<section class="page seam close">
  ${h(8, "seam")}
  <div class="content">
    <p class="kicker">Recommendation</p>
    <h2 class="title">Open diligence with both plants now, keep the incumbent for the 2027 launch, and decide on qualification money by 31 March 2027.</h2>
    <div class="cols">
      <div><h3>Narva</h3><p>Stay with the incumbent if 23 March 2027 passes without a signed grant or other financing for Phase 1B and Neo cannot place the reservation in Phase 1A.</p></div>
      <div><h3>Sumter</h3><p>Fund qualification only with a continuity route: an arbitration outcome, closing with the US credit facility repaid, or credible alternative financing.</p></div>
    </div>
    <div class="cta">
      <p>The memo, with source notes for every claim</p>
      <p class="url"><a href="https://${STUDY}">${STUDY}</a></p>
    </div>
  </div>
  <p class="indep">Independent Stratellar research. No affiliation, sponsorship, or endorsement by any company named. Forecasting, investment views and legal advice are outside its scope.</p>
  <div class="brand">${logo("stratellar-lockup-horizontal-reversed", 34)}</div>
  ${strata({ tone: "seam", height: 40, faultAt: 0.26 })}
</section>`;
}

export const edition = {
  id: "as001-second-source-magnets",
  version: "v1",
  title: "Stratellar AS001 · Preparing a second source of EV magnets: Narva and Sumter",
  css,
  pages: [cover, scenario, window, readiness, capacity, upstream, decision, close],
  /** Phrases that must appear verbatim in each source file (after entity, quote and whitespace normalisation). */
  sources: [
    {
      file: "app/research/second-source-traction-magnets/page.tsx",
      quoted: [
        "Preparing a second source of EV magnets: Narva and Sumter",
        "Strategy &amp; Finance",
        "hypothetical Tier 1",
        "Its incumbent magnet supplier will carry that launch",
        "sintered neodymium-iron-boron (NdFeB) magnets",
        "Phase 1A",
        "1 October 2028",
        "18 months from the first samples",
        "company filings, financing agreements, and trade regulations",
        "They are not supplier forecasts",
        "The qualification window is already narrowing",
        "samples must start by 1 April 2027 for supply in October 2028",
        "Each added month of lead time moves the latest sample start a month earlier",
        "1 July 2027",
        "1 January 2027",
        "1 October 2026",
        "Already past at the cutoff",
        "Base assumption",
        "about 16.5 months after it shipped initial samples to a Tier 1 customer in April 2025",
        "about 11 months after it began manufacturing in Fort Worth in December 2025",
        "they measure different events",
        "Neo reports a qualified programme at Narva. Programme qualification at Sumter is unconfirmed.",
        "through full automotive qualification",
        "14 September 2026",
        "Tier 1 traction-motor customer",
        "mass-production-grade sintered magnets for automotive traction motors",
        "16 July 2026",
        "names no customer or programme",
        "no IATF 16949 certificate, PPAP record, or customer confirmation",
        "no yield figure since the commercial start",
        "still described e-VAC as in pre-production",
        "qualification for a specific customer programme",
        "Both plants report about 2,000 t a year of blocks. Neither has disclosed what a new buyer could obtain.",
        "About 2,000 t a year (Phase 1A)",
        "About 1,600 t a year",
        "Finished-magnet capacity and achieved output are undisclosed",
        "Awards from three Tier 1 motor manufacturers",
        "subject to finalising contracts",
        "Total committed share undisclosed",
        "Anchor customer offtake in arbitration",
        "Open to a new buyer",
        "a firm tonnage allocation, and a continuity route that still holds at award",
        "block and finished-magnet tonnes are different measures and are not converted",
        "Heavy rare-earth sourcing and Chinese export controls follow the magnet to either plant",
        "Neo rates access to heavy rare earths from outside China as a moderate long-term risk",
        "Carester supply is prospective",
        "Alloy-flake source undisclosed",
        "depends on the deal closing",
        "has required licences since 4 April 2025 for terbium- and dysprosium-containing NdFeB magnets",
        "adds three licensing limbs",
        "extended the suspension through 10 January 2027",
        "Absent a further extension, Stratellar reads the texts as bringing all three into effect on 11 January 2027",
        "how the limbs apply to a sale from a plant outside China to a buyer outside China",
        "Supply for 2028 is decided by 31 March 2027",
        "December 2026",
        "10 January 2027",
        "11 January 2027",
        "As early as Q1 2027",
        "subject to foreign direct investment and other approvals",
        "23 March 2027",
        "grant of up to €126 million",
        "Decide whether either plant justifies qualification funding",
        "Latest sample start under the 18-month lead time",
        "30 September 2027",
        "Ara Funds’ comfort letters to the VAC group end",
        "Need date for serial deliveries",
        "Recommendation",
        "Official text",
        "Stratellar reading",
        "Issuer expectation",
        "Issuer-reported",
        "Assumption",
        "Filing",
        "keeping the 2027 launch with the incumbent, opening diligence with both plants in December 2026, and deciding by 31 March 2027",
        "an arbitration outcome that specifies the capacity retained or released and leaves the plant adequately funded, closing of the acquisition with the US credit facility repaid, or credible alternative financing",
        "Neo cannot place the reservation in Phase 1A",
        "Independent Stratellar research. No affiliation, sponsorship, or endorsement by any company named in this memo",
        "Forecasting, investment views, and legal advice fall outside its scope.",
      ],
    },
    {
      file: "lib/photography.ts",
      quoted: ["It is not an automotive traction magnet and does not show the Narva or Sumter plants, their products, or any supplier in the study."],
    },
  ],
};
