"use client";

/**
 * The Intelligence Atlas shell: the field, with search, the evidence trail and the inspector arranged around it.
 *
 * It is a browser client of the public API files and nothing else. Investigation state lives in the URL exactly
 * as it did for the record ledger, so every link made before the atlas still opens.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { FOCUS_COMPACT, FOCUS_WIDE, focusScene, surveyScene, type SceneEdge, type SceneMore, type SceneNode } from "@/lib/explorer/atlas";
import { connectionGroups, currentKey, isContextType, nodeTypeLabel, startTrail, stepTrail, truncateTrail, typeOfKey, type Trail } from "@/lib/explorer/graph";
import { ExplorerLoadError, loadBundle, type Bundle } from "@/lib/explorer/load";
import { buildSearchEntries, searchEntries, type SearchEntry } from "@/lib/explorer/search";
import { EXAMPLES, resolveKeys } from "@/lib/explorer/sheet";
import { EMPTY_STATE, EXPLORER_PATH, queryToState, stateToHref, type ClassFilter, type ExplorerState } from "@/lib/explorer/url";
import { canHash, verifyBundle, type IntegrityResult } from "@/lib/explorer/verify";
import { formatDate } from "@/lib/format";
import { Field } from "./field";
import { ClassMark, ConnectionsPanel, EvidencePanel, RecordPanel, SourceCitedBy } from "./panels";
import { TrailColumn, TrailSheet } from "./trail";

type Load = { s: "loading" } | { s: "error"; message: string; url: string | null } | { s: "ready"; bundle: Bundle; entries: SearchEntry[]; titles: Map<string, SearchEntry> };
type Integrity = { s: "checking" } | { s: "unavailable" } | { s: "done"; result: IntegrityResult; ms: number };
type Tab = "trail" | "record" | "links" | "evidence";

const num = (n: number) => n.toLocaleString("en-US");
const NARROW = "(max-width: 68.74rem)";
const subscribeNarrow = (cb: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const trailId = (t: Trail) => `${t.via ?? ""}|${t.keys.join(">")}`;

const KEY_MARKS: { bed: string; tone: string; items: { label: string; shape: "dot" | "ring" | "diamond" | "square" | "box" | "up" | "down" }[] }[] = [
  { bed: "Policy", tone: "#ece7d8", items: [{ label: "Event", shape: "dot" }, { label: "Control clause", shape: "diamond" }, { label: "Framing claim", shape: "ring" }] },
  { bed: "Capital", tone: "#7fd0b4", items: [{ label: "Commitment", shape: "square" }, { label: "Programme", shape: "box" }] },
  { bed: "Execution", tone: "#e4c074", items: [{ label: "Project", shape: "up" }, { label: "Organization", shape: "ring" }, { label: "Designation", shape: "down" }, { label: "Milestone", shape: "diamond" }] },
];

function Mark({ shape, tone }: { shape: string; tone: string }) {
  const hollow = shape === "ring" || shape === "box";
  const p = { fill: hollow ? "none" : tone, stroke: tone, strokeWidth: hollow ? 1.5 : 0 };
  return (
    <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
      {shape === "dot" || shape === "ring" ? <circle cx="6" cy="6" r="4" {...p} /> : null}
      {shape === "square" || shape === "box" ? <rect x="2.2" y="2.2" width="7.6" height="7.6" {...p} /> : null}
      {shape === "diamond" ? <path d="M6 1 11 6 6 11 1 6Z" fill={shape === "diamond" && tone === "#ece7d8" ? "#e58f7b" : tone} /> : null}
      {shape === "up" ? <path d="M6 1.2 11 10.2H1Z" {...p} /> : null}
      {shape === "down" ? <path d="M6 10.8 11 1.8H1Z" {...p} /> : null}
    </svg>
  );
}

export function Atlas() {
  const [load, setLoad] = useState<Load>({ s: "loading" });
  const [integrity, setIntegrity] = useState<Integrity>({ s: "checking" });
  const [st, setSt] = useState<ExplorerState>(EMPTY_STATE);
  const [notices, setNotices] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [lens, setLens] = useState("");
  const [activeRoute, setActiveRoute] = useState<number | null>(null);
  const [peekAt, setPeekAt] = useState<{ trail: string; key: string } | null>(null);
  const [tab, setTab] = useState<Tab>("record");
  const [panel, setPanel] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const [attempt, setAttempt] = useState(0);
  const focusNext = useRef<string | null>(null);
  const compact = useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(NARROW).matches,
    () => false,
  );

  useEffect(() => {
    let live = true;
    loadBundle()
      .then((bundle) => {
        if (!live) return;
        const entries = buildSearchEntries(bundle);
        setLoad({ s: "ready", bundle, entries, titles: new Map(entries.map((e) => [e.key, e])) });
        const parsed = queryToState(bundle.index, window.location.search);
        setSt(parsed.state);
        if (parsed.state.evidence) setTab("evidence");
        const n = [...parsed.problems];
        if (parsed.releaseMismatch) {
          n.push(
            `This link was made on corpus ${parsed.releaseMismatch}. The Atlas reads the current release, ${bundle.index.doc.corpus.version}, and does not reconstruct an archived one, so a record or a link may read differently now.`,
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
      setSearchOpen(false);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [bundle]);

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
    (key: string, via: string | null = null, focus: string | null = null) => {
      setQuery("");
      setSearchOpen(false);
      setNotices([]);
      setTab("record");
      go({ trail: startTrail(key, via), evidence: null, show: "all", view: "explore" }, "push", focus, `Opened ${title(key)}. New trail.`);
    },
    [go, title],
  );

  const follow = useCallback(
    (edgeId: string, focus: string | null = null) => {
      if (!bundle) return;
      const next = stepTrail(bundle.index, st.trail, edgeId);
      if (!next) return;
      const here = currentKey(next);
      setNotices([]);
      setTab("record");
      go({ trail: next, evidence: edgeId, show: st.show, view: "explore" }, "push", focus, `Now at ${here ? title(here) : ""}. ${next.hops.length} ${next.hops.length === 1 ? "step" : "steps"} on the trail.`);
    },
    [bundle, go, st.trail, st.show, title],
  );

  const openTrail = useCallback(
    (trail: Trail, evidence: string | null = null, focus: string | null = null) => {
      setQuery("");
      setSearchOpen(false);
      setNotices([]);
      setTab(evidence ? "evidence" : "record");
      setActiveRoute(null);
      go({ trail, evidence, show: "all", view: "explore" }, "push", focus, `Opened a trail of ${trail.hops.length} steps.`);
    },
    [go],
  );

  const showEvidence = useCallback(
    (edgeId: string | null, focus = true) => {
      if (edgeId) {
        setTab("evidence");
        setPanel(true);
      }
      go({ ...st, evidence: edgeId }, "replace", edgeId && focus ? "ex-evidence-title" : null, edgeId ? "Evidence opened." : "Evidence closed.");
    },
    [go, st],
  );

  const reset = useCallback(() => {
    setQuery("");
    setSearchOpen(false);
    setNotices([]);
    go(EMPTY_STATE, "push", null, "Back to the survey of every record.");
  }, [go]);

  const routes = useMemo(() => {
    if (!bundle) return [];
    return EXAMPLES.flatMap((ex) => {
      const trail = resolveKeys(bundle.index, ex.keys, ex.via);
      return trail ? [{ ex, trail }] : [];
    });
  }, [bundle]);
  const routeKinds = useMemo(() => routes.map((r) => ({ kind: r.ex.kind })), [routes]);

  const here = currentKey(st.trail);
  const tid = trailId(st.trail);
  const peek = peekAt && peekAt.trail === tid ? peekAt.key : null;

  const scene = useMemo(() => {
    if (!bundle) return null;
    if (!here) return surveyScene(bundle.index, routes.map((r) => r.trail), compact ? 0 : 16);
    return focusScene(bundle.index, st.trail, { ...(compact ? FOCUS_COMPACT : FOCUS_WIDE), show: st.show, peek });
  }, [bundle, here, routes, st.trail, st.show, peek, compact]);

  const q = query.trim();
  const found = useMemo(() => (load.s === "ready" && q ? searchEntries(load.entries, q, null, 8) : null), [load, q]);

  const emphasis = useMemo(() => {
    if (load.s !== "ready" || here) return null;
    if (q.length >= 2) return new Set(searchEntries(load.entries, q, null, 900).rows.map((e) => e.key));
    if (lens) return new Set([lens, ...(load.bundle.index.adjacency.get(lens) ?? []).map((c) => c.other)]);
    return null;
  }, [load, here, q, lens]);

  const showPanel = Boolean(here) && panel;
  const pad = useMemo(() => (compact ? { l: 0, r: 0, t: here ? 48 : 66, b: 10 } : { l: 324, r: showPanel ? 388 : 28, t: 64, b: 20 }), [compact, showPanel, here]);

  if (load.s === "loading") {
    return (
      <div className="at-root ex-root" data-state="loading" data-view="explore" aria-busy="true">
        <p className="at-state" role="status">
          Loading the public record files…
        </p>
        <noscript>
          <p className="at-state">
            The Atlas needs JavaScript. The same records are available as pages under <a href="/explore">Explore</a> and as files under <a href="/data">Data and API</a>.
          </p>
        </noscript>
      </div>
    );
  }

  if (load.s === "error") {
    return (
      <div className="at-root ex-root" data-state="error" data-view="explore">
        <div className="at-state" role="alert">
          <h1 className="ex-state-title">The Atlas could not load its data</h1>
          <p>{load.message}</p>
          <p>The Atlas reads the same public files as the API. Nothing is shown until they load completely.</p>
          <p className="ex-actions">
            <button
              type="button"
              className="at-btn"
              data-primary
              onClick={() => {
                setLoad({ s: "loading" });
                setIntegrity({ s: "checking" });
                setAttempt((n) => n + 1);
              }}
            >
              Try again
            </button>
            <a href="/data">Data and API</a>
          </p>
        </div>
      </div>
    );
  }

  const b = load.bundle;
  const { corpus } = b.index.doc;

  if (integrity.s === "done" && !integrity.result.ok) {
    return (
      <div className="at-root ex-root" data-state="integrity-failed" data-view="explore">
        <div className="at-state" role="alert">
          <h1 className="ex-state-title">Integrity check failed</h1>
          <p>
            The files this browser received do not match the digests published with corpus {corpus.version}. The Atlas shows nothing from them. A stale cached copy or an interrupted download is the usual
            cause.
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
            <button type="button" className="at-btn" data-primary onClick={() => window.location.reload()}>
              Reload
            </button>
            <a href="/corrections">Report an error</a>
          </p>
        </div>
      </div>
    );
  }

  const evidenceEdge = st.evidence ? (b.index.edges.get(st.evidence) ?? null) : null;
  const groups = here ? connectionGroups(b.index, here) : [];
  const shareHref = stateToHref(b.index, st);
  const integrityLabel = integrity.s === "checking" ? "Checking integrity…" : integrity.s === "unavailable" ? "Integrity check not run" : "Integrity check passed";

  /* ---- what the field asks for ---- */

  const onActivate = (n: SceneNode) => {
    if (n.role === "field" || n.role === "via") openRecord(n.key);
    else if (n.role === "neighbor" && n.edges[0]) follow(n.edges[0]);
    else if (n.role === "trail" && n.step) {
      setTab("record");
      go({ trail: truncateTrail(st.trail, n.step - 1), evidence: null, show: st.show, view: "explore" }, "push", null, `Trail cut back to ${title(n.key)}.`);
    } else if (n.role === "peek" && n.anchor && n.edges[0]) {
      const anchor = scene?.nodes.find((x) => x.key === n.anchor);
      const first = anchor?.edges[0] ? stepTrail(b.index, st.trail, anchor.edges[0]) : null;
      const second = first ? stepTrail(b.index, first, n.edges[0]) : null;
      if (!second) return;
      setTab("record");
      go({ trail: second, evidence: n.edges[0], show: st.show, view: "explore" }, "push", null, `Now at ${title(n.key)}, through ${title(n.anchor)}.`);
    } else {
      setTab("record");
      setPanel(true);
    }
  };
  const onEdge = (e: SceneEdge) => {
    if (e.role === "route" && e.route !== null && routes[e.route]) openTrail(routes[e.route].trail);
    else showEvidence(e.id, false);
  };
  const onMore = (m: SceneMore) => {
    if (m.anchor === here) {
      setTab("links");
      setPanel(true);
      setAnnouncement(`${m.count} more linked records are listed in the Relationships panel.`);
    } else {
      // The undrawn links belong to the record whose links are shown: step to it to read them all.
      const anchor = scene?.nodes.find((x) => x.key === m.anchor);
      if (anchor?.edges[0]) follow(anchor.edges[0]);
    }
  };

  /* ---- pieces ---- */

  const pickResult = (e: SearchEntry) => openRecord(e.key);
  const search = (
    <form
      className="at-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const row = found?.rows[cursor] ?? found?.rows[0];
        if (row) pickResult(row);
      }}
    >
      <label htmlFor="at-q" className="sr-only">
        Find a record
      </label>
      <input
        id="at-q"
        type="search"
        role="combobox"
        aria-expanded={Boolean(searchOpen && found)}
        aria-controls="at-results"
        aria-autocomplete="list"
        aria-activedescendant={searchOpen && found?.rows[cursor] ? `at-r-${cursor}` : undefined}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value.slice(0, 256));
          setSearchOpen(true);
          setCursor(0);
        }}
        onFocus={() => setSearchOpen(true)}
        onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)}
        onKeyDown={(e) => {
          if (!found) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setSearchOpen(true);
            setCursor((c) => Math.min(found.rows.length - 1, c + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setCursor((c) => Math.max(0, c - 1));
          } else if (e.key === "Escape") {
            setSearchOpen(false);
          }
        }}
        placeholder="Find an organization, project, measure or record id"
        autoComplete="off"
        spellCheck={false}
      />
      {searchOpen && found ? (
        <div className="at-results" id="at-results" role="listbox" aria-label="Matching records">
          {found.total === 0 ? (
            <p className="at-results-note">
              No record matches. Every word must appear in a record’s title, names, document number, quotation or id. Coverage is selective: an absent record has not been coded.{" "}
              <a href="/coverage">See coverage</a>.
            </p>
          ) : (
            <>
              {found.rows.map((e, i) => (
                <button key={e.key} id={`at-r-${i}`} type="button" role="option" aria-selected={i === cursor} onMouseDown={(ev) => ev.preventDefault()} onMouseEnter={() => setCursor(i)} onClick={() => pickResult(e)}>
                  <span className="at-kind">{nodeTypeLabel(e.type)}</span>
                  <span className="at-result-title">{e.title}</span>
                  {e.subtitle ? <span className="at-result-sub">{e.subtitle}</span> : null}
                </button>
              ))}
              <p className="at-results-note">
                {found.total > found.rows.length ? `${num(found.total)} records match; the first ${found.rows.length} are listed. ` : ""}
                {!here && q.length >= 2 ? "Matches are lit on the field." : ""}
              </p>
            </>
          )}
        </div>
      ) : null}
    </form>
  );

  const integrityChip = (
    <details className="ex-integrity at-integrity" data-state={integrity.s === "done" ? "passed" : integrity.s}>
      <summary>
        <span className="ex-integrity-mark" aria-hidden="true" />
        {integrityLabel}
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
  );

  const top = (
    <header className="at-top">
      <a className="at-brand" href="/intelligence" aria-label="Stratellar Intelligence">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/stratellar-lockup-reversed.svg" alt="Stratellar" height={22} />
      </a>
      <h1 className="at-title">Intelligence Atlas</h1>
      {st.view === "sheet" ? <span className="at-grow" /> : search}
      {integrityChip}
      <details className="at-menu">
        <summary>Data</summary>
        <nav aria-label="Using this data">
          <a href="/coverage">Coverage and limits</a>
          <a href="/data">Download the public snapshot</a>
          <a href="/data/guide">API integration guide</a>
          <a href="/intelligence#licensing">Discuss licensing</a>
          <a href="/corrections">Report an error</a>
          <a href="/explore">Record pages</a>
        </nav>
      </details>
    </header>
  );

  const status = (
    <footer className="at-status">
      <span className="mono-id">{corpus.version}</span>
      <span>Released {formatDate(corpus.releasedOn)}</span>
      <span>Legal status through {formatDate(corpus.legalStatusAsOf)}</span>
      <span className="tnum">
        {num(b.index.doc.counts.nodes)} records, {num(b.index.doc.counts.edges)} relationships
      </span>
      <span className="at-grow" />
      <span>
        Public snapshot, free under CC BY 4.0. <a href="/intelligence#licensing">Commercial licensing</a> is a separate written arrangement.
      </span>
    </footer>
  );

  const noticeBlock = notices.length ? (
    <div className="at-notice" role="status">
      <ul>
        {notices.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <button type="button" className="at-btn" onClick={() => setNotices([])}>
        Dismiss
      </button>
    </div>
  ) : null;

  if (st.view === "sheet" && here) {
    return (
      <div className="at-root ex-root" data-state="ready" data-view="sheet">
        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>
        {top}
        <div className="at-paper">
          {noticeBlock}
          <TrailSheet bundle={b} trail={st.trail} href={shareHref} integrity={integrity.s === "done" ? "passed" : integrity.s} onBack={() => go({ ...st, view: "explore" }, "push", null)} />
        </div>
        {status}
      </div>
    );
  }

  const lensOptions = [...b.index.nodes.values()].filter((n) => n.type === "material" || n.type === "jurisdiction");
  const surveyed = scene ? scene.nodes.length : 0;

  const start = (
    <section className="at-start" aria-labelledby="at-start-title">
      <p className="at-eyebrow">Corpus {corpus.version}</p>
      <h2 id="at-start-title" className="at-h2">
        {num(surveyed)} records, set out by kind and by the date each was first evidenced
      </h2>
      <p className="at-lede">Open any mark to read its recorded relationships, or begin with an investigation. Only a drawn line is a recorded relationship; position shows kind and date.</p>
      <ol className="at-routes">
        {routes.map((r, i) => (
          <li key={r.ex.id}>
            <a
              href={stateToHref(b.index, { trail: r.trail, evidence: null, show: "all", view: "explore" })}
              data-active={activeRoute === i}
              onMouseEnter={() => setActiveRoute(i)}
              onMouseLeave={() => setActiveRoute(null)}
              onFocus={() => setActiveRoute(i)}
              onBlur={() => setActiveRoute(null)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                openTrail(r.trail);
              }}
            >
              <span className="at-kind">
                {r.ex.kind} · {r.trail.hops.length} steps
              </span>
              <span className="at-route-q">{r.ex.question}</span>
              <span className="at-route-path">{r.ex.path}</span>
            </a>
          </li>
        ))}
      </ol>
      <div className="at-key">
        <p className="at-eyebrow">Key</p>
        <p className="at-key-line">
          <ClassMark evidenceClass="evidenced_relationship" /> Evidenced relationship, with cited sources
        </p>
        <p className="at-key-line">
          <ClassMark evidenceClass="structural_reference" /> Structural reference between records
        </p>
        {KEY_MARKS.map((k) => (
          <p key={k.bed} className="at-key-marks">
            <span className="at-key-bed">{k.bed}</span>
            {k.items.map((it) => (
              <span key={it.label}>
                <Mark shape={it.shape} tone={k.tone} /> {it.label}
              </span>
            ))}
          </p>
        ))}
        <p className="at-key-note">The {num(b.index.doc.counts.nodes - surveyed)} source documents are reached through the evidence for a relationship.</p>
      </div>
    </section>
  );

  const trailPanel = here ? (
    <TrailColumn
      pinned
      bundle={b}
      trail={st.trail}
      evidence={st.evidence}
      href={shareHref}
      onCut={(i) => go({ trail: truncateTrail(st.trail, i), evidence: null, show: st.show, view: "explore" }, "push", null, `Trail cut back to ${title(st.trail.keys[i])}.`)}
      onEvidence={(id) => showEvidence(id)}
      onOpenVia={(key) => openRecord(key)}
      onSheet={() => go({ ...st, view: "sheet" }, "push", "ex-sheet-title", "Trail sheet opened.")}
      onReset={reset}
    />
  ) : null;

  const setShow = (show: ClassFilter) => go({ ...st, show }, "replace");

  const recordPanel = here ? <RecordPanel bundle={b} recordKey={here} onOpen={(k) => openRecord(k, null, "ex-record-title")} /> : null;
  const linksPanel = here ? (
    typeOfKey(here) === "source" ? (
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
        onFollow={(id) => follow(id, "ex-record-title")}
        onEvidence={(id) => showEvidence(id)}
      />
    )
  ) : null;
  const evidencePanel = <EvidencePanel bundle={b} edgeId={evidenceEdge?.id ?? null} onClose={() => showEvidence(null)} onOpenSource={(id) => openRecord(`source:${id}`, null, "ex-record-title")} />;

  const tabs: { id: Tab; label: string }[] = [
    ...(compact ? [{ id: "trail" as Tab, label: `Trail · ${st.trail.keys.length}` }] : []),
    { id: "record", label: "Record" },
    { id: "links", label: `Relationships · ${groups.reduce((n, g) => n + g.rows.length, 0)}` },
    { id: "evidence", label: "Evidence" },
  ];
  const shownTab: Tab = !compact && tab === "trail" ? "record" : tab;

  const inspector = here ? (
    <aside className="at-inspector" aria-label="Inspector">
      <div className="at-tabs" role="tablist" aria-label="Inspector">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" id={`at-tab-${t.id}`} aria-selected={shownTab === t.id} aria-controls="at-tabpanel" onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
        {!compact ? (
          <button type="button" className="at-tabs-close" aria-label="Hide the inspector" onClick={() => setPanel(false)}>
            Hide
          </button>
        ) : null}
      </div>
      <div className="at-tabpanel" id="at-tabpanel" role="tabpanel" aria-labelledby={`at-tab-${shownTab}`}>
        {shownTab === "trail" ? trailPanel : shownTab === "record" ? recordPanel : shownTab === "links" ? linksPanel : evidencePanel}
      </div>
    </aside>
  ) : null;

  const toolbar = here ? (
    <div className="at-toolbar" role="group" aria-label="Field">
      <button type="button" className="at-btn" onClick={reset}>
        ← Survey
      </button>
      <span className="at-seg" role="group" aria-label="Relationships drawn">
        {(["all", "evidenced", "structural"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={st.show === v} onClick={() => setShow(v)}>
            {v === "all" ? "All" : v === "evidenced" ? "Evidenced" : "Structural"}
          </button>
        ))}
      </span>
      {scene && scene.hiddenByClass ? <span className="at-toolbar-note">{scene.hiddenByClass} not drawn under this filter</span> : null}
      {peek ? (
        <button type="button" className="at-btn" onClick={() => setPeekAt(null)}>
          Hide second ring
        </button>
      ) : null}
      {!compact && !panel ? (
        <button type="button" className="at-btn" onClick={() => setPanel(true)}>
          Inspector
        </button>
      ) : null}
    </div>
  ) : (
    <div className="at-toolbar" role="group" aria-label="Field">
      <label htmlFor="at-lens" className="at-toolbar-label">
        Light up
      </label>
      <select id="at-lens" value={lens} onChange={(e) => setLens(e.target.value)}>
        <option value="">Every record</option>
        <optgroup label="Material">
          {lensOptions.filter((n) => n.type === "material").map((n) => (
            <option key={n.key} value={n.key}>
              {title(n.key)}
            </option>
          ))}
        </optgroup>
        <optgroup label="Jurisdiction">
          {lensOptions.filter((n) => n.type === "jurisdiction").map((n) => (
            <option key={n.key} value={n.key}>
              {title(n.key)}
            </option>
          ))}
        </optgroup>
      </select>
      {lens && emphasis ? (
        <span className="at-toolbar-note">
          {num(emphasis.size - 1)} records carry this classification. It is shared context; the records are linked only where a line is drawn.
        </span>
      ) : null}
    </div>
  );

  return (
    <div className="at-root ex-root" data-state="ready" data-view="explore" data-mode={here ? "focus" : "survey"} data-panel={showPanel ? "open" : "closed"}>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      {top}
      <div className="at-stage">
        {scene ? (
          <Field
            bundle={b}
            scene={scene}
            compact={compact}
            pad={pad}
            evidence={st.evidence}
            peek={peek}
            emphasis={emphasis}
            routes={routeKinds}
            activeRoute={here ? null : activeRoute}
            onActivate={onActivate}
            onEdge={onEdge}
            onPeek={(key) => setPeekAt(key ? { trail: tid, key } : null)}
            onMore={onMore}
            say={setAnnouncement}
          />
        ) : null}
        {toolbar}
        {noticeBlock}
        {compact ? null : <div className="at-left">{here ? trailPanel : start}</div>}
        {compact ? null : showPanel ? inspector : null}
      </div>
      {compact ? <div className="at-sheet">{here ? inspector : start}</div> : null}
      {status}
      <a className="sr-only" href={EXPLORER_PATH} onClick={(e) => { e.preventDefault(); reset(); }}>
        New investigation
      </a>
    </div>
  );
}
