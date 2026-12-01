import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { antimonyTradeoff, hemerdonFinding, suspensionStatus, tungstenStages } from "@/lib/work-examples";
import { formatDateLongUS } from "@/lib/format";

/**
 * The evidence card: one web-native preview of Stratellar's work, used on the homepage and Advisory. Every card has
 * the same anatomy (a small label, one statement that links to its destination, one graphic, and a source line),
 * so a record, a finding and a trade-off read as one family while their subjects stay distinct. The card is a
 * plate: hairline frame, paper ground, square corners, no shadow. Malachite marks the single element that carries
 * the finding; everything else is ink and rule.
 *
 * The statement's link is stretched over the whole card, so the card is one target; a source link in the footer
 * sits above it and stays separately reachable.
 */
export function EvidenceCard({
  label,
  tag,
  href,
  statement,
  children,
  note,
  source,
  className,
}: {
  label: string;
  /** A short qualifier set apart from the label, such as "Illustrative" or an as-of date. */
  tag?: string;
  href: string;
  statement: ReactNode;
  children: ReactNode;
  note?: ReactNode;
  source: ReactNode;
  className?: string;
}) {
  return (
    <article className={cn("evidence-card relative flex h-full min-w-0 flex-col border border-border bg-plate p-5 text-left sm:p-6", className)}>
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 font-display text-xs leading-5 text-muted">
        <span>{label}</span>
        {tag ? <span className="text-faint">{tag}</span> : null}
      </p>
      <p className="mt-2 font-display text-[1.3125rem] font-semibold tracking-[-0.012em] leading-[1.25] text-pretty text-foreground">
        <Link href={href} className="evidence-link after:absolute after:inset-0">
          {statement}
        </Link>
      </p>
      <div className="mt-5">{children}</div>
      {note ? <p className="mt-4 font-display text-xs leading-5 text-muted">{note}</p> : null}
      {/* At least 1.25rem above the source line; when the card stretches to its row, the spare height goes here. */}
      <span aria-hidden className="block min-h-5 flex-1" />
      {/* Links in the source line sit above the stretched statement link so a pointer reaches them too. */}
      <p className="border-t border-border pt-3 font-display text-xs leading-5 text-faint [&_a]:relative [&_a]:z-10">
        {source}
      </p>
    </article>
  );
}

/** The emphasised figure inside a statement: the one malachite element in the card. */
export function Figure({ children }: { children: ReactNode }) {
  return <span className="tnum text-accent">{children}</span>;
}

/* ---------- Graphics: one per kind of evidence ---------- */

