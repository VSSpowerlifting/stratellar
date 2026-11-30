// J4 conversion-flow — a quantified stepwise conversion. Rectangle height is
// proportional to the quantity on one zero-based scale; each gap carries the step's
// output and stacks its loss on top, so the silhouette steps down at every loss
// and each step must reconcile (in = out + loss).
// The quantified alternative to an unquantified Sankey. Native shapes on a
// computed scale; values are NOT data-bound.
import { arr, num, obj, str } from "../contract";
import { maxItems, minItems, nonNegative, reconciles, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, fmt, textWidth } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

/** Greedy word-wrap line count with the shared width estimate (local helper; see shared_helper_requests). */
function wrapLines(text: string, pt: number, w: number, bold = false): number {
  let lines = 1;
  let cur = 0;
  const space = textWidth(" ", pt, bold);
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const ww = textWidth(word, pt, bold);
    if (cur > 0 && cur + space + ww > w) {
      lines += 1;
      cur = ww;
    } else {
      cur += (cur > 0 ? space : 0) + ww;
    }
  }
  return lines;
}

/** Carried band: a pale tint that reads as continuity without adding a second grey mass. */
const CARRY = C.border;

export interface ConversionFlowData {
  unit: string;
  dp: number;
  input: { label: string; value: number };
  steps: { process: string; label: string; out: number; loss: number }[];
}

