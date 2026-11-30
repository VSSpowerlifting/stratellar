#!/usr/bin/env node
/**
 * Post-build parity check for /api/export/markets.csv (hard rule 8).
 *
 * Fetches the CSV from a running server (`next start` after `next build`, or
 * `next dev`) and checks that every `value` cell equals String(v), where v is
 * the value JSON.parse reads from data/markets/<release>/observations.json.
 * JSON.parse is exact, so any difference means the build path changed a
 * published figure. A unit test run under tsx cannot catch this, because tsx
 * never goes through the bundler.
 *
 * Usage: node scripts/check-markets-csv-parity.mjs [baseUrl]   (default http://localhost:3000)
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** RFC 4180 field split for one line (the export writes no embedded newlines). */
function splitCsv(line) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') quoted = false;
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const DATASETS = ["wb-pink-sheet", "imf-pcps", "usgs-mcs-2026"];

const expected = new Map();
for (const id of DATASETS) {
  const file = JSON.parse(readFileSync(join(process.cwd(), "data/markets", id, "observations.json"), "utf8"));
  for (const [seriesId, obs] of Object.entries(file.observations)) {
    for (const o of obs) expected.set(`${seriesId}|${o.period}`, String(o.value));
  }
}

const res = await fetch(`${base}/api/export/markets.csv`);
if (!res.ok) throw new Error(`GET ${base}/api/export/markets.csv → ${res.status}`);
const lines = (await res.text()).replace(/^﻿/, "").trimEnd().split("\r\n");
const header = lines[0].split(",");
const [iSeries, iPeriod, iValue] = ["series_id", "period", "value"].map((h) => header.indexOf(h));

const mismatches = [];
const perDataset = Object.fromEntries(DATASETS.map((d) => [d, { rows: 0, mismatched: 0 }]));
const iDataset = header.indexOf("dataset_id");
let seen = 0;
for (const line of lines.slice(1)) {
  const cells = splitCsv(line);
  const key = `${cells[iSeries]}|${cells[iPeriod]}`;
  const want = expected.get(key);
  const d = perDataset[cells[iDataset]];
  if (d) d.rows++;
  if (want === undefined) {
    mismatches.push(`${key}: row not in observations.json`);
    continue;
  }
  seen++;
  if (cells[iValue] !== want) {
    if (d) d.mismatched++;
    mismatches.push(`${key}: served ${cells[iValue]}, source ${want}`);
  }
}
if (seen !== expected.size) mismatches.push(`served ${seen} matching rows, observations.json holds ${expected.size}`);

console.log(JSON.stringify(perDataset));
if (mismatches.length) {
  console.error(`${mismatches.length} mismatch(es); first 5:\n  ${mismatches.slice(0, process.env.ALL ? undefined : 5).join("\n  ")}`);
  process.exit(1);
}
console.log(`OK: all ${seen} served values match observations.json exactly.`);
