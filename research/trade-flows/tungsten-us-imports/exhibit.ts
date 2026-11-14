/**
 * Renders the local "origin ledger" exhibit: one self-contained HTML file with
 * its data embedded, no network requests and no wall-clock reads, so two
 * builds from the same extracts produce identical bytes.
 *
 * Every number in the findings text is read from the build outputs, and each
 * sentence's premise is asserted first: if a rebuild from revised files moves
 * a result, the build fails here instead of publishing stale prose.
 */
import { COMPARISONS } from "./config";
import { toCsv } from "../lib/io";

type Measure = "w" | "gross" | "value";
const MEASURES: Measure[] = ["w", "gross", "value"];

interface Conc { total: number; originsReporting: number; originsAtLeast1Pct: number; top1: { code: string; share: number } | null; top3Share: number | null; effectiveOrigins: number | null }
interface Result { series: string; window: string; totals: { w: number; gross: number; value: number; entries: number; rowsValueNoW: number; wAboveCeiling: number }; concentration: Record<string, Conc> }
interface SeriesDef { id: string; label: string; short: string; stage: string; wGrossCeiling: number; ceilingBasis: string; tariffLines: string[] }
interface WindowDef { id: string; label: string; file: string; vintage: string; fromMonth: number; toMonth: number; year: number }
interface Robust { series: string; comparison: string; effectiveOriginsDirection: Record<string, number | null>; earlierLeaderShareDirection: Record<string, number | null> }
export interface Observation {
  series: string; window: string; origin_code: string; origin: string; w_content_kg: number; gross_kg: number; customs_value_usd: number;
  entries: number; w_kg_in_rows_above_ceiling: number; rows_value_without_w: number;
}
export interface ComparisonRow {
  series: string; comparison: string; measure: string; origin_code: string; origin: string; from: number; to: number; total_from: number; total_to: number;
  share_from: number | null; share_to: number | null; share_change_pp: number | null; own_volume_term_pp: number | null; total_term_pp: number | null;
  own_change_pct: number | null; total_change_pct: number | null; reading: string;
}
interface AnnualCheck { year: number; series: string; censusW_t: number; usgsLatest: { issue: string; t: number; withinRounding: boolean } | null }
interface JanAugCheck { window: string; series: string; censusW_t: number; usgsYearToDateRow: { t: number; tolerance: number } | null; byCountry: Array<{ usgsName: string; withinRounding: boolean | null }> }
export interface ExhibitInput {
  summary: { question: string; retrievedOn: string; extractManifestSha256: string; series: SeriesDef[]; windows: WindowDef[]; results: Result[]; robustness: Robust[]; coverage: Array<{ window: string; selectedShare: number | null }>; reconciliation: { checks: number; allMatch: boolean } };
  observations: Observation[];
  comparisonRows: ComparisonRow[];
  crosscheck: { annual: AnnualCheck[]; janAug: JanAugCheck[] };
  crosswalk: unknown;
  coverage: unknown;
  display: (code: string) => string;
  sources: Array<{ file: string; url: string; sha256: string; retrievedOn: string }>;
  csv: string;
}

