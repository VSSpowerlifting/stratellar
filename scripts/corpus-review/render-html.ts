/**
 * Self-contained HTML preview of a corpus comparison: inline CSS, no scripts,
 * no network. Expansion uses <details>, which works with keyboard and without
 * JavaScript. Pure and deterministic: the same diff gives the same bytes.
 *
 * Layout (docs/release-review/corpus-comparison-tool.md, sketch A): clocks,
 * then the world section, then the corpus section, then per-revision steps and
 * cross-checks. Every interpolated string is escaped; only http(s) links render.
 */
import { COLLECTION_LABEL, type JsonValue } from "./model";
import { fmtDate, labelFor } from "./describe";
import { ITEM_KIND_LABEL, type CorpusDiff, type Facet, type RecordChange, type ReviewItem, type SourceRef } from "./engine";

const esc = (s: unknown): string =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const safeUrl = (u: string | null): string | null => (u && /^https?:\/\//i.test(u) ? u : null);
const isObj = (v: JsonValue): v is Record<string, JsonValue> => v !== null && typeof v === "object" && !Array.isArray(v);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const REVIEW_TEXT = { high: "Review: substance", standard: "Review: check", low: "Low priority" } as const;

function badge(text: string, tone: string): string {
  return `<span class="badge ${tone}">${esc(text)}</span>`;
}

/** A status-history entry or evidence reference in one line; other objects as key: value pairs. */
function valueHtml(v: JsonValue): string {
  if (v === null) return `<span class="none">absent</span>`;
  if (typeof v === "string") return esc(v);
  if (typeof v === "number" || typeof v === "boolean") return esc(String(v));
  if (Array.isArray(v)) {
    if (!v.length) return `<span class="none">empty</span>`;
    if (v.every((x) => typeof x === "string")) return v.map((x) => `<code>${esc(x)}</code>`).join(" ");
    return `<ul class="vals">${v.map((x) => `<li>${valueHtml(x)}</li>`).join("")}</ul>`;
  }
  if ("status" in v && ("date" in v || "sourceId" in v)) {
    const until = typeof v.until === "string" ? ` → until ${esc(fmtDate(v.until))}` : "";
    const note = typeof v.note === "string" && v.note ? `<span class="note">${esc(v.note)}</span>` : "";
    return `<strong>${esc(labelFor(/^(announced|scheduled|in_force|suspended|expired|revoked)$/.test(String(v.status)) ? "controlStatus" : "financialStatus", String(v.status)))}</strong> · ${typeof v.date === "string" ? esc(fmtDate(v.date)) : `<span class="none">date not stated</span>`}${until} · <code>${esc(v.sourceId)}</code>${note}`;
  }
  if ("sourceId" in v && "supports" in v) {
    const sup = Array.isArray(v.supports) ? v.supports.join(", ") : "";
    return `<code>${esc(v.sourceId)}</code> supports ${esc(sup)} (${esc(v.evidence)})${v.locator ? ` · locator: ${esc(v.locator)}` : ""}${v.note ? `<span class="note">${esc(v.note)}</span>` : ""}`;
  }
  return `<dl class="kv">${Object.keys(v).map((k) => `<dt>${esc(k)}</dt><dd>${valueHtml(v[k])}</dd>`).join("")}</dl>`;
}

function facetHtml(f: Facet): string {
  const flag = f.review ? badge(REVIEW_TEXT[f.review], `r-${f.review}`) : badge("Explained", "ok");
  let body = "";
  if (f.text) {
    body = `<p class="textdiff">${f.text.segments.map((s) => (s.op === "eq" ? esc(s.text) : s.op === "del" ? `<del>${esc(s.text)}</del>` : `<ins>${esc(s.text)}</ins>`)).join("")}</p>`;
  } else if (f.entries) {
    body = `<ol class="entries">${f.entries
      .map((e) => {
        const tag = e.change === "added" ? `Entry ${e.position}` : e.change === "removed" ? "Entry removed" : `Entry changed (${e.fieldsChanged.join(", ")})`;
        const timing = e.timing === "after_previous_cutoff" ? "dated after the previous cutoff" : e.timing === "unknown" ? "undated" : "dated on or before the previous cutoff";
        const src = e.sourceIsNew ? " · source added in this comparison" : "";
        return `<li><span class="etag ${e.change}">${esc(tag)}</span> <span class="muted">${esc(timing + src)}</span>${e.before !== null ? `<div class="before">Before: ${valueHtml(e.before)}</div>` : ""}${e.after !== null ? `<div class="after">After: ${valueHtml(e.after)}</div>` : ""}</li>`;
      })
      .join("")}</ol>`;
  } else if (f.members) {
    body = `${f.members.added.length ? `<div class="after">Added: ${valueHtml(f.members.added)}</div>` : ""}${f.members.removed.length ? `<div class="before">Removed: ${valueHtml(f.members.removed)}</div>` : ""}`;
  } else {
    body = `<div class="before">Before: ${valueHtml(f.before)}</div><div class="after">After: ${valueHtml(f.after)}</div>`;
  }
  return `<li class="facet"><div class="facet-head"><code>${esc(f.path)}</code> ${flag} <span class="muted">${esc(f.explanation)}</span></div>${body}</li>`;
}

function sourcesHtml(sources: SourceRef[]): string {
  if (!sources.length) return "";
  return `<h5>Sources</h5><ul class="sources">${sources
    .map((s) => {
      const url = safeUrl(s.url);
      const title = esc(s.title ?? s.id);
      const loc = s.locators.filter((l) => l.locator || l.supports.length);
      return `<li><div>${url ? `<a href="${esc(url)}" rel="noreferrer">${title}</a>` : title} ${s.newInComparison ? badge("Added in this comparison", "new") : ""}${s.removedInComparison ? badge("Removed", "r-high") : ""}</div>
<div class="muted"><code>${esc(s.id)}</code> · ${esc(s.publisher ?? "publisher not stated")} · published ${esc(s.datePublished ? fmtDate(s.datePublished) : "date not stated")} · SMPT accessed ${esc(s.dateAccessed ? fmtDate(s.dateAccessed) : "not stated")}</div>
${loc.length ? `<ul class="loc">${loc.map((l) => `<li>${l.locator ? `Locator: ${esc(l.locator)}` : "No locator"}${l.supports.length ? ` · supports ${esc(l.supports.join(", "))}` : ""}${l.level ? ` · ${esc(l.level)}` : ""}</li>`).join("")}</ul>` : ""}</li>`;
    })
    .join("")}</ul>`;
}

function stateHtml(r: RecordChange, diff: CorpusDiff): string {
  const s = r.state;
  const rows: [string, string | null][] = [];
  if (s) {
    rows.push([`Older revision, read on ${fmtDate(s.before?.clock)}`, s.before?.text ?? null]);
    rows.push([`Newer revision, read on ${fmtDate(s.after?.clock)}`, s.after?.text ?? null]);
    if (r.change !== "added" && s.oldRecordOnNewClock && s.oldRecordOnNewClock.key !== s.after?.key)
      rows.push([`Older record read on the newer date (${fmtDate(s.oldRecordOnNewClock.clock)})`, s.oldRecordOnNewClock.text]);
    if (r.change === "added" && s.newRecordOnOldClock)
      rows.push([`This record read on the older date (${fmtDate(s.newRecordOnOldClock.clock)})`, s.newRecordOnOldClock.text]);
  }
  if (r.published) {
    rows.push([`Shown as current by ${diff.from.revision.short}'s export`, r.published.before]);
    rows.push([`Shown as current by ${diff.to.revision.short}'s export`, r.published.after]);
  }
  if (!rows.length) return "";
  const cause = s && s.cause !== "none"
    ? `<p class="muted">Cause of the status change: ${esc({ clock: "the date moved past a recorded date", data: "the record changed", clock_and_data: "both the record and the date changed", related_record: "a related record (its source) changed", none: "" }[s.cause])}.</p>`
    : "";
  return `<h5>Status</h5><table class="state"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${v === null ? `<span class="none">not in this revision</span>` : esc(v)}</td></tr>`).join("")}</tbody></table>${cause}`;
}

function recordHtml(r: RecordChange, diff: CorpusDiff): string {
  const changeText = { added: "Added", removed: "Removed", modified: "Changed", status_by_clock: "Status moved with the date" }[r.change];
  const tone = { added: "new", removed: "r-high", modified: "chg", status_by_clock: "clk" }[r.change];
  const steps = r.steps && (r.steps.dataChangedIn.length || r.steps.stateChangedIn.length)
    ? `<p class="muted">Record changed in ${esc(r.steps.dataChangedIn.join(", ") || "no step")}${r.steps.stateChangedIn.length ? `; status reading changed in ${esc(r.steps.stateChangedIn.join(", "))}` : ""}.</p>`
    : "";
  const timing = r.timing
    ? `<p class="muted">Timing: ${esc(r.timing === "after_previous_cutoff" ? "after the previous cutoff" : r.timing === "unknown" ? "not established" : "on or before the previous cutoff")} (${esc(r.timingBasis)}).</p>`
    : "";
  const reasons = r.reviewReasons.length ? `<ul class="reasons">${r.reviewReasons.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  const fields = r.facets.length ? `<h5>Fields</h5><ul class="facets">${r.facets.map(facetHtml).join("")}</ul>` : "";
  const full = r.record !== null && isObj(r.record)
    ? `<details class="full"><summary>All fields of the ${r.change === "removed" ? "removed" : "added"} record</summary>${valueHtml(r.record)}</details>`
    : "";
  return `<details class="record" id="rec-${esc(r.key.replace(/[^A-Za-z0-9_-]/g, "-"))}"><summary><span class="rec-title">${badge(changeText, tone)} ${esc(r.label)}</span><span class="rec-meta"><code>${esc(r.id)}</code> · ${esc(COLLECTION_LABEL[r.collection].one)}${r.context ? ` · ${esc(r.context)}` : ""}</span></summary>
<div class="rec-body">${timing}${steps}${reasons}${stateHtml(r, diff)}${fields}${sourcesHtml(r.sources)}${full}</div></details>`;
}

