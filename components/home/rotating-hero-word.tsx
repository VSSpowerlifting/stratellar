"use client";

import { useEffect, useRef } from "react";

const defaultWord = "Intelligence";
const sequence = ["Research", "Advisory", defaultWord] as const;

/** One decorative cycle on arrival, replayable on mouse entry. Measure the actual rendered type. */
export function RotatingHeroWord() {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const word = wordRef.current;
    if (!wrapper || !word || typeof wrapper.animate !== "function") return;

    const media = window.matchMedia("(min-width: 64rem) and (prefers-reduced-motion: no-preference)");
    let disposed = false;
    let fontsReady = false;
    let active = false;
    let generation = 0;
    let timer: number | undefined;
    const animations = new Set<Animation>();

    const eligible = () => !disposed && fontsReady && media.matches && !document.hidden;

    const stop = () => {
      generation += 1;
      active = false;
      window.clearTimeout(timer);
      timer = undefined;
      animations.forEach((animation) => animation.cancel());
      animations.clear();
      wrapper.style.width = "";
      word.style.opacity = "";
      word.textContent = defaultWord;
    };

    const rotate = async (index: number, run: number) => {
      if (run !== generation) return;
      if (!eligible()) {
        stop();
        return;
      }
      try {
        const from = word.getBoundingClientRect().width;
        wrapper.style.width = `${from}px`;

        const leave = word.animate(
          [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-0.18em)" }],
          { duration: 160, easing: "ease-in", fill: "forwards" },
        );
        animations.add(leave);
        await leave.finished;
        if (run !== generation) return;

        word.style.opacity = "0";
        leave.cancel();
        animations.delete(leave);
        word.textContent = sequence[index];
        const to = word.getBoundingClientRect().width;
        wrapper.style.width = `${to}px`;

        const glide = wrapper.animate(
          [{ width: `${from}px` }, { width: `${to}px` }],
          { duration: 360, easing: "cubic-bezier(.22,1,.36,1)" },
        );
        animations.add(glide);

        // Give longer words their full width before revealing them.
        word.style.opacity = "";
        const enter = word.animate(
          [{ opacity: 0, transform: "translateY(0.18em)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 220, delay: to > from ? 360 : 90, easing: "ease-out", fill: "backwards" },
        );
        animations.add(enter);
        await Promise.all([glide.finished, enter.finished]);
        if (run !== generation) return;

        animations.delete(glide);
        animations.delete(enter);
        wrapper.style.width = "";
        if (index + 1 < sequence.length) {
          timer = window.setTimeout(() => void rotate(index + 1, run), 1200);
        } else {
          active = false;
          timer = undefined;
        }
      } catch {
        // Ignore cancellation from an earlier run; it must not stop a new one.
        if (run === generation) stop();
      }
    };

    const start = () => {
      if (active || !eligible()) return;
      window.clearTimeout(timer);
      timer = undefined;
      active = true;
      const run = ++generation;
      void rotate(0, run);
    };

    const onPointerEnter = (event: PointerEvent) => {
      // A fresh mouse entry replays the whole sequence, never interrupting it.
      // Touch and pen input do not start a decorative animation.
      if (event.pointerType === "mouse") start();
    };

    const onVisibility = () => {
      if (document.hidden) stop();
    };

    // Allow the real font to settle before measuring, then play once on arrival.
    void document.fonts.ready.then(() => {
      if (disposed) return;
      fontsReady = true;
      if (eligible()) timer = window.setTimeout(start, 1200);
    });

    wrapper.addEventListener("pointerenter", onPointerEnter);
    media.addEventListener("change", stop);
    window.addEventListener("resize", stop);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      disposed = true;
      stop();
      wrapper.removeEventListener("pointerenter", onPointerEnter);
      media.removeEventListener("change", stop);
      window.removeEventListener("resize", stop);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <span ref={wrapperRef} className="inline-block whitespace-nowrap" aria-hidden="true">
      <span ref={wordRef} className="home-hero-word inline-block">{defaultWord}</span>
    </span>
  );
}
