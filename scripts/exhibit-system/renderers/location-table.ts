// K5 location-table — the plain alternative to a decorative map: sites listed
// by jurisdiction in a native table, with group header rows (or, when those rows
// would overrun the area, a jurisdiction column). No coordinates, no map graphic,
// no total across capacity units.
import { arr, obj, oneOf, optNum, str } from "../contract";
import { inVocabulary, maxItems, minItems, STATUS_TAXONOMY, uniqueLabels } from "../integrity";
import { C, fmt, HEAD_CELL, ROW_RULE, TYPE } from "../primitives";
import type { IntegrityIssue, Renderer, TableCell } from "../types";

export interface LocationTableData {
  sites: {
    id: string;
    jurisdiction: string;
    region: string;
    stage: string;
    status: string;
    capacity: number | null;
    unit: string;
  }[];
}

/** Approximate Archivo advance widths in em, by glyph class (calibrated against LibreOffice renders). */
function glyphEm(ch: string): number {
  if (ch === " " || "iljI.,:;'|!".includes(ch)) return 0.26;
  if ("frt()-".includes(ch)) return 0.36;
  if ("mwMW".includes(ch)) return 0.84;
  if (/[A-Z]/.test(ch)) return 0.66;
  if (/[0-9]/.test(ch)) return 0.58;
  if ("sczvxyk".includes(ch)) return 0.5;
  return 0.56;
}
/** Width in inches of `text` set in Archivo at `pt`; bold runs about 6% wider. */
function archivoWidth(text: string, pt: number, bold = false): number {
  return ([...text].reduce((a, ch) => a + glyphEm(ch), 0) * pt * (bold ? 1.06 : 1)) / 72;
}

