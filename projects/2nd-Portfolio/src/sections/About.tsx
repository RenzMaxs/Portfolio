/*
  What this file does:
  The ABOUT ME section: a title and the "file" (AboutFile).
  It passes onOpenPopup down, so the stat cards inside the file can open the popups.

  Tailwind classes used here:
    scroll-mt-20 = when a navbar link jumps here, stop 5rem lower so the sticky navbar does not cover the title
    max-w-6xl    = the same content width as every other section (the file itself is max-w-3xl)
*/

import AboutFile from "../components/AboutFile";
import Reveal from "../components/Reveal";
import type { PopupKind } from "../data/sections";

interface AboutProps {
  onOpenPopup: (kind: PopupKind) => void;
}

export default function About({ onOpenPopup }: AboutProps) {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-20 border-t border-line px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 id="about-title" className="text-5xl sm:text-6xl">
            About Me
          </h2>
          <p className="mt-3 max-w-xl text-muted">Open the file to read more about me.</p>
        </Reveal>

        <Reveal delayMs={150} className="mt-10 max-w-3xl">
          <AboutFile onOpenPopup={onOpenPopup} />
        </Reveal>
      </div>
    </section>
  );
}
