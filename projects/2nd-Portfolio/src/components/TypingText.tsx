/*
  What this file does:
  Shows a text that is typed letter by letter, with a blinking caret (the little line).
  - Screen readers read the full text at once (the typing is hidden from them).
  - The box already has the size of the full text, so the page does not jump while typing.
  - If the person asked for less motion on their device, the full text shows right away.

  Tailwind classes used here:
    relative inline-block = a box that sits in a line and can hold absolutely placed children
    absolute inset-0      = place the child exactly over the box (top, right, bottom, left = 0)
    invisible             = takes space but cannot be seen
    sr-only               = visible only to screen readers
    animate-caret         = the blinking animation (defined in index.css)
*/

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

interface TypingTextProps {
  text: string; // the text to type
  speedMs?: number; // time between two letters
  startDelayMs?: number; // wait before the first letter
}

export default function TypingText({ text, speedMs = 75, startDelayMs = 500 }: TypingTextProps) {
  const reducedMotion = usePrefersReducedMotion();

  // "count" = how many letters are shown so far.
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;

    let index = 0;
    let timer = 0;

    // This function adds one letter, then asks the browser to call it again after speedMs.
    const typeNext = () => {
      index += 1;
      setCount(index);
      if (index < text.length) {
        timer = window.setTimeout(typeNext, speedMs);
      }
    };

    setCount(0);
    timer = window.setTimeout(typeNext, startDelayMs);

    // Cleanup: stop the timer if the component goes away or the text changes.
    return () => window.clearTimeout(timer);
  }, [text, speedMs, startDelayMs, reducedMotion]);

  // .slice(0, count) takes only the first "count" letters of the text.
  const typed = reducedMotion ? text : text.slice(0, count);

  return (
    <>
      {/* Screen readers read this one, once. */}
      <span className="sr-only">{text}</span>

      {/* The invisible full text keeps the box the right size. The typed text sits on top of it. */}
      <span className="relative inline-block" aria-hidden="true">
        <span className="invisible">{text}</span>
        <span className="absolute inset-0">
          {typed}
          {!reducedMotion && (
            <span className="ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.08em] animate-caret bg-accent" />
          )}
        </span>
      </span>
    </>
  );
}
