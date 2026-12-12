// Five exploratory concepts for the intelligence-coverage visual. Each draws a different data
// structure from the same graph export: the typed layers (A), the citation trail (B), per-material
// tags (C), the relationship schema (D) and the publisher register (E). Every number on every page
// is read from evidence.json or data.json; nothing is typed in by hand.
import { C, E, data, fmt, frame } from "./frame.mjs";
import { affinity, spread, h01, BEDS, countByType } from "./layout.mjs";

const AFF = affinity();
/** Fails the build when a drawn count differs from the evidence record. */
function same(label, drawn, recorded) {
  if (drawn !== recorded) throw new Error(`${label}: drew ${drawn}, evidence.json records ${recorded}`);
}
const CITED = new Set();
for (const e of data.edges) for (const c of e.c) CITED.add(c);
same("sources cited by relationships", CITED.size, E.graph.sourcesCitedByEdges);
const COUNT = countByType();
const R = E.graph.records;
const isMat = (i) => data.nodes[i].t === "material";
const MATERIAL_EDGES = data.edges.filter((e) => isMat(e.f) || isMat(e.t)).length;

// ---------------------------------------------------------------------------------------------
// A. Section: the record as beds. Bed thickness is proportional to the number of nodes of that
// type; each node is a grain placed by material affinity; each line is one recorded relationship.
// ---------------------------------------------------------------------------------------------
export function sectionSvg({ ground = "seam", x0 = 380, x1 = 1000, y0 = 500, y1 = 1110, citations = false, labelX = 360, beds = BEDS, labelSize = 28 } = {}) {
  const dark = ground === "seam";
  const total = beds.reduce((s, b) => s + COUNT[b.t], 0);
  const k = (y1 - y0) / total;
  const geo = new Map();
  let y = y0;
  for (const b of beds) {
    const h = COUNT[b.t] * k;
    geo.set(b.t, { y, h, ...b });
    y += h;
  }
  const pos = spread(AFF, x0, x1, beds.map((b) => b.t));
  const P = new Map();
  data.nodes.forEach((n, i) => {
    const g = geo.get(n.t);
    if (!g) return;
    const pad = Math.min(3, g.h * 0.2);
    P.set(i, [pos.get(i), g.y + pad + h01(n.k) * (g.h - 2 * pad)]);
  });

  const ink = dark ? C.mist : C.graphite;
  const hi = dark ? C.malLight : C.seriesMal;
  const fills = dark ? [C.seamBed, C.seam] : [C.plate, C.elevated];
  let out = "";
  beds.forEach((b, i) => {
    const g = geo.get(b.t);
    const fill = b.t === "material" ? (dark ? C.mal : C.tint) : fills[i % 2];
    out += `<rect x="${x0 - 8}" y="${g.y.toFixed(2)}" width="${x1 - x0 + 16}" height="${g.h.toFixed(2)}" fill="${fill}"/>`;
  });
  // Relationships. Material relationships are the one highlight.
  let plain = "", lit = "", litCount = 0;
  for (const e of data.edges) {
    const a = P.get(e.f), b = P.get(e.t);
    if (!a || !b) continue;
    const d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    if (isMat(e.f) || isMat(e.t)) { lit += d; litCount++; }
    else plain += d;
  }
  if (citations) {
    let c = "";
    const seen = new Set();
    for (const e of data.edges) for (const s of e.c) for (const r of [e.f, e.t]) {
      const key = s + ":" + r;
      if (seen.has(key) || !P.get(r) || !P.get(s)) continue;
      seen.add(key);
      const a = P.get(s), b = P.get(r);
      c += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    }
    out += `<path d="${c}" stroke="${ink}" stroke-opacity="${dark ? 0.05 : 0.04}" stroke-width=".5" fill="none"/>`;
  }
  same("material relationships drawn", litCount, MATERIAL_EDGES);
  out += `<path d="${plain}" stroke="${ink}" stroke-opacity="${dark ? 0.2 : 0.16}" stroke-width=".6" fill="none"/>`;
  out += `<path d="${lit}" stroke="${hi}" stroke-opacity="${dark ? 0.42 : 0.38}" stroke-width=".6" fill="none"/>`;
  // Grains.
  let grains = "";
  for (const [i, [x, yy]] of P) {
    const t = data.nodes[i].t;
    const r = t === "material" ? 3.2 : 1.5;
    grains += `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r}" fill="${t === "material" ? (dark ? C.paper : C.seriesMal) : ink}" fill-opacity="${t === "material" ? 1 : 0.85}"/>`;
  }
  out += grains;

  // Labels, nudged apart where beds are thin, with a leader to the bed.
  const pitch = labelSize * 1.22;
  const L = beds.map((b) => ({ ...geo.get(b.t), cy: geo.get(b.t).y + geo.get(b.t).h / 2 }));
  L.forEach((l) => (l.ly = l.cy));
  for (let it = 0; it < 80; it++) {
    for (let i = 1; i < L.length; i++) {
      const d = L[i].ly - L[i - 1].ly;
      if (d < pitch) {
        const m = (pitch - d) / 2;
        L[i].ly += m;
        L[i - 1].ly -= m;
      }
    }
  }
  let labels = "";
  for (const l of L) {
    const isM = l.t === "material";
    const word = l.t === "project_milestone" ? "milestone reports" : l.label.toLowerCase();
    labels += `<text x="${labelX}" y="${(l.ly + labelSize * 0.35).toFixed(1)}" text-anchor="end" class="svl${isM ? " m" : ""}">${fmt(COUNT[l.t])} ${word}</text>`;
    if (Math.abs(l.ly - l.cy) > 2) labels += `<path d="M${labelX + 4} ${l.ly.toFixed(1)}L${x0 - 12} ${l.cy.toFixed(1)}" stroke="${ink}" stroke-opacity=".5" stroke-width="1" fill="none"/>`;
  }
  const css = `<style>.svl{font-family:Switzer;font-weight:500;font-size:${labelSize}px;fill:${dark ? C.mist : C.slate};font-feature-settings:"tnum" 1,"lnum" 1}.svl.m{fill:${hi};font-weight:600}</style>`;
  return { svg: `<svg class="x" width="1080" height="1350" viewBox="0 0 1080 1350">${css}${out}${labels}</svg>`, geo };
}

