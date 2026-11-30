/**
 * Read-only loaders for the market monitor. Each folder in data/markets/ is
 * one pinned source release, written by its own deterministic ingest
 * (`npm run ingest:markets`, `ingest:markets:imf`, `ingest:markets:usgs`) and
 * checked by `npm run validate`. Pages read the data through these functions only.
 *
 * The release files are read with JSON.parse at module load, not imported as
 * JSON modules. Turbopack's compilation of a JSON import moved some 16-17 digit
 * values to the neighbouring double (an inexact float parse, by inference): 11 IMF values
 * (e.g. imf-palladium 2017-09, published as 934.9047619047619) were served one
 * ULP away, in `next dev` and `next build` alike. JSON.parse is exact, so every
 * value reaches pages and exports as stored (hard rule 8). Every consumer is a
 * server component or a prerendered route handler, so the files are read at
 * build time. `node scripts/check-markets-csv-parity.mjs <url>` checks a
 * running build against the files.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MARKET_DATASET_IDS } from "@/lib/markets";
import type {
  Frequency,
  MarketCoverageFile,
  MarketDataset,
  MarketManifest,
  MarketSeries,
  Observation,
  ObservationsFile,
} from "@/lib/markets";

function readMarketJson<T>(...segments: string[]): T {
  return JSON.parse(readFileSync(join(process.cwd(), "data", "markets", ...segments), "utf8")) as T;
}

/** Monthly sources first (World Bank, then IMF), then the annual USGS release: the order of MARKET_DATASET_IDS. */
const datasets: MarketDataset[] = MARKET_DATASET_IDS.map((id) => ({
  manifest: readMarketJson<MarketManifest>(id, "manifest.json"),
  series: readMarketJson<MarketSeries[]>(id, "series.json"),
  observations: readMarketJson<ObservationsFile>(id, "observations.json"),
}));
for (const [i, d] of datasets.entries()) {
  if (d.manifest.datasetId !== MARKET_DATASET_IDS[i]) {
    throw new Error(`data/markets/${MARKET_DATASET_IDS[i]}/manifest.json has datasetId "${d.manifest.datasetId}"`);
  }
}
const coverage = readMarketJson<MarketCoverageFile>("coverage-gaps.json");
const allSeries = datasets.flatMap((d) => d.series);
const seriesById = new Map(allSeries.map((s) => [s.id, s]));
const obsById = new Map<string, Observation[]>(
  datasets.flatMap((d) => Object.entries(d.observations.observations)),
);

export function getMarketDatasets(): MarketDataset[] {
  return datasets;
}

export function getMarketDataset(datasetId: string): MarketDataset | undefined {
  return datasets.find((d) => d.manifest.datasetId === datasetId);
}

export function getMarketSeries(frequency?: Frequency): MarketSeries[] {
  return frequency ? allSeries.filter((s) => s.frequency === frequency) : allSeries;
}

export function getMarketSeriesById(id: string): MarketSeries | undefined {
  return seriesById.get(id);
}

export function getObservations(id: string): Observation[] {
  return obsById.get(id) ?? [];
}

export function getMarketCoverage(): MarketCoverageFile {
  return coverage;
}

/** Series the monitor covers for a material (by `data/seed/materials.json` id), including joint benchmarks. */
export function getMarketSeriesForMaterial(materialId: string): MarketSeries[] {
  return allSeries.filter((s) => s.materialId === materialId || s.relatedMaterialIds.includes(materialId));
}
