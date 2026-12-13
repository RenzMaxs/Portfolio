import { gsap } from "./gsap";

const dialog = document.getElementById("welcome");
const nameLines = gsap.utils.toArray(".name-mask > span");

document.addEventListener("portfolio:aperture", event => {
  event.preventDefault();
  const { finish } = event.detail;
  const width = dialog.clientWidth;
  const height = dialog.clientHeight;
  const x = width / 2;
  const y = height / 2;
  const aperture = { radius: 0 };
  const radius = Math.hypot(x, y) + 2;
  const duration = .78;

  // An even-odd path cuts a circular opening in the opaque viewfinder.
  function drawAperture() {
    const r = aperture.radius;
    dialog.style.clipPath =
      `path(evenodd, "M0 0 H${width} V${height} H0 Z M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z")`;
  }

  const timeline = gsap.timeline({
    onComplete() {
      dialog.style.removeProperty("clip-path");
      finish();
    },
  });
  timeline.to(aperture, { radius, duration, ease: "power4.inOut", onUpdate: drawAperture }, 0);
  if (document.getElementById("home").getBoundingClientRect().bottom > 0) {
    timeline.fromTo(nameLines, { yPercent: 110, skewY: 4 }, {
      yPercent: 0,
      skewY: 0,
      duration: 0.68,
      stagger: 0.10,
      ease: "power3.out",
      clearProps: "transform",
    }, 0.32);
  }

  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const stop = () => timeline.progress(1);
  preference.addEventListener("change", stop, { once: true });
  dialog.addEventListener("close", () => {
    preference.removeEventListener("change", stop);
    if (timeline.progress() < 1) stop();
  }, { once: true });
}, { once: true });

requestAnimationFrame(() => {
  const motion = gsap.matchMedia();
  motion.add("(prefers-reduced-motion: no-preference)", () => {
    const scrub = (trigger, start, end) => ({ trigger, start, end, scrub: true });

    gsap.to(".hero-copy, .field-object", {
      scale: 0.94,
      z: -22,
      transformPerspective: 900,
      ease: "none",
      scrollTrigger: scrub("#about", "top bottom", "top 30%"),
    });
    // Hold the landscape behind the rising strip without moving anchor targets.
    gsap.to(".field-panel", {
      y: () => innerHeight * .16,
      ease: "none",
      scrollTrigger: { ...scrub(".interest-strip", "top bottom", "top top"), invalidateOnRefresh: true },
    });
    gsap.from("#about > *", {
      y: 35,
      ease: "none",
      scrollTrigger: scrub("#about", "top bottom", "top 55%"),
    });
    gsap.from("#about", {
      "--handoff": 0,
      ease: "none",
      scrollTrigger: scrub("#about", "top bottom", "top 60%"),
    });

    gsap.timeline({ scrollTrigger: scrub("#skills", "top 96%", "top 36%") })
      .from("#toolkit", {
        transformPerspective: 1000,
        rotationX: 14,
        opacity: 0,
        y: 22,
        ease: "power2.out",
      });
    gsap.from("#toolkit", {
      "--deck-entry": 0,
      scrollTrigger: scrub("#skills", "top 95%", "top 45%"),
    });

    gsap.fromTo(".work-vignette", { opacity: 0 }, {
      opacity: .42, ease: "none",
      scrollTrigger: scrub("#projects", "top bottom", "top 30%"),
    });
    gsap.from(".contact-light", {
      opacity: 0, scale: .78, ease: "none",
      scrollTrigger: scrub("#contact", "top bottom", "clamp(top 42%)"),
    });
  });

  motion.add("(min-width: 769px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
    if (navigator.maxTouchPoints > 0) return;
    const cursor = document.querySelector(".optical-cursor");
    const dot = cursor.querySelector("i");
    const ring = cursor.querySelector(".optical-reticle");
    const label = ring.querySelector("span");
    const dotX = gsap.quickSetter(dot, "x", "px");
    const dotY = gsap.quickSetter(dot, "y", "px");
    const ringX = gsap.quickTo(ring, "x", { duration: .21, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: .21, ease: "power3.out" });
    let target = null;
    let bounds;
    let visible = false;

    function release() {
      target?.style.removeProperty("--pull-x");
      target?.style.removeProperty("--pull-y");
      target = null;
      cursor.removeAttribute("data-target");
      label.textContent = "";
    }

    function hide() {
      release();
      visible = false;
      cursor.removeAttribute("data-visible");
    }

    function move(event) {
      if (event.pointerType !== "mouse" || event.target.closest("dialog, input, textarea, select, .pass")) {
        hide();
        return;
      }

      const { clientX: x, clientY: y } = event;
      cursor.toggleAttribute("data-left", x > innerWidth - 86);
      cursor.toggleAttribute("data-above", y > innerHeight - 56);
      if (!visible) {
        cursor.dataset.visible = "";
        ringX(x, x);
        ringY(y, y);
        visible = true;
      } else {
        ringX(x);
        ringY(y);
      }
      dotX(x);
      dotY(y);

      const next = event.target.closest(".social-card") ??
        event.target.closest("a[href], button:enabled, summary, .drive-view");
      if (next !== target) {
        release();
        target = next;
        if (target) {
          cursor.dataset.target = "";
          label.textContent = target.dataset.reticle ??
            (target.matches("a, [data-photo-gallery]") ? "VIEW" : "PRESS");
          bounds = target.getBoundingClientRect();
        }
      }
      if (target?.matches(".hero-actions a, .social-card")) {
        const dx = (x - bounds.left - bounds.width / 2) * .24;
        const dy = (y - bounds.top - bounds.height / 2) * .24;
        const limit = Math.min(1, 12 / (Math.hypot(dx, dy) || 1));
        target.style.setProperty("--pull-x", `${dx * limit}px`);
        target.style.setProperty("--pull-y", `${dy * limit}px`);
      }
    }

    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    window.addEventListener("pointermove", move, options);
    document.documentElement.addEventListener("pointerleave", hide, options);
    window.addEventListener("blur", hide, options);
    window.addEventListener("scroll", release, options);
    window.addEventListener("pointerout", event => {
      if (!event.relatedTarget) hide();
      else if (target && !target.contains(event.relatedTarget)) release();
    }, options);
    window.addEventListener("resize", hide, options);
    document.addEventListener("focusin", hide, options);

    return () => {
      events.abort();
      hide();
    };
  });
});
