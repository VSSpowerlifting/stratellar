"use client";

import { useEffect, useState } from "react";
import { describe, summarize } from "@/lib/explorer/describe";
import { EVIDENCE_CLASS_LABELS, isContextType, nodeTypeLabel, trailCountLine, trailCounts, typeOfKey, type Trail } from "@/lib/explorer/graph";
import type { Bundle } from "@/lib/explorer/load";
import { ACTION_HINTS, releaseLines, sheetSteps, sheetText, TRAIL_LIMITS } from "@/lib/explorer/sheet";
import { formatDate } from "@/lib/format";
import { ClassMark } from "./panels";

const absolute = (href: string) => (typeof window === "undefined" ? href : new URL(href, window.location.origin).toString());

const WIDE = "(min-width: 68.75rem)";

function useCopy() {
  const [done, setDone] = useState<string | null>(null);
  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(what);
    } catch {
      setDone(`${what}-failed`);
    }
  };
  return { done, copy };
}

/* ------------------------------------------------------------------------------------------------------------
 * The trail as a column of beds. Each bed is a record; each contact between two beds is the relationship used
 * for that step. An evidenced contact is a solid malachite rule, a structural one a broken grey rule, and each
 * carries its class in words.
 * ---------------------------------------------------------------------------------------------------------- */

