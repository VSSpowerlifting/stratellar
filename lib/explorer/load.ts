/**
 * Intelligence Explorer: loads the public files the Explorer reads.
 *
 * The Explorer is a consumer of the public contract and of nothing else. It fetches the relationship document,
 * the record index, the control-status reading and the twelve record lists the document names in `nodeTypes`,
 * all of them static public endpoints. No record reaches the page any other way, so nothing outside the
 * published corpus can appear in it.
 */
import { buildIndex, RELATIONSHIPS_SCHEMA, type GraphIndex, type RelationshipsDoc } from "./graph";
import type { RecordIndexDoc } from "./verify";

export const RELATIONSHIPS_URL = "/api/v1/relationships";
export const RECORD_INDEX_URL = "/api/v1/record-index";
export const CONTROL_STATUS_URL = "/api/v1/control-status";

export type ControlStatusReading = {
  asOf: string;
  measures: {
    id: string;
    inEffect: { status: string; date: string | null; until?: string | null } | null;
    scheduled: { status: string; date: string | null; until?: string | null } | null;
    endPassed: boolean;
  }[];
};

export type Bundle = {
  index: GraphIndex;
  recordIndex: RecordIndexDoc;
  controlStatus: Map<string, ControlStatusReading["measures"][number]>;
  statusAsOf: string;
  /** Every record keyed by node key, exactly as its list endpoint served it. */
  records: Map<string, unknown>;
  /** Decoded size of everything fetched, in bytes. */
  bytes: number;
  /** Milliseconds from the first request to a usable index. */
  loadMs: number;
};

export class ExplorerLoadError extends Error {
  constructor(
    message: string,
    readonly url: string,
  ) {
    super(message);
    this.name = "ExplorerLoadError";
  }
}

type Fetcher = (url: string) => Promise<{ ok: boolean; status: number; text: () => Promise<string> }>;

async function getJson<T>(fetcher: Fetcher, url: string, sizes: number[]): Promise<T> {
  let res: Awaited<ReturnType<Fetcher>>;
  try {
    res = await fetcher(url);
  } catch {
    throw new ExplorerLoadError(`${url} could not be reached.`, url);
  }
  if (!res.ok) throw new ExplorerLoadError(`${url} answered ${res.status}.`, url);
  const text = await res.text();
  sizes.push(text.length);
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ExplorerLoadError(`${url} did not return JSON.`, url);
  }
}

export async function loadBundle(fetcher: Fetcher = (url) => fetch(url), now: () => number = () => performance.now()): Promise<Bundle> {
  const t0 = now();
  const sizes: number[] = [];
  const [doc, recordIndex, status] = await Promise.all([
    getJson<RelationshipsDoc>(fetcher, RELATIONSHIPS_URL, sizes),
    getJson<RecordIndexDoc>(fetcher, RECORD_INDEX_URL, sizes),
    getJson<ControlStatusReading>(fetcher, CONTROL_STATUS_URL, sizes),
  ]);
  if (doc?.schema !== RELATIONSHIPS_SCHEMA || !Array.isArray(doc.nodes) || !Array.isArray(doc.edges) || !Array.isArray(doc.nodeTypes)) {
    throw new ExplorerLoadError("The relationship document is not in the format this Explorer reads.", RELATIONSHIPS_URL);
  }
  const lists = await Promise.all(
    doc.nodeTypes.map(async (t) => {
      const rows = await getJson<unknown>(fetcher, t.list, sizes);
      if (!Array.isArray(rows)) throw new ExplorerLoadError(`${t.list} is not a list of records.`, t.list);
      return { type: t.type, rows: rows as { id?: unknown }[] };
    }),
  );
  const records = new Map<string, unknown>();
  for (const { type, rows } of lists) for (const r of rows) if (typeof r?.id === "string") records.set(`${type}:${r.id}`, r);
  return {
    index: buildIndex(doc),
    recordIndex,
    controlStatus: new Map((status.measures ?? []).map((m) => [m.id, m])),
    statusAsOf: status.asOf,
    records,
    bytes: sizes.reduce((a, b) => a + b, 0),
    loadMs: Math.round(now() - t0),
  };
}
