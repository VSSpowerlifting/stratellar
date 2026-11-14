/**
 * Aggregation and origin-concentration measures for tariff-line import data.
 *
 * Rules held here (tested in tests/trade-flows-tungsten.test.ts):
 * - Quantities and values are summed only within one series and one window.
 *   Different units are never added; a series' lines must share both units.
 * - A share with a zero denominator is null, never 0 or NaN.
 * - Two windows are compared only when they cover the same months of their
 *   years (a year-to-date window is never set against a full year).
 * - Country-group codes (Census codes beginning "0") are rejected: only
 *   reported countries of origin enter a total, so a group row cannot be
 *   counted twice.
 * - A row with value but no reported quantity is counted and kept visible;
 *   it adds nothing to that quantity's total.
 */
import type { DetlRecord, Flows } from "./imdb";

export type Measure = "w" | "gross" | "value";
export const MEASURES: readonly Measure[] = ["w", "gross", "value"];

export interface Window {
  id: string;
  label: string;
  year: number;
  /** First and last statistical month covered (1–12). */
  fromMonth: number;
  toMonth: number;
  /** Which fields of which file give the window. */
  file: string;
  basis: "ytd" | "ytdMinusMonth";
}

export function isFullYear(w: Window): boolean {
  return w.fromMonth === 1 && w.toMonth === 12;
}

/** Throws unless the two windows cover identical months of their years. */
export function assertComparable(a: Window, b: Window): void {
  if (a.fromMonth !== b.fromMonth || a.toMonth !== b.toMonth) {
    throw new Error(
      `Windows ${a.id} (months ${a.fromMonth}–${a.toMonth}) and ${b.id} (months ${b.fromMonth}–${b.toMonth}) cover different months and cannot be compared`,
    );
  }
  if (a.year === b.year) throw new Error(`Windows ${a.id} and ${b.id} are the same year`);
}

export interface OriginFlow {
  w: number;
  gross: number;
  value: number;
  /** Entries (Census card count). */
  entries: number;
  /** Detail rows summed (district × rate provision × country subcode). */
  rows: number;
  /** Rows with customs value > 0 and tungsten content reported as 0. */
  rowsValueNoW: number;
  valueNoW: number;
  /** Rows with customs value > 0 and gross quantity reported as 0. */
  rowsValueNoGross: number;
  /** Tungsten content in rows whose W/gross ratio exceeds the series' physical ceiling. */
  wAboveCeiling: number;
  rowsAboveCeiling: number;
}

export function emptyFlow(): OriginFlow {
  return { w: 0, gross: 0, value: 0, entries: 0, rows: 0, rowsValueNoW: 0, valueNoW: 0, rowsValueNoGross: 0, wAboveCeiling: 0, rowsAboveCeiling: 0 };
}

function pick(rec: DetlRecord, basis: Window["basis"]): Flows {
  if (basis === "ytd") return rec.yr;
  const out = {} as Flows;
  for (const k of Object.keys(rec.yr) as (keyof Flows)[]) {
    const v = rec.yr[k] - rec.mo[k];
    if (v < 0) throw new Error(`Negative year-to-date minus month for ${rec.commodity} ${rec.ctyCode} ${k}`);
    out[k] = v;
  }
  return out;
}

export interface AggregateOptions {
  codes: readonly string[];
  window: Window;
  /** Expected statistical year and month of every record in the file. */
  fileYear: number;
  fileMonth: number;
  /** W/gross ratio above which tungsten content is physically implausible. */
  wGrossCeiling: number;
  knownCountries: ReadonlySet<string>;
}

/** Sums detail records into one flow per reported country of origin. */
export function aggregateByOrigin(records: readonly DetlRecord[], o: AggregateOptions): Map<string, OriginFlow> {
  const codes = new Set(o.codes);
  const out = new Map<string, OriginFlow>();
  for (const r of records) {
    if (!codes.has(r.commodity)) continue;
    if (r.year !== o.fileYear || r.month !== o.fileMonth) {
      throw new Error(`Record ${r.commodity} ${r.ctyCode} is ${r.year}-${r.month}, file is ${o.fileYear}-${o.fileMonth}`);
    }
    if (r.ctyCode.startsWith("0")) throw new Error(`Country-group code ${r.ctyCode} found in detail records`);
    if (!o.knownCountries.has(r.ctyCode)) throw new Error(`Country code ${r.ctyCode} is not in the file's country list`);
    const f = pick(r, o.window.basis);
    if (f.cards === 0 && f.conVal === 0 && f.conQy1 === 0 && f.conQy2 === 0) continue;
    const acc = out.get(r.ctyCode) ?? emptyFlow();
    acc.w += f.conQy2;
    acc.gross += f.conQy1;
    acc.value += f.conVal;
    acc.entries += f.cards;
    acc.rows += 1;
    if (f.conVal > 0 && f.conQy2 === 0) { acc.rowsValueNoW += 1; acc.valueNoW += f.conVal; }
    if (f.conVal > 0 && f.conQy1 === 0) acc.rowsValueNoGross += 1;
    if (f.conQy1 > 0 && f.conQy2 / f.conQy1 > o.wGrossCeiling) { acc.wAboveCeiling += f.conQy2; acc.rowsAboveCeiling += 1; }
    out.set(r.ctyCode, acc);
  }
  return out;
}

