// G3 bubble — a third measure encoded as bubble area on a scatter plane.
// Data-bound: x, y and size (native bubble chart, embedded workbook).
// Positioned, not bound: bubble labels, axis titles and the size key, whose
// reference rings are drawn shapes sized with PowerPoint's default bubble
// scale (largest bubble diameter = 25% of the shorter plot side, area-proportional).
import { arr, bool, num, obj, str } from "../contract";
import { maxItems, minItems, uniqueLabels, within } from "../integrity";
import { C, MARK, TYPE, chartDefaults, fmt } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";
import {
  type AxisSpec,
  type LabelBox,
  type LabelSpec,
  axisIssues,
  axisTitles,
  lineHeight,
  measure,
  parseAxis,
  placeLabels,
  plotGeometry,
  wrapLines,
  xyAxisOptions,
  zeroRules,
} from "./scatter";

export interface Bubble {
  label: string;
  x: number;
  y: number;
  size: number;
  highlight: boolean;
}

export interface BubbleData {
  xAxis: AxisSpec;
  yAxis: AxisSpec;
  sizeLabel: string;
  sizeUnit: string;
  /** Two reference sizes drawn in the legend. */
  legendSizes: number[];
  bubbles: Bubble[];
}

/** Space between the size key's title and its largest ring. */
const KEY_HEAD_GAP = 0.1;

