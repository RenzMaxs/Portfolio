// Adapted from Dillion Verma’s Marquee in the 21st registry.
// https://21st.dev/@dillionverma/components/marquee
import { gsap } from "../gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Keep the original buttons and their focus through the island startup.
export default function startMarquee(strip) {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const copy = strip.firstElementChild.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    for (const button of copy.querySelectorAll("button")) button.tabIndex = -1;
    strip.append(copy);
    function positionFocus() {
      const button = document.activeElement;
      if (!strip.contains(button) || !button.matches(":focus-visible")) return;
      const center = (strip.parentElement.clientWidth - button.offsetWidth) / 2;
      strip.style.setProperty("--focus-x", Math.min(0, center - button.offsetLeft) + "px");
    }
    strip.addEventListener("focusin", positionFocus);
    let offset = 0, speed = 42, direction = 1, boost = 0;
    const setX = gsap.quickSetter(strip, "xPercent");
    const wrap = gsap.utils.wrap(-50, 0);
    let width = strip.offsetWidth;
    const resize = new ResizeObserver(() => { width = strip.offsetWidth; positionFocus(); });
    resize.observe(strip);
    resize.observe(strip.parentElement);

    function advance(_, delta) {
      const dt = Math.min(delta, 50) / 1000;
      boost *= Math.exp(-dt * 5);
      speed += (direction * (42 + boost) - speed) * (1 - Math.exp(-dt * 12));
      if (!width || document.querySelector(".studio[open]") || strip.matches(":hover, :focus-within")) return;
      offset = wrap(offset - speed * dt * 100 / width);
      setX(offset);
    }

    // The shared Lenis clock feeds ScrollTrigger in CSS pixels per second.
    const trigger = ScrollTrigger.create({
      trigger: strip.parentElement,
      start: "top bottom",
      end: "bottom top",
      onToggle(self) {
        if (self.isActive) gsap.ticker.add(advance);
        else gsap.ticker.remove(advance);
      },
      onUpdate(self) {
        const velocity = self.getVelocity();
        if (Math.abs(velocity) < 15) return;
        direction = Math.sign(velocity);
        boost = Math.min(520, Math.abs(velocity) * .24);
      },
    });
    return () => {
      gsap.ticker.remove(advance);
      trigger.kill();
      resize.disconnect();
      strip.removeEventListener("focusin", positionFocus);
      copy.remove();
      setX(0);
    };
  });
}
