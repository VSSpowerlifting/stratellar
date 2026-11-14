/**
 * As-of status rules for one snapshot, read on that snapshot's own clocks.
 *
 * These mirror `lib/capital-control.ts` (`controlEntryOn`,
 * `scheduledControlEntry`, `controlEndPassed`, `financialStatusEvidence`,
 * `financialStatusEntryOn`, `financialAmountOn`) but take the snapshot's own
 * records and source register, so a historical corpus is never read against
 * today's seed. `tests/corpus-diff.test.ts` pins them to the library functions
 * on the current corpus.
 */
import type { CorpusRecord, CorpusSnapshot, JsonObject, JsonValue } from "./model";

export type StatusEntryRef = {
  /** Position in the history (0 = oldest). */
  index: number;
  status: string;
  date: string | null;
  until: string | null;
  sourceId: string | null;
};

export type ControlState = {
  /** The entry in effect on the legal clock; null when the measure was not yet announced. */
  inEffect: StatusEntryRef | null;
  /** The first entry dated after the legal clock: issued, not yet effective. */
  scheduled: StatusEntryRef | null;
  /** The entry in effect states an end that has passed and nothing later is recorded. */
  endPassed: boolean;
};

export type FinancialEvidenceBasis = "stated" | "source_published" | "review_checked" | "source_accessed";
export type FinancialEntryRef = StatusEntryRef & { boundary: string | null; basis: FinancialEvidenceBasis | null };

export type FinancingState = {
  /** Status evidenced by the research clock (`financialStatusEntryOn`). */
  financialAsOf: FinancialEntryRef | null;
  /** The last recorded financial entry (what `currentFinancialStatus` publishes). */
  financialLast: FinancialEntryRef | null;
  /** The last recorded implementation entry (not date-sliced in the repository). */
  implementationLast: StatusEntryRef | null;
  /** Implementation entries dated after the research clock (flag only). */
  implementationDatedAfterClock: number;
  /** `financialAmountOn` kind on the research clock, with the amount where quantified. */
  amountAsOf: { kind: string; value: string | null; currency: string | null };
};

export type DesignationState = {
  last: StatusEntryRef | null;
  /** Entries dated after the research clock (flag only; the repository publishes the last entry). */
  datedAfterClock: number;
};

export type MilestoneState = {
  claimMode: string | null;
  occurredOn: string | null;
  targetOn: string | null;
  /** A planned milestone whose target date is on or before the clock. Never promoted to occurred. */
  targetPassedWithoutOccurrence: boolean;
  /** Review attestation dated after the research clock. */
  reviewedAfterClock: boolean;
};

export type EventState = { datedAfterClock: boolean };

export type DerivedState =
  | { kind: "control"; clock: string; state: ControlState }
  | { kind: "financing"; clock: string; state: FinancingState }
  | { kind: "designation"; clock: string; state: DesignationState }
  | { kind: "milestone"; clock: string; state: MilestoneState }
  | { kind: "event"; clock: string; state: EventState };

const str = (v: JsonValue | undefined): string | null => (typeof v === "string" ? v : null);
const arr = (v: JsonValue | undefined): JsonValue[] => (Array.isArray(v) ? v : []);
const obj = (v: JsonValue | undefined): JsonObject | null =>
  v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;

function entryRef(e: JsonValue, index: number): StatusEntryRef {
  const o = obj(e) ?? {};
  return { index, status: str(o.status) ?? "", date: str(o.date), until: str(o.until), sourceId: str(o.sourceId) };
}

export function historyOf(record: CorpusRecord, key: string): StatusEntryRef[] {
  return arr(record[key]).map(entryRef);
}

/** The legal clock: `legalStatusAsOf` where the revision defines it, otherwise the curated cutoff. */
export function legalClock(s: Pick<CorpusSnapshot, "clocks">): { date: string; fallback: boolean } {
  return s.clocks.legalStatusAsOf
    ? { date: s.clocks.legalStatusAsOf, fallback: false }
    : { date: s.clocks.lastUpdated, fallback: true };
}

/** The research clock: the curated corpus cutoff. */
export function researchClock(s: Pick<CorpusSnapshot, "clocks">): string {
  return s.clocks.lastUpdated;
}

// --- Controls -------------------------------------------------------------------------

/** Index of the entry in effect on `date` (mirrors `controlEntryOn`); -1 before announcement. */
export function controlEntryIndexOn(history: readonly StatusEntryRef[], date: string): number {
  let index = -1;
  for (const e of history) {
    if (e.date === null) {
      if (index !== -1) index = e.index;
      continue;
    }
    if (e.date <= date) index = e.index;
    else break;
  }
  return index;
}

/** Index of the first entry dated after `date` (mirrors `scheduledControlEntry`); -1 when none. */
export function scheduledControlIndex(history: readonly StatusEntryRef[], date: string): number {
  const e = history.find((x) => x.date !== null && x.date > date);
  return e ? e.index : -1;
}

export function controlStateOn(record: CorpusRecord, date: string): ControlState {
  const history = historyOf(record, "statusHistory");
  const i = controlEntryIndexOn(history, date);
  const j = scheduledControlIndex(history, date);
  const inEffect = i === -1 ? null : history[i];
  const scheduled = j === -1 ? null : history[j];
  return {
    inEffect,
    scheduled,
    endPassed: !!inEffect?.until && inEffect.until < date && scheduled === null,
  };
}

// --- Financing --------------------------------------------------------------------------

export type SourceLookup = (id: string) => CorpusRecord | undefined;

export function sourceLookup(sources: readonly CorpusRecord[]): SourceLookup {
  const byId = new Map(sources.map((s) => [s.id, s]));
  return (id) => byId.get(id);
}

