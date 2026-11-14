/**
 * Tungsten trade-flow pilot: parser, aggregation and comparison rules, driven
 * only by synthetic fixtures (never the pinned Census or USGS files, which
 * stay outside the tree).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { DETL, parseDetl, parseComm, COMM, type DetlRecord, type CommRecord } from "../research/trade-flows/lib/imdb";
import {
  aggregateByOrigin, assertComparable, concentration, decomposeShareChange, share, total, type Window,
} from "../research/trade-flows/lib/metrics";
import { parseMisValue, cellInterval, sumCells, interpretTable2 } from "../research/trade-flows/lib/usgs-mis";
import { reconcileFile, analyseSeriesWindow, compare, type CensusFile } from "../research/trade-flows/tungsten-us-imports/analysis";
import type { SeriesDef } from "../research/trade-flows/tungsten-us-imports/config";

// ---------- fixtures ----------
type Span = readonly [number, number];
function put(line: string[], [from, to]: Span, value: string | number, pad: "0" | " " = "0"): void {
  const width = to - from + 1;
  const s = typeof value === "number" ? String(value).padStart(width, pad) : value.padEnd(width, " ");
  assert.equal(s.length, width, `fixture field ${from}-${to} overflows`);
  for (let i = 0; i < width; i++) line[from - 1 + i] = s[i];
}
interface F { cards?: number; q1?: number; q2?: number; val?: number }
function detlLine(o: { code?: string; cty: string; year?: number; month?: number; mo?: F; yr?: F; dist?: string }): string {
  const line = Array.from({ length: DETL.length }, () => "0");
  put(line, DETL.commodity, o.code ?? "2611003000");
  put(line, DETL.ctyCode, o.cty);
  put(line, DETL.ctySubcode, "00");
  put(line, DETL.distEntry, o.dist ?? "52");
  put(line, DETL.distUnlad, o.dist ?? "52");
  put(line, DETL.rateProv, "61");
  put(line, DETL.year, o.year ?? 2026);
  put(line, DETL.month, o.month ?? 9);
  const fill = (p: "Mo" | "Yr", f: F = {}) => {
    put(line, DETL[`cards${p}`], f.cards ?? 0, " ");
    put(line, DETL[`conQy1${p}`], f.q1 ?? 0);
    put(line, DETL[`conQy2${p}`], f.q2 ?? 0);
    put(line, DETL[`conVal${p}`], f.val ?? 0);
    put(line, DETL[`genQy1${p}`], f.q1 ?? 0);
    put(line, DETL[`genQy2${p}`], f.q2 ?? 0);
    put(line, DETL[`genVal${p}`], f.val ?? 0);
  };
  fill("Mo", o.mo);
  fill("Yr", o.yr);
  return line.join("") + "\r\n";
}
function commLine(o: { code: string; year?: number; month?: number; mo: F; yr: F }): string {
  const line = Array.from({ length: COMM.length }, () => "0");
  put(line, COMM.commodity, o.code);
  put(line, COMM.unitQy1, "KG");
  put(line, COMM.unitQy2, "CKG");
  put(line, COMM.year, o.year ?? 2026);
  put(line, COMM.month, o.month ?? 9);
  for (const [p, f] of [["Mo", o.mo], ["Yr", o.yr]] as const) {
    put(line, COMM[`cards${p}`], f.cards ?? 0, " ");
    put(line, COMM[`conQy1${p}`], f.q1 ?? 0);
    put(line, COMM[`conQy2${p}`], f.q2 ?? 0);
    put(line, COMM[`conVal${p}`], f.val ?? 0);
  }
  return line.join("");
}

const ORES: SeriesDef = {
  id: "ores-concentrates", label: "Tungsten ores and concentrates", short: "Ores", codes: ["2611003000", "2611006000"],
  stage: "Mine output", wGrossCeiling: 0.64, ceilingBasis: "test", usgsColumn: "ores",
} as SeriesDef;
const win = (id: string, year: number, toMonth: number, file: string, basis: Window["basis"] = "ytd"): Window =>
  ({ id, label: id, year, fromMonth: 1, toMonth, file, basis });
const COUNTRIES = new Map([["3350", "BOLIVIA"], ["4700", "SPAIN"], ["5700", "CHINA"]]);
function file(id: string, year: number, month: number, detail: DetlRecord[], comm: CommRecord[] = []): CensusFile {
  return { id, year, month, detail, comm, countries: COUNTRIES };
}

// ---------- IMDB parsing ----------
test("IMDB detail: parses positions, space-padded card counts and CRLF", () => {
  const r = parseDetl(detlLine({ cty: "3350", yr: { cards: 12, q1: 1000, q2: 600, val: 50000 }, mo: { cards: 1, q1: 100, q2: 60, val: 5000 } }));
  assert.equal(r.commodity, "2611003000");
  assert.equal(r.ctyCode, "3350");
  assert.deepEqual([r.year, r.month], [2026, 9]);
  assert.deepEqual([r.yr.cards, r.yr.conQy1, r.yr.conQy2, r.yr.conVal], [12, 1000, 600, 50000]);
  assert.deepEqual([r.mo.cards, r.mo.conQy2], [1, 60]);
});

test("IMDB detail: rejects a wrong record length and a non-numeric quantity", () => {
  assert.throws(() => parseDetl(detlLine({ cty: "3350" }).slice(0, 600)), /record length/);
  const bad = detlLine({ cty: "3350" }).split("");
  bad[DETL.conQy2Yr[0] - 1] = "X";
  assert.throws(() => parseDetl(bad.join("")), /not an unsigned integer/);
});

test("IMDB commodity totals: parses units and both bases", () => {
  const c = parseComm(commLine({ code: "2611003000", mo: { cards: 2, q1: 10, q2: 6, val: 70 }, yr: { cards: 20, q1: 100, q2: 60, val: 700 } }));
  assert.deepEqual([c.unitQy1, c.unitQy2, c.yr.conQy2, c.mo.cards], ["KG", "CKG", 60, 2]);
});

// ---------- aggregation ----------
const sep26 = win("2026-jan-sep", 2026, 9, "IMDB2609");
const opts = (w: Window = sep26) => ({ codes: ORES.codes, window: w, fileYear: 2026, fileMonth: 9, wGrossCeiling: 0.64, knownCountries: new Set(COUNTRIES.keys()) });

test("aggregation: sums rows per reported origin across districts and both ore lines", () => {
  const recs = [
    parseDetl(detlLine({ cty: "3350", dist: "52", yr: { cards: 3, q1: 1000, q2: 500, val: 10 } })),
    parseDetl(detlLine({ cty: "3350", dist: "20", code: "2611006000", yr: { cards: 2, q1: 500, q2: 250, val: 5 } })),
    parseDetl(detlLine({ cty: "4700", yr: { cards: 1, q1: 100, q2: 50, val: 1 } })),
    parseDetl(detlLine({ cty: "5700", code: "2841800010", yr: { cards: 9, q1: 9, q2: 9, val: 9 } })), // other series: ignored
  ];
  const flows = aggregateByOrigin(recs, opts());
  assert.deepEqual([...flows.keys()].sort(), ["3350", "4700"]);
  assert.deepEqual(flows.get("3350")!.w, 750);
  assert.equal(flows.get("3350")!.entries, 5);
  assert.equal(total(flows, "gross"), 1600);
});

test("aggregation: a record from another year or month fails the build", () => {
  const recs = [parseDetl(detlLine({ cty: "3350", year: 2025, yr: { cards: 1, q1: 1, q2: 1, val: 1 } }))];
  assert.throws(() => aggregateByOrigin(recs, opts()), /is 2025-9, file is 2026-9/);
});

test("aggregation: a country-group total row is rejected, so it cannot be counted twice", () => {
  const recs = [parseDetl(detlLine({ cty: "0020", yr: { cards: 1, q1: 1, q2: 1, val: 1 } }))];
  assert.throws(() => aggregateByOrigin(recs, opts()), /Country-group code 0020/);
  const unknown = [parseDetl(detlLine({ cty: "9999", yr: { cards: 1, q1: 1, q2: 1, val: 1 } }))];
  assert.throws(() => aggregateByOrigin(unknown, opts()), /not in the file's country list/);
});

test("aggregation: value with missing tungsten content is kept visible and adds nothing to W", () => {
  const recs = [
    parseDetl(detlLine({ cty: "4700", yr: { cards: 1, q1: 1000, q2: 0, val: 900 } })),
    parseDetl(detlLine({ cty: "4700", yr: { cards: 1, q1: 1000, q2: 500, val: 100 } })),
  ];
  const f = aggregateByOrigin(recs, opts()).get("4700")!;
  assert.deepEqual([f.w, f.gross, f.value, f.rowsValueNoW, f.valueNoW], [500, 2000, 1000, 1, 900]);
});

test("aggregation: all-zero rows are skipped and implausible W/gross rows are counted", () => {
  const recs = [
    parseDetl(detlLine({ cty: "5700", yr: {} })),
    parseDetl(detlLine({ cty: "4700", yr: { cards: 1, q1: 1000, q2: 790, val: 1 } })), // 79% W: above a 64% ceiling
  ];
  const flows = aggregateByOrigin(recs, opts());
  assert.equal(flows.has("5700"), false);
  assert.deepEqual([flows.get("4700")!.wAboveCeiling, flows.get("4700")!.rowsAboveCeiling], [790, 1]);
});

test("aggregation: January–August is year-to-date minus September, and a negative difference fails", () => {
  const aug = win("2026-jan-aug", 2026, 8, "IMDB2609", "ytdMinusMonth");
  const rec = parseDetl(detlLine({ cty: "3350", yr: { cards: 10, q1: 1000, q2: 600, val: 100 }, mo: { cards: 1, q1: 100, q2: 60, val: 10 } }));
  assert.deepEqual(aggregateByOrigin([rec], opts(aug)).get("3350")!.w, 540);
  const bad = parseDetl(detlLine({ cty: "3350", yr: { cards: 1, q1: 1, q2: 1, val: 1 }, mo: { cards: 2, q1: 1, q2: 1, val: 1 } }));
  assert.throws(() => aggregateByOrigin([bad], opts(aug)), /Negative year-to-date minus month/);
});

// ---------- reconciliation ----------
test("reconciliation: a duplicated detail row no longer matches the official total", () => {
  const row = detlLine({ cty: "3350", yr: { cards: 1, q1: 100, q2: 60, val: 10 }, mo: { cards: 1, q1: 100, q2: 60, val: 10 } });
  const comm = [parseComm(commLine({ code: "2611003000", mo: { cards: 1, q1: 100, q2: 60, val: 10 }, yr: { cards: 1, q1: 100, q2: 60, val: 10 } }))];
  const ok = reconcileFile(file("T", 2026, 9, [parseDetl(row)], comm), ["2611003000"]);
  assert.equal(ok.every((r) => r.ok), true);
  const dup = reconcileFile(file("T", 2026, 9, [parseDetl(row), parseDetl(row)], comm), ["2611003000"]);
  assert.equal(dup.some((r) => !r.ok), true);
  assert.match(dup.find((r) => !r.ok)!.diffs.join(" "), /conQy2: detail 120 ≠ official 60/);
  assert.throws(() => reconcileFile(file("T", 2026, 9, [parseDetl(row)], [...comm, ...comm]), ["2611003000"]), /2 IMP_COMM rows/);
});

// ---------- shares, concentration, comparison ----------
test("shares: a zero denominator gives null, never 0 or NaN", () => {
  assert.equal(share(0, 0), null);
  assert.equal(share(5, 0), null);
  const c = concentration(new Map(), "w");
  assert.deepEqual([c.top1, c.top3Share, c.effectiveOrigins], [null, null, null]);
  assert.equal(decomposeShareChange("3350", 0, 10, 0, 100).reading, "not computable");
});

test("concentration: effective origins is the inverse Herfindahl index", () => {
  const recs = ["3350", "4700"].map((cty) => parseDetl(detlLine({ cty, yr: { cards: 1, q1: 100, q2: 50, val: 1 } })));
  const c = concentration(aggregateByOrigin(recs, opts()), "w");
  assert.equal(c.effectiveOrigins, 2);
  assert.equal(c.originsAtLeast1Pct, 2);
  assert.equal(c.top3Share, 1);
});

test("partial years: only windows covering the same months of different years compare", () => {
  const sep25 = win("2025-jan-sep", 2025, 9, "IMDB2509");
  assert.doesNotThrow(() => assertComparable(sep25, sep26));
  assert.throws(() => assertComparable(win("2025", 2025, 12, "IMDB2512"), sep26), /cover different months/);
  assert.throws(() => assertComparable(sep26, win("other", 2026, 9, "X")), /same year/);
  const a = analyseSeriesWindow(ORES, win("2025", 2025, 12, "IMDB2512"), file("IMDB2512", 2025, 12, []));
  const b = analyseSeriesWindow(ORES, sep26, file("IMDB2609", 2026, 9, []));
  assert.throws(() => compare(a, b, win("2025", 2025, 12, "IMDB2512"), sep26, "bad", "w"), /cover different months/);
});

test("decomposition: own-volume and total terms sum exactly to the share change", () => {
  const cases: Array<[number, number, number, number]> = [[785, 910, 1251, 3393], [842, 731, 1139, 904], [0, 50, 100, 150], [40, 0, 100, 80], [5, 5, 10, 10]];
  for (const [q0, q1, t0, t1] of cases) {
    const d = decomposeShareChange("x", q0, q1, t0, t1);
    assert.ok(Math.abs(d.ownVolumeTerm! + d.totalTerm! - d.shareChange!) < 1e-12, `${q0},${q1},${t0},${t1}`);
  }
  assert.equal(decomposeShareChange("x", 785, 910, 1251, 3393).reading, "share down, own volume up");
  assert.equal(decomposeShareChange("x", 842, 731, 1139, 904).reading, "share up, own volume down");
  assert.equal(decomposeShareChange("x", 5, 5, 10, 10).reading, "unchanged");
  assert.equal(decomposeShareChange("x", 0, 50, 100, 150).ownChangePct, null);
});

// ---------- USGS Mineral Industry Surveys ----------
test("USGS values: rounding markers, revisions and dashes", () => {
  assert.deepEqual(parseMisValue("1,920 r"), { t: 1920, lessThanHalf: false, revised: true, raw: "1,920 r" });
  assert.equal(parseMisValue("(3)").lessThanHalf, true);
  assert.equal(parseMisValue("<0.5").t, null);
  assert.equal(parseMisValue("--").t, 0);
  assert.equal(parseMisValue("W").t, null);
  assert.throws(() => parseMisValue("about 5"), /unreadable value/);
  assert.deepEqual(cellInterval(parseMisValue("1,230")), { mid: 1230, half: 5 });
  assert.deepEqual(cellInterval(parseMisValue("67")), { mid: 67, half: 0.5 });
  assert.deepEqual(sumCells([parseMisValue("1,230"), parseMisValue("(2)")]), { t: 1230.25, tolerance: 5.25 });
  assert.equal(sumCells([parseMisValue("NA")]), null);
});

test("USGS Table 2: columns are found by header text and the month block is separated from summaries", () => {
  const rows: Array<{ r: number; cells: Record<string, string> }> = [
    { r: 4, cells: { A: "Country or locality", B: "Ores and", C: "Ammonium", D: "Ferro-", E: "Metal", F: "Tungsten", G: "Total" } },
    { r: 5, cells: { B: "concentrates", C: "paratungstate", D: "tungsten", E: "powders", F: "carbide" } },
    { r: 6, cells: { A: "2025:" } },
    { r: 7, cells: { A: "January-December", B: "1,920 r", C: "1,470", D: "50", E: "1,260", F: "1,090", G: "5,790" } },
    { r: 8, cells: { A: "2026:" } },
    { r: 9, cells: { A: "September:" } },
    { r: 10, cells: { A: "Bolivia", B: "120", C: "--", D: "--", E: "--", F: "--", G: "120" } },
    { r: 11, cells: { A: "China", B: "(3)", C: "80", D: "--", E: "1", F: "12", G: "93" } },
    { r: 12, cells: { A: "Total", B: "120", C: "80", D: "--", E: "1", F: "12", G: "213" } },
    { r: 14, cells: { A: "Year-to-date", B: "2,950", C: "725", D: "10", E: "333", F: "1,270", G: "5,290" } },
  ];
  const t = interpretTable2({ name: "T2", rows });
  assert.deepEqual(t.columns, { ores: "B", apt: "C", ferro: "D", powder: "E", carbide: "F", total: "G" });
  assert.deepEqual(t.countries.map((c) => c.name), ["Bolivia", "China"]);
  assert.equal(t.monthTotal.carbide!.t, 12);
  const annual = t.summaries.find((s) => s.year === 2025 && s.label === "January–December")!;
  assert.equal(annual.values.ores!.revised, true);
  assert.equal(t.summaries.find((s) => s.label === "Year-to-date")!.year, 2026);
});

test("USGS Table 2: a January issue's prior-year Total is a summary, not the month total", () => {
  const rows: Array<{ r: number; cells: Record<string, string> }> = [
    { r: 3, cells: { A: "Period and country or locality of origin", B: "Ores and concentrates", C: "Ammonium tungstates", D: "Ferro-tungsten", E: "Metal powder", F: "Tungsten carbide powder", G: "Other1", H: "Total" } },
    { r: 4, cells: { A: "2024 " } },
    { r: 5, cells: { A: "Total", B: "1650", C: "1230", D: "36", E: "1140", F: "1410", G: "2090", H: "7550" } },
    { r: 6, cells: { A: "2025, January" } },
    { r: 7, cells: { A: "Bolivia", B: "119", C: "0", D: "0", E: "0", F: "0", G: "0", H: "119" } },
    { r: 8, cells: { A: "India", B: "11", C: "0", D: "0", E: "0", F: "0", G: "23", H: "35" } },
    { r: 9, cells: { A: "Total", B: "166", C: "67", D: "(2)", E: "173", F: "152", G: "258", H: "816" } },
  ];
  const t = interpretTable2({ name: "T2", rows });
  assert.equal(t.monthTotal.ores!.t, 166);
  assert.deepEqual(t.countries.map((c) => c.name), ["Bolivia", "India"]);
  assert.equal(t.summaries.find((s) => s.year === 2024 && s.label === "Total")!.values.ores!.t, 1650);
});
