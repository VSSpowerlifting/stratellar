"use client";

/**
 * The Intelligence Atlas shell: the field, with search, the evidence trail and the inspector arranged around it.
 *
 * It is a browser client of the public API files and nothing else. Investigation state lives in the URL exactly
 * as it did for the record ledger, so every link made before the atlas still opens.
 */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BEDS, bedOf, focusScene, openingScene, type BedId, type SceneEdge, type SceneMore, type SceneNode } from "@/lib/explorer/atlas";
import { connectionGroups, currentKey, isContextType, nodeTypeLabel, startTrail, stepTrail, truncateTrail, typeOfKey, type Trail } from "@/lib/explorer/graph";
import { ExplorerLoadError, loadBundle, type Bundle } from "@/lib/explorer/load";
import { buildSearchEntries, searchEntries, type SearchEntry } from "@/lib/explorer/search";
import { ACTION_HINTS, EXAMPLES, resolveKeys } from "@/lib/explorer/sheet";
import { EMPTY_STATE, queryToState, stateToHref, type ClassFilter, type ExplorerState } from "@/lib/explorer/url";
import { canHash, verifyBundle, type IntegrityResult } from "@/lib/explorer/verify";
import { formatDate } from "@/lib/format";
import { Field } from "./field";
import { ClassMark, ConnectionsPanel, EvidencePanel, RecordPanel, SourceCitedBy } from "./panels";
import { TrailColumn, TrailSheet } from "./trail";

type Load = { s: "loading" } | { s: "error"; message: string; url: string | null } | { s: "ready"; bundle: Bundle; entries: SearchEntry[]; titles: Map<string, SearchEntry> };
type Integrity = { s: "checking" } | { s: "unavailable" } | { s: "done"; result: IntegrityResult; ms: number };
type Tab = "record" | "links" | "evidence" | "trail";

