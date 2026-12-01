/**
 * Stratellar social edition system: tokens, fonts, assets and the page primitives every edition composes.
 *
 * Inputs are the repository's own sources: colours from `docs/design/publication-tokens.json`, the mark geometry
 * from `lib/brand-mark.ts`, the lockups in `brand/logo/`, the fonts in `assets/fonts/`, and photographs (with their
 * captions, limits and credits) from the registry in `lib/photography.ts`. Pages are plain HTML at 1080 × 1350 CSS
 * pixels; `render.mjs` prints and screenshots them. See docs/design/social/SOCIAL_EDITIONS.md.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { markerBed, MARK } from "../../lib/brand-mark.ts";
import { firmPhotographs, photographs } from "../../lib/photography.ts";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (p) => readFileSync(join(ROOT, p));

/* ── Tokens ──────────────────────────────────────────────────────────────────────────────────────────────────── */

const tokens = JSON.parse(read("docs/design/publication-tokens.json"));
const hex = (group, key) => tokens[group][key].hex;

export const C = {
  paper: hex("palette", "plaster"),
  chalk: hex("palette", "chalk"),
  plate: hex("palette", "plate"),
  elevated: hex("palette", "elevated"),
  ink: hex("palette", "graphite"),
  slate: hex("palette", "slate"),
  faint: hex("palette", "faint"),
  rule: hex("palette", "border"),
  ruleStrong: hex("palette", "borderStrong"),
  malachite: hex("palette", "malachite"),
  hematite: hex("palette", "hematite"),
  ochre: hex("palette", "ochre"),
  seam: hex("brand", "seam"),
  seamBed: hex("brand", "seamBed"),
  malachiteDeep: hex("brand", "malachiteDeep"),
  malachiteLight: hex("brand", "malachiteLight"),
  onMalachite: hex("brand", "onMalachite"),
  mist: hex("brand", "mist"),
  tint: hex("brand", "tint"),
};

/* ── Fonts (embedded, so the PDF never falls back to a system face) ─────────────────────────────────────────── */

const FONTS = [
  ["Spectral", 400, "normal", "spectral-latin-400-normal.woff"],
  ["Spectral", 400, "italic", "spectral-latin-400-italic.woff"],
  ["Spectral", 500, "normal", "spectral-latin-500-normal.woff"],
  ["Archivo", 400, "normal", "archivo-latin-400-normal.woff"],
  ["Archivo", 500, "normal", "archivo-latin-500-normal.woff"],
  ["Archivo", 600, "normal", "archivo-latin-600-normal.woff"],
  ["Archivo", 700, "normal", "archivo-latin-700-normal.woff"],
  ["JetBrains Mono", 500, "normal", "jetbrains-mono-latin-500-normal.woff"],
];

const fontFaces = FONTS.map(
  ([family, weight, style, file]) =>
    `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};font-display:block;src:url(data:font/woff;base64,${read(`assets/fonts/${file}`).toString("base64")}) format("woff")}`,
).join("\n");

/* ── Assets ──────────────────────────────────────────────────────────────────────────────────────────────────── */

/** An official lockup from brand/logo, sized by height. */
export function logo(file, height) {
  const svg = read(`brand/logo/${file}.svg`).toString();
  const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const width = Math.round((Number(w) / Number(h)) * height * 100) / 100;
  return svg.replace(/<svg ([^>]*?)width="[^"]*" height="[^"]*"/, `<svg $1width="${width}" height="${height}" role="img" aria-label="Stratellar"`);
}

/** The mark alone, drawn from MARK, in the given bed and marker colours. */
export function mark(size, bed, marker) {
  const s = size / MARK.width;
  return `<svg width="${size}" height="${Math.round(MARK.height * s * 100) / 100}" viewBox="0 0 ${MARK.width} ${MARK.height}" aria-hidden="true">${MARK.shapes
    .map((p) => `<path fill="${p.role === "marker" ? marker : bed}" d="${p.d}"/>`)
    .join("")}</svg>`;
}

/**
 * A strata band: the mark's construction drawn wide along an edge, with exactly one marker bed and one fault.
 * `tone` picks the colours for the ground it sits on. Never place text over it.
 */
export function strata({ width = 1080, height = 96, faultAt = 0.68, tone = "seam" } = {}) {
  const geom = markerBed({ width, beds: [30, 12, 30], marker: 1, gap: 9, throw: 15, fault: 9, slant: 22, faultAt });
  const colours = {
    seam: [C.seamBed, C.malachiteLight],
    paper: [C.elevated, C.malachite],
    malachite: [C.malachiteDeep, C.mist],
  }[tone];
  // The geometry is drawn at full width, so only the height stretches to fit the band.
  return `<svg class="strata" width="${width}" height="${height}" viewBox="0 0 ${width} ${geom.height}" preserveAspectRatio="none" aria-hidden="true">${geom.shapes
    .map((p) => `<path fill="${p.role === "marker" ? colours[1] : colours[0]}" d="${p.d}"/>`)
    .join("")}</svg>`;
}

const allPhotos = { ...photographs, ...firmPhotographs };

