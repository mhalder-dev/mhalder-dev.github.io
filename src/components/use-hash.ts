"use client";

import { useSyncExternalStore } from "react";

const subscribe = (fn: () => void) => {
  window.addEventListener("hashchange", fn);
  window.addEventListener("popstate", fn);
  return () => {
    window.removeEventListener("hashchange", fn);
    window.removeEventListener("popstate", fn);
  };
};

/** Goes through the History API because Next's router ignores Back into entries made by a plain "#" link. */
export function setHash(hash: string, how: "push" | "replace") {
  window.history[`${how}State`](null, "", `#${hash}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export const useHash = () =>
  useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => "",
  );
