import "../theme";
import "../welcome";
import { startMusic } from "./musicState";

document.addEventListener("DOMContentLoaded", () => {
  require("../app");
  const compact = matchMedia("(max-width: 768px), (pointer: coarse)");
  const audio = document.getElementById("music");
  const button = document.getElementById("sound");
  const portrait = document.querySelector("#lanyard .pass");
  portrait.onclick = () => portrait.setAttribute("aria-pressed", String(portrait.getAttribute("aria-pressed") !== "true"));
  window.portfolioMusic = startMusic(audio, button);
  if (!compact.matches || location.hash) require("./FieldControls");

  const intent = new AbortController();
  function load(event) {
    if (intent.signal.aborted) return;
    // Avoid replacing the portrait before its first click is delivered.
    if (event && event.type !== "click" && event.target instanceof Node &&
        portrait.contains(event.target)) return;
    intent.abort();
    document.documentElement.classList.add("interactive");
    require("./FieldControls");
    // Match the original cascade while keeping island styles off the first paint.
    const styles = document.createElement("link");
    styles.rel = "stylesheet";
    styles.href = "assets/portfolio.css";
    document.querySelector('link[href="tokens.css"]').before(styles);
    const script = document.createElement("script");
    script.src = "assets/portfolio.js";
    document.head.append(script);
  }

  if (!compact.matches || location.hash) {
    requestAnimationFrame(() => requestAnimationFrame(() => load()));
  } else {
    // Reading scrollY during DOMContentLoaded forces layout of the entire page.
    // A restored scroll normally emits scroll. Check after paint as a fallback.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!intent.signal.aborted && scrollY) load();
    }));
    // A touch is optional. Let the portrait and fonts paint before idle enhancement.
    window.addEventListener("load", () => {
      if (window.requestIdleCallback) requestIdleCallback(() => load(), { timeout: 1800 });
      else setTimeout(() => load(), 600);
    }, { once: true, signal: intent.signal });
    for (const name of ["pointerdown", "keydown", "scroll", "click", "focusin"])
      window.addEventListener(name, load, { capture: true, passive: true, signal: intent.signal });
  }
});
