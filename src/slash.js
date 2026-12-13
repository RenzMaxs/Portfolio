import { gsap } from "./gsap";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const slope = Math.tan(18 * Math.PI / 180);

// Measure once. The two sides begin on the same 18° diagonal, then
// move beyond opposite corners, even on tall, narrow dialogs.
export function slash(target) {
  if (reduced.matches) return;
  const half = target.clientWidth * slope / 2;
  const mid = target.clientHeight / 2;
  const mask = gap => {
    const left = mid + half, right = mid - half;
    return `polygon(0 ${left-gap}px, 100% ${right-gap}px, 100% ${right+gap}px, 0 ${left+gap}px)`;
  };
  const line = document.createElement("span");
  line.className = "slash-line";
  line.setAttribute("aria-hidden", "true");
  target.append(line);
  function finish() {
    line.remove();
    target.style.removeProperty("clip-path");
    reduced.removeEventListener("change", stop);
  }
  const cut = gsap.timeline({ onComplete: finish, onInterrupt: finish })
    .fromTo(target, { clipPath: mask(2) }, {
      clipPath: mask(mid + half + 2), duration: .45, ease: "power4.inOut",
    }, 0)
    .fromTo(line, { scaleX: 0, rotation: -18 }, {
      scaleX: 1, duration: .16, ease: "power3.out",
    }, 0)
    .to(line, { opacity: 0, duration: .19, ease: "power2.out" }, .16);
  function stop() { cut.kill(); }
  reduced.addEventListener("change", stop);
  if (target.matches("dialog")) document.dispatchEvent(new Event("portfolio:shing"));
  return stop;
}

const headings = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio < .25) continue;
    headings.unobserve(entry.target);
    slash(entry.target);
  }
}, { threshold: .25, rootMargin: "0px 0px -64px" });
export function watchHeading(heading) {
  headings.observe(heading);
  return () => headings.unobserve(heading);
}