/** A registered photograph as a data URI, with its registry record. Unregistered images cannot be used. */
export function photo(id) {
  const record = allPhotos[id];
  if (!record) throw new Error(`Photograph "${id}" is not in lib/photography.ts`);
  const file = record.src.replace(/^\//, "");
  const data = read(`public/${file}`).toString("base64");
  return { ...record, uri: `data:image/jpeg;base64,${data}` };
}

/** The caption every photograph carries: what it shows, place and date, its limits, and its credit and licence. */
export function photoCaption(id, { shows, includeLimits = true, us = false } = {}) {
  const p = allPhotos[id];
  const when = p.dateLabel ?? formatDate(p.acquired, { us });
  const what = shows ?? p.shows;
  const parts = [`${what}, ${p.place ? `${p.place}, ` : ""}${when}.`];
  if (includeLimits && p.limits) parts.push(p.limits);
  // Credits that already read as a credit line ("Image courtesy of …") are not prefixed with "Photo:".
  const credit = /^image courtesy/i.test(p.credit) ? p.credit : `Photo: ${p.credit}`;
  parts.push(p.license ? `${credit}. ${licence(p.license)}.` : `${credit}.`);
  return parts.join(" ");
}

function licence(l) {
  return l === "public domain" ? "Public domain" : l;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "9 August 2018" by default; `{ us: true }` gives "August 9, 2018" for editions whose sources use US dates. */
export function formatDate(iso, { us = false } = {}) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!m) return String(y);
  if (!d) return `${MONTHS[m - 1]} ${y}`;
  return us ? `${MONTHS[m - 1]} ${d}, ${y}` : `${d} ${MONTHS[m - 1]} ${y}`;
}

/* ── Escaping ────────────────────────────────────────────────────────────────────────────────────────────────── */

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ── Base stylesheet ─────────────────────────────────────────────────────────────────────────────────────────── */

export const BASE_CSS = `
${fontFaces}
@page{size:1080px 1350px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact;background:${C.paper}}
body{font-family:"Archivo";color:${C.ink};font-kerning:normal;font-variant-ligatures:common-ligatures;text-rendering:geometricPrecision;-webkit-font-smoothing:antialiased}
.page{width:1080px;height:1350px;position:relative;overflow:hidden;break-after:page;page-break-after:always;background:${C.paper};color:${C.ink}}
.page:last-child{break-after:auto;page-break-after:auto}
.page.seam{background:${C.seam};color:${C.paper}}
.tnum{font-variant-numeric:tabular-nums lining-nums}

/* Running head and folio */
.head{position:absolute;left:72px;right:72px;top:60px;height:44px;display:flex;align-items:center;justify-content:space-between;font-size:22px;font-weight:500;color:${C.faint}}
.head .id{display:flex;align-items:center;gap:16px}
.seam .head{color:${C.onMalachite}}
.head .folio{font-variant-numeric:tabular-nums}
.foot{position:absolute;left:72px;right:72px;bottom:52px;border-top:1px solid ${C.ruleStrong};padding-top:14px;font-size:20px;line-height:1.4;color:${C.faint}}
.seam .foot{border-top-color:${C.seamBed};color:${C.onMalachite}}

/* Type */
.kicker{font-size:26px;font-weight:600;color:${C.malachite};letter-spacing:0}
.seam .kicker{color:${C.malachiteLight}}
.display{font-family:"Spectral";font-weight:400;font-size:92px;line-height:1.04;letter-spacing:-0.012em;text-wrap:balance}
.title{font-size:58px;font-weight:600;line-height:1.08;letter-spacing:-0.018em;text-wrap:balance}
.title-l{font-size:68px;font-weight:600;line-height:1.05;letter-spacing:-0.022em;text-wrap:balance}
.lede{font-size:33px;line-height:1.36;color:${C.slate};text-wrap:pretty}
.seam .lede{color:${C.mist}}
.body{font-size:30px;line-height:1.4;text-wrap:pretty}
.small{font-size:26px;line-height:1.38;color:${C.slate};text-wrap:pretty}
.seam .small{color:${C.mist}}
.label{font-size:24px;font-weight:600;line-height:1.3}
.figure{font-weight:600;letter-spacing:-0.035em;line-height:.9;font-variant-numeric:lining-nums}
.caption{font-size:20px;line-height:1.42;color:${C.faint}}
.seam .caption{color:${C.onMalachite}}
em,.it{font-style:normal}
q{quotes:"\\201C" "\\201D"}

/* Status tags: square, outlined; a dashed outline marks a quiet status (not disclosed, a buyer step, an assumption) */
.tag{display:inline-block;border:2px solid ${C.ink};padding:3px 10px 4px;font-size:20px;font-weight:600;line-height:1.2;white-space:nowrap;color:${C.ink};vertical-align:middle}
.tag.quiet{border-style:dashed;border-color:${C.faint};color:${C.faint}}
.tag.alert{border-color:${C.hematite};color:${C.hematite}}
.seam .tag{border-color:${C.mist};color:${C.mist}}
.seam .tag.quiet{border-color:${C.onMalachite};color:${C.onMalachite}}

/* Content area between the running head and the foot; editions lay out inside it */
.content{position:absolute;left:72px;right:72px;top:146px;bottom:200px;display:flex;flex-direction:column}
.strata{position:absolute;left:0;display:block}
.rule{height:2px;background:${C.ink}}
.hair{height:1px;background:${C.rule}}
`;

/* ── Page shell ──────────────────────────────────────────────────────────────────────────────────────────────── */

/** Running head: the mark and the edition label at left, the page count at right. */
export function head({ label, n, total, tone = "paper" }) {
  const m = tone === "seam" ? mark(34, C.paper, C.malachiteLight) : mark(34, C.ink, C.malachite);
  return `<div class="head"><span class="id">${m}<span>${esc(label)}</span></span><span class="folio">${String(n).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span></div>`;
}

export function foot(html) {
  return html ? `<div class="foot">${html}</div>` : "";
}

/** Wraps page bodies into one document for print, or one document per page for screenshots. */
export function documentFor(title, pageHtml, extraCss = "") {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${BASE_CSS}${extraCss}</style></head><body>${pageHtml}</body></html>`;
}
