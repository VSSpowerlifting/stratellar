"use client";

import { useEffect, useRef } from "react";
import { homeMotion, subscribeHomeMotion } from "@/lib/home-motion";

const BASE = "/home";
const mastheads = {
  hall: {
    className: " home-ground-hall",
    still: "hall-wide.webp",
    portraitStill: "hall-portrait.webp",
    portraitWidth: 800,
    wide: "",
    portrait: "",
  },
  settle: {
    className: "",
    still: "poster-settle.jpg",
    portraitStill: "poster-settle-4x5.jpg",
    portraitWidth: 720,
    wide: "settle-loop",
    portrait: "settle-loop-4x5",
  },
};
const masthead = mastheads.hall;
const layers = [
  { name: "settle", wide: masthead.wide, portrait: masthead.portrait, still: "" },
  { name: "seam", wide: "seam-loop", portrait: "", still: "poster-seam.jpg" },
  { name: "fault", wide: "fault-loop", portrait: "", still: "poster-fault.jpg" },
] as const;

type Layer = { el: HTMLElement; frame: HTMLElement; video: HTMLVideoElement; wide: string; portrait: string; still: string; key: string; want: string };

/**
 * The homepage ground holds the hall still and the below-masthead loops on one fixed backdrop. The most visible
 * zone (`data-zone`, plus the site footer) chooses the layer. The active loop plays while in view. Stills stand
 * in when motion is paused, reduced or unavailable. This illustrative CGI is decorative.
 */
