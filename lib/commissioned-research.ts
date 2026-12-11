/**
 * Commissioned research: the five offerings on /advisory, the published studies shown beside them, and the
 * register through which approved sample deliverables are introduced. The page is drawn from this file, so a
 * new work product is a data change, never a redesign.
 *
 * Three kinds of material are kept apart here and on the page:
 *
 *  - `offerings`: founder-approved public copy. Change it only with founder approval.
 *  - `studies`: independent research Stratellar has already published. Titles and files must match the study's
 *    own page; `tests/commissioned-research.test.ts` checks every title against the research index and every
 *    file against `public/`. None of it is client work and the page says so.
 *  - `sampleDeliverables`: dedicated representative work products. Empty until one is approved; while it is
 *    empty the page renders no heading, placeholder or notice for it.
 *    See `docs/institution/sample-deliverables.md` before adding one.
 */

export type WorkProductFormat = "PDF" | "XLSX" | "PPTX" | "DOCX" | "CSV" | "ZIP";

/** One downloadable file: what it is, how long or how built, and where the public copy lives. */
export type WorkProduct = {
  title: string;
  format: WorkProductFormat;
  /** A short factual note the reader can check against the file: length, tabs, what it holds. */
  detail: string;
  /** A same-origin path under `public/`. */
  href: string;
};

export const offerings = [
  {
    id: "targeted-intelligence-brief",
    name: "Targeted Intelligence Brief",
    description:
      "Focused research into a particular development, company, transaction, or commercial question, distilling the underlying evidence into an assessment of its significance for the client.",
    deliverable: "Executive memorandum with analytical findings and source references.",
    studies: ["hemerdon-financing"],
  },
  {
    id: "bespoke-market-assessment",
    name: "Bespoke Market Assessment",
    description:
      "An examination of the economics and competitive dynamics of a material, market, or industrial segment, establishing where commercial opportunities exist, how capacity is developing, and which constraints could shape future growth.",
    deliverable: "Comprehensive research report with analytical exhibits and supporting data.",
    studies: ["tungsten-supply-security"],
  },
  {
    id: "competitive-supply-chain-intelligence",
    name: "Competitive & Supply Chain Intelligence",
    description:
      "Research into the companies, industrial assets, and commercial relationships that shape the availability and competitiveness of strategic materials, examining prospective suppliers, competing projects, and their development trajectories.",
    deliverable: "Company and project profiles, comparative assessments, and structured datasets.",
    studies: ["second-source-traction-magnets", "antimony-supply-resilience"],
  },
  {
    id: "financial-analysis-modelling",
    name: "Financial Analysis & Modelling",
    description:
      "An assessment of the economics underlying industrial investments, from the financing and capital requirements of individual projects to their prospective operating performance under alternative market conditions.",
    deliverable: "Financial memorandum with an editable model, documented assumptions, and sensitivity analysis.",
    studies: ["escondida-copper", "mp-materials-10x-financing"],
  },
  {
    id: "regulatory-policy-assessment",
    name: "Regulatory & Policy Assessment",
    description:
      "Research into the policies and regulatory instruments governing strategic materials markets, examining how trade restrictions, government financing, and industrial policy influence commercial exposure and investment decisions.",
    deliverable: "Policy memorandum with source-linked instrument registers and regulatory timelines.",
    studies: ["china-export-control-suspension-extension"],
  },
] as const satisfies ReadonlyArray<{
  id: string;
  name: string;
  description: string;
  deliverable: string;
  studies: ReadonlyArray<StudySlug>;
}>;

export type Offering = (typeof offerings)[number];
export type OfferingId = Offering["id"];

export type StudySlug =
  | "hemerdon-financing"
  | "tungsten-supply-security"
  | "second-source-traction-magnets"
  | "antimony-supply-resilience"
  | "escondida-copper"
  | "mp-materials-10x-financing"
  | "china-export-control-suspension-extension";

/**
 * How a study is shown beside an offering. `card` draws the web-native example already built from the study
 * (`components/editorial/evidence-card.tsx`), `cover` its registered photograph, `figure` one published figure
 * with the sentence that reads it.
 */
export type StudyExhibit =
  | { kind: "card" }
  | { kind: "cover"; line: string }
  | { kind: "figure"; figure: string; line: string };

export type Study = {
  /** The study's canonical headline, exactly as the research index prints it. */
  title: string;
  exhibit: StudyExhibit;
  /** Files published with the study. Leave empty for a web-only study or one whose files live off-site. */
  documents: ReadonlyArray<WorkProduct>;
};

