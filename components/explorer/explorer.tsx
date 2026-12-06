"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  connectionGroups,
  currentKey,
  isContextType,
  nodeTypeLabel,
  startTrail,
  stepTrail,
  truncateTrail,
  typeOfKey,
  type Trail,
} from "@/lib/explorer/graph";
import { ExplorerLoadError, loadBundle, type Bundle } from "@/lib/explorer/load";
import { buildSearchEntries, searchEntries, type SearchEntry } from "@/lib/explorer/search";
import { EXAMPLES, resolveKeys } from "@/lib/explorer/sheet";
import { EMPTY_STATE, EXPLORER_PATH, queryToState, stateToHref, type ClassFilter, type ExplorerState } from "@/lib/explorer/url";
import { canHash, verifyBundle, type IntegrityResult } from "@/lib/explorer/verify";
import { formatDate } from "@/lib/format";
import { ConnectionsPanel, EvidencePanel, RecordPanel, SourceCitedBy } from "./panels";
import { TrailColumn, TrailSheet } from "./trail";

type Load = { s: "loading" } | { s: "error"; message: string; url: string | null } | { s: "ready"; bundle: Bundle; entries: SearchEntry[]; titles: Map<string, SearchEntry> };
type Integrity = { s: "checking" } | { s: "unavailable" } | { s: "done"; result: IntegrityResult; ms: number };

const num = (n: number) => n.toLocaleString("en-US");

