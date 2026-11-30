// F2 sensitivity-grid — two-way sensitivity of a model output as a native table.
// Rows = values of driver A, columns = values of driver B, cells = model output,
// positive results shaded on the malachite ramp, negative results set as hematite figures
// on unshaded cells; the base case is outlined.
import { arr, num, obj, optNum, str, strList } from "../contract";
import { maxItems, minItems, sameLength, uniqueLabels } from "../integrity";
import { contrastRatio } from "../../publication/tokens";
import { C, fmt, HEAD_CELL, legendItem, MARK, rampAt, textWidth, TYPE } from "../primitives";
import type { IntegrityIssue, Renderer, TableCell } from "../types";

export interface SensitivityGridData {
  /** Output measure and unit, labelled as model output. */
  unit: string;
  dp: number;
  rowDriver: { name: string; values: string[] };
  colDriver: { name: string; values: string[] };
  /** cells[r][c] is the output at rowDriver.values[r] and colDriver.values[c]. */
  cells: number[][];
  base: { row: string; col: string };
}

/** Each cell takes graphite or plate text, whichever contrasts more with its fill. */
const textOn = (fill: string): string => (contrastRatio(C.ink, fill) >= contrastRatio(C.plate, fill) ? C.ink : C.plate);

/**
 * Cell fill. Positive results take the malachite ramp from step 1 to step 3, scaled to the grid's
 * largest positive result, so graphite text holds at 7:1 or more on every cell. The publication
 * tokens have no hematite ramp, so a negative result is not shaded by size: it sits on an
 * unshaded chalk cell, edged in the strong border so it reads as a cell, and its figure is set in
 * hematite with a true minus sign. Zero takes the first ramp step, the swatch the key labels "0".
 */
const POS_FROM = 0;
const POS_TO = 2;
function cellFill(v: number, maxPos: number): string {
  if (v < 0) return C.chalk;
  if (v === 0 || !(maxPos > 0)) return rampAt(POS_FROM);
  return rampAt(POS_FROM + (POS_TO - POS_FROM) * Math.min(1, v / maxPos));
}

