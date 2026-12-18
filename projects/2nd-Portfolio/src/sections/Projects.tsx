/*
  What this file does:
  The PROJECTS section: a title and the project cards (ProjectsGrid).
  Click a card and the project opens in its own window that you can drag, minimize, maximize and close.
  The projects are in content.ts (projects).
*/

import ProjectsGrid from "../components/ProjectsGrid";
import Reveal from "../components/Reveal";

export default function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="scroll-mt-20 border-t border-line px-6 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 id="projects-title" className="text-5xl sm:text-6xl">
            Projects
          </h2>
          <p className="mt-3 max-w-xl text-muted">
            Click a project to open it in its own window. You can drag a window around, minimize it, make it bigger, or
            close it.
          </p>
        </Reveal>

        <Reveal delayMs={150} className="mt-10">
          <ProjectsGrid />
        </Reveal>
      </div>
    </section>
  );
}
