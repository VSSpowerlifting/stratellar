import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { FirmHead } from "@/components/firm/firm-head";

export const metadata: Metadata = {
  title: "Selected work",
  description: "Commercial intelligence delivery, independent financial research, and applied strategy studies from Stratellar.",
  alternates: { canonical: "/work" },
};

const work = [
  { href: "/work/interzona", category: "Commercial data licensing", title: "Export-control intelligence for Interzona.ai", description: "A versioned regulatory dataset and technical documentation supplied for use in a commercial research platform." },
  { href: "/research/escondida-copper", category: "Independent research · Project economics", title: "BHP’s $6 billion Escondida decision", description: "A financial model examining the annual economic benefit required to justify replacement of a copper concentrator." },
  { href: "/research/hemerdon-financing", category: "Independent research · Capital structure", title: "Hemerdon restart financing", description: "An examination of the financing instruments and conditions supporting a tungsten mine restart." },
  { href: "/research/mp-materials-10x-financing", category: "Independent research · Corporate financing", title: "MP Materials’ 10X financing", description: "An assessment of equity, debt commitments, and construction-financing risk from transaction documents." },
  { href: "/research/second-source-traction-magnets", category: "Independent research · Illustrative sourcing decision", title: "Preparing a second source of EV magnets", description: "A comparison of Narva and Sumter against a hypothetical manufacturer’s sourcing requirements." },
  { href: "/research/antimony-supply-resilience", category: "Independent research · Illustrative scenario", title: "U.S. antimony supply resilience", description: "A scenario model examining inventory and supply disruption for a hypothetical defense manufacturer." },
] as const;

export default function WorkPage() {
  return (
    <div data-flush-footer>
      <FirmHead kicker="Selected work" title="Intelligence and research in practice." standfirst="Examples of Stratellar’s commercial intelligence delivery, financial research, and applied strategic analysis. Independent studies and illustrative decisions are identified separately from client engagements." />
      <Container width="wide" className="py-14 sm:py-20">
        <div className="border-t border-border-strong">
          {work.map((item, i) => (
            <article key={item.href} className={`grid gap-4 border-b border-border py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-12 ${i === 0 ? "bg-malachite-tint px-5 sm:px-8" : ""}`}>
              <div>
                <p className="label">{item.category}</p>
                <h2 className="display-3 mt-3 text-foreground"><Link href={item.href} className="hover:text-accent">{item.title}</Link></h2>
              </div>
              <div>
                <p className="font-display text-[0.9375rem] leading-7 text-muted">{item.description}</p>
                <Link href={item.href} className="link-quiet mt-3 inline-flex min-h-11 items-center">{i === 0 ? "Read the case study" : "Read the study"}</Link>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 flex flex-wrap gap-x-6 font-display text-sm"><Link href="/research" className="link-quiet">Explore all research</Link><Link href="/contact" className="link-quiet">Discuss a research or intelligence requirement</Link></p>
      </Container>
    </div>
  );
}
