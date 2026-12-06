import type { Metadata } from "next";
import Link from "next/link";
import { Explorer } from "@/components/explorer/explorer";
import { InquiryLink } from "@/components/inquiry-link";
import { Container, PageHeading } from "@/components/ui/container";
import "./explorer.css";

export const metadata: Metadata = {
  title: "Intelligence Explorer",
  description:
    "Follow recorded relationships between policy actions, control clauses, financing, projects and organizations in strategic materials. Each step shows what the link means, the sources cited for it and the release it was read on.",
  alternates: { canonical: "/intelligence/explorer" },
};

/**
 * The Intelligence Explorer. The server renders the frame; the Explorer itself runs in the browser over the
 * public API files (`/api/v1/relationships`, the record lists it names, `/api/v1/record-index` and
 * `/api/v1/control-status`). Nothing is bundled into the page and no other data source is read.
 */
export default function IntelligenceExplorerPage() {
  return (
    <Container width="wide" className="py-10 sm:py-12">
      <PageHeading
        title="Intelligence Explorer"
        lead="Find a record, follow its recorded relationships one step at a time, and read the sources behind each step. The trail you build can be shared as a link or written out as a sheet for a colleague to check."
        breadcrumbs={[
          { href: "/intelligence", label: "Intelligence" },
          { label: "Explorer" },
        ]}
      />
      <Explorer />
      <noscript>
        <p className="mt-6 max-w-2xl text-[0.9375rem] leading-7 text-muted">
          The Explorer needs JavaScript. The same records are available as pages under <Link className="link-quiet" href="/explore">Explore</Link> and as files under{" "}
          <Link className="link-quiet" href="/data">Data and API</Link>.
        </p>
      </noscript>
      <section aria-labelledby="ex-licence-heading" className="mt-4 max-w-2xl border-t border-border pt-6">
        <h2 id="ex-licence-heading" className="font-display text-lg font-medium">
          Using these records in your own systems
        </h2>
        <p className="mt-2 text-[0.9375rem] leading-7 text-muted">
          The Explorer reads the public snapshot, free under CC BY 4.0. Coverage is selective and stated on the{" "}
          <Link className="link-quiet" href="/coverage">coverage page</Link>. Commercial licensing is a separate written arrangement.
        </p>
        <InquiryLink kind="licence" label="Discuss licensing" className="mt-4" />
      </section>
    </Container>
  );
}
