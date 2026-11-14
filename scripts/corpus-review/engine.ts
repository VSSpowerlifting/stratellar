/**
 * Corpus comparison engine (release review). Pure: two snapshots in, one
 * deterministic diff out. No clock reads, no I/O, no network.
 *
 * Two clocks stay separate throughout. World dates (issue, effective,
 * occurrence, source publication) come from the records. Corpus dates (the
 * revisions, their cutoffs) come from the snapshots. A status change is
 * attributed by counterfactual: the old record read on the new clock separates
 * a change caused by the clock crossing a recorded date from one caused by new
 * data.
 */
import {
  CORPUS_COLLECTIONS,
  COLLECTION_LABEL,
  TOOL_SCHEMA_VERSION,
  type CorpusCollection,
  type CorpusRecord,
  type CorpusSnapshot,
  type JsonObject,
  type JsonValue,
  type NotComparedPath,
  type SnapshotRevision,
} from "./model";
import { HISTORY_KEYS, SET_LIKE_KEYS, canonical, canonicalString, formattingKind, textDiff, type FormattingKind, type TextFlags, type TextSegment } from "./normalize";
import {
  derivedStateKey,
  derivedStateOf,
  legalClock,
  researchClock,
  sourceLookup,
  type DerivedState,
  type SourceLookup,
} from "./rules";
import { describeState, fmtDate, labelFor, publishedControlText } from "./describe";

// ---------------------------------------------------------------------------------------
// Output types
// ---------------------------------------------------------------------------------------

/** How much attention a change needs: high (substance), standard (check), low (cosmetic). */
export type ReviewLevel = "high" | "standard" | "low";
export type Timing = "after_previous_cutoff" | "on_or_before_previous_cutoff" | "unknown";

export type FacetCategory =
  | "status_history"
  | "evidence"
  | "citation"
  | "date"
  | "amount"
  | "terms"
  | "scope"
  | "classification"
  | "link"
  | "identity"
  | "quote"
  | "text"
  | "index"
  | "metadata"
  | "other";

export type EntryChange = {
  change: "added" | "removed" | "modified";
  /** For added entries: appended after every surviving entry, or inserted before one. */
  position: "appended" | "inserted" | null;
  before: JsonValue;
  after: JsonValue;
  fieldsChanged: string[];
  date: string | null;
  timing: Timing;
  sourceId: string | null;
  sourceIsNew: boolean;
};

export type Facet = {
  field: string;
  path: string;
  category: FacetCategory;
  change: "added" | "removed" | "changed" | "reordered";
  before: JsonValue;
  after: JsonValue;
  text: { segments: TextSegment[]; flags: TextFlags } | null;
  entries: EntryChange[] | null;
  members: { added: JsonValue[]; removed: JsonValue[] } | null;
  explained: boolean;
  explanation: string;
  review: ReviewLevel | null;
};

export type StateView = { clock: string; text: string; key: string };

export type RecordState = {
  before: StateView | null;
  after: StateView | null;
  /** The older record read on the newer clocks (and the older source register). */
  oldRecordOnNewClock: StateView | null;
  /** The newer record read on the older clocks; for added records, what it would have shown then. */
  newRecordOnOldClock: StateView | null;
  cause: "none" | "clock" | "data" | "clock_and_data" | "related_record";
};

export type SourceRef = {
  id: string;
  title: string | null;
  publisher: string | null;
  url: string | null;
  language: string | null;
  datePublished: string | null;
  /** SMPT's access date: a corpus clock, never evidence of when something happened. */
  dateAccessed: string | null;
  newInComparison: boolean;
  removedInComparison: boolean;
  /** Locators and the fields they support, from this record's evidence. */
  locators: { locator: string | null; supports: string[]; level: string | null }[];
};

export type RecordChange = {
  key: string;
  collection: CorpusCollection;
  id: string;
  change: "added" | "removed" | "modified" | "status_by_clock";
  label: string;
  context: string | null;
  eventId: string | null;
  itemId: string;
  facets: Facet[];
  /** Full canonical record for added and removed records. */
  record: JsonValue;
  timing: Timing | null;
  timingBasis: string | null;
  state: RecordState | null;
  published: { before: string | null; after: string | null } | null;
  sources: SourceRef[];
  review: ReviewLevel | null;
  reviewReasons: string[];
  steps: { dataChangedIn: string[]; stateChangedIn: string[] } | null;
};

export type ItemKind =
  | "new_development"
  | "status_by_clock"
  | "newly_catalogued"
  | "timing_unknown"
  | "correction"
  | "removal"
  | "wording"
  | "metadata";

export const ITEM_KIND_LABEL: Record<ItemKind, string> = {
  new_development: "New development",
  status_by_clock: "Status moved with the cutoff",
  newly_catalogued: "Newly catalogued",
  timing_unknown: "Timing not established",
  correction: "Correction to existing records",
  removal: "Removed from the database",
  wording: "Wording revised",
  metadata: "Bookkeeping update",
};

export type ItemDate = { label: string; value: string; clock: "world" | "corpus" };

export type ReviewItem = {
  id: string;
  number: number;
  section: "world" | "corpus";
  kind: ItemKind;
  kicker: string;
  headline: string;
  lede: string[];
  dates: ItemDate[];
  recordKeys: string[];
  /** Inverse links on pages that were updated only to point at this item's records. */
  inverseLinks: { key: string; label: string }[];
  sourceIds: string[];
  crossRefs: { itemId: string; number: number; text: string }[];
  review: ReviewLevel | null;
  reviewReasons: string[];
};

export type CollectionCount = {
  collection: CorpusCollection;
  before: number;
  after: number;
  added: number;
  removed: number;
  modified: number;
  statusByClock: number;
  formattingOnly: number;
};

export type ClockRow = {
  field: string;
  label: string;
  before: string | null;
  after: string | null;
  note: string | null;
};

export type StepSummary = {
  revision: SnapshotRevision;
  clocks: CorpusSnapshot["clocks"];
  corpusChanged: boolean;
  clocksChanged: boolean;
  counts: { added: number; removed: number; modified: number; statusByClock: number };
  items: { kind: ItemKind; headline: string }[];
};

export type CorpusDiff = {
  schemaVersion: typeof TOOL_SCHEMA_VERSION;
  tool: "scripts/review-corpus-diff.ts";
  readOnly: true;
  /** Fixed caveat about how historical revisions were executed. */
  environmentNote: string;
  from: SnapshotSide;
  to: SnapshotSide;
  empty: boolean;
  summary: { sentence: string; itemCounts: Record<ItemKind, number>; reviewItems: number };
  clocks: { rows: ClockRow[]; warnings: string[] };
  items: ReviewItem[];
  records: RecordChange[];
  sources: SourceRef[];
  counts: CollectionCount[];
  crossChecks: {
    integrity: { side: "from" | "to"; name: string; ok: boolean; detail: string }[];
    publishedRule: { side: "from" | "to"; rule: string | null; rowsCompared: number; mismatches: { id: string; published: string; asOf: string }[] }[];
    financingRule: { side: "from" | "to"; rowsCompared: number; mismatches: { id: string; published: string; asOf: string }[] }[];
    summaries: { changedPaths: number; shown: { path: string; before: JsonValue; after: JsonValue }[]; explainedByCorpus: boolean; note: string };
  };
  formattingOnly: { key: string; kind: FormattingKind }[];
  notCompared: NotComparedPath[];
  steps: { available: boolean; note: string; revisions: StepSummary[] };
};

export type SnapshotSide = {
  revision: SnapshotRevision;
  clocks: CorpusSnapshot["clocks"];
  legalClock: { date: string; fallback: boolean };
  researchClock: string;
  publishedRule: CorpusSnapshot["publishedRule"];
};

// ---------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------

const str = (v: JsonValue | undefined): string | null => (typeof v === "string" ? v : null);
const arr = (v: JsonValue | undefined): JsonValue[] => (Array.isArray(v) ? v : []);
const obj = (v: JsonValue | undefined): JsonObject | null =>
  v !== null && v !== undefined && typeof v === "object" && !Array.isArray(v) ? v : null;
const byString = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const REVIEW_RANK: Record<ReviewLevel, number> = { high: 3, standard: 2, low: 1 };
const maxReview = (levels: (ReviewLevel | null)[]): ReviewLevel | null =>
  levels.reduce<ReviewLevel | null>((m, l) => (l && (!m || REVIEW_RANK[l] > REVIEW_RANK[m]) ? l : m), null);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const uniq = <T,>(xs: readonly T[]) => [...new Set(xs)];

const timingOf = (date: string | null, cutoff: string): Timing =>
  date === null ? "unknown" : date.slice(0, 10) > cutoff ? "after_previous_cutoff" : "on_or_before_previous_cutoff";

