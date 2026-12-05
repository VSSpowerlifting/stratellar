/**
 * Legal status of every control clause on the corpus legal-status cutoff,
 * derived with the same rules as the control-measures CSV. Prerendered from
 * the static seed. See lib/control-status.ts.
 */
import { buildControlStatusReport } from "@/lib/control-status";

export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify(buildControlStatusReport(), null, 2), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