function itemHtml(it: ReviewItem, diff: CorpusDiff, byKey: Map<string, RecordChange>): string {
  const kindTone = { new_development: "world", status_by_clock: "clk", newly_catalogued: "cat", timing_unknown: "r-high", correction: "r-high", removal: "r-high", wording: "chg", metadata: "muted-b" }[it.kind];
  const review = it.review && it.review !== "low" ? badge(REVIEW_TEXT[it.review], `r-${it.review}`) : "";
  const world = it.dates.filter((d) => d.clock === "world");
  const corpus = it.dates.filter((d) => d.clock === "corpus");
  const dates = `<dl class="dates">${world.map((d) => `<div class="d world"><dt>${esc(d.label)}</dt><dd>${esc(/^\d{4}-\d{2}-\d{2}$/.test(d.value) ? fmtDate(d.value) : d.value)}</dd></div>`).join("")}${corpus.map((d) => `<div class="d corpus"><dt>${esc(d.label)}</dt><dd>${esc(d.value)}</dd></div>`).join("")}</dl>`;
  const recs = it.recordKeys.map((k) => byKey.get(k)!).filter(Boolean);
  const groups = new Map<string, RecordChange[]>();
  for (const r of recs) {
    const g = `${r.change === "modified" ? "Changed" : r.change === "added" ? "Added" : r.change === "removed" ? "Removed" : "Status moved"}: ${COLLECTION_LABEL[r.collection].many}`;
    groups.set(g, [...(groups.get(g) ?? []), r]);
  }
  const linked = new Set([...it.lede.join(" ").matchAll(/\(item (\d+)\)/g)].map((m) => Number(m[1])));
  const refs = it.crossRefs.filter((x) => !linked.has(x.number));
  const xrefs = refs.length ? `<ul class="xrefs">${refs.map((x) => `<li><a href="#item-${x.number}">Item ${x.number}</a>: ${esc(x.text)}</li>`).join("")}</ul>` : "";
  const inverse = it.inverseLinks.length ? `<p class="muted">Inverse links updated to point here: ${esc(it.inverseLinks.map((l) => l.label).join("; "))}.</p>` : "";
  const reasons = it.reviewReasons.length
    ? `<details class="why"><summary>${esc(plural(it.reviewReasons.length, "review note", "review notes"))}</summary><ul class="reasons">${it.reviewReasons.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>`
    : "";
  return `<article class="item" id="item-${it.number}"><div class="face"><div class="kick"><span class="num">${it.number}</span>${badge(ITEM_KIND_LABEL[it.kind], kindTone)}${review}</div>
<h3>${esc(it.headline)}</h3>${dates}<ul class="lede">${it.lede.map((l) => `<li>${esc(l).replace(/\(item (\d+)\)/g, '(<a href="#item-$1">item $1</a>)')}</li>`).join("")}</ul>${xrefs}${inverse}</div>
<details class="records"><summary>Records and sources (${esc(plural(recs.length, "record", "records"))})</summary>${reasons}${[...groups.entries()].map(([g, rs]) => `<h4>${esc(g)} (${rs.length})</h4>${rs.map((r) => recordHtml(r, diff)).join("")}`).join("")}</details></article>`;
}

