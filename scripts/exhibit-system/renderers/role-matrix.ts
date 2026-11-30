// K2 role-matrix — organisations x roles. Native table; the role marks are
// native circle shapes positioned over the cells (not table content). A cell
// may carry a short qualifier as table text. No amounts, no totals of money.
import { arr, obj, optStr, str } from "../contract";
import { maxItems, minItems, uniqueLabels } from "../integrity";
import { C, fmt, HEAD_CELL, MARK, ROW_RULE, TYPE } from "../primitives";
import type { IntegrityIssue, Renderer, TableCell } from "../types";

export interface RoleMatrixData {
  roles: string[];
  orgs: { label: string; cells: ({ qualifier?: string } | null)[] }[];
}

/** Qualifiers describe a role, never an amount. */
const AMOUNT_LIKE = /\bCU\b|million|billion|%|\bunits?\b|\btonnes?\b/i;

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

export const roleMatrix: Renderer<RoleMatrixData> = {
  id: "role-matrix",
  parse(d) {
    const o = obj(d, "data");
    return {
      roles: arr(o.roles, "data.roles").map((r, i) => str(r, `data.roles[${i}]`)),
      orgs: arr(o.orgs, "data.orgs").map((x, i) => {
        const r = obj(x, `data.orgs[${i}]`);
        return {
          label: str(r.label, `data.orgs[${i}].label`),
          cells: arr(r.cells, `data.orgs[${i}].cells`).map((c, j) => {
            if (c === null) return null;
            const co = obj(c, `data.orgs[${i}].cells[${j}]`);
            return { qualifier: optStr(co.qualifier, `data.orgs[${i}].cells[${j}].qualifier`) };
          }),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.roles.length, 2, "roles"),
      ...maxItems(d.roles.length, 5, "roles"),
      ...minItems(d.orgs.length, 3, "organisations"),
      ...maxItems(d.orgs.length, 8, "organisations"),
      ...uniqueLabels(d.roles, "role labels"),
      ...uniqueLabels(d.orgs.map((o) => o.label), "organisation labels"),
    ];
    d.orgs.forEach((o) => {
      if (o.cells.length !== d.roles.length) {
        issues.push({ rule: "aligned-series", message: `${o.label}: ${o.cells.length} cells for ${d.roles.length} roles` });
      }
      if (o.cells.every((c) => c === null)) {
        issues.push({ rule: "role-held", message: `${o.label} holds no role; drop the row or record its role` });
      }
      o.cells.forEach((c) => {
        const q = c?.qualifier;
        if (q === undefined) return;
        if (q.length > 16) issues.push({ rule: "cell-length", message: `qualifier over 16 characters: ${q}` });
        if (AMOUNT_LIKE.test(q)) issues.push({ rule: "no-amounts-in-roles", message: `qualifier reads as an amount: ${q}` });
      });
    });
    d.roles.forEach((r, j) => {
      if (d.orgs.every((o) => o.cells[j] === null || o.cells[j] === undefined)) {
        issues.push({ rule: "role-held", message: `no organisation holds the role "${r}"` });
      }
      if (r.length > 16) issues.push({ rule: "cell-length", message: `role label over 16 characters: ${r}` });
    });
    return issues;
  },
  render(h, d) {
    const { x, y } = h.area;
    const R = d.roles.length;
    const lineH = (pt: number) => (pt * 1.22) / 72;
    const lines = (text: string, pt: number, w: number, bold = false) => wrapLines(text, pt, Math.max(0.2, w), bold);
    // Organisation names have no length cap: the column is sized to the longest (capped) and names wrap.
    const labelW = Math.min(2.7, Math.max(1.7, ...d.orgs.map((o) => archivoWidth(o.label, TYPE.label) + 0.2)));
    const roleW = (h.area.w - labelW) / R;
    const dia = 0.17;
    const markInset = 0.06;
    const textInset = markInset + dia + 0.09;
    const headLines = Math.max(...d.roles.map((r) => lines(r, HEAD_CELL.fontSize, roleW - markInset - 0.04, true)));
    const headH = Math.max(0.42, headLines * lineH(HEAD_CELL.fontSize) + 0.12);
    // Three densities, tried in order: 12 pt names with the key; 11 pt names with the key; and, for
    // eight long-named organisations, tight 11 pt rows without the key line (the head and the
    // subtitle still say what a mark is). Type never goes below the 11 pt dense-cell floor.
    const tiers = [
      { pt: TYPE.label, pad: 0.18, footH: 0.44, keyH: 0.42 },
      { pt: TYPE.dense, pad: 0.12, footH: 0.38, keyH: 0.38 },
      { pt: TYPE.dense, pad: 0.08, footH: 0.32, keyH: 0 },
    ];
    const needAt = (t: (typeof tiers)[number]) => d.orgs.map((o) => Math.max(
      lines(o.label, t.pt, labelW - 0.12) * lineH(t.pt),
      ...o.cells.map((c) => (c?.qualifier ? lines(c.qualifier, TYPE.axis, roleW - textInset - 0.04) * lineH(TYPE.axis) : 0)),
    ) + t.pad);
    const availAt = (t: (typeof tiers)[number]) => h.area.h - headH - t.footH - t.keyH;
    const tier = tiers.find((t) => needAt(t).reduce((a, b) => a + b, 0) <= availAt(t)) ?? tiers[tiers.length - 1];
    const labelPt = tier.pt;
    const footH = tier.footH;
    const showKey = tier.keyH > 0;
    const need = needAt(tier);
    const avail = availAt(tier);
    // Spare height raises the shortest rows first (a water level), never above 0.56 in.
    const level = (() => {
      const sum = (lv: number) => need.reduce((a, v) => a + Math.max(v, lv), 0);
      if (sum(0.56) <= avail) return 0.56;
      let lo = 0;
      let hi = 0.56;
      for (let k = 0; k < 40; k++) {
        const mid = (lo + hi) / 2;
        if (sum(mid) > avail) hi = mid;
        else lo = mid;
      }
      return lo;
    })();
    const rowHs = need.map((v) => Math.max(v, level));
    const total = { type: "solid", pt: 0.75, color: C.borderStrong };
    const none = { type: "none" };
    const rows: TableCell[][] = [
      [
        { text: "Organisation", options: { ...HEAD_CELL, align: "left", margin: [0.04, 0.08, 0.08, 0] } },
        ...d.roles.map((r): TableCell => ({ text: r, options: { ...HEAD_CELL, align: "left", margin: [0.04, 0.04, 0.08, markInset] } })),
      ],
      ...d.orgs.map((o): TableCell[] => [
        { text: o.label, options: { fontSize: labelPt, color: C.ink, valign: "middle", fill: { color: C.paper }, margin: [0.03, 0.12, 0.03, 0], border: ROW_RULE } },
        ...o.cells.map((c): TableCell => ({
          text: c?.qualifier ?? "",
          options: {
            fontSize: TYPE.axis, color: C.muted, valign: "middle", align: "left", margin: [0.03, 0.04, 0.03, textInset],
            fill: { color: C.paper }, border: ROW_RULE,
          },
        })),
      ]),
      [
        { text: "Organisations in role", options: { fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle", fill: { color: C.paper }, margin: [0.04, 0.08, 0.04, 0], border: [total, none, none, none] } },
        ...d.roles.map((_, j): TableCell => ({
          text: fmt(d.orgs.filter((o) => o.cells[j]).length),
          options: { fontSize: TYPE.value, bold: true, color: C.ink, align: "left", valign: "middle", fill: { color: C.paper }, margin: [0.04, 0.04, 0.04, markInset], border: [total, none, none, none] },
        })),
      ],
    ];
    h.table("role-table", rows, {
      x, y, w: labelW + roleW * R, colW: [labelW, ...d.roles.map(() => roleW)],
      rowH: [headH, ...rowHs, footH], fontSize: TYPE.label,
    });
    let ry = y + headH;
    d.orgs.forEach((o, i) => {
      o.cells.forEach((c, j) => {
        if (!c) return;
        h.shape(`role-mark-${i + 1}-${j + 1}`, "data", h.shapes.ellipse, {
          x: x + labelW + roleW * j + markInset, y: ry + rowHs[i] / 2 - dia / 2, w: dia, h: dia,
          fill: { color: MARK.base }, line: { color: MARK.base, width: 0.75 },
        });
      });
      ry += rowHs[i];
    });
    if (!showKey) return;
    const ky = ry + footH + 0.12;
    h.shape("role-key-mark", "legend", h.shapes.ellipse, { x, y: ky + 0.13 - dia / 2, w: dia, h: dia, fill: { color: MARK.base }, line: { color: MARK.base, width: 0.75 } });
    h.text("role-key-label", "legend", "Holds the role in the source set; text beside the mark qualifies it. No amounts are shown.", {
      x: x + dia + 0.1, y: ky, w: h.area.w - dia - 0.1, h: 0.26, fontSize: TYPE.dense, color: C.muted, valign: "middle",
    });
  },
};
