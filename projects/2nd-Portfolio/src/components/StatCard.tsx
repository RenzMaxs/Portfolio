/*
  What this file does:
  One bold STAT CARD (for example "No. Projects" with a big number).
  - The number counts up from 0 when the card comes into view (not if the person wants less motion).
  - The card is a button: clicking it tells the parent to open a popup.
  The real number is passed in from the page. It is counted from the lists in content.ts,
  so it is never typed by hand.

  Tailwind classes used here:
    group                 = lets children react when the parent is hovered
    border-t-4            = a thick top border (we color it turquoise)
    hover:-translate-y-1  = move up a little on hover
    hover:shadow-glow     = turquoise glow on hover
    rounded-br-3xl        = one big round corner (bottom right), the other corners stay sharp
    block                 = make a span behave like a box on its own line
*/

import { useEffect, useState } from "react";
import { useInView } from "../hooks/useInView";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

// A small helper hook: it returns a number that grows from 0 to "target" in about one second.
function useCountUp(target: number, run: boolean, reducedMotion: boolean): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!run) return;

    // No animation: jump straight to the final number.
    if (reducedMotion || target <= 0) {
      setValue(target);
      return;
    }

    const durationMs = 900;
    const startTime = performance.now();
    let frame = 0;

    // requestAnimationFrame calls our function before every screen redraw (about 60 times a second).
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1); // 0 to 1
      const eased = 1 - Math.pow(1 - progress, 3); // starts fast, slows down at the end
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    // Cleanup: stop the animation if the card goes away.
    return () => cancelAnimationFrame(frame);
  }, [target, run, reducedMotion]);

  return value;
}

interface StatCardProps {
  label: string; // for example "No. Projects"
  value: number; // the real number
  hint: string; // small help text, for example "Tap to see the projects"
  onClick: () => void; // what to do when the card is clicked
}

export default function StatCard({ label, value, hint, onClick }: StatCardProps) {
  const { ref, inView } = useInView<HTMLButtonElement>({ once: true, threshold: 0.5 });
  const reducedMotion = usePrefersReducedMotion();
  const shownValue = useCountUp(value, inView, reducedMotion);

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      // Screen readers read the real number at once, not the counting number.
      aria-label={`${label}: ${value}. ${hint}`}
      className="group block w-full rounded-none rounded-br-3xl border border-t-4 border-line border-t-accent bg-panel p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-glow"
    >
      <span className="block font-display text-6xl leading-none text-accent" aria-hidden="true">
        {shownValue}
      </span>
      <span className="mt-2 block font-display text-2xl tracking-wide text-ink uppercase" aria-hidden="true">
        {label}
      </span>
      <span className="mt-1 block text-sm text-muted" aria-hidden="true">
        {hint}
      </span>
    </button>
  );
}
