import { useSyncExternalStore } from "react";

/**
 * Motion state for the homepage ground, shared by the two controls and the ground itself.
 * 0: moving. 1: paused by the reader. 2: held still by the system (reduced motion or data saver).
 */
export type HomeMotion = 0 | 1 | 2;

let paused = false;
const listeners = new Set<() => void>();

function forced(): boolean {
  if (typeof window === "undefined") return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || connection?.saveData === true;
}

export function homeMotion(): HomeMotion {
  return forced() ? 2 : paused ? 1 : 0;
}

export function subscribeHomeMotion(listener: () => void): () => void {
  listeners.add(listener);
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    mq.removeEventListener("change", listener);
  };
}

export function toggleHomeMotion(): void {
  paused = !paused;
  listeners.forEach((listener) => listener());
}

export function useHomeMotion(): HomeMotion {
  return useSyncExternalStore(subscribeHomeMotion, homeMotion, () => 0 as HomeMotion);
}
