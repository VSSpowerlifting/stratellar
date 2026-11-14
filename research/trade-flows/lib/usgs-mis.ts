/**
 * Interprets Table 2 ("U.S. imports for consumption of tungsten, by country or
 * locality") of the USGS Mineral Industry Surveys monthly tungsten workbooks.
 *
 * Three layouts appear between 2022 and 2026; columns are found by header
 * text, never by position. Cells keep their published rounding: "(2)", "(3)"
 * and "<0.5" mean less than half a tonne, "--" means zero in the older
 * layout, a trailing "r" marks a revision.
 */
import type { SheetGrid } from "./xlsx";

export type MisProduct = "ores" | "apt" | "ferro" | "powder" | "carbide" | "other" | "total" | "ytd";

export interface MisValue {
  /** Tonnes of tungsten content as published; null when "less than half a unit" or not applicable. */
  t: number | null;
  lessThanHalf: boolean;
  revised: boolean;
  raw: string;
}

export function parseMisValue(raw: string): MisValue {
  const s = raw.trim();
  if (/^(\(\d\)|<0\.5)$/.test(s)) return { t: null, lessThanHalf: true, revised: false, raw };
  if (/^(--|—|-|XX|NA|W)$/.test(s)) return { t: s === "--" ? 0 : null, lessThanHalf: false, revised: false, raw };
  const m = s.match(/^([\d,]+(?:\.\d+)?)\s*([rep])?$/);
  if (!m) throw new Error(`USGS MIS: unreadable value "${raw}"`);
  return { t: Number(m[1].replace(/,/g, "")), lessThanHalf: false, revised: m[2] === "r", raw };
}

function classifyHeader(text: string): MisProduct | null {
  const t = text.toLowerCase().replace(/\s+/g, " ");
  if (/year.?to.?date|year to/.test(t)) return "ytd";
  if (/ores|concen/.test(t)) return "ores";
  if (/ammonium/.test(t)) return "apt";
  if (/ferro/.test(t)) return "ferro";
  if (/carbide/.test(t)) return "carbide";
  if (/metal|powder/.test(t)) return "powder";
  if (/other/.test(t)) return "other";
  if (/total/.test(t)) return "total";
  return null;
}

export interface MisTable {
  columns: Partial<Record<MisProduct, string>>;
  /** Summary rows above the country detail, with the year heading they sit under. */
  summaries: Array<{ year: number | null; label: string; values: Partial<Record<MisProduct, MisValue>> }>;
  /** Country rows for the issue month. */
  countries: Array<{ name: string; values: Partial<Record<MisProduct, MisValue>> }>;
  /** The issue month's "Total" row. */
  monthTotal: Partial<Record<MisProduct, MisValue>>;
}

/**
 * Midpoint and half-width of the interval a published cell can stand for.
 * USGS rounds to no more than three significant digits, so 1,230 stands for
 * [1,225, 1,235) and 67 for [66.5, 67.5); "<0.5" stands for [0, 0.5).
 */
export function cellInterval(v: MisValue): { mid: number; half: number } | null {
  if (v.lessThanHalf) return { mid: 0.25, half: 0.25 };
  if (v.t === null) return null;
  const digits = Math.floor(v.t).toString().length;
  return { mid: v.t, half: digits > 3 ? 0.5 * 10 ** (digits - 3) : 0.5 };
}

/** Sums cells, carrying the rounding interval. Null if any cell is not a number. */
export function sumCells(cells: ReadonlyArray<MisValue | undefined>): { t: number; tolerance: number } | null {
  let t = 0, tolerance = 0;
  for (const c of cells) {
    if (!c) return null;
    const i = cellInterval(c);
    if (!i) return null;
    t += i.mid; tolerance += i.half;
  }
  return { t, tolerance };
}

export function interpretTable2(sheet: SheetGrid): MisTable {
  const headerRows = sheet.rows.filter((row) => row.r <= 8 && Object.values(row.cells).some((v) => /ores|concen|ammonium/i.test(v)));
  if (!headerRows.length) throw new Error("USGS MIS T2: header not found");
  const firstHeader = headerRows[0].r;
  // Header rows: near the first header, with at least one text cell beyond column A and no numeric cell.
  const numeric = /^[\d,.()<\s—-]+\s*r?$/;
  const headerBand = sheet.rows.filter((row) => {
    if (row.r < firstHeader - 2 || row.r > firstHeader + 2 || row.r > 8) return false;
    const rest = Object.entries(row.cells).filter(([c]) => c !== "A").map(([, v]) => v);
    return rest.length > 0 && rest.every((v) => !numeric.test(v.trim()));
  });
  const colText = new Map<string, string>();
  for (const row of headerBand) for (const [col, v] of Object.entries(row.cells)) if (col !== "A") colText.set(col, `${colText.get(col) ?? ""} ${v}`);
  const columns: MisTable["columns"] = {};
  for (const [col, text] of colText) {
    const p = classifyHeader(text);
    if (p && !columns[p]) columns[p] = col;
  }
  for (const p of ["ores", "apt", "powder", "carbide", "total"] as const) if (!columns[p]) throw new Error(`USGS MIS T2: column for ${p} not found`);
  const lastHeader = Math.max(...headerBand.map((r) => r.r));
  const body = sheet.rows.filter((row) => row.r > lastHeader && row.cells.A !== undefined);
  const values = (cells: Record<string, string>) => {
    const out: Partial<Record<MisProduct, MisValue>> = {};
    for (const [p, col] of Object.entries(columns) as [MisProduct, string][]) if (cells[col] !== undefined) out[p] = parseMisValue(cells[col]);
    return out;
  };
  const hasNumbers = (cells: Record<string, string>) => Object.values(columns).some((c) => cells[c] !== undefined);
  // The month's Total closes a run of country rows. A January issue also carries the previous year's
  // Total directly under its year heading, with no country rows above it; that one is a summary.
  const totalIdx = body.findIndex((row, i) => row.cells.A.trim() === "Total" && i > 0 && hasNumbers(body[i - 1].cells));
  if (totalIdx < 0) throw new Error("USGS MIS T2: month Total row not found");
  let start = totalIdx;
  while (start > 0 && hasNumbers(body[start - 1].cells)) start -= 1;
  const countries = body.slice(start, totalIdx).map((row) => ({ name: row.cells.A.trim(), values: values(row.cells) }));
  const summaries: MisTable["summaries"] = [];
  let year: number | null = null;
  body.forEach((row, i) => {
    if (i >= start && i <= totalIdx) return;
    const label = row.cells.A.trim();
    const y = label.match(/^(20\d\d)\b/);
    if (!hasNumbers(row.cells)) { if (y) year = Number(y[1]); return; }
    if (/^\d?Includes|^\d?Less than|^\d?Data|^XX/.test(label)) return;
    if (y && /^(20\d\d):?$/.test(label)) summaries.push({ year: Number(y[1]), label: "January–December", values: values(row.cells) });
    else summaries.push({ year, label: label.replace(/^([A-Z][a-z]+)-([A-Z][a-z]+)$/, "$1–$2"), values: values(row.cells) });
  });
  return { columns, summaries, countries, monthTotal: values(body[totalIdx].cells) };
}
