/*
  What this file does:
  A hook that answers one question: "did this person ask their device for LESS MOTION?"
  Some people turn on "reduce motion" in their phone or computer settings because
  moving things can make them dizzy. When this hook says true, we skip the typing effect,
  the count-up numbers and the reveal animations, and show the final result right away.
*/

import { useEffect, useState } from "react";

// The question we ask the browser.
const QUERY = "(prefers-reduced-motion: reduce)";

// Ask the browser. try/catch keeps the page safe in very old browsers.
function getQuery(): MediaQueryList | null {
  try {
    return window.matchMedia(QUERY);
  } catch {
    return null;
  }
}

export function usePrefersReducedMotion(): boolean {
  // The "?." means "only if it is not null". "?? false" means "otherwise use false".
  const [reduced, setReduced] = useState<boolean>(() => getQuery()?.matches ?? false);

  // Listen for changes (the person can change the setting while the page is open).
  useEffect(() => {
    const query = getQuery();
    if (query === null) return;

    const handleChange = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };

    query.addEventListener("change", handleChange);

    // Cleanup: stop listening when this component goes away.
    return () => {
      query.removeEventListener("change", handleChange);
    };
  }, []);

  return reduced;
}