export const locationTable: Renderer<LocationTableData> = {
  id: "location-table",
  parse(d) {
    const o = obj(d, "data");
    return {
      sites: arr(o.sites, "data.sites").map((x, i) => {
        const p = `data.sites[${i}]`;
        const r = obj(x, p);
        return {
          id: str(r.id, `${p}.id`),
          jurisdiction: str(r.jurisdiction, `${p}.jurisdiction`),
          region: str(r.region, `${p}.region`),
          stage: str(r.stage, `${p}.stage`),
          status: oneOf(r.status, STATUS_TAXONOMY, `${p}.status`),
          capacity: optNum(r.capacity, `${p}.capacity`) ?? null,
          unit: str(r.unit, `${p}.unit`),
        };
      }),
    };
  },
  check(d) {
    const issues: IntegrityIssue[] = [
      ...minItems(d.sites.length, 3, "sites"),
      ...maxItems(d.sites.length, 10, "sites"),
      ...uniqueLabels(d.sites.map((s) => s.id), "site ids"),
      ...inVocabulary(d.sites.map((s) => s.status), STATUS_TAXONOMY, "status"),
      ...maxItems(new Set(d.sites.map((s) => s.jurisdiction)).size, 4, "jurisdiction groups"),
    ];
    for (let i = 1; i < d.sites.length; i++) {
      const a = d.sites[i - 1];
      const b = d.sites[i];
      if (a.jurisdiction > b.jurisdiction || (a.jurisdiction === b.jurisdiction && a.id > b.id)) {
        issues.push({ rule: "sorted-order", message: `sites must be sorted by jurisdiction then id; ${b.id} follows ${a.id}` });
        break;
      }
    }
    d.sites.forEach((s) => {
      if (s.capacity !== null && s.capacity < 0) issues.push({ rule: "magnitude-nonnegative", message: `${s.id} capacity is negative` });
      if (s.region.length > 22 || s.stage.length > 20 || s.unit.length > 26) {
        issues.push({ rule: "cell-length", message: `${s.id}: region ≤22, stage ≤20, unit ≤26 characters` });
      }
    });
    return issues;
  },
  render(h, d) {
    const { x, y, w } = h.area;
    type Site = LocationTableData["sites"][number];
    const groups = [...new Set(d.sites.map((s) => s.jurisdiction))];
    const nRows = d.sites.length + groups.length;
    // Up to 10 sites and 4 group heads share the area: the densest sets step down to the 11 pt dense-cell size.
    const pt = nRows > 12 ? TYPE.dense : TYPE.label;
    const lineH = (p: number) => (p * 1.22) / 72;
    // Column widths decide whether a row wraps, and wraps decide whether ten sites fit, so widths use
    // a per-glyph Archivo estimate (within about 4% of the rendered text) with 5% slack, rather than
    // the flat per-character textWidth.
    const est = (text: string, p: number, bold = false) => archivoWidth(text, p, bold) * 1.05;
    // Word-by-word wrap count, so a column narrowed to a word boundary is counted as the renderer breaks it.
    const lines = (text: string, p: number, cw: number, bold = false) => {
      const sp = est(" ", p, bold);
      let n = 1;
      let cur = -1;
      for (const word of text.split(/\s+/)) {
        const ww = est(word, p, bold);
        if (cur < 0) cur = ww;
        else if (cur + sp + ww <= cw + 1e-6) cur += sp + ww;
        else { n += 1; cur = ww; }
      }
      return n;
    };
    const status = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);
    // Capacities print as stated: 0.5 stays 0.5 (units differ by row, so decimals are per row).
    const capDp = (v: number) => Math.min(3, (String(v).split(".")[1] ?? "").length);
    const capText = (s: Site) => (s.capacity === null ? "Not stated" : fmt(s.capacity, capDp(s.capacity)));
    const padX = 0.07;
    const firstOf = (i: number) => i === 0 || d.sites[i - 1].jurisdiction !== d.sites[i].jurisdiction;
    const lastOf = (i: number) => i === d.sites.length - 1 || d.sites[i + 1].jurisdiction !== d.sites[i].jurisdiction;

    /**
     * Lays the table out in one of two forms. "rows" puts each jurisdiction on a bold group row
     * above its sites; "column" names the jurisdiction once, in a first column, beside the group's
     * first site, and closes each group with a heavier rule. The column form needs no group rows,
     * so it is used when the group rows would overrun the area and the column form fits.
     */
    const plan = (byCol: boolean) => {
      const off = byCol ? 1 : 0;
      const heads = [...(byCol ? ["Jurisdiction"] : []), "Site", "Region", "Stage", "Status", "Capacity", "Capacity unit"];
      const capK = 4 + off;
      const cellsOf = (s: Site, i: number) => [
        ...(byCol ? [firstOf(i) ? s.jurisdiction : ""] : []),
        s.id, s.region, s.stage, status(s.status), capText(s), s.unit,
      ];
      const isBold = (k: number) => byCol && k === 0;
      const cols = heads.map((_, k) => d.sites.map((s, i) => cellsOf(s, i)[k]));
      // Each column starts at its one-line width. Status and capacity never wrap; the text columns
      // may, down to their longest word. When the one-line widths overrun the area, every
      // combination of text-column widths (each at one of its cells' break points) is tried and the
      // one that wraps the fewest lines wins, so a wrap is spent where a row already wraps.
      const nat = cols.map((c, k) => c.map((t) => (t === "" ? 0 : est(t, pt, isBold(k)) + 2 * padX)));
      const headW = heads.map((t) => est(t, HEAD_CELL.fontSize, true) + 2 * padX);
      const widths = heads.map((_, k) => Math.max(headW[k], ...nat[k], 0.7));
      widths[off] = Math.min(widths[off], w > 10 ? 3.4 : 2.4);
      const wrapCols = [...(byCol ? [0] : []), off, off + 1, off + 2, off + 5];
      const minW = heads.map((_, k) => (wrapCols.includes(k)
        ? Math.max(headW[k], 0.8, ...cols[k].flatMap((t) => t.split(/\s+/)).filter((wd) => wd !== "").map((wd) => est(wd, pt, isBold(k)) + 2 * padX))
        : widths[k]));
      let deficit = widths.reduce((acc, v) => acc + v, 0) - w;
      if (deficit > 1e-6) {
        const fixedW = widths.reduce((acc, v, k) => acc + (wrapCols.includes(k) ? 0 : v), 0);
        const levels = wrapCols.map((k) => [...new Set([widths[k], minW[k], ...nat[k]])]
          .filter((v) => v >= minW[k] - 1e-9 && v <= widths[k] + 1e-9).sort((p, q) => q - p));
        // lineTab[c][l][i]: lines of site i's cell in wrap column c at level l.
        const lineTab = wrapCols.map((k, c) => levels[c].map((lv) => cols[k].map((t) => lines(t, pt, lv - 2 * padX, isBold(k)))));
        let best: { pick: number[]; cost: number } | null = null;
        const pick = wrapCols.map(() => 0);
        const walk = (c: number, used: number) => {
          if (c === wrapCols.length) {
            const cost = d.sites.reduce((acc, _, i) => acc + Math.max(...pick.map((l, cc) => lineTab[cc][l][i])), 0);
            if (!best || cost < best.cost - 1e-9) best = { pick: [...pick], cost };
            return;
          }
          levels[c].forEach((lv, l) => {
            if (used + lv > w + 1e-9) return;
            pick[c] = l;
            walk(c + 1, used + lv);
          });
        };
        walk(0, fixedW);
        const found = best as { pick: number[]; cost: number } | null;
        if (found) {
          wrapCols.forEach((k, c) => { widths[k] = levels[c][found.pick[c]]; });
          deficit = widths.reduce((acc, v) => acc + v, 0) - w;
        }
      }
      if (deficit > 1e-6) { const k = w / widths.reduce((acc, v) => acc + v, 0); widths.forEach((_, i) => { widths[i] *= k; }); }
      // Spare width goes to the text columns (not between a capacity and its unit).
      const spare = w - widths.reduce((acc, v) => acc + v, 0);
      if (spare > 1e-6) [0.2, 0.3, 0.25, 0.25].forEach((share, j) => { widths[off + j] += spare * share; });
      // Row needs count every cell's wrap, not only the site name.
      const siteNeed = (vpad: number) => d.sites.map((s, i) => Math.max(...cellsOf(s, i).map((t, k) => lines(t, pt, widths[k] - 2 * padX, isBold(k)))) * lineH(pt) + vpad);
      // Three densities: a roomy set opens a gap above each group; a fuller one closes it; a full
      // ten-site set also tightens the head and the cell padding (never the 11 pt type).
      const tiers = [
        { vpad: 0.08, gap: groups.length > 3 ? 0.06 : 0.1, headH: 0.4 },
        { vpad: 0.06, gap: 0.03, headH: 0.4 },
        { vpad: 0.05, gap: 0, headH: 0.34 },
      ];
      const fill = (t: (typeof tiers)[number]) => {
        const need = [...siteNeed(t.vpad), ...(byCol ? [] : groups.map(() => lineH(pt) + t.vpad + t.gap))];
        return { need, avail: h.area.h - t.headH, sum: need.reduce((acc, v) => acc + v, 0) };
      };
      const tier = tiers.find((t) => fill(t).sum <= h.area.h - t.headH) ?? tiers[tiers.length - 1];
      const F = fill(tier);
      return { byCol, heads, capK, widths, tier, F, fits: F.sum <= F.avail + 1e-6, cellsOf };
    };

    const asRows = plan(false);
    const asCol = asRows.fits ? asRows : plan(true);
    const P = asCol.fits ? asCol : asRows;
    const { heads, capK, widths, F } = P;
    const headH = P.tier.headH;
    // Spare height raises the shortest rows first (a water level), never above 0.36 in.
    const level = (() => {
      const sum = (lv: number) => F.need.reduce((acc, v) => acc + Math.max(v, lv), 0);
      if (sum(0.36) <= F.avail) return 0.36;
      let lo = 0;
      let hi = 0.36;
      for (let k = 0; k < 40; k++) {
        const mid = (lo + hi) / 2;
        if (sum(mid) > F.avail) hi = mid;
        else lo = mid;
      }
      return lo;
    })();
    const siteH = F.need.slice(0, d.sites.length).map((v) => Math.max(v, level));
    const groupH = F.need.slice(d.sites.length).map((v) => Math.max(v, level));
    const none = { type: "none" };
    const closeRule = [none, none, { type: "solid", pt: 0.75, color: C.borderStrong }, none];
    const hdr = (text: string, align: "left" | "right", left: number): TableCell => ({
      text, options: { ...HEAD_CELL, align, margin: [0.03, padX, 0.07, left] },
    });
    // The jurisdiction column sits flush with the area's left edge, like the group names it replaces.
    const rows: TableCell[][] = [heads.map((t, k) => hdr(t, k === capK ? "right" : "left", P.byCol && k === 0 ? 0 : padX))];
    const rowHs: number[] = [headH];
    const siteRow = (s: Site, i: number): TableCell[] => {
      const border = P.byCol && lastOf(i) && i < d.sites.length - 1 ? closeRule : ROW_RULE;
      const cell = (text: string, extra: Record<string, unknown> = {}): TableCell => ({
        text, options: { fontSize: pt, color: C.ink, valign: "middle", fill: { color: C.paper }, margin: [0.02, padX, 0.02, padX], border, ...extra },
      });
      return [
        // The jurisdiction stands once, at the top of its group, with no rule until the group closes.
        ...(P.byCol ? [cell(firstOf(i) ? s.jurisdiction : "", { bold: true, valign: "top", margin: [0.04, padX, 0.02, 0], border: lastOf(i) ? border : [none, none, none, none] })] : []),
        cell(s.id),
        cell(s.region),
        cell(s.stage),
        cell(status(s.status)),
        s.capacity === null ? cell("Not stated", { align: "right", color: C.muted }) : cell(capText(s), { align: "right" }),
        cell(s.unit, { color: C.muted }),
      ];
    };
    if (P.byCol) {
      d.sites.forEach((s, i) => { rows.push(siteRow(s, i)); rowHs.push(siteH[i]); });
    } else {
      groups.forEach((g, gi) => {
        const members = d.sites.filter((s) => s.jurisdiction === g);
        rows.push([
          {
            text: `${g}  ·  ${members.length} ${members.length === 1 ? "site" : "sites"}`,
            options: { colspan: 6, bold: true, fontSize: pt, color: C.ink, fill: { color: C.paper }, valign: "bottom", margin: [0, padX, 0.03, padX], border: closeRule },
          },
        ]);
        rowHs.push(groupH[gi]);
        for (const s of members) {
          const i = d.sites.indexOf(s);
          rows.push(siteRow(s, i));
          rowHs.push(siteH[i]);
        }
      });
    }
    h.table("location-table", rows, { x, y, w, colW: widths, rowH: rowHs, fontSize: pt });
  },
};
