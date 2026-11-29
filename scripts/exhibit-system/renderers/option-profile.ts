// K3 option-profile — 2 to 4 options as columns of short structured facts.
// Native table; every cell has a strict character limit so no row reflows.
import { arr, isoDate, obj, oneOf, str } from "../contract";
import { dateOrder, inVocabulary, maxItems, minItems, STATUS_TAXONOMY, uniqueLabels } from "../integrity";
import { C, HEAD_CELL, ROW_RULE, TYPE } from "../primitives";
import type { IntegrityIssue, Renderer, TableCell } from "../types";

export interface OptionProfileData {
  options: {
    label: string;
    instrument: string;
    status: string;
    start: string;
    end: string;
    conditions: string;
    open: string;
  }[];
}

export const LIMITS = { label: 26, instrument: 48, conditions: 64, open: 64 } as const;

/** Approximate Archivo advance widths in em, by glyph class (calibrated against LibreOffice renders, within about 4%). */
function glyphEm(ch: string): number {
  if (ch === " " || "iljI.,:;'|!".includes(ch)) return 0.26;
  if ("frt()-".includes(ch)) return 0.36;
  if ("mwMW".includes(ch)) return 0.84;
  if (/[A-Z]/.test(ch)) return 0.66;
  if (/[0-9]/.test(ch)) return 0.58;
  if ("sczvxyk".includes(ch)) return 0.5;
  return 0.56;
}
/**
 * Width in inches of `text` set in Archivo at `pt`, with 5% slack; bold runs about 6% wider. Used
 * instead of the flat per-character textWidth, which runs 16% narrow on capitals and acronyms.
 */
function archivoWidth(text: string, pt: number, bold = false): number {
  return ([...text].reduce((a, ch) => a + glyphEm(ch), 0) * pt * (bold ? 1.06 : 1) * 1.05) / 72;
}
/** Lines `text` takes in a column `w` inches wide, wrapping word by word as the renderer does. */
function wrapLines(text: string, pt: number, w: number, bold = false): number {
  const sp = archivoWidth(" ", pt, bold);
  let n = 1;
  let cur = -1;
  for (const word of text.split(/\s+/)) {
    const ww = archivoWidth(word, pt, bold);
    if (cur < 0) cur = ww;
    else if (cur + sp + ww <= w + 1e-6) cur += sp + ww;
    else { n += 1; cur = ww; }
  }
  return n;
}

export const optionProfile: Renderer<OptionProfileData> = {
  id: "option-profile",
  parse(d) {
    const o = obj(d, "data");
    return {
      options: arr(o.options, "data.options").map((x, i) => {
        const p = `data.options[${i}]`;
        const r = obj(x, p);
        return {
          label: str(r.label, `${p}.label`),
          instrument: str(r.instrument, `${p}.instrument`),
          status: oneOf(r.status, STATUS_TAXONOMY, `${p}.status`),
          start: isoDate(r.start, `${p}.start`),
          end: isoDate(r.end, `${p}.end`),
          conditions: str(r.conditions, `${p}.conditions`),
          open: str(r.open, `${p}.open`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.options.length, 2, "options"),
      ...maxItems(d.options.length, 4, "options"),
      ...uniqueLabels(d.options.map((o) => o.label), "option labels"),
      ...inVocabulary(d.options.map((o) => o.status), STATUS_TAXONOMY, "status"),
    ];
    d.options.forEach((o) => {
      issues.push(...dateOrder(o.start, o.end, `${o.label} timing`));
      (["label", "instrument", "conditions", "open"] as const).forEach((k) => {
        if (o[k].length > LIMITS[k]) {
          issues.push({ rule: "cell-length", message: `${o.label}.${k} is ${o[k].length} characters; limit ${LIMITS[k]}` });
        }
      });
    });
    return issues;
  },
  render(h, d) {
    const { x, y, w } = h.area;
    const n = d.options.length;
    const lineH = (pt: number) => (pt * 1.22) / 72;
    const lines = (text: string, pt: number, cw: number, bold = false) =>
      wrapLines(text, pt, Math.max(0.2, cw), bold);
    const fields: [string, (o: OptionProfileData["options"][number]) => string][] = [
      ["Instrument", (o) => o.instrument],
      ["Status", (o) => o.status.charAt(0).toUpperCase() + o.status.slice(1)],
      ["Timing", (o) => `${o.start} to ${o.end}`],
      ["Conditions", (o) => o.conditions],
      ["Open question", (o) => o.open],
    ];
    const labelW = Math.max(1.5, ...fields.map(([name]) => archivoWidth(name, TYPE.label, true) + 0.2));
    const colW = (w - labelW) / n;
    const padX = 0.16;
    const textW = colW - 2 * padX;
    // Every row is sized to its longest cell, then the spare height is shared out so the table
    // fills the area with an even rhythm instead of floating at the top.
    const padT = 0.1;
    const padB = 0.08;
    const headH = Math.max(0.46, Math.max(...d.options.map((o) => lines(o.label, TYPE.value, textW, true))) * lineH(TYPE.value) + 0.18);
    const need = fields.map(([, get], i) =>
      Math.max(...d.options.map((o) => lines(get(o), TYPE.label, textW, i === 1))) * lineH(TYPE.label) + padT + padB);
    const spare = h.area.h - headH - need.reduce((a, b) => a + b, 0);
    const rowHs = need.map((v) => v + Math.max(0, Math.min(0.22, spare / fields.length)));
    const rows: TableCell[][] = [
      [
        { text: "Option", options: { ...HEAD_CELL, align: "left", margin: [0.04, 0.08, 0.08, 0] } },
        ...d.options.map((o): TableCell => ({
          text: o.label,
          options: { ...HEAD_CELL, fontSize: TYPE.value, color: C.ink, align: "left", margin: [0.04, padX, 0.08, padX] },
        })),
      ],
      ...fields.map(([name, get], i): TableCell[] => [
        {
          text: name,
          options: { fontSize: TYPE.axis, bold: true, color: C.muted, valign: "top", fill: { color: C.paper }, margin: [padT + 0.015, 0.08, padB, 0], border: ROW_RULE },
        },
        ...d.options.map((o): TableCell => ({
          text: get(o),
          options: {
            fontSize: TYPE.label, color: C.ink, valign: "top", fill: { color: C.paper }, bold: i === 1,
            margin: [padT, padX, padB, padX], border: ROW_RULE,
          },
        })),
      ]),
    ];
    h.table("profile-table", rows, {
      x, y, w, colW: [labelW, ...d.options.map(() => colW)], rowH: [headH, ...rowHs], fontSize: TYPE.label,
    });
  },
};
