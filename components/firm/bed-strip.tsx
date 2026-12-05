"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";
const subscribeMotion = (onChange: () => void) => {
  const media = window.matchMedia(MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const motionWelcome = () => window.matchMedia(MOTION_QUERY).matches;

/**
 * One strip of Film 002 under a page head. The still is the content; the film is fetched and played only while
 * the strip is on screen, motion is welcome, and the reader has not paused it. Without scripting, or with
 * reduced motion, the still stands. The credit and CGI disclosure sit under every placement.
 */
export function BedStrip({ bed, still = false, priority = false }: { bed: "seam" | "fault" | "settle"; still?: boolean; priority?: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const motionOk = useSyncExternalStore(subscribeMotion, motionWelcome, () => false);
  const film = !still && motionOk;
  const run = film && visible && !paused;

  useEffect(() => {
    const node = frame.current;
    if (!node || !film || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [film]);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (run) {
      node.muted = true;
      void node.play().catch(() => {});
    } else {
      node.pause();
    }
  }, [run]);

  return (
    <div>
      <div ref={frame} className="strip-frame" aria-hidden="true">
        <picture>
          <source media="(max-width: 760px)" srcSet={`/home/bed-${bed}-sm.jpg`} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/home/bed-${bed}.jpg`} alt="" width={1920} height={600} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} />
        </picture>
        {film ? (
          <video ref={video} muted loop playsInline preload="none" tabIndex={-1} data-on={playing} onPlaying={() => setPlaying(true)}>
            <source media="(max-width: 760px)" src={`/home/bed-${bed}-sm.mp4`} type="video/mp4" />
            <source src={`/home/bed-${bed}.mp4`} type="video/mp4" />
          </video>
        ) : null}
      </div>
      <div className="strip-foot mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {film ? (
          <button type="button" className="strip-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? "Play motion" : "Pause motion"}
          </button>
        ) : null}
        <p className="strip-credit"><cite>Throw</cite>, Film 002. Stratellar Studio. Illustrative CGI.</p>
      </div>
    </div>
  );
}
