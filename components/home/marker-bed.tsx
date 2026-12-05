"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export type Capability = { name: string; href: string; description: string; action: string };

/** One strip of the film per capability, cut at native resolution so nothing is enlarged on a wide screen. */
const beds = ["seam", "fault", "settle"] as const;

const HOLD = 2600;
const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

const subscribeMotion = (onChange: () => void) => {
  const media = window.matchMedia(MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const motionWelcome = () => window.matchMedia(MOTION_QUERY).matches;

/**
 * The homepage masthead. The first word of the headline, the strip of film under it and the marked capability
 * are one state: they change together, on a timer or when a capability is pointed at or focused. Without
 * scripting, or when reduced motion is requested, the headline reads "Intelligence", the first still stands in
 * for the film and every link works.
 */
export function MarkerBed({ capabilities }: { capabilities: readonly Capability[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const motionOk = useSyncExternalStore(subscribeMotion, motionWelcome, () => false);
  const moving = motionOk && !paused;

  const wrapRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const current = useRef(0);
  const select = useRef<(next: number) => void>(() => {});

  useEffect(() => {
    const wrap = wrapRef.current;
    const word = wordRef.current;
    if (!wrap || !word) return;
    const count = capabilities.length;
    const animated = moving && typeof word.animate === "function";
    const running = new Set<Animation>();
    let disposed = false;
    let busy = false;
    let pending: number | null = null;
    let timer: number | undefined;

    const show = (next: number) => {
      current.current = next;
      flushSync(() => setIndex(next));
    };

    const schedule = (delay: number) => {
      window.clearTimeout(timer);
      if (!animated || document.hidden) return;
      timer = window.setTimeout(() => void glide((current.current + 1) % count, true), delay);
    };

    const glide = async (next: number, auto: boolean) => {
      if (disposed) return;
      if (busy) {
        pending = next;
        return;
      }
      if (next === current.current) {
        if (!auto) schedule(HOLD * 2.5);
        return;
      }
      if (!animated) {
        show(next);
        return;
      }
      busy = true;
      try {
        const from = word.getBoundingClientRect().width;
        const leave = word.animate(
          [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-0.14em)" }],
          { duration: 170, easing: "ease-in", fill: "forwards" },
        );
        running.add(leave);
        await leave.finished;
        if (disposed) return;
        show(next);
        leave.cancel();
        const to = word.getBoundingClientRect().width;
        const width = wrap.animate([{ width: `${from}px` }, { width: `${to}px` }], {
          duration: 380,
          easing: "cubic-bezier(.22,1,.36,1)",
        });
        // A longer word waits for its room before it appears.
        const enter = word.animate(
          [{ opacity: 0, transform: "translateY(0.14em)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 240, delay: to > from ? 300 : 90, easing: "ease-out", fill: "backwards" },
        );
        running.add(width);
        running.add(enter);
        await Promise.all([width.finished, enter.finished]);
      } catch {
        // A cancelled animation rejects; the state it was heading for is already shown.
      } finally {
        running.clear();
        busy = false;
      }
      if (disposed) return;
      if (pending !== null && pending !== current.current) {
        const chosen = pending;
        pending = null;
        void glide(chosen, false);
        return;
      }
      pending = null;
      schedule(auto ? HOLD : HOLD * 2.5);
    };

    select.current = (next) => {
      window.clearTimeout(timer);
      void glide(next, false);
    };

    const onVisibility = () => (document.hidden ? window.clearTimeout(timer) : schedule(HOLD));
    document.addEventListener("visibilitychange", onVisibility);
    // Measure the real face, not its fallback.
    void document.fonts.ready.then(() => {
      if (!disposed) schedule(HOLD);
    });

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      running.forEach((animation) => animation.cancel());
      document.removeEventListener("visibilitychange", onVisibility);
      select.current = () => {};
    };
  }, [capabilities.length, moving]);

  // Only the strip on show plays; the one it replaced runs on under the cross-fade, then stops.
  useEffect(() => {
    const videos = videoRefs.current;
    const active = videos[index];
    if (moving && active) {
      active.muted = true;
      void active.play().catch(() => {});
    }
    const settle = window.setTimeout(
      () => videos.forEach((video, i) => video && (!moving || i !== index) && video.pause()),
      moving ? 750 : 0,
    );
    return () => window.clearTimeout(settle);
  }, [index, moving]);

  return (
    <section className="bed-hero" aria-labelledby="home-heading">
      <h1 id="home-heading" className="bed-headline" aria-label={`${capabilities[0].name} for the world’s strategic materials.`}>
        <span className="bed-line" aria-hidden="true">
          <span ref={wrapRef} className="bed-word-wrap">
            <span ref={wordRef} className="home-hero-word bed-word">{capabilities[index].name}</span>
          </span>{" "}
          <span className="bed-join">for the world’s</span>
        </span>{" "}
        <span className="bed-line" aria-hidden="true">strategic materials.</span>
      </h1>

      <div className="bed-frame" aria-hidden="true">
        {beds.map((bed, i) => (
          <div key={bed} className="bed-layer" data-on={i === index}>
            <picture>
              <source media="(max-width: 760px)" srcSet={`/home/bed-${bed}-sm.jpg`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/home/bed-${bed}.jpg`} alt="" width={1920} height={600} loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : undefined} />
            </picture>
            <video
              ref={(node) => {
                videoRefs.current[i] = node;
              }}
              muted
              loop
              playsInline
              preload="none"
              tabIndex={-1}
            >
              <source media="(max-width: 760px)" src={`/home/bed-${bed}-sm.mp4`} type="video/mp4" />
              <source src={`/home/bed-${bed}.mp4`} type="video/mp4" />
            </video>
          </div>
        ))}
      </div>

      <nav id="capabilities" className="bed-caps" aria-label="Stratellar capabilities">
        {capabilities.map(({ name, href, description, action }, i) => (
          <Link
            key={name}
            href={href}
            prefetch={false}
            data-on={i === index}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") select.current(i);
            }}
            onFocus={() => select.current(i)}
          >
            <strong>{name}</strong>
            <span className="bed-cap-text">{description}</span>
            <span className="bed-cap-action">{action}</span>
          </Link>
        ))}
      </nav>

      <div className="bed-foot">
        {motionOk ? (
          <button type="button" className="bed-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? "Play motion" : "Pause motion"}
          </button>
        ) : (
          <span />
        )}
        <p className="bed-credit"><cite>Throw</cite>, Film 002. Stratellar Studio. Illustrative CGI.</p>
      </div>
    </section>
  );
}
