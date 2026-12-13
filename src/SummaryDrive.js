import { gsap } from "./gsap";
import { jumpTo, restoreWorkScroll } from "./motion";

export const routeLength = 260;
export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = gsap.utils.clamp(0, 1);

// The sticky stage uses normal document scroll. Only the drive has extra runway.
// Keep its position in metres while the grid takes its place in the document.
export function mountDrive(root, stops, setStop) {
  const events = new AbortController();
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: events.signal, passive: type !== "keydown" });
  const header = document.querySelector(".topbar");
  const workLink = document.querySelector('.hud a[href="#projects"]');
  const stage = root.querySelector(".work-stage");
  const view = root.querySelector(".drive-view");
  const road = view.querySelector("canvas");
  const distance = root.querySelector(".drive-distance");
  const tach = view.querySelector(".tach");
  const dial = view.querySelector(".drive-dial");
  const cabin = view.querySelector(".drive-cabin");
  const steering = view.querySelector(".drive-steer");
  const route = root.querySelector(".route");
  const speed = root.querySelector(".speed-value");
  let highway, replay, drag, visible = false, queued = false;
  let active = root.dataset.mode === "drive";
  let start = 0, length = 0, metres = 0, stop = -1;
  let gridOffset, driveGap, pinned = false;
  let steer = 0, target = 0, velocity = 0, lastTime = 0;

  // Publish ownership before queuing the first road frame, including deep links
  // where the drive can mount before the deferred renderer bundle arrives.
  function syncDrive() {
    const html = document.documentElement;
    const driving = visible && active;
    if (html.hasAttribute("data-driving") === driving) return;
    html.toggleAttribute("data-driving", driving);
    window.dispatchEvent(new Event("portfolio:drive"));
  }

  function measure() {
    const top = header.offsetHeight;
    root.style.setProperty("--drive-top", top + "px");
    const nextStart = scrollY + root.getBoundingClientRect().top - top;
    const nextLength = root.offsetHeight - stage.offsetHeight;
    // Resize can change both the height above the drive and the distance
    // between stops. Only reposition a stage that was actually pinned.
    const moved = Math.abs(nextStart - start) > 1 || nextLength !== length;
    start = nextStart;
    length = nextLength;
    if (pinned && moved) jumpTo(start + metres / routeLength * length);
    if (document.hidden || !active || !visible || !view.clientWidth || !view.clientHeight) return;
    if (!highway) highway = window.createHighway?.(road);
    highway?.resize(view.clientWidth, view.clientHeight);
    queue();
  }

  function queue() {
    if (!visible || !active || document.hidden || queued) return;
    queued = true;
    gsap.ticker.add(render);
  }

  function idle() {
    queued = false;
    gsap.ticker.remove(render);
  }

  function render() {
    if (!active || document.hidden || !visible) return idle();
    const time = performance.now();
    const dt = Math.max(8, time - lastTime);
    lastTime = time;
    pinned = scrollY >= start - 1 && scrollY <= start + length + 1;
    const next = length ? clamp((scrollY - start) / length) * routeLength : metres;
    const delta = Math.abs(next - metres);
    metres = next;
    const kph = reduced.matches ? 0 : Math.min(260, delta * 3600 / Math.min(dt, 80));
    velocity += (kph - velocity) * (1 - Math.exp(-dt / (kph > velocity ? 90 : 285)));
    if (velocity < .5) velocity = 0;
    steer += (target - steer) * (reduced.matches ? 1 : 1 - Math.exp(-dt / 105));
    if (Math.abs(steer - target) < .002) steer = target;
    const rpm = velocity / 260;
    const sway = reduced.matches ? 0 : steer;
    // Allow the half-pixel rounding of native scroll positions.
    const index = stops.reduce((last, mark, i) => metres + .15 >= mark ? i : last, 0);
    if (stop !== index) {
      stop = index;
      setStop(index);
    }
    const reading = Math.round(metres) + " m";
    const kphLabel = String(Math.round(velocity));
    if (distance.textContent !== reading) distance.textContent = reading;
    if (speed.textContent !== kphLabel) speed.textContent = kphLabel;
    // Scope inherited properties to the instrument that consumes them.
    cabin.style.setProperty("--turn", steer * 28 + "deg");
    cabin.style.setProperty("--sway", sway * 1.4 + "%");
    dial.style.setProperty("--needle", -35 + rpm * 240 + "deg");
    tach.style.setProperty("--rpm", rpm.toFixed(3));
    tach.style.setProperty("--heat", rpm > .8 ? "var(--accent-red)" : "var(--accent-cyan)");
    steering.style.setProperty("--steer", steer.toFixed(3));
    route.style.setProperty("--journey", (metres / routeLength).toFixed(4));
    highway?.draw(reduced.matches ? 0 : metres, sway, rpm);
    if (!velocity && target === steer && !delta) idle();
  }

  function stopReplay() {
    replay?.kill();
    replay = null;
  }

  function seek(value) {
    metres = value;
    if (length) jumpTo(start + value / routeLength * length);
    queue();
  }

  function play() {
    stopReplay();
    target = 0;
    seek(0);
    if (reduced.matches || !length) return;
    const drive = { value: 0 };
    replay = gsap.to(drive, {
      value: routeLength, duration: 10, ease: "power1.inOut",
      onUpdate: () => jumpTo(start + drive.value / routeLength * length),
    });
  }

  function changeMode(drive) {
    stopReplay();
    drag = null;
    const gap = Math.min(0, scrollY - start);
    if (drive) gridOffset = scrollY - start;
    else driveGap = gap;
    pinned = false;
    active = drive;
    syncDrive();
    velocity = 0;
    if (!drive) idle();
    measure();
    // Collapse the spacer without moving the switcher on screen. Reconstruct
    // the same progress, even if the screen size changed while browsing.
    const driveOffset = metres && length ? metres / routeLength * length : driveGap ?? gap;
    const gridLimit = Math.max(0, stage.offsetHeight - innerHeight + header.offsetHeight);
    restoreWorkScroll(start + (drive ? driveOffset : Math.min(gridOffset ?? gap, gridLimit)));
    measure();
  }

  function turn(amount) {
    target = Math.max(-1, Math.min(1, amount));
    queue();
  }
  listen(window, "keydown", event => {
    if (!active || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest?.("input, textarea, select, [contenteditable], dialog, [role=slider]") ||
        document.querySelector('dialog[open], [aria-modal=true]:not([hidden]), .volume-menu[open]')) return;
    if (["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", " "].includes(event.key)) stopReplay();
    if (!visible || !workLink.hasAttribute("aria-current") ||
        !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const box = view.getBoundingClientRect();
    const middle = (box.top + box.bottom) / 2;
    if (middle <= header.offsetHeight || middle >= innerHeight) return;
    event.preventDefault();
    turn(target + (event.key === "ArrowLeft" ? -.25 : .25));
  });
  listen(view, "pointerdown", event => {
    if (!event.isPrimary || event.button || event.target.closest("a,button")) return;
    drag = { x: event.clientX, steer: target };
    view.setPointerCapture(event.pointerId);
  });
  listen(view, "pointermove", event => {
    if (drag && view.hasPointerCapture(event.pointerId))
      turn(drag.steer + (event.clientX - drag.x) / Math.max(80, view.clientWidth * .2));
  });
  listen(view, "lostpointercapture", () => { drag = null; });
  listen(root, "click", event => {
    const button = event.target.closest("button");
    if (!active || !button) return;
    if (button.dataset.steer) turn(target + Number(button.dataset.steer) * .25);
    if (button.dataset.stop) {
      stopReplay();
      seek(Number(button.dataset.stop));
    }
    if (button.matches(".drive-replay")) play();
  });
  listen(window, "scroll", queue);
  listen(window, "resize", measure);
  listen(window, "portfolio:optics", measure);
  listen(road, "webglcontextrestored", () => queueMicrotask(measure));
  listen(window, "wheel", stopReplay);
  listen(window, "touchmove", stopReplay);
  listen(document, "portfolio:navigate", stopReplay);
  listen(document, "portfolio:studio", stopReplay);
  listen(document, "visibilitychange", () => {
    if (document.hidden) { stopReplay(); idle(); }
    else measure();
  });
  listen(reduced, "change", () => { stopReplay(); measure(); });
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio > 0;
    syncDrive();
    if (visible) measure();
    else { pinned = false; stopReplay(); idle(); }
  }, { threshold: [0, .00001] });
  visibility.observe(road);
  const size = new ResizeObserver(measure);
  for (const node of [header, document.body, view, root]) size.observe(node);
  measure();
  listen(window, "pagehide", event => { if (!event.persisted) destroy(); });
  function destroy() {
    if (events.signal.aborted) return;
    active = false;
    syncDrive();
    stopReplay();
    events.abort();
    visibility.disconnect();
    size.disconnect();
    gsap.ticker.remove(render);
    highway?.dispose();
  }
  return { changeMode, stopReplay, destroy };
}
