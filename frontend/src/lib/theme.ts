"use client";

import { useSyncExternalStore } from "react";

// One theme for the whole app. It lives on <html data-theme="dark"> (set before first paint by
// the script in app/layout.tsx) and is saved in localStorage.
const STORAGE_KEY = "bunyan-theme";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isDark() {
  return document.documentElement.dataset.theme === "dark";
}

export function setDark(dark: boolean) {
  if (dark) document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this visit.
  }
  listeners.forEach((listener) => listener());
}

export function useTheme(): [boolean, (dark: boolean) => void] {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  return [dark, setDark];
}
