import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Deliverables } from "@/components/advisory/deliverables";
import { FirmCover } from "@/components/firm/firm-cover";
import { SeamSlot } from "@/components/firm/material";
import { FirmPlate } from "@/components/firm/firm-plate";
import { ArrowUpRight } from "@/components/home/arrow";
import { InquiryLink } from "@/components/inquiry-link";
import { legacyAnchors } from "@/lib/commissioned-research";
import { researchInquiryHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Commissioned research",
  description:
    "Commissioned research and financial analysis for organizations evaluating markets, industrial investments, and the commercial implications of strategic materials policy.",
  alternates: { canonical: "/advisory" },
};

/** Zero-height targets for the previous page's fragment identifiers, set at the top of the section that replaced them. */
function LegacyAnchors({ ids }: { ids: ReadonlyArray<string> }) {
  return ids.map((id) => <span key={id} id={id} className="block h-0 scroll-mt-24" />);
}

/*
 * Advisory: commissioned research. The public copy on this page is founder-approved and set verbatim; the
 * offerings, the published studies beside them and the sample-deliverable register live in
 * `lib/commissioned-research.ts`. Every proposal request is an email with an editable prefilled message.
 */
export default function AdvisoryPage() {
  return (
    <div data-flush-footer>
      <FirmCover
        kicker="Advisory"
        title="Commissioned research."
        standfirst="Stratellar provides independent research and financial analysis across the strategic materials economy, undertaken on behalf of organizations evaluating markets, allocating capital, and navigating changes in industrial policy and global supply chains."
        actions={
          <>
            <InquiryLink href={researchInquiryHref()} label="Request a proposal" primary />
            <a href="#deliverables" className="onward">
              Explore deliverables <ArrowUpRight className="home-arrow" />
            </a>
          </>
        }
        bed={<SeamSlot bed="seam" priority />}
        bedBleed
        display
      />

      <section id="deliverables" aria-labelledby="deliverables-heading" className="scroll-mt-24">
        <LegacyAnchors ids={legacyAnchors.deliverables} />
        <Container width="wide" className="sec">
          <div className="sec-head">
            <h2 id="deliverables-heading">Research deliverables</h2>
            <p>Selected publications from Stratellar’s independent research portfolio.</p>
          </div>

          <Deliverables />

          <p className="m-0 border-t border-border-strong pt-4 text-[clamp(1.0625rem,.96rem+.45vw,1.125rem)]">
            <Link href="/research" className="onward">
              All research <ArrowUpRight className="home-arrow" />
            </Link>
          </p>
        </Container>
      </section>

      <Container width="wide" className="strip-photo pb-10 sm:pb-14">
        <FirmPlate photo="bingham-canyon" frame="aspect-auto" sizes="(min-width: 80rem) 76rem, 100vw" limits />
      </Container>

      <section id="commission" aria-labelledby="commission-heading" className="on-seam slate-step scroll-mt-24" data-step="left">
        <LegacyAnchors ids={legacyAnchors.commission} />
        <Container
          width="wide"
          className="grid gap-8 pb-16 pt-[calc(var(--throw)+4rem)] sm:pb-24 sm:pt-[calc(var(--throw)+6rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-[clamp(2rem,6vw,6rem)]"
        >
          <div className="min-w-0">
            <h2 id="commission-heading" className="kicker m-0">
              Commission an engagement
            </h2>
            <p className="call-title call-title-long">Tell us what you are looking to understand.</p>
          </div>
          <div className="min-w-0">
            <p className="standfirst max-w-xl">
              We will develop a research proposal outlining the scope, deliverables, timetable, and fee, with the terms
              of each engagement agreed in writing before work begins.
            </p>
            <InquiryLink href={researchInquiryHref()} label="Request a proposal" primary tone="seam" className="mt-6" />
            <p className="seam-quiet mt-4 max-w-md font-display text-sm leading-6">
              Please omit confidential information from your initial inquiry.
            </p>
          </div>
        </Container>
      </section>
    </div>
  );
}