export const conversionFlow: Renderer<ConversionFlowData> = {
  id: "conversion-flow",
  parse(d) {
    const o = obj(d, "data");
    const inp = obj(o.input, "data.input");
    return {
      unit: str(o.unit, "data.unit"),
      dp: o.dp === undefined ? 0 : num(o.dp, "data.dp"),
      input: { label: str(inp.label, "data.input.label"), value: num(inp.value, "data.input.value") },
      steps: arr(o.steps, "data.steps").map((x, i) => {
        const r = obj(x, `data.steps[${i}]`);
        return {
          process: str(r.process, `data.steps[${i}].process`),
          label: str(r.label, `data.steps[${i}].label`),
          out: num(r.out, `data.steps[${i}].out`),
          loss: num(r.loss, `data.steps[${i}].loss`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.steps.length, 2, "steps"),
      ...maxItems(d.steps.length, 5, "steps"),
      ...uniqueLabels([d.input.label, ...d.steps.map((s) => s.label)], "stage labels"),
      ...nonNegative([d.input.value, ...d.steps.flatMap((s) => [s.out, s.loss])]),
    ];
    let prev = d.input.value;
    d.steps.forEach((s, i) => {
      for (const r of reconciles(s.out, [s.loss], prev)) {
        issues.push({ rule: r.rule, message: `step ${i + 1} (${s.process}): ${r.message.replace(/^start/, "output")}` });
      }
      prev = s.out;
    });
    return issues;
  },
  render(h, d) {
    const A = h.area;
    const cols = d.steps.length + 1;
    // Gaps about 1.35 column widths: room for the loss label and process name without the
    // columns becoming heavy blocks. Few steps widen the columns only up to 1.5 in.
    const colW = Math.min(1.5, A.w / (cols + 1.35 * (cols - 1)));
    const gap = (A.w - cols * colW) / (cols - 1);
    const colX = (i: number) => A.x + i * (colW + gap);
    const qty = [d.input.value, ...d.steps.map((s) => s.out)];
    const names = [d.input.label, ...d.steps.map((s) => s.label)];
    const last = qty.length - 1;
    const lines = wrapLines;

    // Rows: loss and value labels above the silhouette, product and process names on one
    // row beneath the baseline, unit note last.
    const pctText = (i: number) => {
      const pct = qty[i] > 0 ? (d.steps[i].loss / qty[i]) * 100 : 0;
      // A real but tiny loss never prints as 0.0%.
      return pct > 0 && pct < 0.05 ? "<0.1% of step input" : `${fmt(pct, 1)}% of step input`;
    };
    const lossLines = Math.max(...d.steps.map((_, i) => lines(pctText(i), TYPE.axis, gap - 0.1)));
    const lossH = 0.24 + lossLines * 0.19;
    const topH = Math.max(lossH, 0.36);
    const nameLines = Math.max(
      ...names.map((t) => lines(t, TYPE.label, colW + 0.1, true)),
      ...d.steps.map((s) => lines(s.process, TYPE.axis, gap - 0.12)),
    );
    const rowH = 0.06 + nameLines * 0.2;
    const unitH = 0.24;
    const plotTop = A.y + topH + 0.04;
    const baseline = A.y + A.h - unitH - 0.08 - rowH;
    const k = d.input.value > 0 ? (baseline - plotTop) / d.input.value : 0;
    const yOf = (v: number) => baseline - v * k;

    // Each gap carries the step's output as a pale band; the step's loss sits on top of it
    // as an outlined hematite block, so the silhouette steps down at every loss.
    d.steps.forEach((s, i) => {
      const x = colX(i) + colW;
      const outTop = yOf(s.out);
      const inTop = yOf(qty[i]);
      if (baseline - outTop > 0.005) {
        h.shape(`carry-band-${i}`, "data", h.shapes.rect, {
          x, y: outTop, w: gap, h: baseline - outTop, fill: { color: CARRY }, line: { color: CARRY, width: 0 },
        });
      }
      if (s.loss > 0) {
        h.shape(`loss-stub-${i}`, "data", h.shapes.rect, {
          x, y: inTop, w: gap, h: Math.max(outTop - inTop, 0.001),
          fill: { color: MARK.negativeSoft }, line: { color: MARK.negative, width: 0.75 },
        });
      }
      h.text(`loss-label-${i}`, "label", [
        { text: fmt(-s.loss, d.dp), options: { bold: true, fontSize: TYPE.value, color: MARK.negative, breakLine: true } },
        { text: pctText(i), options: { fontSize: TYPE.axis, color: C.muted } },
      ], { x: x + 0.05, y: inTop - lossH - 0.03, w: gap - 0.1, h: lossH, align: "center", valign: "bottom" });
      h.text(`process-${i}`, "label", s.process, {
        x: x + 0.06, y: baseline + 0.08, w: gap - 0.12, h: rowH, fontSize: TYPE.axis, color: C.muted,
        align: "center", valign: "top",
      });
    });

    qty.forEach((v, i) => {
      const hot = i === last;
      const top = yOf(v);
      if (baseline - top > 0.005) {
        h.shape(`column-${i}`, "data", h.shapes.rect, {
          x: colX(i), y: top, w: colW, h: baseline - top,
          fill: { color: hot ? MARK.focus : MARK.base }, line: { color: hot ? MARK.focus : MARK.base, width: 0 },
        });
      }
      const vh = hot ? 0.36 : 0.28;
      h.text(`column-value-${i}`, "label", fmt(v, d.dp), {
        x: colX(i) - 0.1, y: top - vh - 0.03, w: colW + 0.2, h: vh, fontSize: hot ? TYPE.figure : TYPE.value,
        bold: hot || i === 0, color: hot ? MARK.focus : C.ink, align: "center", valign: "bottom",
      });
      h.text(`column-label-${i}`, "label", names[i], {
        x: colX(i) - 0.05, y: baseline + 0.08, w: colW + 0.1, h: rowH, fontSize: TYPE.label, bold: true,
        color: hot ? MARK.focus : C.ink, align: "center", valign: "top",
      });
    });
    h.line("baseline-zero", "axis", { x: A.x, y: baseline, w: A.w, h: 0, line: { color: C.borderStrong, width: 0.75 } });
    h.text("unit", "axis", `${d.unit} · heights from zero on one scale · each step: input = output + loss, with the loss share of that step's input`, {
      x: A.x, y: A.y + A.h - unitH, w: A.w, h: unitH, fontSize: TYPE.axis, color: C.faint, align: "left", valign: "bottom",
    });
  },
};
