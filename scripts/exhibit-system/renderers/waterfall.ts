// E1 waterfall — start, signed movements, end; reconciles exactly.
// Native stacked bar: an unfilled helper series floats each movement.
import { arr, num, obj, optNum, str } from "../contract";
import { maxItems, nonNegative, reconciles, uniqueLabels } from "../integrity";
import { C, chartDefaults, fmt, hairline, MARK, textWidth, TYPE } from "../primitives";
import type { Renderer } from "../types";

export interface WaterfallData {
  unit: string;
  dp: number;
  start: { label: string; value: number };
  steps: { label: string; delta: number }[];
  end: { label: string; value: number };
}

export const waterfall: Renderer<WaterfallData> = {
  id: "waterfall",
  parse(d) {
    const o = obj(d, "data");
    const s = obj(o.start, "data.start");
    const e = obj(o.end, "data.end");
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      start: { label: str(s.label, "data.start.label"), value: num(s.value, "data.start.value") },
      steps: arr(o.steps, "data.steps").map((x, i) => {
        const r = obj(x, `data.steps[${i}]`);
        return { label: str(r.label, `data.steps[${i}].label`), delta: num(r.delta, `data.steps[${i}].delta`) };
      }),
      end: { label: str(e.label, "data.end.label"), value: num(e.value, "data.end.value") },
    };
  },
  check(d) {
    // Running level must stay non-negative so floats sit above the zero baseline.
    const levels: number[] = [d.start.value];
    let run = d.start.value;
    for (const s of d.steps) {
      run += s.delta;
      levels.push(run);
    }
    return [
      ...reconciles(d.start.value, d.steps.map((s) => s.delta), d.end.value),
      ...nonNegative([d.start.value, d.end.value, ...levels], "bridge-levels-nonnegative"),
      ...maxItems(d.steps.length, 8, "movements"),
      ...uniqueLabels([d.start.label, ...d.steps.map((s) => s.label), d.end.label]),
    ];
  },
  render(h, d) {
    const labels = [d.start.label, ...d.steps.map((s) => s.label), d.end.label];
    const n = labels.length;
    // Series: unfilled float, opening level, closing level, rises, falls. Levels are graphite (the
    // closing level darker, because it is the result); only the movements carry the signed colours.
    const helper: number[] = [0];
    const opening: number[] = [d.start.value];
    const closing: number[] = [0];
    const up: number[] = [0];
    const down: number[] = [0];
    /** Level after each column, and the top and bottom of each drawn bar. */
    const after: number[] = [d.start.value];
    const tops: number[] = [d.start.value];
    const bottoms: number[] = [0];
    let run = d.start.value;
    for (const s of d.steps) {
      const next = run + s.delta;
      helper.push(Math.min(run, next));
      opening.push(0);
      closing.push(0);
      up.push(s.delta > 0 ? s.delta : 0);
      down.push(s.delta < 0 ? -s.delta : 0);
      after.push(next);
      tops.push(Math.max(run, next));
      bottoms.push(Math.min(run, next));
      run = next;
    }
    helper.push(0);
    opening.push(0);
    closing.push(d.end.value);
    up.push(0);
    down.push(0);
    after.push(d.end.value);
    tops.push(d.end.value);
    bottoms.push(0);

    // Composition: unit note, label headroom, plot, category band. The plot is pinned with a manual
    // layout so the connectors and value labels can be placed from the same geometry as the bars.
    const a = h.area;
    const catPt = n > 7 ? TYPE.axis : TYPE.label;
    const cw = a.w / n;
    // Category labels take nearly the full column pitch so a long single word (for example "Reclassification,") never breaks.
    const catW = cw - 0.04;
    const catLines = Math.min(6, Math.max(...labels.map((l) => wrapLines(l, catPt, catW - 0.2))));
    const catBand = 0.14 + catLines * (catPt / 72) * 1.22;
    const plotBottom = a.y + a.h - catBand;
    const max = Math.max(...tops, 1e-9);
    // Headroom: the plot starts as high as it can while every column's label stack (value; on the
    // closing column the figure and the net line) still clears the unit note.
    const stack = (i: number) => (i === n - 1 ? 0.74 : i > 0 && d.steps[i - 1].delta < 0 ? 0.06 : 0.36);
    const plotTop = Math.max(
      a.y + 0.4,
      ...tops.map((t, i) => (t > 0 ? (a.y + 0.3 + stack(i) - (1 - t / max) * plotBottom) / (t / max) : a.y)),
    );
    const plotH = plotBottom - plotTop;
    const GAP = 0.56;
    const bw = cw / (1 + GAP);
    const yAt = (v: number) => plotBottom - (v / max) * plotH;
    const barX = (i: number) => a.x + i * cw + (cw - bw) / 2;

    h.chart(
      "bridge",
      h.charts.bar,
      [
        { name: "helper: float offset (keep)", labels, values: helper },
        { name: "Opening level", labels, values: opening },
        { name: "Closing level", labels, values: closing },
        { name: "Increase", labels, values: up },
        { name: "Decrease", labels, values: down },
      ],
      chartDefaults(a, {
        barDir: "col",
        barGrouping: "stacked",
        barOverlapPct: 100,
        barGapWidthPct: GAP * 100,
        valAxisHidden: true,
        valAxisMinVal: 0,
        valAxisMaxVal: max,
        layout: { x: 0, y: (plotTop - a.y) / a.h, w: 1, h: plotH / a.h },
        chartColors: ["transparent", MARK.base, C.neutralDark, MARK.positive, MARK.negative],
        // Category names are drawn as wrapped text below: native tick labels rotate and truncate
        // when they run long, which also moves the plot away from the pinned geometry.
        catAxisLabelPos: "none",
        catAxisLabelFontSize: catPt,
        altText: `Waterfall bridge, ${d.unit}`,
      }),
      true,
    );

    labels.forEach((l, i) => {
      const level = i === 0 || i === n - 1;
      h.text(`category-${i}`, "axis", l, {
        x: a.x + i * cw + (cw - catW) / 2, y: plotBottom + 0.07, w: catW, h: catBand - 0.07,
        fontSize: catPt, color: level ? C.ink : C.muted, bold: i === n - 1, align: "center", valign: "top", margin: 0,
      });
    });

    // Connectors carry the running level from one column to the next.
    for (let i = 0; i < n - 1; i++) {
      hairline(h, `connector-${i}`, "axis", barX(i) + bw, yAt(after[i]) - 0.006, cw - bw, C.borderStrong);
    }

    // Direct labels: levels above their columns, rises above the float, falls beneath it.
    const values = [d.start.value, ...d.steps.map((s) => s.delta), d.end.value];
    values.forEach((v, i) => {
      const movement = i > 0 && i < n - 1;
      const result = i === n - 1;
      const fall = movement && v < 0;
      const below = fall && yAt(bottoms[i]) + 0.34 <= plotBottom;
      const boxH = result ? 0.38 : 0.28;
      h.text(`value-${i}`, "label", fmt(v, d.dp, { sign: movement }), {
        x: a.x + i * cw, y: below ? yAt(bottoms[i]) + 0.04 : yAt(tops[i]) - boxH - 0.04, w: cw, h: boxH,
        fontSize: result ? TYPE.figure : TYPE.value, bold: !movement, align: "center", valign: below ? "top" : "bottom",
        color: fall ? MARK.negative : C.ink,
      });
    });
    // The net movement, stated once above the closing figure: the bridge's own summary line.
    const net = d.end.value - d.start.value;
    h.text("net-change", "annot", `Net ${fmt(net, d.dp, { sign: true })}`, {
      x: a.x + (n - 1) * cw, y: yAt(d.end.value) - 0.66, w: cw, h: 0.24,
      fontSize: TYPE.axis, color: net < 0 ? MARK.negative : C.muted, align: "center", valign: "bottom",
    });
    h.text("unit", "axis", d.unit, {
      x: a.x, y: a.y, w: 6, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });
  },
};

/** Estimated line count of `text` at `pt` wrapped to `w` inches (greedy by word; a long word takes its own lines). */
function wrapLines(text: string, pt: number, w: number, bold = false): number {
  let lines = 1;
  let cur = 0;
  const space = textWidth(" ", pt, bold);
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const ww = textWidth(word, pt, bold) * 1.08;
    if (cur > 0 && cur + space + ww > w) {
      lines += 1;
      cur = 0;
    }
    if (ww > w) {
      lines += Math.ceil(ww / w) - 1;
      cur = ww % w;
    } else {
      cur += (cur > 0 ? space : 0) + ww;
    }
  }
  return lines;
}
