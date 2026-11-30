// D3 status-separated-capital — the Stratellar signature. Amounts at each transaction
// status sit in separate panels that are never summed. Statuses short of a
// binding commitment are drawn soft-filled inside a dashed outline. Native shapes on a scale
// shared by every panel (one unit): geometry and labels are editable, values
// are NOT data-bound.
import { arr, num, obj, optNum, str, strList } from "../contract";
import { inVocabulary, maxItems, minItems, nonNegative, sameLength, STATUS_TAXONOMY, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, fmt, hairline, legendItem, niceMax, scale, textWidth, vline } from "../primitives";
import type { IntegrityIssue, Renderer } from "../types";

export interface StatusCapitalData {
  unit: string;
  dp: number;
  /** Statuses in taxonomy order; each becomes a panel. */
  statuses: string[];
  /** amounts[i] belongs to statuses[i]; null = no amount stated at that status (not zero). */
  rows: { label: string; amounts: (number | null)[] }[];
  /** Keys found at data or row level that name a cross-status total; always an integrity failure. */
  forbiddenKeys: string[];
}

const FORBIDDEN = /^(total|sum|grand_?total|combined|all_?statuses)$/i;
/**
 * Phase of each status. The phase sets the mark: before a binding commitment the bar is an
 * outline, a binding amount is a graphite fill, money that has moved carries the focus colour.
 */
type Phase = "pre" | "binding" | "moved" | "operating";
const PHASE: Record<string, Phase> = {
  announcement: "pre",
  authorization: "pre",
  binding: "binding",
  drawdown: "moved",
  expenditure: "moved",
  operational: "operating",
};
const PHASE_LABEL: Record<Phase, string> = {
  pre: "Not yet binding",
  binding: "Legal commitment",
  moved: "Money moved",
  operating: "In operation",
};
const PHASE_FILL: Record<Phase, string | null> = { pre: null, binding: MARK.base, moved: MARK.focus, operating: C.neutralDark };
/**
 * Before a binding commitment: a soft pending fill inside a dashed graphite outline. The fill gives the
 * bar enough weight to be read as a measured length; the dashed edge says the amount is not yet binding.
 */
const PRE = { fill: MARK.pending, line: C.neutralDark, dash: "dash" } as const;
const TITLE: Record<string, string> = {
  announcement: "Announcement",
  authorization: "Authorization",
  binding: "Binding",
  drawdown: "Drawdown",
  expenditure: "Expenditure",
  operational: "Operational",
};

