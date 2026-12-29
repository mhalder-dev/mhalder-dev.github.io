"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_THEME, THEME_KEY, asTheme, type ThemeId } from "@/lib/themes";

const listeners = new Set<() => void>();

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const useTheme = () =>
  useSyncExternalStore(
    subscribe,
    () => asTheme(document.documentElement.dataset.theme),
    () => DEFAULT_THEME,
  );

export function setTheme(theme: ThemeId) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
  listeners.forEach((fn) => fn());
}
