/*
  What this file does:
  A hook that finds out WHICH SECTION you are reading right now, so the navbar can highlight its link.

  How it works: we place an invisible "reading line" a bit above the middle of the screen
  (the rootMargin below). The section that touches this line is the active section.
  The browser's IntersectionObserver tells us when a section starts or stops touching the line.
*/

import { useEffect, useState } from "react";

// "ids" is the list of section ids, for example ["home", "about", ...] (from data/sections.ts).
export function useActiveSection(ids: readonly string[]): string {
  // Start with the first section as the active one.
  const [activeId, setActiveId] = useState<string>(ids[0] ?? "");

  useEffect(() => {
    // Very old browsers have no IntersectionObserver. Then we keep the first section.
    if (typeof IntersectionObserver === "undefined") return;

    // Find the real <section> elements on the page. Sections that do not exist are skipped.
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (elements.length === 0) return;

    // A Set remembers which sections currently touch the reading line.
    const touching = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            touching.add(entry.target.id);
          } else {
            touching.delete(entry.target.id);
          }
        }
        // If two sections touch the line at the same time, we take the one that comes first on the page.
        for (const id of ids) {
          if (touching.has(id)) {
            setActiveId(id);
            break;
          }
        }
      },
      // "-40% 0px -55% 0px" shrinks the watched area to a thin band near the upper middle of the screen.
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );

    elements.forEach((element) => observer.observe(element));

    // Cleanup: stop watching when the component goes away.
    return () => observer.disconnect();
  }, [ids]);

  return activeId;
}