export function measureOf(f: OriginFlow, m: Measure): number {
  return m === "w" ? f.w : m === "gross" ? f.gross : f.value;
}

export function total(flows: ReadonlyMap<string, OriginFlow>, m: Measure): number {
  let t = 0;
  for (const f of flows.values()) t += measureOf(f, m);
  return t;
}

/** x / denominator, or null when the denominator is zero. */
export function share(x: number, denominator: number): number | null {
  if (denominator === 0) return null;
  return x / denominator;
}

export interface Concentration {
  total: number;
  originsReporting: number;
  originsAtLeast1Pct: number;
  top1: { code: string; share: number } | null;
  top3Share: number | null;
  /** 1 / Σ share² (the inverse Herfindahl–Hirschman index of origin shares). */
  effectiveOrigins: number | null;
}

export function rankOrigins(flows: ReadonlyMap<string, OriginFlow>, m: Measure): Array<[string, number]> {
  return [...flows.entries()]
    .map(([code, f]) => [code, measureOf(f, m)] as [string, number])
    .filter(([, x]) => x > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function concentration(flows: ReadonlyMap<string, OriginFlow>, m: Measure): Concentration {
  const t = total(flows, m);
  const ranked = rankOrigins(flows, m);
  if (t === 0) return { total: 0, originsReporting: 0, originsAtLeast1Pct: 0, top1: null, top3Share: null, effectiveOrigins: null };
  const shares = ranked.map(([, x]) => x / t);
  const hhi = shares.reduce((s, x) => s + x * x, 0);
  return {
    total: t,
    originsReporting: ranked.length,
    originsAtLeast1Pct: shares.filter((s) => s >= 0.01).length,
    top1: { code: ranked[0][0], share: shares[0] },
    top3Share: shares.slice(0, 3).reduce((s, x) => s + x, 0),
    effectiveOrigins: 1 / hhi,
  };
}

export interface ShareChange {
  code: string;
  q0: number;
  q1: number;
  total0: number;
  total1: number;
  share0: number | null;
  share1: number | null;
  /** share1 − share0, as a fraction (×100 for percentage points). */
  shareChange: number | null;
  /** Part of the share change from the origin's own volume: (q1 − q0) / total1. */
  ownVolumeTerm: number | null;
  /** Part from the change in the total: −share0 × (total1 − total0) / total1. */
  totalTerm: number | null;
  ownChangePct: number | null;
  totalChangePct: number | null;
  reading: "share up, own volume down" | "share down, own volume up" | "share and own volume up" | "share and own volume down" | "unchanged" | "not computable";
}

/**
 * Splits an origin's share change into its own-volume term and the change in
 * the total. The two terms sum exactly to the share change.
 */
export function decomposeShareChange(code: string, q0: number, q1: number, total0: number, total1: number): ShareChange {
  const s0 = share(q0, total0);
  const s1 = share(q1, total1);
  if (s0 === null || s1 === null) {
    return { code, q0, q1, total0, total1, share0: s0, share1: s1, shareChange: null, ownVolumeTerm: null, totalTerm: null, ownChangePct: null, totalChangePct: null, reading: "not computable" };
  }
  const ds = s1 - s0;
  const own = (q1 - q0) / total1;
  const tot = (-s0 * (total1 - total0)) / total1;
  const reading: ShareChange["reading"] =
    Math.abs(ds) < 1e-12 ? "unchanged"
      : ds > 0 && q1 < q0 ? "share up, own volume down"
        : ds < 0 && q1 > q0 ? "share down, own volume up"
          : ds > 0 ? "share and own volume up" : "share and own volume down";
  return {
    code, q0, q1, total0, total1, share0: s0, share1: s1, shareChange: ds, ownVolumeTerm: own, totalTerm: tot,
    ownChangePct: q0 === 0 ? null : (q1 - q0) / q0,
    totalChangePct: (total1 - total0) / total0,
    reading,
  };
}

/** Sum of detail rows must equal the official commodity total, field by field. */
export function reconcile(
  detailSum: { conQy1: number; conQy2: number; conVal: number; cards: number },
  official: { conQy1: number; conQy2: number; conVal: number; cards: number },
): string[] {
  const diffs: string[] = [];
  for (const k of ["conQy1", "conQy2", "conVal", "cards"] as const) {
    if (detailSum[k] !== official[k]) diffs.push(`${k}: detail ${detailSum[k]} ≠ official ${official[k]}`);
  }
  return diffs;
}
