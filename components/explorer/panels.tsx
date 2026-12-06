"use client";

import { useMemo, useState } from "react";
import { describe, summarize } from "@/lib/explorer/describe";
import { EVIDENCE_CLASS_LABELS, isContextType, nodeTypeLabel, relationshipPhrase, typeOfKey, type ConnectionGroup, type Trail } from "@/lib/explorer/graph";
import type { Bundle } from "@/lib/explorer/load";
import { normalize } from "@/lib/explorer/search";
import { ACTION_HINTS, edgeView } from "@/lib/explorer/sheet";
import type { ClassFilter } from "@/lib/explorer/url";
import { formatDate } from "@/lib/format";

const num = (n: number) => n.toLocaleString("en-US");
const GROUP_FOLD = 10;

/** The mark that separates the two evidence classes everywhere: solid malachite, or a broken grey rule. */
export function ClassMark({ evidenceClass }: { evidenceClass: string }) {
  return <span className="ex-class-mark" data-class={evidenceClass} aria-hidden="true" />;
}

/* ------------------------------------------------------------------------------------------------------------
 * Record
 * ---------------------------------------------------------------------------------------------------------- */

export function RecordPanel({ bundle, recordKey, onOpen }: { bundle: Bundle; recordKey: string; onOpen: (key: string) => void }) {
  const d = useMemo(() => describe(bundle, recordKey), [bundle, recordKey]);
  const type = typeOfKey(recordKey);
  const node = bundle.index.nodes.get(recordKey);
  return (
    <article className="ex-record" aria-labelledby="ex-record-title">
      <p className="ex-record-kicker">
        <span className="ex-type">{nodeTypeLabel(type)}</span>
        {isContextType(type) ? <span className="ex-context-tag">Context record</span> : null}
        <span className="mono-id">{node?.id}</span>
      </p>
      <h2 id="ex-record-title" className="ex-record-title" tabIndex={-1}>
        {d.title}
      </h2>
      {d.subtitle ? <p className="ex-record-sub">{d.subtitle}</p> : null}
      <a className="ex-jump" href="#ex-connections">
        Relationships of this record
      </a>
      {d.quote ? (
        <figure className="ex-quote">
          <blockquote lang={d.quote.lang}>{d.quote.original}</blockquote>
          {d.quote.en !== d.quote.original ? <p className="ex-quote-en">{d.quote.en}</p> : null}
          <figcaption>
            {d.quote.attribution}. English: {d.quote.provenance.toLowerCase()}.
          </figcaption>
        </figure>
      ) : null}
      {d.lead ? <p className="ex-lead">{d.lead}</p> : null}
      {d.facts.length ? (
        <dl className="ex-facts">
          {d.facts.map((f, i) => (
            <div key={`${f.label}-${i}`}>
              <dt>{f.label}</dt>
              <dd lang={f.lang} className={f.mono ? "mono-id" : undefined}>
                {f.key ? (
                  <button type="button" className="ex-inline-link" onClick={() => onOpen(f.key as string)}>
                    {f.value}
                  </button>
                ) : (
                  f.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {d.statuses.map((s) => (
        <section key={s.heading} className="ex-status">
          <h3>{s.heading}</h3>
          <p className="ex-muted">{s.reading}</p>
          {s.lines.length ? (
            <ol>
              {s.lines.map((l, i) => (
                <li key={i} data-marked={l.mark ? "yes" : "no"}>
                  <span className="ex-status-date tnum">{l.date ? formatDate(l.date) : "Date not stated"}</span>
                  <span className="ex-status-name">
                    {l.status}
                    {l.until ? <span className="ex-muted"> · until {formatDate(l.until)}</span> : null}
                    {l.mark ? <span className="ex-status-mark">{l.mark}</span> : null}
                  </span>
                  {l.note ? <span className="ex-status-note">{l.note}</span> : null}
                </li>
              ))}
            </ol>
          ) : (
            <p className="ex-muted">No status recorded.</p>
          )}
        </section>
      ))}
      {d.cautions.length ? (
        <ul className="ex-cautions">
          {d.cautions.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      ) : null}
      <p className="ex-record-links">
        {d.page ? (
          <a className="link-quiet" href={d.page}>
            Open the full record
          </a>
        ) : null}
        {d.external ? (
          <a className="link-quiet" href={d.external.href} rel="noopener noreferrer" target="_blank">
            {d.external.label}
          </a>
        ) : null}
        {d.api ? (
          <a className="link-quiet mono-id" href={d.api}>
            {d.api}
          </a>
        ) : null}
        {node?.firstEvidenced ? <span className="ex-muted">Evidence public from {formatDate(node.firstEvidenced.date)}</span> : null}
      </p>
    </article>
  );
}

/* ------------------------------------------------------------------------------------------------------------
 * Connections
 * ---------------------------------------------------------------------------------------------------------- */

export function ConnectionsPanel({
  bundle,
  recordKey,
  groups,
  trail,
  show,
  evidence,
  isContext,
  onShow,
  onFollow,
  onEvidence,
}: {
  bundle: Bundle;
  recordKey: string;
  groups: ConnectionGroup[];
  trail: Trail;
  show: ClassFilter;
  evidence: string | null;
  isContext: boolean;
  onShow: (show: ClassFilter) => void;
  onFollow: (edgeId: string) => void;
  onEvidence: (edgeId: string, opener?: HTMLElement | null) => void;
}) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  const evidenced = groups.reduce((n, g) => n + g.rows.filter((r) => r.edge.evidenceClass === "evidenced_relationship").length, 0);
  const structural = total - evidenced;
  const words = normalize(text).split(/\s+/).filter(Boolean);
  const titles = useMemo(() => {
    const m = new Map<string, { title: string; subtitle: string; text: string }>();
    for (const g of groups) for (const r of g.rows) if (!m.has(r.other)) {
      const s = summarize(bundle, r.other);
      m.set(r.other, { ...s, text: normalize(`${s.title} ${s.subtitle} ${r.other}`) });
    }
    return m;
  }, [bundle, groups]);

  const visible = groups
    .map((g) => ({
      ...g,
      rows: g.rows.filter(
        (r) =>
          (show === "all" || (show === "evidenced") === (r.edge.evidenceClass === "evidenced_relationship")) &&
          words.every((w) => titles.get(r.other)?.text.includes(w)),
      ),
    }))
    .filter((g) => g.rows.length);
  const shown = visible.reduce((n, g) => n + g.rows.length, 0);
  const title = summarize(bundle, recordKey).title;

  const filters: { id: ClassFilter; label: string; n: number }[] = [
    { id: "all", label: "All", n: total },
    { id: "evidenced", label: "Evidenced", n: evidenced },
    { id: "structural", label: "Structural", n: structural },
  ];

  return (
    <section id="ex-connections" className="ex-connections" aria-labelledby="ex-conn-title">
      <div className="ex-conn-head">
        <h2 id="ex-conn-title" className="ex-h2">
          {total ? `${num(total)} recorded ${total === 1 ? "relationship" : "relationships"}` : "No relationship recorded"}
        </h2>
        {total ? (
          <div className="ex-filter" role="group" aria-label="Evidence class">
            {filters.map((f) => (
              <button key={f.id} type="button" aria-pressed={show === f.id} disabled={f.n === 0} onClick={() => onShow(f.id)}>
                {f.id !== "all" ? <ClassMark evidenceClass={f.id === "evidenced" ? "evidenced_relationship" : "structural_reference"} /> : null}
                {f.label} <span className="tnum">{num(f.n)}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {isContext ? (
        <p className="ex-context-note">
          {title} is a context record. {num(total)} records name it, and naming it connects none of them to each other. Choosing a record below starts a trail at that record; the trail does not pass
          through {title}.
        </p>
      ) : null}
      {!total ? (
        <p className="ex-muted">
          No relationship to another record is coded for {title} in this release. That is a statement about the corpus. It is not evidence that no relationship exists.{" "}
          <a className="link-quiet" href="/coverage">
            See coverage
          </a>
          .
        </p>
      ) : null}
      {total > 12 ? (
        <p className="ex-conn-text">
          <label htmlFor="ex-conn-q" className="sr-only">
            Filter these relationships by name
          </label>
          <input id="ex-conn-q" type="search" value={text} onChange={(e) => setText(e.target.value.slice(0, 120))} placeholder="Filter these by name or id" autoComplete="off" spellCheck={false} />
          {shown !== total ? (
            <span className="ex-muted tnum" role="status">
              {num(shown)} of {num(total)}
            </span>
          ) : null}
        </p>
      ) : null}
      {total && !shown ? <p className="ex-muted">No relationship matches the filter.</p> : null}
      {visible.map((g) => {
        const gk = `${g.type}|${g.direction}`;
        const all = open[gk] || words.length > 0 || g.rows.length <= GROUP_FOLD + 2;
        const rows = all ? g.rows : g.rows.slice(0, GROUP_FOLD);
        const cls = g.definition?.evidenceClass ?? g.rows[0].edge.evidenceClass;
        return (
          <section key={gk} className="ex-group" data-class={cls}>
            <header>
              <h3>
                <ClassMark evidenceClass={cls} />
                {relationshipPhrase(g.type, g.direction)}
                <span className="ex-group-count tnum">{num(g.rows.length)}</span>
              </h3>
              <p className="ex-group-meta">
                <span className="ex-class-word">{EVIDENCE_CLASS_LABELS[cls]}</span>
                {isContextType(g.otherType) ? <span> · leads to a context record</span> : null}
              </p>
              {g.definition ? (
                <details className="ex-def">
                  <summary>What this link means</summary>
                  <p>{g.definition.meaning}</p>
                  <p>
                    <strong>It does not mean:</strong> {g.definition.doesNotMean}
                  </p>
                </details>
              ) : null}
            </header>
            <ul>
              {rows.map((r) => {
                const t = titles.get(r.other);
                const onTrail = trail.keys.includes(r.other);
                return (
                  <li key={r.edge.id} data-selected={evidence === r.edge.id ? "yes" : "no"}>
                    <button type="button" className="ex-follow" title={ACTION_HINTS.follow} onClick={() => onFollow(r.edge.id)}>
                      <span className="ex-type">{nodeTypeLabel(typeOfKey(r.other))}</span>
                      <span className="ex-row-title">{t?.title}</span>
                      {t?.subtitle ? <span className="ex-row-sub">{t.subtitle}</span> : null}
                      {onTrail ? <span className="ex-row-sub">Already on the trail. Choosing it cuts the trail back to it.</span> : null}
                    </button>
                    <button type="button" className="ex-evidence-button" aria-pressed={evidence === r.edge.id} title={ACTION_HINTS.evidence} onClick={(e) => onEvidence(r.edge.id, e.currentTarget)}>
                      Inspect evidence
                      <span className="ex-row-sub tnum">
                        {r.edge.citations.length} {r.edge.citations.length === 1 ? "source" : "sources"}
                        {r.edge.evidenceBoundary ? ` · from ${formatDate(r.edge.evidenceBoundary.date)}` : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {!all ? (
              <button type="button" className="ex-text-button ex-more" onClick={() => setOpen((o) => ({ ...o, [gk]: true }))}>
                Show all {num(g.rows.length)}
              </button>
            ) : null}
          </section>
        );
      })}
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------
 * A source record: the relationships that cite it
 * ---------------------------------------------------------------------------------------------------------- */

export function SourceCitedBy({ bundle, sourceKey, onOpenEdge }: { bundle: Bundle; sourceKey: string; onOpenEdge: (edgeId: string) => void }) {
  const edges = bundle.index.citing.get(sourceKey) ?? [];
  const [all, setAll] = useState(false);
  const rows = all ? edges : edges.slice(0, 20);
  return (
    <section id="ex-connections" className="ex-connections" aria-labelledby="ex-conn-title">
      <h2 id="ex-conn-title" className="ex-h2">
        {edges.length ? `Cited for ${num(edges.length)} ${edges.length === 1 ? "relationship" : "relationships"}` : "Cited for no relationship"}
      </h2>
      <p className="ex-context-note">
        A source is a context record with no relationships of its own. It appears in the evidence for the relationships below. Choosing one opens a trail between its two records with the evidence
        shown.
      </p>
      {edges.length ? (
        <ul className="ex-cited">
          {rows.map((e) => (
            <li key={e.id}>
              <button type="button" className="ex-follow" onClick={() => onOpenEdge(e.id)}>
                <span className="ex-type">
                  <ClassMark evidenceClass={e.evidenceClass} />
                  {EVIDENCE_CLASS_LABELS[e.evidenceClass]}
                </span>
                <span className="ex-row-title">{summarize(bundle, e.from).title}</span>
                <span className="ex-row-sub">
                  {relationshipPhrase(e.type, "out")}: {summarize(bundle, e.to).title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ex-muted">The source is cited on a record’s own fields. Open the full record to see where.</p>
      )}
      {!all && edges.length > rows.length ? (
        <button type="button" className="ex-text-button ex-more" onClick={() => setAll(true)}>
          Show all {num(edges.length)}
        </button>
      ) : null}
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------
 * Evidence
 * ---------------------------------------------------------------------------------------------------------- */

export function EvidencePanel({ bundle, edgeId, onClose, onOpenSource }: { bundle: Bundle; edgeId: string | null; onClose: () => void; onOpenSource: (sourceId: string) => void }) {
  const edge = edgeId ? bundle.index.edges.get(edgeId) : null;
  const v = useMemo(() => (edge ? edgeView(bundle, edge) : null), [bundle, edge]);
  if (!edge || !v) {
    return (
      <aside className="ex-evidence" data-open="no" aria-label="Evidence">
        <h2 className="ex-h2">Evidence</h2>
        <p className="ex-muted">Choose Inspect evidence on any relationship to read what it means, what it does not mean, and the sources cited for it.</p>
        <dl className="ex-key">
          <div>
            <dt>
              <ClassMark evidenceClass="evidenced_relationship" />
              Evidenced
            </dt>
            <dd>{bundle.index.doc.rules.evidenceClasses?.evidenced_relationship}</dd>
          </div>
          <div>
            <dt>
              <ClassMark evidenceClass="structural_reference" />
              Structural
            </dt>
            <dd>{bundle.index.doc.rules.evidenceClasses?.structural_reference}</dd>
          </div>
        </dl>
      </aside>
    );
  }
  return (
    <aside className="ex-evidence" data-open="yes" data-class={edge.evidenceClass} aria-labelledby="ex-evidence-title">
      <div className="ex-evidence-head">
        <h2 id="ex-evidence-title" className="ex-h2" tabIndex={-1}>
          Evidence for this relationship
        </h2>
        <button type="button" className="ex-text-button" onClick={onClose}>
          Close
        </button>
      </div>
      <p className="ex-statement">
        <span>{v.fromTitle}</span>
        <span className="ex-statement-rel">
          <ClassMark evidenceClass={edge.evidenceClass} />
          {v.phrase}
        </span>
        <span>{v.toTitle}</span>
      </p>
      <dl className="ex-ev-facts">
        <div>
          <dt>Class</dt>
          <dd>
            <strong>{v.classLabel}.</strong> {v.classRule}
          </dd>
        </div>
        <div>
          <dt>Means</dt>
          <dd>{v.meaning}</dd>
        </div>
        <div>
          <dt>Does not mean</dt>
          <dd>{v.doesNotMean}</dd>
        </div>
        <div>
          <dt>Basis</dt>
          <dd>
            <strong>{v.attestation}.</strong> {v.attestationRule}
          </dd>
        </div>
        <div>
          <dt>Citation scope</dt>
          <dd>
            <strong>{v.granularity}.</strong> {v.granularityRule}
          </dd>
        </div>
        {v.moneyAllocation ? (
          <div>
            <dt>Money</dt>
            <dd>{v.moneyAllocation}</dd>
          </div>
        ) : null}
        <div>
          <dt>Evidence date</dt>
          <dd>
            {v.boundary ? <strong>Public from {formatDate(v.boundary)}.</strong> : <strong>No publication date is stated on the cited sources.</strong>} {v.boundaryRule}
          </dd>
        </div>
        <div>
          <dt>Validity</dt>
          <dd>No validity period is stated, and no causal effect is asserted.</dd>
        </div>
      </dl>
      <h3 className="ex-h3">
        {v.citations.length} cited {v.citations.length === 1 ? "source" : "sources"}
      </h3>
      {v.citations.length ? (
        <ol className="ex-citations">
          {v.citations.map((c, i) => (
            <li key={`${c.sourceId}-${i}`}>
              <p className="ex-cite-title">{c.title}</p>
              <p className="ex-row-sub">
                {[c.publisher, c.published ? `published ${formatDate(c.published)}` : "publication date not stated", c.accessed ? `accessed ${formatDate(c.accessed)}` : null].filter(Boolean).join(" · ")}
              </p>
              {c.locator ? <p className="ex-row-sub">Where in the source: {c.locator}</p> : null}
              <p className="ex-cite-links">
                {c.url ? (
                  <a className="link-quiet" href={c.url} rel="noopener noreferrer" target="_blank">
                    Open the source
                  </a>
                ) : null}
                <a className="link-quiet" href={`/sources/${c.sourceId}`}>
                  Source record
                </a>
                <button type="button" className="ex-inline-link" onClick={() => onOpenSource(c.sourceId)}>
                  What else cites it
                </button>
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="ex-cautions-line">No source is cited for this relationship. Treat it as unsupported and report it.</p>
      )}
      <p className="ex-fingerprint mono-id" title="Relationship fingerprint">
        {edge.fingerprint}
      </p>
    </aside>
  );
}
