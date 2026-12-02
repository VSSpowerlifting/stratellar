"use client";

import { useEffect, useRef } from "react";
import { homeMotion, subscribeHomeMotion } from "@/lib/home-motion";

/** The closing band and footer share the fault loop. The opening stills belong to their own sections. */
export function HomeGround() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ground = ref.current;
    const video = ground?.querySelector("video");
    const closing = document.querySelector(".home-close");
    const footer = document.querySelector("main:has(.home) + footer");
    if (!ground || !video || !closing) return;

    const controller = new AbortController();
    const { signal } = controller;
    const visible = new Set<Element>();
    const observe = typeof IntersectionObserver !== "undefined";
    const sync = () => {
      const show = !observe || visible.size > 0;
      const play = show && homeMotion() === 0 && !document.hidden;
      ground.classList.toggle("is-active", show);
      if (!play) {
        video.pause();
        ground.classList.remove("is-live");
        return;
      }
      if (!video.getAttribute("src")) {
        const height = Math.max(ground.clientHeight, ground.clientWidth * 9 / 16);
        const resolution = height * Math.min(window.devicePixelRatio || 1, 2) > 760 ? 1080 : 720;
        video.src = `/home/fault-loop-${resolution}.mp4`;
      }
      if (video.paused) video.play().catch(() => {});
    };

    const observer = observe ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      sync();
    }) : null;
    observer?.observe(closing);
    if (footer) observer?.observe(footer);

    video.muted = true;
    video.addEventListener("playing", () => {
      if (homeMotion() === 0) ground.classList.add("is-live");
    }, { signal });
    video.addEventListener("error", () => ground.classList.remove("is-live"), { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    const unsubscribe = subscribeHomeMotion(sync);
    sync();

    return () => {
      observer?.disconnect();
      controller.abort();
      unsubscribe();
      video.pause();
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="home-ground">
      <video muted loop playsInline preload="none" tabIndex={-1} />
    </div>
  );
}
