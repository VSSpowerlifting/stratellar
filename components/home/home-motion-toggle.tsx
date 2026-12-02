"use client";

import { toggleHomeMotion, useHomeMotion } from "@/lib/home-motion";

/** Pauses and resumes the homepage ground. Hidden when the system already holds motion still. */
export function HomeMotionToggle({ variant }: { variant: "icon" | "text" }) {
  const motion = useHomeMotion();
  const label = motion === 1 ? "Resume motion" : "Pause motion";

  if (variant === "text") {
    return (
      <button type="button" hidden={motion === 2} aria-pressed={motion === 1} onClick={toggleHomeMotion} className="home-motion-text">
        {label}
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={motion === 1}
      onClick={toggleHomeMotion}
      className={motion === 2 ? "home-motion-icon is-idle" : "home-motion-icon"}
    >
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden className="home-motion-pause"><path d="M2.5 1.5H5v9H2.5zM7 1.5h2.5v9H7z" /></svg>
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden className="home-motion-resume"><path d="M3 1.5 10.5 6 3 10.5z" /></svg>
    </button>
  );
}
