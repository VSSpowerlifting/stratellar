// J3 value-chain-measured — ordered value-chain stages as a ruled stage header with
// one measured quantity per stage beneath, on one zero-based scale and one unit.
// A stage without a measurement says "not measured"; it is never drawn as zero.
// Native shapes on a computed scale; values are NOT data-bound.
import { arr, num, obj, optStr, str } from "../contract";
import { maxItems, minItems, nonNegative, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, fmt, scale, textWidth } from "../primitives";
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

export interface ValueChainData {
  unit: string;
  dp: number;
  highlightStageId?: string;
  stages: { id: string; step: number; label: string; value: number | null }[];
}

export const valueChainMeasured: Renderer<ValueChainData> = {
  id: "value-chain-measured",
  parse(d) {
    const o = obj(d, "data");
    return {
      unit: str(o.unit, "data.unit"),
      dp: o.dp === undefined ? 0 : num(o.dp, "data.dp"),
      highlightStageId: optStr(o.highlightStageId, "data.highlightStageId"),
      stages: arr(o.stages, "data.stages").map((x, i) => {
        const r = obj(x, `data.stages[${i}]`);
        return {
          id: str(r.id, `data.stages[${i}].id`),
          step: num(r.step, `data.stages[${i}].step`),
          label: str(r.label, `data.stages[${i}].label`),
          value: r.value === null || r.value === undefined ? null : num(r.value, `data.stages[${i}].value`),
        };
      }),
    };
  },
  check(d) {
    const measured = d.stages.flatMap((s) => (s.value === null ? [] : [s.value]));
    const issues: IntegrityIssue[] = [
      ...minItems(d.stages.length, 4, "stages"),
      ...maxItems(d.stages.length, 8, "stages"),
      ...uniqueLabels(d.stages.map((s) => s.label), "stage labels"),
      ...uniqueLabels(d.stages.map((s) => s.id), "stage ids"),
      ...nonNegative(measured),
    ];
    for (let i = 1; i < d.stages.length; i++) {
      if (!(d.stages[i].step > d.stages[i - 1].step)) {
        issues.push({ rule: "stages-ordered", message: `stage ${d.stages[i].id} (step ${d.stages[i].step}) does not follow step ${d.stages[i - 1].step}` });
        break;
      }
    }
    if (measured.length < 2) issues.push({ rule: "measured-minimum", message: "at least two stages need a measurement to compare" });
    if (d.highlightStageId !== undefined && !d.stages.some((s) => s.id === d.highlightStageId && s.value !== null)) {
      issues.push({ rule: "highlight-resolves", message: `highlighted stage ${d.highlightStageId} is not a measured stage` });
    }
    return issues;
  },
  render(h, d) {
    const A = h.area;
    const n = d.stages.length;
    const pitch = A.w / n;
    const labelW = pitch - 0.06;
    // Stage header: a faint step number on one aligned row, and the stage name standing on a
    // short rule per column. The gaps between the rules are the step marks; no chevrons, no
    // filled band. textWidth already carries about 10% slack, so it is used as is.
    const longestWord = (pt: number, bold: boolean) =>
      Math.max(...d.stages.flatMap((s) => s.label.split(/\s+/).map((w) => textWidth(w, pt, bold))));
    // Keep whole words: step down to 11 pt, then to regular weight, before a word would break.
    const headPt = longestWord(TYPE.label, true) <= labelW ? TYPE.label : TYPE.axis;
    const headBold = longestWord(headPt, true) <= labelW;
    const labelLines = Math.max(...d.stages.map((s) => wrapLines(s.label, headPt, labelW, headBold)));
    const numH = 0.2;
    const headH = numH + labelLines * (headPt + 3) / 72 + 0.04;
    const ruleY = A.y + headH + 0.04;
    const valueH = 0.28;
    const unitH = 0.24;
    const baseline = A.y + A.h - unitH - 0.06;
    const barTop = ruleY + 0.14 + valueH; // the tallest bar's label sits just under the header
    const measured = d.stages.flatMap((s) => (s.value === null ? [] : [s.value]));
    const max = Math.max(...measured);
    const sy = scale(0, max > 0 ? max : 1, baseline, barTop);
    const barW = Math.min(1.2, pitch * 0.6);

    d.stages.forEach((s, i) => {
      const x = A.x + i * pitch;
      const cx = x + pitch / 2;
      const hot = s.id === d.highlightStageId;
      const missing = s.value === null;
      h.text(`stage-step-${i}`, "axis", String(s.step), {
        x: x + 0.03, y: A.y, w: labelW, h: numH, fontSize: TYPE.axis, color: C.faint, align: "center", valign: "top",
      });
      h.text(`stage-label-${i}`, "label", s.label, {
        x: x + 0.03, y: A.y + numH, w: labelW, h: headH - numH, fontSize: headPt, bold: headBold,
        color: hot ? MARK.focus : C.ink, align: "center", valign: "bottom", lineSpacingMultiple: 0.95,
      });
      h.line(`stage-rule-${i}`, "data", {
        x: x + 0.05, y: ruleY, w: pitch - 0.1, h: 0,
        line: missing
          ? { color: C.borderStrong, width: 1, dashType: "dash" }
          : { color: hot ? MARK.focus : C.neutralDark, width: hot ? 2 : 1 },
      });
      if (s.value === null) {
        h.text(`value-${i}`, "label", "not measured", {
          x: x + 0.03, y: baseline - 0.32, w: labelW, h: 0.26, fontSize: TYPE.axis, italic: true, color: C.muted,
          align: "center", valign: "bottom",
        });
        return;
      }
      const top = sy(s.value);
      if (baseline - top >= 0.01) {
        h.shape(`bar-${i}`, "data", h.shapes.rect, {
          x: cx - barW / 2, y: top, w: barW, h: baseline - top,
          fill: { color: hot ? MARK.focus : MARK.base }, line: { color: hot ? MARK.focus : MARK.base, width: 0 },
        });
      } else {
        // A measured zero (or a value too small to show at this scale) keeps a visible mark on the baseline.
        h.line(`bar-${i}`, "data", {
          x: cx - barW / 2, y: baseline - 0.012, w: barW, h: 0, line: { color: hot ? MARK.focus : MARK.base, width: 2 },
        });
      }
      h.text(`value-${i}`, "label", fmt(s.value, d.dp), {
        x: cx - pitch / 2 + 0.04, y: Math.min(top, baseline - 0.03) - valueH - 0.02, w: pitch - 0.08, h: valueH,
        fontSize: TYPE.value, bold: hot, color: hot ? MARK.focus : C.ink, align: "center", valign: "bottom",
      });
    });
    h.line("baseline-zero", "axis", { x: A.x, y: baseline, w: A.w, h: 0, line: { color: C.borderStrong, width: 0.75 } });
    h.text("unit", "axis", `${d.unit} · bars from zero on one scale`, {
      x: A.x, y: baseline + 0.06, w: A.w, h: unitH, fontSize: TYPE.axis, color: C.faint, align: "left", valign: "top",
    });
  },
};
