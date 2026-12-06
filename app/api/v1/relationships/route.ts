/**
 * The connected Intelligence API: every published record as a node and every structural or
 * evidenced relationship as an edge, with the rules for reading them. See lib/public-relationships.ts
 * and docs/engineering/graph/relationships-api.md. Additive: no existing response changes.
 */
import { publicRelationships } from "@/lib/public-relationships";

export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify(publicRelationships(), null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
