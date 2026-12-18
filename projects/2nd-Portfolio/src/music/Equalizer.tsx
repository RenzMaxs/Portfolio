/*
  What this file does:
  The small animated EQUALIZER (5 bars) in the music player.
    - File mode: the bars follow the real music. An "analyser" (Web Audio API) tells us how loud each
      part of the sound is, about 60 times a second, and we change the height of each bar.
    - YouTube mode (or if the analyser is not available): the bars use a simple repeating animation.
    - Paused: the bars are low and still.
    - If the person asked their device for less motion: the bars are still (half height) while the music plays.

  Tailwind classes used here:
    h-6 w-1.5      = each bar is 1.5rem tall and 0.375rem wide
    origin-bottom  = the bar grows upward from its bottom edge
    items-end      = line the bars up at the bottom
    animate-equalizer = the repeating up-and-down animation (defined in index.css)
*/

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

const BAR_COUNT = 5;
// Each bar starts a little later and moves at a slightly different speed, so they do not move together.
const DELAYS = [0, 0.25, 0.1, 0.35, 0.18]; // seconds
const DURATIONS = [0.9, 0.7, 1.1, 0.8, 1.0]; // seconds

interface EqualizerProps {
  playing: boolean; // is the music playing?
  analyser: AnalyserNode | null; // the Web Audio analyser, or null
}

export default function Equalizer({ playing, analyser }: EqualizerProps) {
  const reducedMotion = usePrefersReducedMotion();

  // Which kind of picture do we draw now?
  //   idle   = paused, low bars       static = reduced motion, half bars
  //   live   = real music (analyser)  css    = simple animation
  const mode = !playing ? "idle" : reducedMotion ? "static" : analyser !== null ? "live" : "css";

  // Handles to the 5 real bar elements, so the "live" mode can change their height without redrawing React.
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (mode !== "live" || analyser === null) return;

    // frequencyBinCount = how many values the analyser gives (32 here). Low sounds come first.
    const data = new Uint8Array(analyser.frequencyBinCount);
    let frame = 0;

    const draw = () => {
      analyser.getByteFrequencyData(data); // fills "data" with numbers from 0 to 255

      for (let bar = 0; bar < BAR_COUNT; bar += 1) {
        // Each bar listens to its own slice of the 32 values and uses the average of that slice.
        const from = Math.floor((bar * data.length) / BAR_COUNT);
        const to = Math.floor(((bar + 1) * data.length) / BAR_COUNT);
        let sum = 0;
        for (let index = from; index < to; index += 1) sum += data[index];
        const loudness = sum / Math.max(to - from, 1) / 255; // 0 (quiet) to 1 (loud)

        const element = barRefs.current[bar];
        if (element) element.style.transform = `scaleY(${(0.15 + loudness * 0.85).toFixed(3)})`;
      }

      // Ask the browser to call draw again before the next screen redraw.
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);

    // Cleanup: stop the loop and give the bars back to React.
    return () => {
      cancelAnimationFrame(frame);
      barRefs.current.forEach((element) => {
        if (element) element.style.transform = "";
      });
    };
  }, [mode, analyser]);

  // The inline style of one bar, depending on the mode. In "live" mode the effect above sets it.
  const barStyle = (index: number): CSSProperties | undefined => {
    if (mode === "idle") return { transform: "scaleY(0.2)" };
    if (mode === "static") return { transform: "scaleY(0.55)" };
    if (mode === "css") return { animationDelay: `${DELAYS[index]}s`, animationDuration: `${DURATIONS[index]}s` };
    return undefined;
  };

  return (
    <span aria-hidden="true" className="flex h-6 items-end gap-1" data-equalizer-mode={mode}>
      {Array.from({ length: BAR_COUNT }, (_, index) => (
        <span
          key={index}
          // A "ref callback": React calls it with the real element, so we can keep it in barRefs.
          ref={(element: HTMLSpanElement | null) => {
            barRefs.current[index] = element;
          }}
          style={barStyle(index)}
          className={`h-6 w-1.5 origin-bottom bg-accent ${mode === "css" ? "animate-equalizer" : ""}`}
        />
      ))}
    </span>
  );
}
