/**
 * Plain-language descriptions for the corpus comparison. Deterministic: dates go
 * through `lib/format.ts` (no locale), labels through `lib/labels.ts`.
 */
import { formatDate } from "../../lib/format";
import {
  controlMeasureTypeLabels,
  controlStatusLabels,
  designationStatusLabels,
  financialInstrumentLabels,
  financialStatusLabels,
  implementationStatusLabels,
  jurisdictionLabels,
} from "../../lib/labels";
import type { ControlStatusRule, PublishedControlStatus } from "./model";
import type { DerivedState } from "./rules";

const MAPS: Record<string, Record<string, string>> = {
  controlStatus: controlStatusLabels,
  controlMeasureType: controlMeasureTypeLabels,
  financialStatus: financialStatusLabels,
  implementationStatus: implementationStatusLabels,
  financialInstrument: financialInstrumentLabels,
  designationStatus: designationStatusLabels,
  jurisdiction: jurisdictionLabels,
};

/** Display label; unknown keys fall back to the raw value with underscores spaced. */
export function labelFor(kind: string, key: string | null | undefined): string {
  if (key === null || key === undefined || key === "") return "not stated";
  const label = MAPS[kind]?.[key];
  if (label) return label;
  const spaced = key.replace(/_/g, " ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/** "2026-11-10" → "10 Nov 2026"; null → "date not stated". */
export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "date not stated";
  return formatDate(iso);
}

const BASIS: Record<string, string> = {
  stated: "dated",
  source_published: "undated; evidenced by its source's publication date",
  review_checked: "undated; evidenced by SMPT's review date",
  source_accessed: "undated; evidenced only by SMPT's access date",
};

export function describeState(d: DerivedState): string {
  switch (d.kind) {
    case "control": {
      const { inEffect, scheduled, endPassed } = d.state;
      const parts: string[] = [];
      if (!inEffect) parts.push("not yet announced");
      else
        parts.push(
          `${labelFor("controlStatus", inEffect.status)} (from ${fmtDate(inEffect.date)}${inEffect.until ? `; until ${fmtDate(inEffect.until)}` : ""})`,
        );
      if (scheduled)
        parts.push(`scheduled: ${labelFor("controlStatus", scheduled.status).toLowerCase()} from ${fmtDate(scheduled.date)}`);
      if (endPassed) parts.push("stated end passed, no later entry recorded");
      return parts.join("; ");
    }
    case "financing": {
      const { financialAsOf, financialLast, implementationLast, implementationDatedAfterClock, amountAsOf } = d.state;
      const parts: string[] = [];
      parts.push(
        financialAsOf
          ? `${labelFor("financialStatus", financialAsOf.status)} (${financialAsOf.basis === "stated" ? `dated ${fmtDate(financialAsOf.date)}` : `${BASIS[financialAsOf.basis ?? ""] ?? "undated"} ${fmtDate(financialAsOf.boundary)}`})`
          : "no financial status evidenced by this date",
      );
      if (financialLast && financialAsOf && financialLast.index !== financialAsOf.index)
        parts.push(`last recorded entry: ${labelFor("financialStatus", financialLast.status)}`);
      parts.push(`implementation ${implementationLast ? labelFor("implementationStatus", implementationLast.status).toLowerCase() : "not recorded"}`);
      if (implementationDatedAfterClock) parts.push(`${implementationDatedAfterClock} implementation entr${implementationDatedAfterClock === 1 ? "y" : "ies"} dated after the clock`);
      if (amountAsOf.kind !== "history_unreviewed") parts.push(`amount on this date: ${amountAsOf.kind.replace(/_/g, " ")}${amountAsOf.value ? ` ${amountAsOf.value} ${amountAsOf.currency ?? ""}`.trimEnd() : ""}`);
      return parts.join("; ");
    }
    case "designation": {
      const { last, datedAfterClock } = d.state;
      return `${last ? `${labelFor("designationStatus", last.status)} (${fmtDate(last.date)})` : "no status recorded"}${datedAfterClock ? `; ${datedAfterClock} entr${datedAfterClock === 1 ? "y" : "ies"} dated after the clock` : ""}`;
    }
    case "milestone": {
      const s = d.state;
      const when = s.occurredOn ? `occurred ${fmtDate(s.occurredOn)}` : s.targetOn ? `target ${fmtDate(s.targetOn)}` : "date not stated";
      return [`${s.claimMode ?? "mode not stated"}, ${when}`, s.targetPassedWithoutOccurrence && "target date passed with no occurrence recorded (not promoted)", s.reviewedAfterClock && "review dated after the cutoff"]
        .filter(Boolean)
        .join("; ");
    }
    case "event":
      return d.state.datedAfterClock ? "dated after the cutoff" : "dated on or before the cutoff";
  }
}

export function publishedControlText(p: PublishedControlStatus, rule: ControlStatusRule | null): string {
  const core = `${labelFor("controlStatus", p.status)} (from ${fmtDate(p.date)}${p.until ? `; until ${fmtDate(p.until)}` : ""})`;
  const sched = p.scheduledStatus ? `; scheduled: ${labelFor("controlStatus", p.scheduledStatus).toLowerCase()} from ${fmtDate(p.scheduledFrom)}` : "";
  const how = rule === "last_recorded_entry" ? " [last recorded entry]" : rule === "in_effect_on_legal_status_date" ? ` [in effect on ${fmtDate(p.statusAsOf)}]` : "";
  return core + sched + how;
}
