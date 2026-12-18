/*
  What this file does:
  The SKILLS section: a title and the skill cards (SkillsGrid).
  The skills and their levels are in content.ts (skills). Change "level" there (0 to 10).
*/

import Reveal from "../components/Reveal";
import SkillsGrid from "../components/SkillsGrid";

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="scroll-mt-20 border-t border-line px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 id="skills-title" className="text-5xl sm:text-6xl">
            Skills
          </h2>
          <p className="mt-3 max-w-xl text-muted">My level in each skill, from 0 to 10.</p>
        </Reveal>

        <Reveal delayMs={150} className="mt-10">
          <SkillsGrid />
        </Reveal>
      </div>
    </section>
  );
}