export const statusSeparatedCapital: Renderer<StatusCapitalData> = {
  id: "status-separated-capital",
  parse(d) {
    const o = obj(d, "data");
    const forbidden = Object.keys(o).filter((k) => FORBIDDEN.test(k));
    const rows = arr(o.rows, "data.rows").map((x, i) => {
      const r = obj(x, `data.rows[${i}]`);
      forbidden.push(...Object.keys(r).filter((k) => FORBIDDEN.test(k)).map((k) => `rows[${i}].${k}`));
      return {
        label: str(r.label, `data.rows[${i}].label`),
        amounts: arr(r.amounts, `data.rows[${i}].amounts`).map((v, j) =>
          v === null ? null : num(v, `data.rows[${i}].amounts[${j}]`),
        ),
      };
    });
    return {
      unit: str(o.unit, "data.unit"),
      dp: optNum(o.dp, "data.dp") ?? 0,
      statuses: strList(o.statuses, "data.statuses"),
      rows,
      forbiddenKeys: forbidden,
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...inVocabulary(d.statuses, STATUS_TAXONOMY, "statuses"),
      ...minItems(d.statuses.length, 3, "status panels"),
      ...maxItems(d.statuses.length, 5, "status panels"),
      ...minItems(d.rows.length, 2, "rows"),
      ...maxItems(d.rows.length, 5, "rows"),
      ...uniqueLabels(d.statuses, "statuses"),
      ...uniqueLabels(d.rows.map((r) => r.label)),
      ...d.rows.flatMap((r) => sameLength(r.amounts, d.statuses, `row "${r.label}" amounts vs statuses`)),
      ...nonNegative(d.rows.flatMap((r) => r.amounts.filter((a): a is number => a !== null))),
    ];
    const order = d.statuses.map((s) => (STATUS_TAXONOMY as readonly string[]).indexOf(s));
    if (order.some((v, i) => i > 0 && v <= order[i - 1])) {
      issues.push({ rule: "status-order", message: "statuses must follow the Stratellar status taxonomy order" });
    }
    if (d.forbiddenKeys.length) {
      issues.push({
        rule: "no-cross-status-total",
        message: `amounts at different statuses must never be summed; remove ${d.forbiddenKeys.join(", ")}`,
      });
    }
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const nP = d.statuses.length;
    const nR = d.rows.length;
    const phases = d.statuses.map((s) => PHASE[s] ?? "pre");
    const all = d.rows.flatMap((r) => r.amounts.filter((v): v is number => v !== null));
    const max = niceMax(Math.max(...all, 0) * 1.02);

    // Columns: row labels sized from the longest label, then one panel per status with a gutter between.
    const labelNatural = Math.max(...d.rows.map((r) => textWidth(r.label, TYPE.label)), textWidth(d.unit, TYPE.axis, true)) * 1.14 + 0.3;
    const labelW = Math.min(Math.max(labelNatural, 1.5), a.w * 0.24);
    const gutter = 0.3;
    const panelW = (a.w - labelW - gutter * (nP - 1)) / nP;
    const valueRoom = textWidth(fmt(Math.max(...all, 0), d.dp), TYPE.value, true) * 1.15 + 0.16;
    const barMax = panelW - valueRoom;
    const xP = (p: number) => a.x + labelW + p * (panelW + gutter);
    const sx = scale(0, max, 0, barMax);

    // Head: a phase spanner (key glyph, word, rule across its panels), the status names, then one graphite rule.
    const spanY = a.y;
    const titleY = a.y + 0.34;
    const headRule = titleY + 0.32;
    let p0 = 0;
    for (let p = 1; p <= nP; p++) {
      if (p < nP && phases[p] === phases[p0]) continue;
      const ph = phases[p0];
      const fill = PHASE_FILL[ph];
      const x = xP(p0);
      const w = xP(p - 1) + panelW - x;
      legendItem(h, `legend-${ph}`, x, spanY, PHASE_LABEL[ph], fill ? { fill } : { kind: "box", fill: PRE.fill, line: PRE.line, dash: PRE.dash }, w);
      hairline(h, `phase-rule-${p0}`, "axis", x, spanY + 0.29, w, ph === "moved" ? MARK.focus : C.borderStrong);
      p0 = p;
    }
    h.text("unit", "axis", d.unit, {
      x: a.x, y: titleY, w: labelW - 0.15, h: 0.28, fontSize: TYPE.axis, bold: true, color: C.muted, valign: "bottom",
    });
    d.statuses.forEach((s, p) => {
      h.text(`panel-title-${p}`, "label", TITLE[s] ?? s, {
        x: xP(p), y: titleY, w: panelW, h: 0.28, fontSize: TYPE.label, bold: true, color: phases[p] === "moved" ? MARK.focus : C.ink, valign: "bottom",
      });
    });
    hairline(h, "header-rule", "axis", a.x, headRule, a.w, C.neutralDark);

    const noteH = 0.3;
    const top = headRule + 0.02;
    const avail = a.y + a.h - noteH - top;
    // Rows take the height their wrapped label needs, then share what is left; a long name never spills
    // into the next row. If 12 pt labels cannot fit, the labels step down to the 11 pt floor.
    const linesAt = (pt: number) =>
      d.rows.map((r) => Math.max(1, Math.ceil((textWidth(r.label, pt) * 1.1) / (labelW - 0.2))));
    const needOf = (lines: number[], pt: number) => lines.map((l) => Math.max(0.4, 0.12 + l * pt * 1.2 / 72));
    let labelPt: number = TYPE.label;
    let lines = linesAt(labelPt);
    let need = needOf(lines, labelPt);
    if (need.reduce((s, v) => s + v, 0) > avail) {
      labelPt = TYPE.axis;
      lines = linesAt(labelPt);
      need = needOf(lines, labelPt);
    }
    const needSum = need.reduce((s, v) => s + v, 0);
    const extra = (avail - needSum) / nR;
    const rowHs = need.map((v) => (extra >= 0 ? Math.min(v + extra, Math.max(v, 0.86)) : (v * avail) / needSum));
    const rowTop = rowHs.map((_, i) => top + rowHs.slice(0, i).reduce((s, v) => s + v, 0));
    const bottom = top + rowHs.reduce((s, v) => s + v, 0);
    const barH = Math.min(0.28, Math.min(...rowHs) * 0.46);

    // One zero line per panel: every bar in a panel starts on it, and the scale is the same in each.
    d.statuses.forEach((_, p) => {
      vline(h, `panel-rule-${p}`, "axis", xP(p) - 0.006, top + 0.06, bottom - top - 0.12, C.borderStrong);
    });

    d.rows.forEach((r, i) => {
      const cy = rowTop[i] + rowHs[i] / 2;
      if (i < nR - 1) hairline(h, `row-rule-${i + 1}`, "axis", a.x, rowTop[i] + rowHs[i], a.w, C.border);
      const lh = rowHs[i] - 0.04;
      h.text(`row-label-${i}`, "label", r.label, {
        x: a.x, y: cy - lh / 2, w: labelW - 0.2, h: lh, fontSize: labelPt, color: C.ink, valign: "middle",
      });
      d.statuses.forEach((_, p) => {
        const x = xP(p);
        const v = r.amounts[p];
        if (v === null) {
          h.text(`value-${i}-${p}`, "label", "—", {
            x: x + 0.1, y: cy - 0.14, w: 0.6, h: 0.28, fontSize: TYPE.value, color: C.faint, valign: "middle",
          });
          return;
        }
        const w = Math.max(sx(v), 0.02);
        const fill = PHASE_FILL[phases[p]];
        h.shape(`bar-${i}-${p}`, "data", h.shapes.rect, fill
          ? { x, y: cy - barH / 2, w, h: barH, fill: { color: fill }, line: { color: fill, width: 0 } }
          : { x, y: cy - barH / 2, w, h: barH, fill: { color: PRE.fill }, line: { color: PRE.line, width: 1, dashType: PRE.dash } });
        h.text(`value-${i}-${p}`, "label", fmt(v, d.dp), {
          x: x + w + 0.09, y: cy - 0.14, w: valueRoom, h: 0.28, fontSize: TYPE.value,
          bold: phases[p] === "moved", color: phases[p] === "moved" ? MARK.focus : C.ink, valign: "middle",
        });
      });
    });
    hairline(h, "foot-rule", "axis", a.x, bottom, a.w, C.border);
    h.text("scale-note", "axis", "One scale for every panel; panels are not added together. — = no amount stated, not zero.", {
      x: a.x, y: bottom + 0.05, w: a.w, h: 0.24, fontSize: TYPE.axis, color: C.faint, valign: "middle",
    });
  },
};