export function HomeGround() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const html = document.documentElement;
    const abort = new AbortController();
    const { signal } = abort;
    const wideMq = window.matchMedia("(min-width: 64rem) and (min-aspect-ratio: 5/4)");
    const reduced = () => homeMotion() !== 0;

    const G = new Map<string, Layer>();
    root.querySelectorAll<HTMLElement>("[data-ground]").forEach((el) => {
      const video = el.querySelector("video");
      const frame = el.querySelector<HTMLElement>(".home-ground-frame");
      if (!video || !frame) return;
      video.muted = true;
      const layer: Layer = { el, frame, video, wide: el.dataset.wide ?? "", portrait: el.dataset.portrait ?? "", still: el.dataset.still ?? "", key: "", want: "" };
      video.addEventListener("playing", () => { if (!reduced()) el.classList.add("is-live"); }, { signal });
      video.addEventListener("error", () => el.classList.remove("is-live"), { signal });
      G.set(el.dataset.ground ?? "", layer);
    });

    let active = "settle";
    let anyVisible = false;

    const ensureStill = (name: string) => {
      const g = G.get(name);
      if (!g || !g.still || g.frame.querySelector("img")) return;
      const img = document.createElement("img");
      img.alt = "";
      img.decoding = "async";
      img.src = `${BASE}/${g.still}`;
      g.frame.insertBefore(img, g.video);
    };

    const sourceFor = (g: Layer) => {
      if (g.portrait && !wideMq.matches) return `${BASE}/${g.portrait}.mp4`;
      const drawn = Math.max(g.frame.clientHeight, (g.frame.clientWidth * 9) / 16) * Math.min(window.devicePixelRatio || 1, 2);
      return `${BASE}/${g.wide}-${drawn > 760 ? 1080 : 720}.mp4`;
    };

    const sync = () => {
      const still = reduced();
      html.dataset.motion = still ? "off" : "on";
      const run = anyVisible && !still && !document.hidden;
      G.forEach((g, name) => {
        if (still) g.el.classList.remove("is-live");
        if (run && g.wide && name === active) {
          if (!g.want) g.want = sourceFor(g);
          if (g.key !== g.want) {
            g.el.classList.remove("is-live");
            g.key = g.want;
            g.video.src = g.want;
          }
          if (g.video.paused) g.video.play().catch(() => {});
        } else if (g.key && !g.video.paused) {
          g.video.pause();
        }
      });
    };

    const show = (name: string, cut: boolean) => {
      active = name;
      ensureStill(name);
      if (cut) root.classList.add("no-fade");
      G.forEach((g, key) => g.el.classList.toggle("is-active", key === name));
      if (cut) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("no-fade")));
    };

    const zones = new Map<Element, string>();
    document.querySelectorAll<HTMLElement>("[data-zone]").forEach((el) => zones.set(el, el.dataset.zone ?? ""));
    const footer = document.querySelector("main:has(.home) + footer");
    if (footer) zones.set(footer, "fault");

    const stopStore = subscribeHomeMotion(sync);
    wideMq.addEventListener("change", () => { G.forEach((g) => { if (g.portrait) g.want = ""; }); sync(); }, { signal });
    document.addEventListener("visibilitychange", sync, { signal });

    const observers: IntersectionObserver[] = [];
    if (!("IntersectionObserver" in window)) {
      anyVisible = true;
      G.forEach((_, name) => ensureStill(name));
      sync();
    } else {
      const onScreen = new Set<Element>();
      const nearby = new Set<Element>();
      const measure = () => {
        const vh = window.innerHeight;
        const sum: Record<string, number> = {};
        onScreen.forEach((el) => {
          const r = el.getBoundingClientRect();
          const h = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
          const name = zones.get(el) ?? "";
          sum[name] = (sum[name] ?? 0) + h;
        });
        let best = "";
        for (const name in sum) if (sum[name] > 0 && (!best || sum[name] > sum[best])) best = name;
        anyVisible = !!best;
        if (best && best !== active) {
          if (!sum[active]) show(best, true);
          else if (sum[best] > sum[active] * 1.15) show(best, false);
        } else if (!best && nearby.size) {
          const names = [...nearby].map((el) => zones.get(el) ?? "");
          if (!names.includes(active) && names[0]) show(names[0], true);
        }
        sync();
      };
      const track = (set: Set<Element>) => (entries: IntersectionObserverEntry[]) => {
        entries.forEach((e) => (e.isIntersecting ? set.add(e.target) : set.delete(e.target)));
        measure();
      };
      const io = new IntersectionObserver(track(onScreen), { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
      const near = new IntersectionObserver(track(nearby), { rootMargin: "25% 0px 25% 0px" });
      const far = new IntersectionObserver(
        (entries) => entries.forEach((e) => { if (e.isIntersecting) { ensureStill(zones.get(e.target) ?? ""); far.unobserve(e.target); } }),
        { rootMargin: "150% 0px 150% 0px" },
      );
      observers.push(io, near, far);
      zones.forEach((_, el) => { io.observe(el); near.observe(el); far.observe(el); });
      let ticking = false;
      window.addEventListener("scroll", () => {
        if (ticking || !onScreen.size) return;
        ticking = true;
        requestAnimationFrame(() => { ticking = false; measure(); });
      }, { passive: true, signal });
    }

    return () => {
      abort.abort();
      stopStore();
      observers.forEach((o) => o.disconnect());
      G.forEach((g) => { g.video.pause(); g.el.classList.remove("is-live"); });
      delete html.dataset.motion;
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="home-ground">
      {layers.map((layer, i) => (
        <div
          key={layer.name}
          data-ground={layer.name}
          data-wide={layer.wide}
          data-portrait={layer.portrait || undefined}
          data-still={layer.still || undefined}
          className={`home-ground-layer home-ground-${layer.name}${i === 0 ? ` is-active${masthead.className}` : ""}`}
        >
          <div className="home-ground-frame">
            {i === 0 && (
              <picture>
                <source
                  media="not all and (min-width: 64rem) and (min-aspect-ratio: 5/4)"
                  srcSet={`${BASE}/${masthead.portraitStill}`}
                  width={masthead.portraitWidth}
                  height={900}
                />
                <img src={`${BASE}/${masthead.still}`} width={1920} height={1080} alt="" decoding="async" fetchPriority="high" />
              </picture>
            )}
            <video muted loop playsInline preload="none" tabIndex={-1} />
          </div>
        </div>
      ))}
    </div>
  );
}
