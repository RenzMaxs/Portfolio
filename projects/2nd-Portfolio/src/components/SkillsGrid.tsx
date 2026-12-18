/*
  What this file does:
  The SKILL CARDS (Communication, Programming, Leadership, Gaming), in gym style:
  an icon, the skill name, a "LEVEL" label and a bar made of 10 plates.
  The levels come from content.ts (skills > level, a number from 0 to 10). You set them, nothing is invented.
  The plates light up one by one when the card comes into view (not if the person wants less motion).
  This grid is used in the Skills section and in the Skills popup.

  Tailwind classes used here:
    group                  = lets children react when the card is hovered
    group-hover:-rotate-6  = when the card is hovered, turn this child a little
    place-items-center     = center the content inside a grid box
    -skew-x-12             = slant the box to the left (gives the plates a sporty shape)
    flex-1                 = share the free width equally (10 plates of the same width)
    gap-1.5                = a small space between the plates
*/

import SkillIcon from "./SkillIcon";
import { content } from "../data/content";
import type { Skill } from "../data/types";
import { useInView } from "../hooks/useInView";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

const MAX_LEVEL = 10;

function SkillCard({ skill }: { skill: Skill }) {
  // Keep the level between 0 and 10, as a whole number, even if a wrong number is typed in content.ts.
  const level = Math.min(Math.max(Math.round(skill.level), 0), MAX_LEVEL);

  const { ref, inView } = useInView<HTMLDivElement>({ once: true, threshold: 0.6 });
  const reducedMotion = usePrefersReducedMotion();
  const lit = inView || reducedMotion;

  return (
    <li className="group rounded-none rounded-br-3xl border border-line bg-panel p-5 transition duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-glow">
      <div className="flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center border border-accent text-accent transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
          <SkillIcon icon={skill.icon} className="size-8" />
        </span>
        <div>
          <h3 className="text-3xl leading-none">{skill.name}</h3>
          <p className="mt-1 font-display text-xl tracking-wider text-accent uppercase">
            Level {level} / {MAX_LEVEL}
          </p>
        </div>
      </div>

      {/* The bar is only a picture of the level. The text above already says it. */}
      <div ref={ref} className="mt-5 flex gap-1.5" aria-hidden="true">
        {/* Array.from makes a list of 10 items. Plate number "index" is lit when index is below the level. */}
        {Array.from({ length: MAX_LEVEL }, (_, index) => (
          <span
            key={index}
            style={{ transitionDelay: `${index * 70}ms` }}
            className={`h-3 flex-1 -skew-x-12 transition-colors duration-300 ${
              lit && index < level ? "bg-accent" : "bg-line"
            }`}
          />
        ))}
      </div>
    </li>
  );
}

export default function SkillsGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {content.skills.map((skill) => (
        <SkillCard key={skill.id} skill={skill} />
      ))}
    </ul>
  );
}
