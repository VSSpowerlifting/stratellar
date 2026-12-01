import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { ArrowUpRight } from "@/components/home/arrow";
import { Container } from "@/components/ui/container";
import { homePhotographs, type HomePhotographId } from "@/lib/photography";

/**
 * The three capabilities as one photographic triptych: three adjacent panels, each a single link to the
 * capability's page with its name, one line and a direction set over the photograph. The photographs are
 * architectural (registered in `homePhotographs`) and are credited together in one line under the panels.
 * The picture is decorative inside the link, so its text alternative is empty and the link is named by its text.
 */
/** `where` is the city named in the credit line; the source of the third photograph names no building or city. */
const panels: readonly { href: string; name: string; line: string; cue: string; photo: HomePhotographId; where?: string }[] = [
  {
    href: "/intelligence",
    name: "Intelligence",
    line: "Source-linked data on policy, capital, and industrial development.",
    cue: "Records and licensing",
    photo: "hyogo-spiral-stair",
    where: "Kobe",
  },
  {
    href: "/research",
    name: "Research",
    line: "Independent analysis of markets, policy, and project economics.",
    cue: "Published studies",
    photo: "disney-hall-metal",
    where: "Los Angeles",
  },
  {
    href: "/advisory",
    name: "Advisory",
    line: "Focused strategic analysis for consequential commercial decisions.",
    cue: "Scoped work",
    photo: "fujimoto-concrete-stair",
  },
];

export function CapabilityTriptych() {
  return (
    <section aria-label="Capabilities">
      <ul className="home-triptych">
        {panels.map((panel, i) => {
          const p = homePhotographs[panel.photo];
          return (
            <li key={panel.href} className="home-panel">
              <Link href={panel.href} className="home-panel-link">
                <Image
                  src={p.src}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 34vw, 100vw"
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : undefined}
                  className="home-panel-img"
                  style={{ objectPosition: p.focus }}
                />
                <div aria-hidden className="home-panel-scrim" />
                <div className="home-panel-body">
                  <h2 className="home-panel-title">{panel.name}</h2>
                  <p className="home-panel-line">{panel.line}</p>
                  <p className="home-panel-cue">
                    {panel.cue}
                    <ArrowUpRight />
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <Container width="wide">
        <p className="home-credit">
          Photographs, each cropped:{" "}
          {panels.map((panel, i) => {
            const p = homePhotographs[panel.photo];
            return (
              <Fragment key={panel.photo}>
                {i > 0 ? "; " : null}
                <a href={p.sourceUrl} className="link-quiet">{p.shortSite}</a>
                {panel.where ? `, ${panel.where}` : null}, by {p.byline} (
                <a href={p.rights.url} className="link-quiet" rel="license">{p.license}</a>)
              </Fragment>
            );
          })}
          . They are architectural photographs, not sites in the record.
        </p>
      </Container>
    </section>
  );
}
