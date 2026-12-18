/*
  What this file does:
  The ENTER WELCOME SCREEN, the first thing a visitor sees.
  Browsers block music that starts alone, so the music starts when the visitor clicks ENTER (or presses the Enter key).
  There is also a small "Enter without sound" button for people who do not want music.
  While this screen is open the page behind it is switched off (the page cannot be reached with the keyboard or the
  mouse), see App.tsx. When the visitor enters, this screen fades out and disappears.
  The text comes from content.ts (profile).

  Tailwind classes used here:
    fixed inset-0 z-[55]    = cover the whole screen, above everything except the grain texture
    bg-surface              = the page background color
    transition-opacity duration-500 = fade smoothly in half a second
    pointer-events-none opacity-0   = while it fades out: invisible, and clicks go through it
    size-[28rem] rounded-full border-accent/20 = a thin circle (like a weight plate) at 20% strength
    underline underline-offset-4 = an underlined text with a little space under the letters
*/

import { useEffect, useRef } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { DumbbellIcon } from "./icons";
import { content } from "../data/content";

interface EnterSplashProps {
  leaving: boolean; // true while the screen fades out
  onEnter: (withMusic: boolean) => void; // the visitor chose to enter (with or without music)
}

export default function EnterSplash({ leaving, onEnter }: EnterSplashProps) {
  const enterButtonRef = useRef<HTMLButtonElement>(null);

  // A ref that remembers "we already handled the choice", so a double click or a double key press counts once.
  const handled = useRef(false);

  // The ENTER button gets the keyboard focus right away, so pressing the Enter key works at once.
  useEffect(() => {
    enterButtonRef.current?.focus();
  }, []);

  const choose = (withMusic: boolean) => {
    if (handled.current) return;
    handled.current = true;
    onEnter(withMusic);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome"
      tabIndex={-1}
      // If the focus was lost (for example a click on the empty background), the Enter key still works.
      onKeyDown={(event: ReactKeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Enter" && event.target === event.currentTarget) choose(true);
      }}
      className={`fixed inset-0 z-[55] flex flex-col items-center justify-center overflow-hidden bg-surface px-6 text-center transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Two thin circles behind the text, like weight plates. Only decoration. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute size-[28rem] rounded-full border border-accent/20 sm:size-[40rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute size-[44rem] rounded-full border border-accent/10 sm:size-[64rem]"
      />

      <div className="relative flex animate-modal-in flex-col items-center gap-6">
        <DumbbellIcon className="size-14 text-accent sm:size-16" />

        {/* These are paragraphs, not headings, because the real page behind has its own title. */}
        <p className="font-display text-5xl leading-none tracking-wide uppercase sm:text-7xl lg:text-8xl">
          {content.profile.fullName}
        </p>
        <p className="font-display text-2xl tracking-wider text-accent uppercase sm:text-3xl">
          {content.profile.dreamJob}
        </p>

        <button
          ref={enterButtonRef}
          type="button"
          onClick={() => choose(true)}
          className="mt-4 inline-flex items-center justify-center bg-accent px-12 py-4 font-display text-4xl tracking-widest text-accent-ink uppercase transition duration-300 hover:-translate-y-0.5 hover:shadow-glow"
        >
          Enter
        </button>

        <p className="max-w-sm text-sm text-muted">Press Enter or click. The music starts when you enter.</p>

        <button
          type="button"
          onClick={() => choose(false)}
          className="text-sm text-muted underline underline-offset-4 transition-colors hover:text-accent"
        >
          Enter without sound
        </button>
      </div>
    </div>
  );
}
