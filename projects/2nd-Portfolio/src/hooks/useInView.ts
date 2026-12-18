/*
  What this file does:
  A hook that tells us when an element is visible on the screen.
  We use it for scroll animations: an item fades in when you scroll to it,
  and a number starts counting when its card comes into view.

  It uses the browser's IntersectionObserver. That is a built-in tool that watches an element
  and calls our function when the element enters or leaves the visible part of the screen.
  This is much lighter than listening to every scroll event.
*/

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

// "?" after a name means the setting is optional.
interface UseInViewOptions {
  once?: boolean; // true = stay "in view" after the first time (default)
  threshold?: number; // how much of the element must be visible: 0 to 1 (0.2 = 20%)
}

interface UseInViewResult<T extends HTMLElement> {
  ref: RefObject<T | null>; // put this on the element you want to watch: <div ref={ref}>
  inView: boolean; // true when the element is on screen
}

// <T extends HTMLElement> is a "generic": the caller says which kind of element it is,
// for example useInView<HTMLDivElement>().
export function useInView<T extends HTMLElement>({
  once = true,
  threshold = 0.2,
}: UseInViewOptions = {}): UseInViewResult<T> {
  // useRef gives us a "handle" to the real element on the page. It starts empty (null).
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (element === null) return;

    // Very old browsers have no IntersectionObserver. Then we simply show the content.
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (once) observer.disconnect(); // we do not need to watch anymore
          } else if (!once) {
            setInView(false);
          }
        }
      },
      { threshold },
    );

    observer.observe(element);

    // Cleanup: stop watching when the component goes away.
    return () => observer.disconnect();
  }, [once, threshold]);

  return { ref, inView };
}
