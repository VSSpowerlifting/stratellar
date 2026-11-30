// I1 two-lane timeline — two jurisdictions' dated measures on one shared date axis.
// Native shapes on a computed date scale (day counts via Date.UTC): positions are
// derived from the fixture at build time, NOT data-bound. Labels are staggered by
// a deterministic descending staircase so no label crosses another label or stem.
import { arr, isoDate, obj, oneOf, str } from "../contract";
import { datesAscending, maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, textWidth, vline } from "../primitives";
import type { RenderHelpers, Renderer } from "../types";

const KINDS = ["announcement", "effective", "implementation"] as const;
type Kind = (typeof KINDS)[number];
const KIND_WORD: Record<Kind, string> = {
  announcement: "announced",
  effective: "effective",
  implementation: "implemented",
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface TimelineEvent {
  label: string;
  date: string;
  kind: Kind;
}
export interface TimelineLane {
  name: string;
  events: TimelineEvent[];
}
export interface TwoLaneTimelineData {
  lanes: TimelineLane[];
}

const dayNum = (iso: string): number => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};
const longDate = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
const yearOf = (iso: string): number => Number(iso.slice(0, 4));

const MAX_LEVELS = 3;
const LABEL_MAX = 26;
const GAP = 0.1;
/** Preferred render gap between labels on one level, used when the staircase still fits. */
const RENDER_GAP = 0.22;

const line2 = (e: TimelineEvent): string => `${KIND_WORD[e.kind]} ${longDate(e.date)}`;
const labelWidth = (e: TimelineEvent): number => Math.max(e.label.length * 0.082, line2(e).length * 0.07) + 0.1;

/** Descending staircase: working right to left, a label sits one level above every later label it would touch. */
function stagger(xs: number[], ws: number[], gap: number = GAP): number[] {
  const levels = new Array<number>(xs.length).fill(0);
  for (let i = xs.length - 1; i >= 0; i--) {
    let top = -1;
    for (let j = i + 1; j < xs.length; j++) {
      if (xs[j] < xs[i] + 0.07 + ws[i] + gap) top = Math.max(top, levels[j]);
    }
    levels[i] = top + 1;
  }
  return levels;
}

const GUTTER = 1.25;
/** Widest render gutter for long lane names. */
const GUTTER_MAX = 2.0;
function geometry(h: { area: { x: number; w: number } }, d: TwoLaneTimelineData) {
  const all = d.lanes.flatMap((l) => l.events.map((e) => e.date)).sort();
  const y0 = yearOf(all[0]);
  const y1 = yearOf(all[all.length - 1]) + 1;
  const d0 = dayNum(`${y0}-01-01`);
  const d1 = dayNum(`${y1}-01-01`);
  const x0 = h.area.x + GUTTER;
  const x1 = h.area.x + h.area.w;
  const sx = (iso: string) => x0 + ((dayNum(iso) - d0) * (x1 - x0)) / (d1 - d0);
  return { y0, y1, x0, x1, sx };
}

/** Render-only geometry: the same scale with a chosen gutter (check() keeps the fixed 1.25 in gutter). */
function renderGeometry(h: { area: { x: number; w: number } }, d: TwoLaneTimelineData, gutter: number) {
  const extra = gutter - GUTTER;
  return geometry({ area: { x: h.area.x + extra, w: h.area.w - extra } }, d);
}

/** True when every lane's labels stack within MAX_LEVELS and none runs past the axis end. */
function fits(g: ReturnType<typeof geometry>, d: TwoLaneTimelineData, width: (e: TimelineEvent) => number): boolean {
  return d.lanes.every((l) => {
    const xs = l.events.map((e) => g.sx(e.date));
    const ws = l.events.map(width);
    return Math.max(...stagger(xs, ws)) < MAX_LEVELS && xs.every((x, i) => x + 0.07 + ws[i] <= g.x1 + 0.05);
  });
}

const width12 = (e: TimelineEvent): number => Math.max(textWidth(e.label, TYPE.label, true), textWidth(line2(e), TYPE.dense)) * 1.08 + 0.1;
/** Widest single word of a lane name at a size: the gutter must hold it, so no word breaks mid-word. */
const longestWord = (name: string, pt: number): number => Math.max(...name.split(/\s+/).map((w) => textWidth(w, pt, true) * 0.98));