export const studies: Record<StudySlug, Study> = {
  "hemerdon-financing": {
    title: "Inside Tungsten West’s £71 Million Restart Financing",
    exhibit: { kind: "card" },
    documents: [],
  },
  "tungsten-supply-security": {
    title: "Tungsten Supply Security",
    exhibit: { kind: "card" },
    documents: [
      { title: "Research dossier", format: "PDF", detail: "23 pages", href: "/research/r001/tungsten-supply-security.pdf" },
      { title: "Executive memo", format: "PDF", detail: "2 pages", href: "/research/r001/tungsten-supply-security-memo.pdf" },
      { title: "Evidence workbook", format: "XLSX", detail: "Source-linked", href: "/research/r001/tungsten-supply-security-evidence.xlsx" },
    ],
  },
  "second-source-traction-magnets": {
    title: "Preparing a second source of EV magnets: Narva and Sumter",
    exhibit: {
      kind: "cover",
      line: "Two magnet plants, Narva in Estonia and Sumter in South Carolina, assessed as second sources for a hypothetical Tier 1 electric-drive supplier.",
    },
    documents: [
      { title: "Research memo", format: "PDF", detail: "15 pages, with claim-level source notes", href: "/research/as001/second-source-traction-magnets.pdf" },
    ],
  },
  "antimony-supply-resilience": {
    title: "U.S. Antimony Supply Resilience, 2027–2031",
    exhibit: { kind: "card" },
    documents: [
      { title: "Executive strategy presentation", format: "PDF", detail: "8 slides", href: "/research/applied-001/antimony-supply-resilience.pdf" },
      { title: "Supply resilience financial model", format: "XLSX", detail: "13 sheets", href: "/research/applied-001/antimony-supply-resilience-model.xlsx" },
    ],
  },
  "escondida-copper": {
    title: "Goldman Sachs’ Copper Outlook and BHP’s $6 Billion Escondida Decision",
    exhibit: {
      kind: "figure",
      figure: "$5.4–6.3bn",
      line: "BHP’s planned replacement processing plant at Escondida, assessed for how much value it would need to deliver.",
    },
    documents: [
      { title: "Financial model", format: "XLSX", detail: "11 tabs, six scenarios", href: "/research/fi002/model.xlsx" },
      { title: "Research report", format: "PDF", detail: "14 pages", href: "/research/fi002/report.pdf" },
      { title: "Executive brief", format: "PDF", detail: "2 pages", href: "/research/fi002/executive-brief.pdf" },
    ],
  },
  "mp-materials-10x-financing": {
    title: "How MP Materials is financing America’s rare-earth magnet ambitions",
    exhibit: {
      kind: "figure",
      figure: "$724.2m",
      line: "raised after costs by MP Materials’ July 2025 share offering, which with a $275 million revolving credit facility replaced the original bank construction commitment.",
    },
    documents: [
      { title: "Research report", format: "PDF", detail: "With section-level source citations", href: "/research/fi003/report.pdf" },
      { title: "Presentation", format: "PPTX", detail: "Editable slides of the findings and exhibits", href: "/research/fi003/presentation.pptx" },
      { title: "Evidence register", format: "CSV", detail: "Each claim with its sources and locators", href: "/research/fi003/evidence-register.csv" },
    ],
  },
  "china-export-control-suspension-extension": {
    title: "China Extends the Suspension of Six Export-Control Announcements Through January 10, 2027",
    exhibit: { kind: "card" },
    documents: [],
  },
};

export const studyHref = (slug: StudySlug) => `/research/${slug}`;

/**
 * A dedicated representative work product, prepared to show what one offering delivers. It is not client work
 * and must not carry a client's name, terms or confidential material.
 */
export type SampleDeliverable = WorkProduct & {
  /** The offering it represents. It is listed under that offering on /advisory. */
  offering: OfferingId;
};

/**
 * Approved sample deliverables. Add an entry only after founder approval of the file itself; nothing renders
 * for an offering with no entry. Each `href` must be a file committed under `public/`.
 */
export const sampleDeliverables: ReadonlyArray<SampleDeliverable> = [];

export const sampleDeliverablesFor = (
  offering: OfferingId,
  register: ReadonlyArray<SampleDeliverable> = sampleDeliverables,
) => register.filter((item) => item.offering === offering);

/**
 * Fragment identifiers the previous Advisory page published, keyed by the part of this page that now covers the
 * same ground: an offering, the list of offerings (`deliverables`) or the commissioning section (`commission`).
 * Each still resolves, so a link or bookmark made before the page changed keeps working. Remove none of them.
 */
export const legacyAnchors: Readonly<Record<"deliverables" | "commission", ReadonlyArray<string>>> &
  Readonly<Partial<Record<OfferingId, ReadonlyArray<string>>>> = {
  deliverables: ["engagements", "research-support", "studies"],
  commission: ["scoping", "boundaries", "advisory-call"],
  "regulatory-policy-assessment": ["regulatory"],
  "financial-analysis-modelling": ["capital"],
  "competitive-supply-chain-intelligence": ["competitive", "disruption"],
};
