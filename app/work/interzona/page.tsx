import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { FirmHead } from "@/components/firm/firm-head";
import { CallBand } from "@/components/firm/call-band";

export const metadata: Metadata = {
  title: "Data license: Interzona.ai",
  description: "Stratellar supplied a versioned, source-linked critical-mineral export-control dataset under a commercial data license with Interzona.ai.",
  alternates: { canonical: "/work/interzona" },
  openGraph: { title: "Export-control intelligence for Interzona.ai", description: "A Stratellar commercial data license." },
};

const facts = [
  ["53", "Control clauses"],
  ["119", "Historical status entries"],
  ["24", "Related policy events"],
  ["49", "Source references"],
] as const;

export default function InterzonaWorkPage() {
  return (
    <div data-flush-footer>
      <FirmHead
        kicker="Selected work · Commercial data licensing"
        title="Export-control intelligence for Interzona.ai"
        standfirst="In November 2026, Interzona.ai licensed Stratellar’s Controls dataset for use in its research platform. Stratellar supplied clause-level records of critical-mineral export restrictions, their legal histories, and the documentation for incorporating them into a commercial intelligence product."
        aside={<dl className="fact-grid"><div><dt>Licensee</dt><dd>Interzona.ai</dd></div><div><dt>Capability</dt><dd>Intelligence</dd></div><div><dt>Relationship</dt><dd>Commercial data license</dd></div><div><dt>Dataset cutoff</dt><dd><time dateTime="2026-11-12">12 November 2026</time></dd></div></dl>}
      />
      <section aria-labelledby="delivery-heading" className="bg-background">
        <Container width="wide" className="py-14 sm:py-20">
          <h2 id="delivery-heading" className="display-2 text-foreground">The regulatory dataset</h2>
          <div className="mt-6 max-w-[40rem] space-y-5 font-display text-[1.0625rem] leading-8">
            <p>When a government amends or suspends an export restriction, the implications for a particular material may depend on the wording of an earlier notice and the dates on which successive measures took effect. For a research platform, preserving that history is as important as recording the latest announcement.</p>
            <p>Stratellar supplied four linked JSON datasets, connecting individual control clauses to policy events, changes in legal status, and the original sources. Alongside the records, the delivery included a data dictionary, release manifest, file checksums, and a Python import example.</p>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-border-strong py-7 md:grid-cols-4">
            {facts.map(([value, label]) => <div key={label}><dt className="font-display text-sm leading-6 text-muted">{label}</dt><dd className="figure-xxl mt-2">{value}</dd></div>)}
          </dl>
          <p className="mt-3 font-display text-xs leading-5 text-muted">Coverage of the licensed dataset, as of 12 November 2026.</p>
        </Container>
      </section>
      <section aria-labelledby="application-heading" className="border-y border-border bg-card">
        <Container width="wide" className="py-14 sm:py-20">
          <h2 id="application-heading" className="display-2 text-foreground">Applications in regulatory research</h2>
          <div className="mt-6 max-w-[40rem] space-y-5 font-display text-[1.0625rem] leading-8">
            <p>A platform using these records can trace the restrictions applicable to a material within the dataset’s coverage, reconstruct their status on a particular date, and direct a reader to the underlying government notices. Stable record identifiers allow the records to be linked to other research without reconstructing the regulatory history for each inquiry.</p>
            <p>The scope of this case study is the dataset as delivered in November 2026. Subsequent platform integration and use have not been assessed. The records are intended for research rather than legal advice.</p>
            <p>The historical Controls snapshot remains available as originally issued. Its manifest predates dataset-specific licence statements. Previously granted licence rights remain unaffected. See <Link href="/data" className="link-quiet">Data and API</Link> for applicable terms. Commercial licenses can be scoped to the requirements of individual organizations.</p>
          </div>
          <p className="mt-6 flex flex-wrap gap-x-6 font-display text-sm"><Link href="/intelligence#licensing" className="link-quiet inline-flex min-h-11 items-center">Commercial Controls</Link><Link href="/data/guide" className="link-quiet inline-flex min-h-11 items-center">Data guide</Link><Link href="/work" className="link-quiet inline-flex min-h-11 items-center">All selected work</Link></p>
        </Container>
      </section>
      <CallBand id="commercial-work-contact" kicker="Intelligence" title="Discuss your regulatory data requirements." body="Tell us the materials, jurisdictions, and workflow you are looking to support." kind="licence" label="Contact Stratellar" />
    </div>
  );
}