/** Mirrors `financialStatusEvidence`: the date by which an entry is evidenced, and what kind of date it is. */
export function financialEvidence(
  row: CorpusRecord,
  entry: StatusEntryRef,
  source: SourceLookup,
): { date: string; basis: FinancialEvidenceBasis } | null {
  if (entry.date !== null) return { date: entry.date, basis: "stated" };
  const s = entry.sourceId ? source(entry.sourceId) : undefined;
  const published = s ? str(s.datePublished) : null;
  if (published) return { date: published, basis: "source_published" };
  const checked = str(obj(row.lifecycleReview)?.financialStatusCheckedAt);
  if (checked) return { date: checked, basis: "review_checked" };
  const accessed = s ? str(s.dateAccessed) : null;
  return accessed ? { date: accessed, basis: "source_accessed" } : null;
}

function financialRef(row: CorpusRecord, e: StatusEntryRef, source: SourceLookup): FinancialEntryRef {
  const ev = financialEvidence(row, e, source);
  return { ...e, boundary: ev?.date ?? null, basis: ev?.basis ?? null };
}

/** Mirrors `financialStatusEntryOn`: last entry whose evidence boundary is on or before `date`. */
export function financialEntryOn(row: CorpusRecord, date: string, source: SourceLookup): FinancialEntryRef | null {
  let chosen: FinancialEntryRef | null = null;
  for (const e of historyOf(row, "financialStatusHistory")) {
    const ref = financialRef(row, e, source);
    if (ref.boundary !== null && ref.boundary <= date) chosen = ref;
  }
  return chosen;
}

/** Mirrors `financialAmountOn` (kind only, plus the amount where it is quantified). */
export function financialAmountKindOn(row: CorpusRecord, date: string): FinancingState["amountAsOf"] {
  const versions = arr(row.financialAmountHistory).map((v) => obj(v) ?? {});
  if (!versions.length) {
    const a = obj(row.amount);
    return { kind: "history_unreviewed", value: a ? str(a.value) : null, currency: a ? str(a.currency) : null };
  }
  let chosen: JsonObject | null = null;
  for (const v of versions) {
    const notBefore = str(v.effectiveNotBefore) ?? "";
    const noLaterThan = str(v.effectiveNoLaterThan) ?? "";
    if (date < notBefore) break;
    if (date < noLaterThan) return { kind: "indeterminate_transition", value: null, currency: null };
    chosen = v;
  }
  if (chosen === null) return { kind: "not_yet_evidenced", value: null, currency: null };
  const a = obj(chosen.amount);
  return a
    ? { kind: "quantified", value: str(a.value), currency: str(a.currency) }
    : { kind: "unquantified", value: null, currency: null };
}

export function financingStateOn(row: CorpusRecord, date: string, source: SourceLookup): FinancingState {
  const fin = historyOf(row, "financialStatusHistory");
  const imp = historyOf(row, "implementationStatusHistory");
  return {
    financialAsOf: financialEntryOn(row, date, source),
    financialLast: fin.length ? financialRef(row, fin[fin.length - 1], source) : null,
    implementationLast: imp.length ? imp[imp.length - 1] : null,
    implementationDatedAfterClock: imp.filter((e) => e.date !== null && e.date > date).length,
    amountAsOf: financialAmountKindOn(row, date),
  };
}

// --- Designations, milestones, events -----------------------------------------------------

export function designationStateOn(row: CorpusRecord, date: string): DesignationState {
  const h = historyOf(row, "statusHistory");
  return { last: h.length ? h[h.length - 1] : null, datedAfterClock: h.filter((e) => e.date !== null && e.date > date).length };
}

export function milestoneStateOn(row: CorpusRecord, date: string): MilestoneState {
  const claimMode = str(row.claimMode);
  const targetOn = str(row.targetOn);
  const reviewedAt = str(row.reviewedAt);
  return {
    claimMode,
    occurredOn: str(row.occurredOn),
    targetOn,
    targetPassedWithoutOccurrence: claimMode === "planned" && targetOn !== null && targetOn.slice(0, 10) <= date,
    reviewedAfterClock: reviewedAt !== null && reviewedAt.slice(0, 10) > date,
  };
}

export function eventStateOn(row: CorpusRecord, date: string): EventState {
  const d = str(row.date);
  return { datedAfterClock: d !== null && d > date };
}

/** The derived state of one record on the given clocks; null for collections without one. */
export function derivedStateOf(
  collection: string,
  record: CorpusRecord,
  clocks: { legal: string; research: string },
  source: SourceLookup,
): DerivedState | null {
  switch (collection) {
    case "controlMeasures":
      return { kind: "control", clock: clocks.legal, state: controlStateOn(record, clocks.legal) };
    case "financialCommitments":
      return { kind: "financing", clock: clocks.research, state: financingStateOn(record, clocks.research, source) };
    case "projectDesignations":
      return { kind: "designation", clock: clocks.research, state: designationStateOn(record, clocks.research) };
    case "projectMilestones":
      return { kind: "milestone", clock: clocks.research, state: milestoneStateOn(record, clocks.research) };
    case "events":
      return { kind: "event", clock: clocks.research, state: eventStateOn(record, clocks.research) };
    default:
      return null;
  }
}

/**
 * A derived state's meaning, ignoring which clock produced it and where an entry sits in its
 * history (a backfilled older entry shifts positions without changing what is in effect).
 */
export function derivedStateKey(d: DerivedState | null): string {
  if (d === null) return "null";
  return d.kind + ":" + JSON.stringify(d.state, (key, value) => (key === "index" ? undefined : value));
}

export function sameDerivedState(a: DerivedState | null, b: DerivedState | null): boolean {
  return derivedStateKey(a) === derivedStateKey(b);
}
