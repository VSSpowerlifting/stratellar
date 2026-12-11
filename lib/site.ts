/**
 * Single source of truth for site identity, navigation, and the footer
 * disclaimers.
 *
 * Stratellar is the name used in public copy; Stratellar LLC is the company
 * behind it. Site copy may name the company and describe its three
 * capabilities (Intelligence, Research, Advisory). Public customer references
 * require founder clearance and applicable permission; independent studies are
 * not client engagements. Do not describe staff the company does not have or present Stratellar as
 * a licensed or regulated adviser: no legal, investment, engineering, lobbying
 * or transaction services.
 */
export const site = {
  name: "Stratellar",
  shortName: "Stratellar",
  /** The company. Used in the footer, About, the contact page and publisher metadata; never as a replacement for `name`. */
  legalName: "Stratellar LLC",
  founder: "Benjamin Yang",
  /** The one statement of what Stratellar is not. Render this sentence; do not reword it per page. */
  boundary:
    "Stratellar is not a licensed or regulated adviser and provides no legal, investment, engineering, lobbying, or transaction services.",
  /** Sits under or beside the name wherever the name appears without context (lockups, cards, titles). */
  descriptor: "Strategic Materials Intelligence",
  tagline: "Materials. Policy. Capital.",
  description:
    "An independent strategic-materials intelligence and advisory firm: source-linked records, published research, and scoped analysis of policy, capital, and industrial execution.",
  /** Describes the public record itself (dataset metadata), as distinct from the company. */
  recordDescription:
    "Source-linked data on the policy, financing, and industrial projects that shape strategic-material supply chains.",
  /**
   * The name the project published under until the Stratellar launch. Kept for
   * provenance only: releases issued before the change carry this imprint in
   * their files, and their citations name it. Do not use it as an alternative
   * name for the site.
   */
  formerName: "Strategic Materials Policy Tracker",
  version: "v0.6-capital-intelligence",
  /**
   * Date of the latest source-reviewed, curated research-corpus release. An
   * incremental release advances this date without claiming every historical
   * record was rechecked. Earlier analyses and Phase III milestones retain
   * their own pinned 2026-11-08 snapshot in versioned release/test records.
   * Legal status is separately dated by `legalStatusAsOf` below.
   */
  lastUpdated: "2026-11-12",
  /**
   * Date through which incorporated primary-source legal-status observations
   * are represented in controls views and exports. No. 58 of 2026 was issued
   * 2026-11-09 and continued the suspension of No. 55 (2025) beginning
   * 2026-11-11; the November 12 curated release admits that effective status.
   * This date is not a claim that every legal instrument was freshly rechecked.
   */
  legalStatusAsOf: "2026-11-12",
  /** Separately reviewed Controls cohort; not a new global legal-status cutoff. */
  controlsTargetedRevision: { date: "2026-12-08", sourceCheckedOn: "2026-11-27", scope: "China: the suspension of paragraph 2 under Announcements No. 72 and No. 59, and the graphite, gallium, germanium, antimony and superhard-materials licensing controls carried into the 2024 Dual-Use Items Export Control List, as of the 12 November 2026 cutoff" },
  /**
   * Date of the last curated site research/legal revision, distinct from source
   * access dates and individual record-review timestamps.
   */
  revisedOn: "2026-11-12",
  /**
   * ISO date prospective monitoring began — set only when a monitoring-capable
   * release is actually deployed. Null until then, deliberately: no timeliness
   * statistic may be computed against a start date the site never had.
   */
  monitoringStartedAt: null as string | null,
  scopeStart: "2018",
  /** Canonical origin for metadata, citations, and the sitemap. */
  url: "https://stratellar.com",
  /** Original origin for released links and browser-local saved events. */
  legacyUrl: "https://strategic-materials-policy-tracker.vercel.app",
  /** Source repository. Historical GitHub references keep their original URLs. */
  repository: "https://github.com/VSSpowerlifting/stratellar",
} as const;

/**
 * Header navigation, grouped by what a reader is looking for. `primary` items
 * sit inline in the desktop header; the rest open under "More". On small
 * screens every group opens from one "Menu" disclosure. Search has its own
 * always-visible header link, so it is listed here only for the footer and
 * sitemap.
 */
