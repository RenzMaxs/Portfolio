/*
  What this file does:
  The NAVBAR at the top of the page.
  - Big screens: the links sit in a row. Small screens: a menu button opens a list.
  - The link of the section you are reading is highlighted (the highlight comes from useActiveSection).
  - Clicking a link scrolls smoothly to that section (the smooth scroll is set in index.css).
  - It also holds the THEME BUTTON.

  Tailwind classes used here:
    sticky top-0 z-40  = stay at the top while you scroll, above most things
    backdrop-blur      = blur what is behind the bar
    bg-surface/85      = the page color at 85% strength (a little see-through)
    hidden lg:block    = hidden on small screens, shown from the "lg" screen size up
    lg:hidden          = hidden from the "lg" screen size up
    size-11            = width and height of 2.75rem
    after:...          = styles for a thin line drawn under a link (the "after" part of the element)
    scale-x-0 / scale-x-100 = the line is squeezed to nothing / shown at full width
*/

import { useCallback, useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { CloseIcon, DumbbellIcon, MenuIcon } from "./icons";
import { content } from "../data/content";
import { SECTIONS, SECTION_IDS } from "../data/sections";
import { useActiveSection } from "../hooks/useActiveSection";

// The classes of one desktop link. "active" is true for the section you are reading.
function desktopLinkClass(active: boolean): string {
  const base =
    "relative block px-3 py-2 font-display text-xl tracking-wider uppercase transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:bg-accent after:transition-transform after:duration-300";
  return active
    ? `${base} text-accent after:scale-x-100`
    : `${base} text-ink hover:text-accent after:scale-x-0 hover:after:scale-x-50`;
}

export default function Navbar() {
  // The id of the section you are reading now, for example "about".
  const activeId = useActiveSection(SECTION_IDS);

  // Is the mobile menu open?
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // While the mobile menu is open, the Esc key closes it.
  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    // Cleanup: remove the listener when the menu closes.
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        {/* The logo goes back to the top. aria-label gives screen readers the full name. */}
        <a
          href="#home"
          onClick={closeMenu}
          aria-label={`${content.profile.fullName}, back to the top`}
          className="inline-flex items-center gap-2 text-accent"
        >
          <DumbbellIcon className="size-7" />
          <span className="font-display text-3xl tracking-wider text-ink">RDM</span>
        </a>

        {/* Desktop links */}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {SECTIONS.map((section) => {
              const active = section.id === activeId;
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    aria-current={active ? "location" : undefined}
                    className={desktopLinkClass(active)}
                  >
                    {section.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {/* The menu button is only for small screens. */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="inline-flex size-11 items-center justify-center border border-line text-ink transition-colors hover:border-accent hover:text-accent lg:hidden"
          >
            {menuOpen ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu: only drawn while it is open. */}
      {menuOpen && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-line bg-surface lg:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col px-6 py-2">
            {SECTIONS.map((section) => {
              const active = section.id === activeId;
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    onClick={closeMenu}
                    aria-current={active ? "location" : undefined}
                    className={`block border-b border-line py-3 font-display text-2xl tracking-wider uppercase ${
                      active ? "text-accent" : "text-ink"
                    }`}
                  >
                    {section.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
