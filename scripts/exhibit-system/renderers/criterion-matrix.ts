// K1 criterion-matrix — options x criteria with categorical, source-grounded marks.
// Native table; the mark glyphs are native shapes positioned over the cells
// (their position follows the fixed row heights, they are not table content).
// Never a numeric score, weight or total.
import { arr, obj, oneOf, optStr, str } from "../contract";
import { maxItems, minItems, uniqueLabels } from "../integrity";
import { C, HEAD_CELL, MARK, ROW_RULE, TYPE } from "../primitives";
import type { IntegrityIssue, Renderer, RenderHelpers, TableCell } from "../types";

export const MARKS = ["Meets", "Partly", "Does not", "Not stated"] as const;
export type Mark = (typeof MARKS)[number];

export interface CriterionMatrixData {
  options: string[];
  accent?: string;
  criteria: { label: string; marks: Mark[] }[];
  /** Any weight/score/total-style keys found in the fixture (rejected by check). */
  forbiddenKeys: string[];
}

const FORBIDDEN = /weight|score|total|rank|points|index/i;
const findForbidden = (o: Record<string, unknown>, path: string): string[] =>
  Object.keys(o).filter((k) => FORBIDDEN.test(k)).map((k) => `${path}.${k}`);

export const GLYPH_D = 0.18;

/** Draws a mark glyph (filled / half / hollow / dashed hollow) centred at (cx, cy) in `color` (the focus column passes malachite). */
export function markGlyph(h: RenderHelpers, name: string, mark: Mark, cx: number, cy: number, color: string = MARK.base): void {
  const x = cx - GLYPH_D / 2;
  const y = cy - GLYPH_D / 2;
  const base = { x, y, w: GLYPH_D, h: GLYPH_D };
  if (mark === "Meets") {
    h.shape(name, "data", h.shapes.ellipse, { ...base, fill: { color }, line: { color, width: 1.25 } });
    return;
  }
  h.shape(name, "data", h.shapes.ellipse, {
    ...base,
    fill: { color: C.paper },
    line: { color: mark === "Not stated" ? C.neutral : color, width: 1.25, dashType: mark === "Not stated" ? "sysDash" : "solid" },
  });
  if (mark === "Partly") {
    h.shape(`${name}-half`, "data", h.shapes.pie, {
      ...base, angleRange: [90, 270], fill: { color }, line: { color, width: 0.5 },
    });
  }
}

/** Approximate Archivo advance widths in em, by glyph class (calibrated against LibreOffice renders, within about 4%). */
function glyphEm(ch: string): number {
  if (ch === " " || "iljI.,:;'|!".includes(ch)) return 0.26;
  if ("frt()-".includes(ch)) return 0.36;
  if ("mwMW".includes(ch)) return 0.84;
  if (/[A-Z]/.test(ch)) return 0.66;
  if (/[0-9]/.test(ch)) return 0.58;
  if ("sczvxyk".includes(ch)) return 0.5;
  return 0.56;
}
/**
 * Width in inches of `text` set in Archivo at `pt`, with 5% slack; bold runs about 6% wider. Used
 * instead of the flat per-character textWidth, which runs 16% narrow on capitals and acronyms.
 */
function archivoWidth(text: string, pt: number, bold = false): number {
  return ([...text].reduce((a, ch) => a + glyphEm(ch), 0) * pt * (bold ? 1.06 : 1) * 1.05) / 72;
}
/** Lines `text` takes in a column `w` inches wide, wrapping word by word as the renderer does. */
function wrapLines(text: string, pt: number, w: number, bold = false): number {
  const sp = archivoWidth(" ", pt, bold);
  let n = 1;
  let cur = -1;
  for (const word of text.split(/\s+/)) {
    const ww = archivoWidth(word, pt, bold);
    if (cur < 0) cur = ww;
    else if (cur + sp + ww <= w + 1e-6) cur += sp + ww;
    else { n += 1; cur = ww; }
  }
  return n;
}

/** Lines a string occupies in a column of `w` inches. */
function lines(text: string, pt: number, w: number, bold = false): number {
  return wrapLines(text, pt, Math.max(0.2, w), bold);
}
const lineH = (pt: number) => (pt * 1.22) / 72;

/**
 * Row heights that fill `avail`: every row keeps its need and the spare raises the shortest rows
 * first (a water level), never above `cap`. Rows taller than `avail` allows are returned as needed.
 */
function fitHeights(need: number[], avail: number, cap: number): number[] {
  const total = (lv: number) => need.reduce((a, v) => a + Math.max(v, lv), 0);
  let level = cap;
  if (total(level) > avail) {
    let lo = 0;
    let hi = cap;
    for (let k = 0; k < 40; k++) {
      const mid = (lo + hi) / 2;
      if (total(mid) > avail) hi = mid;
      else lo = mid;
    }
    level = lo;
  }
  return need.map((v) => Math.max(v, level));
}