export function TrailColumn({
  bundle,
  trail,
  evidence,
  href,
  onCut,
  onEvidence,
  onOpenVia,
  onSheet,
  onReset,
  pinned = false,
}: {
  bundle: Bundle;
  trail: Trail;
  evidence: string | null;
  href: string;
  onCut: (i: number) => void;
  onEvidence: (edgeId: string | null, opener?: HTMLElement | null) => void;
  onOpenVia: (key: string) => void;
  onSheet: () => void;
  onReset: () => void;
  /** Keep the trail open whatever the screen width (the atlas shows it in its own panel). */
  pinned?: boolean;
}) {
  const { done, copy } = useCopy();
  const steps = sheetSteps(bundle, trail);
  const counts = trailCounts(bundle.index, trail);
  const last = trail.keys.length - 1;
  const endsOnContext = isContextType(typeOfKey(trail.keys[last]));
  // Beside the record on a wide screen the trail stays open; above it on a narrow one it starts folded.
  const [open, setOpen] = useState(() => pinned || typeof window === "undefined" || window.matchMedia(WIDE).matches);
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const onChange = () => mq.matches && setOpen(true);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return (
    <section className="ex-trail" aria-label="Evidence trail">
      <details className="ex-trail-fold" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span className="ex-h2">Evidence trail</span>
        <span className="ex-trail-count tnum">{trailCountLine(counts)}</span>
        <span className="ex-trail-cue" aria-hidden="true">{open ? "Hide" : "Show"}</span>
      </summary>
      {trail.via ? (
        <p className="ex-via">
          Found through{" "}
          <button type="button" className="ex-inline-link" onClick={() => onOpenVia(trail.via as string)}>
            {summarize(bundle, trail.via).title}
          </button>
          , a context record. That is not a step.
        </p>
      ) : null}
      <ol className="ex-beds">
        {trail.keys.map((key, i) => {
          const s = summarize(bundle, key);
          const step = i > 0 ? steps[i - 1] : null;
          const cls = step?.view.edge.evidenceClass;
          return (
            <li key={key} className="ex-bed" data-current={i === last ? "yes" : "no"}>
              {step && cls ? (
                <button
                  type="button"
                  className="ex-contact"
                  data-class={cls}
                  aria-pressed={evidence === step.view.edge.id}
                  onClick={(e) => onEvidence(step.view.edge.id, e.currentTarget)}
                  title={ACTION_HINTS.evidence}
                >
                  <span className="ex-contact-rule" aria-hidden="true" />
                  <span className="ex-contact-text">
                    {step.phrase}
                    <span className="ex-contact-class">
                      {EVIDENCE_CLASS_LABELS[cls]}
                      {step.view.boundary ? ` · from ${formatDate(step.view.boundary)}` : ""}
                    </span>
                  </span>
                </button>
              ) : null}
              <div className="ex-bed-body">
                <span className="ex-bed-n tnum" aria-hidden="true">
                  {i + 1}
                </span>
                {i === last ? (
                  <p className="ex-bed-record" aria-current="step">
                    <span className="ex-type">{nodeTypeLabel(typeOfKey(key))}</span>
                    <span className="ex-row-title">{s.title}</span>
                  </p>
                ) : (
                  <button type="button" className="ex-bed-record" onClick={() => onCut(i)} title="Cut the trail back to this record">
                    <span className="ex-type">{nodeTypeLabel(typeOfKey(key))}</span>
                    <span className="ex-row-title">{s.title}</span>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="ex-trail-note">
        {endsOnContext
          ? "The trail ends on a context record. Nothing continues through it."
          : trail.hops.length
            ? "A trail is the order records were read in. It does not link its first record to its last."
            : "Choose a relationship to take the first step."}
      </p>
      </details>
      <div className="ex-trail-actions">
        {trail.hops.length ? (
          <button type="button" className="research-button" onClick={onSheet}>
            Trail sheet
          </button>
        ) : null}
        <button type="button" className="ex-text-button" onClick={() => copy("link", absolute(href))}>
          {done === "link" ? "Link copied" : done === "link-failed" ? "Copy failed. Use the address bar." : "Copy link"}
        </button>
        <button type="button" className="ex-text-button" title={ACTION_HINTS.reset} onClick={onReset}>
          New investigation
        </button>
      </div>
      <span className="sr-only" role="status">
        {done === "link" ? "Link copied." : ""}
      </span>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------
 * The trail sheet: the same trail written out so a colleague can check it.
 * ---------------------------------------------------------------------------------------------------------- */

export function TrailSheet({ bundle, trail, href, integrity, onBack }: { bundle: Bundle; trail: Trail; href: string; integrity: "passed" | "checking" | "unavailable"; onBack: () => void }) {
  const { done, copy } = useCopy();
  const steps = sheetSteps(bundle, trail);
  const counts = trailCounts(bundle.index, trail);
  const first = summarize(bundle, trail.keys[0]);
  const lastKey = trail.keys[trail.keys.length - 1];
  const last = summarize(bundle, lastKey);
  const license = bundle.index.doc.license;
  const url = absolute(href);
  return (
    <article className="ex-sheet" aria-labelledby="ex-sheet-title">
      <div className="ex-sheet-actions">
        <button type="button" className="ex-text-button" onClick={onBack}>
          Back to the Atlas
        </button>
        <span className="ex-sheet-buttons">
          <button type="button" className="ex-text-button" onClick={() => copy("link", url)}>
            {done === "link" ? "Link copied" : "Copy link"}
          </button>
          <button type="button" className="ex-text-button" onClick={() => copy("text", sheetText(bundle, trail, url))}>
            {done === "text" ? "Text copied" : "Copy as text"}
          </button>
          <button type="button" className="ex-text-button" onClick={() => window.print()}>
            Print
          </button>
        </span>
        <span className="sr-only" role="status">
          {done === "link" ? "Link copied." : done === "text" ? "Sheet copied as text." : done ? "Copy failed." : ""}
        </span>
      </div>
      <header className="ex-sheet-head">
        <p className="kicker">Stratellar Intelligence Atlas · Trail sheet</p>
        <h2 id="ex-sheet-title" className="ex-sheet-title" tabIndex={-1}>
          A trail of {trail.keys.length} {trail.keys.length === 1 ? "record" : "records"}
        </h2>
        <dl className="ex-sheet-ends">
          <div>
            <dt>Starts at</dt>
            <dd>{first.title}</dd>
          </div>
          {trail.keys.length > 1 ? (
            <div>
              <dt>Ends at</dt>
              <dd>{last.title}</dd>
            </div>
          ) : null}
        </dl>
        <p className="ex-sheet-count">
          {trailCountLine(counts)}.
          {trail.via ? ` The first record was found through the context record ${summarize(bundle, trail.via).title}; that is not a step.` : ""}
        </p>
      </header>

      <section className="ex-sheet-limits" aria-labelledby="ex-sheet-limits-title">
        <h3 id="ex-sheet-limits-title" className="ex-h3">
          Reading this trail
        </h3>
        <ul>
          {TRAIL_LIMITS.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      <ol className="ex-sheet-steps">
        <li className="ex-sheet-record">
          <SheetRecord bundle={bundle} recordKey={trail.keys[0]} n={1} />
        </li>
        {steps.map((s) => (
          <li key={s.view.edge.id} className="ex-sheet-step" data-class={s.view.edge.evidenceClass}>
            <div className="ex-sheet-link">
              <p className="ex-sheet-phrase">
                <ClassMark evidenceClass={s.view.edge.evidenceClass} />
                <span>
                  Step {s.n}: {s.phrase}
                </span>
                <span className="ex-class-word">{s.view.classLabel}</span>
              </p>
              <dl className="ex-ev-facts">
                {s.view.meaning ? (
                  <div>
                    <dt>Means</dt>
                    <dd>{s.view.meaning}</dd>
                  </div>
                ) : null}
                {s.view.doesNotMean ? (
                  <div>
                    <dt>Does not mean</dt>
                    <dd>{s.view.doesNotMean}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Basis</dt>
                  <dd>
                    {s.view.attestation}. {s.view.granularity}.{s.view.moneyAllocation ? ` ${s.view.moneyAllocation}.` : ""}
                  </dd>
                </div>
                <div>
                  <dt>Evidence date</dt>
                  <dd>{s.view.boundary ? `Public from ${formatDate(s.view.boundary)}.` : "No publication date is stated on the cited sources."}</dd>
                </div>
                <div>
                  <dt>Sources</dt>
                  <dd>
                    {s.view.citations.length ? (
                      <ul className="ex-sheet-sources">
                        {s.view.citations.map((c, i) => (
                          <li key={`${c.sourceId}-${i}`}>
                            {c.url ? (
                              <a href={c.url} rel="noopener noreferrer" target="_blank">
                                {c.title}
                              </a>
                            ) : (
                              c.title
                            )}
                            {c.publisher ? `, ${c.publisher}` : ""}
                            {c.published ? `, published ${formatDate(c.published)}` : ", publication date not stated"}
                            {c.accessed ? `, accessed ${formatDate(c.accessed)}` : ""}
                            {c.locator ? `. ${c.locator}` : ""}
                            {c.url ? <span className="ex-print-url"> {c.url}</span> : null}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "No source is cited for this relationship."
                    )}
                  </dd>
                </div>
              </dl>
            </div>
            <SheetRecord bundle={bundle} recordKey={s.toKey} n={s.n + 1} />
          </li>
        ))}
      </ol>

      <footer className="ex-sheet-foot">
        <h3 className="ex-h3">Release</h3>
        {releaseLines(bundle).map((l, i) => (
          <p key={l} className={i ? "ex-digest mono-id" : undefined}>
            {l}
          </p>
        ))}
        <p>
          {integrity === "passed"
            ? "Integrity check passed in this browser: the loaded files match the digests the release declares. The check does not authenticate the publisher."
            : integrity === "checking"
              ? "The integrity check was still running when this sheet was opened."
              : "This browser could not run the integrity check."}
        </p>
        <p className="ex-print-url ex-sheet-url">{url}</p>
        <p>
          {license.name}. {license.statement}
        </p>
      </footer>
    </article>
  );
}

function SheetRecord({ bundle, recordKey, n }: { bundle: Bundle; recordKey: string; n: number }) {
  const d = describe(bundle, recordKey);
  const type = typeOfKey(recordKey);
  return (
    <div className="ex-sheet-bed">
      <span className="ex-bed-n tnum" aria-hidden="true">
        {n}
      </span>
      <div>
        <p className="ex-record-kicker">
          <span className="ex-type">{nodeTypeLabel(type)}</span>
          {isContextType(type) ? <span className="ex-context-tag">Context record</span> : null}
          <span className="mono-id">{recordKey}</span>
        </p>
        <p className="ex-sheet-record-title">{d.title}</p>
        {d.subtitle ? <p className="ex-row-sub">{d.subtitle}</p> : null}
        {d.page ? (
          <p className="ex-row-sub">
            <a className="link-quiet" href={d.page}>
              Full record
            </a>
            <span className="ex-print-url"> {absolute(d.page)}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