function conceptA(ground) {
  const { svg } = sectionSvg({ ground });
  return frame({
    ground,
    title: `${fmt(E.graph.edges)} relationships.<br>Each one cited.`,
    titleTop: 186,
    sub: `Stratellar’s intelligence graph, drawn as a section. Each bed is one kind of record, its thickness proportional to the count, laid on the sources; each line is one recorded relationship.`,
    subTop: 368,
    body: `${svg}
    <p class="a note" style="left:80px;top:1124px;width:920px">Green: the ${fmt(MATERIAL_EDGES)} relationships that tie a record to one of ${E.materials.count} materials.</p>`,
  });
}

// ---------------------------------------------------------------------------------------------
// B. Citation loom: every record (top) joined to the sources its relationships cite (bottom).
// ---------------------------------------------------------------------------------------------
const LOOM_GROUPS = [
  { label: "Policy", types: ["jurisdiction", "framing_claim", "event", "control_measure"] },
  { label: "Materials", types: ["material"] },
  { label: "Capital", types: ["financial_commitment", "programme"] },
  { label: "Organizations and projects", types: ["organization", "project_designation", "project", "project_milestone"] },
];

function conceptB() {
  const x0 = 80, x1 = 1000, yTop = 600, yBot = 1070;
  // Records along the top: grouped, then by affinity within each group.
  const recIdx = [];
  const groupSpans = [];
  for (const g of LOOM_GROUPS) {
    const start = recIdx.length;
    for (const t of g.types) {
      const ids = data.nodes.map((n, i) => (n.t === t ? i : -1)).filter((i) => i >= 0);
      ids.sort((a, b) => AFF[a] - AFF[b] || data.nodes[a].k.localeCompare(data.nodes[b].k));
      recIdx.push(...ids);
    }
    groupSpans.push({ ...g, start, end: recIdx.length });
  }
  const gap = 10; // px between groups
  const usable = x1 - x0 - gap * (LOOM_GROUPS.length - 1);
  const step = usable / recIdx.length;
  const X = new Map();
  let gi = 0;
  recIdx.forEach((i, k) => {
    while (k >= groupSpans[gi].end) gi++;
    X.set(i, x0 + gi * gap + (k + 0.5) * step);
  });
  // Sources along the bottom by affinity.
  const src = data.nodes.map((n, i) => (n.t === "source" && CITED.has(i) ? i : -1)).filter((i) => i >= 0);
  src.sort((a, b) => AFF[a] - AFF[b] || data.nodes[a].k.localeCompare(data.nodes[b].k));
  const sstep = (x1 - x0) / src.length;
  src.forEach((i, k) => X.set(i, x0 + (k + 0.5) * sstep));

  const nonEnglish = new Set(src.filter((i) => data.nodes[i].lang !== "en"));
  const seen = new Set();
  let plain = "", lit = "";
  for (const e of data.edges) for (const s of e.c) for (const r of [e.f, e.t]) {
    const key = s + ":" + r;
    if (seen.has(key)) continue;
    seen.add(key);
    const d = `M${X.get(s).toFixed(1)} ${yBot}C${X.get(s).toFixed(1)} ${yBot - 170} ${X.get(r).toFixed(1)} ${yTop + 170} ${X.get(r).toFixed(1)} ${yTop}`;
    if (nonEnglish.has(s)) lit += d;
    else plain += d;
  }
  same("record-source pairs drawn", seen.size, E.graph.distinctSourceRecordPairs);
  let ticks = "";
  for (const i of recIdx) ticks += `M${X.get(i).toFixed(1)} ${yTop - 10}V${yTop}`;
  for (const i of src) ticks += `M${X.get(i).toFixed(1)} ${yBot}V${yBot + 10}`;
  let labels = "";
  for (const g of groupSpans) {
    const a = X.get(recIdx[g.start]) - step / 2, b = X.get(recIdx[g.end - 1]) + step / 2;
    const n = g.end - g.start;
    labels += `<path d="M${a.toFixed(1)} ${yTop - 22}H${b.toFixed(1)}" stroke="${C.graphite}" stroke-width="1.5"/>`;
    const narrow = b - a < 120;
    if (narrow) {
      labels += `<path d="M${a.toFixed(1)} ${yTop - 22}V${yTop - 104}" stroke="${C.graphite}" stroke-width="1"/>`;
      labels += `<text x="${(a + 8).toFixed(1)}" y="${yTop - 108}" class="lb"><tspan class="lb n">${n}</tspan> ${g.label.toLowerCase()}</text>`;
    } else {
      labels += `<text x="${a}" y="${yTop - 70}" class="lb n">${fmt(n)}</text>`;
      labels += `<text x="${a}" y="${yTop - 34}" class="lb">${g.label}</text>`;
    }
  }
  const css = `<style>.lb{font-family:Switzer;font-weight:500;font-size:26px;fill:${C.slate};font-feature-settings:"tnum" 1,"lnum" 1}.lb.n{font-weight:600;font-size:30px;fill:${C.graphite}}</style>`;
  const svg = `<svg class="x" width="1080" height="1350">${css}
    <path d="${plain}" stroke="${C.graphite}" stroke-opacity=".07" stroke-width=".6" fill="none"/>
    <path d="${lit}" stroke="${C.seriesMal}" stroke-opacity=".7" stroke-width=".9" fill="none"/>
    <path d="${ticks}" stroke="${C.graphite}" stroke-width=".7" stroke-opacity=".6"/>
    ${labels}
    <text x="80" y="${yBot + 52}" class="lb n">${fmt(src.length)} cited sources</text>
    <text x="80" y="${yBot + 86}" class="lb">of the ${fmt(E.sources.count)} sources in the corpus</text>
  </svg>`;
  const nonEnCount = nonEnglish.size;
  return frame({
    ground: "paper",
    title: `Each relationship rests on a cited source.`,
    titleTop: 186,
    sub: `Each of ${fmt(R)} records, above, joined to the sources its relationships cite, below: ${fmt(E.graph.distinctSourceRecordPairs)} record–source pairs from ${fmt(E.graph.citations)} citations.`,
    subTop: 368,
    body: `${svg}<p class="a note" style="left:${80 + 560}px;top:${yBot + 30}px;width:360px">Green: the ${nonEnCount} sources not solely in English.</p>`,
  });
}