const CSS = `
:root{--bg:#f6f5f1;--surface:#fbfaf7;--plate:#fdfdfb;--border:#dbd8cf;--strong:#b5b1a5;--fg:#1b1e21;--muted:#555b61;--accent:#1f5c4d;--hem:#9a3324;--ochre:#9a6a12;--ins:#dcebe4;--del:#f3dcd7;--clk:#4a5a78;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#15181b;--surface:#1c2024;--plate:#20252a;--border:#343a40;--strong:#4b535b;--fg:#e8e6e1;--muted:#a3a9ae;--accent:#6fbfa6;--hem:#e08f7f;--ochre:#d9b25e;--ins:#1f3b31;--del:#47261f;--clk:#9fb2d6;color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 Archivo,"Helvetica Neue",Arial,system-ui,sans-serif;overflow-wrap:anywhere}
main{max-width:1060px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:1.7rem;line-height:1.2;margin:.2em 0}h2{font-size:1.2rem;margin:2.2em 0 .6em;padding-top:.6em;border-top:2px solid var(--fg)}
h3{font-size:1.08rem;line-height:1.35;margin:.4em 0}h4{font-size:.85rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:1.2em 0 .4em}h5{font-size:.85rem;margin:1em 0 .3em}
a{color:var(--accent)}a:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
code{font:12.5px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--plate);border:1px solid var(--border);border-radius:3px;padding:0 3px}
.muted{color:var(--muted)}.none{color:var(--muted);font-style:italic}.note{display:block;color:var(--muted);font-size:.9em}
.eyebrow{font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.revs{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}.rev{background:var(--surface);border:1px solid var(--border);padding:10px 12px;border-radius:4px}
.rev b{font-size:1.05rem}
.tablewrap{overflow-x:auto;max-width:100%}table{border-collapse:collapse;width:100%;font-size:.92rem}th,td{text-align:left;vertical-align:top;padding:6px 8px;border-bottom:1px solid var(--border)}thead th{font-size:.8rem;color:var(--muted);font-weight:600}
.summary{font-size:1.05rem;background:var(--surface);border-left:3px solid var(--accent);padding:10px 14px;margin:14px 0}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.badge{display:inline-block;font-size:.72rem;font-weight:600;letter-spacing:.02em;padding:1px 7px;border-radius:10px;border:1px solid currentColor;white-space:nowrap;vertical-align:1px}
.world{color:var(--accent)}.cat{color:var(--ochre)}.clk{color:var(--clk)}.chg{color:var(--muted)}.new{color:var(--accent)}.ok{color:var(--accent)}.muted-b{color:var(--muted)}.r-high{color:var(--hem)}.r-standard{color:var(--ochre)}.r-low{color:var(--muted)}
.warn{border:1px solid var(--ochre);background:var(--surface);padding:8px 12px;border-radius:4px;margin:6px 0}
.item{background:var(--surface);border:1px solid var(--border);border-radius:5px;margin:12px 0;overflow:hidden}.face{padding:12px 16px 8px}
.kick{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.num{font-weight:700;font-size:.9rem;min-width:1.6em;height:1.6em;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--strong);border-radius:50%}
.dates{display:flex;flex-wrap:wrap;gap:6px 18px;margin:6px 0 4px}.dates .d{display:flex;gap:6px;font-size:.88rem}.dates dt{color:var(--muted)}.dates dd{margin:0;font-weight:600}.dates .corpus dd{font-weight:500}.dates .corpus dt::before{content:"SMPT · "}
.lede{margin:6px 0;padding-left:1.1em}.lede li{margin:.2em 0}.xrefs{margin:4px 0;padding-left:1.1em;font-size:.92rem}
details>summary{cursor:pointer}details.records>summary{padding:8px 16px;border-top:1px solid var(--border);font-weight:600;font-size:.92rem;color:var(--accent)}
details.records[open]>summary{background:var(--plate)}details.records>:not(summary){margin-left:16px;margin-right:16px}details.records{padding-bottom:6px}
.record{border:1px solid var(--border);border-radius:4px;margin:6px 0;background:var(--plate)}.record>summary{padding:7px 10px;display:flex;flex-direction:column;gap:2px}
.rec-meta{font-size:.82rem;color:var(--muted)}.rec-body{padding:2px 12px 10px}
.facets,.sources,.entries,.reasons,.vals,.loc{padding-left:1.1em;margin:.3em 0}.facet{margin:.5em 0}.facet-head{margin-bottom:2px}
.before{border-left:3px solid var(--del);padding-left:8px;margin:2px 0}.after{border-left:3px solid var(--ins);padding-left:8px;margin:2px 0}
.textdiff{background:var(--bg);border:1px solid var(--border);padding:6px 8px;border-radius:3px}ins{background:var(--ins);text-decoration:none}del{background:var(--del)}
.etag{font-weight:600;font-size:.85rem}.etag.removed,.etag.modified{color:var(--hem)}
table.state th{width:42%;font-weight:500;color:var(--muted)}
dl.kv{display:grid;grid-template-columns:minmax(90px,max-content) 1fr;gap:2px 10px;margin:.3em 0}dl.kv dt{color:var(--muted);font-size:.85rem}dl.kv dd{margin:0}
.full>summary{font-size:.88rem;color:var(--muted);margin-top:8px}.why>summary{font-size:.88rem;color:var(--ochre);margin:6px 0}
.empty{font-size:1.15rem;padding:18px;border:2px solid var(--accent);border-radius:6px;background:var(--surface)}
.step{border-left:2px solid var(--strong);padding:4px 0 8px 12px;margin-left:4px}.step.quiet{opacity:.75}
@media (max-width:640px){.revs{grid-template-columns:1fr}h1{font-size:1.35rem}table.state th{width:auto}table.state th,table.state td{display:block;border:0;padding:2px 0}table.state tr{display:block;border-bottom:1px solid var(--border);padding:4px 0}dl.kv{grid-template-columns:1fr}}
`;

