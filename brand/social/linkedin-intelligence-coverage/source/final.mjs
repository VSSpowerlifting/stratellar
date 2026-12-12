// The recommended visual: concept A, the record drawn as a geological section, refined.
//
// Beds are the kinds of record in Stratellar's intelligence graph, each as thick as its count.
// Grains are records, placed left to right by their material affinity (layout.mjs). Lines are
// recorded relationships; the green ones touch a material. The bedrock holds the sources the
// relationships cite, and the fine lines rising from it join each source to the column of every
// record it supports. Every count drawn is checked against evidence.json and the build fails on a
// mismatch. Nothing is typed in by hand.
//
// `pages` is the posting file. `iterations` holds the refinement rounds kept for review.
import { C, CSS, E, LOCKUP, SOURCE_LINE, data, fmt } from "./frame.mjs";
import { page, band, img } from "../../launch-carousel/source/page.mjs";
import { affinity, spread, h01, BEDS, countByType } from "./layout.mjs";

const AFF = affinity();
const COUNT = countByType();
const isMat = (i) => data.nodes[i].t === "material";

function same(label, drawn, recorded) {
  if (drawn !== recorded) throw new Error(`${label}: drew ${drawn}, evidence.json records ${recorded}`);
}

// Sources cited by at least one relationship, and the distinct record-source pairs.
const CITED = new Set();
for (const e of data.edges) for (const c of e.c) CITED.add(c);
same("sources cited by relationships", CITED.size, E.graph.sourcesCitedByEdges);
const PAIRS = [];
{
  const seen = new Set();
  for (const e of data.edges)
    for (const s of e.c)
      for (const r of [e.f, e.t]) {
        const key = `${s}:${r}`;
        if (seen.has(key)) continue;
        seen.add(key);
        PAIRS.push([s, r]);
      }
}
same("record-source pairs", PAIRS.length, E.graph.distinctSourceRecordPairs);
const MATERIAL_EDGES = data.edges.filter((e) => isMat(e.f) || isMat(e.t)).length;
same("relationships", data.edges.length, E.graph.edges);
same("records", data.nodes.filter((n) => n.t !== "source").length, E.graph.records);

const BED_COUNT = (t) => (t === "source" ? CITED.size : COUNT[t]);
const LABEL = {
  project_milestone: "milestone reports",
  source: "cited sources",
};
const SOURCE_SUB = (n) => `${fmt(n)} record–source links`;

// The Seam edition's copy. Labels follow the site's public dataset names (lib/dataset-manifest.ts).
// No qualifier is added that fails for some record of the kind: projects include exploration and
// research, and programmes include reserves and designation schemes. Every framing claim is coded to
// a jurisdiction, so "official" describes the speaker; two are quoted through secondary reports (state
// media and Fortune). Control rows are clauses, as the site says, and a milestone is a project's.
const SEAM_LABEL = {
  project_milestone: "project milestones",
  control_measure: "control clauses",
  framing_claim: "official framing claims",
  source: "cited sources",
};
// The rising lines are distinct record-source pairs, not citations and not relationships.
const SEAM_SOURCE_SUB = (n) => `${fmt(n)} connections to records`;

/**
 * The section. Returns the SVG and the bed geometry.
 * roots: "zone" draws each record-source pair from the source up to the top of the bedrock at the
 * record's column; "full" draws it all the way to the record; "rise" draws it all the way too, at
 * full strength in the bedrock and fading as it climbs; false draws none.
 */