/** A record's fields, as the record page sets them: label on the left, value on the right, hairline between rows. */
export function RecordFields({ rows, caption }: { rows: { label: string; value: ReactNode }[]; caption: string }) {
  return (
    <table className="w-full border-collapse border-b border-border text-left">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className="border-t border-border align-baseline">
            <th scope="row" className="w-[4.25rem] py-1.5 pr-3 font-display text-xs leading-5 font-normal text-muted">
              {r.label}
            </th>
            <td className="py-1.5 font-display text-[0.8125rem] leading-5 text-foreground">{r.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A filled square: the status mark shared by the record and the status count. */
function Square({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2.5 shrink-0 border",
        filled ? "border-accent bg-accent" : "border-foreground bg-transparent",
        className,
      )}
    />
  );
}

export function StatusValue({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-baseline gap-2">
      <Square filled className="translate-y-px" />
      <span>{children}</span>
    </span>
  );
}

/**
 * Hemerdon: the £71 million headline split by instrument, widths proportional to the stated amounts. The two
 * committed instruments are solid; the accordion is drawn as an outline because it is an option, not money
 * committed. The legend names each instrument; nothing is summed in the graphic.
 */
export function FinancingSplit() {
  const total = hemerdonFinding.parts.reduce((s, p) => s + p.value, 0);
  return (
    <figure className="m-0">
      <div aria-hidden className="flex h-7 gap-[3px]">
        {hemerdonFinding.parts.map((p) => (
          <span
            key={p.key}
            style={{ flexGrow: p.value / total }}
            className={cn(
              "block basis-0",
              p.key === "equity" && "bg-foreground",
              p.key === "loan" && "bg-border-strong",
              !p.committed && "border border-dashed border-accent bg-malachite-tint",
            )}
          />
        ))}
      </div>
      <figcaption>
        <ul className="m-0 mt-4 list-none border-b border-border p-0 font-display text-xs leading-5">
          {hemerdonFinding.parts.map((p) => (
            <li key={p.key} className="flex items-baseline justify-between gap-3 border-t border-border py-1.5">
              <span className="inline-flex items-baseline gap-2 text-foreground">
                <span
                  aria-hidden
                  className={cn(
                    "inline-block size-2.5 shrink-0 translate-y-px",
                    p.key === "equity" && "bg-foreground",
                    p.key === "loan" && "bg-border-strong",
                    !p.committed && "border border-dashed border-accent bg-malachite-tint",
                  )}
                />
                {p.label}
              </span>
              <span className={cn("tnum font-display text-lg font-medium leading-6", p.committed ? "text-foreground" : "text-accent")}>{p.amount}</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

/**
 * Antimony: two stock levels against the hypothetical buyer's cash ceiling, on one zero-based dollar scale. The
 * ceiling is the dashed rule; the shorter option sits under it only on the condition the statement names.
 */
export function CeilingComparison() {
  const { ceiling, scaleMax, options } = antimonyTradeoff;
  const at = (v: number) => `${(v / scaleMax) * 100}%`;
  return (
    <figure className="m-0">
      <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-3">
        <div className="space-y-3 font-display text-xs leading-4">
          {options.map((o) => (
            <p key={o.key} className="flex h-8 flex-col justify-center">
              <span className="text-foreground">{o.months} months</span>
              <span className="tnum text-muted">{o.cash}</span>
            </p>
          ))}
        </div>
        <div className="relative space-y-3" aria-hidden>
          {options.map((o, i) => (
            <div key={o.key} className="flex h-8 items-center">
              <span
                style={{ width: at(o.value) }}
                className={cn("block h-4", i === 0 ? "bg-accent" : "bg-foreground")}
              />
            </div>
          ))}
          <span
            style={{ left: at(ceiling.value) }}
            className="absolute -top-1 -bottom-1 block border-l border-dashed border-foreground"
          />
        </div>
      </div>
      <figcaption className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-3 pt-1.5 font-display text-xs leading-5 text-muted">
        <span />
        <span className="relative block h-5">
          <span style={{ right: `${100 - (ceiling.value / scaleMax) * 100}%` }} className="absolute top-0 whitespace-nowrap pr-1.5">
            {ceiling.label}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

/** China's controls on the study's cutoff: one rule still operative, six announcements paused, one square each. */
export function StatusCount() {
  const { inForce, suspended } = suspensionStatus;
  return (
    <figure className="m-0">
      <div aria-hidden className="flex gap-1.5">
        {Array.from({ length: inForce.count + suspended.count }, (_, i) => (
          <Square key={i} filled={i < inForce.count} className="size-5 sm:size-6" />
        ))}
      </div>
      <figcaption>
        <ul className="m-0 mt-4 list-none space-y-2.5 p-0 font-display text-xs leading-5">
          {[
            { filled: true, ...inForce },
            { filled: false, ...suspended },
          ].map((row) => (
            <li key={row.label} className="grid grid-cols-[0.625rem_minmax(0,1fr)] gap-x-2.5">
              <Square filled={row.filled} className="mt-[0.3125rem]" />
              <span>
                <span className="text-foreground">{row.label}.</span>{" "}
                <span className="text-muted">{row.note}.</span>
              </span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

/** EU tungsten: each project's reported stage on one shared three-step ladder. */
export function StageLadder() {
  const { stages, projects } = tungstenStages;
  return (
    <figure className="m-0">
      <div className="grid grid-cols-3 gap-x-[3px] font-display text-xs leading-4 text-muted">
        {stages.map((s) => (
          <span key={s} className="pb-1.5">{s}</span>
        ))}
      </div>
      <ul className="m-0 list-none space-y-3 p-0">
        {projects.map((p) => (
          <li key={p.name}>
            <div aria-hidden className="grid grid-cols-3 gap-x-[3px]">
              {stages.map((s, i) => (
                <span
                  key={s}
                  className={cn("block h-3 border", i < p.reached ? "border-accent bg-accent" : "border-border-strong")}
                />
              ))}
            </div>
            <p className="mt-1.5 font-display text-xs leading-5">
              <span className="text-foreground">{p.name}.</span>{" "}
              <span className="text-muted">
                {stages[p.reached - 1]}. {p.note}.
              </span>
            </p>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/* ---------- The cards themselves, so the homepage and Advisory share one wording ---------- */

export function HemerdonCard({ label = "Research finding", className }: { label?: string; className?: string }) {
  return (
    <EvidenceCard
      label={label}
      tag={`${hemerdonFinding.provider}, August 2026`}
      href={hemerdonFinding.study}
      statement={
        <>
          <Figure>£10m</Figure> of the £71m Hemerdon headline is an option the lender has yet to commit.
        </>
      }
      note="Equity and the core loan make up £61m. Tungsten West reported the core loan fully drawn by September 2, 2026."
      source={<>From {hemerdonFinding.studyTitle}</>}
      className={className}
    >
      <FinancingSplit />
    </EvidenceCard>
  );
}

export function AntimonyCard({ label = "Decision", className }: { label?: string; className?: string }) {
  return (
    <EvidenceCard
      label={label}
      tag="Illustrative · hypothetical buyer"
      href={antimonyTradeoff.study}
      statement={
        <>
          <Figure>Five months</Figure> of antimony stock covers an eight-month interruption, if a second supplier
          qualifies.
        </>
      }
      note="Nine months also covers it but ties up $4.13m, above the buyer’s $3m ceiling. Modeled for 100 t of contained antimony a year."
      source={<>From {antimonyTradeoff.studyTitle}</>}
      className={className}
    >
      <CeilingComparison />
    </EvidenceCard>
  );
}

export function SuspensionCard({ label = "Regulatory status", className }: { label?: string; className?: string }) {
  return (
    <EvidenceCard
      label={label}
      tag={`As of ${formatDateLongUS(suspensionStatus.asOf)}`}
      href={suspensionStatus.study}
      statement={
        <>
          China’s April 2025 rare-earth licensing <Figure>still applies</Figure> while six later announcements are
          paused.
        </>
      }
      source={<>From {suspensionStatus.studyTitle}</>}
      className={className}
    >
      <StatusCount />
    </EvidenceCard>
  );
}

export function TungstenCard({ label = "Project stages", className }: { label?: string; className?: string }) {
  return (
    <EvidenceCard
      label={label}
      tag="EU Strategic Projects"
      href={tungstenStages.study}
      statement={
        <>
          Two EU tungsten Strategic Projects start from different points: one <Figure>under construction</Figure>, one
          awaiting an investment decision.
        </>
      }
      source={<>From {tungstenStages.studyTitle}; stages as each developer reports them</>}
      className={className}
    >
      <StageLadder />
    </EvidenceCard>
  );
}