// ---------------------------------------------------------------------------------------------
// C. Core logs: each material as a drill core, logged by the records tagged with it.
// ---------------------------------------------------------------------------------------------
const LITH = [
  { f: "events", label: "Policy events" },
  { f: "controls", label: "Control measures" },
  { f: "commitments", label: "Commitments" },
  { f: "projects", label: "Projects" },
  { f: "designations", label: "Designations" },
];
const SHORT = {
  "rare-earth-elements": "Rare earths, grouped",
  "ndfeb-magnets": "NdFeB magnets",
  aluminium: "Aluminium",
};

function conceptC() {
  const mats = data.materials.map((m) => ({ ...m, total: LITH.reduce((s, l) => s + m[l.f], 0) }));
  mats.sort((a, b) => b.total - a.total || a.id.localeCompare(b.id));
  const x0 = 376, xMax = 940, y0 = 560, pitch = 28.5;
  const max = mats[0].total;
  const k = (xMax - x0) / max;
  const ink = C.graphite;
  const defs = `<defs>
    <pattern id="p0" width="6" height="4" patternUnits="userSpaceOnUse"><rect width="6" height="4" fill="${C.plate}"/><path d="M0 1.5H6" stroke="${ink}" stroke-width="1.1"/></pattern>
    <pattern id="p1" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${C.plate}"/><path d="M0 6L6 0M-1 1L1 -1M5 7L7 5" stroke="${ink}" stroke-width="1"/></pattern>
    <pattern id="p2" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${C.plate}"/><circle cx="2.5" cy="2.5" r="1.05" fill="${ink}"/></pattern>
    <pattern id="p3" width="12" height="8" patternUnits="userSpaceOnUse"><rect width="12" height="8" fill="${C.plate}"/><path d="M0 .5H12M0 4.5H12M3 .5V4.5M9 4.5V8.5" stroke="${ink}" stroke-width=".9"/></pattern>
    <pattern id="p4" width="4" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="8" fill="${C.plate}"/><path d="M2 0V5" stroke="${C.ochre}" stroke-width="1.4"/></pattern>
  </defs>`;
  let rows = "";
  mats.forEach((m, r) => {
    const y = y0 + r * pitch;
    let x = x0;
    rows += `<text x="${x0 - 16}" y="${y + 9}" text-anchor="end" class="cl">${SHORT[m.id] ?? m.name}</text>`;
    LITH.forEach((l, li) => {
      const w = m[l.f] * k;
      if (w > 0) rows += `<rect x="${x.toFixed(1)}" y="${y - 8}" width="${w.toFixed(1)}" height="20" fill="url(#p${li})" stroke="${ink}" stroke-width=".8"/>`;
      x += w;
    });
    rows += `<text x="${(x + 10).toFixed(1)}" y="${y + 9}" class="cl n">${m.total}</text>`;
  });
  // Key, set as a log header.
  let key = "";
  const keyY = 486;
  let kx = 80;
  LITH.forEach((l, li) => {
    key += `<rect x="${kx}" y="${keyY - 16}" width="34" height="20" fill="url(#p${li})" stroke="${ink}" stroke-width=".8"/><text x="${kx + 44}" y="${keyY + 1}" class="cl k">${l.label}</text>`;
    kx += [212, 236, 190, 132, 0][li];
  });
  const css = `<style>.cl{font-family:Switzer;font-weight:500;font-size:22px;fill:${C.graphite};font-feature-settings:"tnum" 1,"lnum" 1}.cl.n{fill:${C.slate}}.cl.k{font-size:20px;fill:${C.slate}}</style>`;
  return frame({
    ground: "paper",
    title: `Twenty materials, logged record by record.`,
    titleTop: 186,
    sub: `Records tagged with each material, by type. A record tagged with two materials is logged in both cores, so cores do not add up.`,
    subTop: 368,
    body: `<svg class="x" width="1080" height="1350">${css}${defs}${key}${rows}</svg>`,
    footTop: 1196,
  });
}

