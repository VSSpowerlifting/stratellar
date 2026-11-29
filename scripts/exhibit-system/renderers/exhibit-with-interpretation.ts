// K4 exhibit-with-interpretation — a compact native table of key figures with
// numbered interpretation notes beside it. Each note cites a table row by its
// row number; check() enforces that every reference resolves.
import { arr, num, obj, optNum, str, strList } from "../contract";
import { maxItems, minItems, uniqueLabels } from "../integrity";
import { C, fmt, hairline, HEAD_CELL, ROW_RULE, TYPE } from "../primitives";
import type { IntegrityIssue, Renderer, TableCell } from "../types";

export interface InterpretationData {
  unit: string;
  dp: number;
  columns: string[];
  rows: { label: string; values: number[] }[];
  notes: { ref: number; text: string }[];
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

export const exhibitWithInterpretation: Renderer<InterpretationData> = {
  id: "exhibit-with-interpretation",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      columns: strList(o.columns, "data.columns"),
      rows: arr(o.rows, "data.rows").map((x, i) => {
        const r = obj(x, `data.rows[${i}]`);
        return {
          label: str(r.label, `data.rows[${i}].label`),
          values: arr(r.values, `data.rows[${i}].values`).map((v, j) => num(v, `data.rows[${i}].values[${j}]`)),
        };
      }),
      notes: arr(o.notes, "data.notes").map((x, i) => {
        const r = obj(x, `data.notes[${i}]`);
        return { ref: num(r.ref, `data.notes[${i}].ref`), text: str(r.text, `data.notes[${i}].text`) };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.rows.length, 2, "table rows"),
      ...maxItems(d.rows.length, 6, "table rows"),
      ...maxItems(d.columns.length, 2, "value columns (the row-number and label columns make four)"),
      ...minItems(d.notes.length, 2, "interpretation notes"),
      ...maxItems(d.notes.length, 4, "interpretation notes"),
      ...uniqueLabels(d.rows.map((r) => r.label), "row labels"),
    ];
    d.rows.forEach((r) => {
      if (r.values.length !== d.columns.length) {
        issues.push({ rule: "aligned-series", message: `${r.label}: ${r.values.length} values for ${d.columns.length} columns` });
      }
      if (r.label.length > 26) issues.push({ rule: "cell-length", message: `row label over 26 characters: ${r.label}` });
    });
    d.notes.forEach((n) => {
      if (!Number.isInteger(n.ref) || n.ref < 1 || n.ref > d.rows.length) {
        issues.push({ rule: "reference-resolves", message: `note cites row ${n.ref}; the table has rows 1 to ${d.rows.length}` });
      }
      if (n.text.length > 130) issues.push({ rule: "cell-length", message: `note over 130 characters: ${n.text.slice(0, 30)}…` });
    });
    const refs = d.notes.map((n) => n.ref);
    if (new Set(refs).size !== refs.length) {
      issues.push({ rule: "reference-resolves", message: "two notes cite the same row; merge them" });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const { x, y } = a;
    const lineH = (pt: number) => (pt * 1.22) / 72;
    const lines = (text: string, pt: number, cw: number) => wrapLines(text, pt, Math.max(0.2, cw));
    const cited = new Set(d.notes.map((n) => n.ref));
    const vals = d.rows.flatMap((r) => r.values.map((v) => fmt(v, d.dp)));
    const numW = 0.46;
    const labW = Math.min(2.8, Math.max(1.9, ...d.rows.map((r) => archivoWidth(r.label, TYPE.label) + 0.24)));
    const valW = Math.max(1.3, ...d.columns.map((c) => archivoWidth(c, HEAD_CELL.fontSize, true) + 0.26), ...vals.map((v) => archivoWidth(v, TYPE.value) + 0.3));
    const tableW = numW + labW + valW * d.columns.length;
    const headH = 0.46;
    const unitH = 0.36;
    const rowH = Math.max(0.4, Math.min(0.68, (a.h - headH - unitH) / d.rows.length));
    const hdr = (text: string, align: "left" | "center" | "right"): TableCell => ({
      text, options: { ...HEAD_CELL, align, margin: [0.04, align === "right" ? 0.1 : 0.06, 0.08, align === "left" ? 0.06 : 0] },
    });
    const rows: TableCell[][] = [
      [hdr("#", "left"), hdr("Item", "left"), ...d.columns.map((c) => hdr(c, "right"))],
      ...d.rows.map((r, i): TableCell[] => {
        const fill = { color: C.paper };
        const isCited = cited.has(i + 1);
        return [
          {
            text: String(i + 1),
            options: { fontSize: TYPE.axis, bold: isCited, color: isCited ? C.ink : C.faint, align: "left", valign: "middle", fill, margin: [0, 0.04, 0, 0.06], border: ROW_RULE },
          },
          { text: r.label, options: { fontSize: TYPE.label, color: C.ink, valign: "middle", fill, margin: [0, 0.08, 0, 0.06], border: ROW_RULE } },
          ...r.values.map((v): TableCell => ({
            text: fmt(v, d.dp), options: { fontSize: TYPE.value, color: C.ink, align: "right", valign: "middle", fill, margin: [0, 0.1, 0, 0], border: ROW_RULE },
          })),
        ];
      }),
    ];
    h.table("figures-table", rows, {
      x, y, w: tableW, colW: [numW, labW, ...d.columns.map(() => valW)], rowH: [headH, ...d.rows.map(() => rowH)], fontSize: TYPE.label,
    });
    h.text("table-unit", "label", d.unit, {
      x, y: y + headH + rowH * d.rows.length + 0.08, w: tableW, h: 0.26, fontSize: TYPE.axis, color: C.muted, valign: "middle",
    });

    // Interpretation notes. The heading shares the table's head band and head rule, so table and
    // notes read as one composition; each note then stands level with the row it cites, pushed
    // down only where an earlier note would collide and pulled up where the area ends.
    const bx = x + tableW + 0.5;
    const bw = a.x + a.w - bx;
    if (!h.plain) {
      h.text("reading-heading", "annot", "READING THE TABLE", {
        x: bx, y, w: bw, h: headH - 0.08, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "bottom",
      });
      hairline(h, "reading-rule", "annot", bx, y + headH - 0.006, bw, C.neutralDark);
    }
    const badge = 0.3;
    const textX = bx + badge + 0.16;
    const textW = a.x + a.w - textX;
    const zoneTop = y + headH + 0.08;
    const zoneBottom = a.y + a.h;
    // Placed in row order (notes may be listed in any order; each cites a different row).
    const order = [...d.notes.keys()].sort((p, q) => d.notes[p].ref - d.notes[q].ref);
    const layout = (pt: number, gap: number) => {
      const hs: number[] = [];
      const ys: number[] = [];
      order.forEach((k) => {
        hs[k] = lines(d.notes[k].text, pt, textW) * lineH(pt) + 0.04;
        ys[k] = y + headH + rowH * (d.notes[k].ref - 0.5) - lineH(pt) / 2;
      });
      order.forEach((k, i) => {
        const prev = order[i - 1];
        ys[k] = Math.max(ys[k], i === 0 ? zoneTop : ys[prev] + hs[prev] + gap);
      });
      let limit = zoneBottom;
      [...order].reverse().forEach((k) => {
        ys[k] = Math.min(ys[k], limit - hs[k]);
        limit = ys[k] - gap;
      });
      return { pt, hs, ys, fits: ys[order[0]] >= zoneTop - 1e-6 };
    };
    // Notes are read as interpretation (15 pt); a long or crowded set steps down to the 13 pt value size.
    // Four long notes then close their gaps before anything is stacked.
    let L = layout(TYPE.body, 0.14);
    if (!L.fits) L = layout(TYPE.value, 0.14);
    if (!L.fits) L = layout(TYPE.value, 0.06);
    if (!L.fits) {
      // Still too tall: stack from the top of the zone.
      let cy = zoneTop;
      order.forEach((k) => { L.ys[k] = cy; cy += L.hs[k] + 0.06; });
    }
    d.notes.forEach((n, i) => {
      const ny = L.ys[i];
      const cy = ny + lineH(L.pt) / 2;
      h.text(`note-ref-${i + 1}`, "annot", String(n.ref), {
        x: bx, y: cy - badge / 2, w: badge, h: badge, shape: h.shapes.ellipse, fill: { color: C.paper },
        line: { color: C.neutralDark, width: 0.75 }, fontSize: TYPE.axis, bold: true, color: C.ink, align: "center", valign: "middle",
      });
      h.text(`note-text-${i + 1}`, "annot", n.text, {
        x: textX, y: ny, w: textW, h: L.hs[i], fontSize: L.pt, color: C.ink, valign: "top", lineSpacingMultiple: 1.0,
      });
    });
  },
};
