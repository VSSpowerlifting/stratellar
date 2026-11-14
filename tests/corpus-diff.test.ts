import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { compareSnapshots, type CorpusDiff } from "../scripts/corpus-review/engine";
import { renderHtml } from "../scripts/corpus-review/render-html";
import { CORPUS_COLLECTIONS, type CorpusCollection, type CorpusRecord, type CorpusSnapshot } from "../scripts/corpus-review/model";
import { controlEntryIndexOn, financialEntryOn, historyOf, scheduledControlIndex, sourceLookup } from "../scripts/corpus-review/rules";
import { textDiff } from "../scripts/corpus-review/normalize";
import { parseCsv, hasCommit, gitRunner, loadSnapshot } from "../scripts/corpus-review/snapshot";
import { controlEntryOn, financialStatusEntryOn, scheduledControlEntry } from "../lib/capital-control";
import { getAllControlMeasures, getAllFinancialCommitments, getAllSources } from "../lib/data";

// --- Fixtures ----------------------------------------------------------------------------

type Cols = Partial<Record<CorpusCollection, CorpusRecord[]>>;
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

function snap(sha: string, clocks: { lastUpdated: string; legalStatusAsOf?: string | null }, cols: Cols): CorpusSnapshot {
  const collections = Object.fromEntries(CORPUS_COLLECTIONS.map((c) => [c, clone(cols[c] ?? [])])) as Record<CorpusCollection, CorpusRecord[]>;
  return {
    revision: { sha: sha.padEnd(40, "0"), short: sha.slice(0, 7), commitDate: `${clocks.lastUpdated}T12:00:00+00:00`, subject: `fixture ${sha}`, pullRequest: null, seedTree: null },
    clocks: { lastUpdated: clocks.lastUpdated, legalStatusAsOf: clocks.legalStatusAsOf ?? null, revisedOn: null },
    publishedRule: null,
    collections,
    summaries: null,
    publishedStatus: null,
    integrity: [],
  };
}

const src = (id: string, datePublished: string | null, extra: Record<string, unknown> = {}): CorpusRecord =>
  ({ id, title: `Title ${id}`, publisher: "Ministry", url: `https://example.gov/${id}`, language: "en", datePublished, dateAccessed: "2026-11-13", sourceType: "official", confidence: "primary", notes: null, ...extra }) as CorpusRecord;

const evt = (id: string, date: string, sourceIds: string[], extra: Record<string, unknown> = {}): CorpusRecord =>
  ({
    id, date, jurisdiction: "china", issuingBody: "MOFCOM", titleOriginal: "原文", titleOriginalLang: "zh", titleEn: `Event ${id}`, titleEnSource: "self",
    documentNumber: null, policyStatus: "active", mechanism: ["export_control"], affectedMaterialIds: [], affectedSectors: [],
    summary: "A summary with 26 sub-items.", analyticalSignificance: "Significance.", sourceIds, verificationStatus: "verified",
    intakeMode: "backfill", lifecycle: { officialPublicationDate: null, discoveredAt: null, verifiedAt: null, publishedAt: null }, ...extra,
  }) as CorpusRecord;

const ctl = (id: string, eventId: string, statusHistory: unknown[], extra: Record<string, unknown> = {}): CorpusRecord =>
  ({
    id, eventId, measureType: "export_licensing", direction: "export", clause: "Item 1", targetScopes: ["all_jurisdictions"], targetJurisdictions: [],
    targetEntities: [], targetEndUsersAsStated: [], targetEndUsesAsStated: [], materialIds: [], materialAttribution: "includes_untracked",
    untrackedMaterialsAsStated: ["超硬材料 (superhard items)"], productScopeAsStated: "items", productCodes: [{ system: "cn_control_number", code: "2C902.a", role: "legal_scope" }],
    controlledItemTypes: ["goods"], controlledStages: [], legalBasisEventIds: [], legalBasisAsStated: null, modifiesMeasureIds: [], modifiesExternalInstruments: [],
    statusHistory, evidence: [{ sourceId: "src-a", supports: ["status", "clause"], evidence: "explicit", locator: "Item 1", note: null }], notes: null, ...extra,
  }) as CorpusRecord;

