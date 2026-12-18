/*
  What this file does:
  The inside of a project window. It picks the right app for the project and puts the info panel under it:
    kind "calculator"          -> CalculatorApp
    kind "rock-paper-scissors" -> RockPaperScissorsApp
    kind "iframe"              -> IframeApp (a website shown inside the window, for example QUINTET)
  The "kind" of each project is set in content.ts.

  Tailwind classes used here:
    flex min-h-full flex-col = a column that is at least as tall as the window
    flex-1                   = this box takes the free height (so the website frame grows when the window is big)
*/

import ProjectInfo from "./ProjectInfo";
import type { Project } from "../data/types";
import CalculatorApp from "../projects/CalculatorApp";
import IframeApp from "../projects/IframeApp";
import RockPaperScissorsApp from "../projects/RockPaperScissorsApp";

interface ProjectWindowContentProps {
  project: Project;
}

export default function ProjectWindowContent({ project }: ProjectWindowContentProps) {
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1">
        {project.kind === "calculator" && <CalculatorApp />}
        {project.kind === "rock-paper-scissors" && <RockPaperScissorsApp />}
        {project.kind === "iframe" &&
          (project.liveUrl !== undefined ? (
            <IframeApp url={project.liveUrl} title={`${project.title} website`} />
          ) : (
            <p className="p-5 text-muted">This project has no link yet. Add "liveUrl" in src/data/content.ts.</p>
          ))}
      </div>

      <ProjectInfo project={project} />
    </div>
  );
}