/** Field categories. Collection-specific overrides come first. */
function categoryOf(collection: CorpusCollection, field: string): FacetCategory {
  if ((collection === "materials" || collection === "jurisdictions") && (field === "eventIds" || field === "sourceIds")) return "index";
  if (collection === "sources") {
    if (field === "datePublished") return "date";
    if (field === "dateAccessed") return "metadata";
    if (["title", "publisher", "url", "language"].includes(field)) return "citation";
  }
  const map: Record<string, FacetCategory> = {
    statusHistory: "status_history", financialStatusHistory: "status_history", implementationStatusHistory: "status_history",
    evidence: "evidence", sourceIds: "citation", sourceId: "citation", locator: "citation",
    date: "date", occurredOn: "date", targetOn: "date", datePublished: "date",
    amount: "amount", financialAmountHistory: "amount", terms: "terms", outcomes: "terms",
    quoteOriginal: "quote", quoteEn: "quote", statementOriginal: "quote", statementEn: "quote", titleOriginal: "quote",
    legalBasisAsStated: "quote", productScopeAsStated: "quote", scopeAsStated: "quote", projectNameAsStated: "quote",
    summary: "text", analyticalSignificance: "text", notes: "text", note: "text", titleEn: "text", statusSummary: "text",
    chinaPositionNote: "text", diversificationNote: "text", supplyChainPosition: "text", framingPosture: "text",
    dateAccessed: "metadata", lifecycle: "metadata", lifecycleReview: "metadata", reviewedAt: "metadata", reviewedBy: "metadata",
    verificationStatus: "metadata", intakeMode: "metadata",
    eventId: "link", relationships: "link", projectId: "link", programmeId: "link", providerOrgIds: "link", recipientOrgIds: "link",
    supersededByEventId: "link", legalBasisEventIds: "link", modifiesMeasureIds: "link", modifiesExternalInstruments: "link",
    parents: "link", associatedProjectIds: "link", administeringOrgIds: "link", parentProgrammeId: "link", sponsorOrgIds: "link",
    holderOrgIds: "link", eventIds: "link",
    materialIds: "scope", affectedMaterialIds: "scope", affectedSectors: "scope", targetScopes: "scope", targetJurisdictions: "scope",
    targetEntities: "scope", targetEndUsersAsStated: "scope", targetEndUsesAsStated: "scope", untrackedMaterialsAsStated: "scope",
    productCodes: "scope", controlledItemTypes: "scope", controlledStages: "scope", stages: "scope", stageAllocation: "scope",
    materialAttribution: "scope", locations: "scope", facility: "scope", downstreamIndustries: "scope",
    measureType: "classification", direction: "classification", instrument: "classification", valueRole: "classification",
    capitalSource: "classification", policyStatus: "classification", mechanism: "classification", category: "classification",
    kind: "classification", claimMode: "classification", scope: "classification", sourceType: "classification",
    confidence: "classification", roles: "classification", actor: "classification", countryCode: "classification",
    providerJurisdiction: "classification", jurisdiction: "classification", titleOriginalLang: "classification",
    titleEnSource: "classification", quoteEnSource: "classification", statementEnSource: "classification",
    clause: "identity", documentNumber: "identity", name: "identity", nameOriginal: "identity", aliases: "identity",
    title: "identity", publisher: "identity", url: "identity", issuingBody: "identity", provider: "identity",
    recipient: "identity", project: "identity", legalAuthority: "identity", slug: "identity", nameEn: "identity",
    nameZh: "identity", code: "identity", grouping: "identity", keyBodies: "identity", language: "identity",
  };
  return map[field] ?? "other";
}

/** Readable label for a record, without announcement numbers where a structured field will do. */
function recordLabel(collection: CorpusCollection, r: CorpusRecord, eventsById: Map<string, CorpusRecord>): { label: string; context: string | null } {
  const event = str(r.eventId) ? eventsById.get(str(r.eventId)!) : undefined;
  const eventTitle = event ? str(event.titleEn) : null;
  switch (collection) {
    case "events":
      return { label: `${str(r.titleEn) ?? r.id}`, context: str(r.date) ? `Event dated ${fmtDate(str(r.date))}` : null };
    case "controlMeasures": {
      const type = labelFor("controlMeasureType", str(r.measureType));
      const clause = str(r.clause);
      const codes = arr(r.productCodes).map((p) => obj(p)).filter((p) => p && str(p.role) === "legal_scope").map((p) => str(p!.code)).filter(Boolean);
      return { label: [type, clause, codes.length ? codes.join(", ") : null].filter(Boolean).join(" · "), context: eventTitle };
    }
    case "financialCommitments": {
      const amount = str(obj(r.amount)?.amountAsStated);
      return {
        label: [labelFor("financialInstrument", str(r.instrument)), str(r.provider), str(r.recipient) ?? str(r.project), amount].filter(Boolean).join(" · "),
        context: eventTitle,
      };
    }
    case "framing":
      return { label: `Quotation: “${(str(r.quoteEn) ?? "").slice(0, 110)}${(str(r.quoteEn) ?? "").length > 110 ? "…" : ""}”`, context: eventTitle };
    case "sources":
      return { label: `${str(r.publisher) ?? "Publisher not stated"}: ${str(r.title) ?? r.id}`, context: str(r.datePublished) ? `Published ${fmtDate(str(r.datePublished))}` : "Publication date not stated" };
    case "materials":
      return { label: str(r.nameEn) ?? r.id, context: null };
    case "projectDesignations":
      return { label: str(r.projectNameAsStated) ?? r.id, context: eventTitle };
    case "projectMilestones":
      return { label: `${labelFor("milestoneKind", str(r.kind))} · ${str(r.projectId) ?? ""}`, context: str(r.scopeAsStated) };
    default:
      return { label: str(r.name) ?? str(r.title) ?? r.id, context: null };
  }
}

// ---------------------------------------------------------------------------------------
// Field-level diff
// ---------------------------------------------------------------------------------------

type DiffContext = {
  collection: CorpusCollection;
  newSourceIds: ReadonlySet<string>;
  addedKeys: ReadonlySet<string>;
  previousCutoff: string;
};