// ---------------------------------------------------------------------------------------------
// D. Plan: the schema itself. Number of relationships between each pair of record types.
// ---------------------------------------------------------------------------------------------
const PLAN_TYPES = [
  ["jurisdiction", "Jurisdictions"], ["framing_claim", "Official framing"], ["event", "Policy events"],
  ["control_measure", "Control measures"], ["material", "Materials"], ["financial_commitment", "Commitments"],
  ["programme", "Programmes"], ["organization", "Organizations"], ["project_designation", "Designations"],
  ["project", "Projects"], ["project_milestone", "Milestone reports"],
];

function conceptD() {
  const idx = Object.fromEntries(PLAN_TYPES.map(([t], i) => [t, i]));
  const n = PLAN_TYPES.length;
  const M = Array.from({ length: n }, () => new Array(n).fill(0));
  const kinds = Array.from({ length: n }, () => Array.from({ length: n }, () => new Set()));
  for (const e of data.edges) {
    let a = idx[data.nodes[e.f].t], b = idx[data.nodes[e.t].t];
    if (a < b) [a, b] = [b, a];
    M[a][b]++;
    kinds[a][b].add(e.ty);
  }
  same("relationships in the matrix", M.flat().reduce((a, b) => a + b, 0), E.graph.edges);
  const x0 = 120, y0 = 470, cell = 54;
  const max = Math.max(...M.flat());
  let g = "";
  for (let r = 0; r < n; r++) {
    // Diagonal label, set on the step.
    const yy = y0 + r * cell;
    g += `<path d="M${x0 + r * cell} ${yy}H${x0 + (r + 1) * cell}V${yy + cell}" stroke="${C.graphite}" stroke-width="1.2" fill="none"/>`;
    g += `<text x="${x0 + (r + 1) * cell + 14}" y="${yy + cell * 0.62}" class="pl">${PLAN_TYPES[r][1]}</text>`;
    for (let c = 0; c < r; c++) {
      const v = M[r][c];
      const cx = x0 + c * cell + cell / 2, cy = yy + cell / 2;
      g += `<rect x="${x0 + c * cell}" y="${yy}" width="${cell}" height="${cell}" fill="none" stroke="${C.rule}" stroke-width="1"/>`;
      if (!v) continue;
      const s = Math.sqrt(v / max) * (cell - 6);
      const mat = r === idx.material || c === idx.material;
      g += `<rect x="${(cx - s / 2).toFixed(1)}" y="${(cy - s / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="${mat ? C.seriesMal : C.graphite}"/>`;
      if (s >= 34) g += `<text x="${cx}" y="${cy + 6}" text-anchor="middle" class="pv">${v}</text>`;
    }
    // Self-relationships (a commitment part of another, a control modifying another).
    const v = M[r][r];
    if (v) {
      const cx = x0 + r * cell + cell / 2, cy = yy + cell / 2;
      const s = Math.sqrt(v / max) * (cell - 6);
      g += `<rect x="${(cx - s / 2).toFixed(1)}" y="${(cy - s / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="none" stroke="${C.graphite}" stroke-width="1.5"/>`;
    }
  }
  const css = `<style>.pl{font-family:Switzer;font-weight:500;font-size:26px;fill:${C.graphite}}.pv{font-family:Switzer;font-weight:600;font-size:17px;fill:${C.paper};font-feature-settings:"tnum" 1,"lnum" 1}.pv.o{fill:${C.graphite};font-weight:500}</style>`;
  const top = M[idx.material][idx.event];
  return frame({
    ground: "paper",
    title: `${E.graph.relationshipTypes} kinds of relationship join ${n} kinds of record.`,
    titleTop: 186,
    sub: `Square area shows how many relationships join each pair of record types. Outlined squares: links within one type.`,
    subTop: 368,
    body: `<svg class="x" width="1080" height="1350">${css}${g}</svg>
    <p class="a note" style="left:640px;top:${y0 + 6}px;width:360px">The largest cell: ${top} links from a policy event to a material it affects.</p>`,
  });
}

