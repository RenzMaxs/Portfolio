import { gsap } from "gsap";
import { jumpTo } from "./motion";
// One route coordinate drives the road, wheel, odometer and replay. Normal
// scrolling stays native so touch, trackpad and keyboard all scrub the same trip.
(() => {
  const section = document.querySelector("#summary");
  const view = section.querySelector(".drive-view");
  const panel = section.querySelector(".drive-panel");
  const canvas = section.querySelector(".drive-road");
  const ctx = canvas.getContext("2d");
  const replay = section.querySelector(".drive-replay");
  const inputs = section.querySelector(".drive-inputs");
  const distance = section.querySelector(".drive-distance");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const header = document.querySelector(".topbar");
  const routeLength = 260;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  let progress = 0,
    steering = 0,
    width = 1,
    height = 1;
  let trackStart = 0,
    trackLength = 1,
    queued = 0,
    replayFrame = 0,
    visible = false;

  // Project road-space metres onto the windscreen. Lane paint, verge posts and
  // the destination sign use world positions, so reversing retraces each bend.
  function centre(s) {
    return 9 * Math.sin(s / 42) + 2.8 * Math.sin(s / 17);
  }
  function tangent(s) {
    return (9 / 42) * Math.cos(s / 42) + (2.8 / 17) * Math.cos(s / 17);
  }

  function drawRoad(s) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const day = document.documentElement.dataset.theme === "light";
    const focal = height * 1.36;
    const cabinHeight = clamp((width * 740) / 1440, height, height * 1.22);
    const horizon = height * 0.355 - (cabinHeight - height) * 0.57;
    const lane = 1.45 + steering * 1.8;
    const cameraX = centre(s) + lane;
    const heading = tangent(s + 6) + steering * 0.027;
    function project(z, lateral = 0, elevation = 0) {
      const k = focal / z;
      return {
        x: width * 0.5 + (centre(s + z) + lateral - cameraX - heading * z) * k,
        y: horizon + (1.25 - elevation) * k,
        k,
      };
    }
    function band(far, near, left, right, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(far.x + far.k * left, far.y);
      ctx.lineTo(far.x + far.k * right, far.y);
      ctx.lineTo(near.x + near.k * right, near.y + 0.35);
      ctx.lineTo(near.x + near.k * left, near.y + 0.35);
      ctx.closePath();
      ctx.fill();
    }
    const ground = ctx.createLinearGradient(0, horizon, 0, height * 0.78);
    ground.addColorStop(0, day ? "rgba(108,112,102,0)" : "rgba(91,84,96,0)");
    ground.addColorStop(0.085, day ? "#828074" : "#716873");
    ground.addColorStop(1, day ? "#605f52" : "#413e4c");
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, width, height - horizon);
    // Split at fixed paint boundaries, not at the viewer, to keep markings
    // moving continuously through the foreground.
    let far = project(167);
    const stripe = 2.1;
    for (
      let i = Math.floor((s + 167) / stripe);
      i >= Math.floor((s + 1.1) / stripe);
      i--
    ) {
      const z = Math.max(1.1, i * stripe - s);
      const near = project(z);
      ctx.globalAlpha = clamp((172 - z) / 35, 0, 1);
      band(far, near, -3.65, 3.65, day ? "#a49d96" : "#90838c");
      band(far, near, -3.42, 3.42, day ? "#666873" : "#484953");
      band(far, near, -3.23, -3.16, "#ded7ca");
      band(far, near, 3.16, 3.23, "#ded7ca");
      if (i % 4 === 0 || i % 4 === 1) band(far, near, -0.055, 0.055, "#e9d7a8");
      far = near;
    }
    ctx.globalAlpha = 1;
    // Pines are anchored beyond the shoulders. Draw the farthest first so
    // nearby branches move faster and overlap the distant tree line.
    for (
      let tree = Math.floor((s + 145) / 6);
      tree >= Math.ceil((s + 2) / 6);
      tree--
    ) {
      const z = tree * 6 - s,
        seed = Math.sin(tree * 70.13) * 0.5 + 0.5;
      const side = tree % 3 === 0 ? 1 : -1;
      const foot = project(z, side * (6.4 + seed * 10));
      const th = (2.7 + seed * 3.2) * foot.k,
        tw = th * (0.15 + seed * 0.05);
      if (foot.x + tw < 0 || foot.x - tw > width) continue;
      ctx.globalAlpha = clamp(1 - z / 175, 0.2, 1);
      ctx.fillStyle = day ? "#575553" : "#413e48";
      ctx.fillRect(
        foot.x - 0.05 * foot.k,
        foot.y - th * 0.24,
        0.1 * foot.k,
        th * 0.24,
      );
      for (let tier = 0; tier < 5; tier++) {
        const base = foot.y - th * (0.12 + tier * 0.14),
          radius = tw * (1 - tier * 0.14);
        ctx.beginPath();
        ctx.moveTo(foot.x, base - th * 0.32);
        ctx.lineTo(foot.x - radius, base);
        ctx.lineTo(foot.x, base - th * 0.035);
        ctx.lineTo(foot.x + radius, base - th * 0.012);
        ctx.closePath();
        ctx.fillStyle = day
          ? tier % 2
            ? "#626b66"
            : "#57625d"
          : tier % 2
            ? "#52505d"
            : "#464854";
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    // A steel guardrail and its reflectors give the near shoulder depth.
    for (
      let k = Math.floor((s + 145) / 8);
      k >= Math.ceil((s + 1.5) / 8);
      k--
    ) {
      const z = k * 8 - s,
        a = project(z, 3.88),
        b = project(z + 8, 3.88, 0.58);
      const top = project(z, 3.88, 0.58);
      ctx.fillStyle = day ? "#5a5661" : "#56505c";
      ctx.fillRect(a.x, a.y - 0.6 * a.k, Math.max(1, 0.1 * a.k), 0.6 * a.k);
      ctx.strokeStyle = day ? "#cbc8ca" : "#a59ea7";
      ctx.lineWidth = Math.max(1, 0.075 * a.k);
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.fillStyle = "#efbd7c";
      ctx.fillRect(
        top.x,
        top.y - 0.065 * a.k,
        Math.max(1, 0.08 * a.k),
        Math.max(1, 0.09 * a.k),
      );
    }
    const sign = project(routeLength + 15 - s, 4.45, 1.95);
    const k = sign.k,
      sw = k * 3.45,
      sh = k * 0.96;
    ctx.fillStyle = "#797780";
    ctx.fillRect(sign.x, sign.y, 0.1 * k, 1.95 * k);
    ctx.fillStyle = "#363649";
    ctx.fillRect(sign.x - sw * 0.5, sign.y - sh, sw, sh);
    ctx.strokeStyle = "#dbcfe3";
    ctx.lineWidth = Math.max(0.4, k * 0.032);
    ctx.strokeRect(
      sign.x - sw * 0.5 + k * 0.09,
      sign.y - sh + k * 0.08,
      sw - k * 0.18,
      sh - k * 0.16,
    );
    ctx.fillStyle = "#f7eff7";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 " + Math.max(1, k * 0.49) + "px system-ui";
    ctx.fillText("Summary", sign.x, sign.y - sh * 0.48);
  }

  function paint(value) {
    progress = clamp(value, 0, 1);
    const s = routeLength * progress;
    const bend = tangent(s + 12) - tangent(s);
    section.style.setProperty("--journey", progress.toFixed(4));
    section.style.setProperty("--turn", steering * 24 + bend * 48 + "deg");
    section.style.setProperty(
      "--needle",
      -35 + Math.sin(progress * Math.PI) * 110 + "deg",
    );
    section.style.setProperty("--pan", -tangent(s) * 13 - steering * 1.2 + "%");
    section.style.setProperty("--approach", 1 + progress * 0.045);
    const label =
      progress >= 0.998
        ? "Arrived at Summary"
        : Math.round(routeLength - s) + " m to Summary";
    if (distance.textContent !== label) distance.textContent = label;
    drawRoad(s);
  }

  function refresh() {
    queued = 0;
    if (!replayFrame)
      paint(reduced.matches ? 1 : (scrollY - trackStart) / trackLength);
  }
  function queue() {
    if (visible && !queued && !replayFrame)
      queued = gsap.ticker.add(refresh, true);
  }
  function measure() {
    const instruction = section.querySelector("#drive-instructions");
    const hint =
      (reduced.matches ? "Replay to drive. " : "Scroll to drive. ") +
      (matchMedia("(pointer:coarse)").matches
        ? "Drag or tap arrows to steer."
        : "Drag or use ← → to steer.");
    if (instruction.textContent !== hint) instruction.textContent = hint;
    const top = header.offsetHeight;
    section.style.setProperty("--drive-top", top + "px");
    trackStart = scrollY + section.getBoundingClientRect().top - top;
    trackLength = Math.max(1, section.offsetHeight - panel.offsetHeight);
    width = view.clientWidth;
    height = view.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (replayFrame) paint(progress);
    else refresh();
  }
  function steer(n) {
    steering = clamp(n, -1, 1);
    paint(progress);
  }
  let drag = null;
  view.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lane: steering,
    };
    view.setPointerCapture(event.pointerId);
  });
  view.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(event.clientY - drag.y))
      return;
    steer(drag.lane + dx / Math.max(85, width * 0.21));
  });
  view.addEventListener("lostpointercapture", () => {
    drag = null;
  });
  inputs.addEventListener("click", (e) => {
    const button = e.target.closest("[data-steer]");
    if (button) steer(steering + 0.28 * Number(button.dataset.steer));
  });
  section.addEventListener("keydown", (e) => {
    if (
      !["ArrowLeft", "ArrowRight"].includes(e.key) ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return;
    e.preventDefault();
    steer(steering + (e.key === "ArrowLeft" ? -0.18 : 0.18));
  });

  function stopReplay() {
    if (replayFrame) gsap.ticker.remove(replayFrame);
    replayFrame = 0;
  }
  function play() {
    stopReplay();
    steering = 0;
    if (queued) {
      gsap.ticker.remove(queued);
      queued = 0;
    }
    measure();
    const animatePage = !reduced.matches;
    const start = performance.now();
    function step() {
      const now = performance.now();
      const t = clamp((now - start) / 4800, 0, 1);
      const value = t * t * (3 - 2 * t);
      if (animatePage)
        jumpTo(trackStart + value * trackLength);
      paint(value);
      if (t >= 1) stopReplay();
    }
    if (animatePage) jumpTo(trackStart);
    paint(0);
    replayFrame = gsap.ticker.add(step);
  }
  document.addEventListener("portfolio:navigate", stopReplay);
  replay.addEventListener("click", play);
  // Yield immediately when the visitor resumes controlling the page.
  for (const name of ["wheel", "touchmove"])
    window.addEventListener(name, stopReplay, { passive: true });
  window.addEventListener("keydown", (e) => {
    if (
      [
        "PageUp",
        "PageDown",
        "Home",
        "End",
        "ArrowUp",
        "ArrowDown",
        " ",
      ].includes(e.key)
    )
      stopReplay();
  });
  window.addEventListener("scroll", queue, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopReplay();
    else queue();
  });
  reduced.addEventListener("change", () => {
    stopReplay();
    measure();
  });
  new MutationObserver(queue).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) measure();
    else stopReplay();
  }).observe(section);
  section.dataset.driveReady = "";
  inputs.hidden = false;
  replay.hidden = false;
  const size = new ResizeObserver(measure);
  for (const el of [view, header, section, document.body]) size.observe(el);
  measure();
})();
