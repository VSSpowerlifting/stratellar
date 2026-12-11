import Link from "next/link";
import type { ReactNode } from "react";
import { AntimonyCard, HemerdonCard, SuspensionCard, TungstenCard } from "@/components/editorial/evidence-card";
import { ResearchCover } from "@/components/editorial/research-cover";
import {
  legacyAnchors,
  offerings,
  sampleDeliverables,
  sampleDeliverablesFor,
  studies,
  studyHref,
  type SampleDeliverable,
  type StudySlug,
  type WorkProduct,
} from "@/lib/commissioned-research";
import { researchInquiryHref } from "@/lib/site";

/** The web-native example already built from a study. A study with `exhibit.kind === "card"` needs an entry here. */
const cards: Partial<Record<StudySlug, ReactNode>> = {
  "hemerdon-financing": <HemerdonCard />,
  "tungsten-supply-security": <TungstenCard />,
  "antimony-supply-resilience": <AntimonyCard />,
  "china-export-control-suspension-extension": <SuspensionCard />,
};

/**
 * A list of files: what each is, a short factual note, and its format. Each row is one link to the public file.
 * The same list sets a study's published documents and an offering's sample deliverables.
 */
export function WorkProductList({ items, label }: { items: ReadonlyArray<WorkProduct>; label: string }) {
  if (items.length === 0) return null;
  return (
    <ul role="list" aria-label={label} className="docs">
      {items.map((item) => (
        <li key={item.href}>
          <a href={item.href}>
            <span className="docs-name">{item.title}</span>
            <span className="docs-detail">{item.detail}</span>
            <span className="docs-format">{item.format}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** One published study beside an offering: its exhibit, its title where the exhibit does not carry it, its files. */
function Study({ slug }: { slug: StudySlug }) {
  const study = studies[slug];
  const href = studyHref(slug);
  const title = (
    <p className="proof-title">
      <Link href={href} className="link-quiet">
        {study.title}
      </Link>
    </p>
  );
  return (
    <div className="proof-study" data-exhibit={study.exhibit.kind}>
      {study.exhibit.kind === "card" ? <div className="proof-card">{cards[slug]}</div> : null}
      {study.exhibit.kind === "cover" ? (
        <>
          <ResearchCover data-cover={slug} data-frame="feature" sizes="(min-width: 64rem) 42rem, 100vw" />
          <div>
            {title}
            <p className="proof-line">{study.exhibit.line}</p>
          </div>
        </>
      ) : null}
      {study.exhibit.kind === "figure" ? (
        <>
          <p className="fig-md m-0 text-accent">{study.exhibit.figure}</p>
          <p className="proof-line">{study.exhibit.line}</p>
          {title}
        </>
      ) : null}
      <WorkProductList items={study.documents} label={`Published with ${study.title}`} />
    </div>
  );
}

/**
 * The five offerings. Each row sets the offering on the left and, on the right, the evidence for it: approved
 * sample deliverables when the register holds any, then published research. With an empty register the sample
 * group is absent altogether.
 */
export function Deliverables({ samples = sampleDeliverables }: { samples?: ReadonlyArray<SampleDeliverable> }) {
  return (
    <div className="rows offers" data-pin>
      {offerings.map((offering) => {
        const own = sampleDeliverablesFor(offering.id, samples);
        return (
          <article
            key={offering.id}
            id={offering.id}
            aria-labelledby={`${offering.id}-title`}
            className="relative scroll-mt-24"
          >
            <div className="min-w-0">
              <h3 id={`${offering.id}-title`} className="row-title">
                {offering.name}
              </h3>
              <p className="sec-body mt-5">{offering.description}</p>
              <p className="offer-form">{offering.deliverable}</p>
              <p className="m-0 mt-3">
                <a
                  href={researchInquiryHref(offering.name)}
                  className="onward"
                  aria-label={`Request a proposal: ${offering.name}`}
                >
                  Request a proposal
                </a>
              </p>
            </div>
            <div className="proof min-w-0">
              {own.length > 0 ? (
                <section aria-labelledby={`${offering.id}-samples`}>
                  <h4 id={`${offering.id}-samples`} className="foot-label">
                    Sample deliverables
                  </h4>
                  <WorkProductList items={own} label={`Sample deliverables: ${offering.name}`} />
                </section>
              ) : null}
              <section aria-labelledby={`${offering.id}-research`}>
                <h4 id={`${offering.id}-research`} className="foot-label">
                  Representative research
                </h4>
                <div className="proof-studies" data-count={offering.studies.length}>
                  {offering.studies.map((slug) => (
                    <Study key={slug} slug={slug} />
                  ))}
                </div>
              </section>
            </div>
            {/* The previous page's fragment identifiers. Out of flow and last, so they add no grid row and the
                pinned first column stays the first child. */}
            {legacyAnchors[offering.id]?.map((id) => (
              <span key={id} id={id} className="absolute left-0 top-0 h-0 w-0 scroll-mt-24" />
            ))}
          </article>
        );
      })}
    </div>
  );
}