export const twoLaneTimeline: Renderer<TwoLaneTimelineData> = {
  id: "two-lane-timeline",
  parse(raw) {
    const o = obj(raw, "data");
    return {
      lanes: arr(o.lanes, "data.lanes", 2).map((l, i) => {
        const lo = obj(l, `data.lanes[${i}]`);
        return {
          name: str(lo.name, `data.lanes[${i}].name`),
          events: arr(lo.events, `data.lanes[${i}].events`).map((e, j) => {
            const p = `data.lanes[${i}].events[${j}]`;
            const eo = obj(e, p);
            return {
              label: str(eo.label, `${p}.label`),
              date: isoDate(eo.date, `${p}.date`),
              kind: oneOf(eo.kind, KINDS, `${p}.kind`),
            };
          }),
        };
      }),
    };
  },
  check(d) {
    const issues = [
      ...minItems(d.lanes.flatMap((l) => l.events).length, 4, "events"),
      ...maxItems(d.lanes.flatMap((l) => l.events).length, 14, "events"),
    ];
    if (d.lanes.length !== 2) issues.push({ rule: "lane-count", message: `expected exactly 2 lanes, found ${d.lanes.length}` });
    d.lanes.forEach((l) => {
      issues.push(...datesAscending(l.events.map((e) => e.date), `${l.name} events`));
      issues.push(...uniqueLabels(l.events.map((e) => `${e.label} (${e.kind})`), `${l.name} events`));
      l.events.forEach((e) => {
        if (e.label.length > LABEL_MAX) {
          issues.push({ rule: "label-length", message: `"${e.label}" exceeds ${LABEL_MAX} characters` });
        }
      });
    });
    if (issues.length === 0) {
      const g = geometry({ area: { x: 0, w: 12.05 } }, d);
      d.lanes.forEach((l) => {
        const xs = l.events.map((e) => g.sx(e.date));
        const ws = l.events.map(labelWidth);
        const lv = stagger(xs, ws);
        if (Math.max(...lv) >= MAX_LEVELS) {
          issues.push({ rule: "label-stagger", message: `${l.name}: labels need more than ${MAX_LEVELS} stagger levels` });
        }
        xs.forEach((x, i) => {
          if (x + 0.07 + ws[i] > g.x1 + 0.05) {
            issues.push({ rule: "label-stagger", message: `${l.name}: label "${l.events[i].label}" runs past the axis end` });
          }
        });
      });
    }
    return issues;
  },
  render(h: RenderHelpers, d) {
    const a = h.area;
    // Lane names wrap by word in the gutter. The gutter widens (render only) just enough to hold the
    // longest word of either name, at 12 pt if the axis still fits every label, else at 11 pt; the
    // integrity check's 1.25 in gutter is the floor and always fits, because check() has passed there.
    const nameWord = (pt: number) => Math.max(...d.lanes.map((l) => longestWord(l.name, pt))) + 0.14;
    let gutter = GUTTER;
    let lanePt: number = TYPE.label;
    for (const pt of [TYPE.label, TYPE.dense]) {
      const gw = Math.min(GUTTER_MAX, Math.max(GUTTER, nameWord(pt)));
      if (gw === GUTTER || fits(renderGeometry(h, d, gw), d, labelWidth)) { gutter = gw; lanePt = pt; break; }
      lanePt = TYPE.dense;
    }
    const g = renderGeometry(h, d, gutter);
    const keyH = 0.26;
    const bandH = 0.38;
    const mid = a.y + keyH + (a.h - keyH) / 2;
    const bandTop = mid - bandH / 2;
    const bandBottom = mid + bandH / 2;
    const boxH = 0.38;
    const off = 0.12;
    // Stagger pitch fills the lane height, within a readable range.
    const pitch = Math.min(0.52, Math.max(0.44, (bandTop - (a.y + keyH) - off - boxH - 0.04) / (MAX_LEVELS - 1)));
    const mk = 0.14;

    // Key: marker style encodes the type of date. The word is also written on every label.
    let lx = g.x0;
    const key: [Kind, string][] = [
      ["announcement", "Announced"],
      ["effective", "Effective"],
      ["implementation", "Implemented"],
    ];
    key.forEach(([k, text]) => {
      marker(h, `legend-${k}`, "legend", k, lx + 0.08, a.y + 0.13, 0.13, MARK.base);
      const w = textWidth(text, TYPE.dense) * 1.12 + 0.3;
      h.text(`legend-${k}-label`, "legend", text, { x: lx + 0.22, y: a.y, w, h: keyH, fontSize: TYPE.dense, color: C.muted, valign: "middle" });
      lx += 0.22 + w + 0.12;
    });
    h.text("axis-note", "axis", "Dates to scale, day count", {
      x: a.x + a.w - 3.2, y: a.y, w: 3.2, h: keyH, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
    });

    // The calendar rail the two lanes share: one band, a tick and a label per year.
    h.shape("axis-band", "axis", h.shapes.rect, {
      x: g.x0, y: bandTop, w: g.x1 - g.x0, h: bandH, fill: { color: MARK.band }, line: { color: MARK.band, width: 0 },
    });
    for (let y = g.y0; y < g.y1; y++) {
      const xa = g.sx(`${y}-01-01`);
      const xb = g.sx(`${y + 1}-01-01`);
      if (y > g.y0) vline(h, `year-tick-${y}`, "axis", xa - 0.006, bandTop, bandH, C.borderStrong);
      h.text(`year-label-${y}`, "axis", String(y), {
        x: xa + 0.1, y: bandTop, w: xb - xa - 0.1, h: bandH, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "middle",
      });
    }

    d.lanes.forEach((lane, li) => {
      const up = li === 0;
      const edgeY = up ? bandTop : bandBottom;
      const xs = lane.events.map((e) => g.sx(e.date));
      // Measure names step up to 12 pt when the wider labels still clear each other; otherwise 11 pt.
      // Labels on one level keep a wider render gap (0.22 in) where the staircase still fits in
      // MAX_LEVELS; otherwise they fall back to the integrity check's 0.1 in gap.
      const ws11 = lane.events.map(labelWidth);
      const ws12 = lane.events.map(width12);
      const inside = (ws: number[]) => xs.every((x, i) => x + 0.07 + ws[i] <= g.x1 + 0.05);
      const pick = (ws: number[]): number[] | null => {
        for (const gap of [RENDER_GAP, GAP]) {
          const lv = stagger(xs, ws, gap);
          if (Math.max(...lv) < MAX_LEVELS && inside(ws)) return lv;
        }
        return null;
      };
      const lv12 = pick(ws12);
      const roomy = lv12 !== null;
      const ws = roomy ? ws12 : ws11;
      const lv = lv12 ?? pick(ws11) ?? stagger(xs, ws11);
      const namePt = roomy ? TYPE.label : TYPE.dense;

      // Lane rail: one rule along the lane's edge of the calendar band, starting where the calendar
      // starts. The lane name stands in the gutter beside it, set off the rail on its own side.
      h.shape(`lane-rail-${li}`, "axis", h.shapes.rect, {
        x: g.x0, y: edgeY - 0.005, w: g.x1 - g.x0, h: 0.01, fill: { color: C.borderStrong }, line: { color: C.borderStrong, width: 0 },
      });
      const zone = up ? edgeY - (a.y + keyH) - 0.08 : a.y + a.h - edgeY - 0.08;
      h.text(`lane-name-${li}`, "label", lane.name, {
        x: a.x, y: up ? edgeY - 0.08 - zone : edgeY + 0.08, w: gutter - 0.12, h: zone,
        fontSize: lanePt, bold: true, color: C.ink, valign: up ? "bottom" : "top", lineSpacingMultiple: 0.95,
      });

      // A measure's consecutive dates are joined along the rail, so its lag reads as a length.
      lane.events.forEach((e, i) => {
        const next = lane.events[i + 1];
        if (next && next.label === e.label && xs[i + 1] - xs[i] > 0.02) {
          h.shape(`span-${li}-${i}`, "data", h.shapes.rect, {
            x: xs[i], y: edgeY - 0.02, w: xs[i + 1] - xs[i], h: 0.04, fill: { color: MARK.base }, line: { color: MARK.base, width: 0 },
          });
        }
      });

      lane.events.forEach((e, i) => {
        const level = lv[i];
        const boxY = up ? edgeY - off - level * pitch - boxH : edgeY + off + level * pitch;
        const stemTop = up ? boxY + 0.03 : edgeY;
        const stemH = up ? edgeY - boxY - 0.03 : boxY + boxH - 0.03 - edgeY;
        vline(h, `stem-${li}-${i}`, "data", xs[i] - 0.006, stemTop, stemH, C.borderStrong);
        h.text(`event-label-${li}-${i}`, "label", [
          { text: e.label, options: { bold: true, fontSize: namePt, color: C.ink, breakLine: true } },
          { text: line2(e), options: { fontSize: TYPE.dense, color: C.muted } },
        ], { x: xs[i] + 0.07, y: boxY, w: ws[i] + 0.15, h: boxH, valign: up ? "bottom" : "top", wrap: false, fit: "none" });
      });
      // Markers last, so they sit above rails, spans and stems. An announcement on the same day as a
      // later date of the lane would hide under that marker, so it is drawn as a wider ring around it.
      const solo = lane.events.map((e, i) => !(e.kind === "announcement" && lane.events.some((o, j) => j !== i && o.kind !== "announcement" && Math.abs(xs[j] - xs[i]) < mk)));
      lane.events.forEach((e, i) => { if (solo[i]) marker(h, `marker-${li}-${i}`, "data", e.kind, xs[i], edgeY, mk, MARK.base); });
      lane.events.forEach((e, i) => {
        if (solo[i]) return;
        const r = mk * 1.9;
        h.shape(`marker-${li}-${i}`, "data", h.shapes.ellipse, {
          x: xs[i] - r / 2, y: edgeY - r / 2, w: r, h: r, fill: { color: C.paper, transparency: 100 }, line: { color: MARK.base, width: 1.25 },
        });
      });
    });
  },
};

/** Marker encodes the date type: ring = announced, filled circle = effective, filled diamond = implemented. */
function marker(h: RenderHelpers, name: string, role: "data" | "legend", kind: Kind, cx: number, cy: number, size: number, color: string): void {
  const box = { x: cx - size / 2, y: cy - size / 2, w: size, h: size };
  if (kind === "announcement") {
    h.shape(name, role, h.shapes.ellipse, { ...box, fill: { color: C.paper }, line: { color, width: 1.25 } });
  } else if (kind === "effective") {
    h.shape(name, role, h.shapes.ellipse, { ...box, fill: { color }, line: { color: C.paper, width: 0.75 } });
  } else {
    const s = size * 1.2;
    h.shape(name, role, h.shapes.diamond, { x: cx - s / 2, y: cy - s / 2, w: s, h: s, fill: { color }, line: { color: C.paper, width: 0.75 } });
  }
}