export function Explorer() {
  const [load, setLoad] = useState<Load>({ s: "loading" });
  const [integrity, setIntegrity] = useState<Integrity>({ s: "checking" });
  const [st, setSt] = useState<ExplorerState>(EMPTY_STATE);
  const [notices, setNotices] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [attempt, setAttempt] = useState(0);
  const focusNext = useRef<string | null>(null);
  const evidenceOpener = useRef<HTMLElement | null>(null);

  // Load the public files, then check them.
  useEffect(() => {
    let live = true;
    loadBundle()
      .then((bundle) => {
        if (!live) return;
        const entries = buildSearchEntries(bundle);
        setLoad({ s: "ready", bundle, entries, titles: new Map(entries.map((e) => [e.key, e])) });
        const parsed = queryToState(bundle.index, window.location.search);
        setSt(parsed.state);
        const n = [...parsed.problems];
        if (parsed.releaseMismatch) {
          n.push(
            `This link was made on corpus ${parsed.releaseMismatch}. The Explorer reads the current release, ${bundle.index.doc.corpus.version}, and does not reconstruct an archived one, so a record or a link may read differently now.`,
          );
        }
        setNotices(n);
        if (!canHash()) {
          setIntegrity({ s: "unavailable" });
          return;
        }
        const t0 = performance.now();
        // After first paint: the check hashes every record and relationship.
        window.setTimeout(() => {
          verifyBundle(bundle.index.doc, bundle.recordIndex, bundle.records)
            .then((result) => live && setIntegrity({ s: "done", result, ms: Math.round(performance.now() - t0) }))
            .catch(() => live && setIntegrity({ s: "unavailable" }));
        }, 0);
      })
      .catch((err: unknown) => {
        if (!live) return;
        const e = err instanceof ExplorerLoadError ? err : null;
        setLoad({ s: "error", message: e?.message ?? "The public data files could not be read.", url: e?.url ?? null });
      });
    return () => {
      live = false;
    };
  }, [attempt]);

  const bundle = load.s === "ready" ? load.bundle : null;

  // Back and forward restore the investigation from the URL.
  useEffect(() => {
    if (!bundle) return;
    const onPop = () => {
      const parsed = queryToState(bundle.index, window.location.search);
      setSt(parsed.state);
      setNotices(parsed.problems);
      setQuery("");
      setTypeFilter(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [bundle]);

  // Focus follows a step, so a keyboard reader lands on what changed.
  useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    focusNext.current = null;
    document.getElementById(id)?.focus({ preventScroll: false });
  });

  const go = useCallback(
    (next: ExplorerState, mode: "push" | "replace", focus: string | null = null, say = "") => {
      if (!bundle) return;
      setSt(next);
      const href = stateToHref(bundle.index, next);
      if (mode === "push") window.history.pushState(null, "", href);
      else window.history.replaceState(null, "", href);
      focusNext.current = focus;
      if (say) setAnnouncement(say);
    },
    [bundle],
  );

  const title = useCallback((key: string) => (load.s === "ready" ? (load.titles.get(key)?.title ?? key) : key), [load]);

  const openRecord = useCallback(
    (key: string, via: string | null = null) => {
      setQuery("");
      setTypeFilter(null);
      setNotices([]);
      go({ trail: startTrail(key, via), evidence: null, show: "all", view: "explore" }, "push", "ex-record-title", `Opened ${title(key)}. New trail.`);
    },
    [go, title],
  );

  const follow = useCallback(
    (edgeId: string) => {
      if (!bundle) return;
      const next = stepTrail(bundle.index, st.trail, edgeId);
      if (!next) return;
      const here = currentKey(next);
      setNotices([]);
      go({ trail: next, evidence: edgeId, show: "all", view: "explore" }, "push", "ex-record-title", `Now at ${here ? title(here) : ""}. ${next.hops.length} ${next.hops.length === 1 ? "step" : "steps"} on the trail.`);
    },
    [bundle, go, st.trail, title],
  );

  const openTrail = useCallback(
    (trail: Trail, evidence: string | null = null) => {
      setQuery("");
      setTypeFilter(null);
      setNotices([]);
      go({ trail, evidence, show: "all", view: "explore" }, "push", "ex-record-title", `Opened a trail of ${trail.hops.length} steps.`);
    },
    [go],
  );

  const showEvidence = useCallback(
    (edgeId: string | null, opener?: HTMLElement | null) => {
      if (edgeId) evidenceOpener.current = opener ?? (document.activeElement as HTMLElement | null);
      go({ ...st, evidence: edgeId }, "replace", edgeId ? "ex-evidence-title" : null, edgeId ? "Evidence opened." : "Evidence closed.");
      if (!edgeId) evidenceOpener.current?.focus();
    },
    [go, st],
  );

  // Escape closes the evidence panel where it overlays the page.
  useEffect(() => {
    if (!st.evidence) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && window.matchMedia("(max-width: 68.74rem)").matches) showEvidence(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [st.evidence, showEvidence]);

  const results = useMemo(() => {
    if (load.s !== "ready") return null;
    const q = query.trim();
    if (!q && !typeFilter) return null;
    if (!q && typeFilter) {
      const rows = load.entries.filter((e) => e.type === typeFilter);
      return { rows, total: rows.length };
    }
    return searchEntries(load.entries, q, typeFilter, 60);
  }, [load, query, typeFilter]);

  if (load.s === "loading") {
    return (
      <div className="ex-root" data-state="loading" aria-busy="true">
        <p className="ex-state" role="status">
          Loading the public record files…
        </p>
      </div>
    );
  }

  if (load.s === "error") {
    return (
      <div className="ex-root" data-state="error">
        <div className="ex-state" role="alert">
          <h2 className="ex-state-title">The Explorer could not load its data</h2>
          <p>{load.message}</p>
          <p>The Explorer reads the same public files as the API. Nothing is shown until they load completely.</p>
          <p className="ex-actions">
            <button type="button" className="research-button" onClick={() => {
                setLoad({ s: "loading" });
                setIntegrity({ s: "checking" });
                setAttempt((n) => n + 1);
              }}>
              Try again
            </button>
            <a className="link-quiet" href="/data">
              Data and API
            </a>
          </p>
        </div>
      </div>
    );
  }

  const b = load.bundle;
  const { corpus } = b.index.doc;

  if (integrity.s === "done" && !integrity.result.ok) {
    return (
      <div className="ex-root" data-state="integrity-failed">
        <div className="ex-state" role="alert">
          <h2 className="ex-state-title">Integrity check failed</h2>
          <p>
            The files this browser received do not match the digests published with corpus {corpus.version}. The Explorer shows nothing from them. A stale cached copy or an interrupted download is the
            usual cause.
          </p>
          <ul className="ex-checks">
            {integrity.result.checks.map((c) => (
              <li key={c.id} data-ok={c.ok}>
                <span>{c.label}</span>
                <span>{c.ok ? "matched" : c.detail}</span>
              </li>
            ))}
          </ul>
          <p className="ex-actions">
            <button type="button" className="research-button" onClick={() => window.location.reload()}>
              Reload
            </button>
            <a className="link-quiet" href="/corrections">
              Report an error
            </a>
          </p>
        </div>
      </div>
    );
  }

  const here = currentKey(st.trail);
  const evidenceEdge = st.evidence ? (b.index.edges.get(st.evidence) ?? null) : null;
  const groups = here ? connectionGroups(b.index, here) : [];
  const shareHref = stateToHref(b.index, st);

  const releaseBar = (
    <div className="ex-bar">
      <p className="ex-release">
        <span className="mono-id">{corpus.version}</span>
        <span>Released {formatDate(corpus.releasedOn)}</span>
        <span>Legal status through {formatDate(corpus.legalStatusAsOf)}.</span>
        <span className="tnum">
          {num(b.index.doc.counts.nodes)} records, {num(b.index.doc.counts.edges)} relationships
        </span>
      </p>
      <details className="ex-integrity" data-state={integrity.s === "done" ? "passed" : integrity.s}>
        <summary>
          <span className="ex-integrity-mark" aria-hidden="true" />
          {integrity.s === "checking" ? "Checking integrity…" : integrity.s === "unavailable" ? "Integrity check not run" : "Integrity check passed"}
        </summary>
        <div className="ex-integrity-body">
          {integrity.s === "done" ? (
            <>
              <p>
                Every digest published with this release was recomputed in this browser, in {num(integrity.ms)} ms. The check confirms that the relationship document, the record lists and the record index
                agree with one another. It does not authenticate the publisher.
              </p>
              <ul className="ex-checks">
                {integrity.result.checks.map((c) => (
                  <li key={c.id} data-ok={c.ok}>
                    <span>{c.label}</span>
                    <span>{c.detail}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : integrity.s === "unavailable" ? (
            <p>This browser context does not expose the hashing interface the check needs (it requires a secure connection). The records are shown as served, unchecked.</p>
          ) : (
            <p>Recomputing every record digest, relationship fingerprint and the graph digest.</p>
          )}
          <p className="mono-id ex-digest">corpus {corpus.corpusDigest}</p>
          <p className="mono-id ex-digest">graph {b.index.doc.graph.graphDigest}</p>
        </div>
      </details>
    </div>
  );

  const search = (
    <form className="ex-search" role="search" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor="ex-q" className="label">
        Find a record
      </label>
      <div className="ex-search-row">
        <input
          id="ex-q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value.slice(0, 256))}
          placeholder="An organization, project, measure, document number or record id"
          autoComplete="off"
          spellCheck={false}
        />
        <label htmlFor="ex-type" className="sr-only">
          Record type
        </label>
        <select id="ex-type" value={typeFilter ?? ""} onChange={(e) => setTypeFilter(e.target.value || null)}>
          <option value="">All record types</option>
          {b.index.doc.nodeTypes.map((t) => (
            <option key={t.type} value={t.type}>
              {nodeTypeLabel(t.type, 2)} ({t.count})
            </option>
          ))}
        </select>
        {results ? (
          <button
            type="button"
            className="ex-text-button"
            onClick={() => {
              setQuery("");
              setTypeFilter(null);
            }}
          >
            Close search
          </button>
        ) : null}
      </div>
    </form>
  );

  const noticeBlock = notices.length ? (
    <div className="ex-notice" role="status">
      <ul>
        {notices.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <button type="button" className="ex-text-button" onClick={() => setNotices([])}>
        Dismiss
      </button>
    </div>
  ) : null;

  const resultsPanel = results ? (
    <section className="ex-results" aria-labelledby="ex-results-title">
      <h2 id="ex-results-title" className="ex-h2">
        {results.total === 0 ? "No record matches" : `${num(results.total)} ${results.total === 1 ? "record" : "records"}`}
        {typeFilter ? <span className="ex-h2-note"> in {nodeTypeLabel(typeFilter, 2).toLowerCase()}</span> : null}
      </h2>
      {results.total === 0 ? (
        <p className="ex-muted">
          Every word must appear in a record’s title, names, document number, quotation or id. Coverage is selective: a record that is absent has not been coded, which says nothing about whether the thing
          exists. <a className="link-quiet" href="/coverage">See coverage</a>.
        </p>
      ) : (
        <>
          <ol className="ex-result-list">
            {results.rows.map((e) => (
              <li key={e.key}>
                <button type="button" onClick={() => openRecord(e.key)}>
                  <span className="ex-type">{nodeTypeLabel(e.type)}</span>
                  <span className="ex-row-title">{e.title}</span>
                  {e.subtitle ? <span className="ex-row-sub">{e.subtitle}</span> : null}
                </button>
              </li>
            ))}
          </ol>
          {results.rows.length < results.total ? <p className="ex-muted">Showing the first {results.rows.length}. Add a word to narrow the list.</p> : null}
        </>
      )}
    </section>
  ) : null;

  const start = (
    <section className="ex-start" aria-labelledby="ex-start-title">
      <h2 id="ex-start-title" className="ex-h2">
        Start from a question
      </h2>
      <ol className="ex-examples">
        {EXAMPLES.map((ex) => {
          const trail = resolveKeys(b.index, ex.keys, ex.via);
          if (!trail) return null;
          const href = stateToHref(b.index, { trail, evidence: null, show: "all", view: "explore" });
          return (
            <li key={ex.id}>
              <a
                href={href}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  openTrail(trail);
                }}
              >
                <span className="ex-type">{ex.kind}</span>
                <span className="ex-row-title">{ex.question}</span>
                <span className="ex-row-sub">
                  {ex.path}. {trail.hops.length} steps.
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      <h2 className="ex-h2 ex-h2-gap">Or start from a record</h2>
      <p className="ex-muted">Search above, or list one type. The counts are records coded in this release.</p>
      <ul className="ex-types">
        {b.index.doc.nodeTypes.map((t) => (
          <li key={t.type}>
            <button type="button" onClick={() => setTypeFilter(t.type)}>
              <span>{nodeTypeLabel(t.type, 2)}</span>
              <span className="tnum">{num(t.count)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );

  const setShow = (show: ClassFilter) => go({ ...st, show }, "replace");

  return (
    <div className="ex-root" data-state="ready" data-view={st.view} data-evidence={evidenceEdge ? "open" : "closed"}>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      {releaseBar}
      {st.view === "sheet" && here ? noticeBlock : null}
      {st.view === "sheet" && here ? (
        <TrailSheet bundle={b} trail={st.trail} href={shareHref} integrity={integrity.s === "done" ? "passed" : integrity.s} onBack={() => go({ ...st, view: "explore" }, "push", "ex-record-title")} />
      ) : (
        <>
          {search}
          {noticeBlock}
          <div className="ex-grid" data-has-trail={here ? "yes" : "no"}>
            {here ? (
              <TrailColumn
                bundle={b}
                trail={st.trail}
                evidence={st.evidence}
                href={shareHref}
                onCut={(i) => go({ trail: truncateTrail(st.trail, i), evidence: null, show: "all", view: "explore" }, "push", "ex-record-title", `Trail cut back to ${title(st.trail.keys[i])}.`)}
                onEvidence={showEvidence}
                onOpenVia={(key) => openRecord(key)}
                onSheet={() => go({ ...st, view: "sheet" }, "push", "ex-sheet-title", "Trail sheet opened.")}
                onReset={() => {
                  setNotices([]);
                  go(EMPTY_STATE, "push", "ex-q", "Trail cleared.");
                }}
              />
            ) : null}
            <div className="ex-main">
              {resultsPanel ??
                (here ? (
                  <>
                    <RecordPanel bundle={b} recordKey={here} onOpen={openRecord} />
                    {typeOfKey(here) === "source" ? (
                      <SourceCitedBy
                        bundle={b}
                        sourceKey={here}
                        onOpenEdge={(edgeId) => {
                          const e = b.index.edges.get(edgeId);
                          if (!e) return;
                          const t = stepTrail(b.index, startTrail(e.from), edgeId);
                          if (t) openTrail(t, edgeId);
                        }}
                      />
                    ) : (
                      <ConnectionsPanel
                        bundle={b}
                        recordKey={here}
                        groups={groups}
                        trail={st.trail}
                        show={st.show}
                        evidence={st.evidence}
                        isContext={isContextType(typeOfKey(here))}
                        onShow={setShow}
                        onFollow={follow}
                        onEvidence={showEvidence}
                      />
                    )}
                  </>
                ) : (
                  start
                ))}
            </div>
            {here && !results ? <EvidencePanel bundle={b} edgeId={evidenceEdge?.id ?? null} onClose={() => showEvidence(null)} onOpenSource={(id) => openRecord(`source:${id}`)} /> : null}
          </div>
        </>
      )}
      <nav className="ex-onward" aria-label="Using this data">
        <a className="link-quiet" href="/coverage">
          Coverage and limits
        </a>
        <a className="link-quiet" href="/data">
          Download the public snapshot
        </a>
        <a className="link-quiet" href="/data/guide">
          API integration guide
        </a>
        <a className="link-quiet" href="/intelligence#licensing">
          Discuss licensing
        </a>
        <a className="link-quiet" href="/corrections">
          Report an error
        </a>
        <a className="link-quiet" href={EXPLORER_PATH} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); setQuery(""); setTypeFilter(null); setNotices([]); go(EMPTY_STATE, "push", "ex-q"); }}>
          New investigation
        </a>
      </nav>
    </div>
  );
}
