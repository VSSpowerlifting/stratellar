// F1 tornado — one-at-a-time sensitivity of a model output around its base case.
// Native stacked bar of deviations from the base (data-bound); the outcome
// values at bar ends, the base-case label and the model-output tag are
// positioned shapes/text (not data-bound).
import { arr, num, obj, optStr, str } from "../contract";
import { maxItems, minItems, ordered, uniqueLabels } from "../integrity";
import { C, chartDefaults, fmt, hairline, MARK, textWidth, TYPE, vline } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

export interface TornadoData {
  /** Measure, unit and "model output" qualifier. */
  unit: string;
  dp: number;
  baseLabel: string;
  base: number;
  /** Optional wording for the below-base / above-base legend. */
  lowLabel?: string;
  highLabel?: string;
  drivers: { label: string; low: number; high: number }[];
}

export const tornado: Renderer<TornadoData> = {
  id: "tornado",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: Math.max(0, Math.round(o.dp === undefined ? 0 : num(o.dp, "data.dp"))),
      baseLabel: str(o.baseLabel, "data.baseLabel"),
      base: num(o.base, "data.base"),
      lowLabel: optStr(o.lowLabel, "data.lowLabel"),
      highLabel: optStr(o.highLabel, "data.highLabel"),
      drivers: arr(o.drivers, "data.drivers").map((x, i) => {
        const r = obj(x, `data.drivers[${i}]`);
        return {
          label: str(r.label, `data.drivers[${i}].label`),
          low: num(r.low, `data.drivers[${i}].low`),
          high: num(r.high, `data.drivers[${i}].high`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.drivers.length, 3, "drivers"),
      ...maxItems(d.drivers.length, 8, "drivers"),
      ...uniqueLabels(d.drivers.map((x) => x.label), "drivers"),
    ];
    for (const x of d.drivers) {
      // Outcomes are the model's minimum and maximum for that driver: low ≤ base ≤ high.
      issues.push(...ordered(x.low, d.base, x.high, `driver "${x.label}"`));
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const drivers = [...d.drivers].sort((p, q) => q.high - q.low - (p.high - p.low));
    const n = drivers.length;
    const maxDev = Math.max(...drivers.flatMap((x) => [d.base - x.low, x.high - d.base]), 1e-9);
    const minOut = Math.min(...drivers.map((x) => x.low));
    const maxOut = Math.max(...drivers.map((x) => x.high));
    // A zero outcome inside the tested range is a threshold (the result changes sign): it gets a rule.
    const zeroInRange = minOut < 0 && maxOut > 0 && d.base !== 0;

    // Composition, read as a table with bars: driver | deviation bars around the base | swing.
    // Header: unit note, base-case label and model tag share one band; column heads sit beneath it.
    const bandH = 0.3;
    const headH = 0.6;
    const footH = zeroInRange ? 0.22 : 0;
    const swingW = 0.95;
    const rowH = Math.min(0.58, (a.h - headH - footH) / n);
    // Dense rows (about seven or more) set driver names at 11 pt so a long name still fits two lines.
    const pt = rowH < 0.46 ? TYPE.axis : TYPE.label;
    const longest = Math.max(...drivers.map((x, i) => textWidth(x.label, pt, i === 0)));
    const labW = Math.min(a.w * 0.45, Math.max(1.6, longest * 1.06 + 0.3));
    const plotX = a.x + labW;
    const plotW = a.w - labW - swingW;
    const plotY = a.y + headH;
    const plotH = rowH * n;
    // The axis half-width leaves room for the outcome value beyond the longest bar on each side.
    const room = Math.max(...drivers.flatMap((x) => [x.low, x.high]).map((v) => textWidth(fmt(v, d.dp), TYPE.value, true))) + 0.22;
    const M = (maxDev * (plotW / 2)) / Math.max(plotW / 2 - room, plotW * 0.2);
    const at = (dev: number) => plotX + ((dev + M) / (2 * M)) * plotW;
    const baseX = at(0);

    h.text("unit", "axis", d.unit, {
      x: a.x, y: a.y, w: 4.2, h: 0.26, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });
    const tagLeft = modelTag(h, a.x + a.w, a.y);
    const baseText = `${d.baseLabel}: ${fmt(d.base, d.dp)}`;
    const baseW = textWidth(baseText, TYPE.label, true) * 1.12 + 0.2;
    const unitRight = a.x + textWidth(d.unit, TYPE.axis) * 1.1 + 0.2;
    // The base-case label centres on the base line; it stays in the top band unless it would meet the unit or the tag.
    const baseLeft = Math.min(Math.max(baseX - baseW / 2, unitRight), tagLeft - baseW - 0.1);
    h.text("base-label", "axis", baseText, {
      x: baseLeft, y: a.y, w: baseW, h: 0.26, fontSize: TYPE.label, bold: true, color: C.ink, align: "center", valign: "middle",
    });

    // Column heads: the two sides are named where they sit, so no legend is needed.
    const headY = a.y + bandH + 0.03;
    h.text("head-driver", "axis", "Driver and tested range", {
      x: a.x, y: headY, w: labW - 0.1, h: 0.24, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "bottom",
    });
    h.text("legend-low-label", "legend", d.lowLabel ?? "Outcome below base", {
      x: plotX, y: headY, w: baseX - plotX - 0.14, h: 0.24, fontSize: TYPE.axis, bold: true, color: C.muted, align: "right", valign: "bottom",
    });
    h.text("legend-high-label", "legend", d.highLabel ?? "Outcome above base", {
      x: baseX + 0.14, y: headY, w: plotX + plotW - baseX - 0.14, h: 0.24, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "bottom",
    });
    h.text("head-swing", "axis", "Swing", {
      x: a.x + a.w - swingW, y: headY, w: swingW, h: 0.24, fontSize: TYPE.axis, bold: true, color: C.muted, align: "right", valign: "bottom",
    });

    // The widest swing (first after sorting) is the exhibit's one focus; it has its own pair of series.
    const names = drivers.map((x) => x.label);
    const pick = (f: (x: (typeof drivers)[number]) => number, focus: boolean) => drivers.map((x, i) => ((i === 0) === focus ? f(x) : 0));
    h.chart(
      "tornado-bars",
      h.charts.bar,
      [
        { name: "Downside: outcome minus base", labels: names, values: pick((x) => x.low - d.base, false) },
        { name: "Upside: outcome minus base", labels: names, values: pick((x) => x.high - d.base, false) },
        { name: "Downside, widest swing: outcome minus base", labels: names, values: pick((x) => x.low - d.base, true) },
        { name: "Upside, widest swing: outcome minus base", labels: names, values: pick((x) => x.high - d.base, true) },
      ],
      chartDefaults({ x: plotX, y: plotY, w: plotW, h: plotH }, {
        barDir: "bar",
        barGrouping: "stacked",
        barOverlapPct: 100,
        barGapWidthPct: 62,
        catAxisOrientation: "maxMin",
        catAxisLabelPos: "none",
        catAxisLineColor: C.neutralDark,
        valAxisHidden: true,
        valAxisMinVal: -M,
        valAxisMaxVal: M,
        layout: { x: 0, y: 0, w: 1, h: 1 },
        chartColors: [MARK.context, MARK.base, MARK.focusMid, MARK.focus],
        showValue: false,
        altText: `Tornado chart of model output sensitivity around a base of ${fmt(d.base, d.dp)}`,
      }),
    );
    // Head rule, row rules and the base-case tick that joins the label to the axis.
    hairline(h, "head-rule", "axis", a.x, plotY - 0.012, a.w, C.neutralDark);
    vline(h, "base-tick", "axis", baseX - 0.006, a.y + 0.27, plotY - (a.y + 0.27), C.neutralDark);
    if (zeroInRange) {
      // Zero outcome: a dashed ochre threshold rule through the rows, named beneath the plot.
      const zx = at(-d.base);
      h.line("zero-rule", "axis", {
        x: zx, y: plotY, w: 0, h: plotH + 0.04, line: { color: MARK.caution, width: 1, dashType: "dash" },
      });
      h.text("zero-label", "axis", "Outcome of zero", {
        x: zx - 1.2, y: plotY + plotH + 0.02, w: 2.4, h: 0.2, fontSize: TYPE.axis, color: C.muted, align: "center", valign: "top",
      });
    }
    drivers.forEach((x, i) => {
      const y = plotY + rowH * i;
      const focus = i === 0;
      const vpt = focus ? TYPE.value : TYPE.label;
      if (i > 0) hairline(h, `row-rule-${i}`, "axis", a.x, y - 0.006, a.w, C.border);
      h.text(`driver-${i}`, "label", x.label, {
        x: a.x, y, w: labW - 0.2, h: rowH, fontSize: pt, bold: focus, color: C.ink, valign: "middle", lineSpacingMultiple: 0.88,
      });
      // Where an outcome value sits across the zero rule, the rule breaks for it (a plaster knock-out behind the figure).
      if (zeroInRange) {
        const zx = at(-d.base);
        const knock = (side: "low" | "high", v: number) => {
          const tw = textWidth(fmt(v, d.dp), vpt, focus) + 0.08;
          // The figure's right edge: low values are right-aligned to the bar end, high values start beyond it.
          const right = side === "low" ? at(v - d.base) - 0.08 : at(v - d.base) + 0.08 + tw;
          if (zx > right - tw - 0.06 && zx < right + 0.06) {
            h.shape(`zero-gap-${side}-${i}`, "annot", h.shapes.rect, {
              x: right - tw - 0.06, y: y + rowH / 2 - 0.1, w: tw + 0.12, h: 0.2, fill: { color: C.paper }, line: { color: C.paper, width: 0 },
            });
          }
        };
        knock("low", x.low);
        knock("high", x.high);
      }
      // Outcomes below zero take hematite as well as their minus sign.
      h.text(`low-value-${i}`, "label", fmt(x.low, d.dp), {
        x: at(x.low - d.base) - room - 0.08, y, w: room, h: rowH, fontSize: vpt, bold: focus,
        color: x.low < 0 ? MARK.negative : C.ink, align: "right", valign: "middle",
      });
      h.text(`high-value-${i}`, "label", fmt(x.high, d.dp), {
        x: at(x.high - d.base) + 0.08, y, w: room, h: rowH, fontSize: vpt, bold: focus,
        color: x.high < 0 ? MARK.negative : C.ink, valign: "middle",
      });
      h.text(`swing-${i}`, "label", fmt(x.high - x.low, d.dp), {
        x: a.x + a.w - swingW, y, w: swingW, h: rowH, fontSize: vpt, bold: focus,
        color: focus ? MARK.focus : C.ink, align: "right", valign: "middle",
      });
    });
  },
};

/**
 * Model-output qualifier: the fixture pins its wording, so it is set quietly (regular weight, slate)
 * behind a short ochre rule, a caution marker rather than a badge. Right edge at `right`; returns its left edge.
 */
function modelTag(h: Parameters<Renderer<TornadoData>["render"]>[0], right: number, y: number): number {
  const text = "Model output — illustrative";
  const est = textWidth(text, TYPE.axis);
  const w = est * 1.1 + 0.1;
  const ruleX = right - est * 1.02 - 0.36;
  h.shape("model-tag-rule", "annot", h.shapes.rect, {
    x: ruleX, y: y + 0.12, w: 0.24, h: 0.02, fill: { color: MARK.caution }, line: { color: MARK.caution, width: 0 },
  });
  h.text("model-tag", "annot", text, {
    x: right - w, y, w, h: 0.26, fontSize: TYPE.axis, color: C.muted, align: "right", valign: "middle",
  });
  return ruleX;
}
