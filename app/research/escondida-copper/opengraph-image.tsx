import { socialCard } from "@/lib/social-card";

// Artwork source: the `escondida-copper` entry of RESEARCH_CARDS in scripts/brand/build-brand-assets.mjs.
// The card carries the study's category, title, author and date.
export const alt =
  "Stratellar Strategy & Finance: Goldman Sachs’ Copper Outlook and BHP’s $6 Billion Escondida Decision";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return socialCard("research/escondida-copper.png");
}
