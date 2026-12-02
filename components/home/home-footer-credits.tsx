"use client";

import { usePathname } from "next/navigation";
import { HomeMotionToggle } from "@/components/home/home-motion-toggle";

/** Homepage only: credits for the capability photographs and the disclosure for the moving ground. */
export function HomeFooterCredits() {
  if (usePathname() !== "/") return null;
  return (
    <div className="home-credits font-display">
      <p>Photographs: Thorsten Lindner (CC BY-SA 4.0); Ermell (CC BY-SA 4.0); Wilfredor (CC0).</p>
      <p>
        Moving imagery: illustrative CGI. Not footage of a real site or event. <HomeMotionToggle variant="text" />
      </p>
    </div>
  );
}
