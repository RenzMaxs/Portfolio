/*
  What this file does:
  This is the settings file for Vite (the tool that runs and builds the website).
  It is NOT part of the website itself. It only tells Vite what to do.
*/

// "import" brings code from a library or another file so we can use it here.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// defineConfig gives us auto-complete help while we write the settings.
export default defineConfig({
  // base = the starting address of the site.
  // "./" means "use relative paths". This way the built site works on GitHub Pages
  // under ANY repository name (for example /portfolio/ or /my-site/), so you never have to change it.
  base: "./",

  // plugins = extra helpers for Vite.
  //   react()       lets Vite understand React code (JSX) and refreshes the page while you edit.
  //   tailwindcss() turns the Tailwind classes you write into real CSS.
  plugins: [react(), tailwindcss()],
});