export const bubble: Renderer<BubbleData> = {
  id: "bubble",
  parse(d) {
    const o = obj(d, "data");
    return {
      xAxis: parseAxis(o.xAxis, "data.xAxis"),
      yAxis: parseAxis(o.yAxis, "data.yAxis"),
      sizeLabel: str(o.sizeLabel, "data.sizeLabel"),
      sizeUnit: str(o.sizeUnit, "data.sizeUnit"),
      legendSizes: arr(o.legendSizes, "data.legendSizes", 2).map((v, i) => num(v, `data.legendSizes[${i}]`)),
      bubbles: arr(o.bubbles, "data.bubbles").map((b, i) => {
        const r = obj(b, `data.bubbles[${i}]`);
        return {
          label: str(r.label, `data.bubbles[${i}].label`),
          x: num(r.x, `data.bubbles[${i}].x`),
          y: num(r.y, `data.bubbles[${i}].y`),
          size: num(r.size, `data.bubbles[${i}].size`),
          highlight: r.highlight === undefined ? false : bool(r.highlight, `data.bubbles[${i}].highlight`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.bubbles.length, 3, "bubbles"),
      ...maxItems(d.bubbles.length, 12, "bubbles"),
      ...uniqueLabels(d.bubbles.map((b) => b.label), "bubble labels"),
      ...axisIssues(d.xAxis, d.yAxis, d.bubbles),
    ];
    const sizes = [...d.bubbles.map((b) => b.size), ...d.legendSizes];
    if (sizes.some((s) => !(s > 0))) issues.push({ rule: "sizes-positive", message: "every bubble size and legend size must be greater than zero" });
    const max = Math.max(...d.bubbles.map((b) => b.size));
    issues.push(...within(d.legendSizes, 0, max, "legend sizes (must not exceed the largest bubble)"));
    if (d.legendSizes.length !== 2) issues.push({ rule: "size-legend-two", message: "the size legend needs exactly two reference sizes" });
    if (d.bubbles.filter((b) => b.highlight).length > 1) issues.push({ rule: "single-accent", message: "at most one bubble may carry the accent" });
    return issues;
  },
  render(h, d) {
    const maxSize = Math.max(...d.bubbles.map((b) => b.size));
    const refs = [...d.legendSizes].sort((a, b) => b - a);
    const refText = refs.map((s) => `${fmt(s, 0)} ${d.sizeUnit}`);
    const legendTitle = `Bubble area: ${d.sizeLabel}`;

    // Size key: nested reference rings on a shared base with leaders to their values. It
    // stands inside the plot in the first corner no bubble occupies; only when every
    // corner is taken does it move to a gutter and narrow the plot.
    const layout = (gutter: number) => {
      const g = plotGeometry(h.area, d.xAxis, d.yAxis, gutter ? { right: gutter } : {});
      const maxDiam = 0.25 * Math.min(g.plot.w, g.plot.h);
      return { g, diam: (s: number) => maxDiam * Math.sqrt(s / maxSize) };
    };
    let { g, diam } = layout(0);
    const keyDims = () => {
      const ringW = diam(refs[0]);
      const textW = Math.max(...refText.map((t) => measure(t, TYPE.axis))) + 0.08;
      // The title wraps to the width of the rings and their values rather than widen the key.
      const body = ringW + 0.14 + textW;
      const lines = wrapLines(legendTitle, TYPE.axis, true, Math.max(body, 1.6));
      const w = Math.max(body, ...lines.map((l) => measure(l, TYPE.axis, true) + 0.04));
      const titleH = lines.length * lineHeight(TYPE.axis) + 0.04;
      const head = titleH + KEY_HEAD_GAP;
      return { ringW, textW, w, titleH, head, h: head + Math.max(ringW, 0.5) };
    };
    const circles = (gg: typeof g, dm: typeof diam): LabelBox[] =>
      d.bubbles.map((b) => {
        // A bubble too small to see still claims a point-sized patch: no label may cover it.
        const r = Math.max(dm(b.size), 0.08) / 2;
        return { x: gg.sx(b.x) - r, y: gg.sy(b.y) - r, w: 2 * r, h: 2 * r, mark: true };
      });
    let key = keyDims();
    const inset = 0.14;
    const corner = (gg: typeof g, k: typeof key) => {
      const p = gg.plot;
      const spots = [
        { x: p.x + p.w - k.w - inset, y: p.y + inset },
        { x: p.x + inset, y: p.y + inset },
        { x: p.x + p.w - k.w - inset, y: p.y + p.h - k.h - inset },
        { x: p.x + inset, y: p.y + p.h - k.h - inset },
      ];
      const marks = circles(gg, diam);
      // The labels are placed around the key afterwards, so only the bubbles themselves
      // (with a little air) rule a corner out.
      const busy = marks.map((m) => ({ x: m.x - 0.06, y: m.y - 0.06, w: m.w + 0.12, h: m.h + 0.12 }));
      return spots.find((s) => !busy.some((m) => s.x < m.x + m.w && m.x < s.x + k.w && s.y < m.y + m.h && m.y < s.y + k.h));
    };
    let spot = corner(g, key);
    if (!spot) {
      ({ g, diam } = layout(key.w + 0.3));
      key = keyDims();
      spot = { x: g.plot.x + g.plot.w + 0.3, y: g.plot.y };
    }
    const { plot } = g;

    const hi = d.bubbles.some((b) => b.highlight);
    const nan = Number.NaN;
    const data = [
      { name: "X", values: d.bubbles.map((b) => b.x) },
      {
        name: "Projects",
        values: d.bubbles.map((b) => (b.highlight ? nan : b.y)),
        sizes: d.bubbles.map((b) => (b.highlight ? nan : b.size)),
      },
      ...(hi
        ? [{
            name: "Highlighted project",
            values: d.bubbles.map((b) => (b.highlight ? b.y : nan)),
            sizes: d.bubbles.map((b) => (b.highlight ? b.size : nan)),
          }]
        : []),
    ];
    h.chart(
      "bubble-plot",
      h.charts.bubble,
      data,
      chartDefaults(g.box, {
        ...xyAxisOptions(d.xAxis, d.yAxis, g),
        chartColors: hi ? [MARK.base, MARK.focus] : [MARK.base],
        chartColorsOpacity: 82,
        dataBorder: { pt: 0.75, color: C.paper },
        altText: `Bubble chart: ${d.yAxis.label} against ${d.xAxis.label}, bubble area shows ${d.sizeLabel}`,
      }),
    );
    axisTitles(h, d.xAxis, d.yAxis, g);
    zeroRules(h, d.xAxis, d.yAxis, g);

    // Size key, on a plaster ground so gridlines stop at its edge.
    const kx = spot.x;
    const ky = spot.y;
    const inPlot = spot.x < plot.x + plot.w;
    if (inPlot) {
      h.shape("size-legend-ground", "legend", h.shapes.rect, {
        x: kx - 0.08, y: ky - 0.06, w: key.w + 0.16, h: key.h + 0.12, fill: { color: C.paper }, line: { color: C.paper, width: 0 },
      });
    }
    h.text("size-legend-title", "legend", legendTitle, {
      x: kx, y: ky, w: key.w, h: key.titleH, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle",
    });
    const base = ky + key.head + Math.max(key.ringW, 0.5);
    const ringCx = kx + key.ringW / 2;
    const textX = kx + key.ringW + 0.14;
    let lastY = -1;
    refs.forEach((s, i) => {
      const dm = diam(s);
      const topY = base - dm;
      h.shape(`size-legend-circle-${i}`, "legend", h.shapes.ellipse, {
        x: ringCx - dm / 2, y: topY, w: dm, h: dm,
        fill: { color: C.paper, transparency: 100 }, line: { color: MARK.base, width: 0.75 },
      });
      const ty = lastY < 0 ? Math.max(topY, ky + key.head + 0.04) : Math.max(topY, lastY + 0.24);
      lastY = ty;
      h.line(`size-legend-leader-${i}`, "legend", {
        x: ringCx, y: Math.min(topY, ty), w: textX - 0.04 - ringCx, h: Math.abs(ty - topY), flipV: ty < topY,
        line: { color: C.borderStrong, width: 0.5 },
      });
      h.text(`size-legend-value-${i}`, "legend", refText[i], {
        x: textX, y: ty - 0.13, w: key.textW, h: 0.26, fontSize: TYPE.axis, color: C.muted, valign: "middle",
      });
    });

    // Direct labels: every bubble is named; the focus also states its size. Focus first,
    // then largest first; placeLabels then re-sets each against the rest.
    const marks = circles(g, diam);
    const keyBox: LabelBox = { x: kx - 0.08, y: ky - 0.06, w: key.w + 0.16, h: base - ky + 0.12 };
    const specs: LabelSpec[] = d.bubbles
      .map((b, i) => ({ b, i }))
      .sort((a, c) => Number(c.b.highlight) - Number(a.b.highlight) || c.b.size - a.b.size)
      .map(({ b, i }) => ({
        name: `bubble-label-${i}`, text: b.label, cx: g.sx(b.x), cy: g.sy(b.y), gap: diam(b.size) / 2 + 0.06, side: "r",
        opts: {
          color: b.highlight ? MARK.focus : C.ink,
          bold: b.highlight,
          size: b.highlight ? TYPE.value : TYPE.label,
          sub: b.highlight ? `${fmt(b.size, 0)} ${d.sizeUnit}` : undefined,
          bounds: plot,
          maxW: 2.4,
          markR: diam(b.size) / 2 + 0.02,
          avoid: [...marks.filter((_, k) => k !== i), keyBox],
        },
      }));
    placeLabels(h, specs);
  },
};
