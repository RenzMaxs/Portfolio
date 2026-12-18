/*
  What this file does:
  The PROJECT CARDS (Calculator, Rock Paper Scissors, QUINTET). Clicking a card opens that project
  in its own draggable window (the window manager is in windows/WindowContext.tsx).
  The projects come from content.ts (projects). It is used in the Projects section and in the Projects popup.
  Inside the popup we close the popup first ("onBeforeOpen"), so the window is not hidden behind it.

  Tailwind classes used here:
    md:grid-cols-3 = three columns from the "md" screen size up
    h-full         = as tall as the grid row, so the three cards have the same height
    mt-auto        = push this line to the bottom of the card
    group-hover:scale-110 = when the card is hovered, make this child a little bigger
*/

import { WindowIcon } from "./icons";
import { content } from "../data/content";
import { useWindows } from "../windows/WindowContext";

interface ProjectsGridProps {
  // Called just before the window opens (the popup uses it to close itself).
  onBeforeOpen?: () => void;
  // true = always one column (for the narrow popup)
  compact?: boolean;
}

export default function ProjectsGrid({ onBeforeOpen, compact = false }: ProjectsGridProps) {
  const { openProject } = useWindows();

  return (
    <ul className={`grid gap-4 ${compact ? "grid-cols-1" : "md:grid-cols-3"}`}>
      {content.projects.map((project) => (
        <li key={project.id}>
          <button
            type="button"
            onClick={() => {
              onBeforeOpen?.();
              openProject(project.id);
            }}
            aria-label={`${project.title}. Click to open it in a window.`}
            className="group flex h-full w-full flex-col rounded-none rounded-br-3xl border border-t-4 border-line border-t-accent bg-panel p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-glow"
          >
            <span aria-hidden="true" className="flex items-center gap-3 text-accent">
              <WindowIcon className="size-7 shrink-0 transition-transform duration-300 group-hover:scale-110" />
              <span className="font-display text-3xl leading-none text-ink">{project.title}</span>
            </span>
            <span aria-hidden="true" className="mt-3 block text-muted">
              {project.description}
            </span>
            <span aria-hidden="true" className="mt-4 flex flex-wrap gap-2">
              {project.tech.map((item) => (
                <span key={item} className="border border-line px-2 py-0.5 text-sm">
                  {item}
                </span>
              ))}
            </span>
            <span
              aria-hidden="true"
              className="mt-auto pt-4 font-display text-lg tracking-wider text-accent uppercase"
            >
              Click to open
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