export const navGroups = [
  {
    label: "Policy actions",
    items: [
      { href: "/events", label: "Events", primary: true },
      { href: "/timeline", label: "Timeline", primary: false },
      { href: "/framing", label: "Framing", primary: true },
      { href: "/compare", label: "Compare", primary: false },
    ],
  },
  {
    label: "Capital & Control",
    items: [
      { href: "/response", label: "Industrial response", primary: false },
      { href: "/capital", label: "Capital", primary: true },
      { href: "/controls", label: "Controls", primary: true },
      { href: "/interplay", label: "Interplay", primary: true },
      { href: "/portfolios", label: "Portfolios", primary: true },
      { href: "/projects", label: "Projects", primary: false },
      { href: "/organizations", label: "Organizations", primary: false },
      { href: "/programmes", label: "Programmes", primary: false },
    ],
  },
  {
    label: "Reference",
    items: [
      { href: "/materials", label: "Materials", primary: true },
      { href: "/actors", label: "Actors", primary: true },
      { href: "/sources", label: "Sources", primary: false },
      { href: "/coverage", label: "Coverage", primary: false },
      { href: "/watchlist", label: "Watchlist", primary: false },
    ],
  },
  {
    label: "Method & data",
    items: [
      { href: "/methodology", label: "Methodology", primary: false },
      { href: "/data", label: "Data", primary: false },
      { href: "/search", label: "Search", primary: false },
    ],
  },
] as const;

/**
 * The five data-exploration journeys, in the order a new reader meets them. Each journey owns a landing route and a set
 * of supporting views; every page in `nav` except /search (which has its own header control) belongs to exactly
 * one journey, so exactly one header item is ever marked current. A journey's supporting views appear in a second
 * header row only while the reader is inside that journey (and under its name in the small-screen menu), so the
 * header never lists every page at once.
 */
export const journeys = [
  {
    href: "/events",
    label: "Policy actions",
    question: "What have governments decided, and in what legal form?",
    views: [
      { href: "/events", label: "All events" },
      { href: "/timeline", label: "Timeline" },
      { href: "/controls", label: "Control clauses" },
      { href: "/framing", label: "Official framing" },
      { href: "/actors", label: "Governments" },
      { href: "/materials", label: "Materials" },
      { href: "/watchlist", label: "Watchlist" },
    ],
  },
  {
    href: "/capital",
    label: "Financing",
    question: "Which public money and instruments are committed, and at what status?",
    views: [
      { href: "/capital", label: "Financial commitments" },
      { href: "/programmes", label: "Programmes" },
      { href: "/organizations", label: "Organizations" },
    ],
  },
  {
    href: "/projects",
    label: "Industrial projects",
    question: "What is documented for one industrial project?",
    views: [{ href: "/projects", label: "Project investigations" }],
  },
  {
    href: "/compare",
    label: "Compare",
    question: "How do approaches differ across governments and supply-chain stages?",
    views: [
      { href: "/compare", label: "Compare governments" },
      { href: "/portfolios", label: "Portfolios" },
      { href: "/interplay", label: "Capital and controls together" },
      { href: "/response", label: "Response by stage" },
    ],
  },
  {
    href: "/sources",
    label: "Evidence",
    question: "Where does each claim come from, and what does the corpus leave out?",
    views: [
      { href: "/sources", label: "Sources" },
      { href: "/methodology", label: "Methodology" },
      { href: "/coverage", label: "Coverage" },
      { href: "/data", label: "Data and API" },
    ],
  },
] as const;

/**
 * Publications that sit beside the record journeys in the header: the research articles and the separately
 * maintained market-data layer. Neither belongs to a journey, so neither ever marks a journey current.
 */
export const publicationNav = [
  { href: "/research", label: "Research" },
  { href: "/markets", label: "Markets" },
] as const;

/**
 * The four destinations on the header's centre line: the three capabilities, then the company. Intelligence
 * describes the records and how they are licensed; Research is the library; Advisory describes scoped work;
 * About carries the company, the method and the evidence pages.
 */
export const sections = [
  { href: "/intelligence", label: "Intelligence" },
  { href: "/research", label: "Research" },
  { href: "/advisory", label: "Advisory" },
  { href: "/about", label: "About" },
] as const;

/**
 * The working tools, beside search in the header: Explore gathers the record journeys behind one entry
 * (`/explore`) and Markets is the separately maintained price layer. The journeys keep their own landing
 * routes and URLs: this is a grouping, not a move.
 */
export const toolsNav = [
  { href: "/explore", label: "Explore" },
  { href: "/markets", label: "Markets" },
] as const;

/**
 * Company mailbox for commercial and research correspondence. Each pathway sets its own subject line.
 * Release gate: verify inbound and outbound delivery before deploying a mailbox change.
 */
