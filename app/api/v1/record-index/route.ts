/**
 * Record index: a SHA-256 digest per served record, per collection and for the
 * corpus, for change detection without re-downloading the corpus. Prerendered
 * from the static seed. See lib/record-index.ts for the canonical form.
 */
import { buildRecordIndex } from "@/lib/record-index";

export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify(buildRecordIndex(), null, 2), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