const fin = (id: string, eventId: string, financialStatusHistory: unknown[], extra: Record<string, unknown> = {}): CorpusRecord =>
  ({
    id, eventId, relationships: [], instrument: "grant", valueRole: "commitment", capitalSource: "public",
    amount: { value: "1250000", currency: "USD", qualifier: "exact", amountAsStated: "$1.25 million", currencyBasis: "stated" },
    provider: "Agency", providerJurisdiction: "us", providerOrgIds: [], legalAuthority: null, programmeId: null, recipient: "Co", recipientOrgIds: [],
    project: null, projectId: null, facility: null, locations: [], stages: [], stageAllocation: "not_stated", materialIds: [], materialAttribution: "not_stated",
    untrackedMaterialsAsStated: [], financialStatusHistory, implementationStatusHistory: [], terms: [], outcomes: [],
    evidence: [{ sourceId: "src-f", supports: ["amount", "status"], evidence: "explicit", locator: "para 1", note: null }], notes: null, ...extra,
  }) as CorpusRecord;

const mil = (id: string, extra: Record<string, unknown>): CorpusRecord =>
  ({ id, projectId: "prj-x", kind: "construction_started", claimMode: "occurred", scope: "whole_project", scopeAsStated: null, occurredOn: null, targetOn: null, sourceId: "src-m", locator: "p. 2", statementOriginal: "Construction began.", statementEn: "Construction began.", statementEnSource: "na", reviewedBy: "Reviewer", reviewedAt: "2026-11-01", ...extra }) as CorpusRecord;

const recordOf = (d: CorpusDiff, key: string) => d.records.find((r) => r.key === key);
const itemOf = (d: CorpusDiff, key: string) => d.items.find((i) => i.recordKeys.includes(key));
const OLD = { lastUpdated: "2026-11-08" };
const NEW = { lastUpdated: "2026-11-12" };

// --- Formatting and order ------------------------------------------------------------------

test("key order, set-like order and null versus absent are ignored and listed; nothing else is reported", () => {
  const e = evt("e1", "2025-10-09", ["src-a", "src-b"], { documentNumber: null });
  const reordered = { ...Object.fromEntries(Object.entries(e).reverse()), sourceIds: ["src-b", "src-a"] } as unknown as CorpusRecord;
  delete (reordered as Record<string, unknown>).documentNumber;
  const d = compareSnapshots(snap("a", OLD, { events: [e], sources: [src("src-a", "2025-10-09"), src("src-b", "2025-10-01")] }),
    snap("b", OLD, { events: [reordered], sources: [src("src-b", "2025-10-01"), src("src-a", "2025-10-09")] }));
  assert.equal(d.records.length, 0);
  assert.equal(d.items.length, 0);
  assert.deepEqual(d.formattingOnly.map((f) => f.key), ["events:e1"]);
  assert.equal(d.empty, true);
});

test("a reordered status history is reported (order is authoritative), a reordered source list is not", () => {
  const h = [{ status: "in_force", date: "2025-01-01", sourceId: "src-a" }, { status: "suspended", date: "2025-06-01", sourceId: "src-a" }];
  const d = compareSnapshots(snap("a", OLD, { controlMeasures: [ctl("c1", "e1", h)] }), snap("b", OLD, { controlMeasures: [ctl("c1", "e1", [h[1], h[0]])] }));
  const f = recordOf(d, "controlMeasures:c1")!.facets.find((x) => x.field === "statusHistory")!;
  assert.equal(f.change, "reordered");
  assert.equal(f.review, "high");
});

