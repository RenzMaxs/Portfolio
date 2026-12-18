import { useRef, useState } from "react";
import { gsap } from "./gsap";
import { slash } from "./slash";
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
    meta.textContent = w + " × " + h;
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

export function setupDialogs(mountGym) {
  for (const dialog of document.querySelectorAll("dialog.studio")) {
    let initialized = false;
    function prepare() {
      if (initialized) return;
      if (dialog.id === "photo-gallery") setupGallery();
      if (dialog.id === "gym-log") mountGym();
      initialized = true;
    }
    function open() {
      prepare();
      const cancel = slash(dialog);
      if (cancel) dialog.addEventListener("portfolio:dismiss", cancel, { once: true });
    }
    if (dialog.open) open();
    dialog.addEventListener("portfolio:studio", open);
  }
}

export function Gym() {
  return <>
    <h3>Training split</h3>
    <dl className="training">
      {gym.split.map(({ day, focus, exercise }) => <div key={day}>
        <dt>{day}</dt>
        <dd>{focus}</dd>
        <dd>{exercise}</dd>
      </div>)}
    </dl>
    <p className="mindset">{gym.mindset}</p>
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
    setLabel(copied ? "Copied ✓" : "Selected — use Copy");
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
