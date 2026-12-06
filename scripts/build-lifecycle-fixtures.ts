/**
 * Generates the synthetic acceptance fixtures R1, R2 and R3 under tests/fixtures/lifecycle/.
 *
 *   npx tsx scripts/build-lifecycle-fixtures.ts
 *
 * Every record is synthetic: ids start with `syn-` (collection prefixes follow, for example
 * `org-syn-`), names are fictional and source URLs use example.org. No real organization,
 * instrument or document appears. The fixtures exercise the lifecycle rules of lib/lifecycle.ts and
 * lib/release-changes.ts and feed the independent consumer docs/engineering/graph/release-consumer.mjs.
 *
 * The story, release by release (dates are synthetic):
 *
 *   R1  releasedOn 2026-01-15. Baseline corpus. Two organizations share the name "Meridian Resources"
 *       and are declared distinct (name_disambiguation). A control measure (ctl-syn-licensing) is in
 *       force until 2026-02-28. A suspension (ctl-syn-suspension) runs until 2026-06-30.
 *   R2  releasedOn 2026-03-10.
 *       - correction     src-syn-alpha: title corrected.
 *       - development    ctl-syn-licensing: a renewal entry is appended to statusHistory.
 *       - withdrawal     src-syn-gamma leaves the corpus; evt-syn-2023-old still cites it.
 *       - merge          org-syn-aurora-b into org-syn-aurora-a; fin-syn-grant-1 is repointed (correction).
 *       - split          org-syn-delta-holdings into org-syn-delta-north and org-syn-delta-south;
 *                        prj-syn-ridge is repointed to the successors (correction).
 *       - supersession   evt-syn-2024-measure gains supersededByEventId (development; both events stay).
 *       - unannotated    org-syn-meridian-ca gains an alias with no annotation (modified.unclassified).
 *   R3  releasedOn 2026-06-20.
 *       - development    fin-syn-loan-1: a disbursement entry is appended.
 *       - unannotated    src-syn-alpha is edited again with no annotation: modified.unclassified,
 *                        although its R1 to R2 correction is still annotated.
 *       - added          prj-syn-ford, a new project.
 *
 * Output is deterministic: JSON with two-space indent and a trailing newline, no clocks, annotations
 * bound to digests and fields computed by the release-check functions themselves.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { LIFECYCLE_SCHEMA, type LifecycleEntry, type LifecycleRegistry } from "../lib/lifecycle";
import { recordDigest } from "../lib/record-index";
import { buildReleaseIndex, changedFieldPaths, COLLECTION_KEYS, type Release, type ReleaseRecord } from "../lib/release-changes";

export const FIXTURE_DIR = path.join("tests", "fixtures", "lifecycle");
export const FIXTURE_RELEASES = ["R1", "R2", "R3"] as const;

type Rec = ReleaseRecord;
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

const src = (id: string, title: string): Rec => ({
  id,
  title,
  publisher: "Example Registry Office",
  url: `https://example.org/${id}`,
  language: "en",
  datePublished: "2025-01-10",
  dateAccessed: "2025-12-01",
  sourceType: "official_document",
  confidence: "high",
  notes: null,
});
const org = (id: string, name: string, extra: Partial<Rec> = {}): Rec => ({
  id,
  name,
  nameOriginal: null,
  aliases: [],
  kind: "company",
  countryCode: "ZZ",
  actor: null,
  parents: [],
  evidence: [{ sourceId: "src-syn-alpha", supports: ["name"], evidence: "explicit" }],
  notes: null,
  ...extra,
});

function r1(): Release {
  const collections: Release["collections"] = Object.fromEntries(COLLECTION_KEYS.map((k) => [k, [] as Rec[]]));
  collections.sources = [
    src("src-syn-alpha", "Synthetic Measure Notice Number 1"),
    src("src-syn-beta", "Synthetic Measure Notice Number 2"),
    src("src-syn-gamma", "Synthetic Archived Circular"),
  ];
  collections.events = [
    { id: "evt-syn-2023-old", date: "2023-05-01", titleEn: "Synthetic Archived Measure", policyStatus: "superseded", supersededByEventId: null, sourceIds: ["src-syn-gamma", "src-syn-beta"] },
    { id: "evt-syn-2024-measure", date: "2024-04-01", titleEn: "Synthetic Licensing Measure", policyStatus: "in_force", supersededByEventId: null, sourceIds: ["src-syn-alpha"] },
    { id: "evt-syn-2025-measure", date: "2025-03-01", titleEn: "Synthetic Replacement Measure", policyStatus: "in_force", supersededByEventId: null, sourceIds: ["src-syn-beta"] },
  ];
  collections.organizations = [
    org("org-syn-aurora-a", "Aurora Synthetic Minerals Ltd"),
    org("org-syn-aurora-b", "Aurora Synthetic Minerals Limited"),
    org("org-syn-delta-holdings", "Delta Synthetic Holdings", { kind: "holding_company" }),
    org("org-syn-meridian-ca", "Meridian Resources", { countryCode: "CA" }),
    org("org-syn-meridian-us", "Meridian Resources", { countryCode: "US" }),
  ];
  collections.projects = [
    { id: "prj-syn-ridge", name: "Synthetic Ridge Project", sponsorOrgIds: ["org-syn-delta-holdings"], materialIds: ["syn-material"], evidence: [{ sourceId: "src-syn-beta", supports: ["name"], evidence: "explicit" }], notes: null },
  ];
  collections.financialCommitments = [
    {
      id: "fin-syn-grant-1",
      eventId: "evt-syn-2025-measure",
      providerOrgIds: ["org-syn-meridian-us"],
      recipientOrgIds: ["org-syn-aurora-b"],
      projectId: "prj-syn-ridge",
      amount: { value: "1000000", currency: "ZZD", amountAsStated: "ZZD 1,000,000" },
      financialStatusHistory: [{ status: "announced", date: "2025-03-05", sourceId: "src-syn-beta", note: null }],
      evidence: [{ sourceId: "src-syn-beta", supports: ["amount", "status"], evidence: "explicit" }],
    },
    {
      id: "fin-syn-loan-1",
      eventId: "evt-syn-2025-measure",
      providerOrgIds: ["org-syn-meridian-ca"],
      recipientOrgIds: ["org-syn-aurora-a"],
      projectId: "prj-syn-ridge",
      amount: { value: "250000", currency: "ZZD", amountAsStated: "ZZD 250,000" },
      financialStatusHistory: [{ status: "contracted", date: "2025-06-01", sourceId: "src-syn-beta", note: null }],
      evidence: [{ sourceId: "src-syn-beta", supports: ["amount", "status"], evidence: "explicit" }],
    },
  ];
  collections.controlMeasures = [
    {
      id: "ctl-syn-licensing",
      eventId: "evt-syn-2024-measure",
      measureType: "export_licensing",
      statusHistory: [{ status: "in_force", date: "2025-03-01", until: "2026-02-28", sourceId: "src-syn-alpha" }],
      evidence: [{ sourceId: "src-syn-alpha", supports: ["status"], evidence: "explicit" }],
    },
    {
      id: "ctl-syn-suspension",
      eventId: "evt-syn-2025-measure",
      measureType: "export_prohibition",
      statusHistory: [
        { status: "announced", date: null, sourceId: "src-syn-beta" },
        { status: "scheduled", date: "2025-12-01", until: "2026-02-28", sourceId: "src-syn-beta" },
        { status: "suspended", date: "2026-03-01", until: "2026-06-30", sourceId: "src-syn-beta" },
      ],
      evidence: [{ sourceId: "src-syn-beta", supports: ["status"], evidence: "explicit" }],
    },
  ];
  return { collections };
}

function r2(): Release {
  const h = clone(r1());
  const c = h.collections;
  c.sources = c.sources.filter((s) => s.id !== "src-syn-gamma");
  c.sources[0].title = "Synthetic Measure Notice Number 1 (corrected title)";
  c.events.find((e) => e.id === "evt-syn-2024-measure")!.supersededByEventId = "evt-syn-2025-measure";
  c.events.find((e) => e.id === "evt-syn-2024-measure")!.policyStatus = "superseded";
  c.organizations = c.organizations.filter((o) => o.id !== "org-syn-aurora-b" && o.id !== "org-syn-delta-holdings");
  c.organizations.push(
    org("org-syn-delta-north", "Delta Synthetic North", { parents: [] }),
    org("org-syn-delta-south", "Delta Synthetic South", { parents: [] }),
  );
  c.organizations.sort((a, b) => (a.id < b.id ? -1 : 1));
  (c.organizations.find((o) => o.id === "org-syn-meridian-ca")!.aliases as string[]).push("Meridian Canada");
  c.projects[0].sponsorOrgIds = ["org-syn-delta-north", "org-syn-delta-south"];
  c.financialCommitments.find((f) => f.id === "fin-syn-grant-1")!.recipientOrgIds = ["org-syn-aurora-a"];
  (c.controlMeasures.find((m) => m.id === "ctl-syn-licensing")!.statusHistory as unknown[]).push({
    status: "in_force",
    date: "2026-03-01",
    until: "2027-02-28",
    sourceId: "src-syn-alpha",
  });
  return h;
}

function r3(): Release {
  const h = clone(r2());
  const c = h.collections;
  c.sources[0].notes = "Re-read against the original; no change to the title.";
  (c.financialCommitments.find((f) => f.id === "fin-syn-loan-1")!.financialStatusHistory as unknown[]).push({
    status: "disbursed",
    date: "2026-05-15",
    sourceId: "src-syn-beta",
    note: null,
  });
  c.projects.push({ id: "prj-syn-ford", name: "Synthetic Ford Project", sponsorOrgIds: ["org-syn-aurora-a"], materialIds: ["syn-material"], evidence: [{ sourceId: "src-syn-beta", supports: ["name"], evidence: "explicit" }], notes: null });
  c.projects.sort((a, b) => (a.id < b.id ? -1 : 1));
  return h;
}

const RELEASES: Record<(typeof FIXTURE_RELEASES)[number], { build: () => Release; corpusVersion: string; releasedOn: string }> = {
  R1: { build: r1, corpusVersion: "syn-1.0", releasedOn: "2026-01-15" },
  R2: { build: r2, corpusVersion: "syn-1.1", releasedOn: "2026-03-10" },
  R3: { build: r3, corpusVersion: "syn-1.2", releasedOn: "2026-06-20" },
};

const review = (approvedOn: string) => ({ status: "approved" as const, basis: "maintainer_decision" as const, preparedBy: "maintainer" as const, approvedBy: "Synthetic Maintainer", approvedOn });

type ChangeSpec = { kind: "corrected" | "development"; collection: string; id: string; from: "R1" | "R2"; to: "R2" | "R3"; note: string };

const find = (rel: Release, collection: string, id: string) => {
  const rec = rel.collections[collection].find((x) => x.id === id);
  if (!rec) throw new Error(`fixture spec names ${collection}/${id}, absent`);
  return rec;
};

/** Registry as of a release: entries from every release up to and including it, in release order. */
function registryFor(release: (typeof FIXTURE_RELEASES)[number], built: Record<string, Release>): LifecycleRegistry {
  const entries: LifecycleEntry[] = [
    {
      kind: "name_disambiguation",
      collection: "organizations",
      ids: ["org-syn-meridian-ca", "org-syn-meridian-us"],
      note: "Two unrelated synthetic companies, one registered in Canada and one in the United States, trade under the same name.",
      review: review("2026-01-20"),
    },
  ];
  const changes: ChangeSpec[] = [];
  if (release !== "R1") {
    const on = "2026-03-10";
    entries.push(
      { kind: "withdrawn", collection: "sources", id: "src-syn-gamma", publicationActionOn: on, reasonCode: "source_unavailable", note: "The synthetic publisher removed the circular.", review: review("2026-03-11") },
      { kind: "merged", collection: "organizations", fromIds: ["org-syn-aurora-b"], toId: "org-syn-aurora-a", publicationActionOn: on, note: "Both records describe one synthetic company.", review: review("2026-03-11") },
      { kind: "split", collection: "organizations", fromId: "org-syn-delta-holdings", toIds: ["org-syn-delta-north", "org-syn-delta-south"], publicationActionOn: on, note: "The holding record covered two separate synthetic companies.", review: review("2026-03-11") },
    );
    changes.push(
      { kind: "corrected", collection: "sources", id: "src-syn-alpha", from: "R1", to: "R2", note: "The title in R1 misquoted the notice." },
      { kind: "development", collection: "controlMeasures", id: "ctl-syn-licensing", from: "R1", to: "R2", note: "A renewal period was issued." },
      { kind: "development", collection: "events", id: "evt-syn-2024-measure", from: "R1", to: "R2", note: "The measure was superseded by evt-syn-2025-measure; both instruments keep their ids." },
      { kind: "corrected", collection: "financialCommitments", id: "fin-syn-grant-1", from: "R1", to: "R2", note: "The recipient reference follows the merge of org-syn-aurora-b into org-syn-aurora-a." },
      { kind: "corrected", collection: "projects", id: "prj-syn-ridge", from: "R1", to: "R2", note: "The sponsor reference follows the split of org-syn-delta-holdings." },
    );
  }
  if (release === "R3") changes.push({ kind: "development", collection: "financialCommitments", id: "fin-syn-loan-1", from: "R2", to: "R3", note: "A disbursement was recorded." });
  for (const c of changes) {
    const before = find(built[c.from], c.collection, c.id);
    const after = find(built[c.to], c.collection, c.id);
    entries.push({
      kind: c.kind,
      collection: c.collection,
      id: c.id,
      publicationActionOn: RELEASES[c.to].releasedOn,
      fromDigest: recordDigest(before),
      toDigest: recordDigest(after),
      fields: changedFieldPaths(before, after),
      note: c.note,
      review: review(RELEASES[c.to].releasedOn),
    });
  }
  return {
    schema: LIFECYCLE_SCHEMA,
    note: "Synthetic acceptance fixture. Registry as of this release.",
    entries,
  };
}

const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;

/** The fixture tree as { relative path from FIXTURE_DIR: file content }. Pure: writes nothing. */
export function buildFixtures(): Record<string, string> {
  const built = Object.fromEntries(FIXTURE_RELEASES.map((r) => [r, RELEASES[r].build()])) as Record<string, Release>;
  const out: Record<string, string> = {};
  for (const r of FIXTURE_RELEASES) {
    const rel = built[r];
    for (const key of COLLECTION_KEYS) out[`${r}/records/${key}.json`] = json([...(rel.collections[key] ?? [])].sort((a, b) => (a.id < b.id ? -1 : 1)));
    out[`${r}/record-index.json`] = json(buildReleaseIndex(rel, { indexVersion: "1.0.0", corpusVersion: RELEASES[r].corpusVersion, releasedOn: RELEASES[r].releasedOn }));
    out[`${r}/lifecycle.json`] = json(registryFor(r, built));
  }
  return out;
}

function main() {
  for (const [rel, content] of Object.entries(buildFixtures())) {
    const file = path.join(FIXTURE_DIR, rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  console.log(`wrote ${Object.keys(buildFixtures()).length} files under ${FIXTURE_DIR}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
