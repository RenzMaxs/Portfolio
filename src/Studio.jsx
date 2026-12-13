import { useRef, useState } from "react";
import { gsap } from "./gsap";
import { slash } from "./slash";
import { jumpTo } from "./motion";
import gym from "./gym.json";
import "./Studio.css";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function setupGallery() {
  const gallery = document.querySelector("#photo-gallery");
  const film = gallery.querySelector(".film");
  const prints = [...film.children];
  const [prev, next, hud] = gallery.querySelectorAll(".film-controls button");
  let index = 0;
  for (const print of prints) {
    const img = print.querySelector("img");
    img.draggable = false;
    const w = img.getAttribute("width"), h = img.getAttribute("height");
    print.style.setProperty("--ratio", w / h);
    const meta = document.createElement("small");
    meta.textContent = w + " × " + h + "  ·  — mm  ·  — s";
    print.append(meta);
  }

  function advance(step) {
    index = (index + step + prints.length) % prints.length;
    prints.forEach((print, i) => {
      const side = (i - index + 1 + prints.length) % prints.length - 1;
      print.style.setProperty("--side", side);
      print.dataset.active = String(!side);
      print.setAttribute("aria-hidden", String(!!side));
    });
    gallery.querySelector("output").textContent =
      "0" + (index + 1) + " / 0" + prints.length + "   " + prints[index].querySelector("figcaption").textContent;
  }
  advance(0);
  prev.onclick = () => advance(-1);
  next.onclick = () => advance(1);
  hud.onclick = () => hud.setAttribute("aria-pressed", String(!film.classList.toggle("clean")));
  gallery.addEventListener("keydown", e => {
    if (e.altKey || e.metaKey || e.ctrlKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    advance(e.key === "ArrowRight" ? 1 : -1);
  });
  let lastWheel = -Infinity;
  film.addEventListener("wheel", e => {
    if (e.ctrlKey) return;
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) >= 2 && e.timeStamp - lastWheel > 360) {
      advance(Math.sign(delta));
      lastWheel = e.timeStamp;
    }
  }, { passive: false });

  film.onpointerdown = e => {
    if (!e.isPrimary || e.button) return;
    const print = e.target.closest("figure");
    film.setPointerCapture(e.pointerId);
    film.onpointermove = move => {
      if (move.pointerId !== e.pointerId || reduced.matches) return;
      film.style.setProperty("--drag", gsap.utils.clamp(-110, 110, move.clientX - e.clientX) + "px");
    };
    film.onpointerup = end => {
      if (end.pointerId !== e.pointerId) return;
      const dx = end.clientX - e.clientX;
      if (Math.abs(dx) > 32) advance(-Math.sign(dx));
      else if (print && Math.abs(dx) < 6) advance(Number(print.style.getPropertyValue("--side")));
    };
    film.onlostpointercapture = () => {
      film.style.removeProperty("--drag");
      film.onpointermove = film.onpointerup = null;
    };
  };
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

export function setupDialogs(mountGym) {
  for (const dialog of document.querySelectorAll(".studio")) {
    const panel = dialog.querySelector(".studio-panel");

    let trigger, stopCut, closing, initialized = false;
    function close() {
      if (closing) return;
      closing = true;
      stopCut?.();
      const finish = () => {
        dialog.close();
        gsap.set(panel, { clearProps: "transform,opacity" });
        trigger.focus({ preventScroll: true });
      };
      gsap.killTweensOf(panel);
      if (reduced.matches) return finish();
      gsap.to(panel, { opacity: 0, duration: .18, onComplete: finish });
    }
    dialog.querySelector(".studio-close").onclick = close;
    dialog.oncancel = e => { e.preventDefault(); close(); };
    dialog.onclick = e => { if (e.target === dialog) close(); };
    document.addEventListener("click", e => {
      const opener = e.target.closest('[aria-controls="' + dialog.id + '"]');
      if (!opener || dialog.open) return;
      if (!initialized) {
        if (dialog.id === "photo-gallery") setupGallery();
        else if (dialog.id === "gym-log") mountGym();
        initialized = true;
      }
      trigger = opener;
      closing = false;
      jumpTo(scrollY);
      dialog.showModal();
      dialog.scrollTop = 0;
      if (reduced.matches) return;
      stopCut = slash(dialog);
      for (const counter of panel.querySelectorAll("[data-count]")) {
        const value = Number(counter.dataset.count);
        gsap.fromTo(counter, { textContent: 0 }, {
          textContent: value, duration: .85, overwrite: true, onComplete: () => { counter.textContent = value; },
          snap: { textContent: Number.isInteger(value) ? 1 : 0.01 }, ease: "power2.out"
        });
      }
      const meter = panel.querySelector(".weekly i");
      if (meter) gsap.fromTo(meter, { scaleX: 0 }, { scaleX: 1, duration: .85, overwrite: true });
    });
  }
}

export function Gym() {
  const { sample, split, weeklySessions, weeklyGoal, mindset, records } = gym;
  return <>
    <div className="training">
      <div className="split">Training split<strong>{split.join(" / ")}</strong></div>
      <div className="weekly">This week
        <strong><span data-count={weeklySessions}>{weeklySessions}</span> / {weeklyGoal} sessions</strong>
        <i style={{ width: Math.min(100, weeklySessions / weeklyGoal * 100) + "%" }} />
      </div>
      {records.map(({ lift, kg }) => <div className="lift-pr" key={lift}>{lift} · PR
        <strong><span data-count={kg}>{kg}</span> kg</strong>
      </div>)}
    </div>
    <p className="mindset">{mindset}</p>
    {sample && <p className="sample">Sample training log · Illustrative figures</p>}
  </>;
}

function burst(x, y) {
  if (reduced.matches) return;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 360;
  canvas.className = "sparks";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.left = x + "px";
  canvas.style.top = y + "px";
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  document.body.append(canvas);
  const particles = Array.from({ length: 42 }, (_, i) => ({
    angle: i * 2.4, radius: 35 + Math.random() * 116, color: i % 2 ? "#ff1e38" : "#268aff"
  }));
  const start = performance.now();
  function draw(time) {
    const t = Math.max(0, (time - start) / 720);
    if (t >= 1) return canvas.remove();
    ctx.clearRect(0, 0, 360, 360);
    ctx.globalAlpha = 1 - t * t;
    for (const { angle, radius, color } of particles) {
      const r = radius * (1 - (1 - t) ** 3);
      ctx.fillStyle = color;
      ctx.fillRect(180 + Math.cos(angle) * r, 160 + Math.sin(angle) * r + t * t * 45, 3, 3);
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

const email = "Renzfordmacas2007@gmail.com";
export function Contact() {
  const [label, setLabel] = useState("Copy Email");
  const reset = useRef();
  async function copy(e) {
    const address = e.currentTarget.querySelector(".contact-email");
    const rect = e.currentTarget.getBoundingClientRect();
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copied = document.execCommand?.("copy");
      if (copied) selection.removeAllRanges();
    }
    if (copied) burst(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2);
    setLabel(copied ? "Copied ✓" : "Email selected");
    clearTimeout(reset.current);
    reset.current = setTimeout(() => setLabel("Copy Email"), 2200);
  }
  return <>
    <div className="email-row">
      <button className="copy-email" data-reticle="COPY" onClick={copy}>
        <span className="contact-email">{email}</span>
        <span aria-live="polite"><span className="copy-label" key={label}>{label}</span></span>
      </button>
    </div>
  </>;
}
