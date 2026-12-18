/*
  What this file does:
  The THEME BUTTON. Press it to switch between dark and light.
  In Phase 2 it moves into the navbar. It already works on its own.

  Tailwind classes used here (a class is a small style rule inside className="..."):
    inline-flex    = a box that sits in a line, with children laid out in a row
    items-center   = line the children up in the middle (up and down)
    gap-2          = a small space between the children
    border         = draw a thin border
    border-accent  = ...in the turquoise accent color
    px-3 py-2      = padding (space inside the button): px = left and right, py = top and bottom
    font-display   = use the heavy heading font
    text-lg        = a bit larger text
    tracking-wider = a little more space between letters
    uppercase      = ALL CAPS
    text-accent    = turquoise text
    transition-colors = fade smoothly when colors change
    hover:bg-accent hover:text-accent-ink = on mouse hover, fill with turquoise and switch the text color
*/

import { useTheme } from "../hooks/useTheme";

// Small pictures drawn with SVG (lines and shapes). They are free "Feather" style icons.
// stroke="currentColor" means: draw with the same color as the text next to it.
// aria-hidden="true" hides the picture from screen readers, because the button already has a text label.
function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export default function ThemeToggle() {
  // Read the current theme and the function that flips it.
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  // This text is read aloud by screen readers and shown as a tooltip.
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      // onClick is an "event handler": the function runs when the button is clicked or activated with the keyboard.
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="inline-flex items-center gap-2 border border-accent px-3 py-2 font-display text-lg tracking-wider text-accent uppercase transition-colors hover:bg-accent hover:text-accent-ink"
    >
      {/* In dark mode we show a sun (go light). In light mode we show a moon (go dark). */}
      {isDark ? <SunIcon /> : <MoonIcon />}
      <span>{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
