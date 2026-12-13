// Adapted from Dillion Verma’s Marquee in the 21st registry.
// https://21st.dev/@dillionverma/components/marquee
import { Fragment, useEffect, useRef } from "react";
import { gsap } from "../gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function InterestMarquee({ interests }) {
  const track = useRef(null);
  useEffect(() => {
    const strip = track.current;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      let offset = 0, speed = 42, direction = 1, boost = 0;
      const setX = gsap.quickSetter(strip, "xPercent");
      const wrap = gsap.utils.wrap(-50, 0);
      let width = strip.offsetWidth;
      const resize = new ResizeObserver(() => { width = strip.offsetWidth; });
      resize.observe(strip);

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
        setX(0);
      };
    });
    return () => media.revert();
  }, []);

  return (
    <div className="marquee-track" ref={track}>
      {[false, true].map(duplicate => (
        <div key={String(duplicate)} className="marquee-set" aria-hidden={duplicate || undefined}>
          {interests.map(({ label, dialog }) => (
            <Fragment key={label}>
              {dialog ? (
                <button type="button" aria-controls={dialog}
                  aria-haspopup="dialog" tabIndex={duplicate ? -1 : 0}>{label}</button>
              ) : <span>{label}</span>}
              <i aria-hidden="true">✳</i>
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}
