"use client";

import { useEffect } from "react";

const STORAGE_KEY = "bunyan-rail-seen";
// Long enough for the last rail button to finish popping in (see globals.css).
const ENTRANCE_MS = 1100;

// Lets the side rail's entrance play only the first time a rail appears in this tab.
// When the entrance starts, wait for it to finish, then mark <html data-rail="seen">
// (and remember it for reloads). CSS skips the entrance once that mark is set.
export function RailEntranceOnce() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.rail === "seen") return;

    const markSeenAfterEntrance = () => {
      window.setTimeout(() => {
        root.dataset.rail = "seen";
        try {
          sessionStorage.setItem(STORAGE_KEY, "1");
        } catch {}
      }, ENTRANCE_MS);
    };

    // On a full page load the rail is already animating before React hydrates.
    if (document.querySelector(".rail-animate")) {
      markSeenAfterEntrance();
      return;
    }

    // Otherwise (e.g. the home page, which has no rail) wait for the first rail to appear.
    const onStart = (event: AnimationEvent) => {
      if (event.animationName !== "rail-glide-in") return;
      document.removeEventListener("animationstart", onStart);
      markSeenAfterEntrance();
    };
    document.addEventListener("animationstart", onStart);
    return () => document.removeEventListener("animationstart", onStart);
  }, []);

  return null;
}
