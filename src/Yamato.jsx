import { useLayoutEffect, useRef } from "react";
import { gsap } from "./gsap";
import "./Yamato.css";

// Both illustrations share a 1400 × 300 plane. The moving light is a
// separate layer so scrolling never regenerates the grain or the braid.
export default function Yamato() {
  const stage = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const band = stage.current.parentElement;
      const find = gsap.utils.selector(stage.current);
      const draw = find(".draw")[0];
      const saya = find(".saya")[0];
      const flash = find(".edge-flash")[0];
      const sweep = find(".hamon i")[0];
      const follow = gsap.quickTo(sweep, "xPercent", { duration: .38, ease: "power3.out" });
      let visible = false;
      let armed = true;
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) follow.tween.pause();
      });
      observer.observe(band);

      const ease = gsap.parseEase("power2.inOut");
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: band, start: "center 92%", end: "center 50%", scrub: .32,
          onUpdate(self) {
            if (self.progress < .3) armed = true;
          },
        },
        defaults: { ease: "power2.inOut" },
      });
      // Pull apart along the arc, then settle the lacquer below the steel.
      timeline
        .fromTo(draw, { xPercent: 1, yPercent: 5, clipPath: "inset(0 72% 0 0)" },
          { xPercent: -1, yPercent: -3, clipPath: "inset(0 0% 0 0)", duration: .72 }, 0)
        .fromTo(saya, { xPercent: 1, yPercent: 5, rotation: 0 },
          { xPercent: 69, rotation: -7, duration: .72 }, 0)
        .to(saya, { yPercent: -21, ease: t => ease(t) ** 2, duration: .72 }, 0)
        .to(saya, { xPercent: 98, duration: .15, ease: "power2.in" }, .66)
        .fromTo(sweep, { xPercent: 30 }, { xPercent: 530, ease: "power2.in", duration: .62 }, .05)
        .to(draw, { yPercent: 0, xPercent: 0, duration: .4, ease: "power3.out" }, .65)
        .to(flash, { opacity: 1, scale: 1, duration: .06 }, .56)
        .call(() => {
          const rect = band.getBoundingClientRect();
          if (armed && timeline.scrollTrigger.direction > 0 && rect.top < innerHeight && rect.bottom > 0)
            document.dispatchEvent(new Event("portfolio:shing"));
          armed = false;
        }, [], .62)
        .to(flash, { opacity: 0, scale: .65, duration: .19 }, .62)
        .set(saya, { yPercent: 34, rotation: 1 }, .81)
        .to(saya, { xPercent: -8, yPercent: 32, rotation: 0, ease: "power3.out", duration: .52 }, .81);

      function reflect(event) {
        if (!visible || event.pointerType === "touch" || timeline.progress() < .99) return;
        const rect = band.getBoundingClientRect();
        follow(gsap.utils.clamp(95, 489, (event.clientX - rect.left) / rect.width * 560 - 50));
      }
      band.addEventListener("pointermove", reflect, { passive: true });
      return () => {
        observer.disconnect();
        band.removeEventListener("pointermove", reflect);
      };
    });
    return () => media.revert();
  }, []);
  return <div className="yamato-stage" ref={stage}>
    <div className="draw">
      <img src="assets/yamato.svg" alt="" width="1400" height="300" draggable="false"/>
      <div className="hamon"><i/></div>
      <div className="edge-flash"/>
    </div>
    <div className="saya"><img src="assets/yamato-saya.svg" alt="" width="1400" height="300" draggable="false"/></div>
  </div>;
}