// ---------- deterministic formatting (shared with the page script) ----------
const MINUS = "\u2212";
/** Groups thousands of an already-formatted decimal string, keeping trailing zeros ("43.0"). */
function groupStr(s: string): string {
  const neg = s.startsWith("-");
  const [i, f] = (neg ? s.slice(1) : s).split(".");
  const out = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (f !== undefined ? `.${f}` : "");
  return neg && /[1-9]/.test(out) ? MINUS + out : out;
}
const fixed = (n: number, d: number) => groupStr(n.toFixed(d));
const tonnes = (kg: number) => { const t = kg / 1000; return t === 0 ? "0 t" : t < 0.05 ? "<0.1 t" : `${t >= 100 ? fixed(t, 0) : fixed(t, 1)} t`; };
const pct = (x: number | null) => (x === null ? "n/a" : `${fixed(x * 100, 1)}%`);
const pctAbs = (p: number) => `${fixed(Math.abs(p), 0)}%`;
const num1 = (x: number | null) => (x === null ? "n/a" : x.toFixed(1));
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
/** House style: words for zero to nine, capitalised at the start of a sentence. */
const count = (n: number, start = false) => { const w = n < 10 ? WORDS[n] : groupStr(String(n)); return start ? w.charAt(0).toUpperCase() + w.slice(1) : w; };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderExhibit(input: ExhibitInput): string {
  const { summary, observations, comparisonRows, crosscheck } = input;
  const seriesById = new Map(summary.series.map((s) => [s.id, s]));
  const windowById = new Map(summary.windows.map((w) => [w.id, w]));
  const result = (s: string, w: string) => {
    const r = summary.results.find((x) => x.series === s && x.window === w);
    if (!r) throw new Error(`exhibit: no result for ${s} ${w}`);
    return r;
  };
  const change = (s: string, c: string, m: Measure, code: string) => {
    const r = comparisonRows.find((x) => x.series === s && x.comparison === c && x.measure === m && x.origin_code === code);
    if (!r) throw new Error(`exhibit: no comparison row for ${s} ${c} ${m} ${code}`);
    return r;
  };
  const robust = (s: string, c: string) => summary.robustness.find((x) => x.series === s && x.comparison === c)!;
  const expect = (ok: boolean, what: string) => { if (!ok) throw new Error(`exhibit: findings premise no longer holds: ${what}. Revise the findings text.`); };
  const allSame = (d: Record<string, number | null>, v: number) => MEASURES.every((m) => d[m] === v);
  const eff = (s: string, w: string, m: Measure = "w") => result(s, w).concentration[m].effectiveOrigins;
  const ytd = COMPARISONS.find((c) => c.id === "ytd")!;
  const A = ytd.from, B = ytd.to;
  const BOLIVIA = "3350", SPAIN = "4700", MONGOLIA = "5740", PORTUGAL = "4710", CHINA = "5700", GERMANY = "4280", CANADA = "1220", AUSTRIA = "4330";

  // ---------- findings, each premise asserted ----------
  const ceilingShare = (s: string, w: string) => { const t = result(s, w).totals; return t.w ? t.wAboveCeiling / t.w : 0; };
  const oresRob = robust("ores-concentrates", "ytd");
  expect(allSame(oresRob.effectiveOriginsDirection, 1), "ores YTD effective origins rise under every measure");
  for (const s of ["apt", "powder", "carbide"]) expect(allSame(robust(s, "ytd").effectiveOriginsDirection, -1), `${s} YTD effective origins fall under every measure`);
  const bol = change("ores-concentrates", "ytd", "w", BOLIVIA);
  expect(bol.reading === "share down, own volume up", "Bolivia's ore share falls while its volume rises");
  const bolGross = change("ores-concentrates", "ytd", "gross", BOLIVIA);
  expect((bolGross.total_change_pct ?? 0) > 0 && (bolGross.total_change_pct ?? 0) < (bol.total_change_pct ?? 0), "ore gross weight rises, by less than tungsten content");
  const oresGain = [SPAIN, MONGOLIA, PORTUGAL].map((c) => change("ores-concentrates", "ytd", "w", c));
  const oresIncrease = bol.total_to - bol.total_from;
  const gainShare = oresGain.reduce((s, r) => s + (r.to - r.from), 0) / oresIncrease;
  expect(gainShare > 0.5, "Spain, Mongolia and Portugal supply most of the ore increase");
  const chinaApt = change("apt", "ytd", "w", CHINA);
  const germanyApt = change("apt", "ytd", "w", GERMANY);
  expect(chinaApt.reading === "share up, own volume down" && (germanyApt.own_change_pct ?? 0) < 0, "China's APT share rises while its volume falls");
  const chinaAptValue = change("apt", "ytd", "value", CHINA);
  const aptConc = result("apt", B).concentration.w;
  const canadaPowder = change("powder", "ytd", "w", CANADA);
  expect(canadaPowder.reading === "share up, own volume down", "Canada's powder share rises while its volume falls");
  const austriaCarbide = change("carbide", "ytd", "w", AUSTRIA);
  const chinaCarbide = change("carbide", "ytd", "w", CHINA);
  const chinaCarbideAnnual = change("carbide", "annual", "w", CHINA);
  expect(allSame(robust("carbide", "annual").effectiveOriginsDirection, 1), "carbide 2022→2025 effective origins rise under every measure");
  const oresAnnualMixed = !allSame(robust("ores-concentrates", "annual").effectiveOriginsDirection, 1) && !allSame(robust("ores-concentrates", "annual").effectiveOriginsDirection, -1);
  expect(oresAnnualMixed, "ores 2022→2025 direction depends on the measure");

  const spainObs = observations.find((o) => o.series === "ores-concentrates" && o.window === B && o.origin_code === SPAIN)!;
  const coverageB = summary.coverage.find((c) => c.window === B)!.selectedShare!;
  const latestAnnual = crosscheck.annual.filter((a) => a.usgsLatest);
  const annualAgree = latestAnnual.filter((a) => a.usgsLatest!.withinRounding);
  const annualMiss = latestAnnual.filter((a) => !a.usgsLatest!.withinRounding);
  const ytdRows = crosscheck.janAug.filter((j) => j.usgsYearToDateRow);
  const ytdAgree = ytdRows.filter((j) => Math.abs(j.censusW_t - j.usgsYearToDateRow!.t) <= j.usgsYearToDateRow!.tolerance + 1e-9);
  const label = (id: string) => windowById.get(id)!.label;

  const findings = [
    `<p><strong>Ores and concentrates are the one product whose reported origins broadened</strong> between ${label(A)} and ${label(B)}, and the result holds by tungsten content, gross weight and customs value. Effective origins rose from ${num1(eff("ores-concentrates", A))} to ${num1(eff("ores-concentrates", B))} by tungsten content as the total rose from ${tonnes(bol.total_from)} to ${tonnes(bol.total_to)}. Bolivia’s share fell from ${pct(bol.share_from)} to ${pct(bol.share_to)} while its own tungsten content rose ${pctAbs(bol.own_change_pct!)}, to ${tonnes(bol.to)}: the share fell because the total grew faster. Spain (${tonnes(oresGain[0].from)} → ${tonnes(oresGain[0].to)}), Mongolia (${tonnes(oresGain[1].from)} → ${tonnes(oresGain[1].to)}) and Portugal (${tonnes(oresGain[2].from)} → ${tonnes(oresGain[2].to)}) account for ${pctAbs(gainShare * 100)} of the increase. By gross weight the total rose ${pctAbs(bolGross.total_change_pct!)}, from ${tonnes(bolGross.total_from)} to ${tonnes(bolGross.total_to)}, against ${pctAbs(bol.total_change_pct!)} by tungsten content; over the same windows the share of ore tungsten content in entries above the physical ceiling rose from ${pctAbs(ceilingShare("ores-concentrates", A) * 100)} to ${pctAbs(ceilingShare("ores-concentrates", B) * 100)}. Part of the tungsten-content increase may therefore reflect how content was declared rather than how much arrived.</p>`,
    `<p><strong>Concentration persisted in ammonium tungstates.</strong> China’s share rose from ${pct(chinaApt.share_from)} to ${pct(chinaApt.share_to)} although its own tungsten content fell ${pctAbs(chinaApt.own_change_pct!)}, to ${tonnes(chinaApt.to)}; Germany’s fell ${pctAbs(germanyApt.own_change_pct!)} and the total fell ${pctAbs(chinaApt.total_change_pct!)}. ${count(aptConc.originsReporting, true)} origins recorded entries and ${count(aptConc.originsAtLeast1Pct)} held at least 1%. By customs value China’s share was ${pct(chinaAptValue.share_to)}.</p>`,
    `<p><strong>Tungsten powders narrowed as the total shrank.</strong> Imports fell ${pctAbs(canadaPowder.total_change_pct!)}, from ${tonnes(canadaPowder.total_from)} to ${tonnes(canadaPowder.total_to)}, and effective origins fell from ${num1(eff("powder", A))} to ${num1(eff("powder", B))}. Canada’s share rose from ${pct(canadaPowder.share_from)} to ${pct(canadaPowder.share_to)} while its own tonnage fell ${pctAbs(canadaPowder.own_change_pct!)}.</p>`,
    `<p><strong>Tungsten carbides changed little in breadth</strong> over the same window: effective origins moved from ${num1(eff("carbide", A))} to ${num1(eff("carbide", B))} as Austria’s share rose from ${pct(austriaCarbide.share_from)} to ${pct(austriaCarbide.share_to)}, and China’s share fell from ${pct(chinaCarbide.share_from)} to ${pct(chinaCarbide.share_to)}. Between 2022 and 2025 the carbide line broadened under all three measures, with China’s share falling from ${pct(chinaCarbideAnnual.share_from)} to ${pct(chinaCarbideAnnual.share_to)}.</p>`,
  ].join("\n");

  const limits = [
    `<li><strong>Reported origin is the country recorded on the customs entry.</strong> It is not the mine country and need not be the processor. These figures say where entries declared material to originate, not where it was mined.</li>`,
    `<li><strong>Tungsten content is the least reliable field.</strong> A row’s tungsten content cannot exceed the tungsten fraction of the pure compound (${pctAbs(seriesById.get("ores-concentrates")!.wGrossCeiling * 100)} for ore minerals, ${pctAbs(seriesById.get("apt")!.wGrossCeiling * 100)} for APT). In ${label(B)}, rows above that ceiling hold ${pctAbs(ceilingShare("ores-concentrates", B) * 100)} of the tungsten content of ores and concentrates and ${pctAbs(ceilingShare("apt", B) * 100)} of APT; Spain’s ore entries average ${pct(spainObs.w_content_kg / spainObs.gross_kg)} W to gross weight. That pattern fits entries that record tungsten trioxide, or another basis, as tungsten content. Gross weight and customs value point the same way for every year-to-date result above, which is why the exhibit offers all three measures.</li>`,
    `<li><strong>The 2022 → 2025 ores comparison supports no conclusion about breadth</strong>: effective origins rise by tungsten content and customs value and fall by gross weight.</li>`,
    `<li><strong>The windows come from files of different standing.</strong> ${label(A)} is read from a file dated 9 March 2026, before the June 2026 annual revision; ${label(B)} is preliminary. Both cover January–September, so months are matched.</li>`,
    `<li><strong>The four series hold about half of recorded tungsten content.</strong> They make up ${pctAbs(coverageB * 100)} of the tungsten content Census records across every line reported in content kilograms in ${label(B)}. The content-reporting lines left out are oxides, calcium and other tungstates, ferrotungsten and waste and scrap; unwrought and wrought tungsten, mixed carbides and carbide tool parts report gross weight only (see the README crosswalk).</li>`,
  ].join("\n");

  const missText = annualMiss.map((a) => `${a.year} ${seriesById.get(a.series)!.short.toLowerCase()} (Census file ${fixed(a.censusW_t, 0)} t; USGS ${fixed(a.usgsLatest!.t, 0)} t)`).join("; ");
  const crosscheckText = `<p>The U.S. Geological Survey’s monthly Mineral Industry Surveys compile the same Census data, so agreement checks this pipeline’s extraction and aggregation, not the underlying declarations. In each year’s latest USGS issue, ${count(annualAgree.length)} of ${count(latestAnnual.length)} annual product totals agree within USGS’s published rounding${annualMiss.length ? `; the exception${annualMiss.length > 1 ? "s are" : " is"} ${missText}` : ""}. ${ytdAgree.length === ytdRows.length ? `All ${count(ytdRows.length)}` : `${count(ytdAgree.length, true)} of ${count(ytdRows.length)}`} January–August product totals agree with the USGS year-to-date row. Detail rows reconcile exactly to Census’s own commodity totals in all ${summary.reconciliation.checks} checks.</p>`;

  // ---------- page data ----------
  const comparisonWindows = new Set(COMPARISONS.flatMap((c) => [c.from, c.to]));
  const obs: Record<string, unknown> = {};
  for (const s of summary.series) for (const w of comparisonWindows) {
    const r = result(s.id, w);
    obs[`${s.id}|${w}`] = {
      totals: r.totals,
      conc: Object.fromEntries(MEASURES.map((m) => [m, r.concentration[m]])),
      origins: observations.filter((o) => o.series === s.id && o.window === w).map((o) => ({
        c: o.origin_code, n: o.origin, w: o.w_content_kg, g: o.gross_kg, v: o.customs_value_usd, e: o.entries, ac: o.w_kg_in_rows_above_ceiling, nw: o.rows_value_without_w,
      })),
    };
  }
  const dec: Record<string, unknown> = {};
  for (const r of comparisonRows) dec[`${r.series}|${r.comparison}|${r.measure}|${r.origin_code}`] = [r.share_change_pp, r.own_volume_term_pp, r.total_term_pp, r.own_change_pct, r.total_change_pct, r.reading];
  const data = {
    series: summary.series.map((s) => ({ id: s.id, label: s.label, short: s.short, stage: s.stage, lines: s.tariffLines, ceiling: s.wGrossCeiling, ceilingBasis: s.ceilingBasis })),
    comparisons: COMPARISONS.map((c) => ({ id: c.id, label: c.label, from: c.from, to: c.to, fromLabel: label(c.from), toLabel: label(c.to), fromFile: windowById.get(c.from)!.file, toFile: windowById.get(c.to)!.file, fromVintage: windowById.get(c.from)!.vintage, toVintage: windowById.get(c.to)!.vintage })),
    robust: Object.fromEntries(summary.robustness.map((r) => [`${r.series}|${r.comparison}`, r.effectiveOriginsDirection])),
    obs, dec,
    csv: { observations: input.csv, comparisons: toCsv(Object.keys(comparisonRows[0]), comparisonRows as unknown as Record<string, unknown>[]) },
  };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  const sourcesList = input.sources.map((s) => `<li><a href="${esc(s.url)}">${esc(s.file)}</a> · retrieved ${esc(s.retrievedOn)} · SHA-256 <code>${esc(s.sha256.slice(0, 16))}…</code></li>`).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tungsten import origins</title>
<meta name="description" content="Reported origins of U.S. imports for consumption of four tungsten products, by tungsten content, gross weight and customs value. Local research pilot.">
<style>
:root{--bg:#f6f5f1;--plate:#fdfdfb;--elevated:#eeece5;--fg:#1b1e21;--muted:#555b61;--faint:#61666c;--border:#dbd8cf;--border-strong:#b5b1a5;--accent:#1f5c4d;--later:#1e6353;--earlier:#83888d;--ochre:#9a6a12;
--font:Archivo,"Helvetica Neue",Helvetica,Arial,system-ui,sans-serif}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 var(--font)}
main{max-width:1120px;margin:0 auto;padding:32px 16px 64px}
h1{font-size:32px;line-height:1.2;margin:0 0 8px;font-weight:700;letter-spacing:-.01em}
h2{font-size:20px;line-height:1.3;margin:40px 0 12px;font-weight:650}
h3{font-size:16px;margin:0 0 4px;font-weight:650}
p{margin:0 0 12px;max-width:72ch}
a{color:var(--accent)}
a:focus-visible,button:focus-visible,[tabindex]:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.eyebrow{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--faint);margin:0 0 8px}
.dek{color:var(--muted);font-size:18px;max-width:64ch}
.pilot{display:inline-block;font-size:12px;border:1px solid var(--border-strong);border-radius:4px;padding:2px 8px;color:var(--muted);margin-top:8px}
.plate{background:var(--plate);border:1px solid var(--border);border-radius:8px;padding:20px}
.controls{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:flex-end;margin:0 0 16px}
.control{display:flex;flex-direction:column;gap:4px}
.control>span{font-size:12px;color:var(--faint)}
.seg{display:flex;flex-wrap:wrap;gap:4px}
.seg button{font:inherit;font-size:14px;border:1px solid var(--border-strong);border-radius:6px;background:var(--plate);color:var(--fg);padding:8px 12px;cursor:pointer;min-height:40px}
.seg button:hover{border-color:var(--fg)}
.seg button[aria-pressed="true"]{border-color:var(--fg)}
.seg button[aria-pressed="true"]{background:var(--fg);color:var(--plate)}
.meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 24px;margin:0 0 16px;padding:12px 0;border-top:1px solid var(--border);border-bottom:1px solid var(--border);font-size:13px}
.meta div{min-width:0}
.meta dt{color:var(--faint);font-size:12px}
.meta dd{margin:0;overflow-wrap:anywhere}
.legend{display:flex;flex-wrap:wrap;gap:8px 20px;font-size:13px;color:var(--muted);margin:0 0 12px}
.key{display:inline-flex;align-items:center;gap:6px}
.sw{display:inline-block;width:20px;height:10px;border-radius:0 4px 4px 0}
.sw.earlier,.bar.earlier{background:var(--earlier)}
.sw.later,.bar.later{background:var(--later)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:0 0 20px}
.stat{border-left:2px solid var(--border-strong);padding:0 0 0 10px}
.stat .k{font-size:12px;color:var(--faint)}
.stat .v{font-size:18px;font-variant-numeric:tabular-nums}
.ledger{display:flex;flex-direction:column}
.row{display:grid;grid-template-columns:minmax(120px,180px) 1fr minmax(150px,190px);grid-template-areas:"name bars vals" ". dec dec";column-gap:16px;padding:10px 4px;border-top:1px solid var(--border);border-radius:4px}
.row:hover,.row:focus-visible{background:var(--elevated)}
.row.total{border-top:1px solid var(--border-strong);border-bottom:1px solid var(--border-strong);background:transparent}
.name{grid-area:name;font-weight:600;font-size:14px;align-self:center}
.flag{display:block;font-weight:400;font-size:12px;color:var(--muted)}
.sub{display:block;font-weight:400;font-size:12px;color:var(--muted)}
.flag::before{content:"";display:inline-block;width:8px;height:8px;border:1.5px solid var(--ochre);transform:rotate(45deg);margin:0 6px 1px 1px}
.bars{grid-area:bars;display:flex;flex-direction:column;gap:2px;justify-content:center}
.track{height:12px;display:flex;align-items:center}
.bar{display:block;height:12px;border-radius:0 4px 4px 0;min-width:0}
.bar.zero{width:0}
.vals{grid-area:vals;display:flex;flex-direction:column;gap:2px;font-size:13px;font-variant-numeric:tabular-nums;text-align:right}
.vals span{height:12px;line-height:12px;white-space:nowrap}
.vals .later-v{font-weight:600}
.dec{grid-area:dec;font-size:12px;color:var(--faint);margin-top:6px}
.total .bars{color:var(--faint);font-size:12px}
.note{font-size:13px;color:var(--faint)}
table{border-collapse:collapse;width:100%;font-size:13px;font-variant-numeric:tabular-nums}
th,td{padding:6px 8px;border-bottom:1px solid var(--border);text-align:right;vertical-align:top}
th:first-child,td:first-child{text-align:left}
thead th{background:var(--elevated);font-weight:600;font-size:12px;color:var(--muted)}
.overview tbody tr{cursor:pointer}
.overview tbody tr[aria-selected="true"]{background:var(--elevated)}
.overview tbody tr:hover{background:var(--elevated)}
.scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
details{margin-top:16px}
summary{cursor:pointer;font-weight:600;font-size:14px;padding:8px 0}
.tip{position:fixed;z-index:10;pointer-events:none;background:var(--fg);color:var(--plate);font-size:12px;line-height:1.45;padding:10px 12px;border-radius:6px;max-width:320px;display:none}
.tip table{font-size:12px;color:var(--plate)}
.tip th,.tip td{border-bottom:1px solid #3d4247;padding:2px 6px;background:transparent;color:var(--plate)}
.btn{font:inherit;font-size:14px;border:1px solid var(--fg);background:var(--fg);color:var(--plate);border-radius:6px;padding:8px 14px;cursor:pointer;min-height:40px}
.btn.ghost{background:transparent;color:var(--fg)}
ul.plain{padding-left:20px;max-width:76ch}
ul.plain li{margin:0 0 8px}
code{font-size:12px;overflow-wrap:anywhere;word-break:break-all}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:640px){
 h1{font-size:26px}
 .row{grid-template-columns:1fr auto;grid-template-areas:"name vals" "bars bars" "dec dec";row-gap:6px}
 .plate{padding:16px 12px}
 .seg button{padding:8px 10px}
}
@media (prefers-reduced-motion:no-preference){.bar{transition:width .2s ease-out}}
@media (forced-colors:active){.bar.later{background:CanvasText}.bar.earlier{background:GrayText}.sw.later{background:CanvasText}.sw.earlier{background:GrayText}}
</style>
</head>
<body>
<main>
<p class="eyebrow">Trade-flow pilot · U.S. imports for consumption · tungsten</p>
<h1>Where U.S. tungsten imports are reported to come from</h1>
<p class="dek">Reported origins for four tungsten products, from ore to carbide. Only ores and concentrates drew on a broader set of origins in ${esc(label(B))}; ammonium tungstates stayed concentrated in China.</p>
<span class="pilot">Local research pilot: not a published SMPT page</span>

