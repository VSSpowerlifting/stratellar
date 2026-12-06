import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { Atlas } from "@/components/explorer/atlas";
import "./explorer.css";
import "./atlas.css";

// The Atlas has its own product typography, loaded for this route only.
const atlasSans = Archivo({ subsets: ["latin"], variable: "--font-atlas", display: "swap" });

export const metadata: Metadata = {
  title: "Intelligence Atlas",
  description:
    "An interactive atlas of recorded relationships between policy actions, control clauses, financing, projects and organizations in strategic materials. Each line is one recorded relationship, shown with its cited sources and its data release.",
  alternates: { canonical: "/intelligence/explorer" },
};

/**
 * The Intelligence Atlas. The server renders an empty frame; the atlas runs in the browser over the public API
 * files (`/api/v1/relationships`, the record lists it names, `/api/v1/record-index` and
 * `/api/v1/control-status`). Nothing is bundled into the page and no other data source is read.
 */
export default function IntelligenceAtlasPage() {
  return (
    <div className={atlasSans.variable}>
      <Atlas />
    </div>
  );
}
