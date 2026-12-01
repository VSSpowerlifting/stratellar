"use client";

import { useEffect, useRef } from "react";

const defaultWord = "Intelligence";
const sequence = ["Research", "Advisory", defaultWord] as const;

/** One brief decorative cycle. Measure actual rendered type, never reserve the longest word's width. */
export function RotatingHeroWord() {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const word = wordRef.current;
    if (!wrapper || !word || typeof wrapper.animate !== "function") return;

    const media = window.matchMedia("(min-width: 64rem) and (prefers-reduced-motion: no-preference)");
    if (!media.matches || document.hidden) return;

    let stopped = false;
    let timer: number | undefined;
    const animations = new Set<Animation>();

    function stop() {
      stopped = true;
      window.clearTimeout(timer);
      animations.forEach((animation) => animation.cancel());
      animations.clear();
      wrapper!.style.width = "";
      word!.style.opacity = "";
      word!.textContent = defaultWord;
    }

    const onVisibility = () => {
      if (document.hidden) stop();
    };

    async function rotate(index: number) {
      if (stopped || !wrapper || !word || !media.matches || document.hidden) return;
      try {
        const from = word.getBoundingClientRect().width;
        wrapper.style.width = `${from}px`;

        const leave = word.animate(
          [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-0.18em)" }],
          { duration: 160, easing: "ease-in", fill: "forwards" },
        );
        animations.add(leave);
        await leave.finished;
        if (stopped) return;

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

        // A shorter word can reveal while the suffix moves left. A longer word
        // waits until its full width is available so it never overlaps the suffix.
        word.style.opacity = "";
        const enter = word.animate(
          [{ opacity: 0, transform: "translateY(0.18em)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 220, delay: to > from ? 360 : 90, easing: "ease-out", fill: "backwards" },
        );
        animations.add(enter);
        await Promise.all([glide.finished, enter.finished]);
        if (stopped) return;

        animations.delete(glide);
        animations.delete(enter);
        wrapper.style.width = "";
        if (index + 1 < sequence.length) {
          timer = window.setTimeout(() => void rotate(index + 1), 1200);
        }
      } catch {
        // A cancelled animation or unavailable rendering API should leave the
        // original heading intact, including after a resize or motion change.
        stop();
      }
    }

    // Font loading must settle before measuring. Start with the static heading,
    // then complete a single short sequence and leave Intelligence in place.
    void document.fonts.ready.then(() => {
      if (!stopped && media.matches && !document.hidden) {
        timer = window.setTimeout(() => void rotate(0), 3500);
      }
    });

    media.addEventListener("change", stop);
    window.addEventListener("resize", stop);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      media.removeEventListener("change", stop);
      window.removeEventListener("resize", stop);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <span ref={wrapperRef} className="inline-block whitespace-nowrap" aria-hidden="true">
      <span ref={wordRef} className="inline-block">{defaultWord}</span>
    </span>
  );
}
