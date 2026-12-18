/*
  What this file does:
  Two ready-made sets of Tailwind classes for buttons, so every button on the site looks the same.
  Use them like this:  <button className={primaryButton}>Call</button>

  Tailwind classes used here:
    inline-flex items-center justify-center gap-2 = icon and text in a row, centered, with a small space
    px-5 py-2.5      = padding inside the button
    font-display tracking-wider uppercase = the heavy heading font, a little letter space, ALL CAPS
    bg-accent text-accent-ink = turquoise fill with the matching text color
    hover:-translate-y-0.5 hover:shadow-glow = on hover, move up a tiny bit and glow
    disabled:...     = how the button looks when it is disabled (cannot be used)
*/

// A strong button with a turquoise fill.
export const primaryButton =
  "inline-flex items-center justify-center gap-2 bg-accent px-5 py-2.5 font-display text-xl tracking-wider text-accent-ink uppercase transition duration-300 hover:-translate-y-0.5 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none";

// A lighter button with only a turquoise border.
export const outlineButton =
  "inline-flex items-center justify-center gap-2 border border-accent px-5 py-2.5 font-display text-xl tracking-wider text-accent uppercase transition duration-300 hover:-translate-y-0.5 hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:bg-transparent";
