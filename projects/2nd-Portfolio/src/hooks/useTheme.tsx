/*
  What this file does:
  The theme system (dark / light).
    - First visit: follows the device setting (prefers-color-scheme).
    - After you press the theme button: your choice is saved in localStorage and used next time.
    - The theme is written on the <html> tag as data-theme="dark" or "light".
      The colors in index.css change with it, and the Tailwind color classes follow.
    - ThemeProvider holds the theme, and useTheme() lets ANY component read it or flip it.
*/

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { safeGetItem, safeSetItem } from "../lib/safeStorage";

// A "type" is a rule about which values are allowed. A theme can only be "dark" or "light".
export type Theme = "dark" | "light";

// The name of the box in localStorage where we save the choice.
// It must be the same as the key in the small script inside index.html.
const STORAGE_KEY = "rdm-theme";

// The question we ask the device: "does this person prefer a light theme?"
const LIGHT_QUERY = "(prefers-color-scheme: light)";

// Read the saved choice. Gives null if nothing valid is saved.
function getSavedTheme(): Theme | null {
  const saved = safeGetItem(STORAGE_KEY);
  return saved === "dark" || saved === "light" ? saved : null;
}

// Ask the browser about the device setting. try/catch keeps the page safe on very old browsers.
function getDeviceQuery(): MediaQueryList | null {
  try {
    return window.matchMedia(LIGHT_QUERY);
  } catch {
    return null;
  }
}

// What theme does the device want? If we cannot tell, we use dark (the gym default).
function getDeviceTheme(): Theme {
  const query = getDeviceQuery();
  return query !== null && query.matches ? "light" : "dark";
}

// This describes what the context shares with the components.
interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

// A "context" is a shared box. Any component inside the provider can read it,
// so we do not have to pass the theme down by hand from parent to child.
const ThemeContext = createContext<ThemeContextValue | null>(null);

// "children" is whatever is placed inside <ThemeProvider> ... </ThemeProvider>.
// ReactNode is the type for "anything React can draw".
export function ThemeProvider({ children }: { children: ReactNode }) {
  // useState gives a component a memory. It returns [the value, a function to change it].
  // We pass a function to useState so the reading from localStorage happens only once, at the start.
  const [theme, setTheme] = useState<Theme>(() => getSavedTheme() ?? getDeviceTheme());

  // Did the person already press the theme button (or have a saved choice)?
  const [hasChosen, setHasChosen] = useState<boolean>(() => getSavedTheme() !== null);

  // useEffect runs code AFTER React draws the page. The list at the end ([theme]) says:
  // "run again only when theme changes".
  // This one writes the theme on the <html> tag so the CSS can switch the colors.
  // It also updates the color of the phone's browser bar (the theme-color tag in index.html).
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0a0a0a" : "#f5f5f5");
  }, [theme]);

  // This effect follows the device setting, but only while the person has not chosen yet.
  useEffect(() => {
    if (hasChosen) return;

    const query = getDeviceQuery();
    if (query === null) return;

    // An "event handler" is a function that runs when something happens (here: the device theme changed).
    const handleChange = (event: MediaQueryListEvent) => {
      setTheme(event.matches ? "light" : "dark");
    };

    // Start listening.
    query.addEventListener("change", handleChange);

    // CLEANUP: the function we return runs when this effect is replaced or the component goes away.
    // We stop listening here. If we forgot, old listeners would pile up and slow the page.
    return () => {
      query.removeEventListener("change", handleChange);
    };
  }, [hasChosen]);

  // useCallback keeps the same function between renders, so components do not redraw for no reason.
  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";

    // Add the class "theme-transition" for a moment, so the colors fade smoothly (see index.css).
    const root = document.documentElement;
    root.classList.add("theme-transition");
    window.setTimeout(() => root.classList.remove("theme-transition"), 450);

    setTheme(next);
    setHasChosen(true);
    safeSetItem(STORAGE_KEY, next); // remember the choice for the next visit
  }, [theme]);

  // useMemo keeps the shared object the same until theme or toggleTheme changes.
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// A "hook" is a function whose name starts with "use". Components call it to get something from React.
// Use it like this:  const { theme, toggleTheme } = useTheme();
export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (value === null) {
    throw new Error("useTheme must be used inside <ThemeProvider>.");
  }
  return value;
}
