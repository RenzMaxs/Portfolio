// Static section anchors also work before this bundle initializes.
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "./gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(ScrollTrigger, Flip);
gsap.ticker.fps(60);
gsap.ticker.lagSmoothing(0);

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const header = document.querySelector(".topbar");
const hud = document.querySelector(".hud");
const links = [...hud.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));
const indicator = hud.querySelector(".hud-indicator");
const progress = header.querySelector(".reading-progress i");
const coarse = matchMedia("(pointer: coarse)");
let lenis;
let selected = links[0];
let sectionStarts = [];
function syncPreference() {
  lenis?.destroy();
  lenis = reduced.matches || coarse.matches ? null : new Lenis({ autoRaf: false, syncTouch: false });
  lenis?.on("scroll", ScrollTrigger.update);
  syncScrollLock();
}
function syncScrollLock() {
  const locked = !!document.querySelector("dialog:modal");
  if (document.documentElement.hasAttribute("data-modal") !== locked) {
    document.documentElement.toggleAttribute("data-modal", locked);
    window.dispatchEvent(new Event("portfolio:modal"));
  }
  if (locked) lenis?.stop();
  else lenis?.start();
}
// Observe native open state, including Escape, programmatic close and removal.
const lock = new MutationObserver(syncScrollLock);
for (const dialog of document.querySelectorAll("dialog.studio"))
  lock.observe(dialog, { attributes: true, attributeFilter: ["open"] });
lock.observe(document.body, { childList: true });
syncPreference();
reduced.addEventListener("change", syncPreference);
coarse.addEventListener("change", syncPreference);
gsap.ticker.add(seconds => lenis?.raf(seconds * 1000), false, true);

export function jumpTo(top) {
  if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: "instant" });
}

// Update Lenis' scroll limit synchronously when the sticky runway changes.
export function restoreWorkScroll(top) {
  lenis?.resize();
  jumpTo(top);
  requestRefresh();
}

const ring = document.querySelector(".return-ring");
function update(trigger) {
  ring.style.setProperty("--progress", trigger.progress * 360 + "deg");
  progress.style.transform = `scaleX(${trigger.progress})`;
  let index = 0;
  const position = trigger.scroll() + innerHeight * 0.36;
  sectionStarts.forEach((start, i) => {
    if (start <= position) index = i;
  });
  if (trigger.progress >= 0.999) index = links.length - 1;
  const next = links[index];
  if (next !== selected) {
    const before = selected && !reduced.matches && Flip.getState(indicator);
    selected?.removeAttribute("aria-current");
    next.setAttribute("aria-current", "location");
    next.prepend(indicator);
    selected = next;
    if (before) Flip.from(before, { duration: 0.25, ease: "power2.out", scale: true });
  }
}
ScrollTrigger.create({
  start: 0,
  end: "max",
  onUpdate: update,
  onRefresh(trigger) {
    const top = trigger.scroll();
    sectionStarts = sections.map(section => top + section.getBoundingClientRect().top);
    update(trigger);
  },
});
// Coalesce layout changes after React commits and image/font loads. A Lenis
// resize resets its target, so leave an in-flight anchor animation intact.
let refreshFrame, refreshTimer;
function refreshLayout() {
  clearTimeout(refreshTimer);
  cancelAnimationFrame(refreshFrame);
  refreshFrame = 0;
  if (lenis && !lenis.isScrolling) lenis.resize();
  ScrollTrigger.refresh();
}
function requestRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    if (!refreshFrame) refreshFrame = requestAnimationFrame(refreshLayout);
  }, 100);
}
document.fonts.ready.then(requestRefresh);
document.fonts.addEventListener("loadingdone", requestRefresh);
document.addEventListener("load", event => {
  if (event.target instanceof HTMLImageElement) requestRefresh();
}, true);
const layout = new ResizeObserver(requestRefresh);
for (const element of [header, ...sections]) layout.observe(element);
window.addEventListener("pageshow", requestRefresh);
window.addEventListener("resize", requestRefresh);
window.addEventListener("portfolio:unpin", () => {
  lenis?.resize();
  jumpTo(scrollY);
  requestRefresh();
});
layout.observe(document.getElementById("yamato"));
layout.observe(document.querySelector(".interest-strip"));

document.addEventListener("click", event => {
  const link = event.target.closest?.('a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const destination = document.getElementById(link.hash.slice(1));
  if (!destination || !destination.matches("section, main")) return;
  event.preventDefault();
  document.dispatchEvent(new CustomEvent("portfolio:navigate", { detail: destination }));
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  destination.focus({ preventScroll: true });
  if (lenis) {
    // The first tap can precede Lenis' debounced measurement of the React islands.
    lenis.resize();
    lenis.scrollTo(destination, { onComplete: requestRefresh });
  } else destination.scrollIntoView({ behavior: "instant" });
});

// Independently bundled Three.js uses this clock without bundling GSAP twice.
let cameraFrames = [];
window.portfolioFrame = callback => cameraFrames.push(callback);
gsap.ticker.add(() => {
  if (!cameraFrames.length) return;
  const callbacks = cameraFrames;
  cameraFrames = [];
  const now = performance.now();
  callbacks.forEach(callback => callback(now));
});