export const sensitivityGrid: Renderer<SensitivityGridData> = {
  id: "sensitivity-grid",
  parse(d) {
    const o = obj(d, "data");
    const rd = obj(o.rowDriver, "data.rowDriver");
    const cd = obj(o.colDriver, "data.colDriver");
    const b = obj(o.base, "data.base");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      rowDriver: { name: str(rd.name, "data.rowDriver.name"), values: strList(rd.values, "data.rowDriver.values") },
      colDriver: { name: str(cd.name, "data.colDriver.name"), values: strList(cd.values, "data.colDriver.values") },
      cells: arr(o.cells, "data.cells").map((r, i) =>
        arr(r, `data.cells[${i}]`).map((v, j) => num(v, `data.cells[${i}][${j}]`)),
      ),
      base: { row: str(b.row, "data.base.row"), col: str(b.col, "data.base.col") },
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.rowDriver.values.length, 3, "row values"),
      ...maxItems(d.rowDriver.values.length, 7, "row values"),
      ...minItems(d.colDriver.values.length, 3, "column values"),
      ...maxItems(d.colDriver.values.length, 7, "column values"),
      ...uniqueLabels(d.rowDriver.values, "row values"),
      ...uniqueLabels(d.colDriver.values, "column values"),
      ...sameLength(d.cells, d.rowDriver.values, "grid rows vs row values"),
      ...d.cells.flatMap((r, i) => sameLength(r, d.colDriver.values, `grid row ${i} vs column values`)),
    ];
    if (!d.rowDriver.values.includes(d.base.row) || !d.colDriver.values.includes(d.base.col)) {
      issues.push({ rule: "base-in-grid", message: `base case (${d.base.row}, ${d.base.col}) is not a cell of the grid` });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const R = d.rowDriver.values.length;
    const K = d.colDriver.values.length;
    const all = d.cells.flat();
    const lo = Math.min(...all);
    const hi = Math.max(...all);
    const maxPos = Math.max(0, hi);
    const br = d.rowDriver.values.indexOf(d.base.row);
    const bc = d.colDriver.values.indexOf(d.base.col);

    h.text("unit", "axis", d.unit, { x: a.x, y: a.y, w: 4.5, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle" });
    // Model-output qualifier: the fixture pins its wording; it is set quietly behind a short ochre caution rule.
    const tag = "Model output — illustrative";
    const tagEst = textWidth(tag, TYPE.axis);
    const tagW = tagEst * 1.1 + 0.1;
    h.shape("model-tag-rule", "annot", h.shapes.rect, {
      x: a.x + a.w - tagEst * 1.02 - 0.36, y: a.y + 0.12, w: 0.24, h: 0.02, fill: { color: MARK.caution }, line: { color: MARK.caution, width: 0 },
    });
    h.text("model-tag", "annot", tag, {
      x: a.x + a.w - tagW, y: a.y, w: tagW, h: 0.26, fontSize: TYPE.axis, color: C.muted, align: "right", valign: "middle",
    });

    // Geometry: the label column holds the row driver's name on one line where it can (long names wrap
    // in the two-line head) and the row values right-aligned against the grid; the grid takes the rest.
    const labelW = Math.min(2.6, Math.max(1.3,
      textWidth(d.rowDriver.name, HEAD_CELL.fontSize, true) + 0.16,
      ...d.rowDriver.values.map((v) => textWidth(v, TYPE.label, true) * 1.1 + 0.3),
    ));
    const cellW = (a.w - labelW) / K;
    const tableTop = a.y + 0.4;
    const keyBand = 0.5;
    const headHs = [0.3, 0.46];
    const rowH = Math.min(0.6, (a.h - 0.4 - headHs[0] - headHs[1] - keyBand) / R);
    const numW = Math.max(...all.map((v) => textWidth(fmt(v, d.dp), TYPE.value, true))) + 0.06;
    const pad = Math.max(0.06, (cellW - numW) / 2);

    // Edges are resolved once per shared side so both neighbouring cells state the same border:
    // the base-case outline, else a plaster gap that separates the cells without a drawn grid.
    // A chalk (negative) cell barely differs from the plaster gap, so its sides take the strong border.
    const GAP = { type: "solid", pt: 1.5, color: C.paper };
    const NEG = { type: "solid", pt: 0.75, color: C.borderStrong };
    const BASE = { type: "solid", pt: 2, color: C.ink };
    const HEAD = { type: "solid", pt: 1, color: C.neutralDark };
    const NONE = { type: "none" };
    const negAt = (i: number, j: number) => i >= 0 && i < R && j >= 0 && j < K && d.cells[i][j] < 0;
    const edge = (i: number, j: number, i2: number, j2: number) => {
      if ((i === br && j === bc) || (i2 === br && j2 === bc)) return BASE;
      if (i2 < 0) return HEAD;
      if (negAt(i, j) || negAt(i2, j2)) return NEG;
      return GAP;
    };

    const rows: TableCell[][] = [];
    rows.push([
      { text: "", options: { fill: { color: C.paper }, border: NONE } },
      { text: d.colDriver.name, options: { ...HEAD_CELL, colspan: K, align: "center", border: NONE } },
    ]);
    rows.push([
      { text: d.rowDriver.name, options: { ...HEAD_CELL, align: "left" } },
      ...d.colDriver.values.map((v, j): TableCell => ({
        text: v,
        options: { ...HEAD_CELL, fontSize: TYPE.label, color: j === bc ? C.ink : C.muted, align: "right", margin: [0, pad, 0.05, 0] },
      })),
    ]);
    d.cells.forEach((r, i) => {
      rows.push([
        {
          text: d.rowDriver.values[i],
          options: {
            fontSize: TYPE.label, bold: i === br, color: i === br ? C.ink : C.muted, align: "right", valign: "middle", fill: { color: C.paper },
            margin: [0, 0.16, 0, 0],
            border: [i === 0 ? HEAD : NONE, NONE, NONE, NONE],
          },
        },
        ...r.map((v, j): TableCell => {
          const isBase = i === br && j === bc;
          const fill = cellFill(v, maxPos);
          // Sign is carried by the minus sign and the hematite figure; the unshaded cell repeats it.
          const color = v < 0 && contrastRatio(C.negative, fill) >= 4.5 ? C.negative : textOn(fill);
          return {
            text: fmt(v, d.dp),
            options: {
              fontSize: TYPE.value,
              bold: isBase,
              color,
              align: "right",
              valign: "middle",
              fill: { color: fill },
              margin: [0, pad, 0, 0],
              border: [edge(i, j, i - 1, j), edge(i, j, i, j + 1), edge(i, j, i + 1, j), edge(i, j, i, j - 1)],
            },
          };
        }),
      ]);
    });
    h.table("sensitivity-table", rows, {
      x: a.x, y: tableTop, w: a.w,
      colW: [labelW, ...Array.from({ length: K }, () => cellW)],
      rowH: [...headHs, ...Array.from({ length: R }, () => rowH)],
      margin: [0, 0.08, 0, 0],
    });

    // Key, directly under the grid: the unshaded negative cell, the positive ramp with its end values, then the base-case outline.
    const keyY = tableTop + headHs[0] + headHs[1] + rowH * R + 0.18;
    const kw = 0.22;
    const steps = 3;
    let kx = a.x;
    const keyText = (name: string, text: string) => {
      const w = textWidth(text, TYPE.dense) * 1.1 + 0.1;
      h.text(name, "legend", text, { x: kx, y: keyY, w, h: 0.26, fontSize: TYPE.dense, color: C.muted, align: "center", valign: "middle" });
      kx += w;
    };
    const swatches = (name: string, from: number, to: number) => {
      for (let s2 = 0; s2 < steps; s2++) {
        const v = from + ((to - from) * s2) / (steps - 1);
        h.shape(`${name}-${s2}`, "legend", h.shapes.rect, {
          x: kx + s2 * kw, y: keyY + 0.065, w: kw - 0.02, h: 0.13, fill: { color: cellFill(v, maxPos) }, line: { color: C.paper, width: 0 },
        });
      }
      kx += steps * kw;
    };
    if (lo < 0) {
      h.shape("key-neg", "legend", h.shapes.rect, {
        x: kx, y: keyY + 0.065, w: kw - 0.02, h: 0.13, fill: { color: C.chalk }, line: { color: C.borderStrong, width: 0.75 },
      });
      kx += kw + 0.05;
      const negText = "Below zero";
      const nw = textWidth(negText, TYPE.dense) * 1.1 + 0.1;
      h.text("key-neg-label", "legend", negText, { x: kx, y: keyY, w: nw, h: 0.26, fontSize: TYPE.dense, color: C.negative, valign: "middle" });
      kx += nw + 0.24;
    }
    if (hi > 0) {
      // With negatives the ramp runs from zero, so its first swatch is the zero cell's fill.
      keyText("key-low", lo < 0 ? "0" : fmt(lo, d.dp));
      swatches("key-ramp", lo < 0 ? 0 : lo, hi);
      keyText("key-high", fmt(hi, d.dp));
    } else if (all.some((v) => v === 0)) {
      // No positive result: zero cells still take the first ramp step, keyed on its own.
      h.shape("key-zero", "legend", h.shapes.rect, {
        x: kx, y: keyY + 0.065, w: kw - 0.02, h: 0.13, fill: { color: rampAt(POS_FROM) }, line: { color: C.paper, width: 0 },
      });
      kx += kw + 0.05;
      keyText("key-zero-label", "0");
    }
    legendItem(h, "key-base", kx + 0.3, keyY, `Base case: ${d.base.row}, ${d.base.col}`, { kind: "box", line: C.ink });
  },
};
