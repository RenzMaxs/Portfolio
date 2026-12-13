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
      // The combined width grows by 72% during the pull. Fit that span
      // continuously, including between the two end poses.
      const fit = progress => 1 / (1 + .76 * progress);
      const zoom = progress => (1 - fit(progress)) / (1 - fit(1));
      const settle = gsap.parseEase("power3.out");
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
        .fromTo(stage.current, { scale: 1 },
          { scale: fit(1), ease: t => zoom(ease(t)), duration: .72 }, 0)
        .fromTo(draw, { xPercent: 0, yPercent: 5, clipPath: "inset(-10% 72% -10% -3%)" },
          { xPercent: -36, yPercent: -3, clipPath: "inset(-10% -3% -10% -3%)", duration: .72 }, 0)
        .fromTo(saya, { xPercent: 0, yPercent: 5, rotation: 0 },
          { xPercent: 36, rotation: -3.5, duration: .72 }, 0)
        .to(saya, { yPercent: -21, ease: t => ease(t) ** 2, duration: .72 }, 0)
        .fromTo(sweep, { xPercent: 30 }, { xPercent: 530, ease: "power2.in", duration: .62 }, .05)
        .to(flash, { opacity: 1, scale: 1, duration: .06 }, .56)
        .call(() => {
          const rect = band.getBoundingClientRect();
          if (armed && timeline.scrollTrigger.direction > 0 && rect.top < innerHeight && rect.bottom > 0)
            document.dispatchEvent(new Event("portfolio:shing"));
          armed = false;
        }, [], .62)
        .to(flash, { opacity: 0, scale: .65, duration: .19 }, .62)
        .to(saya, { yPercent: 29, rotation: 0, duration: .22 }, .72)
        .to(saya, { xPercent: -8, ease: settle, duration: .48 }, .93)
        .to(draw, { yPercent: 0, xPercent: 0, ease: settle, duration: .48 }, .93)
        .to(stage.current, { scale: 1, ease: t => 1 - zoom(1 - settle(t)), duration: .48 }, .93);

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