// ---------------------------------------------------------------------------------------------
// E. Register: the citation count set large over the register of publishers it draws on.
// ---------------------------------------------------------------------------------------------
function conceptE() {
  const pubs = new Map();
  data.nodes.forEach((n, i) => {
    if (n.t === "source" && CITED.has(i)) pubs.set(n.pub, (pubs.get(n.pub) ?? 0) + 1);
  });
  const all = [...pubs].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const list = all.filter(([, c]) => c >= 3);
  const rest = all.length - list.length;
  same("cited sources in the register", all.reduce((a, [, c]) => a + c, 0), E.graph.sourcesCitedByEdges);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const reg = list.map(([p, c]) => `<span>${esc(p)}&#8202;<b>${c}</b></span>`).join("<i>;</i> ") + `<i>;</i> <span class="more">and ${rest} more names with one or two cited sources each.</span>`;
  return frame({
    ground: "seam",
    title: "",
    body: `
    <p class="a num" style="left:62px;top:170px;font-size:330px;color:${C.paper}">${fmt(E.graph.citations)}</p>
    <p class="a" style="left:80px;top:500px;width:920px;font-family:Boska;font-weight:600;font-size:52px;line-height:1.05;color:${C.paper}">citations tie ${fmt(E.graph.edges)} relationships to the ${fmt(E.graph.sourcesCitedByEdges)} sources they rest on.</p>
    <p class="a sub" style="left:80px;top:640px;width:920px">Publisher names as recorded, with three or more cited sources:</p>
    <p class="a reg" style="left:80px;top:688px;width:920px">${reg}</p>`,
    css: `.reg{font-family:Switzer;font-weight:400;font-size:21px;line-height:1.45;color:${C.mist};text-align:justify;hyphens:none}.reg b{font-weight:600;color:${C.malLight}}.reg i{font-style:normal;color:${C.credit}}.reg .more{color:${C.paper}}`,
  });
}

export const concepts = [
  { id: "a-section-seam", label: "A. Section (Seam ground)", html: conceptA("seam") },
  { id: "a-section-paper", label: "A. Section (Paper ground)", html: conceptA("paper") },
  { id: "b-citation-loom", label: "B. Citation loom", html: conceptB() },
  { id: "c-core-logs", label: "C. Core logs", html: conceptC() },
  { id: "d-plan", label: "D. Plan of the schema", html: conceptD() },
  { id: "e-register", label: "E. Register of publishers", html: conceptE() },
];