<h2 id="overview-h">All four products</h2>
<div class="plate">
<div class="scroll"><table class="overview" aria-labelledby="overview-h">
<caption class="sr">Concentration of reported origins by product for the selected comparison and measure. Select a row to open that product in the ledger.</caption>
<thead><tr><th scope="col">Product</th><th scope="col">Tariff lines</th><th scope="col" id="ov-total">Total</th><th scope="col">Largest origin</th><th scope="col">Effective origins</th><th scope="col">Origins ≥1%</th><th scope="col">Breadth, all three measures</th></tr></thead>
<tbody id="ov-body"></tbody>
</table></div>
<p class="note" id="ov-note"></p>
</div>

<h2 id="ledger-h">Origin ledger</h2>
<div class="plate">
<div class="controls">
 <div class="control"><span id="l-prod">Product</span><div class="seg" role="group" aria-labelledby="l-prod" id="c-series"></div></div>
 <div class="control"><span id="l-meas">Measure</span><div class="seg" role="group" aria-labelledby="l-meas" id="c-measure"></div></div>
 <div class="control"><span id="l-comp">Comparison</span><div class="seg" role="group" aria-labelledby="l-comp" id="c-comp"></div></div>
</div>
<dl class="meta" id="meta"></dl>
<div class="stats" id="stats"></div>
<div class="legend" id="legend"></div>
<div class="ledger" id="ledger" aria-describedby="ledger-note"></div>
<p class="note" id="ledger-note">Bars share one scale within the product and measure. Share changes split exactly into the origin’s own change and the change in the total. ◇ W above ceiling gives the share of an origin’s tungsten content, in each window, that sits in entries whose W-to-gross ratio exceeds what the pure compound allows.</p>
<details id="tbl"><summary>Table view</summary><div class="scroll" id="tbl-body"></div></details>
<div aria-live="polite" class="sr" id="live"></div>
</div>

