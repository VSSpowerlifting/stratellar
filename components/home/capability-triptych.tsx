import Link from "next/link";
import { ArrowUpRight } from "@/components/home/arrow";

const panels = [
  {
    href: "/intelligence",
    name: "Intelligence",
    line: "Source-linked data on policy, capital, and industrial development.",
    cue: "Records and licensing",
  },
  {
    href: "/research",
    name: "Research",
    line: "Independent analysis of markets, policy, and project economics.",
    cue: "Published studies",
  },
  {
    href: "/advisory",
    name: "Advisory",
    line: "Focused strategic analysis for consequential commercial decisions.",
    cue: "Scoped work",
  },
] as const;

export function CapabilityTriptych() {
  return (
    <ul className="home-triptych">
      {panels.map((panel) => (
        <li key={panel.href} className="home-panel">
          <Link href={panel.href} className="home-panel-link">
            <h2 className="home-panel-title">{panel.name}</h2>
            <p className="home-panel-line">{panel.line}</p>
            <p className="home-panel-cue">
              {panel.cue}
              <ArrowUpRight />
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
