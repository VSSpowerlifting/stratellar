/**
 * Legal status of each control clause on the corpus legal-status cutoff
 * (`site.legalStatusAsOf`), served as JSON at `/api/v1/control-status` and as
 * the `statusOn` block of `/api/v1/control-measures/{id}`.
 *
 * Every value comes from the shared rules in `lib/capital-control.ts`
 * (`controlEntryOn`, `scheduledControlEntry`, `controlEndPassed`), the same
 * rules the control-measures CSV uses. One difference is deliberate: where no
 * entry is in effect on the cutoff, `inEffect` is null here, while the CSV's
 * currentStatus columns fall back to the first recorded entry.
 *
 * Entries are returned verbatim as recorded in `statusHistory`; nothing is
 * inferred beyond the dates the sources give.
 */
import { controlEndPassed, controlEntryOn, scheduledControlEntry } from "./capital-control";
import { getAllControlMeasures } from "./data";
import { site } from "./site";
import type { ControlMeasure, ControlStatusEntry } from "./types";

export const CONTROL_STATUS_PATH = "/api/v1/control-status";

export type ControlStatusOn = {
  /** The cutoff the status is evaluated on (`legalStatusAsOf`). */
  asOf: string;
  /** The status entry in effect on `asOf`, verbatim; null when none is. */
  inEffect: ControlStatusEntry | null;
  /** The first entry dated after `asOf`, verbatim; null when none is recorded. */
  scheduled: ControlStatusEntry | null;
  /** True when the in-effect entry's inclusive `until` is before `asOf` and no later entry is recorded. */
  endPassed: boolean;
};

export function controlStatusOn(measure: ControlMeasure, asOf: string = site.legalStatusAsOf): ControlStatusOn {
  return {
    asOf,
    inEffect: controlEntryOn(measure, asOf),
    scheduled: scheduledControlEntry(measure, asOf),
    endPassed: controlEndPassed(measure, asOf),
  };
}

export const CONTROL_STATUS_RULES = {
  inEffect:
    "The last dated status entry on or before asOf. An undated entry that follows an eligible dated entry in the recorded sequence is taken as in effect; its own effective date remains unknown. Null when no entry is in effect on asOf (the control-measures CSV instead shows the first recorded entry in that case).",
  scheduled: "The first status entry dated after asOf. It is not in effect yet.",
  endPassed:
    "True when the in-effect entry's until is before asOf and no later entry is recorded. until is inclusive. A passed end means the corpus records no operative status after it; it does not infer renewal or expiry.",
  entries: "Entries are copied verbatim from statusHistory, including sourceId; until is null or absent where the source states no end; treat both as no stated end.",
};

export function buildControlStatusReport() {
  const asOf = site.legalStatusAsOf;
  return {
    asOf,
    rules: CONTROL_STATUS_RULES,
    measures: getAllControlMeasures().map((m) => ({ id: m.id, eventId: m.eventId, ...controlStatusOn(m, asOf) })),
  };
}
