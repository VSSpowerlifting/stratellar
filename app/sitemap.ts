import type { MetadataRoute } from "next";
import { site, nav, secondaryNav } from "@/lib/site";
import {
  getAllControlMeasures,
  getAllEvents,
  getAllFinancialCommitments,
  getAllJurisdictions,
  getAllMaterials,
  getAllOrganizations,
  getAllProgrammes,
  getAllProjects,
  getAllSources,
} from "@/lib/data";

/**
 * Static sitemap. `lastModified` uses `site.revisedOn`, not the build clock:
 * a timestamp that moves on every rebuild tells a crawler the content changed
 * when it did not, and this project's whole claim is that its dates mean
 * something.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(site.revisedOn);
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    lastModified,
    changeFrequency: "monthly",
    priority,
  });

  return [
    entry("", 1),
    // `nav` already lists every top-level page (including /search and
    // /coverage), so listing them again here would duplicate sitemap
    // entries — a crawler-facing correctness bug, not a cosmetic one.
    ...[...nav, ...secondaryNav].map((n) => n.href === "/work"
      ? { ...entry(n.href, 0.8), lastModified: new Date("2026-12-02") }
      : entry(n.href, 0.8)),
    { ...entry("/work/interzona", 0.8), lastModified: new Date("2026-12-02") },
    entry("/explore", 0.8),
    entry("/data/guide", 0.6),
    { url: `${site.url}/research/mp-materials-10x-financing`, lastModified: new Date("2026-12-01"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/research/second-source-traction-magnets`, lastModified: new Date("2026-11-30"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/research/china-export-control-suspension-extension`, lastModified: new Date("2026-11-09"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/research/escondida-copper`, lastModified: new Date("2026-11-05"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/research/hemerdon-financing`, lastModified: new Date("2026-11-05"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/research/antimony-supply-resilience`, lastModified: new Date("2026-11-04"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/research/tungsten-supply-security`, lastModified: new Date("2026-11-03"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/markets`, lastModified: new Date("2026-11-03"), changeFrequency: "monthly", priority: 0.8 },
    ...getAllEvents().map((e) => entry(`/events/${e.id}`, 0.9)),
    ...getAllMaterials().map((m) => entry(`/materials/${m.slug}`, 0.7)),
    ...getAllJurisdictions().map((j) => entry(`/actors/${j.code.toLowerCase()}`, 0.7)),
    ...getAllFinancialCommitments().map((c) => entry(`/capital/${c.id}`, 0.7)),
    ...getAllControlMeasures().map((m) => entry(`/controls/${m.id}`, 0.7)),
    ...getAllOrganizations().map((o) => entry(`/organizations/${o.id}`, 0.6)),
    entry("/projects/compare", 0.7),
    ...getAllProjects().map((p) => entry(`/projects/${p.id}`, 0.7)),
    ...getAllProgrammes().map((g) => entry(`/programmes/${g.id}`, 0.6)),
    ...getAllSources().map((s) => entry(`/sources/${s.id}`, 0.6)),
  ];
}