export const criterionMatrix: Renderer<CriterionMatrixData> = {
  id: "criterion-matrix",
  parse(d) {
    const o = obj(d, "data");
    const options = arr(o.options, "data.options").map((x, i) => str(x, `data.options[${i}]`));
    const forbiddenKeys = findForbidden(o, "data");
    const criteria = arr(o.criteria, "data.criteria").map((x, i) => {
      const r = obj(x, `data.criteria[${i}]`);
      forbiddenKeys.push(...findForbidden(r, `data.criteria[${i}]`));
      return {
        label: str(r.label, `data.criteria[${i}].label`),
        marks: arr(r.marks, `data.criteria[${i}].marks`).map((m, j) => oneOf(m, MARKS, `data.criteria[${i}].marks[${j}]`)),
      };
    });
    return { options, accent: optStr(o.accent, "data.accent"), criteria, forbiddenKeys };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.options.length, 2, "options"),
      ...maxItems(d.options.length, 4, "options"),
      ...minItems(d.criteria.length, 2, "criteria"),
      ...maxItems(d.criteria.length, 7, "criteria"),
      ...uniqueLabels(d.options, "option labels"),
      ...uniqueLabels(d.criteria.map((c) => c.label), "criterion labels"),
    ];
    if (d.forbiddenKeys.length) {
      issues.push({ rule: "no-numeric-score", message: `weights, scores and totals are not allowed: ${d.forbiddenKeys.join(", ")}` });
    }
    d.criteria.forEach((c) => {
      if (c.marks.length !== d.options.length) {
        issues.push({ rule: "aligned-series", message: `criterion "${c.label}" has ${c.marks.length} marks for ${d.options.length} options` });
      }
      if (c.label.length > 40) issues.push({ rule: "cell-length", message: `criterion label over 40 characters: ${c.label}` });
    });
    d.options.forEach((o) => {
      if (o.length > 20) issues.push({ rule: "cell-length", message: `option label over 20 characters: ${o}` });
    });
    if (d.accent !== undefined && !d.options.includes(d.accent)) {
      issues.push({ rule: "accent-resolves", message: `accent "${d.accent}" is not an option` });
    }
    return issues;
  },
  render(h, d) {
    const { x, y } = h.area;
    const n = d.options.length;
    const focus = d.accent === undefined ? -1 : d.options.indexOf(d.accent);
    // Label column sized to the longest criterion (capped, so long labels wrap to two lines).
    const labelW = Math.min(3.1, Math.max(1.9, ...d.criteria.map((c) => archivoWidth(c.label, TYPE.label) + 0.24)));
    const optW = Math.min(1.75, (h.area.w - labelW) / n);
    const tableW = labelW + optW * n;
    // Glyph sits 0.16 in from the column's left edge; the head and the mark word align to it.
    const glyphInset = 0.16;
    const wordInset = glyphInset + GLYPH_D + 0.1;
    const headPt = (j: number) => (j === focus ? TYPE.label : HEAD_CELL.fontSize);
    const headLines = Math.max(...d.options.map((o, j) => lines(o, headPt(j), optW - glyphInset - 0.06, true)));
    const headH = Math.max(0.5, headLines * lineH(TYPE.label) + 0.18);
    // Rows share what is left of the area: wrapped criteria keep their two lines, the rest level up.
    const avail = h.area.h - headH;
    const needAt = (pad: number) => d.criteria.map((c) => lines(c.label, TYPE.label, labelW - 0.14) * lineH(TYPE.label) + pad);
    let need = needAt(0.16);
    if (need.reduce((a, b) => a + b, 0) > avail) need = needAt(0.1);
    const rowHs = fitHeights(need, avail, 0.7);
    const none = { type: "none" };
    const headRule = (j: number) => (j === focus
      ? [none, none, { type: "solid", pt: 2.25, color: MARK.focus }, none]
      : HEAD_CELL.border);
    const rows: TableCell[][] = [
      [
        { text: "Criterion", options: { ...HEAD_CELL, align: "left", margin: [0.04, 0.08, 0.08, 0] } },
        ...d.options.map((o, j): TableCell => ({
          text: o,
          options: {
            ...HEAD_CELL,
            align: "left",
            margin: [0.04, 0.06, 0.08, glyphInset],
            border: headRule(j),
            ...(j === focus ? { color: C.ink, fontSize: TYPE.label } : {}),
          },
        })),
      ],
      ...d.criteria.map((c): TableCell[] => [
        { text: c.label, options: { fontSize: TYPE.label, color: C.ink, valign: "middle", fill: { color: C.paper }, margin: [0.04, 0.14, 0.04, 0], border: ROW_RULE } },
        ...c.marks.map((m): TableCell => ({
          text: m,
          options: {
            fontSize: TYPE.label, color: m === "Not stated" ? C.muted : C.ink, valign: "middle", align: "left",
            margin: [0.04, 0.04, 0.04, wordInset], fill: { color: C.paper }, border: ROW_RULE,
          },
        })),
      ]),
    ];
    h.table("criterion-table", rows, {
      x, y, w: tableW, colW: [labelW, ...d.options.map(() => optW)], rowH: [headH, ...rowHs], fontSize: TYPE.label,
    });
    let cy = y + headH;
    d.criteria.forEach((c, i) => {
      c.marks.forEach((m, j) => {
        markGlyph(h, `mark-${i + 1}-${j + 1}`, m, x + labelW + optW * j + glyphInset + GLYPH_D / 2, cy + rowHs[i] / 2, j === focus ? MARK.focus : MARK.base);
      });
      cy += rowHs[i];
    });
  },
};
