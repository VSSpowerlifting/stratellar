import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Wordmark } from "@/components/ui/brand";
import { site } from "@/lib/site";
import { formatDateLongUS } from "@/lib/format";

const footerColumns = [
  {
    label: "Stratellar",
    links: [
      { href: "/intelligence", label: "Intelligence" },
      { href: "/research", label: "Research" },
      { href: "/advisory", label: "Advisory" },
      { href: "/work", label: "Selected work" },
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    label: "Explore",
    links: [
      { href: "/explore", label: "All records" },
      { href: "/events", label: "Policy actions" },
      { href: "/controls", label: "Controls" },
      { href: "/capital", label: "Financing" },
      { href: "/projects", label: "Industrial projects" },
      { href: "/materials", label: "Materials" },
      { href: "/compare", label: "Compare" },
    ],
  },
  {
    label: "Evidence",
    links: [
      { href: "/methodology", label: "Methodology" },
      { href: "/sources", label: "Sources" },
      { href: "/coverage", label: "Coverage" },
      { href: "/data", label: "Data and API" },
    ],
  },
  {
    label: "Tools",
    links: [
      { href: "/markets", label: "Markets" },
      { href: "/search", label: "Search" },
      { href: "/saved", label: "Saved" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-28 border-t border-border-strong bg-background [main:has([data-flush-footer])+&]:mt-0">
      <Container width="wide" className="pb-10 pt-14">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <Wordmark markClassName="h-9" descriptor />
            <p className="mt-5 max-w-xs font-lockup text-lg leading-7 text-foreground">{site.tagline}</p>
            <p className="mt-3 max-w-xs font-display text-sm leading-6 text-muted">
              {site.legalName} · {site.descriptor}
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {footerColumns.map((column) => (
              <div key={column.label}>
                <p className="foot-label">{column.label}</p>
                <ul className="mt-3 font-display text-base md:space-y-2">
                  {column.links.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="inline-flex min-h-11 items-center text-foreground hover:text-accent md:min-h-0">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-border pt-5 font-display text-[0.8125rem] leading-5 text-muted sm:flex-row">
          <p>
            © {site.revisedOn.slice(0, 4)} {site.legalName}. Last revised <time dateTime={site.revisedOn}>{formatDateLongUS(site.revisedOn)}</time>.{" "}
            <Link href="/coverage" className="link-quiet">Coverage is selective</Link>.
          </p>
          <p className="max-w-xl sm:text-right">{site.boundary}</p>
        </div>
        <p className="mt-3 font-display text-[0.8125rem] leading-5 text-muted">
          Cinematic imagery: <cite>Throw</cite>, Film 002, Stratellar Studio. Illustrative CGI.
        </p>
      </Container>
    </footer>
  );
}