const num = (n: number) => n.toLocaleString("en-US");
const NARROW = "(max-width: 68.74rem)";
const subscribeNarrow = (cb: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const trailId = (t: Trail) => `${t.via ?? ""}|${t.keys.join(">")}`;

/** Suggested searches on the opening view. Each runs the ordinary search over the loaded records. */
// Each suggestion runs the ordinary search. "Rare earths" searches the singular, which is how the material records are named.
const SUGGESTIONS = [
  { label: "Copper", query: "Copper" },
  { label: "Rare earths", query: "Rare earth" },
  { label: "China", query: "China" },
] as const;
// The header menus, and "How to explore" where it floats over the graph.
const MENUS = ".at-top details, .at-filters > details.at-how";
/** The main website, as the Atlas menu lists it. */
const SITE_LINKS = [
  { href: "/intelligence", label: "Intelligence" },
  { href: "/research", label: "Research" },
  { href: "/advisory", label: "Advisory" },
  { href: "/explore", label: "Records" },
  { href: "/markets", label: "Markets" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
const DATA_LINKS = [
  { href: "/coverage", label: "Coverage and limits" },
  { href: "/data", label: "Download the public snapshot" },
  { href: "/data/guide", label: "API integration guide" },
  { href: "/intelligence#licensing", label: "Commercial licensing" },
  { href: "/contact", label: "Report an error" },
  { href: "/explore", label: "Record pages" },
] as const;
const closeMenus = (except: Element | null = null) => {
  for (const d of document.querySelectorAll<HTMLDetailsElement>(MENUS)) if (d.open && d !== except) d.open = false;
};

const CATEGORY_NOTE: Record<BedId, string> = {
  policy: "Policy actions, control clauses and framing claims",
  capital: "Financial commitments and programmes",
  execution: "Projects, organizations, designations and milestones",
  context: "Materials, jurisdictions and source documents",
};

export function Atlas() {
  const [load, setLoad] = useState<Load>({ s: "loading" });
  const [integrity, setIntegrity] = useState<Integrity>({ s: "checking" });
  const [st, setSt] = useState<ExplorerState>(EMPTY_STATE);
  const [notices, setNotices] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  /** The results close shortly after the field loses focus; returning to the field cancels that. */
  const blurTimer = useRef(0);
  const [cursor, setCursor] = useState(0);
  const [category, setCategory] = useState<{ trail: string; bed: BedId } | null>(null);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState<{ trail: string; keys: string[] } | null>(null);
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
            // A check that cannot finish has not passed: the Atlas shows nothing from the files.
            .catch(
              () =>
                live &&
                setIntegrity({
                  s: "done",
                  ms: Math.round(performance.now() - t0),
                  result: { ok: false, checks: [{ id: "run", label: "Integrity check", ok: false, detail: "The check stopped before it finished." }], failures: ["The integrity check stopped before it finished."] },
                }),
            );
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
    go(EMPTY_STATE, "push", "at-start-title", "Back to the opening view.");
  }, [go]);

  const routes = useMemo(() => {
    if (!bundle) return [];
    return EXAMPLES.flatMap((ex) => {
      const trail = resolveKeys(bundle.index, ex.keys, ex.via);
      return trail ? [{ ex, trail }] : [];
    });
  }, [bundle]);
  // The opening is drawn around the first record of the organizational investigation: an organization whose
  // recorded relationships reach commitments, a programme, a joint vehicle and a project.
  const focal = (routes.find((r) => r.ex.id === "organizational") ?? routes[0])?.trail.keys[0] ?? null;

  const here = currentKey(st.trail);
  const tid = trailId(st.trail);
  const expand = useMemo(() => (open && open.trail === tid ? open.keys : []), [open, tid]);
  const bed = category && category.trail === tid ? category.bed : null;

  const scene = useMemo(() => {
    if (!bundle) return null;
    if (!here) return focal ? openingScene(bundle.index, focal, { compact }) : null;
    return focusScene(bundle.index, st.trail, { show: st.show, bed, expand, compact });
  }, [bundle, here, focal, st.trail, st.show, bed, expand, compact]);

  const q = query.trim();
  const found = useMemo(() => (load.s === "ready" && q ? searchEntries(load.entries, q, null, 8) : null), [load, q]);

  const showPanel = Boolean(here) && panel;
  // The filter row grows when it wraps or carries a guided investigation's question: the view is fitted below it.
  const [filtersH, setFiltersH] = useState(0);
  const ready = load.s === "ready";
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".at-filters");
    if (!el || compact || typeof ResizeObserver === "undefined") return;
    const measure = () => setFiltersH(Math.round(el.getBoundingClientRect().height));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [compact, here, ready]);
  const pad = useMemo(
    () => (compact ? { l: 6, r: 6, t: 54, b: 6 } : here ? { l: 28, r: showPanel ? 416 : 28, t: Math.max(84, filtersH + 36), b: 100 } : { l: 392, r: 28, t: 64, b: 32 }),
    [compact, showPanel, here, filtersH],
  );

  // The trail bar keeps the current step in view.
  const headKey = st.trail.keys[st.trail.keys.length - 1] ?? "";
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".at-steps");
    if (bar) bar.scrollLeft = bar.scrollWidth;
  }, [headKey, st.trail.keys.length]);

  // "/" moves to search from anywhere outside a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const input = document.getElementById("at-q");
      if (!input) return;
      // The site header binds "/" to its own search page; inside the Atlas the key belongs to this field.
      e.preventDefault();
      e.stopPropagation();
      input.focus();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  // The header menus are disclosures: a press outside one, or Escape, closes it.
  useEffect(() => {
    const onDown = (e: PointerEvent) => closeMenus((e.target as Element | null)?.closest?.(MENUS) ?? null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const open = [...document.querySelectorAll<HTMLDetailsElement>(MENUS)].find((d) => d.open);
      if (!open) return;
      open.open = false;
      if (open.contains(document.activeElement)) open.querySelector<HTMLElement>("summary")?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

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
          <p>The Atlas reads the same public files as the API and shows nothing until they have loaded completely.</p>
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
            <Link href="/">Home</Link>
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
            <a href="/contact">Report an error</a>
            <Link href="/">Home</Link>
          </p>
        </div>
      </div>
    );
  }

  const evidenceEdge = st.evidence ? (b.index.edges.get(st.evidence) ?? null) : null;
  const groups = here ? connectionGroups(b.index, here) : [];
  const linkCount = groups.reduce((n, g) => n + g.rows.length, 0);
  const shareHref = stateToHref(b.index, st);
  const integrityLabel = integrity.s === "checking" ? "Checking integrity" : integrity.s === "unavailable" ? "Integrity check not run" : "Integrity check passed";
  const cutTo = (i: number) => {
    setTab("record");
    go({ trail: truncateTrail(st.trail, i), evidence: null, show: st.show, view: "explore" }, "push", null, `Trail cut back to ${title(st.trail.keys[i])}.`);
  };
  const setBed = (next: BedId | null) => setCategory(next ? { trail: tid, bed: next } : null);

  /* ---- what the field asks for ---- */

  // Before an investigation begins, a step is taken from the record the opening is drawn around.
  const base = here ? st.trail : focal ? startTrail(focal) : null;
  const stepTo = (edges: string[], say: string) => {
    let t: Trail | null = base;
    for (const id of edges) t = t ? stepTrail(b.index, t, id) : null;
    if (!t) return;
    setNotices([]);
    setTab("record");
    go({ trail: t, evidence: t.hops.length ? edges[edges.length - 1] : null, show: here ? st.show : "all", view: "explore" }, "push", null, say);
  };
  const edgeOf = (key: string | null) => scene?.nodes.find((x) => x.key === key)?.edges[0];

  const onActivate = (n: SceneNode) => {
    if (n.role === "via") openRecord(n.key);
    else if (n.role === "neighbor" && n.edges[0]) stepTo([n.edges[0]], `Now at ${title(n.key)}.`);
    else if (n.role === "trail" && n.step) cutTo(n.step - 1);
    else if (n.role === "outer" && n.anchor && n.edges[0]) {
      const first = edgeOf(n.anchor);
      if (first) stepTo([first, n.edges[0]], `Now at ${title(n.key)}, through ${title(n.anchor)}.`);
    } else if (!here) openRecord(n.key);
    else {
      setTab("record");
      setPanel(true);
    }
  };
  const onEdge = (e: SceneEdge) => {
    if (here) return showEvidence(e.id, false);
    // On the opening view a relationship opens with the two records it joins, so its evidence has somewhere to be read.
    const t = stepTrail(b.index, startTrail(e.a === focal || e.b === focal ? (focal as string) : e.a), e.id);
    if (t) openTrail(t, t.hops.length ? e.id : null);
  };
  const onMore = (m: SceneMore) => {
    if (m.anchor !== (here ?? focal)) {
      // The undrawn records belong to an expanded record: step to it to read them all.
      const first = edgeOf(m.anchor);
      if (first) stepTo([first], `Now at ${title(m.anchor)}.`);
    } else if (!here) {
      openRecord(m.anchor);
      setTab("links");
    } else if (m.bed && !bed && !compact) {
      setBed(m.bed);
      setAnnouncement(`Showing ${m.bed} records only.`);
    } else {
      setTab("links");
      setPanel(true);
      setAnnouncement(`${m.count} more linked records are listed under Relationships.`);
    }
  };
  const onExpand = (key: string) => {
    const on = expand.includes(key);
    setOpen({ trail: tid, keys: on ? expand.filter((k) => k !== key) : [...expand, key] });
    setAnnouncement(on ? `Collapsed ${title(key)}.` : `Expanded ${title(key)}.`);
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
        Search the record
      </label>
      <svg className="at-search-icon" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
        <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="m10.6 10.6 3.4 3.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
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
        onFocus={() => {
          window.clearTimeout(blurTimer.current);
          setSearchOpen(true);
        }}
        onBlur={() => {
          blurTimer.current = window.setTimeout(() => setSearchOpen(false), 160);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setSearchOpen(false);
            (e.target as HTMLInputElement).blur();
          }
          if (!found) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setSearchOpen(true);
            setCursor((c) => Math.min(found.rows.length - 1, c + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setCursor((c) => Math.max(0, c - 1));
          }
        }}
        placeholder="Search materials, companies, projects, or policies"
        autoComplete="off"
        spellCheck={false}
      />
      <kbd className="at-search-key" aria-hidden="true">
        /
      </kbd>
      {searchOpen && found ? (
        <div className="at-results" id="at-results" role="listbox" aria-label="Matching records">
          {found.total === 0 ? (
            <p className="at-results-note" role="status">
              No record matches. Every word must appear in a record’s title, names, document number, quotation or id. Coverage is selective, and the Atlas holds only the records coded for this release.{" "}
              <a href="/coverage">Coverage and limits</a>
            </p>
          ) : (
            <>
              {found.rows.map((e, i) => (
                <button key={e.key} id={`at-r-${i}`} type="button" role="option" aria-selected={i === cursor} data-bed={bedOf(e.type)} onMouseDown={(ev) => ev.preventDefault()} onMouseEnter={() => setCursor(i)} onClick={() => pickResult(e)}>
                  <span className="at-kind">
                    <i aria-hidden="true" />
                    {nodeTypeLabel(e.type)}
                  </span>
                  <span className="at-result-title">{e.title}</span>
                  {e.subtitle ? <span className="at-result-sub">{e.subtitle}</span> : null}
                </button>
              ))}
              {found.total > found.rows.length ? (
                <p className="at-results-note">
                  {num(found.total)} records match. The first {found.rows.length} are listed.
                </p>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </form>
  );

  const integrityChip = (
    <details className="ex-integrity at-integrity" name="at-nav" data-state={integrity.s === "done" ? "passed" : integrity.s}>
      <summary title={integrityLabel}>
        <span className="ex-integrity-mark" aria-hidden="true" />
        <span className="at-integrity-label">{integrityLabel}</span>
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
          <p>This browser could not run the integrity check, which needs a secure (HTTPS) connection. The records are shown as served, unchecked.</p>
        ) : (
          <p>Recomputing every record digest, relationship fingerprint and the graph digest.</p>
        )}
        <p className="mono-id ex-digest">corpus {corpus.corpusDigest}</p>
        <p className="mono-id ex-digest">graph {b.index.doc.graph.graphDigest}</p>
      </div>
    </details>
  );

  // A guided investigation stays named while the trail is still on its route (its first two records or more).
  const guided =
    st.trail.keys.length > 1 ? (routes.find((r) => r.trail.via === st.trail.via && st.trail.keys.every((k, n) => r.trail.keys[n] === k)) ?? null) : null;
  const routeName = (r: (typeof routes)[number]) => `${String(routes.indexOf(r) + 1).padStart(2, "0")} — ${r.ex.label}`;
  const routeLinks = routes.map((r) => (
    <a
      key={r.ex.id}
      className="at-menu-route"
      href={stateToHref(b.index, { trail: r.trail, evidence: null, show: "all", view: "explore" })}
      aria-current={guided === r ? "true" : undefined}
      onClick={(e) => {
        closeMenus();
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        openTrail(r.trail, null, "ex-record-title");
      }}
    >
      <span className="at-route-kind">{routeName(r)}</span>
      <span className="at-menu-q">{r.ex.intro}</span>
    </a>
  ));
  const newInvestigation = here ? (
    <button
      type="button"
      className="at-menu-action"
      title={ACTION_HINTS.reset}
      onClick={() => {
        closeMenus();
        reset();
      }}
    >
      New investigation
    </button>
  ) : null;
  const dataLinks = DATA_LINKS.map((l) => (
    <a key={l.label} href={l.href}>
      {l.label}
    </a>
  ));

  const top = (
    <header className="at-top">
      <Link className="at-brand" href="/" aria-label="Stratellar home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="at-brand-full" src="/brand/stratellar-lockup.svg" alt="Stratellar" height={28} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="at-brand-mark" src="/brand/stratellar-mark.svg" alt="" height={26} />
      </Link>
      <Link className="at-home" href="/">
        Home
      </Link>
      <h1 className="at-title">Intelligence Atlas</h1>
      {st.view === "sheet" ? <span className="at-grow" /> : search}
      <details className="at-menu at-inv" name="at-nav">
        <summary>Investigations</summary>
        <nav aria-label="Guided investigations">
          <p className="at-menu-h">Guided investigations</p>
          {routeLinks}
          {newInvestigation}
        </nav>
      </details>
      {integrityChip}
      <details className="at-menu at-data" name="at-nav">
        <summary>Data</summary>
        <nav aria-label="Using this data">{dataLinks}</nav>
      </details>
      <details className="at-menu at-site" name="at-nav">
        <summary>Menu</summary>
        <nav aria-label="Stratellar">
          <Link href="/">Home</Link>
          {SITE_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
          {/* On a phone the bar keeps the title, the integrity indicator and this menu; the investigations and the Data links move in here. */}
          <div className="at-menu-small">
            <p className="at-menu-h">Guided investigations</p>
            {routeLinks}
            {newInvestigation}
            <p className="at-menu-h">Data</p>
            {dataLinks}
          </div>
        </nav>
      </details>
    </header>
  );

  const status = (
    <footer className="at-status">
      <span className="mono-id">{corpus.version}</span>
      <span>Released {formatDate(corpus.releasedOn)}</span>
      <span>Legal status through {formatDate(corpus.legalStatusAsOf)}</span>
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

  const how = (
    <details
      className="at-how"
      onToggle={(e) => {
        const d = e.currentTarget;
        if (d.open && d.closest(".at-left")) d.scrollIntoView({ block: "nearest" });
      }}
    >
      <summary>How to explore</summary>
      <div className="at-how-body">
        <p>
          Select a record to learn more about it. Follow its connections to explore related policies, investments, companies, and projects. Expand a connected record to discover further relationships,
          or inspect the evidence to examine the sources behind a connection. Use the Evidence Trail to revisit your investigation.
        </p>
        <p className="at-how-keys">
          <b>Keyboard</b> Slash moves to search. In the graph, arrow keys move between records, Enter opens a record or follows its relationship, E inspects the evidence, X expands or collapses a linked
          record’s relationships, plus and minus zoom, zero fits to view and Escape clears.
        </p>
      </div>
    </details>
  );

  const suggest = (word: string) => {
    setQuery(word);
    setCursor(0);
    setSearchOpen(true);
    document.getElementById("at-q")?.focus();
  };

  const start = (
    <section className="at-start" aria-labelledby="at-start-title">
      <p className="at-eyebrow">Public record · {corpus.version}</p>
      <h2 id="at-start-title" className="at-h2" tabIndex={-1}>
        Explore the strategic materials economy.
      </h2>
      <p className="at-lede">Discover how government policies, investment, and industrial projects shape the supply chains behind modern industry.</p>
      <p className="at-fine">
        The current release contains {num(b.index.doc.counts.nodes)} records and {num(b.index.doc.counts.edges)} documented relationships.
      </p>
      <p className="at-try">
        <span>Try exploring:</span>
        {SUGGESTIONS.map((s) => (
          <button key={s.label} type="button" className="at-try-chip" onClick={() => suggest(s.query)}>
            {s.label}
          </button>
        ))}
      </p>
      <p className="at-guide">Select a record to discover its connections and examine the evidence behind them.</p>
      <h3 className="at-h3">Guided investigations</h3>
      <ol className="at-routes">
        {routes.map((r) => (
          <li key={r.ex.id}>
            <a
              href={stateToHref(b.index, { trail: r.trail, evidence: null, show: "all", view: "explore" })}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                openTrail(r.trail);
              }}
            >
              <span className="at-route-kind">{routeName(r)}</span>
              <span className="at-route-q">{r.ex.intro}</span>
              <span className="at-route-steps tnum">{r.trail.hops.length} steps</span>
            </a>
          </li>
        ))}
      </ol>
      {how}
      <p className="at-fine">
        Coverage is selective, and the Atlas holds only the records coded for this release. <a href="/coverage">Coverage and limits</a>
      </p>
    </section>
  );

  const question = guided ? (
    <p className="at-question">
      <span className="at-route-kind">Guided investigation · {routeName(guided)}</span>
      <span className="at-question-text">{guided.ex.question}</span>
    </p>
  ) : null;

  const legend = (
    <div className="at-legend" role="note" aria-label="Key">
      <p>
        <ClassMark evidenceClass="evidenced_relationship" />
        Evidenced relationship, with cited sources
      </p>
      <p>
        <ClassMark evidenceClass="structural_reference" />
        Structural reference between records
      </p>
      <p className="at-legend-beds">
        {BEDS.map((c) => (
          <span key={c.id} data-bed={c.id} title={CATEGORY_NOTE[c.id]}>
            <i aria-hidden="true" />
            {c.label}
          </span>
        ))}
      </p>
      <p className="at-legend-note">Each line is one recorded relationship. Position and distance carry no meaning.</p>
    </div>
  );

  const trailPanel = here ? (
    <TrailColumn
      pinned
      bundle={b}
      trail={st.trail}
      evidence={st.evidence}
      href={shareHref}
      onCut={cutTo}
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

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "record", label: "Record" },
    { id: "links", label: "Relationships", count: linkCount },
    { id: "evidence", label: "Evidence" },
    { id: "trail", label: "Trail", count: st.trail.keys.length },
  ];

  const inspector = here ? (
    <aside className="at-inspector" aria-label="Inspector" data-bed={bedOf(typeOfKey(here))}>
      <div className="at-tabs">
        <div className="at-tablist" role="tablist" aria-label="Inspector">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" id={`at-tab-${t.id}`} aria-selected={tab === t.id} aria-controls="at-tabpanel" onClick={() => setTab(t.id)}>
              {t.label}
              {t.count !== undefined ? <span className="at-tab-n tnum"> {num(t.count)}</span> : null}
            </button>
          ))}
        </div>
        {!compact ? (
          <button type="button" className="at-tabs-close" aria-label="Hide the inspector" title="Hide the inspector" onClick={() => setPanel(false)}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : null}
      </div>
      <div className="at-tabpanel" id="at-tabpanel" role="tabpanel" aria-labelledby={`at-tab-${tab}`}>
        {tab === "trail" ? trailPanel : tab === "record" ? recordPanel : tab === "links" ? linksPanel : evidencePanel}
        {tab === "record" && typeOfKey(here) !== "source" ? (
          <p className="at-panel-actions">
            <button type="button" className="at-btn" data-primary onClick={() => setTab("links")}>
              Read its {num(linkCount)} {linkCount === 1 ? "relationship" : "relationships"}
            </button>
          </p>
        ) : null}
      </div>
    </aside>
  ) : null;

  const filters = !here ? null : (
    <div className="at-filters" role="group" aria-label="What the Atlas draws">
      <span className="at-chips" role="group" aria-label="Category">
        <button type="button" className="at-chip" aria-pressed={bed === null} onClick={() => setBed(null)}>
          All records
        </button>
        {BEDS.map((c) => (
          <button key={c.id} type="button" className="at-chip" data-bed={c.id} aria-pressed={bed === c.id} title={CATEGORY_NOTE[c.id]} onClick={() => setBed(bed === c.id ? null : c.id)}>
            <i aria-hidden="true" />
            {c.label}
          </button>
        ))}
      </span>
      {here ? (
        <span className="at-chips" role="group" aria-label="Relationship class">
          {(["all", "evidenced", "structural"] as const).map((v) => (
            <button key={v} type="button" className="at-chip" aria-pressed={st.show === v} onClick={() => setShow(v)}>
              {v === "all" ? null : <ClassMark evidenceClass={v === "evidenced" ? "evidenced_relationship" : "structural_reference"} />}
              {v === "all" ? "Both classes" : v === "evidenced" ? "Evidenced" : "Structural"}
            </button>
          ))}
        </span>
      ) : null}
      {here && scene && scene.hiddenByClass ? (
        <span className="at-filters-note">
          {num(scene.hiddenByClass)} {scene.hiddenByClass === 1 ? "relationship is" : "relationships are"} outside this class
        </span>
      ) : null}
      {expand.length ? (
        <button type="button" className="at-chip" data-on title={ACTION_HINTS.collapse} onClick={() => setOpen(null)}>
          Collapse {expand.length === 1 ? "1 expanded record" : `${expand.length} expanded records`}
        </button>
      ) : null}
      {here && !compact && !panel ? (
        <button type="button" className="at-chip at-chip-end" onClick={() => setPanel(true)}>
          Inspector
        </button>
      ) : null}
      {compact ? null : how}
      {compact ? null : question}
    </div>
  );

  const trailBar =
    here && !compact ? (
      <nav className="at-trailbar" aria-label="Evidence trail">
        <span className="at-trailbar-label">
          Evidence trail
          <span className="tnum">
            {st.trail.keys.length} {st.trail.keys.length === 1 ? "record" : "records"}
          </span>
        </span>
        <ol className="at-steps">
          {st.trail.keys.map((key, i) => {
            const edge = i > 0 ? b.index.edges.get(st.trail.hops[i - 1]) : undefined;
            const last = i === st.trail.keys.length - 1;
            return (
              <li key={key}>
                {edge ? (
                  <button
                    type="button"
                    className="at-step-link"
                    data-class={edge.evidenceClass}
                    aria-pressed={st.evidence === edge.id}
                    aria-label={`Step ${i}: ${edge.evidenceClass === "evidenced_relationship" ? "evidenced relationship" : "structural reference"}. Read its evidence.`}
                    title={edge.evidenceClass === "evidenced_relationship" ? "Evidenced relationship. Read its evidence." : "Structural reference. Read what it rests on."}
                    onClick={() => showEvidence(edge.id)}
                  >
                    <span aria-hidden="true" />
                  </button>
                ) : null}
                <button type="button" className="at-step" data-bed={bedOf(typeOfKey(key))} aria-current={last ? "step" : undefined} title={title(key)} onClick={() => (last ? (setTab("record"), setPanel(true)) : cutTo(i))}>
                  <i aria-hidden="true" />
                  <span className="at-step-n tnum">{i + 1}</span>
                  <span className="at-step-title">{title(key)}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <span className="at-trailbar-actions">
          {st.trail.hops.length ? (
            <button type="button" className="at-btn" data-primary onClick={() => go({ ...st, view: "sheet" }, "push", "ex-sheet-title", "Trail sheet opened.")}>
              Trail sheet
            </button>
          ) : null}
          <button
            type="button"
            className="at-btn"
            onClick={() => {
              navigator.clipboard
                ?.writeText(new URL(shareHref, window.location.origin).toString())
                .then(() => {
                  setCopied(true);
                  setAnnouncement("Link copied.");
                  window.setTimeout(() => setCopied(false), 2200);
                })
                .catch(() => setAnnouncement("The link could not be copied. Use the address bar."));
            }}
          >
            {copied ? "Link copied" : "Copy link"}
          </button>
          <button type="button" className="at-btn" title={ACTION_HINTS.reset} onClick={reset}>
            New investigation
          </button>
        </span>
      </nav>
    ) : null;

  return (
    <div className="at-root ex-root" data-state="ready" data-view="explore" data-mode={here ? "focus" : "opening"} data-panel={showPanel ? "open" : "closed"}>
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
            canExpand={Boolean(here) && !compact}
            onActivate={onActivate}
            onEdge={onEdge}
            onExpand={onExpand}
            onMore={onMore}
            say={setAnnouncement}
          />
        ) : null}
        {filters}
        {noticeBlock}
        {compact ? null : here ? null : <div className="at-left">{start}</div>}
        {compact ? null : legend}
        {compact ? null : showPanel ? inspector : null}
        {trailBar}
      </div>
      {compact ? (
        <div className="at-sheet">
          {here ? question : null}
          {here ? inspector : start}
          {here ? (
            <div className="at-sheet-actions">
              <button type="button" className="at-btn" title={ACTION_HINTS.reset} onClick={reset}>
                New investigation
              </button>
              {how}
            </div>
          ) : null}
          {legend}
        </div>
      ) : null}
      {status}
    </div>
  );
}