export function renderHtml(diff: CorpusDiff): string {
  const byKey = new Map(diff.records.map((r) => [r.key, r]));
  const rev = (label: string, s: CorpusDiff["from"]) =>
    `<div class="rev"><div class="eyebrow">${esc(label)}</div><b><code>${esc(s.revision.short)}</code></b>${s.revision.pullRequest ? ` · #${esc(s.revision.pullRequest)}` : ""}<div>${esc(s.revision.subject)}</div><div class="muted">Committed ${esc(fmtDate(s.revision.commitDate.slice(0, 10)))} · curated cutoff ${esc(fmtDate(s.clocks.lastUpdated))}</div></div>`;
  const clockRows = diff.clocks.rows
    .map((r) => {
      const show = (v: string | null) => (v === null ? `<span class="none">not defined</span>` : esc(/^\d{4}-\d{2}-\d{2}$/.test(v) ? fmtDate(v) : v));
      return `<tr><th scope="row">${esc(r.label)}</th><td>${show(r.before)}</td><td>${show(r.after)}</td><td class="muted">${esc(r.note ?? (r.before === r.after ? "Unchanged" : "Changed"))}</td></tr>`;
    })
    .join("");
  const kinds = (Object.keys(diff.summary.itemCounts) as (keyof typeof diff.summary.itemCounts)[]).filter((k) => diff.summary.itemCounts[k]);
  const world = diff.items.filter((i) => i.section === "world");
  const corpus = diff.items.filter((i) => i.section === "corpus");
  const counts = diff.counts
    .map((c) => `<tr><th scope="row">${esc(COLLECTION_LABEL[c.collection].many)}</th><td>${c.before}</td><td>${c.after}</td><td>${c.added || ""}</td><td>${c.modified || ""}</td><td>${c.removed || ""}</td><td>${c.statusByClock || ""}</td></tr>`)
    .join("");
  const steps = diff.steps.available
    ? `<p class="muted">${esc(diff.steps.note)}</p>${diff.steps.revisions
        .map((s) => `<div class="step${s.corpusChanged || s.clocksChanged ? "" : " quiet"}"><div><code>${esc(s.revision.short)}</code>${s.revision.pullRequest ? ` · #${esc(s.revision.pullRequest)}` : ""} · ${esc(fmtDate(s.revision.commitDate.slice(0, 10)))} · ${esc(s.revision.subject)}</div>
<div class="muted">Cutoff ${esc(fmtDate(s.clocks.lastUpdated))} · legal-status date ${esc(s.clocks.legalStatusAsOf ? fmtDate(s.clocks.legalStatusAsOf) : "not defined")} · ${s.corpusChanged || s.clocksChanged ? esc(`${s.counts.added} added, ${s.counts.modified} changed, ${s.counts.removed} removed, ${s.counts.statusByClock} status moved with the date${s.clocksChanged ? "; clocks moved" : ""}`) : "touched corpus input files; nothing published changed"}</div>
${s.items.length ? `<ul class="lede">${s.items.map((i) => `<li>${badge(ITEM_KIND_LABEL[i.kind], "chg")} ${esc(i.headline)}</li>`).join("")}</ul>` : ""}</div>`)
        .join("")}`
    : `<p class="muted">${esc(diff.steps.note)}</p>`;
  const integrity = diff.crossChecks.integrity;
  const cross = `
<h3>Snapshot integrity</h3><p>${integrity.every((c) => c.ok) ? `All ${integrity.length} checks passed: each revision's published records equal that revision's seed files.` : "Some checks failed."}</p>
<p class="muted">${esc(diff.environmentNote)}</p><details><summary>All checks</summary><div class="tablewrap"><table><thead><tr><th>Side</th><th>Check</th><th>Result</th></tr></thead><tbody>${integrity.map((c) => `<tr><td>${esc(c.side)}</td><td>${esc(c.name)}</td><td>${c.ok ? "OK" : "FAILED"} · ${esc(c.detail)}</td></tr>`).join("")}</tbody></table></div></details>
<h3>Status rules</h3><ul>${diff.crossChecks.publishedRule.map((r) => `<li>${esc(r.side === "from" ? diff.from.revision.short : diff.to.revision.short)}: export showed the ${esc(r.rule === "last_recorded_entry" ? "last recorded entry" : r.rule === "in_effect_on_legal_status_date" ? "entry in effect on the legal-status date" : "(not captured)")}; it matches the as-of reading for ${r.rowsCompared - r.mismatches.length} of ${r.rowsCompared} control clauses.${r.mismatches.length ? `<ul>${r.mismatches.map((m) => `<li><code>${esc(m.id)}</code>: published ${esc(m.published)}; as of ${esc(m.asOf)}</li>`).join("")}</ul>` : ""}</li>`).join("")}
${diff.crossChecks.financingRule.map((r) => `<li>${esc(r.side === "from" ? diff.from.revision.short : diff.to.revision.short)}: current financial status matches the status evidenced by the cutoff for ${r.rowsCompared - r.mismatches.length} of ${r.rowsCompared} financing rows.${r.mismatches.length ? `<ul>${r.mismatches.map((m) => `<li><code>${esc(m.id)}</code>: published ${esc(m.published)}; as of ${esc(m.asOf)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ul>
<h3>Published derived summaries</h3><p>${esc(diff.crossChecks.summaries.note)} ${diff.crossChecks.summaries.changedPaths ? esc(`${diff.crossChecks.summaries.changedPaths} figures changed.`) : ""}</p>
${diff.crossChecks.summaries.shown.length ? `<details><summary>Changed figures${diff.crossChecks.summaries.changedPaths > diff.crossChecks.summaries.shown.length ? ` (first ${diff.crossChecks.summaries.shown.length})` : ""}</summary><div class="tablewrap"><table><thead><tr><th>Path</th><th>Before</th><th>After</th></tr></thead><tbody>${diff.crossChecks.summaries.shown.map((p) => `<tr><td><code>${esc(p.path)}</code></td><td>${esc(JSON.stringify(p.before))}</td><td>${esc(JSON.stringify(p.after))}</td></tr>`).join("")}</tbody></table></div></details>` : ""}
<h3>Not compared</h3>${diff.notCompared.length ? `<ul>${diff.notCompared.map((n) => `<li><strong>${esc(n.area)}</strong>: ${esc(plural(n.files, "file changed", "files changed"))}. ${esc(n.reason)}</li>`).join("")}</ul>` : `<p>No files outside the compared corpus changed.</p>`}
<h3>Formatting ignored</h3><p>${diff.formattingOnly.length ? esc(`${plural(diff.formattingOnly.length, "record differs", "records differ")} only in key order, set order or null versus absent fields.`) : "No record differs only in formatting."}</p>
${diff.formattingOnly.length ? `<details><summary>Records</summary><ul>${diff.formattingOnly.map((f) => `<li><code>${esc(f.key)}</code> · ${esc(f.kind.replace(/_/g, " "))}</li>`).join("")}</ul></details>` : ""}`;

  const section = (title: string, intro: string, items: ReviewItem[], none: string) =>
    `<section><h2>${esc(title)}</h2><p class="muted">${esc(intro)}</p>${items.length ? items.map((i) => itemHtml(i, diff, byKey)).join("") : `<p>${esc(none)}</p>`}</section>`;

  const body = diff.records.length === 0
    ? `<p class="empty"><strong>Nothing to review in the corpus.</strong> Files that changed outside the compared records are listed under Not compared, so an empty result does not mean the revisions are identical.</p>`
    : `${section("1 · What changed in policy, financing or industrial evidence", "Instruments, statuses and milestones dated after the previous cutoff, and statuses that moved only because the cutoff passed a recorded date. World dates are on each card; SMPT's own dates are marked SMPT.", world, "No change in the world is recorded between these revisions.")}
${section("2 · What SMPT added or corrected about earlier events", "Earlier instruments newly catalogued, corrections, removals and wording revisions to existing records.", corpus, "No earlier record was added or corrected.")}`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,">
<title>Corpus comparison ${esc(diff.from.revision.short)} → ${esc(diff.to.revision.short)}</title>
<meta name="description" content="SMPT release review: what changed between two pinned corpus revisions">
<style>${CSS}</style></head>
<body><main>
<p class="eyebrow">SMPT release review · local, read-only · ${esc(diff.schemaVersion)}</p>
<h1>Corpus comparison: ${esc(fmtDate(diff.from.clocks.lastUpdated))} → ${esc(fmtDate(diff.to.clocks.lastUpdated))}</h1>
<div class="revs">${rev("Older revision", diff.from)}${rev("Newer revision", diff.to)}</div>
<p class="summary">${esc(diff.summary.sentence)}</p>
${kinds.length ? `<div class="chips">${kinds.map((k) => badge(`${diff.summary.itemCounts[k]} · ${ITEM_KIND_LABEL[k]}`, "chg")).join("")}</div>` : ""}
${diff.clocks.warnings.map((w) => `<p class="warn">${esc(w)}</p>`).join("")}
<h2>Corpus clocks</h2>
<p class="muted">SMPT's own dates for each revision. They are separate from the issue, effective and occurrence dates on each item.</p>
<div class="tablewrap"><table><thead><tr><th>Clock</th><th>${esc(diff.from.revision.short)}</th><th>${esc(diff.to.revision.short)}</th><th>Note</th></tr></thead><tbody>${clockRows}</tbody></table></div>
${body}
<section><h2>3 · Revisions between the two snapshots</h2>${steps}</section>
<section><h2>4 · Coverage and cross-checks</h2>
<div class="tablewrap"><table><thead><tr><th>Collection</th><th>${esc(diff.from.revision.short)}</th><th>${esc(diff.to.revision.short)}</th><th>Added</th><th>Changed</th><th>Removed</th><th>Status moved with the date</th></tr></thead><tbody>${counts}</tbody></table></div>
${cross}</section>
</main></body></html>
`;
}
