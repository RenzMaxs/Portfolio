/*
  What this file does:
  The main page. It puts the parts of the website together:
    - the ENTER welcome screen (the first thing a visitor sees). The music starts when the visitor enters.
    - the page: skip link, navbar, Home, About Me, Projects, Skills, Certificates, Hobbies, Contact, footer,
      the floating music player, the project windows with their taskbar, and the About Me popups.
  While the ENTER screen is open, the page behind it is switched off ("inert"), so nobody can click or Tab into it.
  Every big part is inside an <ErrorBoundary>, so if one part crashes the rest of the website still works.
  The providers keep the shared memory: the music (MusicProvider) and the project windows (WindowProvider).

  Tailwind classes used here:
    min-h-dvh                     = at least as tall as the screen
    sr-only                       = hidden for the eyes, but still read by screen readers
    focus:not-sr-only focus:fixed = but when it gets keyboard focus, show it at the top left
    border-t, border-line         = a thin line on top, in our line color
    text-center text-sm text-muted = centered, small, soft text
*/

import { useCallback, useEffect, useRef, useState } from "react";
import EnterSplash from "./components/EnterSplash";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import StatPopup from "./components/StatPopup";
import { content } from "./data/content";
import type { PopupKind } from "./data/sections";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";
import MusicPlayer from "./music/MusicPlayer";
import { MusicProvider, useMusic } from "./music/MusicContext";
import About from "./sections/About";
import Certificates from "./sections/Certificates";
import Contact from "./sections/Contact";
import Hobbies from "./sections/Hobbies";
import Home from "./sections/Home";
import Projects from "./sections/Projects";
import Skills from "./sections/Skills";
import { WindowProvider } from "./windows/WindowContext";
import WindowLayer from "./windows/WindowLayer";

// "splash" = the ENTER screen is open, "leaving" = it is fading out, "done" = it is gone.
type Phase = "splash" | "leaving" | "done";

const FADE_MS = 500; // the same time as duration-500 in EnterSplash

// The page itself. It is a separate component because it needs the music (useMusic),
// which only works inside <MusicProvider>.
function Page() {
  // Which popup is open? null means none. The stat cards set it, the popup's close button clears it.
  const [popup, setPopup] = useState<PopupKind | null>(null);
  const [phase, setPhase] = useState<Phase>("splash");

  const pageRef = useRef<HTMLDivElement>(null);
  const { start } = useMusic();
  const reducedMotion = usePrefersReducedMotion();

  // useCallback keeps the same function between redraws.
  const openPopup = useCallback((kind: PopupKind) => setPopup(kind), []);
  const closePopup = useCallback(() => setPopup(null), []);

  // The visitor clicked ENTER. Starting the music HERE, inside the click, is what lets the browser play it.
  const handleEnter = useCallback(
    (withMusic: boolean) => {
      if (withMusic) start();
      setPhase("leaving");
    },
    [start],
  );

  // After the fade-out, remove the ENTER screen.
  useEffect(() => {
    if (phase !== "leaving") return;
    const timer = window.setTimeout(() => setPhase("done"), reducedMotion ? 0 : FADE_MS);
    // Cleanup: cancel the timer if something changes first.
    return () => window.clearTimeout(timer);
  }, [phase, reducedMotion]);

  // While the ENTER screen is open, switch the page behind it off. "inert" means it cannot be clicked
  // or reached with the keyboard, and screen readers skip it.
  useEffect(() => {
    const page = pageRef.current;
    if (page === null) return;
    page.inert = phase === "splash";
    return () => {
      page.inert = false;
    };
  }, [phase]);

  // The page behind the ENTER screen should not scroll.
  useEffect(() => {
    if (phase !== "splash") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  return (
    <>
      <div ref={pageRef} className="min-h-dvh bg-surface text-ink">
        {/* For keyboard users: the first Tab press shows this link, and it jumps over the navbar. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
        >
          Skip to content
        </a>

        <Navbar />

        <main id="main">
          <ErrorBoundary label="Home" id="home">
            <Home />
          </ErrorBoundary>
          <ErrorBoundary label="About Me" id="about">
            <About onOpenPopup={openPopup} />
          </ErrorBoundary>
          <ErrorBoundary label="Projects" id="projects">
            <Projects />
          </ErrorBoundary>
          <ErrorBoundary label="Skills" id="skills">
            <Skills />
          </ErrorBoundary>
          <ErrorBoundary label="Certificates" id="certificates">
            <Certificates />
          </ErrorBoundary>
          <ErrorBoundary label="Hobbies" id="hobbies">
            <Hobbies />
          </ErrorBoundary>
          <ErrorBoundary label="Contact" id="contact">
            <Contact />
          </ErrorBoundary>
        </main>

        <footer className="border-t border-line px-6 py-8 text-center text-sm text-muted">
          {/* new Date().getFullYear() gives the current year, so you never have to update it. */}©{" "}
          {new Date().getFullYear()} {content.profile.fullName}
        </footer>

        {/* The floating music player, the open project windows with the taskbar, and the popups. */}
        <ErrorBoundary label="Music player">
          <MusicPlayer />
        </ErrorBoundary>
        <ErrorBoundary label="Project windows">
          <WindowLayer />
        </ErrorBoundary>
        <ErrorBoundary label="Popups">
          <StatPopup kind={popup} onClose={closePopup} />
        </ErrorBoundary>
      </div>

      {/* The ENTER screen sits OUTSIDE the page box above, because that box is switched off while it is open. */}
      {phase !== "done" && <EnterSplash leaving={phase === "leaving"} onEnter={handleEnter} />}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary label="the whole website">
      <MusicProvider>
        <WindowProvider>
          <Page />
        </WindowProvider>
      </MusicProvider>
    </ErrorBoundary>
  );
}
