import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { FirmHead } from "@/components/firm/firm-head";
import { StrataBand } from "@/components/ui/brand";
import { ArrowUpRight } from "@/components/home/arrow";
import { InquiryLink } from "@/components/inquiry-link";
import { inquiryHref, researchInquiryHref } from "@/lib/site";
import { jsonLdScript, organizationJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Write to Stratellar about a commercial data license, commissioned research, or a research question or correction.",
  alternates: { canonical: "/contact" },
};

/**
 * The three email pathways. `href` is the prepared `mailto:` link: the standing subject lines live in
 * `lib/site.ts`, and commissioned research opens the same prefilled inquiry as the Advisory page.
 */
const pathways = [
  {
    kind: "licence",
    href: inquiryHref("licence"),
    title: "License the data",
    note: "For an organization that needs a signed agreement covering its use of Stratellar records inside a product or service. Name the dataset you need, where it would be used, and who would sign. Controls is the first dataset available. Public use under CC BY 4.0 needs no agreement.",
    label: "Ask about a license",
    more: { href: "/intelligence#licensing", label: "Public and licensed use" },
  },
  {
    kind: "advisory",
    href: researchInquiryHref(),
    title: "Commission research",
    note: "For an organization commissioning research or financial analysis on a market, an industrial investment, or a change in strategic materials policy. Describe the research question, its commercial context, and when you need the work. Each engagement is scoped individually and accepted selectively.",
    label: "Request a proposal",
    more: { href: "/advisory#deliverables", label: "Research deliverables" },
  },
  {
    kind: "research",
    href: inquiryHref("research"),
    title: "Research and corrections",
    note: "Questions about a study or a record, a source worth reading, or an error. To report an error, name the record or page and send the source that shows it.",
    label: "Write about research",
    more: { href: "/methodology", label: "Methodology" },
  },
] as const;

export default function ContactPage() {
  return (
    <div data-flush-footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd()) }} />

      <FirmHead
        kicker="Contact"
        title="License data, commission research, or correct the record."
        standfirst="Contact Stratellar about the dataset, decision, or research question you are working on."
      />

      <Container width="wide" className="pb-16 sm:pb-24">
        <ul className="rows">
          {pathways.map((p, i) => (
            <li key={p.kind}>
              <div className="min-w-0">
                <h2 className="row-title">{p.title}</h2>
                <Link href={p.more.href} className="onward mt-2">
                  {p.more.label} <ArrowUpRight className="home-arrow" />
                </Link>
              </div>
              <div className="min-w-0">
                <p className="sec-body">{p.note}</p>
                <InquiryLink href={p.href} label={p.label} className="mt-5" primary={i === 0} />
              </div>
            </li>
          ))}
        </ul>
      </Container>

      <section className="on-seam"><StrataBand ground="seam" className="h-10 sm:h-14" /></section>
    </div>
  );
}
