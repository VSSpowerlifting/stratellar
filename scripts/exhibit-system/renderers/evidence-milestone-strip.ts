// I3 evidence-milestone strip — one sequence of dated milestones, each tagged with
// an evidence state. Marker style encodes the state (ring = announced or targeted,
// filled graphite-grey = reported, filled malachite = independently verified), and
// the key carries the count in each state.
// Native shapes on a computed date scale (day counts via Date.UTC): positions are
// derived at build time, NOT data-bound. Labels alternate above and below the spine.
import { arr, isoDate, obj, str } from "../contract";
import { datesAscending, EVIDENCE_STATES, inVocabulary, maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, textWidth, vline } from "../primitives";
import type { IntegrityIssue, RenderHelpers, Renderer } from "../types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface Milestone {
  label: string;
  date: string;
  /** One of EVIDENCE_STATES (validated in check so a bad value is reported, not thrown). */
  state: string;
}
export interface EvidenceStripData {
  milestones: Milestone[];
}

const dayNum = (iso: string): number => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};
const longDate = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

const LABEL_MAX = 28;
const GAP = 0.12;
const stateText = (m: Milestone): string => { const s = m.state.replace(/-/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
const boxW = (m: Milestone): number => Math.max(m.label.length * 0.085, stateText(m).length * 0.08, longDate(m.date).length * 0.07) + 0.1;
const SIDE = 0.95;

function geometry(areaX: number, areaW: number, d: EvidenceStripData) {
  const ds = d.milestones.map((m) => m.date).sort();
  const y0 = Number(ds[0].slice(0, 4));
  const y1 = Number(ds[ds.length - 1].slice(0, 4)) + 1;
  const d0 = dayNum(`${y0}-01-01`);
  const d1 = dayNum(`${y1}-01-01`);
  const x0 = areaX + SIDE;
  const x1 = areaX + areaW - SIDE;
  const sx = (iso: string) => x0 + ((dayNum(iso) - d0) * (x1 - x0)) / (d1 - d0);
  return { y0, y1, x0, x1, sx };
}

export const evidenceMilestoneStrip: Renderer<EvidenceStripData> = {
  id: "evidence-milestone-strip",
  parse(raw) {
    const o = obj(raw, "data");
    return {
      milestones: arr(o.milestones, "data.milestones").map((m, i) => {
        const p = `data.milestones[${i}]`;
        const mo = obj(m, p);
        return { label: str(mo.label, `${p}.label`), date: isoDate(mo.date, `${p}.date`), state: str(mo.state, `${p}.state`) };
      }),
    };
  },
  check(d) {
    const ms = d.milestones;
    const issues: IntegrityIssue[] = [
      ...minItems(ms.length, 4, "milestones"),
      ...maxItems(ms.length, 8, "milestones"),
      ...inVocabulary(ms.map((m) => m.state), EVIDENCE_STATES, "evidence states"),
      ...datesAscending(ms.map((m) => m.date), "milestones"),
      ...uniqueLabels(ms.map((m) => m.label), "milestone labels"),
    ];
    ms.forEach((m) => {
      if (m.label.length > LABEL_MAX) issues.push({ rule: "label-length", message: `"${m.label}" exceeds ${LABEL_MAX} characters` });
    });
    if (ms.filter((m) => m.state === "independently-verified").length > 1) {
      issues.push({ rule: "single-highlight", message: "the accent colour marks at most one independently verified milestone" });
    }
    if (issues.length === 0) {
      const g = geometry(0, 12.05, d);
      for (let i = 2; i < ms.length; i++) {
        const a = g.sx(ms[i - 2].date);
        const b = g.sx(ms[i].date);
        if (b - a < (boxW(ms[i - 2]) + boxW(ms[i])) / 2 + GAP) {
          issues.push({ rule: "label-overlap", message: `labels "${ms[i - 2].label}" and "${ms[i].label}" collide on the same side` });
        }
      }
      ms.forEach((m) => {
        const x = g.sx(m.date);
        if (x - boxW(m) / 2 < -0.01 || x + boxW(m) / 2 > 12.06) issues.push({ rule: "label-overlap", message: `label "${m.label}" runs outside the exhibit` });
      });
    }
    return issues;
  },
  render(h: RenderHelpers, d) {
    const a = h.area;
    const g = geometry(a.x, a.w, d);
    const ms = d.milestones;
    const keyH = 0.26;
    const zoneTop = a.y + keyH + 0.1;
    const zoneBottom = a.y + a.h;
    const mid = (zoneTop + zoneBottom) / 2;
    const mk = 0.17;
    const xs = ms.map((m) => g.sx(m.date));
    const styleOf = (m: Milestone): MarkerStyle => (m.state === "independently-verified" ? "verified" : m.state === "reported" ? "reported" : "hollow");

    // Milestone names take the largest size at which same-side neighbours still clear each other.
    const widths = (pt: number): number[] => ms.map((m) => Math.max(
      textWidth(m.label, pt, true), textWidth(stateText(m), TYPE.dense, true), textWidth(longDate(m.date), TYPE.dense),
    ) * 1.08 + 0.14);
    const fits = (ws: number[]): boolean => xs.every((x, i) => x - ws[i] / 2 >= a.x - 0.01 && x + ws[i] / 2 <= a.x + a.w + 0.01
      && (i < 2 || x - xs[i - 2] >= (ws[i] + ws[i - 2]) / 2 + 0.08));
    const namePt = [TYPE.value, TYPE.label].find((pt) => fits(widths(pt))) ?? TYPE.dense;
    const ws = namePt === TYPE.dense ? ms.map(boxW) : widths(namePt);
    const boxH = 0.2 + (namePt + 2 * TYPE.dense) * 1.22 / 72;
    const stem = Math.min(0.5, Math.max(0.36, (zoneBottom - zoneTop) / 2 - mk / 2 - boxH - 0.12));

    // Key with counts: the tally by evidence state is the finding, so the key carries it.
    let lx = a.x;
    const key: [string, MarkerStyle, string, number][] = [
      ["verified", "verified", "independently verified", ms.filter((m) => styleOf(m) === "verified").length],
      ["reported", "reported", "reported", ms.filter((m) => styleOf(m) === "reported").length],
      ["announced-targeted", "hollow", "announced or targeted", ms.filter((m) => styleOf(m) === "hollow").length],
    ];
    key.forEach(([k, style, text, count]) => {
      stateMarker(h, `legend-${k}`, "legend", style, lx + 0.07, a.y + keyH / 2, 0.13);
      const w = textWidth(`${count} ${text}`, TYPE.dense) * 1.12 + 0.12;
      h.text(`legend-${k}-label`, "legend", [
        { text: String(count), options: { bold: true, color: style === "verified" ? MARK.focus : C.ink } },
        { text: ` ${text}`, options: { color: C.muted } },
      ], { x: lx + 0.22, y: a.y, w, h: keyH, fontSize: TYPE.dense, valign: "middle" });
      lx += 0.22 + w + 0.2;
    });
    h.text("axis-note", "axis", "Dates to scale, day count", {
      x: a.x + a.w - 3.2, y: a.y, w: 3.2, h: keyH, fontSize: TYPE.axis, color: C.faint, align: "right", valign: "middle",
    });

    // One axis rule. Each year opens with a tick and its label, set on whichever side of the
    // rule is clear of a milestone stem (below-right first), so a year never sits under a label.
    h.shape("spine", "axis", h.shapes.rect, { x: g.x0, y: mid - 0.008, w: g.x1 - g.x0, h: 0.016, fill: { color: MARK.context }, line: { color: MARK.context, width: 0 } });
    const yearW = 0.46;
    const tick = 0.1;
    for (let y = g.y0; y <= g.y1; y++) {
      const xa = g.sx(`${y}-01-01`);
      const clear = (below: boolean, right: boolean): boolean => {
        const lo = right ? xa - 0.04 : xa - yearW - 0.04;
        const hi = right ? xa + yearW + 0.04 : xa + 0.04;
        return xs.every((x, i) => (i % 2 === 1) !== below || x < lo || x > hi);
      };
      const opts: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]];
      const [below, right] = y === g.y1 ? [true, false] : opts.find(([b, r]) => clear(b, r) && (r || y > g.y0)) ?? [true, true];
      vline(h, `year-rule-${y}`, "axis", xa - 0.006, below ? mid : mid - tick, tick, MARK.context);
      if (y === g.y1) continue;
      h.text(`year-label-${y}`, "axis", String(y), {
        x: right ? xa + 0.07 : xa - yearW - 0.07, y: below ? mid + 0.1 : mid - 0.1 - 0.22, w: yearW, h: 0.22,
        fontSize: TYPE.axis, bold: true, color: C.muted, align: right ? "left" : "right", valign: "middle",
      });
    }

    ms.forEach((m, i) => {
      const x = xs[i];
      const up = i % 2 === 0;
      const w = ws[i];
      const verified = styleOf(m) === "verified";
      const stemTop = up ? mid - mk / 2 - stem : mid + mk / 2;
      vline(h, `stem-${i}`, "data", x - 0.006, stemTop, stem, verified ? MARK.focus : C.borderStrong);
      const boxY = up ? stemTop - 0.05 - boxH : stemTop + stem + 0.05;
      h.text(`milestone-label-${i}`, "label", [
        { text: m.label, options: { bold: true, fontSize: namePt, color: C.ink, breakLine: true } },
        { text: stateText(m), options: { bold: verified, fontSize: TYPE.dense, color: verified ? MARK.focus : C.muted, breakLine: true } },
        { text: longDate(m.date), options: { fontSize: TYPE.dense, color: C.muted } },
      ], { x: x - w / 2, y: boxY, w, h: boxH, align: "center", valign: up ? "bottom" : "top", wrap: false, fit: "none" });
    });
    // Markers last, above the spine and stems.
    ms.forEach((m, i) => stateMarker(h, `marker-${i}`, "data", styleOf(m), xs[i], mid, mk));
  },
};

type MarkerStyle = "hollow" | "reported" | "verified";

/** Ring = announced or targeted; filled graphite-grey = reported; filled malachite = independently verified. */
function stateMarker(h: RenderHelpers, name: string, role: "data" | "legend", style: MarkerStyle, cx: number, cy: number, size: number): void {
  const box = { x: cx - size / 2, y: cy - size / 2, w: size, h: size };
  if (style === "hollow") {
    h.shape(name, role, h.shapes.ellipse, { ...box, fill: { color: C.paper }, line: { color: MARK.base, width: 1.25 } });
  } else {
    const color = style === "reported" ? MARK.base : MARK.focus;
    h.shape(name, role, h.shapes.ellipse, { ...box, fill: { color }, line: { color: C.paper, width: 0.75 } });
  }
}
