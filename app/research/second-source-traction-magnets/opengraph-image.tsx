import { socialCard } from "@/lib/social-card";

// Artwork source: the `second-source-traction-magnets` entry of RESEARCH_CARDS in scripts/brand/build-brand-assets.mjs.
// The card carries the study's category, title, author and date.
export const alt = "Stratellar Strategy & Finance: Qualifying a second source for traction magnets: Narva and Sumter";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return socialCard("research/second-source-traction-magnets.png");
}
