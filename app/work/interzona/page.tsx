import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { FirmHead } from "@/components/firm/firm-head";
import { CallBand } from "@/components/firm/call-band";

export const metadata: Metadata = {
  title: "Interzona.ai — Commercial export-control intelligence",
  description: "Stratellar supplied a versioned, source-linked critical-mineral export-control dataset under a commercial data license with Interzona.ai.",
  alternates: { canonical: "/work/interzona" },
  openGraph: { title: "Export-control intelligence for Interzona.ai", description: "A Stratellar commercial data licensing case study." },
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
        title="Export-control intelligence for Interzona.ai."
        standfirst="In November 2026, Stratellar entered into a commercial data licensing agreement with Interzona.ai and supplied a documented, versioned dataset of critical-mineral export controls for use in its research platform."
        aside={<dl className="fact-grid"><div><dt>Licensee</dt><dd>Interzona.ai</dd></div><div><dt>Capability</dt><dd>Intelligence</dd></div><div><dt>Relationship</dt><dd>Commercial data license</dd></div><div><dt>Dataset cutoff</dt><dd><time dateTime="2026-11-12">12 November 2026</time></dd></div></dl>}
      />
      <section aria-labelledby="delivery-heading" className="bg-background">
        <Container width="wide" className="py-14 sm:py-20">
          <h2 id="delivery-heading" className="display-2 text-foreground">Regulatory records prepared for integration</h2>
          <div className="mt-6 max-w-[40rem] space-y-5 font-display text-[1.0625rem] leading-8">
            <p>Export restrictions can change through new instruments, amendments, suspensions, and expirations. For a research platform, a structured history allows individual controls to be linked to the legal instruments that established or changed their status.</p>
            <p>Stratellar packaged four linked datasets covering individual control measures, associated policy events, historical status entries, and identifying source metadata. The delivery included a data dictionary, release manifest, checksums, and a worked Python import example.</p>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-border-strong py-7 md:grid-cols-4">
            {facts.map(([value, label]) => <div key={label}><dt className="font-display text-sm leading-6 text-muted">{label}</dt><dd className="figure-xxl mt-2">{value}</dd></div>)}
          </dl>
          <p className="mt-3 font-display text-xs leading-5 text-muted">Figures describe the delivered 12 November 2026 release, not current global regulatory coverage.</p>
        </Container>
      </section>
      <section aria-labelledby="application-heading" className="border-y border-border bg-card">
        <Container width="wide" className="py-14 sm:py-20">
          <h2 id="application-heading" className="display-2 text-foreground">What the data enables</h2>
          <div className="mt-6 max-w-[40rem] space-y-5 font-display text-[1.0625rem] leading-8">
            <p>With stable record identifiers, dated status histories, and original-source references, a platform can associate material-specific regulatory records with its existing research and show the evidence behind a historical status.</p>
            <p>This case documents the licensing relationship and data delivery. It makes no claim about completed integration, subscriber adoption, or realized customer outcomes. Coverage is selective; the data does not constitute legal or compliance advice.</p>
            <p>The public Controls snapshot remains available under its stated license. Commercial licensing is separately scoped by agreement.</p>
          </div>
          <p className="mt-6 flex flex-wrap gap-x-6 font-display text-sm"><Link href="/intelligence#licensing" className="link-quiet inline-flex min-h-11 items-center">Commercial Controls</Link><Link href="/data/guide" className="link-quiet inline-flex min-h-11 items-center">Data guide</Link><Link href="/work" className="link-quiet inline-flex min-h-11 items-center">All selected work</Link></p>
        </Container>
      </section>
      <CallBand id="commercial-work-contact" kicker="Intelligence" title="Discuss your regulatory data requirements." body="Tell us the materials, jurisdictions, and workflow you are looking to support." kind="licence" label="Contact Stratellar" />
    </div>
  );
}