/** Longest common subsequence over canonical strings; returns matched index pairs. */
function lcsPairs(a: readonly string[], b: readonly string[]): [number, number][] {
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const pairs: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      pairs.push([i, j]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

function historyFacet(field: string, before: JsonValue[], after: JsonValue[], ctx: DiffContext): Facet {
  const ka = before.map((e) => canonicalString(e));
  const kb = after.map((e) => canonicalString(e));
  const pairs = lcsPairs(ka, kb);
  const matchedA = new Set(pairs.map((p) => p[0]));
  const matchedB = new Set(pairs.map((p) => p[1]));
  const lastMatchedB = pairs.length ? pairs[pairs.length - 1][1] : -1;
  // Gap index: how many matched pairs precede this position. Removed/added entries in the same
  // gap with the same date or source are paired as one modified entry.
  const gapA = (i: number) => pairs.filter((p) => p[0] < i).length;
  const gapB = (j: number) => pairs.filter((p) => p[1] < j).length;
  const removed = before.map((e, i) => ({ e, i })).filter((x) => !matchedA.has(x.i));
  const added = after.map((e, j) => ({ e, j })).filter((x) => !matchedB.has(x.j));
  const entries: EntryChange[] = [];
  const usedAdded = new Set<number>();
  const fieldDiff = (x: JsonValue, y: JsonValue) => {
    const ox = obj(canonical(x)) ?? {};
    const oy = obj(canonical(y)) ?? {};
    return uniq([...Object.keys(ox), ...Object.keys(oy)]).filter((k) => JSON.stringify(ox[k]) !== JSON.stringify(oy[k])).sort(byString);
  };
  const entryInfo = (e: JsonValue) => {
    const o = obj(e) ?? {};
    const date = str(o.date) ?? str(o.effectiveNotBefore);
    const sourceId = str(o.sourceId);
    return { date, sourceId, timing: timingOf(date, ctx.previousCutoff), sourceIsNew: !!sourceId && ctx.newSourceIds.has(sourceId) };
  };
  for (const r of removed) {
    const g = gapA(r.i);
    const ri = entryInfo(r.e);
    const partner = added.find(
      (a) => !usedAdded.has(a.j) && gapB(a.j) === g && (entryInfo(a.e).date === ri.date || entryInfo(a.e).sourceId === ri.sourceId),
    );
    if (partner) {
      usedAdded.add(partner.j);
      const ai = entryInfo(partner.e);
      entries.push({ change: "modified", position: null, before: r.e, after: partner.e, fieldsChanged: fieldDiff(r.e, partner.e), date: ai.date, timing: ai.timing, sourceId: ai.sourceId, sourceIsNew: ai.sourceIsNew });
    } else {
      entries.push({ change: "removed", position: null, before: r.e, after: null, fieldsChanged: [], date: ri.date, timing: ri.timing, sourceId: ri.sourceId, sourceIsNew: false });
    }
  }
  for (const a of added) {
    if (usedAdded.has(a.j)) continue;
    const ai = entryInfo(a.e);
    entries.push({ change: "added", position: a.j > lastMatchedB ? "appended" : "inserted", before: null, after: a.e, fieldsChanged: [], date: ai.date, timing: ai.timing, sourceId: ai.sourceId, sourceIsNew: ai.sourceIsNew });
  }
  const sameMultiset = JSON.stringify([...ka].sort()) === JSON.stringify([...kb].sort());
  let review: ReviewLevel | null = null;
  let explanation: string;
  let explained = false;
  if (sameMultiset) {
    review = "high";
    explanation = "History entries reordered. Order is authoritative in a status history.";
  } else if (entries.some((e) => e.change === "removed" || e.change === "modified")) {
    review = "high";
    explanation = "An existing history entry was changed or removed; the snapshots do not record why.";
  } else if (entries.every((e) => e.change === "added" && e.position === "appended" && e.sourceIsNew)) {
    explained = true;
    explanation = "New entries appended from a source added in this comparison.";
  } else if (entries.some((e) => e.position === "inserted")) {
    review = "standard";
    explanation = "Entries inserted before existing ones: the history was backfilled.";
  } else {
    review = "standard";
    explanation = "Entries appended from a source already in the corpus.";
  }
  entries.sort((x, y) => byString(x.date ?? "", y.date ?? "") || byString(x.change, y.change));
  return {
    field, path: field, category: "status_history", change: sameMultiset ? "reordered" : "changed",
    before, after, text: null, entries, members: null, explained, explanation, review,
  };
}

function setFacet(field: string, category: FacetCategory, before: JsonValue[], after: JsonValue[], ctx: DiffContext): Facet {
  const bs = before.map((x) => canonicalString(x));
  const as = after.map((x) => canonicalString(x));
  const count = (xs: string[]) => xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>());
  const cb = count(bs);
  const ca = count(as);
  const addedK: string[] = [];
  const removedK: string[] = [];
  for (const [k, n] of ca) for (let i = 0; i < n - (cb.get(k) ?? 0); i++) addedK.push(k);
  for (const [k, n] of cb) for (let i = 0; i < n - (ca.get(k) ?? 0); i++) removedK.push(k);
  addedK.sort(byString);
  removedK.sort(byString);
  const added = addedK.map((k) => JSON.parse(k) as JsonValue);
  const removed = removedK.map((k) => JSON.parse(k) as JsonValue);
  const refId = (v: JsonValue): string | null => str(v) ?? str(obj(v)?.sourceId) ?? str(obj(v)?.commitmentId) ?? str(obj(v)?.organizationId);
  let review: ReviewLevel | null = null;
  let explained = false;
  let explanation = "";
  if (category === "index") {
    const refsAdded = added.map(refId);
    const allToAdded = removed.length === 0 && refsAdded.every((id) => id && (ctx.addedKeys.has(`events:${id}`) || ctx.addedKeys.has(`sources:${id}`)));
    if (allToAdded) {
      explained = true;
      explanation = "Inverse links to records added in this comparison.";
    } else {
      review = removed.length ? "high" : "standard";
      explanation = removed.length ? "Inverse links removed." : "Inverse links added to records that already existed.";
    }
  } else if (category === "evidence" || category === "citation") {
    const newRefs = added.map(refId).filter((id) => id && ctx.newSourceIds.has(id));
    const downgraded = removed.some((r) => {
      const o = obj(r);
      return o && str(o.evidence) === "explicit" && added.some((a) => str(obj(a)?.sourceId) === str(o.sourceId) && str(obj(a)?.evidence) === "ambiguous");
    });
    if (removed.length === 0 && newRefs.length === added.length) {
      explained = true;
      explanation = "Cites a source added in this comparison.";
    } else if (downgraded) {
      review = "high";
      explanation = "Evidence downgraded from explicit to ambiguous.";
    } else if (removed.length) {
      const replaced = removed.every((r) => added.some((a) => refId(a) === refId(r)));
      review = replaced ? "standard" : "high";
      explanation = replaced ? "Evidence reference revised (same source, different supports or locator)." : "A source reference was removed.";
    } else {
      review = "standard";
      explanation = "Cites a source that was already in the corpus.";
    }
  } else {
    review = category === "classification" || category === "scope" || category === "link" ? "high" : "standard";
    explanation = "Set changed; the snapshots do not record why.";
  }
  return {
    field, path: field, category, change: "changed", before, after, text: null, entries: null,
    members: { added, removed }, explained, explanation, review,
  };
}

function scalarFacet(field: string, path: string, category: FacetCategory, before: JsonValue, after: JsonValue): Facet {
  const change: Facet["change"] = before === null ? "added" : after === null ? "removed" : "changed";
  let text: Facet["text"] = null;
  let review: ReviewLevel | null;
  let explanation: string;
  let explained = false;
  if (typeof before === "string" && typeof after === "string") {
    text = textDiff(before, after);
  }
  if (category === "metadata") {
    review = "low";
    explained = true;
    explanation = "SMPT bookkeeping (review, access or intake dates); not evidence of a change in the world.";
  } else if (text?.flags.whitespaceOnly) {
    review = "low";
    explanation = "Whitespace only.";
  } else if (category === "quote") {
    review = "high";
    explanation = "Quoted or as-stated source text changed.";
  } else if (category === "text") {
    const f = text?.flags;
    const touches = f ? [f.digits && "numbers", f.dates && "dates", f.negation && "negation", f.originalLanguage && "original-language text"].filter(Boolean) : [];
    review = touches.length ? "standard" : "low";
    explanation = touches.length ? `Wording revised; the edit touches ${touches.join(", ")}.` : "Wording revised.";
  } else if (category === "date" || category === "amount" || category === "terms" || category === "classification" || category === "scope" || category === "link" || category === "identity" || category === "citation") {
    review = "high";
    explanation = { date: "Date changed.", amount: "Amount changed.", terms: "Terms changed.", classification: "Classification changed.", scope: "Scope changed.", link: "Link to another record changed.", identity: "Identifying field changed.", citation: "Citation changed." }[category];
  } else {
    review = "standard";
    explanation = "Field changed; the snapshots do not record why.";
  }
  return { field, path, category, change, before, after, text, entries: null, members: null, explained, explanation, review };
}

/** Field facets for one modified record. */
function diffRecord(a: CorpusRecord, b: CorpusRecord, ctx: DiffContext): Facet[] {
  const ca = obj(canonical(a)) ?? {};
  const cb = obj(canonical(b)) ?? {};
  const facets: Facet[] = [];
  const keys = uniq([...Object.keys(ca), ...Object.keys(cb)]).filter((k) => k !== "id").sort(byString);
  for (const key of keys) {
    const va = ca[key] ?? null;
    const vb = cb[key] ?? null;
    if (JSON.stringify(va) === JSON.stringify(vb)) continue;
    const category = categoryOf(ctx.collection, key);
    if (HISTORY_KEYS.has(key) && (Array.isArray(va) || va === null) && (Array.isArray(vb) || vb === null)) {
      const f = historyFacet(key, arr(a[key]), arr(b[key]), ctx);
      if (key === "financialAmountHistory") f.category = "amount";
      facets.push(f);
    } else if (SET_LIKE_KEYS.has(key) && (Array.isArray(va) || va === null) && (Array.isArray(vb) || vb === null)) {
      facets.push(setFacet(key, key === "evidence" ? "evidence" : category, arr(va), arr(vb), ctx));
    } else if (obj(va) && obj(vb)) {
      // One level into nested objects (amount, lifecycle, lifecycleReview).
      const oa = obj(va)!;
      const ob = obj(vb)!;
      for (const sub of uniq([...Object.keys(oa), ...Object.keys(ob)]).sort(byString)) {
        const sa = oa[sub] ?? null;
        const sb = ob[sub] ?? null;
        if (JSON.stringify(sa) === JSON.stringify(sb)) continue;
        const subCategory = category === "amount" ? "amount" : category === "metadata" ? "metadata" : categoryOf(ctx.collection, sub);
        facets.push(scalarFacet(key, `${key}.${sub}`, subCategory, sa, sb));
      }
    } else if (Array.isArray(va) && Array.isArray(vb)) {
      const sorted = (xs: JsonValue[]) => JSON.stringify(xs.map((x) => canonicalString(x)).sort());
      if (sorted(va) === sorted(vb)) {
        facets.push({ field: key, path: key, category, change: "reordered", before: va, after: vb, text: null, entries: null, members: null, explained: false, explanation: "Order changed.", review: "low" });
      } else {
        const f = setFacet(key, category, va, vb, ctx);
        f.explanation = "List changed; the snapshots do not record why.";
        f.review = maxReview([f.review, category === "terms" || category === "amount" ? "high" : "standard"]);
        f.explained = false;
        facets.push(f);
      }
    } else {
      facets.push(scalarFacet(key, key, category, va, vb));
    }
  }
  return facets;
}

// ---------------------------------------------------------------------------------------
// Snapshot indexing
// ---------------------------------------------------------------------------------------

type Indexed = {
  snapshot: CorpusSnapshot;
  byKey: Map<string, CorpusRecord>;
  events: Map<string, CorpusRecord>;
  sources: SourceLookup;
  clocks: { legal: string; research: string };
};

function index(s: CorpusSnapshot): Indexed {
  const byKey = new Map<string, CorpusRecord>();
  for (const c of CORPUS_COLLECTIONS) for (const r of s.collections[c] ?? []) byKey.set(`${c}:${r.id}`, r);
  return {
    snapshot: s,
    byKey,
    events: new Map((s.collections.events ?? []).map((e) => [e.id, e])),
    sources: sourceLookup(s.collections.sources ?? []),
    clocks: { legal: legalClock(s).date, research: researchClock(s) },
  };
}

const splitKey = (key: string) => {
  const i = key.indexOf(":");
  return { collection: key.slice(0, i) as CorpusCollection, id: key.slice(i + 1) };
};

function stateView(collection: CorpusCollection, r: CorpusRecord | undefined, clocks: Indexed["clocks"], sources: SourceLookup): StateView | null {
  if (!r) return null;
  const d: DerivedState | null = derivedStateOf(collection, r, clocks, sources);
  if (!d) return null;
  return { clock: d.clock, text: describeState(d), key: derivedStateKey(d) };
}

// ---------------------------------------------------------------------------------------
// The comparison
// ---------------------------------------------------------------------------------------

export type CompareOptions = {
  notCompared?: NotComparedPath[];
  /** The chain of snapshots from `from` to `to` (inclusive) for per-revision attribution. */
  steps?: CorpusSnapshot[] | null;
  stepsNote?: string;
};

export function compareSnapshots(fromSnap: CorpusSnapshot, toSnap: CorpusSnapshot, options: CompareOptions = {}): CorpusDiff {
  const A = index(fromSnap);
  const B = index(toSnap);
  const previousCutoff = researchClock(fromSnap);

  // 1. Record sets.
  const allKeys = uniq([...A.byKey.keys(), ...B.byKey.keys()]).sort(byString);
  const addedKeys = new Set(allKeys.filter((k) => !A.byKey.has(k)));
  const removedKeys = new Set(allKeys.filter((k) => !B.byKey.has(k)));
  const commonKeys = allKeys.filter((k) => A.byKey.has(k) && B.byKey.has(k));
  const newSourceIds = new Set([...addedKeys].filter((k) => k.startsWith("sources:")).map((k) => splitKey(k).id));
  const removedSourceIds = new Set([...removedKeys].filter((k) => k.startsWith("sources:")).map((k) => splitKey(k).id));

  const modified: string[] = [];
  const formattingOnly: { key: string; kind: FormattingKind }[] = [];
  for (const k of commonKeys) {
    const ra = A.byKey.get(k)!;
    const rb = B.byKey.get(k)!;
    if (canonicalString(ra) !== canonicalString(rb)) modified.push(k);
    else {
      const kind = formattingKind(ra, rb);
      if (kind) formattingOnly.push({ key: k, kind });
    }
  }

  // 2. Source register (newer metadata wins; removed sources keep their older metadata).
  const sourceRecord = (id: string) => B.byKey.get(`sources:${id}`) ?? A.byKey.get(`sources:${id}`);
  const sourceRef = (id: string, evidence: JsonValue[]): SourceRef => {
    const s = sourceRecord(id);
    const locators = evidence
      .map((e) => obj(e))
      .filter((e): e is JsonObject => !!e && str(e.sourceId) === id)
      .map((e) => ({ locator: str(e.locator), supports: arr(e.supports).map((x) => String(x)).sort(byString), level: str(e.evidence) }))
      .filter((l, i, all) => all.findIndex((m) => JSON.stringify(m) === JSON.stringify(l)) === i)
      .sort((x, y) => byString(x.locator ?? "", y.locator ?? "") || byString(x.supports.join(","), y.supports.join(",")));
    return {
      id,
      title: s ? str(s.title) : null,
      publisher: s ? str(s.publisher) : null,
      url: s ? str(s.url) : null,
      language: s ? str(s.language) : null,
      datePublished: s ? str(s.datePublished) : null,
      dateAccessed: s ? str(s.dateAccessed) : null,
      newInComparison: newSourceIds.has(id),
      removedInComparison: removedSourceIds.has(id),
      locators,
    };
  };
  const sourceIdsOf = (r: CorpusRecord | undefined): string[] => {
    if (!r) return [];
    const ids = new Set<string>();
    for (const x of arr(r.sourceIds)) if (typeof x === "string") ids.add(x);
    if (str(r.sourceId)) ids.add(str(r.sourceId)!);
    for (const e of arr(r.evidence)) if (str(obj(e)?.sourceId)) ids.add(str(obj(e)!.sourceId)!);
    for (const h of HISTORY_KEYS) for (const e of arr(r[h])) if (str(obj(e)?.sourceId)) ids.add(str(obj(e)!.sourceId)!);
    for (const t of [...arr(r.terms), ...arr(r.outcomes), ...arr(r.relationships), ...arr(r.parents)])
      if (str(obj(t)?.sourceId)) ids.add(str(obj(t)!.sourceId)!);
    return [...ids].sort(byString);
  };

  // 3. Anchor a new source to the event it belongs to: the event citing it whose date is closest
  //    to the source's publication date (an added event first), else the source itself.
  const sourceAnchor = new Map<string, string>();
  for (const sid of [...newSourceIds].sort(byString)) {
    const s = B.byKey.get(`sources:${sid}`)!;
    const published = str(s.datePublished);
    const citing = (toSnap.collections.events ?? []).filter((e) => arr(e.sourceIds).includes(sid));
    const pool = citing.filter((e) => addedKeys.has(`events:${e.id}`));
    const candidates = pool.length ? pool : citing;
    const distance = (e: CorpusRecord) => {
      const d = str(obj(e.lifecycle)?.officialPublicationDate) ?? str(e.date);
      if (!published || !d) return Number.MAX_SAFE_INTEGER;
      return Math.abs(Date.parse(`${d.slice(0, 10)}T00:00:00Z`) - Date.parse(`${published.slice(0, 10)}T00:00:00Z`));
    };
    const best = [...candidates].sort((x, y) => distance(x) - distance(y) || (arr(y.sourceIds)[0] === sid ? 1 : 0) - (arr(x.sourceIds)[0] === sid ? 1 : 0) || byString(x.id, y.id))[0];
    sourceAnchor.set(sid, best && addedKeys.has(`events:${best.id}`) ? `event:${best.id}` : `source:${sid}`);
  }

  const eventOf = (r: CorpusRecord | undefined) => (r ? str(r.eventId) : null);
  const ctxFor = (collection: CorpusCollection): DiffContext => ({ collection, newSourceIds, addedKeys, previousCutoff });

  // 4. Record changes.
  const records = new Map<string, RecordChange>();
  const recordBase = (key: string, change: RecordChange["change"], r: CorpusRecord, ix: Indexed): RecordChange => {
    const { collection, id } = splitKey(key);
    const { label, context } = recordLabel(collection, r, ix.events);
    return {
      key, collection, id, change, label, context, eventId: eventOf(r), itemId: "", facets: [], record: null,
      timing: null, timingBasis: null, state: null, published: null, sources: [], review: null, reviewReasons: [], steps: null,
    };
  };
  const stateFor = (collection: CorpusCollection, ra: CorpusRecord | undefined, rb: CorpusRecord | undefined): RecordState | null => {
    const before = stateView(collection, ra, A.clocks, A.sources);
    const after = stateView(collection, rb, B.clocks, B.sources);
    const oldOnNew = stateView(collection, ra, B.clocks, A.sources);
    const newOnOld = stateView(collection, rb, A.clocks, B.sources);
    if (!before && !after) return null;
    let cause: RecordState["cause"] = "none";
    if (before && after) {
      const clockEffect = before.key !== oldOnNew?.key;
      const dataEffect = oldOnNew?.key !== after.key;
      const sameRecord = !!ra && !!rb && canonicalString(ra) === canonicalString(rb);
      if (dataEffect && sameRecord) cause = clockEffect ? "clock_and_data" : "related_record";
      else cause = clockEffect && dataEffect ? "clock_and_data" : clockEffect ? "clock" : dataEffect ? "data" : "none";
    }
    return { before, after, oldRecordOnNewClock: oldOnNew, newRecordOnOldClock: newOnOld, cause };
  };
  const publishedFor = (collection: CorpusCollection, id: string): RecordChange["published"] => {
    const view = (s: CorpusSnapshot) => {
      const p = s.publishedStatus;
      if (!p) return null;
      if (collection === "controlMeasures") return p.controls[id] ? publishedControlText(p.controls[id], s.publishedRule) : null;
      if (collection === "financialCommitments") {
        const f = p.financing[id];
        return f ? `${labelFor("financialStatus", f.financial)}; implementation ${labelFor("implementationStatus", f.implementation)}` : null;
      }
      if (collection === "projectDesignations") {
        const d = p.designations[id];
        return d ? `${labelFor("designationStatus", d.status)}${d.date ? ` (${fmtDate(d.date)})` : ""}` : null;
      }
      return null;
    };
    const before = view(fromSnap);
    const after = view(toSnap);
    return before === null && after === null ? null : { before, after };
  };

  for (const key of [...addedKeys].sort(byString)) {
    const r = B.byKey.get(key)!;
    const { collection } = splitKey(key);
    const rc = recordBase(key, "added", r, B);
    rc.record = canonical(r);
    rc.state = stateFor(collection, undefined, r);
    rc.published = publishedFor(collection, rc.id);
    rc.sources = sourceIdsOf(r).map((id) => sourceRef(id, arr(r.evidence)));
    records.set(key, rc);
  }
  for (const key of [...removedKeys].sort(byString)) {
    const r = A.byKey.get(key)!;
    const { collection } = splitKey(key);
    const rc = recordBase(key, "removed", r, A);
    rc.record = canonical(r);
    rc.state = stateFor(collection, r, undefined);
    rc.published = publishedFor(collection, rc.id);
    rc.sources = sourceIdsOf(r).map((id) => sourceRef(id, arr(r.evidence)));
    rc.review = "high";
    rc.reviewReasons = ["Removed from the database: the newer corpus no longer contains this record, and the snapshots record no government action ending it."];
    records.set(key, rc);
  }
  for (const key of modified) {
    const ra = A.byKey.get(key)!;
    const rb = B.byKey.get(key)!;
    const { collection } = splitKey(key);
    const rc = recordBase(key, "modified", rb, B);
    rc.facets = diffRecord(ra, rb, ctxFor(collection));
    rc.state = stateFor(collection, ra, rb);
    rc.published = publishedFor(collection, rc.id);
    rc.sources = uniq([...sourceIdsOf(ra), ...sourceIdsOf(rb)]).sort(byString).map((id) => sourceRef(id, [...arr(rb.evidence), ...arr(ra.evidence)]));
    records.set(key, rc);
  }
  for (const key of commonKeys) {
    if (records.has(key)) continue;
    const { collection } = splitKey(key);
    const st = stateFor(collection, A.byKey.get(key), B.byKey.get(key));
    if (st && st.before && st.after && st.before.key !== st.after.key) {
      const rb = B.byKey.get(key)!;
      const rc = recordBase(key, "status_by_clock", rb, B);
      rc.state = st;
      rc.published = publishedFor(collection, rc.id);
      rc.sources = sourceIdsOf(rb).map((id) => sourceRef(id, arr(rb.evidence)));
      rc.review = st.cause === "related_record" ? "high" : "standard";
      rc.reviewReasons = [
        st.cause === "related_record"
          ? "The record is unchanged but its reading changed because a related record (its source) changed."
          : `The record is unchanged; its status moved because the ${collection === "controlMeasures" ? "legal-status date" : "curated cutoff"} crossed a recorded date.`,
      ];
      records.set(key, rc);
    }
  }

  // 5. Timing for added records.
  const eventTiming = (e: CorpusRecord): { timing: Timing; basis: string; published: string | null } => {
    const official = str(obj(e.lifecycle)?.officialPublicationDate);
    if (official) return { timing: timingOf(official, previousCutoff), basis: "official publication date", published: official };
    const pubs = arr(e.sourceIds).map((x) => (typeof x === "string" ? sourceRecord(x) : undefined)).map((s) => (s ? str(s.datePublished) : null)).filter((d): d is string => !!d).sort(byString);
    if (pubs.length) return { timing: timingOf(pubs[0], previousCutoff), basis: "earliest publication date among its sources", published: pubs[0] };
    const date = str(e.date);
    if (date) return { timing: timingOf(date, previousCutoff), basis: "event date (no publication date stated)", published: null };
    return { timing: "unknown", basis: "no publication or event date stated", published: null };
  };
  for (const rc of records.values()) {
    if (rc.change !== "added") continue;
    const r = B.byKey.get(rc.key)!;
    if (rc.collection === "events") {
      const t = eventTiming(r);
      rc.timing = t.timing;
      rc.timingBasis = t.basis;
    } else if (rc.collection === "sources") {
      const p = str(r.datePublished);
      rc.timing = timingOf(p, previousCutoff);
      rc.timingBasis = p ? "source publication date" : "publication date not stated (SMPT's access date is not used)";
    } else if (rc.collection === "projectMilestones") {
      const occurred = str(r.occurredOn);
      const src = str(r.sourceId) ? sourceRecord(str(r.sourceId)!) : undefined;
      const pub = src ? str(src.datePublished) : null;
      const date = str(r.claimMode) === "occurred" ? occurred ?? pub : pub;
      rc.timing = timingOf(date, previousCutoff);
      rc.timingBasis = str(r.claimMode) === "occurred" && occurred ? "stated occurrence date" : pub ? "source publication date" : "no occurrence or publication date stated";
    } else {
      const ev = eventOf(r) ? B.events.get(eventOf(r)!) : undefined;
      if (ev) {
        const t = eventTiming(ev);
        rc.timing = t.timing;
        rc.timingBasis = `${t.basis} of its event`;
      } else {
        const pubs = sourceIdsOf(r).map((id) => sourceRecord(id)).map((s) => (s ? str(s.datePublished) : null)).filter((d): d is string => !!d).sort(byString);
        rc.timing = timingOf(pubs[0] ?? null, previousCutoff);
        rc.timingBasis = pubs.length ? "earliest publication date among its sources" : "no publication date stated";
      }
    }
    if (rc.timing === "unknown") {
      rc.review = maxReview([rc.review, "high"]);
      rc.reviewReasons.push("Timing not established: no publication, occurrence or event date is stated, so it cannot be classified as new or as newly catalogued.");
    }
  }

  // 6. Re-identification: identical content under a new id.
  const contentKey = (r: CorpusRecord) => canonicalString({ ...r, id: null } as JsonValue);
  for (const rk of removedKeys) {
    const ra = A.byKey.get(rk)!;
    const { collection } = splitKey(rk);
    const twin = [...addedKeys].find((ak) => splitKey(ak).collection === collection && contentKey(B.byKey.get(ak)!) === contentKey(ra));
    if (twin) {
      const msg = `Possible re-identification: identical content appears under the new id ${splitKey(twin).id}.`;
      records.get(rk)!.reviewReasons.push(msg);
      records.get(twin)!.reviewReasons.push(`Possible re-identification of removed record ${splitKey(rk).id}.`);
      records.get(twin)!.review = "high";
    }
  }

  // 7. Record review levels from facets.
  for (const rc of records.values()) {
    if (rc.change !== "modified") continue;
    rc.review = maxReview([rc.review, ...rc.facets.map((f) => f.review)]);
    for (const f of rc.facets) if (f.review && f.review !== "low" && !f.explained) rc.reviewReasons.push(`${f.path}: ${f.explanation}`);
  }

  // 8. Group into items.
  const anchorOf = (rc: RecordChange): string | null => {
    const r = B.byKey.get(rc.key) ?? A.byKey.get(rc.key)!;
    if (rc.change === "removed") return `removal:${rc.collection}`;
    if (rc.change === "status_by_clock") return `clock:${rc.collection}`;
    if (rc.change === "added") {
      if (rc.collection === "events") return `event:${rc.id}`;
      if (rc.collection === "sources") return sourceAnchor.get(rc.id) ?? `source:${rc.id}`;
      if (rc.collection === "projectMilestones") return `project:${str(r.projectId) ?? rc.id}`;
      if (rc.collection === "projects") return `project:${rc.id}`;
      const ev = eventOf(r);
      if (ev && addedKeys.has(`events:${ev}`)) return `event:${ev}`;
      const newSrc = sourceIdsOf(r).filter((id) => newSourceIds.has(id)).sort(byString);
      if (newSrc.length) return sourceAnchor.get(newSrc[0]) ?? `source:${newSrc[0]}`;
      return ev ? `added-to:${ev}` : `added:${rc.collection}`;
    }
    // Modified: a facet that brings in a source added in this comparison anchors the record there.
    const driving: string[] = [];
    for (const f of rc.facets) {
      if (f.entries) for (const e of f.entries) if (e.change === "added" && e.sourceIsNew && e.sourceId) driving.push(e.sourceId);
      if (f.members && (f.category === "evidence" || f.category === "citation"))
        for (const m of f.members.added) {
          const id = str(m) ?? str(obj(m)?.sourceId);
          if (id && newSourceIds.has(id)) driving.push(id);
        }
    }
    const drivers = uniq(driving).sort((x, y) => byString(str(sourceRecord(x)?.datePublished) ?? "", str(sourceRecord(y)?.datePublished) ?? "") || byString(x, y));
    if (drivers.length) return sourceAnchor.get(drivers[drivers.length - 1]) ?? `source:${drivers[drivers.length - 1]}`;
    const substantive = rc.facets.filter((f) => !(f.category === "index" && f.explained));
    if (!substantive.length) return null; // inverse links only: shown inside the items they point to
    if (substantive.some((f) => f.review === "high" || (f.review === "standard" && f.category !== "text"))) return `correction:${rc.collection}`;
    if (substantive.every((f) => f.category === "metadata")) return `metadata:${rc.collection}`;
    return `wording:${rc.collection}`;
  };

  const anchors = new Map<string, string[]>();
  const inverseOnly: RecordChange[] = [];
  for (const rc of [...records.values()].sort((x, y) => byString(x.key, y.key))) {
    const a = anchorOf(rc);
    if (a === null) {
      inverseOnly.push(rc);
      continue;
    }
    rc.itemId = a;
    anchors.set(a, [...(anchors.get(a) ?? []), rc.key]);
  }

  // Every source cited by a status entry, for cross-references between items.
  const entriesCiting = (sourceIds: ReadonlySet<string>) => {
    const out: { rc: RecordChange; entry: JsonObject; existing: boolean }[] = [];
    for (const rc of records.values()) {
      if (rc.collection !== "controlMeasures" || (rc.change !== "added" && rc.change !== "modified")) continue;
      const r = B.byKey.get(rc.key)!;
      const hist = arr(r.statusHistory).map((e) => obj(e)!).filter(Boolean);
      const cited = [...hist].reverse().find((e) => str(e.sourceId) && sourceIds.has(str(e.sourceId)!));
      if (cited) out.push({ rc, entry: cited, existing: rc.change === "modified" });
    }
    return out;
  };

  const items: ReviewItem[] = [];
  const buildItem = (anchor: string, keys: string[]): ReviewItem => {
    const [type, ref] = [anchor.slice(0, anchor.indexOf(":")), anchor.slice(anchor.indexOf(":") + 1)];
    const recs = keys.map((k) => records.get(k)!);
    const item: ReviewItem = {
      id: anchor, number: 0, section: "corpus", kind: "correction", kicker: "", headline: "", lede: [], dates: [],
      recordKeys: keys, inverseLinks: [], sourceIds: [], crossRefs: [], review: maxReview(recs.map((r) => r.review)),
      reviewReasons: uniq(recs.flatMap((r) => r.reviewReasons)),
    };
    item.sourceIds = uniq(recs.filter((r) => r.collection === "sources").map((r) => r.id)).sort(byString);
    const collection = (ref.split(":")[0] || ref) as CorpusCollection;
    const many = (c: CorpusCollection, n: number) => plural(n, COLLECTION_LABEL[c].one, COLLECTION_LABEL[c].many);

    if (type === "event" || type === "source" || type === "added-to") {
      const event = type === "event" ? B.events.get(ref) : type === "added-to" ? B.events.get(ref) : undefined;
      const source = type === "source" ? B.byKey.get(`sources:${ref}`) : undefined;
      const anchorSources = uniq(recs.filter((r) => r.collection === "sources" && r.change === "added").map((r) => r.id).concat(type === "source" ? [ref] : []));
      const t = event && addedKeys.has(`events:${event.id}`)
        ? eventTiming(event)
        : source
          ? { timing: timingOf(str(source.datePublished), previousCutoff), basis: "source publication date", published: str(source.datePublished) }
          : (() => {
              const ts = recs.map((r) => r.timing).filter(Boolean) as Timing[];
              const timing: Timing = ts.includes("unknown") || !ts.length ? "unknown" : ts.includes("after_previous_cutoff") ? "after_previous_cutoff" : "on_or_before_previous_cutoff";
              return { timing, basis: "dates of the added records", published: null };
            })();
      item.kind = t.timing === "after_previous_cutoff" ? "new_development" : t.timing === "unknown" ? "timing_unknown" : "newly_catalogued";
      item.section = item.kind === "new_development" ? "world" : "corpus";
      const jur = event ? labelFor("jurisdiction", str(event.jurisdiction)) : null;

      // Control rows carrying a status entry from this item's own new sources, wherever they are presented.
      const cited = anchorSources.length ? entriesCiting(new Set(anchorSources)) : [];
      const clauseRows = cited.filter((c) => str(B.byKey.get(c.rc.key)!.measureType) !== "suspension");
      const instrumentRows = cited.filter((c) => str(B.byKey.get(c.rc.key)!.measureType) === "suspension");
      const ownAddedControls = recs.filter((r) => r.collection === "controlMeasures" && r.change === "added");
      const familyOf = (rows: CorpusRecord[]) => {
        const dirs = uniq(rows.map((r) => str(r.direction) ?? ""));
        return dirs.every((d) => d === "export" || d === "re_export") ? "export-control" : dirs.every((d) => d === "import") ? "import-control" : "control";
      };

      if (item.kind === "new_development" && clauseRows.length) {
        const groups = new Map<string, typeof clauseRows>();
        for (const c of clauseRows) {
          const k = `${str(c.entry.status)}|${str(c.entry.until) ?? ""}`;
          groups.set(k, [...(groups.get(k) ?? []), c]);
        }
        const [gKey, g] = [...groups.entries()].sort((x, y) => y[1].length - x[1].length || byString(x[0], y[0]))[0];
        const [status, until] = gKey.split("|");
        const priorSame = g.every((c) => {
          const hist = arr(B.byKey.get(c.rc.key)!.statusHistory).map((e) => obj(e)!);
          const i = hist.findIndex((e) => e === c.entry);
          return i > 0 && str(hist[i - 1].status) === status;
        });
        const family = familyOf(g.map((c) => B.byKey.get(c.rc.key)!));
        const n = g.length;
        const untilText = until ? ` to ${fmtDate(until)}` : "";
        const phrase =
          status === "suspended" && priorSame ? `suspension of ${n} ${family} clauses continued${untilText}`
          : status === "suspended" ? `${n} ${family} clauses suspended${untilText}`
          : status === "in_force" && priorSame ? `${n} ${family} clauses remain in force${untilText}`
          : status === "in_force" ? `${n} ${family} clauses in force${untilText}`
          : `${n} ${family} clauses recorded as ${labelFor("controlStatus", status).toLowerCase()}${untilText}`;
        item.headline = `${jur ?? "Jurisdiction not stated"}: ${phrase}`;
        const existing = g.filter((c) => c.existing);
        const fresh = g.filter((c) => !c.existing);
        const beforeTexts = uniq(existing.map((c) => records.get(c.rc.key)!.state?.before?.text ?? "not read"));
        if (existing.length)
          item.lede.push(`${plural(existing.length, "clause was", "clauses were")} already in the corpus${beforeTexts.length === 1 ? `, recorded as ${beforeTexts[0]}` : ""}.`);
        const elsewhere = uniq(fresh.map((c) => c.rc.itemId)).filter((x) => x !== anchor);
        if (fresh.length)
          item.lede.push(`${plural(fresh.length, "clause is", "clauses are")} newly catalogued in this comparison${elsewhere.length ? " (see the linked item)" : ""}.`);
        const instrExisting = instrumentRows.filter((c) => c.existing).length;
        const instrNew = instrumentRows.filter((c) => !c.existing).length;
        if (instrumentRows.length)
          item.lede.push(`The suspension instruments themselves: ${[instrExisting && plural(instrExisting, "earlier row now runs", "earlier rows now run") + untilText, instrNew && plural(instrNew, "new row records", "new rows record") + " the continuation"].filter(Boolean).join("; ")}.`);
        const endPassed = existing.filter((c) => /stated end passed/.test(records.get(c.rc.key)!.state?.oldRecordOnNewClock?.text ?? ""));
        if (endPassed.length) {
          const ends = uniq(endPassed.map((c) => {
            const prior = arr(A.byKey.get(c.rc.key)!.statusHistory).map((e) => obj(e)!).at(-1);
            return prior ? str(prior.until) : null;
          }).filter(Boolean) as string[]);
          item.lede.push(`Without the new entries, the recorded status of ${plural(endPassed.length, "clause", "clauses")} would have ended on ${ends.map(fmtDate).join(", ")}, before the new legal-status date, with nothing later recorded.`);
        }
        for (const other of elsewhere) item.crossRefs.push({ itemId: other, number: 0, text: `Also recorded on ${plural(fresh.filter((c) => c.rc.itemId === other).length, "clause", "clauses")} newly catalogued in this comparison` });
      } else if (event && (item.kind === "newly_catalogued" || item.kind === "timing_unknown") && ownAddedControls.length) {
        const rows = ownAddedControls.map((r) => B.byKey.get(r.key)!);
        const types = [...rows.reduce((m, r) => m.set(str(r.measureType) ?? "", (m.get(str(r.measureType) ?? "") ?? 0) + 1), new Map<string, number>())]
          .sort((x, y) => y[1] - x[1] || byString(x[0], y[0])).slice(0, 2).map(([k]) => labelFor("controlMeasureType", k).toLowerCase());
        const materials = uniq(rows.flatMap((r) => arr(r.materialIds).map(String))).map((id) => str(B.byKey.get(`materials:${id}`)?.nameEn) ?? id);
        const untracked = uniq(rows.flatMap((r) => arr(r.untrackedMaterialsAsStated).map(String))).map((s) => /\(([^)]+)\)\s*$/.exec(s)?.[1] ?? s);
        const scope = materials.length ? materials.join(", ") : untracked.length ? untracked.join(", ") : (str(rows[0].productScopeAsStated) ?? "items not stated").slice(0, 80);
        item.headline = `${jur ?? "Jurisdiction not stated"}: ${types.join(" and ")} on ${scope}${t.published ? `, issued ${fmtDate(t.published)}` : ""}`;
        item.lede.push(
          t.timing === "unknown"
            ? "Added in this comparison. No publication or event date is stated, so it cannot be classified as new or as newly catalogued."
            : `Added to SMPT in this comparison. The instrument was issued on ${fmtDate(t.published ?? str(event.date))}, before the previous cutoff (${fmtDate(previousCutoff)}): it is not a new government action.`,
        );
        // Recorded trajectory, grouped across rows with identical histories.
        const traj = new Map<string, number>();
        for (const r of rows) {
          const h = arr(r.statusHistory).map((e) => obj(e)!).map((e) => {
            const s = labelFor("controlStatus", str(e.status));
            const d = str(e.date) ? fmtDate(str(e.date)) : "date not stated";
            const u = str(e.until);
            return str(e.status) === "scheduled" ? `${s} ${d}${u ? `, stated start ${fmtDate(u)}` : ""}` : `${s} from ${d}${u ? ` to ${fmtDate(u)}` : ""}`;
          }).join(" → ");
          traj.set(h, (traj.get(h) ?? 0) + 1);
        }
        for (const [h, n] of [...traj.entries()].sort((x, y) => y[1] - x[1] || byString(x[0], y[0])))
          item.lede.push(`Recorded history (${plural(n, "clause", "clauses")}): ${h}.`);
        if (rows.every((r) => !arr(r.statusHistory).some((e) => str(obj(e)?.status) === "in_force")))
          item.lede.push("None of these clauses is recorded as ever in force.");
        // Where the current status comes from.
        const currentFromElsewhere = new Map<string, number>();
        for (const r of rows) {
          const st = controlInEffectSource(r, B.clocks.legal);
          if (st && newSourceIds.has(st) && !anchorSources.includes(st)) {
            const other = sourceAnchor.get(st) ?? `source:${st}`;
            currentFromElsewhere.set(other, (currentFromElsewhere.get(other) ?? 0) + 1);
          }
        }
        for (const [other, n] of currentFromElsewhere) {
          const text = records.get(ownAddedControls[0].key)!.state?.after?.text;
          item.lede.push(`Their status on the new legal-status date (${fmtDate(B.clocks.legal)}) is ${text ?? "as recorded"}. That entry comes from a later instrument added in this comparison (see the linked item).`);
          item.crossRefs.push({ itemId: other, number: 0, text: `Current status of ${plural(n, "clause", "clauses")} comes from this instrument` });
        }
      } else {
        // Generic: name the anchor record.
        const title = event ? str(event.titleEn) : source ? `${str(source.publisher) ?? ""}: ${str(source.title) ?? ref}` : `Records added to an existing event`;
        item.headline = `${jur ? jur + ": " : ""}${title ?? ref}`;
        const counts = CORPUS_COLLECTIONS.map((c) => [c, recs.filter((r) => r.collection === c).length] as const).filter(([, n]) => n);
        item.lede.push(`${t.timing === "after_previous_cutoff" ? "Dated after the previous cutoff" : t.timing === "unknown" ? "Timing not established" : "Dated on or before the previous cutoff"} (${t.basis}). Records: ${counts.map(([c, n]) => many(c, n)).join(", ")}.`);
        const amounts = recs.filter((r) => r.collection === "financialCommitments").map((r) => str(obj(B.byKey.get(r.key)?.amount)?.amountAsStated)).filter(Boolean);
        if (amounts.length) item.lede.push(`Amounts as stated (never summed): ${amounts.join("; ")}.`);
      }
      item.kicker = `${ITEM_KIND_LABEL[item.kind]} · ${[event ? `${plural(recs.length, "record", "records")}` : null].filter(Boolean).join("")}`.replace(/ · $/, "");
      // World dates on the face.
      if (t.published) item.dates.push({ label: "Issued", value: t.published, clock: "world" });
      else if (event && str(event.date)) item.dates.push({ label: "Event date", value: str(event.date)!, clock: "world" });
      const effective = cited
        .filter((c) => str(c.entry.status) !== "scheduled" && str(c.entry.date))
        .map((c) => str(c.entry.date)!)
        .sort(byString)[0];
      if (item.kind === "new_development" && effective) item.dates.push({ label: "Effective", value: effective, clock: "world" });
      if (item.kind !== "new_development" && ownAddedControls.length) {
        const starts = uniq(ownAddedControls.flatMap((r) => arr(B.byKey.get(r.key)!.statusHistory).map((e) => obj(e)!).filter((e) => str(e.status) === "scheduled" && str(e.until)).map((e) => str(e.until)!))).sort(byString);
        if (starts.length) item.dates.push({ label: "Stated start", value: starts[0], clock: "world" });
      }
    } else if (type === "project") {
      const ts = recs.map((r) => r.timing).filter(Boolean) as Timing[];
      item.kind = ts.includes("after_previous_cutoff") ? "new_development" : ts.includes("unknown") || !ts.length ? "timing_unknown" : "newly_catalogued";
      item.section = item.kind === "new_development" ? "world" : "corpus";
      const project = B.byKey.get(`projects:${ref}`) ?? A.byKey.get(`projects:${ref}`);
      item.headline = `${str(project?.name) ?? ref}: ${plural(recs.length, "record", "records")} ${item.kind === "new_development" ? "reported after the previous cutoff" : "catalogued"}`;
      for (const r of recs.filter((x) => x.collection === "projectMilestones")) {
        const m = B.byKey.get(r.key)!;
        item.lede.push(`${labelFor("milestoneKind", str(m.kind))} (${str(m.claimMode)}): ${str(m.occurredOn) ? "occurred " + fmtDate(str(m.occurredOn)) : str(m.targetOn) ? "target " + fmtDate(str(m.targetOn)) : "date not stated"}; reviewed by ${str(m.reviewedBy) ?? "not stated"} on ${fmtDate(str(m.reviewedAt))}.`);
        if (str(m.occurredOn)) item.dates.push({ label: "Occurred", value: str(m.occurredOn)!, clock: "world" });
      }
      item.kicker = ITEM_KIND_LABEL[item.kind];
    } else if (type === "clock") {
      item.kind = "status_by_clock";
      item.section = "world";
      const legal = collection === "controlMeasures";
      const a = legal ? A.clocks.legal : A.clocks.research;
      const b = legal ? B.clocks.legal : B.clocks.research;
      const change = collection === "events" ? "now fall within the curated cutoff (no record changed)" : "changed status only";
      item.headline = `${many(collection, recs.length)} ${change} because the ${legal ? "legal-status date" : "curated cutoff"} moved from ${fmtDate(a)} to ${fmtDate(b)}`.replace("(no record changed) because", "because");
      const transitions = new Map<string, number>();
      for (const r of recs) {
        const k = `${r.state?.before?.text ?? "—"} → ${r.state?.after?.text ?? "—"}`;
        transitions.set(k, (transitions.get(k) ?? 0) + 1);
      }
      for (const [k, n] of [...transitions.entries()].sort((x, y) => y[1] - x[1] || byString(x[0], y[0]))) item.lede.push(`${plural(n, "record", "records")}: ${k}.`);
      item.lede.push("No record changed. The newer clock crossed a date already recorded in each history.");
      item.kicker = ITEM_KIND_LABEL.status_by_clock;
      item.dates.push({ label: "Clock moved", value: `${a} → ${b}`, clock: "corpus" });
    } else if (type === "removal") {
      item.kind = "removal";
      item.headline = `Removed from the database: ${many(collection, recs.length)}`;
      item.lede.push("The newer corpus no longer contains these records. This is a database change: the snapshots record no government action ending them.");
      item.kicker = ITEM_KIND_LABEL.removal;
    } else if (type === "wording") {
      item.kind = "wording";
      const touches = recs.filter((r) => r.facets.some((f) => f.review === "standard"));
      item.headline = `Wording revised on ${plural(recs.length, `existing ${COLLECTION_LABEL[collection].one}`, `existing ${COLLECTION_LABEL[collection].many}`)}; no source added in this comparison is cited on ${recs.length === 1 ? "it" : "them"}`;
      item.lede.push(`Fields revised: ${uniq(recs.flatMap((r) => r.facets.map((f) => f.path))).sort(byString).join(", ")}.`);
      if (touches.length) item.lede.push(`${plural(touches.length, "edit touches", "edits touch")} numbers, dates, negation or original-language text: check the wording against the sources.`);
      item.lede.push("The snapshots do not record why the wording changed.");
      item.kicker = ITEM_KIND_LABEL.wording;
    } else if (type === "metadata") {
      item.kind = "metadata";
      item.headline = `Bookkeeping dates updated on ${many(collection, recs.length)}`;
      item.lede.push("Review, access or intake dates changed. These are SMPT's own dates, not evidence of a change in the world.");
      item.kicker = ITEM_KIND_LABEL.metadata;
    } else {
      item.kind = "correction";
      item.headline = `Corrections to ${plural(recs.length, `existing ${COLLECTION_LABEL[collection].one}`, `existing ${COLLECTION_LABEL[collection].many}`)}`;
      const cats = new Map<string, number>();
      for (const r of recs) for (const c of uniq(r.facets.filter((f) => f.review && f.review !== "low" && !f.explained).map((f) => f.category))) cats.set(c, (cats.get(c) ?? 0) + 1);
      item.lede.push(`Changed without a source added in this comparison: ${[...cats.entries()].sort((x, y) => byString(x[0], y[0])).map(([c, n]) => `${c.replace(/_/g, " ")} on ${n}`).join(", ")}.`);
      item.lede.push("The snapshots do not record why these fields changed.");
      item.kicker = ITEM_KIND_LABEL.correction;
    }
    return item;
  };

  for (const [anchor, keys] of [...anchors.entries()].sort((x, y) => byString(x[0], y[0]))) items.push(buildItem(anchor, keys));

  // Inverse links: attach to the items whose added records they point at.
  const inverseOnlyKeys = new Set(inverseOnly.map((r) => r.key));
  for (const rc of records.values()) {
    for (const f of rc.facets.filter((x) => x.category === "index" && x.explained))
      for (const m of f.members?.added ?? []) {
        const id = str(m);
        if (!id) continue;
        const target = records.get(`events:${id}`) ?? records.get(`sources:${id}`);
        const item = target ? items.find((i) => i.id === target.itemId) : undefined;
        if (item && !item.inverseLinks.some((l) => l.key === rc.key)) item.inverseLinks.push({ key: rc.key, label: `${rc.label} (${COLLECTION_LABEL[rc.collection].one})` });
      }
    if (inverseOnlyKeys.has(rc.key)) rc.itemId = "";
  }
  for (const i of items) i.inverseLinks.sort((x, y) => byString(x.key, y.key));

  // Order: world first (new developments by issue date, newest first), then the corpus section.
  const KIND_ORDER: ItemKind[] = ["new_development", "status_by_clock", "newly_catalogued", "timing_unknown", "correction", "removal", "wording", "metadata"];
  const issued = (i: ReviewItem) => i.dates.find((d) => d.clock === "world")?.value ?? "";
  items.sort((x, y) => KIND_ORDER.indexOf(x.kind) - KIND_ORDER.indexOf(y.kind) || byString(issued(y), issued(x)) || byString(x.id, y.id));
  items.forEach((it, n) => (it.number = n + 1));
  const numberOf = new Map(items.map((i) => [i.id, i.number]));
  for (const it of items) {
    it.crossRefs = it.crossRefs.filter((c) => numberOf.has(c.itemId)).map((c) => ({ ...c, number: numberOf.get(c.itemId)! }));
    it.lede = it.lede.map((l) => l.replace(/\(see the linked item\)/g, () => {
      const ref = it.crossRefs[0];
      return ref ? `(item ${ref.number})` : "";
    }));
    it.recordKeys.sort((x, y) => KEY_ORDER(records.get(x)!) - KEY_ORDER(records.get(y)!) || byString(x, y));
  }

  // 9. Counts.
  const counts: CollectionCount[] = CORPUS_COLLECTIONS.map((c) => {
    const inC = (k: string) => splitKey(k).collection === c;
    const recs = [...records.values()].filter((r) => r.collection === c);
    return {
      collection: c,
      before: (fromSnap.collections[c] ?? []).length,
      after: (toSnap.collections[c] ?? []).length,
      added: recs.filter((r) => r.change === "added").length,
      removed: recs.filter((r) => r.change === "removed").length,
      modified: recs.filter((r) => r.change === "modified").length,
      statusByClock: recs.filter((r) => r.change === "status_by_clock").length,
      formattingOnly: formattingOnly.filter((f) => inC(f.key)).length,
    };
  });

  // 10. Clocks.
  const legalA = legalClock(fromSnap);
  const legalB = legalClock(toSnap);
  const ruleText = (r: CorpusSnapshot["publishedRule"]) =>
    r === "last_recorded_entry" ? "Last recorded entry" : r === "in_effect_on_legal_status_date" ? "Entry in effect on the legal-status date" : "Not captured";
  const clockRows: ClockRow[] = [
    { field: "lastUpdated", label: "Curated cutoff (research clock)", before: fromSnap.clocks.lastUpdated, after: toSnap.clocks.lastUpdated, note: null },
    {
      field: "legalStatusAsOf", label: "Legal-status date (legal clock)", before: fromSnap.clocks.legalStatusAsOf, after: toSnap.clocks.legalStatusAsOf,
      note: [legalA.fallback && "Not defined in the older revision: control status is read on its curated cutoff.", legalB.fallback && "Not defined in the newer revision: control status is read on its curated cutoff."].filter(Boolean).join(" ") || null,
    },
    { field: "revisedOn", label: "Displayed revision date", before: fromSnap.clocks.revisedOn, after: toSnap.clocks.revisedOn, note: null },
    { field: "publishedRule", label: "Control status shown as current by the revision's export", before: ruleText(fromSnap.publishedRule), after: ruleText(toSnap.publishedRule), note: null },
  ];
  const corpusChanged = records.size > 0;
  const warnings: string[] = [];
  if ([...records.values()].some((r) => r.change !== "status_by_clock") && fromSnap.clocks.lastUpdated === toSnap.clocks.lastUpdated)
    warnings.push(`Corpus content changed but the curated cutoff did not move (both ${fmtDate(toSnap.clocks.lastUpdated)}). The two revisions are told apart by commit, not by cutoff.`);
  if (!corpusChanged && JSON.stringify(fromSnap.clocks) !== JSON.stringify(toSnap.clocks))
    warnings.push("The clocks moved but no record changed.");
  if (toSnap.clocks.lastUpdated < fromSnap.clocks.lastUpdated) warnings.push("The newer revision's curated cutoff is earlier than the older revision's.");
  if (fromSnap.publishedRule && toSnap.publishedRule && fromSnap.publishedRule !== toSnap.publishedRule)
    warnings.push("The export's rule for the current control status changed between the revisions; see the rule cross-check.");

  // 11. Cross-checks.
  const integrity = [
    ...fromSnap.integrity.map((c) => ({ side: "from" as const, ...c })),
    ...toSnap.integrity.map((c) => ({ side: "to" as const, ...c })),
  ];
  const ruleCheck = (side: "from" | "to", s: CorpusSnapshot, ix: Indexed) => {
    const mismatches: { id: string; published: string; asOf: string }[] = [];
    let compared = 0;
    if (s.publishedStatus)
      for (const r of [...(s.collections.controlMeasures ?? [])].sort((x, y) => byString(x.id, y.id))) {
        const p = s.publishedStatus.controls[r.id];
        if (!p) continue;
        compared++;
        const d = derivedStateOf("controlMeasures", r, ix.clocks, ix.sources);
        const e = d && d.kind === "control" ? d.state.inEffect : null;
        if (!e || e.status !== p.status || (e.date ?? null) !== (p.date ?? null) || (e.until ?? null) !== (p.until ?? null))
          mismatches.push({ id: r.id, published: publishedControlText(p, s.publishedRule), asOf: d ? describeState(d) : "—" });
      }
    return { side, rule: s.publishedRule, rowsCompared: compared, mismatches };
  };
  const financingCheck = (side: "from" | "to", s: CorpusSnapshot, ix: Indexed) => {
    const mismatches: { id: string; published: string; asOf: string }[] = [];
    let compared = 0;
    if (s.publishedStatus)
      for (const r of [...(s.collections.financialCommitments ?? [])].sort((x, y) => byString(x.id, y.id))) {
        const p = s.publishedStatus.financing[r.id];
        if (!p) continue;
        compared++;
        const d = derivedStateOf("financialCommitments", r, ix.clocks, ix.sources);
        const asOf = d && d.kind === "financing" ? d.state.financialAsOf?.status ?? null : null;
        if (asOf !== p.financial)
          mismatches.push({ id: r.id, published: labelFor("financialStatus", p.financial), asOf: d ? describeState(d) : "—" });
      }
    return { side, rowsCompared: compared, mismatches };
  };
  const flatten = (v: JsonValue, path: string, out: Map<string, JsonValue>) => {
    if (Array.isArray(v)) v.forEach((x, i) => flatten(x, `${path}[${i}]`, out));
    else if (obj(v)) for (const k of Object.keys(v as JsonObject).sort(byString)) flatten((v as JsonObject)[k], path ? `${path}.${k}` : k, out);
    else out.set(path, v);
  };
  const summaryPaths: { path: string; before: JsonValue; after: JsonValue }[] = [];
  if (fromSnap.summaries && toSnap.summaries) {
    const fa = new Map<string, JsonValue>();
    const fb = new Map<string, JsonValue>();
    flatten(fromSnap.summaries as unknown as JsonValue, "", fa);
    flatten(toSnap.summaries as unknown as JsonValue, "", fb);
    for (const p of uniq([...fa.keys(), ...fb.keys()]).sort(byString)) {
      const x = fa.has(p) ? fa.get(p)! : null;
      const y = fb.has(p) ? fb.get(p)! : null;
      if (JSON.stringify(x) !== JSON.stringify(y)) summaryPaths.push({ path: p, before: x, after: y });
    }
  }
  const clocksMoved = JSON.stringify(fromSnap.clocks) !== JSON.stringify(toSnap.clocks);
  const explainedByCorpus = summaryPaths.length === 0 || corpusChanged || clocksMoved;
  const summaries = {
    changedPaths: summaryPaths.length,
    shown: summaryPaths.slice(0, 120),
    explainedByCorpus,
    note: !fromSnap.summaries || !toSnap.summaries
      ? "Derived summaries were not captured."
      : summaryPaths.length === 0
        ? "The published derived summaries are identical."
        : explainedByCorpus
          ? "Derived summary figures moved with the corpus or clock changes above. They are a cross-check, not separate findings."
          : "Derived summary figures changed with no record or clock change: the computation changed. Review the code change.",
  };
  if (!explainedByCorpus) warnings.push("Published derived summaries changed with no corpus or clock change.");

  // 12. Steps.
  let stepsOut: CorpusDiff["steps"] = { available: false, note: options.stepsNote ?? "Per-revision breakdown not requested.", revisions: [] };
  if (options.steps && options.steps.length >= 2) {
    const chain = options.steps;
    const revisions: StepSummary[] = [];
    const dataSteps = new Map<string, string[]>();
    const stateSteps = new Map<string, string[]>();
    for (let i = 1; i < chain.length; i++) {
      const d = compareSnapshots(chain[i - 1], chain[i]);
      const ix0 = index(chain[i - 1]);
      const ix1 = index(chain[i]);
      for (const key of records.keys()) {
        const r0 = ix0.byKey.get(key);
        const r1 = ix1.byKey.get(key);
        const tag = chain[i].revision.short;
        if ((r0 ? canonicalString(r0) : null) !== (r1 ? canonicalString(r1) : null)) dataSteps.set(key, [...(dataSteps.get(key) ?? []), tag]);
        const { collection } = splitKey(key);
        const s0 = stateView(collection, r0, ix0.clocks, ix0.sources)?.key ?? null;
        const s1 = stateView(collection, r1, ix1.clocks, ix1.sources)?.key ?? null;
        if (s0 !== s1) stateSteps.set(key, [...(stateSteps.get(key) ?? []), tag]);
      }
      revisions.push({
        revision: chain[i].revision,
        clocks: chain[i].clocks,
        corpusChanged: d.records.some((r) => r.change !== "status_by_clock"),
        clocksChanged: JSON.stringify(chain[i - 1].clocks) !== JSON.stringify(chain[i].clocks),
        counts: {
          added: d.records.filter((r) => r.change === "added").length,
          removed: d.records.filter((r) => r.change === "removed").length,
          modified: d.records.filter((r) => r.change === "modified").length,
          statusByClock: d.records.filter((r) => r.change === "status_by_clock").length,
        },
        items: d.items.map((it) => ({ kind: it.kind, headline: it.headline })),
      });
    }
    for (const rc of records.values()) rc.steps = { dataChangedIn: dataSteps.get(rc.key) ?? [], stateChangedIn: stateSteps.get(rc.key) ?? [] };
    for (const it of items) {
      const tags = uniq(it.recordKeys.flatMap((k) => records.get(k)!.steps?.dataChangedIn ?? []));
      const ordered = chain.map((s) => s.revision.short).filter((t) => tags.includes(t));
      const stateTags = uniq(it.recordKeys.flatMap((k) => records.get(k)!.steps?.stateChangedIn ?? []));
      const stateOrdered = chain.map((s) => s.revision.short).filter((t) => stateTags.includes(t) && !ordered.includes(t));
      const describe = (t: string) => {
        const rev = chain.find((s) => s.revision.short === t)!.revision;
        return `${t}${rev.pullRequest ? ` (#${rev.pullRequest})` : ""}, ${fmtDate(rev.commitDate.slice(0, 10))}`;
      };
      if (ordered.length) it.dates.push({ label: ordered.length > 1 ? "Recorded in" : "Recorded in", value: ordered.map(describe).join("; "), clock: "corpus" });
      if (stateOrdered.length) it.dates.push({ label: "Status moved in", value: stateOrdered.map(describe).join("; "), clock: "corpus" });
    }
    stepsOut = { available: true, note: options.stepsNote ?? "Consecutive revisions on the newer revision's first-parent line that touched corpus inputs.", revisions };
  } else if (options.steps) {
    stepsOut = { available: false, note: options.stepsNote ?? "No intermediate revisions.", revisions: [] };
  }
  for (const it of items)
    if (!it.dates.some((d) => d.clock === "corpus")) it.dates.push({ label: "Recorded in", value: `between ${fromSnap.revision.short} and ${toSnap.revision.short}`, clock: "corpus" });

  // 13. Summary sentence.
  const itemCounts = Object.fromEntries(KIND_ORDER.map((k) => [k, items.filter((i) => i.kind === k).length])) as Record<ItemKind, number>;
  const unchanged = counts.filter((c) => c.added + c.removed + c.modified + c.statusByClock === 0 && c.after > 0).map((c) => plural(c.after, COLLECTION_LABEL[c.collection].one, COLLECTION_LABEL[c.collection].many));
  const parts = [
    itemCounts.new_development && plural(itemCounts.new_development, "new development dated after the previous cutoff", "new developments dated after the previous cutoff"),
    itemCounts.status_by_clock && plural(itemCounts.status_by_clock, "group of status changes caused only by the cutoff moving", "groups of status changes caused only by the cutoff moving"),
    itemCounts.newly_catalogued && plural(itemCounts.newly_catalogued, "earlier instrument or record newly catalogued", "earlier instruments or records newly catalogued"),
    itemCounts.timing_unknown && plural(itemCounts.timing_unknown, "addition whose timing is not established", "additions whose timing is not established"),
    itemCounts.correction && plural(itemCounts.correction, "group of corrections", "groups of corrections"),
    itemCounts.removal && plural(itemCounts.removal, "group of removals", "groups of removals"),
    itemCounts.wording && plural(itemCounts.wording, "group of wording revisions", "groups of wording revisions"),
    itemCounts.metadata && plural(itemCounts.metadata, "group of bookkeeping updates", "groups of bookkeeping updates"),
  ].filter(Boolean) as string[];
  const sentence = records.size === 0
    ? `No corpus change: every published record is identical between ${fromSnap.revision.short} and ${toSnap.revision.short}${clocksMoved ? ", although the clocks moved" : ", and the clocks are unchanged"}.`
    : `${parts.join("; ")}.${unchanged.length ? ` Unchanged: ${unchanged.join(", ")}.` : ""}`.replace(/^./, (c) => c.toUpperCase());

  const sources = uniq([...records.values()].flatMap((r) => r.sources.map((s) => s.id))).sort(byString).map((id) => sourceRef(id, []));

  return {
    schemaVersion: TOOL_SCHEMA_VERSION,
    tool: "scripts/review-corpus-diff.ts",
    readOnly: true,
    environmentNote: "Each revision's own export code ran from a git archive copy against the current checkout's node_modules, not that revision's lockfile. The integrity checks compare every published collection with the revision's seed files.",
    from: side(fromSnap),
    to: side(toSnap),
    empty: records.size === 0 && !clocksMoved,
    summary: { sentence, itemCounts, reviewItems: items.filter((i) => i.review === "high" || i.review === "standard").length },
    clocks: { rows: clockRows, warnings },
    items,
    records: [...records.values()].sort((x, y) => byString(x.key, y.key)),
    sources,
    counts,
    crossChecks: {
      integrity,
      publishedRule: [ruleCheck("from", fromSnap, A), ruleCheck("to", toSnap, B)],
      financingRule: [financingCheck("from", fromSnap, A), financingCheck("to", toSnap, B)],
      summaries,
    },
    formattingOnly: formattingOnly.sort((x, y) => byString(x.key, y.key)),
    notCompared: [...(options.notCompared ?? [])].sort((x, y) => byString(x.area, y.area)),
    steps: stepsOut,
  };
}

const side = (s: CorpusSnapshot): SnapshotSide => ({
  revision: s.revision,
  clocks: s.clocks,
  legalClock: legalClock(s),
  researchClock: researchClock(s),
  publishedRule: s.publishedRule,
});

/** Presentation order of records inside an item: events, sources, then the rest. */
function KEY_ORDER(r: RecordChange): number {
  const order: CorpusCollection[] = ["events", "sources", "controlMeasures", "financialCommitments", "projectDesignations", "projectMilestones", "framing", "projects", "organizations", "programmes", "materials", "jurisdictions"];
  return order.indexOf(r.collection) * 10 + (r.change === "added" ? 0 : r.change === "modified" ? 1 : r.change === "status_by_clock" ? 2 : 3);
}

/** Source of the control entry in effect on `date`. */
function controlInEffectSource(r: CorpusRecord, date: string): string | null {
  const d = derivedStateOf("controlMeasures", r, { legal: date, research: date }, () => undefined);
  return d && d.kind === "control" ? d.state.inEffect?.sourceId ?? null : null;
}
