/*
  What this file does:
  The information panel at the bottom of every project window:
    - a short description,
    - the technologies used,
    - an "Open live" button and a "View code" button (only when the project has those links in content.ts),
    - live GitHub info (only when the project has a "githubRepo" in content.ts).
  Calculator and Rock Paper Scissors have no links, so they show no link buttons.

  Tailwind classes used here:
    shrink-0       = do not let this box get squeezed
    flex-wrap gap-2 = a row of items that goes to the next line when there is no space
*/

import GitHubInfo from "./GitHubInfo";
import { ExternalLinkIcon } from "../components/icons";
import { outlineButton, primaryButton } from "../components/buttonClasses";
import { content } from "../data/content";
import type { Project } from "../data/types";

interface ProjectInfoProps {
  project: Project;
}

export default function ProjectInfo({ project }: ProjectInfoProps) {
  const hasLinks = project.liveUrl !== undefined || project.codeUrl !== undefined;

  return (
    <section aria-label="About this project" className="shrink-0 border-t border-accent bg-panel p-5">
      <p className="text-muted">{project.description}</p>

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies used">
        {project.tech.map((item) => (
          <li key={item} className="border border-line px-2 py-0.5 text-sm">
            {item}
          </li>
        ))}
      </ul>

      {hasLinks && (
        <div className="mt-5 flex flex-wrap gap-3">
          {project.liveUrl !== undefined && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={primaryButton}>
              <ExternalLinkIcon className="size-5" />
              Open live
            </a>
          )}
          {project.codeUrl !== undefined && (
            <a href={project.codeUrl} target="_blank" rel="noopener noreferrer" className={outlineButton}>
              <ExternalLinkIcon className="size-5" />
              View code
            </a>
          )}
        </div>
      )}

      {project.githubRepo !== undefined && (
        <GitHubInfo username={content.github.username} repo={project.githubRepo} />
      )}
    </section>
  );
}
