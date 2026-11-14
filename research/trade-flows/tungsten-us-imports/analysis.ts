/**
 * Pure analysis over parsed extracts. No file or network access, so tests can
 * drive it with synthetic records.
 */
import type { CommRecord, DetlRecord } from "../lib/imdb";
import {
  MEASURES, aggregateByOrigin, assertComparable, concentration, decomposeShareChange, measureOf, rankOrigins, reconcile, total,
  type Concentration, type Measure, type OriginFlow, type ShareChange, type Window,
} from "../lib/metrics";
import type { SeriesDef } from "./config";

export interface CensusFile {
  id: string;
  year: number;
  month: number;
  detail: DetlRecord[];
  comm: CommRecord[];
  countries: Map<string, string>;
}

export interface SeriesWindowResult {
  series: string;
  window: string;
  origins: Array<{ code: string; flow: OriginFlow }>;
  concentration: Record<Measure, Concentration>;
  totals: { w: number; gross: number; value: number; entries: number; rowsValueNoW: number; wAboveCeiling: number };
}

/** Detail rows must sum to IMP_COMM for every code, in the fields a window uses. */
export function reconcileFile(file: CensusFile, codes: readonly string[]): Array<{ file: string; code: string; basis: string; ok: boolean; diffs: string[] }> {
  const out: Array<{ file: string; code: string; basis: string; ok: boolean; diffs: string[] }> = [];
  for (const code of codes) {
    for (const basis of ["yr", "mo"] as const) {
      const sum = { conQy1: 0, conQy2: 0, conVal: 0, cards: 0 };
      for (const r of file.detail) if (r.commodity === code) {
        sum.conQy1 += r[basis].conQy1; sum.conQy2 += r[basis].conQy2; sum.conVal += r[basis].conVal; sum.cards += r[basis].cards;
      }
      const comm = file.comm.filter((c) => c.commodity === code);
      if (comm.length > 1) throw new Error(`${file.id}: ${comm.length} IMP_COMM rows for ${code}`);
      const official = comm[0]?.[basis] ?? { conQy1: 0, conQy2: 0, conVal: 0, cards: 0 };
      const diffs = reconcile(sum, official);
      out.push({ file: file.id, code, basis, ok: diffs.length === 0, diffs });
    }
  }
  return out;
}

export function analyseSeriesWindow(series: SeriesDef, window: Window, file: CensusFile): SeriesWindowResult {
  const flows = aggregateByOrigin(file.detail, {
    codes: series.codes, window, fileYear: file.year, fileMonth: file.month,
    wGrossCeiling: series.wGrossCeiling, knownCountries: new Set(file.countries.keys()),
  });
  const origins = [...flows.entries()].map(([code, flow]) => ({ code, flow })).sort((a, b) => b.flow.w - a.flow.w || a.code.localeCompare(b.code));
  const conc = Object.fromEntries(MEASURES.map((m) => [m, concentration(flows, m)])) as Record<Measure, Concentration>;
  const sum = (k: keyof OriginFlow) => origins.reduce((s, o) => s + o.flow[k], 0);
  return {
    series: series.id, window: window.id, origins, concentration: conc,
    totals: { w: sum("w"), gross: sum("gross"), value: sum("value"), entries: sum("entries"), rowsValueNoW: sum("rowsValueNoW"), wAboveCeiling: sum("wAboveCeiling") },
  };
}

export interface ComparisonResult {
  series: string;
  comparison: string;
  measure: Measure;
  from: Concentration;
  to: Concentration;
  /** Every origin present in either window, largest first in the later window. */
  changes: ShareChange[];
}

export function compare(a: SeriesWindowResult, b: SeriesWindowResult, wa: Window, wb: Window, comparison: string, measure: Measure): ComparisonResult {
  assertComparable(wa, wb);
  const fa = new Map(a.origins.map((o) => [o.code, o.flow]));
  const fb = new Map(b.origins.map((o) => [o.code, o.flow]));
  const ta = total(fa, measure);
  const tb = total(fb, measure);
  const codes = [...new Set([...fa.keys(), ...fb.keys()])];
  const changes = codes
    .map((c) => decomposeShareChange(c, fa.has(c) ? measureOf(fa.get(c)!, measure) : 0, fb.has(c) ? measureOf(fb.get(c)!, measure) : 0, ta, tb))
    .filter((c) => c.q0 > 0 || c.q1 > 0)
    .sort((x, y) => y.q1 - x.q1 || y.q0 - x.q0 || x.code.localeCompare(y.code));
  return { series: a.series, comparison, measure, from: a.concentration[measure], to: b.concentration[measure], changes };
}

/** Does the leading origin and the direction of its share change agree across measures? */
export function robustness(byMeasure: Record<Measure, ComparisonResult>) {
  const leadFrom = MEASURES.map((m) => byMeasure[m].from.top1?.code ?? null);
  const leadTo = MEASURES.map((m) => byMeasure[m].to.top1?.code ?? null);
  const topFromW = byMeasure.w.from.top1?.code;
  const dir = (m: Measure) => {
    const c = byMeasure[m].changes.find((x) => x.code === topFromW);
    return c?.shareChange == null ? null : Math.sign(c.shareChange);
  };
  const effDir = (m: Measure) => {
    const f = byMeasure[m].from.effectiveOrigins, t = byMeasure[m].to.effectiveOrigins;
    return f == null || t == null ? null : Math.sign(t - f);
  };
  return {
    sameLeaderFrom: leadFrom.every((c) => c === leadFrom[0]),
    sameLeaderTo: leadTo.every((c) => c === leadTo[0]),
    earlierLeader: topFromW ?? null,
    earlierLeaderShareDirection: Object.fromEntries(MEASURES.map((m) => [m, dir(m)])) as Record<Measure, number | null>,
    effectiveOriginsDirection: Object.fromEntries(MEASURES.map((m) => [m, effDir(m)])) as Record<Measure, number | null>,
  };
}

export { rankOrigins };
