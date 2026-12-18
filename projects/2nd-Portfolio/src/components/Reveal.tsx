/*
  What this file does:
  A wrapper that makes whatever is inside it fade in and slide up a little when you scroll to it.
  Use it like this: <Reveal> ...anything... </Reveal>
  If the person asked for less motion on their device, the content just shows right away.

  Tailwind classes used here:
    transition      = animate changes smoothly
    duration-700    = the change takes 0.7 seconds
    ease-out        = starts fast, ends slowly
    translate-y-6   = moved 1.5rem down (the starting place)
    translate-y-0   = back to its normal place
    opacity-0 / opacity-100 = invisible / fully visible
*/

import type { ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

// "props" are the settings the parent gives to this component.
interface RevealProps {
  children: ReactNode; // whatever is placed inside <Reveal> ... </Reveal>
  className?: string; // optional extra Tailwind classes
  delayMs?: number; // optional wait before the animation starts (in milliseconds)
}

export default function Reveal({ children, className = "", delayMs = 0 }: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ once: true, threshold: 0.15 });
  const reducedMotion = usePrefersReducedMotion();

  // Show the content when it is on screen, or right away if the person wants less motion.
  const shown = inView || reducedMotion;

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition duration-700 ease-out ${
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}
