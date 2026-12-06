import type { Metadata } from "next";
import { Atlas } from "@/components/explorer/atlas";
import "./explorer.css";
import "./atlas.css";

export const metadata: Metadata = {
  title: "Intelligence Atlas",
  description:
    "An interactive atlas of recorded relationships between policy actions, control clauses, financing, projects and organizations in strategic materials. Each line is a served relationship with its sources and the release it was read on.",
  alternates: { canonical: "/intelligence/explorer" },
};

/**
 * The Intelligence Atlas. The server renders an empty frame; the atlas runs in the browser over the public API
 * files (`/api/v1/relationships`, the record lists it names, `/api/v1/record-index` and
 * `/api/v1/control-status`). Nothing is bundled into the page and no other data source is read.
 */
export default function IntelligenceAtlasPage() {
  return <Atlas />;
}