test("substantive corrections that look like formatting are caught; whitespace-only text is low priority", () => {
  const before = ctl("c1", "e1", [{ status: "in_force", date: "2025-01-01", sourceId: "src-a" }]);
  const after = ctl("c1", "e1", [{ status: "in_force", date: "2025-01-01", sourceId: "src-a" }], {
    productCodes: [{ system: "cn_control_number", code: "2C902.A", role: "legal_scope" }],
  });
  const e0 = evt("e1", "2025-10-09", ["src-a"]);
  const e1 = evt("e1", "2025-10-09", ["src-a"], { summary: "A summary with 28 sub-items.", analyticalSignificance: "Significance. " });
  const f0 = fin("f1", "e1", [{ status: "contracted", date: "2025-02-01", sourceId: "src-f" }]);
  const f1 = fin("f1", "e1", [{ status: "contracted", date: "2025-02-01", sourceId: "src-f" }], {
    amount: { value: "125000", currency: "USD", qualifier: "exact", amountAsStated: "$1.25 million", currencyBasis: "stated" },
  });
  const d = compareSnapshots(snap("a", OLD, { events: [e0], controlMeasures: [before], financialCommitments: [f0] }),
    snap("b", OLD, { events: [e1], controlMeasures: [after], financialCommitments: [f1] }));
  const code = recordOf(d, "controlMeasures:c1")!.facets.find((f) => f.field === "productCodes")!;
  assert.equal(code.review, "high");
  assert.deepEqual(code.members!.added, [{ code: "2C902.A", role: "legal_scope", system: "cn_control_number" }]);
  const amount = recordOf(d, "financialCommitments:f1")!.facets.find((f) => f.path === "amount.value")!;
  assert.equal(amount.category, "amount");
  assert.equal(amount.review, "high");
  const ev = recordOf(d, "events:e1")!;
  const summary = ev.facets.find((f) => f.field === "summary")!;
  assert.equal(summary.review, "standard");
  assert.equal(summary.text!.flags.digits, true);
  assert.deepEqual(summary.text!.segments.filter((s) => s.op !== "eq").map((s) => s.text), ["26", "28"]);
  const ws = ev.facets.find((f) => f.field === "analyticalSignificance")!;
  assert.equal(ws.text!.flags.whitespaceOnly, true);
  assert.equal(ws.review, "low");
  // Same cutoff, different content: reported, with a warning that the cutoff did not move.
  assert.ok(d.clocks.warnings.some((w) => /cutoff did not move/.test(w)));
});

test("a quoted or as-stated text edit is a high-priority change even when it is one character", () => {
  const q = (quoteOriginal: string) => ({ id: "fc1", eventId: "e1", actor: "china", category: ["national_security"], quoteOriginal, quoteEn: "x", quoteEnSource: "self", sourceId: "src-a", notes: null }) as CorpusRecord;
  const d = compareSnapshots(snap("a", OLD, { framing: [q("维护国家安全")] }), snap("b", OLD, { framing: [q("不维护国家安全")] }));
  const f = recordOf(d, "framing:fc1")!.facets[0];
  assert.equal(f.category, "quote");
  assert.equal(f.review, "high");
  assert.equal(f.text!.flags.negation, true);
  assert.equal(f.text!.flags.originalLanguage, true);
});

// --- Clocks --------------------------------------------------------------------------------

