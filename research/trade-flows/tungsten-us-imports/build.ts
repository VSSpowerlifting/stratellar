/**
 * Stage 2 (offline; reads only extract/): rebuild every output in out/.
 *
 *   npm run trade:tungsten:build
 *
 * Verifies extract/manifest.json against its pinned SHA-256 and each extract
 * against the manifest, reconciles detail rows to Census commodity totals,
 * checks units and the tariff crosswalk, then writes the normalized data,
 * comparisons, cross-checks and the local exhibit. No wall-clock reads.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseComm, parseConcord, parseCountry, parseDetl, splitLines } from "../lib/imdb";
import { readVerified, sha256, stableJson, toCsv, writeFile } from "../lib/io";
import { MEASURES, type Measure, type Window } from "../lib/metrics";
import { interpretTable2, sumCells, type MisProduct, type MisTable, type MisValue } from "../lib/usgs-mis";
import type { SheetGrid } from "../lib/xlsx";
import { analyseSeriesWindow, compare, reconcileFile, robustness, type CensusFile, type ComparisonResult, type SeriesWindowResult } from "./analysis";
import {
  CENSUS_FILES, COMPARISONS, DETAIL_CODES, EVALUATED_CODES, EXCLUDED_LINES, EXTRACT_MANIFEST_SHA256, PILOT_ID, RETRIEVED_ON, SERIES,
  USGS_MONTHLY, USGS_NAME_TO_CENSUS, VINTAGE, WINDOWS,
} from "./config";
import { renderExhibit } from "./exhibit";

const PILOT = __dirname;
const OUT = join(PILOT, "out");

function fail(msg: string): never {
  console.error(`✗ build ${PILOT_ID}: ${msg}`);
  process.exit(1);
}

// 1. Verify extracts.
const manifestBuf = readVerified(join(PILOT, "extract", "manifest.json"), EXTRACT_MANIFEST_SHA256);
const manifest = JSON.parse(manifestBuf.toString("utf8")) as {
  raw: Array<{ kind: string; file: string; url: string; bytes: number; sha256: string; lastModified: string; members?: Array<{ name: string; modified: string; crc32: string; bytes: number }> }>;
  extracts: Array<{ path: string; sha256: string; bytes: number }>;
};
const extractText = new Map<string, string>();
// Census fixed-width files are single-byte text; the JSON extracts are UTF-8.
for (const e of manifest.extracts) extractText.set(e.path, readVerified(join(PILOT, e.path), e.sha256, e.bytes).toString(e.path.endsWith(".json") ? "utf8" : "latin1"));
const ex = (p: string) => extractText.get(p) ?? fail(`extract ${p} missing from manifest`);

// 2. Parse Census files.
const files = new Map<string, CensusFile>();
const concordByFile = new Map<string, ReturnType<typeof parseConcord>[]>();
for (const f of CENSUS_FILES) {
  const base = `extract/census-imdb/${f.id}`;
  const countries = new Map(splitLines(ex(`${base}/COUNTRY.txt`)).map((l) => parseCountry(l)).map((c) => [c.code, c.name] as [string, string]));
  files.set(f.id, {
    id: f.id, year: f.year, month: f.month, countries,
    detail: splitLines(ex(`${base}/IMP_DETL.extract.txt`)).map(parseDetl),
    comm: splitLines(ex(`${base}/IMP_COMM.extract.txt`)).map(parseComm),
  });
  concordByFile.set(f.id, splitLines(ex(`${base}/CONCORD.extract.txt`)).map(parseConcord));
}

// 3. Reconcile detail rows to official commodity totals.
const reconciliation = [...files.values()].flatMap((f) => reconcileFile(f, DETAIL_CODES));
const badRec = reconciliation.filter((r) => !r.ok);
if (badRec.length) fail(`detail rows do not reconcile to IMP_COMM: ${badRec.map((r) => `${r.file} ${r.code} ${r.basis} ${r.diffs.join("; ")}`).join(" | ")}`);

// 4. Units and descriptions in the Census concordance.
const concordance: Record<string, Record<string, { description: string; unitQy1: string; unitQy2: string }>> = {};
for (const [id, rows] of concordByFile) {
  for (const code of EVALUATED_CODES) {
    const r = rows.find((x) => x.commodity === code);
    if (!r) fail(`${id}: concordance has no line ${code}`);
    (concordance[code] ??= {})[id] = { description: r.description, unitQy1: r.unitQy1, unitQy2: r.unitQy2 };
  }
}
for (const s of SERIES) for (const code of s.codes) for (const [id, u] of Object.entries(concordance[code])) {
  if (u.unitQy1 !== "KG" || u.unitQy2 !== "CKG") fail(`${id} ${code}: units ${u.unitQy1}/${u.unitQy2}, expected KG/CKG`);
}

// 5. USITC tariff schedule crosswalk.
type HtsRow = { htsno: string; indent: string | number; description: string; units?: string[]; general?: string; special?: string; other?: string; footnotes?: Array<{ value?: string }> };
const htsEditions = manifest.extracts.filter((e) => e.path.startsWith("extract/usitc-hts/")).map((e) => ({
  edition: e.path.replace(/^extract\/usitc-hts\//, "").replace(/\.lines\.json$/, ""),
  rows: JSON.parse(ex(e.path)) as HtsRow[],
}));
const dotted = (c: string) => `${c.slice(0, 4)}.${c.slice(4, 6)}.${c.slice(6, 8)}.${c.slice(8, 10)}`;
const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const crosswalk = EVALUATED_CODES.map((code) => {
  const editions = htsEditions.map(({ edition, rows }) => {
    const row = rows.find((r) => r.htsno === dotted(code));
    const parent8 = rows.find((r) => r.htsno === dotted(code).slice(0, 10));
    return {
      edition,
      present: Boolean(row),
      description: row ? norm(row.description) : null,
      units: row?.units ?? null,
      generalRate: row ? norm(row.general || parent8?.general || "") : null,
      footnotes: [...(row?.footnotes ?? []), ...(parent8 && parent8 !== row ? parent8.footnotes ?? [] : [])].map((f) => norm(f.value ?? "")).filter(Boolean),
    };
  });
  const sig = (e: (typeof editions)[number]) => JSON.stringify([e.present, e.description, e.units, e.generalRate]);
  const stable = editions.every((e) => sig(e) === sig(editions[0]));
  const series = SERIES.find((s) => s.codes.includes(code));
  return {
    code, dotted: dotted(code), series: series?.id ?? null,
    excludedReason: EXCLUDED_LINES.find((l) => l.code === code)?.reason ?? null,
    censusDescription: concordance[code].IMDB2609.description,
    censusUnits: `${concordance[code].IMDB2609.unitQy1}${concordance[code].IMDB2609.unitQy2 ? ` / ${concordance[code].IMDB2609.unitQy2}` : ""}`,
    unchangedAcrossEditions: stable,
    editions,
  };
});
for (const c of crosswalk) if (c.series && !c.unchangedAcrossEditions) fail(`classification break in ${c.dotted}: review before comparing years`);
const chapter99 = (htsEditions.find((e) => e.edition === "hts_2025_basic_edition_json")?.rows ?? [])
  .filter((r) => r.htsno.startsWith("9903.91.")).map((r) => ({ htsno: r.htsno, general: norm(r.general ?? ""), description: norm(r.description) }));

// 6. Origin names (latest vintage), with any label changes across vintages.
const latestNames = files.get("IMDB2609")!.countries;
const nameChanges: Array<{ code: string; names: string[] }> = [];
for (const code of latestNames.keys()) {
  const names = [...new Set([...files.values()].map((f) => f.countries.get(code)).filter((x): x is string => Boolean(x)))];
  if (names.length > 1) nameChanges.push({ code, names });
}
const SMALL = new Set(["and", "of", "the"]);
const display = (code: string) => (latestNames.get(code) ?? code).toLowerCase().split(" ").map((w, i) => (i > 0 && SMALL.has(w) ? w : w.replace(/^\(?./, (c) => c.toUpperCase()))).join(" ");

// 7. Series × window results.
const windowById = new Map(WINDOWS.map((w) => [w.id, w]));
const results = new Map<string, SeriesWindowResult>();
for (const s of SERIES) for (const w of WINDOWS) results.set(`${s.id}|${w.id}`, analyseSeriesWindow(s, w, files.get(w.file)!));
const R = (s: string, w: string) => results.get(`${s}|${w}`)!;

// 8. Comparisons, all measures.
const comparisons: ComparisonResult[] = [];
const robust: Array<{ series: string; comparison: string } & ReturnType<typeof robustness>> = [];
for (const s of SERIES) for (const c of COMPARISONS) {
  const by = Object.fromEntries(MEASURES.map((m) => [m, compare(R(s.id, c.from), R(s.id, c.to), windowById.get(c.from)!, windowById.get(c.to)!, c.id, m)])) as Record<Measure, ComparisonResult>;
  comparisons.push(...MEASURES.map((m) => by[m]));
  robust.push({ series: s.id, comparison: c.id, ...robustness(by) });
}

// 9. Coverage of the tungsten-content denominator (official totals).
const commFor = (f: CensusFile, code: string, w: Window) => {
  const c = f.comm.find((x) => x.commodity === code);
  if (!c) return { w: 0, gross: 0, value: 0 };
  const pick = (k: "conQy2" | "conQy1" | "conVal") => (w.basis === "ytd" ? c.yr[k] : c.yr[k] - c.mo[k]);
  return { w: pick("conQy2"), gross: pick("conQy1"), value: pick("conVal") };
};
const coverage = WINDOWS.flatMap((w) => EVALUATED_CODES.map((code) => {
  const t = commFor(files.get(w.file)!, code, w);
  const unit2 = concordance[code][w.file].unitQy2;
  return { window: w.id, code: dotted(code), series: SERIES.find((s) => s.codes.includes(code))?.id ?? "excluded", unit2: unit2 || "none", w_kg: unit2 === "CKG" ? t.w : null, gross_kg: t.gross, value_usd: t.value };
}));
const coverageSummary = WINDOWS.map((w) => {
  const rows = coverage.filter((r) => r.window === w.id && r.w_kg !== null);
  const all = rows.reduce((s, r) => s + (r.w_kg ?? 0), 0);
  const selected = rows.filter((r) => r.series !== "excluded").reduce((s, r) => s + (r.w_kg ?? 0), 0);
  return { window: w.id, selectedW_kg: selected, allContentLinesW_kg: all, selectedShare: all ? selected / all : null };
});

// 10. USGS Mineral Industry Surveys cross-check (shared Census lineage).
const mis = new Map<string, MisTable>();
for (const e of manifest.extracts.filter((x) => x.path.startsWith("extract/usgs-mis/"))) {
  const issue = e.path.match(/mis-(\d{6})-tungs/)![1];
  const sheets = JSON.parse(ex(e.path)) as SheetGrid[];
  mis.set(issue, interpretTable2(sheets.find((s) => s.name === "T2")!));
}
const usgsCol = Object.fromEntries(SERIES.map((s) => [s.id, s.usgsColumn])) as Record<string, MisProduct>;
const tonnes = (kg: number) => kg / 1000;
const summaryCell = (issue: string, year: number, label: RegExp, p: MisProduct): MisValue | undefined =>
  mis.get(issue)?.summaries.find((x) => x.year === year && label.test(x.label))?.values[p];
const annualChecks = [2022, 2023, 2024, 2025].flatMap((year) => {
  const firstIssue = `${year}12`;
  const laterIssue = { 2022: "202312", 2023: "202412", 2024: "202512", 2025: "202608" }[year as 2022 | 2023 | 2024 | 2025];
  return SERIES.map((s) => {
    const census = tonnes(R(s.id, String(year)).totals.w);
    const first = summaryCell(firstIssue, year, /^January–December$/, usgsCol[s.id]);
    const later = summaryCell(laterIssue, year, /^January–December$/, usgsCol[s.id]);
    const iv = (v?: MisValue) => (v ? sumCells([v]) : null);
    const f = iv(first), l = iv(later);
    return {
      year, series: s.id, censusW_t: census,
      usgsFirst: f ? { issue: firstIssue, t: f.t, raw: first!.raw, withinRounding: Math.abs(census - f.t) <= f.tolerance + 1e-9 } : null,
      usgsLatest: l ? { issue: laterIssue, t: l.t, raw: later!.raw, withinRounding: Math.abs(census - l.t) <= l.tolerance + 1e-9 } : null,
    };
  });
});
const ytdChecks = (["2025-jan-aug", "2026-jan-aug"] as const).flatMap((wid) => {
  const w = windowById.get(wid)!;
  const issues = USGS_MONTHLY[wid];
  return SERIES.map((s) => {
    const p = usgsCol[s.id];
    const res = R(s.id, wid);
    const censusByCode = new Map(res.origins.map((o) => [o.code, o.flow.w]));
    const productSum = sumCells(issues.map((i) => mis.get(i)!.monthTotal[p]));
    const ytdRow = summaryCell("202608", w.year, /^Year-to-date$/, p);
    const ytd = ytdRow ? sumCells([ytdRow]) : null;
    const names = new Set(issues.flatMap((i) => mis.get(i)!.countries.map((c) => c.name)).filter((n) => n !== "Other"));
    const byCountry = [...names].sort().map((name) => {
      const code = USGS_NAME_TO_CENSUS[name] ?? [...latestNames.entries()].find(([, n]) => n === name.toUpperCase())?.[0] ?? null;
      const cells = issues.map((i) => mis.get(i)!.countries.find((c) => c.name === name)?.values[p]);
      const listedMonths = cells.filter(Boolean).length;
      const s2 = sumCells(cells.map((c) => c ?? { t: 0, lessThanHalf: false, revised: false, raw: "not listed" }));
      const census = code ? tonnes(censusByCode.get(code) ?? 0) : null;
      return {
        usgsName: name, censusCode: code, censusW_t: census, usgsSum_t: s2?.t ?? null, tolerance_t: s2?.tolerance ?? null, monthsListed: listedMonths,
        withinRounding: census !== null && s2 ? Math.abs(census - s2.t) <= s2.tolerance + 1e-9 : null,
      };
    }).filter((r) => (r.usgsSum_t ?? 0) > 0 || (r.censusW_t ?? 0) > 0);
    return {
      window: wid, series: s.id, censusW_t: tonnes(res.totals.w),
      usgsMonthlyTotalsSum: productSum, usgsYearToDateRow: ytd ? { issue: "202608", ...ytd, raw: ytdRow!.raw } : null,
      byCountry,
    };
  });
});

// 11. Outputs.
const vintageOf = (fileId: string) => VINTAGE[fileId];
const observations = SERIES.flatMap((s) => WINDOWS.flatMap((w) => {
  const r = R(s.id, w.id);
  return r.origins.map((o) => ({
    series: s.id, tariff_lines: s.codes.map(dotted).join(" + "), window: w.id, window_label: w.label,
    census_file: w.file, file_vintage: vintageOf(w.file), origin_code: o.code, origin: display(o.code),
    w_content_kg: o.flow.w, gross_kg: o.flow.gross, customs_value_usd: o.flow.value, entries: o.flow.entries, detail_rows: o.flow.rows,
    share_w: r.totals.w ? o.flow.w / r.totals.w : null, share_gross: r.totals.gross ? o.flow.gross / r.totals.gross : null, share_value: r.totals.value ? o.flow.value / r.totals.value : null,
    w_to_gross: o.flow.gross ? o.flow.w / o.flow.gross : null, w_gross_ceiling: s.wGrossCeiling,
    w_kg_in_rows_above_ceiling: o.flow.wAboveCeiling, rows_value_without_w: o.flow.rowsValueNoW,
  }));
}));
const OBS_HEADER = Object.keys(observations[0]);

const comparisonRows = comparisons.flatMap((c) => c.changes.map((ch) => ({
  series: c.series, comparison: c.comparison, measure: c.measure, origin_code: ch.code, origin: display(ch.code),
  from: ch.q0, to: ch.q1, total_from: ch.total0, total_to: ch.total1, share_from: ch.share0, share_to: ch.share1,
  share_change_pp: ch.shareChange === null ? null : ch.shareChange * 100,
  own_volume_term_pp: ch.ownVolumeTerm === null ? null : ch.ownVolumeTerm * 100,
  total_term_pp: ch.totalTerm === null ? null : ch.totalTerm * 100,
  own_change_pct: ch.ownChangePct === null ? null : ch.ownChangePct * 100, total_change_pct: ch.totalChangePct === null ? null : ch.totalChangePct * 100,
  reading: ch.reading,
})));

const summary = {
  pilot: PILOT_ID,
  question: "Across U.S. tungsten imports, which product categories show a broader set of reported origins, and where does concentration persist?",
  retrievedOn: RETRIEVED_ON,
  extractManifestSha256: EXTRACT_MANIFEST_SHA256,
  definitions: {
    flow: "U.S. imports for consumption (Census basis)",
    origin: "Reported country of origin as recorded on the entry: not the mine country and not necessarily the processor",
    measures: { w: "Tungsten content, kilograms (Census quantity 2, unit CKG)", gross: "Quantity, kilograms (Census quantity 1)", value: "Customs value, US dollars (excludes duty, freight and insurance)" },
    effectiveOrigins: "1 / Σ share² of origin shares (inverse Herfindahl–Hirschman index)",
  },
  series: SERIES.map((s) => ({ ...s, tariffLines: s.codes.map(dotted) })),
  windows: WINDOWS.map((w) => ({ ...w, vintage: vintageOf(w.file) })),
  results: [...results.values()].map((r) => ({
    series: r.series, window: r.window, totals: r.totals,
    concentration: Object.fromEntries(MEASURES.map((m) => [m, r.concentration[m]])),
  })),
  robustness: robust,
  coverage: coverageSummary,
  reconciliation: { checks: reconciliation.length, allMatch: badRec.length === 0 },
  nameChanges,
};

const crosscheck = {
  note: "USGS Mineral Industry Surveys tables are compiled from U.S. Census Bureau data (USA Trade Online), so agreement checks the extraction and aggregation, not the underlying measurement. USGS rounds to no more than three significant digits and revises earlier figures in later issues.",
  annual: annualChecks,
  janAug: ytdChecks,
};

writeFile(join(OUT, "observations.csv"), toCsv(OBS_HEADER, observations));
writeFile(join(OUT, "comparisons.csv"), toCsv(Object.keys(comparisonRows[0]), comparisonRows));
writeFile(join(OUT, "coverage.csv"), toCsv(Object.keys(coverage[0]), coverage));
writeFile(join(OUT, "summary.json"), stableJson(summary));
writeFile(join(OUT, "crosscheck.json"), stableJson(crosscheck));
writeFile(join(OUT, "crosswalk.json"), stableJson({ crosswalk, chapter99From2025Basic: chapter99, censusConcordance: concordance }));
const exhibitCsv = toCsv(OBS_HEADER, observations);
writeFile(join(OUT, "exhibit.html"), renderExhibit({
  summary, observations, comparisonRows, crosscheck, crosswalk, coverage: coverageSummary, display,
  sources: manifest.raw.filter((r) => r.kind === "census-imdb").map((r) => ({ file: r.file, url: r.url, sha256: r.sha256, retrievedOn: RETRIEVED_ON })),
  csv: exhibitCsv,
}));

const outs = ["observations.csv", "comparisons.csv", "coverage.csv", "summary.json", "crosscheck.json", "crosswalk.json", "exhibit.html"];
writeFile(join(OUT, "build-manifest.json"), stableJson({
  pilot: PILOT_ID, extractManifestSha256: EXTRACT_MANIFEST_SHA256,
  outputs: outs.map((o) => ({ file: o, sha256: sha256(readFileSync(join(OUT, o))) })),
}));
console.log(`✓ build ${PILOT_ID}: ${reconciliation.length} reconciliation checks passed; ${observations.length} origin rows; ${comparisonRows.length} comparison rows → out/`);
