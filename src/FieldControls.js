const stage = document.querySelector(".camera-stage");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const lensButton = document.querySelector("#lens-toggle");
const passButton = document.querySelector("#pass-toggle");
const portrait = document.querySelector(".portrait-stage");
const hint = document.querySelector(".scene-hint");
const home = document.querySelector("#home");
const panel = home.querySelector(".field-panel");
const header = document.querySelector(".topbar");
const events = new AbortController();
const options = { signal: events.signal };
let target = 0;
let scrollProgress = 0;
let manual = null;
let easeLens = false;
let scrollFrame = 0;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
let camera;
window.addEventListener("portfolio:optics", () => {
  camera = window.mountCamera(stage, options);
  syncLens();
}, { once: true, ...options });

function syncLens() {
  const pass = !portrait.hidden;
  target = scrollProgress;
  // A manual open stays open on a forward scroll. Reversing the scroll
  // reassembles it over the distance back to the beginning (and vice versa).
  if (motion.matches) {
    target = manual?.value ?? 0;
  } else if (manual?.value === 1) {
    manual.anchor = Math.max(manual.anchor, scrollProgress);
    target = manual.anchor ? scrollProgress / manual.anchor : 1;
  } else if (manual) {
    manual.anchor = Math.min(manual.anchor, scrollProgress);
    target =
      manual.anchor < 1
        ? (scrollProgress - manual.anchor) / (1 - manual.anchor)
        : 0;
  }
  const open = target >= 0.995;
  const frame = Math.round(target * 8);
  stage.dataset.open = String(frame === 8);
  if (frame > 0 && frame < 8) {
    // Seven intermediate views share a strip on systems without WebGL.
    stage.dataset.posterFrame = String(frame);
    stage.style.setProperty("--frame-position", ((frame - 1) / 6) * 100 + "%");
  } else {
    delete stage.dataset.posterFrame;
  }
  lensButton.setAttribute("aria-expanded", String(!pass && open));
  const label = !pass && open ? "Close lens" : "Explore lens";
  if (lensButton.lastElementChild.textContent !== label)
    lensButton.lastElementChild.textContent = label;
  let caption = "Renzo field camera";
  if (target > 0.12) caption = "Front glass and focusing ring";
  if (target > 0.45) caption = "Six-blade aperture";
  if (target > 0.77) caption = "Bayonet mount and contacts";
  if (open) caption = "Mount, aperture and front glass";
  if (pass) caption = "Drag to tilt · Swipe or tap to flip";
  if (hint.textContent !== caption) hint.textContent = caption;
  camera?.update(target, easeLens);
}

function readScroll(force = false) {
  scrollFrame = 0;
  const runway = home.offsetHeight - panel.offsetHeight;
  const start = parseFloat(getComputedStyle(panel).top) || 0;
  const bounds = home.getBoundingClientRect();
  // Let the lens finish separating before the headline and landscape recede.
  const exit = motion.matches ? 0 : clamp((innerHeight - bounds.bottom) / panel.offsetHeight, 0, 1);
  const heroOpacity = (1 - exit).toFixed(3);
  if (home.style.getPropertyValue("--hero-opacity") !== heroOpacity)
    home.style.setProperty("--hero-opacity", heroOpacity);
  const edge = motion.matches ? 0 : clamp(scrollY / 120, 0, 1);
  const edgeOpacity = edge.toFixed(3);
  if (header.style.getPropertyValue("--edge-opacity") !== edgeOpacity)
    header.style.setProperty("--edge-opacity", edgeOpacity);
  const next =
    motion.matches || runway <= 0
      ? 0
      : clamp(
          (start - bounds.top) / runway,
          0,
          1,
        );
  if (next === scrollProgress && !force) return;
  if (next !== scrollProgress) easeLens = false;
  if (!motion.matches && next !== scrollProgress && (next === 0 || next === 1))
    manual = null;
  scrollProgress = next;
  syncLens();
}
function measure() {
  home.style.setProperty("--header-height", header.offsetHeight + "px");
  home.style.setProperty("--panel-height", panel.offsetHeight + "px");
  readScroll(true);
}
const layout = new ResizeObserver(measure);
for (const element of [header, panel, home]) layout.observe(element);
window.addEventListener(
  "scroll",
  () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(() => readScroll());
  },
  { ...options, passive: true },
);
motion.addEventListener("change", measure, options);
passButton.addEventListener("click", () => {
  const pass = portrait.hidden;
  // Remove only the distance consumed inside the sticky camera. Without
  // this adjustment the returning portrait jumps behind the header.
  if (pass && scrollProgress > 0) {
    const distance = scrollProgress * (home.offsetHeight - panel.offsetHeight);
    window.scrollTo({ top: scrollY - distance, behavior: "instant" });
    window.dispatchEvent(new Event("portfolio:unpin"));
  }
  passButton.setAttribute("aria-pressed", String(pass));
  portrait.hidden = !pass;
  stage.hidden = pass;
  if (pass) {
    manual = null;
    scrollProgress = 0;
  }
  passButton.lastElementChild.textContent = pass
    ? "View camera"
    : "Portrait pass";
  syncLens();
}, options);
lensButton.addEventListener("click", () => {
  if (!portrait.hidden) {
    passButton.click();
    manual = { value: 1, anchor: scrollProgress };
  } else {
    manual = { value: target >= 0.995 ? 0 : 1, anchor: scrollProgress };
  }
  easeLens = true;
  syncLens();
}, options);
measure();

window.addEventListener("pagehide", event => {
  if (event.persisted) return;
  events.abort();
  layout.disconnect();
  camera?.dispose();
}, options);