test("cutoff-only changes: a scheduled entry takes effect and a stated end passes with no record change", () => {
  const scheduled = ctl("c-sched", "e1", [
    { status: "scheduled", date: "2026-11-09", sourceId: "src-a", until: "2026-11-11" },
    { status: "in_force", date: "2026-11-11", sourceId: "src-a", until: "2027-01-10" },
  ]);
  const ending = ctl("c-end", "e1", [{ status: "suspended", date: "2025-11-07", sourceId: "src-a", until: "2026-11-10" }]);
  const cols = { controlMeasures: [scheduled, ending], sources: [src("src-a", "2025-10-09")] };
  const d = compareSnapshots(snap("a", { lastUpdated: "2026-11-08", legalStatusAsOf: "2026-11-09" }, cols), snap("b", { lastUpdated: "2026-11-12", legalStatusAsOf: "2026-11-12" }, cols));
  const s = recordOf(d, "controlMeasures:c-sched")!;
  assert.equal(s.change, "status_by_clock");
  assert.equal(s.state!.cause, "clock");
  assert.match(s.state!.before!.text, /^Scheduled/);
  assert.match(s.state!.after!.text, /^In force \(from 11 Nov 2026/);
  const e = recordOf(d, "controlMeasures:c-end")!;
  assert.equal(e.change, "status_by_clock");
  assert.match(e.state!.after!.text, /stated end passed, no later entry recorded/);
  assert.doesNotMatch(e.state!.after!.text, /expired|revoked|in force/i, "renewal or expiry is never inferred");
  const item = itemOf(d, "controlMeasures:c-sched")!;
  assert.equal(item.kind, "status_by_clock");
  assert.equal(item.section, "world");
});

test("cutoff-only changes for milestones and undated financing evidence; a passed target is never promoted", () => {
  const m = mil("mil-1", { claimMode: "planned", targetOn: "2026-11-10", occurredOn: null });
  const f = fin("f1", "e1", [
    { status: "announced", date: "2026-01-01", sourceId: "src-f" },
    { status: "contracted", date: null, sourceId: "src-late" },
  ]);
  const cols = { projectMilestones: [m], financialCommitments: [f], sources: [src("src-f", "2026-01-01"), src("src-late", "2026-11-10")] };
  const d = compareSnapshots(snap("a", OLD, cols), snap("b", NEW, cols));
  const mr = recordOf(d, "projectMilestones:mil-1")!;
  assert.equal(mr.change, "status_by_clock");
  assert.match(mr.state!.after!.text, /target date passed with no occurrence recorded \(not promoted\)/);
  assert.match(mr.state!.after!.text, /^planned/);
  const fr = recordOf(d, "financialCommitments:f1")!;
  assert.equal(fr.change, "status_by_clock");
  assert.match(fr.state!.before!.text, /^Announced/);
  assert.match(fr.state!.after!.text, /^Contracted \(undated; evidenced by its source's publication date 10 Nov 2026\)/);
});

test("the older record read on the newer clock separates a clock effect from a data effect", () => {
  const old = ctl("c1", "e1", [{ status: "suspended", date: "2025-11-07", sourceId: "src-a", until: "2026-11-10" }]);
  const now = ctl("c1", "e1", [
    { status: "suspended", date: "2025-11-07", sourceId: "src-a", until: "2026-11-10" },
    { status: "suspended", date: "2026-11-11", sourceId: "src-new", until: "2027-01-10" },
  ]);
  const newEvent = evt("e-new", "2026-11-09", ["src-new"], { lifecycle: { officialPublicationDate: "2026-11-09", discoveredAt: null, verifiedAt: null, publishedAt: null } });
  const d = compareSnapshots(
    snap("a", OLD, { controlMeasures: [old], sources: [src("src-a", "2025-10-09")] }),
    snap("b", { lastUpdated: "2026-11-12", legalStatusAsOf: "2026-11-12" }, { controlMeasures: [now], events: [newEvent], sources: [src("src-a", "2025-10-09"), src("src-new", "2026-11-09")] }),
  );
  const r = recordOf(d, "controlMeasures:c1")!;
  assert.equal(r.state!.cause, "clock_and_data");
  assert.match(r.state!.oldRecordOnNewClock!.text, /stated end passed/);
  const hist = r.facets.find((f) => f.field === "statusHistory")!;
  assert.equal(hist.explained, true);
  assert.equal(hist.entries![0].position, "appended");
  assert.equal(hist.entries![0].timing, "after_previous_cutoff");
  // Anchored to the new instrument, which is a new development.
  const item = itemOf(d, "controlMeasures:c1")!;
  assert.equal(item.id, "event:e-new");
  assert.equal(item.kind, "new_development");
  assert.match(item.headline, /suspension of 1 export-control clauses continued to 10 Jan 2027/);
  assert.ok(item.dates.some((x) => x.label === "Effective" && x.value === "2026-11-11"));
});

// --- Backfills and timing ------------------------------------------------------------------

test("historical backfills read as newly catalogued; an inserted older entry is a backfill, not a new development", () => {
  const base = [src("src-a", "2025-10-09")];
  const histOld = [{ status: "suspended", date: "2025-11-07", sourceId: "src-a" }];
  const histNew = [{ status: "scheduled", date: "2025-10-09", sourceId: "src-a", until: "2025-11-08" }, ...histOld];
  const added = evt("e-hist", "2025-10-09", ["src-hist"], { lifecycle: { officialPublicationDate: "2025-10-09", discoveredAt: null, verifiedAt: "2026-11-11", publishedAt: null } });
  const m = mil("mil-old", { occurredOn: "2025-10-21" });
  const d = compareSnapshots(
    snap("a", OLD, { controlMeasures: [ctl("c1", "e1", histOld)], sources: base }),
    snap("b", NEW, { controlMeasures: [ctl("c1", "e1", histNew), ctl("c-hist", "e-hist", [{ status: "scheduled", date: "2025-10-09", sourceId: "src-hist", until: "2025-11-08" }])], events: [added], projectMilestones: [m], sources: [...base, src("src-hist", "2025-10-09"), src("src-m", "2025-10-22")] }),
  );
  const hist = recordOf(d, "controlMeasures:c1")!.facets.find((f) => f.field === "statusHistory")!;
  assert.equal(hist.entries![0].position, "inserted");
  assert.equal(hist.entries![0].timing, "on_or_before_previous_cutoff");
  assert.equal(hist.review, "standard");
  assert.equal(itemOf(d, "events:e-hist")!.kind, "newly_catalogued");
  assert.equal(itemOf(d, "controlMeasures:c-hist")!.id, "event:e-hist");
  assert.match(itemOf(d, "events:e-hist")!.lede.join(" "), /not a new government action/);
  assert.match(itemOf(d, "events:e-hist")!.lede.join(" "), /None of these clauses is recorded as ever in force/);
  assert.equal(itemOf(d, "projectMilestones:mil-old")!.kind, "newly_catalogued");
  assert.equal(d.items.some((i) => i.kind === "new_development"), false);
});

test("undated evidence stays unknown: SMPT's access date never decides whether something is new", () => {
  const lone = src("src-undated", null, { dateAccessed: "2026-11-11" });
  const m = mil("mil-undated", { occurredOn: null, sourceId: "src-undated" });
  const d = compareSnapshots(snap("a", OLD, {}), snap("b", NEW, { sources: [lone], projectMilestones: [m] }));
  for (const key of ["sources:src-undated", "projectMilestones:mil-undated"]) {
    const r = recordOf(d, key)!;
    assert.equal(r.timing, "unknown");
    assert.equal(r.review, "high");
    assert.notEqual(itemOf(d, key)!.kind, "new_development");
    assert.notEqual(itemOf(d, key)!.kind, "newly_catalogued");
  }
  assert.match(recordOf(d, "projectMilestones:mil-undated")!.state!.after!.text, /date not stated/);
});

test("same-date entry with different content is a modified entry, never ignored because the date matches", () => {
  const a = ctl("c1", "e1", [{ status: "in_force", date: "2025-01-01", sourceId: "src-a", until: null }]);
  const b = ctl("c1", "e1", [{ status: "suspended", date: "2025-01-01", sourceId: "src-a", until: null }]);
  const d = compareSnapshots(snap("a", OLD, { controlMeasures: [a] }), snap("b", NEW, { controlMeasures: [b] }));
  const h = recordOf(d, "controlMeasures:c1")!.facets.find((f) => f.field === "statusHistory")!;
  assert.equal(h.entries!.length, 1);
  assert.equal(h.entries![0].change, "modified");
  assert.deepEqual(h.entries![0].fieldsChanged, ["status"]);
  assert.equal(h.review, "high");
  assert.equal(itemOf(d, "controlMeasures:c1")!.kind, "correction");
});

test("a removed record reads as a database change; identical content under a new id is flagged", () => {
  const e = evt("e-old-id", "2025-10-09", ["src-a"]);
  const d = compareSnapshots(snap("a", OLD, { events: [e, evt("e-gone", "2025-03-01", ["src-a"])] }), snap("b", NEW, { events: [{ ...e, id: "e-new-id" } as CorpusRecord] }));
  const gone = recordOf(d, "events:e-gone")!;
  assert.equal(gone.change, "removed");
  assert.equal(itemOf(d, "events:e-gone")!.kind, "removal");
  assert.match(itemOf(d, "events:e-gone")!.lede.join(" "), /database change/);
  assert.ok(recordOf(d, "events:e-old-id")!.reviewReasons.some((r) => /re-identification/.test(r)));
});

// --- Determinism and output safety ---------------------------------------------------------

test("output is deterministic and independent of input order", () => {
  const cols = {
    events: [evt("e2", "2026-11-09", ["src-b"]), evt("e1", "2025-10-09", ["src-a"])],
    sources: [src("src-b", "2026-11-09"), src("src-a", "2025-10-09")],
    controlMeasures: [ctl("c2", "e2", [{ status: "in_force", date: "2026-11-11", sourceId: "src-b" }]), ctl("c1", "e1", [{ status: "scheduled", date: "2025-10-09", sourceId: "src-a" }])],
  };
  const shuffled = { events: [...cols.events].reverse(), sources: [...cols.sources].reverse(), controlMeasures: [...cols.controlMeasures].reverse() };
  const one = compareSnapshots(snap("a", OLD, {}), snap("b", NEW, cols));
  const two = compareSnapshots(snap("a", OLD, {}), snap("b", NEW, shuffled));
  assert.equal(JSON.stringify(one), JSON.stringify(two));
  assert.equal(renderHtml(one), renderHtml(two));
  assert.doesNotMatch(JSON.stringify(one), /\/Users\/|\/tmp\//);
});

test("HTML escapes record text and renders only http(s) links", () => {
  const bad = src("src-x", "2026-11-09", { title: `<script>alert(1)</script> "q"`, url: "javascript:alert(1)" });
  const html = renderHtml(compareSnapshots(snap("a", OLD, {}), snap("b", NEW, { sources: [bad], events: [evt("e<b>", "2026-11-09", ["src-x"], { titleEn: "<img src=x onerror=1>" })] })));
  assert.doesNotMatch(html, /<script>alert|<img src=x/);
  assert.doesNotMatch(html, /href="javascript:/);
  assert.match(html, /&lt;script&gt;/);
});

// --- Rule parity with the library ----------------------------------------------------------

test("the tool's as-of rules match lib/capital-control.ts on every current row", () => {
  const dates = ["2025-01-01", "2025-11-07", "2026-11-08", "2026-11-10", "2026-11-11", "2026-11-12", "2027-01-11"];
  for (const m of getAllControlMeasures()) {
    const h = historyOf(m as unknown as CorpusRecord, "statusHistory");
    for (const date of dates) {
      const lib = controlEntryOn(m, date);
      const i = controlEntryIndexOn(h, date);
      assert.equal(i === -1 ? null : m.statusHistory[i], lib, `${m.id} on ${date}`);
      const j = scheduledControlIndex(h, date);
      assert.equal(j === -1 ? null : m.statusHistory[j], scheduledControlEntry(m, date), `${m.id} scheduled on ${date}`);
    }
  }
  const lookup = sourceLookup(getAllSources() as unknown as CorpusRecord[]);
  for (const c of getAllFinancialCommitments())
    for (const date of dates) {
      const lib = financialStatusEntryOn(c, date);
      const mine = financialEntryOn(c as unknown as CorpusRecord, date, lookup);
      assert.equal(mine === null ? null : c.financialStatusHistory[mine.index], lib, `${c.id} on ${date}`);
    }
});

test("CSV parsing handles quotes, embedded newlines and the formula-guard tab", () => {
  const rows = parseCsv('id,currentStatus,notes\r\nc1,suspended,"a, ""b""\nc"\r\nc2,in_force,"\t=x"\r\n');
  assert.deepEqual(rows, [{ id: "c1", currentStatus: "suspended", notes: 'a, "b"\nc' }, { id: "c2", currentStatus: "in_force", notes: "=x" }]);
});

test("text diff keeps CJK characters as single tokens", () => {
  const { segments } = textDiff("暂停实施。", "继续暂停实施。");
  assert.deepEqual(segments, [{ op: "ins", text: "继续" }, { op: "eq", text: "暂停实施。" }]);
});

// --- Real history (skipped when the commits are not in this clone) ---------------------------

const repoRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const haveHistory = ["6c2f3fc", "9956a45", "e5f3c0e", "1073d69", "263b0d4"].every((c) => hasCommit(gitRunner(repoRoot), c));

test("real history: the November continuation becomes in force only because the legal-status date moved", { skip: !haveHistory && "pinned commits absent" }, () => {
  const d = compareSnapshots(loadSnapshot(repoRoot, "9956a45"), loadSnapshot(repoRoot, "e5f3c0e"));
  const row = recordOf(d, "controlMeasures:ctl-cn-ree-2026-11-suspension-continuation")!;
  assert.equal(row.change, "status_by_clock");
  assert.equal(row.state!.cause, "clock");
  assert.match(row.state!.before!.text, /^Scheduled/);
  assert.match(row.state!.after!.text, /^In force \(from 11 Nov 2026; until 10 Jan 2027\)/);
  assert.equal(d.records.filter((r) => r.change === "added").length, 10, "#259: 1 event, 1 source, 1 framing claim, 7 controls");
});

test("real history: the Nov 8 to Nov 12 corpus separates the continuation from the newly catalogued superhard clauses", { skip: !haveHistory && "pinned commits absent" }, () => {
  const d = compareSnapshots(loadSnapshot(repoRoot, "6c2f3fc"), loadSnapshot(repoRoot, "e5f3c0e"));
  const cont = itemOf(d, "events:china-rare-earth-suspension-extension-2026-11")!;
  const cat = itemOf(d, "events:evt-cn-mofcom-55-2025")!;
  assert.equal(cont.kind, "new_development");
  assert.equal(cat.kind, "newly_catalogued");
  assert.notEqual(cont.section, cat.section);
  for (const it of [cont, cat]) assert.doesNotMatch(it.headline, /No\. 5[58]/, "headline does not rely on announcement numbers");
  assert.equal(cat.recordKeys.filter((k) => k.startsWith("controlMeasures:")).length, 7);
  assert.equal(cont.recordKeys.filter((k) => k.startsWith("controlMeasures:")).length, 20, "19 existing rows + the continuation row");
  assert.ok(cat.crossRefs.some((x) => x.itemId === cont.id));
  assert.ok(cont.crossRefs.some((x) => x.itemId === cat.id));
  const counts = Object.fromEntries(d.counts.map((c) => [c.collection, [c.added, c.modified, c.removed]]));
  assert.deepEqual(counts.controlMeasures, [8, 19, 0]);
  assert.deepEqual(counts.events, [2, 6, 0]);
  assert.deepEqual(counts.sources, [2, 0, 0]);
  assert.deepEqual(counts.financialCommitments, [0, 0, 0]);
  assert.deepEqual(counts.projectMilestones, [0, 0, 0]);
});

test("real history: the Escondida interaction change is an empty corpus comparison", { skip: !haveHistory && "pinned commits absent" }, () => {
  const d = compareSnapshots(loadSnapshot(repoRoot, "1073d69"), loadSnapshot(repoRoot, "263b0d4"));
  assert.equal(d.empty, true);
  assert.deepEqual(d.items, []);
  assert.deepEqual(d.records, []);
});
