import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { strike } from "./SoundEngine";

const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

export default function PortraitLanyard({ initialFlip }) {
  const surface = useRef(null);
  const badge = useRef(null);
  const ribbon = useRef(null);
  const dragged = useRef(false);
  const [turns, setTurns] = useState(Number(initialFlip));
  const flipped = turns % 2 !== 0;

  const [stop, setStop] = useState("2.8");
  useLayoutEffect(() => {
    const card = badge.current;
    card.dataset.stop = stop;
    card.dispatchEvent(new Event("aperturechange"));
  }, [stop]);

  function expose(value) {
    setStop(value);
    setTurns(n => n - n % 2);
    strike("shutter");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const shutter = badge.current.querySelector(".shutter");
    shutter.getAnimations().forEach(animation => animation.cancel());
    shutter.animate([{ opacity: 0 }, { opacity: .62, offset: .25 }, { opacity: 0 }], 175);
  }

  useEffect(() => {
    let dispose;
    const mount = () => { dispose = window.mountPortraitLens?.(badge.current); };
    // The badge can commit before or after the idle Three.js download.
    if (window.mountPortraitLens) mount();
    else window.addEventListener("portfolio:optics", mount, { once: true });
    const cleanup = () => {
      window.removeEventListener("portfolio:optics", mount);
      window.removeEventListener("pagehide", onHide);
      dispose?.();
      dispose = null;
    };
    function onHide(event) {
      if (!event.persisted) cleanup();
    }
    window.addEventListener("pagehide", onHide);
    return cleanup;
  }, []);

  useEffect(() => {
    const stage = surface.current;
    const card = badge.current;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let width,
      height,
      x = 0,
      y = 0,
      vx = 0,
      vy = 0;
    let pointer = null,
      frame = 0,
      previous = 0;
    let visible = false,
      introduced = false;

    // The ribbon and the badge share their attachment point in stage coordinates.
    function paint() {
      const endX = 500 + (x / width) * 1000;
      const endY = 140 + (y / height) * 1000;
      ribbon.current.setAttribute(
        "d",
        `M 585 -35 C 575 44, ${endX - 30 - vx * 0.045} ${endY - 85}, ${endX} ${endY}`,
      );
      card.style.setProperty("--dx", x + "px");
      card.style.setProperty("--dy", y + "px");
      card.style.setProperty(
        "--roll",
        -3 - (x / width) * 40 - clamp(vx * 0.009, 6) + "deg",
      );
      card.style.setProperty("--yaw", (x / width) * 80 + "deg");
      card.style.setProperty("--pitch", (-y / height) * 150 + "deg");
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
    function rest() {
      stop();
      x = y = vx = vy = 0;
      paint();
    }
    function step(now) {
      const dt = Math.min((now - (previous || now - 16)) / 1000, 0.032);
      previous = now;
      vx += (-88 * x - 8.5 * vx) * dt;
      vy += (-130 * y - 11 * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      paint();
      if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < 0.55)
        rest();
      else frame = requestAnimationFrame(step);
    }
    function swing() {
      stop();
      if (preference.matches || document.hidden || !visible) rest();
      else frame = requestAnimationFrame(step);
    }
    function size() {
      width = stage.clientWidth || 1;
      height = stage.clientHeight || 1;
      paint();
    }
    function grab(event) {
      if (pointer || !event.isPrimary || event.button !== 0) return;
      if (preference.matches) return;
      stop();
      dragged.current = false;
      pointer = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        x,
        y,
        time: event.timeStamp,
      };
      vx = vy = 0;
      card.setPointerCapture(event.pointerId);
    }
    function move(event) {
      if (pointer?.id !== event.pointerId) return;
      const dx = event.clientX - pointer.startX,
        dy = event.clientY - pointer.startY;
      if (!dragged.current && Math.hypot(dx, dy) < 5) return;
      dragged.current = true;
      card.dataset.dragging = "true";
      const dt = Math.max(8, event.timeStamp - pointer.time) / 1000;
      const nextX = clamp(pointer.x + dx, width * 0.17);
      const nextY = clamp(pointer.y + dy, height * 0.065);
      vx = clamp((nextX - x) / dt, width * 1.4);
      vy = clamp((nextY - y) / dt, height * 0.65);
      x = nextX;
      y = nextY;
      pointer.time = event.timeStamp;
      pointer.turn = clamp(dx / width * 285, 105);
      card.style.setProperty("--turn", pointer.turn + "deg");
      paint();
    }
    function release(event) {
      if (pointer?.id !== event.pointerId) return;
      if (event.timeStamp - pointer.time > 75 || event.type !== "pointerup")
        vx = vy = 0;
      if (event.type === "pointerup" && dragged.current &&
          Math.abs((pointer.turn || 0) + vx / width * 32) > 68) {
        const direction = Math.sign(pointer.turn);
        setTurns(n => n + direction);
      }
      card.style.removeProperty("--turn");
      pointer = null;
      if (card.hasPointerCapture(event.pointerId))
        card.releasePointerCapture(event.pointerId);
      delete card.dataset.dragging;
      swing();
    }
    function key(event) {
      if (!["ArrowLeft", "ArrowRight", "Escape"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Escape") {
        setTurns(n => n - n % 2);
        rest();
        return;
      }
      vx = (event.key === "ArrowLeft" ? -1 : 1) * width * 0.83;
      swing();
    }
    function reset() {
      if (pointer) {
        card.style.removeProperty("--turn");
        const id = pointer.id;
        pointer = null;
        if (card.hasPointerCapture(id)) card.releasePointerCapture(id);
        delete card.dataset.dragging;
      }
      rest();
    }
    const resize = new ResizeObserver(size);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) reset();
      else if (!introduced && !matchMedia("(max-width: 768px), (pointer: coarse)").matches) {
        introduced = true;
        vx = -width * 0.55;
        swing();
      }
    });
    size();
    resize.observe(stage);
    observer.observe(stage);
    card.addEventListener("pointerdown", grab, { passive: true });
    card.addEventListener("pointermove", move, { passive: true });
    card.addEventListener("pointerup", release, { passive: true });
    card.addEventListener("pointercancel", release, { passive: true });
    card.addEventListener("lostpointercapture", release);
    card.addEventListener("keydown", key);
    preference.addEventListener("change", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      stop();
      resize.disconnect();
      observer.disconnect();
      card.removeEventListener("pointerdown", grab);
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerup", release);
      card.removeEventListener("pointercancel", release);
      card.removeEventListener("lostpointercapture", release);
      card.removeEventListener("keydown", key);
      preference.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, []);

  return (
    <div className="lanyard-scene" ref={surface}>
      <svg
        className="lanyard-band"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <path
            id="strap-path"
            ref={ribbon}
            d="M585 -35 C575 44 470 115 500 140"
          />
        </defs>
        <g fill="none" strokeLinecap="butt">
          <use href="#strap-path" stroke="#0c0b12" strokeWidth="46" />
          <use href="#strap-path" stroke="#0066ff" strokeWidth="39" />
          <use href="#strap-path" stroke="#111622" strokeWidth="32" />
          <use
            href="#strap-path"
            stroke="#aac9fa"
            strokeWidth="18"
            strokeDasharray="3 7 3 30"
          />
        </g>
      </svg>
      <button
        type="button"
        className="pass"
        ref={badge}
        aria-label="Flip Rensford’s portrait badge"
        aria-pressed={flipped}
        aria-describedby="lanyard-help"
        onClick={(event) => {
          if (!dragged.current || event.detail === 0) setTurns(n => n + 1);
          dragged.current = false;
        }}
      >
        <span className="metal-clip" aria-hidden="true" />
        <span className="pass-flipper" style={{ "--flip": turns * 180 + "deg" }}>
          <span className="pass-side pass-front" aria-hidden={flipped}>
            <span className="pass-print">
              <img src="assets/mark.svg" alt="" />
              Renzo <span>Portrait pass</span>
            </span>
            <span className="pass-photo">
              <img
                className="face"
                draggable="false"
                src="assets/portrait.webp"
                srcSet="assets/portrait-500.webp 500w, assets/portrait.webp 1000w" sizes="(max-width: 768px) 165px, 300px"
                alt="Portrait of Rensford Dave Macas"
                width="1000" height="914" decoding="async" fetchPriority="high"
              />
              <canvas className="lens-plane" aria-hidden="true" />
              <svg className="lens-frame" aria-hidden="true" viewBox="0 0 100 91.4">
                <path d="M4 14V4H14 M86 4H96V14 M4 77V87H14 M86 87H96V77" />
              </svg>
              <svg className="lens-ring" aria-hidden="true" viewBox="-50 -50 100 100">
                <circle r="48" />
                <path d="M-50 0h8M50 0h-8M0-50v8M0 50v-8M-3 0h6M0-3v6" />
              </svg>
              <span className="lens-info" aria-hidden="true">
                <span>f/{stop} · ISO 100</span>
                <span className="lens-position" />
              </span>
            </span>
            <span className="shutter" aria-hidden="true" />
            <span className="pass-name">Rensford Dave Macas</span>
            <span className="pass-footer">
              Software Engineer <i className="barcode" />
            </span>
          </span>
          <span className="pass-side pass-back" aria-hidden={!flipped}>
            <img src="assets/mark.svg" alt="" />
            <strong>Renzo</strong>
            <span>BS Information Technology</span>
            <span>Expected graduation · 2029</span>
            <i className="barcode" />
          </span>
        </span>
      </button>
      <div className="aperture" role="group" aria-label="Lens aperture">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10"/>
          {[0,60,120,180,240,300].map(angle =>
            <path key={angle} d="M7 3.34 13.25 14.17" transform={`rotate(${angle} 12 12)`}/>)}

        </svg>
        {["1.4", "2.8", "8"].map(value =>
          <button type="button" key={value} aria-pressed={stop === value}
            onClick={() => expose(value)}>f/{value}</button>)}
      </div>
      <span id="lanyard-help" className="sr-only">
        Hover or focus to magnify the portrait. Drag to swing.
        Use the arrow keys to nudge the badge. Tap or press Enter
        to flip it. The reverse shows my degree and expected graduation year.
      </span>
    </div>
  );
}
