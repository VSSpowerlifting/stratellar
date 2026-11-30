// I4 stage ladder — ordered stages of a process drawn as a rising stair of treads.
// Each stage stands on its tread with the date it was reached, or "not yet reached"
// (dashed tread and riser). The latest stage reached carries the focus colour; the
// days between consecutive reached stages are written beside each riser.
// Order is never skipped: a stage reached implies every earlier stage was reached.
// Native shapes: step geometry is derived from the fixture at build time, NOT data-bound.
import { arr, isoDate, obj, str } from "../contract";
import { datesAscending, maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, fmt, hairline, textWidth, vline } from "../primitives";
import type { IntegrityIssue, RenderHelpers, Renderer } from "../types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface LadderStage {
  label: string;
  /** Date the stage was reached; absent when not yet reached. */
  date?: string;
}
export interface StageLadderData {
  /** Observation date the "reached" status is read at. */
  asOf: string;
  stages: LadderStage[];
}

const longDate = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
const dayNum = (iso: string): number => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};
const LABEL_MAX = 24;

export const stageLadder: Renderer<StageLadderData> = {
  id: "stage-ladder",
  parse(raw) {
    const o = obj(raw, "data");
    return {
      asOf: isoDate(o.asOf, "data.asOf"),
      stages: arr(o.stages, "data.stages").map((s, i) => {
        const p = `data.stages[${i}]`;
        const so = obj(s, p);
        return {
          label: str(so.label, `${p}.label`),
          date: so.date === undefined || so.date === null ? undefined : isoDate(so.date, `${p}.date`),
        };
      }),
    };
  },
  check(d) {
    const st = d.stages;
    const issues: IntegrityIssue[] = [
      ...minItems(st.length, 4, "stages"),
      ...maxItems(st.length, 6, "stages"),
      ...uniqueLabels(st.map((s) => s.label), "stage labels"),
      ...datesAscending(st.filter((s) => s.date !== undefined).map((s) => s.date as string), "reached stages"),
    ];
    st.forEach((s, i) => {
      if (s.label.length > LABEL_MAX) issues.push({ rule: "label-length", message: `"${s.label}" exceeds ${LABEL_MAX} characters` });
      if (s.date !== undefined && s.date > d.asOf) {
        issues.push({ rule: "reached-after-as-of", message: `"${s.label}" is dated ${s.date}, after the as-of date ${d.asOf}` });
      }
      if (s.date === undefined && st.slice(i + 1).some((later) => later.date !== undefined)) {
        issues.push({ rule: "stage-order", message: `"${s.label}" is not reached but a later stage is` });
      }
    });
    return issues;
  },
  render(h: RenderHelpers, d) {
    const a = h.area;
    const n = d.stages.length;
    const colW = a.w / n;
    const reachedCount = d.stages.filter((s) => s.date !== undefined).length;
    const textW = colW - 0.1;
    // Stage names step down a size only when the longest single word would otherwise break.
    const longestWord = Math.max(...d.stages.flatMap((s) => s.label.split(/\s+/).map((w) => w.length)));
    const namePt = [TYPE.value, TYPE.label, TYPE.dense].find((pt) => textWidth("x".repeat(longestWord), pt, true) * 1.06 <= textW) ?? TYPE.dense;
    const textH = 1.16;
    // The current-stage tag stays on one line: the full phrase where the column holds it, else the short form.
    const currentTag = textWidth("Latest stage reached", TYPE.dense, true) * 0.9 <= textW ? "Latest stage reached" : "Latest stage";
    const yBase = a.y + a.h - 0.02;
    const yTop = a.y + 0.18 + textH;
    const rise = (yBase - yTop) / (n - 1);
    const treadY = (i: number): number => yBase - i * rise;

    // The one figure the ladder exists to show, set in the open corner above the lower steps.
    h.text("as-of", "label", [
      { text: `${reachedCount} of ${n}`, options: { fontSize: TYPE.figure, bold: true, color: C.ink, breakLine: true } },
      { text: `stages reached as of ${longDate(d.asOf)}`, options: { fontSize: TYPE.label, color: C.muted } },
    ], { x: a.x, y: a.y, w: Math.min(3.6, a.w * 0.45), h: 0.7, valign: "top", paraSpaceAfter: 2 });

    // Stair mass under the reached steps: a soft band, so the climb reads before the labels do.
    d.stages.forEach((s, i) => {
      if (s.date === undefined || i === 0) return;
      h.shape(`step-mass-${i}`, "data", h.shapes.rect, {
        x: a.x + i * colW, y: treadY(i), w: colW, h: yBase - treadY(i), fill: { color: MARK.band }, line: { color: MARK.band, width: 0 },
      });
    });
    hairline(h, "ladder-base", "axis", a.x, yBase - 0.006, a.w, C.border);

    d.stages.forEach((s, i) => {
      const x = a.x + i * colW;
      const y = treadY(i);
      const reached = s.date !== undefined;
      const current = reached && i === reachedCount - 1;
      const prev = i > 0 ? d.stages[i - 1] : undefined;

      // Riser from the previous tread, then this stage's tread. Not-yet-reached steps are dashed.
      if (i > 0) {
        if (reached) {
          vline(h, `riser-${i}`, "data", x - 0.006, y, rise, C.borderStrong);
        } else {
          h.line(`riser-${i}`, "data", { x, y, w: 0, h: rise, line: { color: MARK.context, width: 1, dashType: "dash" } });
        }
        if (reached && prev?.date !== undefined) {
          const gap = dayNum(s.date as string) - dayNum(prev.date);
          h.text(`interval-${i}`, "label", gap === 0 ? "same day" : `${fmt(gap)} ${gap === 1 ? "day" : "days"} later`, {
            x: x + 0.1, y: y + 0.06, w: colW - 0.18, h: 0.24, fontSize: TYPE.dense, color: C.muted, valign: "top",
          });
        }
      }
      if (reached) {
        const t = current ? 0.034 : 0.022;
        const color = current ? MARK.focus : MARK.base;
        h.shape(`step-${i}`, "data", h.shapes.rect, { x, y: y - t / 2, w: colW, h: t, fill: { color }, line: { color, width: 0 } });
      } else {
        h.line(`step-${i}`, "data", { x, y, w: colW, h: 0, line: { color: MARK.context, width: 1.25, dashType: "dash" } });
      }

      h.text(`step-label-${i}`, "label", [
        { text: `Stage ${i + 1}`, options: { fontSize: TYPE.dense, color: C.faint, breakLine: true } },
        { text: s.label, options: { bold: true, fontSize: namePt, color: reached ? C.ink : C.muted, breakLine: true } },
        { text: reached ? longDate(s.date as string) : "not yet reached", options: { fontSize: TYPE.label, color: reached ? C.ink : C.muted, breakLine: current } },
        ...(current ? [{ text: currentTag, options: { fontSize: TYPE.dense, bold: true, color: MARK.focus } }] : []),
      ], { x: x + (i === 0 ? 0 : 0.1), y: y - 0.09 - textH, w: textW, h: textH, valign: "bottom", paraSpaceAfter: 2 });
    });
  },
};