export const contact = {
  email: "benjaminyang@stratellar.com",
  subjects: {
    licence: "Stratellar license inquiry",
    advisory: "Stratellar advisory brief",
    research: "Stratellar research and corrections",
  },
} as const;

/** A `mailto:` link to the contact mailbox with the subject line for one pathway. */
export const inquiryHref = (kind: keyof typeof contact.subjects) =>
  `mailto:${contact.email}?subject=${encodeURIComponent(contact.subjects[kind])}`;

/**
 * The message a research inquiry opens with. Every line is a prompt the sender may answer, change or delete;
 * none is required. Mail clients expect CRLF line breaks in a `mailto:` body.
 */
export const researchInquiryBody = [
  "Dear Stratellar,",
  "",
  "I would be interested in commissioning research on the following:",
  "",
  "Research question:",
  "",
  "Commercial context:",
  "",
  "Preferred delivery date:",
  "",
  "Additional information:",
  "",
  "Best regards,",
  "",
].join("\r\n");

/** Subject line of a research inquiry: the offering it concerns, or the company name for a general one. */
export const researchInquirySubject = (offering?: string) => `Research inquiry | ${offering ?? "Stratellar"}`;

/** A `mailto:` link that opens a research inquiry, for one named offering or in general. */
export const researchInquiryHref = (offering?: string) =>
  `mailto:${contact.email}?subject=${encodeURIComponent(researchInquirySubject(offering))}&body=${encodeURIComponent(researchInquiryBody)}`;

/** The journey that explains where claims come from. It sits under About; the other four sit under Explore. */
export const EVIDENCE_JOURNEY_HREF = "/sources";

/** Header journeys. The wordmark links to the overview, so the overview is not repeated here. */
export const headerNav: readonly { href: string; label: string; exact?: boolean; alsoCurrentFor?: readonly string[] }[] =
  journeys.map(({ href, label, views }) => ({
    href,
    label,
    alsoCurrentFor: views.map((v) => v.href).filter((h) => h !== href),
  }));

/** `pathname` is `href` or one of its descendants (or exactly `href` when `exact`). */
export const isActivePath = (pathname: string, href: string, exact = false) =>
  exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

/** Whether a header journey is the current one for `pathname`: its landing route or any of its views, with descendants. */
export const isNavCurrent = (pathname: string, item: (typeof headerNav)[number]) =>
  isActivePath(pathname, item.href, item.exact) || (item.alsoCurrentFor ?? []).some((h) => isActivePath(pathname, h));

/** Every header destination, flattened (footer, sitemap). */
export const nav = navGroups.flatMap((g) => g.items.map(({ href, label }) => ({ href, label })));

/** Inline desktop links, in reading order: the record, then Capital & Control, then reference. */
export const primaryNav = nav.filter((i) =>
  navGroups.some((g) => g.items.some((x) => x.href === i.href && x.primary)),
);

/** Pages reachable from the footer and sitemap but kept out of the crowded header. */
export const secondaryNav = [
  { href: "/intelligence", label: "Intelligence" },
  { href: "/intelligence/explorer", label: "Atlas" },
  { href: "/research", label: "Research" },
  { href: "/advisory", label: "Advisory" },
  { href: "/saved", label: "Saved" },
  { href: "/work", label: "Selected work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

/** The journey that owns `pathname`, if any. */
export const journeyFor = (pathname: string) => {
  const i = headerNav.findIndex((item) => isNavCurrent(pathname, item));
  return i === -1 ? undefined : journeys[i];
};

/** Journeys reached through Explore: every journey except Evidence. */
export const exploreJourneys = journeys.filter((j) => j.href !== EVIDENCE_JOURNEY_HREF);

/**
 * Which header destination `pathname` belongs to (one of the four sections or one of the two tool
 * entries), or undefined on the overview. Contact has its own header button.
 */
export const sectionFor = (
  pathname: string,
): (typeof sections)[number]["href"] | (typeof toolsNav)[number]["href"] | undefined => {
  if (isActivePath(pathname, "/intelligence")) return "/intelligence";
  if (isActivePath(pathname, "/research")) return "/research";
  if (isActivePath(pathname, "/advisory")) return "/advisory";
  if (isActivePath(pathname, "/markets")) return "/markets";
  if (isActivePath(pathname, "/about")) return "/about";
  const journey = journeyFor(pathname);
  if (journey) return journey.href === EVIDENCE_JOURNEY_HREF ? "/about" : "/explore";
  if (["/explore", "/search", "/saved"].some((h) => isActivePath(pathname, h))) return "/explore";
  return undefined;
};
