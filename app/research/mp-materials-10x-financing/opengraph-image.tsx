import { socialCard } from "@/lib/social-card";

// Artwork source: the `mp-materials-10x-financing` entry of RESEARCH_CARDS in scripts/brand/build-brand-assets.mjs.
// The card carries the study's category, title, author and date.
export const alt = "Stratellar Strategy & Finance: MP Materials chose equity to build its 10X magnet plant";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return socialCard("research/mp-materials-10x-financing.png");
}
