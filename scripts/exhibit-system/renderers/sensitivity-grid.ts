// F2 sensitivity-grid — two-way sensitivity of a model output as a native table.
// Rows = values of driver A, columns = values of driver B, cells = model output,
// shaded on one restrained sequential ramp; the base case is outlined.
import { arr, num, obj, optNum, str, strList } from "../contract";
import { maxItems, minItems, sameLength, uniqueLabels } from "../integrity";
import { contrastRatio } from "../../publication/tokens";
import { C, fmt, HEAD_CELL, legendItem, MARK, RAMP, textWidth, TYPE } from "../primitives";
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

/** Cells shade along the single-hue malachite ramp; each cell takes graphite or plate text, whichever contrasts more. */
const textOn = (fill: string): string => (contrastRatio(C.ink, fill) >= contrastRatio(C.plate, fill) ? C.ink : C.plate);

function hex(c: string): [number, number, number] {
  return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
}
/** Restrained ramp: the darkest step stops short of the ramp's end so every cell keeps graphite text and the grid stays light. */
const RAMP_TOP = 2.55;
function shade(t: number): string {
  const x = Math.min(1, Math.max(0, t)) * Math.min(RAMP_TOP, RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x));
  const f = x - i;
  const a = hex(RAMP[i]);
  const b = hex(RAMP[i + 1]);
  return a
    .map((v, k) => Math.round(v + (b[k] - v) * f).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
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
    const br = d.rowDriver.values.indexOf(d.base.row);
    const bc = d.colDriver.values.indexOf(d.base.col);
    const neg = (i: number, j: number) => d.cells[i][j] < 0;

    h.text("unit", "axis", d.unit, { x: a.x, y: a.y, w: 4.5, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle" });
    const tag = "MODEL OUTPUT — illustrative";
    const tagEst = textWidth(tag, TYPE.axis, true);
    const tagW = tagEst * 1.08 + 0.1;
    h.shape("model-tag-rule", "annot", h.shapes.rect, {
      x: a.x + a.w - tagEst * 0.97 - 0.38, y: a.y + 0.12, w: 0.26, h: 0.02, fill: { color: MARK.caution }, line: { color: MARK.caution, width: 0 },
    });
    h.text("model-tag", "annot", tag, {
      x: a.x + a.w - tagW, y: a.y, w: tagW, h: 0.26, fontSize: TYPE.axis, bold: true, color: C.muted, align: "right", valign: "middle",
    });

    // Geometry: label column sized from the row driver's name and values; the grid takes the rest.
    const labelW = Math.min(2.5, Math.max(1.3,
      textWidth(d.rowDriver.name, 11, true) * 0.6 + 0.3,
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
    // base-case outline, then the sign-change boundary, then a plaster gap.
    const GAP = { type: "solid", pt: 1.5, color: C.paper };
    const BASE = { type: "solid", pt: 2, color: C.ink };
    const SIGN = { type: "solid", pt: 1.5, color: MARK.negative };
    const HEAD = { type: "solid", pt: 1, color: C.neutralDark };
    const NONE = { type: "none" };
    const inGrid = (i: number, j: number) => i >= 0 && i < R && j >= 0 && j < K;
    const edge = (i: number, j: number, i2: number, j2: number) => {
      if ((i === br && j === bc) || (i2 === br && j2 === bc)) return BASE;
      if (inGrid(i2, j2) && neg(i, j) !== neg(i2, j2)) return SIGN;
      if (i2 < 0) return HEAD;
      return GAP;
    };
    const anySign = d.cells.some((r, i) => r.some((_, j) => (j + 1 < K && neg(i, j) !== neg(i, j + 1)) || (i + 1 < R && neg(i, j) !== neg(i + 1, j))));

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
            fontSize: TYPE.label, bold: true, color: i === br ? C.ink : C.muted, align: "left", valign: "middle", fill: { color: C.paper },
            border: [i === 0 ? HEAD : NONE, NONE, NONE, NONE],
          },
        },
        ...r.map((v, j): TableCell => {
          const isBase = i === br && j === bc;
          const fill = shade(hi === lo ? 0 : (v - lo) / (hi - lo));
          // Sign is carried by the minus sign and the boundary rule; hematite text reinforces it where it stays legible.
          const color = v < 0 && contrastRatio(MARK.negative, fill) >= 4.5 ? MARK.negative : textOn(fill);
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

    // Key, directly under the grid: the ramp with its end values, the base-case outline and the sign boundary.
    const keyY = tableTop + headHs[0] + headHs[1] + rowH * R + 0.18;
    const steps = 6;
    const kw = 0.24;
    const loW = textWidth(fmt(lo, d.dp), TYPE.dense) + 0.1;
    h.text("key-low", "legend", fmt(lo, d.dp), { x: a.x, y: keyY, w: loW, h: 0.26, fontSize: TYPE.dense, color: C.muted, valign: "middle" });
    for (let s2 = 0; s2 < steps; s2++) {
      h.shape(`key-${s2}`, "legend", h.shapes.rect, {
        x: a.x + loW + s2 * kw, y: keyY + 0.065, w: kw, h: 0.13, fill: { color: shade(s2 / (steps - 1)) }, line: { color: C.paper, width: 0 },
      });
    }
    const hiX = a.x + loW + steps * kw + 0.08;
    const hiW = textWidth(fmt(hi, d.dp), TYPE.dense) + 0.3;
    h.text("key-high", "legend", fmt(hi, d.dp), { x: hiX, y: keyY, w: hiW, h: 0.26, fontSize: TYPE.dense, color: C.muted, valign: "middle" });
    let kx = legendItem(h, "key-base", hiX + hiW + 0.1, keyY, `Base case: ${d.base.row}, ${d.base.col}`, { kind: "box", line: C.ink });
    if (anySign) kx = legendItem(h, "key-sign", kx, keyY, "Result changes sign", { kind: "line", line: MARK.negative });
  },
};
