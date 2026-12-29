"use client";

import { useSyncExternalStore } from "react";

const query = () => window.matchMedia("(prefers-reduced-motion: reduce)");

const subscribe = (fn: () => void) => {
  const media = query();
  media.addEventListener("change", fn);
  return () => media.removeEventListener("change", fn);
};

/** Motion's own hook reads the setting during hydration, which mismatches static HTML. */
export const useStill = () => useSyncExternalStore(subscribe, () => query().matches, () => false);

const never = () => () => {};

export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