function section({ dark, x0, x1, y0, y1, labelX, labelSize, roots, labelWords = LABEL, sourceSub = SOURCE_SUB }) {
  const total = BEDS.reduce((s, b) => s + BED_COUNT(b.t), 0);
  const k = (y1 - y0) / total;
  const geo = new Map();
  let y = y0;
  for (const b of BEDS) {
    const h = BED_COUNT(b.t) * k;
    geo.set(b.t, { ...b, y, h });
    y += h;
  }
  const pos = spread(AFF, x0, x1, BEDS.map((b) => b.t));
  const P = new Map();
  data.nodes.forEach((n, i) => {
    const g = geo.get(n.t);
    if (!g || (n.t === "source" && !CITED.has(i))) return;
    const pad = Math.min(3, g.h * 0.2);
    P.set(i, [pos.get(i), g.y + pad + h01(n.k) * (g.h - 2 * pad)]);
  });
  same("source grains", [...P.keys()].filter((i) => data.nodes[i].t === "source").length, E.graph.sourcesCitedByEdges);
  same("record grains", [...P.keys()].filter((i) => data.nodes[i].t !== "source").length, E.graph.records);

  const ink = dark ? C.mist : C.graphite;
  const hi = dark ? C.malLight : C.seriesMal;
  const fills = dark ? [C.seamBed, C.seam] : [C.elevated, C.plate];
  let out = "";
  let alt = 0;
  for (const b of BEDS) {
    const g = geo.get(b.t);
    const fill = b.t === "material" ? (dark ? C.mal : C.mist) : fills[alt++ % 2];
    out += `<rect x="${x0 - 8}" y="${g.y.toFixed(2)}" width="${x1 - x0 + 16}" height="${g.h.toFixed(2)}" fill="${fill}"/>`;
  }

  if (roots) {
    const top = geo.get("source").y;
    let d = "";
    let n = 0;
    for (const [s, r] of PAIRS) {
      const a = P.get(s), b = P.get(r);
      d += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${(roots === "zone" ? top : b[1]).toFixed(1)}`;
      n++;
    }
    same("citation roots drawn", n, E.graph.distinctSourceRecordPairs);
    if (roots === "rise") {
      const bed = geo.get("source");
      out += `<defs><linearGradient id="rise" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${top.toFixed(1)}">
        <stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".72" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
        <mask id="riseMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1350">
        <rect x="0" y="0" width="1080" height="${top.toFixed(1)}" fill="url(#rise)"/><rect x="0" y="${top.toFixed(1)}" width="1080" height="${(1350 - top).toFixed(1)}" fill="#fff"/></mask></defs>`;
      out += `<path d="${d}" mask="url(#riseMask)" stroke="${ink}" stroke-opacity="${dark ? 0.16 : 0.12}" stroke-width=".5" fill="none"/>`;
      void bed;
    } else {
      const op = roots === "zone" ? (dark ? 0.14 : 0.1) : dark ? 0.05 : 0.035;
      out += `<path d="${d}" stroke="${ink}" stroke-opacity="${op}" stroke-width=".5" fill="none"/>`;
    }
  }

  let plain = "", lit = "", nLit = 0, nPlain = 0;
  for (const e of data.edges) {
    const a = P.get(e.f), b = P.get(e.t);
    const d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    if (isMat(e.f) || isMat(e.t)) {
      lit += d;
      nLit++;
    } else {
      plain += d;
      nPlain++;
    }
  }
  same("material relationships drawn", nLit, MATERIAL_EDGES);
  same("relationships drawn", nLit + nPlain, E.graph.edges);
  out += `<path d="${plain}" stroke="${ink}" stroke-opacity="${dark ? 0.2 : 0.16}" stroke-width=".6" fill="none"/>`;
  out += `<path d="${lit}" stroke="${hi}" stroke-opacity="${dark ? 0.45 : 0.4}" stroke-width=".7" fill="none"/>`;

  for (const [i, [x, yy]] of P) {
    const m = isMat(i);
    out += `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${m ? 3.4 : 1.5}" fill="${m ? (dark ? C.paper : C.seriesMal) : ink}" fill-opacity="${m ? 1 : 0.85}"/>`;
  }

  // Labels, eased apart where beds are thin, each with a leader back to its bed.
  const pitch = labelSize * 1.22;
  const L = BEDS.map((b) => ({ ...geo.get(b.t), cy: geo.get(b.t).y + geo.get(b.t).h / 2 }));
  for (const l of L) l.ly = l.cy;
  for (let it = 0; it < 80; it++)
    for (let i = 1; i < L.length; i++) {
      const gap = L[i].ly - L[i - 1].ly;
      if (gap < pitch) {
        L[i].ly += (pitch - gap) / 2;
        L[i - 1].ly -= (pitch - gap) / 2;
      }
    }
  let labels = "";
  for (const l of L) {
    const word = labelWords[l.t] ?? l.label.toLowerCase();
    const cls = l.t === "material" ? "svl m" : "svl";
    labels += `<text data-m x="${labelX}" y="${(l.ly + labelSize * 0.35).toFixed(1)}" text-anchor="end" class="${cls}">${fmt(BED_COUNT(l.t))} ${word}</text>`;
    if (l.t === "source")
      labels += `<text data-m x="${labelX}" y="${(l.ly + labelSize * 0.35 + 30).toFixed(1)}" text-anchor="end" class="svl s">${sourceSub(PAIRS.length)}</text>`;
    // A callout to every bed: level from the label, then an elbow to the bed's centre line.
    labels += `<path d="M${labelX + 8} ${l.ly.toFixed(1)}H${x0 - 24}L${x0 - 12} ${l.cy.toFixed(1)}" stroke="${ink}" stroke-opacity=".42" stroke-width="1" fill="none"/>`;
  }
  const css = `<style>
.svl{font-family:Switzer;font-weight:500;font-size:${labelSize}px;fill:${dark ? C.mist : C.slate};font-feature-settings:"tnum" 1,"lnum" 1}
.svl.m{fill:${hi};font-weight:600}
.svl.s{font-size:${Math.round(labelSize * 0.82)}px;font-weight:400;fill:${dark ? C.credit : C.faint}}
</style>`;
  return { svg: `<svg class="x" width="1080" height="1350" viewBox="0 0 1080 1350">${css}${out}${labels}</svg>`, geo };
}

// Marks every [data-m] element's drawn text and fails the build if any falls outside 80-1000 px.
const MARGIN_CHECK = `<script>
// Measured straight after the fonts load: getBoundingClientRect forces layout, so no frame is awaited
// (an awaited frame could outlast Chrome's virtual-time budget and leave no result).
document.fonts.ready.then(() => {
  const bad = [];
  for (const el of document.querySelectorAll("[data-m]")) {
    let r;
    if (el instanceof SVGElement) r = el.getBoundingClientRect();
    else { const g = document.createRange(); g.selectNodeContents(el); r = g.getBoundingClientRect(); }
    if (r.left < 79.5 || r.right > 1000.5) bad.push(el.textContent.trim().slice(0, 28) + " [" + Math.round(r.left) + "," + Math.round(r.right) + "]");
    // An element may also name the lowest line its text may reach (the subtitle above the split edge).
    const floor = Number(el.dataset ? el.dataset.bottom : NaN);
    if (floor && r.bottom > floor) bad.push(el.textContent.trim().slice(0, 28) + " [bottom " + Math.round(r.bottom) + " > " + floor + "]");
  }
  document.documentElement.dataset.margin = bad.length ? bad.join(" | ") : "ok";
});
</script>`;

// The corpus identifier never breaks at its hyphens.
const FOOT = SOURCE_LINE.replace(E.graph.corpusVersion, `<span style="white-space:nowrap">${E.graph.corpusVersion}</span>`);
if (FOOT === SOURCE_LINE) throw new Error("source line no longer names the corpus version");
const TITLE = `${fmt(E.graph.edges)} relationships.<br>Each one cited.`;
const SUB = `Each bed is one kind of record, drawn to scale, and each line a recorded relationship; the bedrock holds the sources they cite.`;
// Once the citation threads are drawn, the subtitle says what they are, so no line is misread as a relationship.
const SUB_THREADS = `Each bed is one kind of record, drawn to scale. Lines between records are recorded relationships; threads rising from the bedrock join each record to the sources cited on its relationships.`;
const NOTE = `Green: the ${fmt(MATERIAL_EDGES)} relationships that tie a record to one of ${E.materials.count} materials.`;

// The Seam edition's intro, legend and source line are the founder's wording (12 December 2026). The
// figures are still read from evidence.json, never typed in. At the founder's direction the source line
// names no release date; the README and evidence.json keep the corpus version and date.
const SEAM_SUB = `Each layer above the sources represents a record category, scaled by record count. Lines connect related records, while finer lines trace their citations.`;
const SEAM_NOTE = `Green highlights ${fmt(MATERIAL_EDGES)} material-related relationships.`;
const SEAM_FOOT = `Source: Stratellar Intelligence.`;

/**
 * ground: "plate" (exhibit ground throughout), "seam" (dark social-card ground throughout) or
 * "split" (a Seam cover band holding the title over a Plate exhibit).
 */
function composition({ ground = "plate", roots = "zone", titleSize = 92, splitAt = 500, labelSize = 27, labelX = 412, x0 = 432, x1 = 1000, sub = SUB, titleTop, subTop, y0 = 532, subFloor = true, note = NOTE, foot = FOOT, noteTop = 1140, footTop = 1196, labelWords, sourceSub, subWrap = "pretty" } = {}) {
  const darkTop = ground !== "plate";
  const darkExhibit = ground === "seam";
  const bottom = darkExhibit ? C.seam : C.plate;
  const { svg } = section({ dark: darkExhibit, x0, x1, y0, y1: 1124, labelX, labelSize, roots, labelWords, sourceSub });
  const tone = (dark) => (dark ? { title: C.paper, sub: C.mist, note: C.onMal, foot: C.credit } : { title: C.graphite, sub: C.slate, note: C.mal, foot: C.faint });
  const t = tone(darkTop);
  const b = tone(darkExhibit);
  const bandSpec = darkExhibit ? { bed: C.paper, marker: C.malLight } : { bed: C.graphite, marker: C.mal };
  return page({
    bg: bottom,
    title: `Stratellar: ${fmt(E.graph.edges)} relationships, each one cited`,
    css: `${CSS}
.title{font-size:${titleSize}px;line-height:.98;color:${t.title}}
.sub{font-size:27px;color:${t.sub}}
.sub{text-wrap:${subWrap}}
.note{color:${b.note}}
.foot{color:${b.foot};text-wrap:balance}`,
    body: `<div style="position:absolute;inset:0">
    ${ground === "split" ? `<div class="a" style="left:0;top:0;width:1080px;height:${splitAt}px;background:${C.seam}"></div>` : ""}
    ${img({ src: darkTop ? LOCKUP.seam : LOCKUP.paper, x: 80, y: 72, w: 400, alt: "Stratellar, Strategic Materials Intelligence" })}
    <h1 data-m class="a display title" style="left:80px;top:${titleTop ?? (ground === "split" ? 222 : 216)}px;width:920px">${TITLE}</h1>
    <p data-m${ground === "split" && subFloor ? ` data-bottom="${splitAt - 24}"` : ""} class="a sub" style="left:80px;top:${subTop ?? (ground === "split" ? 412 : 410)}px;width:900px">${sub}</p>
    ${svg}
    <p data-m class="a note" style="left:80px;top:${noteTop}px;width:920px">${note}</p>
    <p data-m class="a foot" style="left:80px;top:${footTop}px;width:920px">${foot}</p>
    ${band({ y: 1290, h: 60, ...bandSpec })}
    </div>${MARGIN_CHECK}`,
  });
}

const R2 = { labelSize: 28, labelX: 426, x0: 462, x1: 992 };
const FINAL = { ground: "split", roots: "rise", ...R2, sub: SUB_THREADS, titleTop: 196, subTop: 392, splitAt: 528, y0: 560 };
// The Seam edition keeps FINAL's geometry (x0, x1, y0, label column and size); only copy and the text
// positions around it change.
const SEAM_FINAL = { ...FINAL, ground: "seam", sub: SEAM_SUB, note: SEAM_NOTE, foot: SEAM_FOOT, labelWords: SEAM_LABEL, sourceSub: SEAM_SOURCE_SUB, titleTop: 196, subTop: 392, noteTop: 1146, footTop: 1212, subWrap: "balance" };
/** The exhibit alone, as an SVG with live text (Switzer must be installed to edit it; no font is embedded). */
export function exhibitMaster(opts = FINAL) {
  const { svg } = section({ dark: opts.ground === "seam", x0: opts.x0, x1: opts.x1, y0: opts.y0, y1: 1124, labelX: opts.labelX, labelSize: opts.labelSize, roots: opts.roots, labelWords: opts.labelWords, sourceSub: opts.sourceSub });
  const open = '<svg class="x" width="1080" height="1350" viewBox="0 0 1080 1350">';
  if (!svg.startsWith(open)) throw new Error("exhibit svg no longer opens as expected");
  const ground = opts.ground === "seam" ? C.seam : C.plate;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Stratellar intelligence coverage: exhibit layer only (no lockup, title or footer). Generated by source/final.mjs from evidence.json; edit the source, not this file. Text is live and set in Switzer, which is not embedded. -->\n`
    + svg
      .replace(open, `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="${ground}"/>`)
      // The margin check's bare HTML attribute is not valid XML; the master does not need it.
      .replace(/ data-m(?=[\s>\/])/g, "") + "\n";
}
export const masters = [
  // The plate-ground exhibit of iteration 9, the brand-standard alternative to the selected Seam edition.
  { file: "stratellar-intelligence-coverage-exhibit-plate.svg", content: () => exhibitMaster(FINAL) },
  { file: "stratellar-intelligence-coverage-exhibit-seam.svg", content: () => exhibitMaster(SEAM_FINAL) },
];

export const iterations = [
  { id: "i1-plate-roots", label: "1. Plate ground, citation roots", html: composition({ ground: "plate", roots: "zone" }) },
  { id: "i2-plate-full", label: "2. Plate ground, full citation lines", html: composition({ ground: "plate", roots: "full" }) },
  { id: "i3-seam-roots", label: "3. Seam ground, citation roots", html: composition({ ground: "seam", roots: "zone" }) },
  // i4-i6 are kept as built. At the 500 px split their subtitle ends 18 px above the split edge, inside
  // the 24 px clearance the later check enforces; that crowding is why the final raised the split to 528.
  // They are exempt from that one check only, so the record shows what was reviewed.
  { id: "i4-split-roots", label: "4. Seam cover over plate exhibit", html: composition({ ground: "split", roots: "zone", subFloor: false }) },
  { id: "i5-split-rise", label: "5. Split, rising citations, callouts", html: composition({ ground: "split", roots: "rise", ...R2, subFloor: false }) },
  { id: "i6-split-zone-callouts", label: "6. Split, citation roots, callouts", html: composition({ ground: "split", roots: "zone", ...R2, subFloor: false }) },
  { id: "i7-seam-rise", label: "7. Seam, rising citations, callouts", html: composition({ ground: "seam", roots: "rise", ...R2 }) },
  { id: "i8-plate-rise", label: "8. Plate, rising citations, callouts", html: composition({ ground: "plate", roots: "rise", ...R2 }) },
  { id: "i9-final-candidate", label: "9. Split, threads named in the subtitle", html: composition(FINAL) },
  { id: "i10-seam-alternate", label: "10. Seam alternate, threads named", html: composition({ ...FINAL, ground: "seam" }) },
];

// The selected final (12 December 2026). The split-ground composition it replaced is iteration 9 and
// renders with --iterate; it is not repeated here, so the archive holds that image once.
export const pages = [
  { id: "stratellar-intelligence-coverage-seam", label: "Selected final: Seam edition (approved exception to the exhibit plate-ground rule)", html: composition(SEAM_FINAL) },
];