<h2>What the numbers establish</h2>
${findings}

<h2>Limits of the measure</h2>
<ul class="plain">
${limits}
</ul>

<h2>Cross-check</h2>
${crosscheckText}

<h2>Data and sources</h2>
<p><button class="btn" type="button" id="dl-obs">Download origin rows (CSV)</button> <button class="btn ghost" type="button" id="dl-cmp">Download share changes (CSV)</button></p>
<p class="note">Origin rows: every product, window and reported origin, with tungsten content (kg), gross weight (kg), customs value (US dollars), entries and the plausibility fields. Customs value excludes duty, freight and insurance. No unit values are computed.</p>
<p>U.S. Census Bureau, Merchandise Trade Imports monthly files (IMDB), imports for consumption by 10-digit HTS line and country of origin. Tariff lines were checked against eight USITC Harmonized Tariff Schedule editions from 2022 to 2026; none of the selected lines changed.</p>
<ul class="plain">
${sourcesList}
</ul>
<p class="note">Extract manifest SHA-256 <code>${esc(summary.extractManifestSha256)}</code>. Rebuild offline with <code>npm run trade:tungsten:build</code>; see research/trade-flows/tungsten-us-imports/README.md.</p>
</main>
<div class="tip" id="tip" role="tooltip"></div>
<script id="exhibit-data" type="application/json">${json}</script>
<script>
(function(){
"use strict";
var D=JSON.parse(document.getElementById("exhibit-data").textContent);
var MINUS="\\u2212";
var MEASURES=[["w","Tungsten content"],["gross","Gross weight"],["value","Customs value"]];
var UNIT={w:"Tonnes of tungsten content (Census quantity 2, content kilograms ÷ 1,000)",gross:"Tonnes gross weight (Census quantity 1, kilograms ÷ 1,000)",value:"US dollars, customs value (excludes duty, freight and insurance)"};
var S={series:"ores-concentrates",measure:"w",comp:"ytd"};
function groupStr(s){var neg=s.charAt(0)==="-",p=(neg?s.slice(1):s).split(".");var out=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,",")+(p.length>1?"."+p[1]:"");return neg&&/[1-9]/.test(out)?MINUS+out:out;}
function group(n){return groupStr(String(n));}
function fixed(n,d){return groupStr(n.toFixed(d));}
function qty(x,m){if(m==="value"){if(x===0)return "$0";if(x>=1e6)return "$"+fixed(x/1e6,1)+"m";if(x>=1e3)return "$"+fixed(x/1e3,0)+"k";return "$"+fixed(x,0);}var t=x/1000;if(t===0)return "0 t";if(t<0.05)return "<0.1 t";return (t>=100?fixed(t,0):fixed(t,1))+" t";}
function pct(x){return x===null||x===undefined?"n/a":fixed(x*100,1)+"%";}
function pp(x){if(x===null||x===undefined)return "n/a";var r=Number(x.toFixed(1));return (r>0?"+":r<0?MINUS:"")+Math.abs(r).toFixed(1)+" pp";}
function sgnPct(x){if(x===null||x===undefined)return "n/a";var r=Math.round(x);return (r>0?"+":r<0?MINUS:"")+group(Math.abs(r))+"%";}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function key(o){return o.c;}
function val(o,m){return o?(m==="w"?o.w:m==="gross"?o.g:o.v):0;}
function series(){return D.series.filter(function(s){return s.id===S.series;})[0];}
function comp(){return D.comparisons.filter(function(c){return c.id===S.comp;})[0];}
function block(sid,wid){return D.obs[sid+"|"+wid];}
function tot(b,m){return m==="w"?b.totals.w:m==="gross"?b.totals.gross:b.totals.value;}
function seg(id,items,cur,on){var el=document.getElementById(id);el.innerHTML=items.map(function(it){return '<button type="button" data-v="'+esc(it[0])+'" aria-pressed="'+(it[0]===cur)+'">'+esc(it[1])+'</button>';}).join("");el.onclick=function(e){var b=e.target.closest("button");if(b){on(b.getAttribute("data-v"));}};}
function breadth(d){var v=[d.w,d.gross,d.value];if(v.every(function(x){return x===1;}))return "Broader";if(v.every(function(x){return x===-1;}))return "Narrower";return "Differs by measure";}
function merge(sid,c){var a=block(sid,c.from),b=block(sid,c.to),map={};a.origins.forEach(function(o){map[o.c]={c:o.c,n:o.n,a:o,b:null};});b.origins.forEach(function(o){if(map[o.c])map[o.c].b=o;else map[o.c]={c:o.c,n:o.n,a:null,b:o};});return {a:a,b:b,rows:Object.keys(map).map(function(k){return map[k];})};}
function renderOverview(){
 var c=comp(),m=S.measure;
 document.getElementById("ov-total").textContent="Total, "+c.fromLabel+" → "+c.toLabel;
 document.getElementById("ov-body").innerHTML=D.series.map(function(s){
  var a=block(s.id,c.from),b=block(s.id,c.to),ca=a.conc[m],cb=b.conc[m];
  var lead=function(cc,blk){if(!cc.top1)return "none";var o=blk.origins.filter(function(x){return x.c===cc.top1.code;})[0];return esc(o?o.n:cc.top1.code)+" "+pct(cc.top1.share);};
  return '<tr tabindex="0" data-s="'+s.id+'" aria-selected="'+(s.id===S.series)+'"><td><strong>'+esc(s.short)+'</strong><br><span class="note">'+esc(s.stage)+'</span></td><td>'+esc(s.lines.join(", "))+'</td><td>'+qty(tot(a,m),m)+' → '+qty(tot(b,m),m)+'</td><td>'+lead(ca,a)+' → '+lead(cb,b)+'</td><td>'+(ca.effectiveOrigins===null?"n/a":ca.effectiveOrigins.toFixed(1))+' → '+(cb.effectiveOrigins===null?"n/a":cb.effectiveOrigins.toFixed(1))+'</td><td>'+ca.originsAtLeast1Pct+' → '+cb.originsAtLeast1Pct+'</td><td>'+breadth(D.robust[s.id+"|"+c.id])+'</td></tr>';
 }).join("");
 document.getElementById("ov-note").textContent="Measure: "+MEASURES.filter(function(x){return x[0]===m;})[0][1].toLowerCase()+". Effective origins = 1 ÷ the sum of squared origin shares: 1.0 means one origin, 5.0 the equivalent of five equal origins. The last column compares effective origins under all three measures.";
}
function renderMeta(){
 var s=series(),c=comp(),m=S.measure,a=block(s.id,c.from),b=block(s.id,c.to);
 var items=[["Tariff lines (HTS)",s.lines.join(" + ")],["Windows",c.fromLabel+" and "+c.toLabel+" (same months)"],["Denominator","All reported origins: "+qty(tot(a,m),m)+" → "+qty(tot(b,m),m)+" ("+group(a.totals.entries)+" → "+group(b.totals.entries)+" entries)"],["Unit",UNIT[m]],["Files",c.fromFile+": "+c.fromVintage+". "+c.toFile+": "+c.toVintage+"."],["Source","U.S. Census Bureau IMDB monthly files, imports for consumption, by reported country of origin"]];
 document.getElementById("meta").innerHTML=items.map(function(i){return "<div><dt>"+esc(i[0])+"</dt><dd>"+esc(i[1])+"</dd></div>";}).join("");
 var ca=a.conc[m],cb=b.conc[m];
 var st=[["Effective origins",(ca.effectiveOrigins===null?"n/a":ca.effectiveOrigins.toFixed(1))+" → "+(cb.effectiveOrigins===null?"n/a":cb.effectiveOrigins.toFixed(1))],["Largest origin's share",pct(ca.top1&&ca.top1.share)+" → "+pct(cb.top1&&cb.top1.share)],["Top three share",pct(ca.top3Share)+" → "+pct(cb.top3Share)],["Origins ≥1% / reporting",ca.originsAtLeast1Pct+"/"+ca.originsReporting+" → "+cb.originsAtLeast1Pct+"/"+cb.originsReporting]];
 document.getElementById("stats").innerHTML=st.map(function(x){return '<div class="stat"><div class="k">'+esc(x[0])+'</div><div class="v">'+esc(x[1])+'</div></div>';}).join("");
 document.getElementById("legend").innerHTML='<span class="key"><span class="sw earlier" aria-hidden="true"></span>'+esc(c.fromLabel)+' (upper bar)</span><span class="key"><span class="sw later" aria-hidden="true"></span>'+esc(c.toLabel)+' (lower bar)</span>';
}
var CUR=[];
function renderLedger(){
 var s=series(),c=comp(),m=S.measure,mg=merge(s.id,c),TA=tot(mg.a,m),TB=tot(mg.b,m);
 var rows=mg.rows.slice().sort(function(x,y){var d=Math.max(val(y.a,m),val(y.b,m))-Math.max(val(x.a,m),val(x.b,m));return d||(x.c<y.c?-1:1);});
 var shown=[],rest=[];
 rows.forEach(function(r,i){var sa=TA?val(r.a,m)/TA:0,sb=TB?val(r.b,m)/TB:0;if(i<8||sa>=0.01||sb>=0.01)shown.push(r);else rest.push(r);});
 if(rest.length===1){shown.push(rest[0]);rest=[];}
 var max=0;shown.forEach(function(r){max=Math.max(max,val(r.a,m),val(r.b,m));});
 if(rest.length){var oa=0,ob=0;rest.forEach(function(r){oa+=val(r.a,m);ob+=val(r.b,m);});max=Math.max(max,oa,ob);}
 CUR=shown.concat(rest);
 var w=function(x){if(!x||!max)return 0;return Math.max(0.4,100*x/max);};
 var line=function(o,T){if(!o)return "none recorded";var x=val(o,m);return qty(x,m)+" · "+pct(T?x/T:null);};
 var html='<div class="row total"><div class="name">All reported origins</div><div class="bars">'+esc(group(mg.a.origins.length))+' → '+esc(group(mg.b.origins.length))+' origins recorded</div><div class="vals"><span>'+qty(TA,m)+'</span><span class="later-v">'+qty(TB,m)+'</span></div><div class="dec">Total change '+sgnPct(TA?100*(TB-TA)/TA:null)+'</div></div>';
 html+=shown.map(function(r){
  var d=D.dec[s.id+"|"+c.id+"|"+m+"|"+r.c];
  var ac=function(o){return o&&o.w?o.ac/o.w:0;};
  var flagged=m==="w"&&(ac(r.a)>0||ac(r.b)>0);
  var flag=flagged?'<span class="flag">W above ceiling: '+Math.round(100*ac(r.a))+'% → '+Math.round(100*ac(r.b))+'%</span>':"";
  var dtext=d?("Share "+pp(d[0])+": own change "+pp(d[1])+", change in total "+pp(d[2])+" · "+esc(d[5])):"";
  return '<div class="row" tabindex="0" data-c="'+esc(r.c)+'" aria-label="'+esc(r.n+": "+c.fromLabel+" "+line(r.a,TA)+"; "+c.toLabel+" "+line(r.b,TB)+(dtext?"; "+dtext:""))+'"><div class="name">'+esc(r.n)+flag+'</div><div class="bars" aria-hidden="true"><div class="track"><span class="bar earlier'+(val(r.a,m)?"":" zero")+'" style="width:'+w(val(r.a,m))+'%"></span></div><div class="track"><span class="bar later'+(val(r.b,m)?"":" zero")+'" style="width:'+w(val(r.b,m))+'%"></span></div></div><div class="vals" aria-hidden="true"><span>'+line(r.a,TA)+'</span><span class="later-v">'+line(r.b,TB)+'</span></div><div class="dec" aria-hidden="true">'+dtext+'</div></div>';
 }).join("");
 if(rest.length){var oa=0,ob=0;rest.forEach(function(r){oa+=val(r.a,m);ob+=val(r.b,m);});
  html+='<div class="row" tabindex="0" aria-label="'+esc(rest.length+" other origins, each under 1% in both windows: "+qty(oa,m)+" and "+qty(ob,m))+'"><div class="name">'+rest.length+' other origins<span class="sub">each under 1% in both windows</span></div><div class="bars" aria-hidden="true"><div class="track"><span class="bar earlier" style="width:'+w(oa)+'%"></span></div><div class="track"><span class="bar later" style="width:'+w(ob)+'%"></span></div></div><div class="vals" aria-hidden="true"><span>'+qty(oa,m)+' · '+pct(TA?oa/TA:null)+'</span><span class="later-v">'+qty(ob,m)+' · '+pct(TB?ob/TB:null)+'</span></div></div>';}
 document.getElementById("ledger").innerHTML=html;
 // Table view: every origin, unfolded.
 var t='<table><caption class="sr">'+esc(s.label+", "+MEASURES.filter(function(x){return x[0]===m;})[0][1]+", "+c.label)+'</caption><thead><tr><th scope="col">Origin</th><th scope="col">'+esc(c.fromLabel)+'</th><th scope="col">Share</th><th scope="col">'+esc(c.toLabel)+'</th><th scope="col">Share</th><th scope="col">Share change</th><th scope="col">Own change</th><th scope="col">Change in total</th><th scope="col">Entries</th><th scope="col">Reading</th></tr></thead><tbody>';
 t+=rows.map(function(r){var d=D.dec[s.id+"|"+c.id+"|"+m+"|"+r.c]||[null,null,null,null,null,""];return '<tr><td>'+esc(r.n)+'</td><td>'+(r.a?qty(val(r.a,m),m):"none")+'</td><td>'+pct(TA&&r.a?val(r.a,m)/TA:r.a?null:0)+'</td><td>'+(r.b?qty(val(r.b,m),m):"none")+'</td><td>'+pct(TB&&r.b?val(r.b,m)/TB:r.b?null:0)+'</td><td>'+pp(d[0])+'</td><td>'+pp(d[1])+'</td><td>'+pp(d[2])+'</td><td>'+(r.a?r.a.e:0)+' → '+(r.b?r.b.e:0)+'</td><td>'+esc(d[5])+'</td></tr>';}).join("");
 t+='<tr><td><strong>All reported origins</strong></td><td>'+qty(TA,m)+'</td><td>100.0%</td><td>'+qty(TB,m)+'</td><td>100.0%</td><td></td><td></td><td></td><td>'+mg.a.totals.entries+' → '+mg.b.totals.entries+'</td><td></td></tr></tbody></table>';
 document.getElementById("tbl-body").innerHTML=t;
}
function tipFor(code){
 var s=series(),c=comp(),mg=merge(s.id,c),r=mg.rows.filter(function(x){return x.c===code;})[0];if(!r)return "";
 var cell=function(o,k){if(!o)return "none";if(k==="ratio")return o.g?pct(o.w/o.g):"n/a";return k==="v"?qty(o.v,"value"):k==="e"?group(o.e):qty(o[k],"w");};
 var rows=[["Tungsten content","w"],["Gross weight","g"],["Customs value","v"],["W ÷ gross","ratio"],["Entries","e"]];
 return '<strong>'+esc(r.n)+'</strong> · '+esc(s.short)+'<table><thead><tr><th></th><th>'+esc(c.fromLabel)+'</th><th>'+esc(c.toLabel)+'</th></tr></thead><tbody>'+rows.map(function(x){return '<tr><th scope="row" style="text-align:left">'+x[0]+'</th><td>'+cell(r.a,x[1])+'</td><td>'+cell(r.b,x[1])+'</td></tr>';}).join("")+'</tbody></table><div style="margin-top:6px">W ÷ gross ceiling for this product: '+pct(s.ceiling)+'. '+esc(s.ceilingBasis)+'.</div>';
}
var tip=document.getElementById("tip");
function showTip(el,x,y){var code=el.getAttribute("data-c");if(!code){tip.style.display="none";return;}tip.innerHTML=tipFor(code);tip.style.display="block";var r=tip.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight;var left=Math.min(Math.max(8,x+16),vw-r.width-8),top=y+16;if(top+r.height>vh-8)top=Math.max(8,y-r.height-16);tip.style.left=left+"px";tip.style.top=top+"px";}
var led=document.getElementById("ledger");
led.addEventListener("pointermove",function(e){var row=e.target.closest(".row");if(row&&e.pointerType==="mouse")showTip(row,e.clientX,e.clientY);else if(!row)tip.style.display="none";});
led.addEventListener("pointerleave",function(){tip.style.display="none";});
led.addEventListener("focusin",function(e){var row=e.target.closest(".row");if(row){var b=row.getBoundingClientRect();showTip(row,b.left+8,b.bottom-8);}});
led.addEventListener("focusout",function(){tip.style.display="none";});
document.addEventListener("keydown",function(e){if(e.key==="Escape")tip.style.display="none";});
window.addEventListener("scroll",function(){tip.style.display="none";},{passive:true});
function renderControls(){
 seg("c-series",D.series.map(function(s){return [s.id,s.short];}),S.series,function(v){S.series=v;render(true);});
 seg("c-measure",MEASURES,S.measure,function(v){S.measure=v;render(true);});
 seg("c-comp",D.comparisons.map(function(c){return [c.id,c.label];}),S.comp,function(v){S.comp=v;render(true);});
}
function render(announce){renderControls();renderOverview();renderMeta();renderLedger();
 if(announce){var s=series(),c=comp();document.getElementById("live").textContent="Showing "+s.short+", "+MEASURES.filter(function(x){return x[0]===S.measure;})[0][1].toLowerCase()+", "+c.label+".";}}
var ov=document.getElementById("ov-body");
ov.addEventListener("click",function(e){var tr=e.target.closest("tr");if(tr){S.series=tr.getAttribute("data-s");render(true);document.getElementById("ledger-h").scrollIntoView({block:"start"});}});
ov.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){var tr=e.target.closest("tr");if(tr){e.preventDefault();S.series=tr.getAttribute("data-s");render(true);}}});
function download(name,text){var blob=new Blob(["\\ufeff"+text],{type:"text/csv;charset=utf-8"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},0);}
document.getElementById("dl-obs").onclick=function(){download("tungsten-us-imports-origins.csv",D.csv.observations);};
document.getElementById("dl-cmp").onclick=function(){download("tungsten-us-imports-share-changes.csv",D.csv.comparisons);};
render(false);
})();
</script>
</body>
</html>
`;
}
