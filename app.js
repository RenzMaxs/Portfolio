const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const volumeMenu = $(".volume-menu");
const dropdown = $("#volume-control");
const summary = volumeMenu.querySelector("summary");
const closeMs = parseFloat(getComputedStyle(document.documentElement)
  .getPropertyValue("--dropdown-close-dur")) || 150;
let closing;
function closeDeck() {
  if (!volumeMenu.open || closing) return;
  dropdown.classList.remove("is-open");
  dropdown.classList.add("is-closing");
  dropdown.inert = true;
  function finish() {
    volumeMenu.open = false;
    dropdown.classList.remove("is-closing");
    closing = null;
  }
  if (reduced.matches) finish();
  else closing = setTimeout(finish, closeMs);
}
summary.addEventListener("click", event => {
  event.preventDefault();
  if (volumeMenu.open && !closing) return closeDeck();
  clearTimeout(closing);
  closing = null;
  volumeMenu.open = true;
  dropdown.inert = false;
  dropdown.classList.remove("is-closing");
  dropdown.classList.add("is-open");
});
volumeMenu.addEventListener("toggle", () => {
  summary.setAttribute("aria-label", (volumeMenu.open ? "Collapse" : "Expand") + " music player and playlist");
});
document.addEventListener("pointerdown", (event) => {
  if (!volumeMenu.contains(event.target)) closeDeck();
}, { passive: true });
document.addEventListener("focusin", event => {
  if (!volumeMenu.contains(event.target)) closeDeck();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && volumeMenu.open) {
    closeDeck();
    summary.focus();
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
      ctx.strokeStyle = ringIndex % 3 === 0 ? "#00d4ff80" : "#0066ff66";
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

// Keep Tab inside the controls instead of passing through browser chrome.
document.addEventListener("keydown", e => {
  if (e.key !== "Tab" || e.defaultPrevented) return;
  const dialog = e.target.closest(".studio[open], .work-drawer[open]");
  if (!dialog) return;
  const controls = dialog.querySelectorAll("button:enabled, a[href]");
  const last = controls.length - 1;
  if (document.activeElement === controls[e.shiftKey ? 0 : last]) {
    e.preventDefault();
    controls[e.shiftKey ? last : 0].focus();
  }
});

// The first dialog tap can arrive while the React bundle is still in flight.
for (const dialog of document.querySelectorAll("dialog.studio")) {
  const panel = dialog.querySelector(".studio-panel");
  let opener, exit;
  function close() {
    if (exit || !dialog.open) return;
    dialog.dispatchEvent(new Event("portfolio:dismiss"));
    function finish() {
      dialog.close();
      exit = null;
      opener?.focus({ preventScroll: true });
    }
    if (reduced.matches) return finish();
    exit = panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: "ease-in" });
    exit.onfinish = exit.oncancel = finish;
  }
  dialog.querySelector(".studio-close").onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => { if (e.target === dialog) close(); };
  document.addEventListener("click", e => {
    const button = e.target.closest?.('[aria-controls="' + dialog.id + '"]');
    if (!button || dialog.open) return;
    opener = button;
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.dispatchEvent(new Event("portfolio:studio", { bubbles: true }));
  });
}
