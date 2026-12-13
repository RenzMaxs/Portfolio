const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const volumeMenu = $(".volume-menu");
document.addEventListener("pointerdown", (event) => {
  if (!volumeMenu.contains(event.target)) volumeMenu.open = false;
}, { passive: true });
document.addEventListener("focusin", event => {
  if (!volumeMenu.contains(event.target)) volumeMenu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && volumeMenu.open) {
    volumeMenu.open = false;
    volumeMenu.querySelector("summary").focus();
  }
});

requestAnimationFrame(() => {
  function tick() {
    const manila = new Date(Date.now() + 8 * 3600000);
    $("#clock").textContent = manila.toISOString().slice(11, 16);
  }
  tick();
  setInterval(tick, 30000);
});

// Project tilted circular orbits into the portrait plane. Depth controls the
// foreshortening so that the wireframe reads as a volume behind the cutout.
const canvas = $("#orbit");
const compact = matchMedia("(max-width: 768px), (pointer: coarse)");
const ctx = !compact.matches && canvas.getContext("2d");
if (ctx) {
  canvas.dataset.live = "";
  let visible = false,
    frame = 0,
    last = 0,
    phase = 0;
  function draw() {
    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    const tilt = 0.44 + Math.sin(phase) * 0.13;
    for (let ringIndex = 0; ringIndex < 11; ringIndex++) {
      const plane = (ringIndex - 5) * 0.038;
      const angle = -0.56 + plane;
      ctx.beginPath();
      for (let step = 0; step <= 145; step++) {
        const t = (step * Math.PI * 2) / 145;
        const x = Math.cos(t);
        const z = Math.sin(t) * Math.cos(tilt + plane);
        const y = Math.sin(t) * Math.sin(tilt + plane);
        const scale = (w * 0.53) / (1.04 - z * 0.12);
        const px =
          w * 0.5 + (x * Math.cos(angle) - y * Math.sin(angle)) * scale;
        const py =
          h * 0.51 + (x * Math.sin(angle) + y * Math.cos(angle)) * scale;
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = ringIndex % 3 === 0 ? "#c8b6f680" : "#a492c952";
      ctx.lineWidth = Math.max(0.85, w / 670);
      ctx.stroke();
    }
  }
  function animate(now) {
    frame = 0;
    if (!visible || document.hidden || reduced.matches) return;
    if (now - last >= 40) {
      phase += Math.min(now - last, 60) * 0.00037;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const rect = canvas.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, compact.matches ? 1.5 : 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    draw();
    if (visible && !document.hidden && !reduced.matches && !compact.matches)
      frame = requestAnimationFrame(animate);
  }
  new ResizeObserver(refresh).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  document.addEventListener("visibilitychange", refresh);
  reduced.addEventListener("change", refresh);
}
