"use client";

import { useLayoutEffect } from "react";

/**
 * Browsers restore the previous scroll position on a hard refresh by
 * default (history.scrollRestoration === "auto") — reloading mid-page
 * would otherwise reopen wherever the visitor last scrolled to instead of
 * back at the top. Switching to "manual" plus an explicit scroll-to-top
 * on mount means every refresh always lands at the very top of the page
 * (the hero, on the home page).
 */
export default function ScrollToTopOnLoad() {
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  return null;
}
