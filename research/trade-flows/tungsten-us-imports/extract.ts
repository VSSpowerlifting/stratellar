/**
 * Stage 1 (needs the raw downloads in .trade-raw/, no network):
 * verify every raw file against its pinned SHA-256, then write small
 * verbatim extracts to extract/ and extract/manifest.json.
 *
 *   npm run trade:tungsten:extract            write extracts
 *   npm run trade:tungsten:extract -- --check re-derive and compare byte for byte
 *
 * Census lines are copied unaltered (fixed width, original line endings);
 * the filter is "first ten characters are one of the listed tariff lines".
 * HTS rows are copied as the source JSON objects. USGS sheets are copied as
 * cell text grids.
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { readSheets } from "../lib/xlsx";
import { readVerified, sha256, stableJson, writeFile } from "../lib/io";
import { CENSUS_FILES, DETAIL_CODES, EVALUATED_CODES, PILOT_ID, RAW_DIR, RAW_SOURCES, RETRIEVED_ON } from "./config";

const ROOT = join(__dirname, "..", "..", "..");
const PILOT = join(__dirname);
const EXTRACT = join(PILOT, "extract");
const check = process.argv.includes("--check");

const HTS_PREFIXES = ["2611", "2825.90", "2841.80", "2849.90", "3824.30", "7202.80", "8101", "8209"];
const HTS_CHAPTER99 = ["9903.91.01", "9903.91.11"];

interface Out { path: string; content: Buffer; rule: string; lines?: number }
const outputs: Out[] = [];
const memberInfo: Record<string, Array<{ name: string; bytes: number; crc32: string; modified: string }>> = {};

function zipMembers(zip: string) {
  const text = execFileSync("unzip", ["-v", zip], { encoding: "latin1", maxBuffer: 1 << 24 });
  const rows: Array<{ name: string; bytes: number; crc32: string; modified: string }> = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*(\d+)\s+\S+\s+\d+\s+\S+\s+(\d\d-\d\d-\d{4})\s+(\d\d:\d\d)\s+([0-9a-f]{8})\s+(.+)$/);
    if (m) rows.push({ bytes: Number(m[1]), modified: `${m[2]} ${m[3]}`, crc32: m[4], name: m[5].trim() });
  }
  return rows;
}

function streamFilter(zip: string, member: string, keep: (line: string) => boolean): Promise<{ buf: Buffer; lines: number }> {
  return new Promise((resolve, reject) => {
    const child = spawn("unzip", ["-p", zip, member]);
    const chunks: Buffer[] = [];
    let rest = "";
    let lines = 0;
    child.stdout.setEncoding("latin1");
    child.stdout.on("data", (d: string) => {
      const parts = (rest + d).split("\n");
      rest = parts.pop() ?? "";
      for (const p of parts) if (keep(p)) { chunks.push(Buffer.from(p + "\n", "latin1")); lines++; }
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) return reject(new Error(`unzip -p ${zip} ${member} exited ${code}`));
      if (rest !== "" && keep(rest)) { chunks.push(Buffer.from(rest, "latin1")); lines++; }
      resolve({ buf: Buffer.concat(chunks), lines });
    });
  });
}

async function census() {
  const detail = new Set<string>(DETAIL_CODES);
  const evaluated = new Set<string>(EVALUATED_CODES);
  for (const f of CENSUS_FILES) {
    const src = RAW_SOURCES.find((s) => s.file === `census-imdb/${f.id}.ZIP`)!;
    const zip = join(ROOT, RAW_DIR, src.file);
    readVerified(zip, src.sha256, src.bytes);
    const members = zipMembers(zip);
    const find = (base: string) => {
      const m = members.find((x) => x.name.toUpperCase() === `${base}.TXT`);
      if (!m) throw new Error(`${f.id}: member ${base}.TXT not found`);
      return m;
    };
    const wanted = ["IMP_DETL", "IMP_COMM", "CONCORD", "COUNTRY"].map(find);
    memberInfo[f.id] = wanted;
    const [detl, comm, concord, country] = wanted;
    const dir = join(EXTRACT, "census-imdb", f.id);
    const d = await streamFilter(zip, detl.name, (l) => detail.has(l.slice(0, 10)));
    outputs.push({ path: join(dir, "IMP_DETL.extract.txt"), content: d.buf, lines: d.lines, rule: `IMP_DETL lines whose columns 1–10 are one of: ${[...detail].join(", ")}` });
    const c = await streamFilter(zip, comm.name, (l) => evaluated.has(l.slice(0, 10)));
    outputs.push({ path: join(dir, "IMP_COMM.extract.txt"), content: c.buf, lines: c.lines, rule: "IMP_COMM lines for every evaluated tariff line" });
    const k = await streamFilter(zip, concord.name, (l) => evaluated.has(l.slice(0, 10)));
    outputs.push({ path: join(dir, "CONCORD.extract.txt"), content: k.buf, lines: k.lines, rule: "CONCORD lines for every evaluated tariff line" });
    const all = await streamFilter(zip, country.name, () => true);
    outputs.push({ path: join(dir, "COUNTRY.txt"), content: all.buf, lines: all.lines, rule: "COUNTRY file, complete" });
    console.log(`  ${f.id}: ${d.lines} detail, ${c.lines} totals, ${k.lines} concordance lines`);
  }
}

function hts() {
  for (const src of RAW_SOURCES.filter((s) => s.kind === "usitc-hts")) {
    const buf = readVerified(join(ROOT, RAW_DIR, src.file), src.sha256, src.bytes);
    const rows = JSON.parse(buf.toString("utf8")) as Array<{ htsno?: string }>;
    const kept = rows.filter((r) => HTS_PREFIXES.some((p) => (r.htsno ?? "").startsWith(p)) || HTS_CHAPTER99.includes(r.htsno ?? ""));
    const name = src.file.replace(/^usitc-hts\//, "").replace(/\.json$/, "");
    outputs.push({ path: join(EXTRACT, "usitc-hts", `${name}.lines.json`), content: Buffer.from(stableJson(kept)), lines: kept.length, rule: `Rows whose htsno begins ${HTS_PREFIXES.join(", ")}, plus ${HTS_CHAPTER99.join(", ")}` });
  }
}

async function usgs() {
  for (const src of RAW_SOURCES.filter((s) => s.kind === "usgs-mis")) {
    const buf = readVerified(join(ROOT, RAW_DIR, src.file), src.sha256, src.bytes);
    const sheets = await readSheets(buf, ["T1", "T2"]);
    const name = src.file.replace(/^usgs-mis\//, "").replace(/\.xlsx$/, "");
    outputs.push({ path: join(EXTRACT, "usgs-mis", `${name}.json`), content: Buffer.from(stableJson(sheets)), rule: "Sheets T1 and T2 as cell text" });
  }
}

async function main() {
  console.log(`extract (${check ? "check" : "write"}): ${PILOT_ID}`);
  await census();
  hts();
  await usgs();
  const manifest = {
    pilot: PILOT_ID,
    retrievedOn: RETRIEVED_ON,
    rawDirectory: RAW_DIR,
    raw: RAW_SOURCES.map((s) => ({ ...s, members: memberInfo[s.file.replace(/^census-imdb\/|\.ZIP$/g, "")] })),
    extracts: outputs.map((o) => ({ path: relative(PILOT, o.path), bytes: o.content.length, sha256: sha256(o.content), lines: o.lines ?? null, rule: o.rule })),
  };
  const all: Out[] = [...outputs, { path: join(EXTRACT, "manifest.json"), content: Buffer.from(stableJson(manifest)), rule: "manifest" }];
  if (check) {
    const bad = all.filter((o) => !existsSync(o.path) || !readFileSync(o.path).equals(o.content));
    if (bad.length) {
      for (const b of bad) console.error(`  ✗ differs: ${relative(PILOT, b.path)}`);
      process.exit(1);
    }
    console.log(`✓ ${all.length} extract files re-derived from the pinned raw files are byte-identical`);
    return;
  }
  for (const o of all) writeFile(o.path, o.content);
  console.log(`✓ wrote ${all.length} files to ${relative(ROOT, EXTRACT)}/; manifest sha256 ${sha256(all.at(-1)!.content)}`);
}

main().catch((e) => { console.error(`✗ ${e instanceof Error ? e.message : e}`); process.exit(1); });
