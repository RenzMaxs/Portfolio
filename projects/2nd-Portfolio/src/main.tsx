/*
  What this file does:
  This is where the website starts. It finds <div id="root"> in index.html
  and tells React to draw our <App /> inside it.
*/

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css"; // loads Tailwind and our theme styles
import App from "./App";
import { ThemeProvider } from "./hooks/useTheme";

// document.getElementById("root") finds the empty <div id="root"> from index.html.
// The "!" at the end tells TypeScript: "I promise this exists, it is not null."
createRoot(document.getElementById("root")!).render(
  // StrictMode only runs while you develop. It double-checks your code and warns about problems.
  // It does nothing in the final website.
  <StrictMode>
    {/* Everything inside ThemeProvider can use useTheme() to read or flip the theme. */}
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
