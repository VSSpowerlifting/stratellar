/**
 * schema.org JSON-LD, so the database is discoverable as a dataset and the
 * company as one organization across pages.
 *
 * The modelling choice worth knowing: an event page is described as a
 * `Legislation`-typed `CreativeWork` whose `creator` is the *issuing
 * government*, while this project is only the `publisher` of the record about
 * it. Marking the tracker as the author of the instrument would be a
 * provenance error in machine-readable form — the same error the citation
 * builders are careful to avoid in human-readable form.
 */
import { site } from "./site";
import { jurisdictionLabels } from "./labels";
import type { PolicyEvent, Source } from "./types";
import { getAllEvents, getAllJurisdictions, getAllMaterials } from "./data";

/** One identifier for the company, so every page that describes it describes the same entity. */
const ORG_ID = `${site.url}/#organization`;
const WEBSITE_ID = `${site.url}/#website`;

/** The company, as the publisher of a record or the creator of the dataset. */
export function publisherJsonLd() {
  return { "@type": "Organization", "@id": ORG_ID, name: site.name, legalName: site.legalName, url: site.url };
}

/**
 * The company on its own, for the About and Contact pages. It states the name, the legal name, the founder
 * and what the company works on. Contact details, a location, a founding date, education, affiliations and
 * offers are left out: the site publishes one contact address through `InquiryLink` and claims none of the rest.
 */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    ...publisherJsonLd(),
    slogan: site.tagline,
    description: site.description,
    logo: `${site.url}/brand/icon-512.png`,
    founder: { "@type": "Person", name: site.founder, jobTitle: "Founder & CEO", worksFor: { "@id": ORG_ID } },
    sameAs: [site.repository],
    knowsAbout: ["export controls", "critical minerals", "industrial policy", "public financing", "strategic materials"],
  };
}

/** The site as a whole, published by the company. */
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: site.name,
    url: site.url,
    publisher: { "@id": ORG_ID },
    inLanguage: "en-US",
  };
}

export function datasetJsonLd() {
  const events = getAllEvents();
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: site.name,
    // The earlier publishing name, so citations and indexes made under it still resolve to this dataset.
    alternateName: site.formerName,
    description: site.recordDescription,
    url: site.url,
    version: site.version,
    dateModified: site.revisedOn,
    license: "https://creativecommons.org/licenses/by/4.0/",
    isAccessibleForFree: true,
    creator: publisherJsonLd(),
    publisher: publisherJsonLd(),
    keywords: [
      "rare earth elements",
      "critical minerals",
      "export controls",
      "strategic materials",
      "policy instruments",
      ...getAllMaterials().map((m) => m.nameEn),
    ],
    spatialCoverage: getAllJurisdictions().map((j) => ({
      "@type": "Place",
      name: j.name,
    })),
    temporalCoverage: `${events.reduce((min, e) => (e.date < min ? e.date : min), events[0]?.date ?? "")}/..`,
    variableMeasured: [
      "policy instrument",
      "issuing authority",
      "mechanism",
      "material scope",
      "official framing",
    ],
    distribution: [
      {
        "@type": "DataDownload",
        encodingFormat: "application/json",
        contentUrl: `${site.url}/api/export/dataset.json`,
      },
      {
        "@type": "DataDownload",
        encodingFormat: "text/csv",
        contentUrl: `${site.url}/api/export/events.csv`,
      },
      {
        "@type": "DataDownload",
        encodingFormat: "application/vnd.citationstyles.csl+json",
        contentUrl: `${site.url}/api/cite/csl`,
      },
    ],
  };
}

export function eventJsonLd(event: PolicyEvent, sources: Source[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Legislation",
    name: event.titleEn,
    alternateName: event.titleOriginal !== event.titleEn ? event.titleOriginal : undefined,
    legislationIdentifier: event.documentNumber ?? undefined,
    legislationJurisdiction: jurisdictionLabels[event.jurisdiction],
    datePublished: event.lifecycle.officialPublicationDate ?? event.date,
    // The government issues the instrument; this project only publishes the
    // record describing it.
    creator: { "@type": "GovernmentOrganization", name: event.issuingBody },
    publisher: publisherJsonLd(),
    url: `${site.url}/events/${event.id}`,
    abstract: event.summary,
    isBasedOn: sources.map((s) => ({
      "@type": "CreativeWork",
      name: s.title,
      url: s.url,
      publisher: { "@type": "Organization", name: s.publisher },
      inLanguage: s.language,
    })),
    isPartOf: { "@type": "Dataset", name: site.name, url: site.url },
  };
}

/**
 * A published research study. The founder is the author and the company the publisher; the PDF, where there
 * is one, is the encoded edition of the same report.
 */
export function researchReportJsonLd(report: {
  slug: string;
  title: string;
  description: string;
  identifier: string;
  datePublished: string;
  pdf?: string;
  /** Display headline when it differs from the formal bibliographic title, which stays in `name`. */
  headline?: string;
}) {
  const url = `${site.url}/research/${report.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Report",
    "@id": `${url}#report`,
    name: report.title,
    headline: report.headline ?? report.title,
    description: report.description,
    identifier: report.identifier,
    datePublished: report.datePublished,
    author: { "@type": "Person", name: site.founder, url: `${site.url}/about` },
    publisher: publisherJsonLd(),
    url,
    inLanguage: "en",
    isAccessibleForFree: true,
    isPartOf: { "@id": WEBSITE_ID },
    encoding: report.pdf
      ? { "@type": "MediaObject", contentUrl: `${site.url}${report.pdf}`, encodingFormat: "application/pdf" }
      : undefined,
  };
}

/** Serialised for a <script type="application/ld+json"> tag. */
export function jsonLdScript(data: unknown): string {
  // `<` is escaped so the payload cannot terminate the script element.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
