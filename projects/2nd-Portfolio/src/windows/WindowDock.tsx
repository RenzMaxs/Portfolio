/*
  What this file does:
  The TASKBAR at the bottom of the screen. It shows one button for every open window, like on a desktop.
    - click the button of a minimized window: it comes back in front,
    - click the button of the window in front: it is minimized,
    - click the button of a window that is behind another one: it moves to the front.
  It only appears while at least one window is open. It also adds an empty space at the end of the page,
  so the taskbar never covers the footer.

  Tailwind classes used here:
    fixed inset-x-0 bottom-0 = stick to the bottom of the screen, from the left edge to the right edge
    z-[46]                   = above the windows (41 to 45), below the popups (50)
    overflow-x-auto          = if there are many buttons, the bar can scroll sideways
    bg-surface/95            = the page color at 95% strength
    h-12                     = height of 3rem (48px, the same as DOCK_HEIGHT)
*/

import { content } from "../data/content";
import { useWindows } from "./WindowContext";

export default function WindowDock() {
  const { windows, dockAction } = useWindows();

  // Nothing is open, so there is nothing to show.
  if (windows.length === 0) return null;

  // The window that is in front: the one with the biggest z among the windows that are not minimized.
  const visible = windows.filter((item) => !item.minimized);
  const topZ = visible.length === 0 ? -1 : Math.max(...visible.map((item) => item.z));

  return (
    <>
      {/* An empty box as tall as the taskbar, so the end of the page stays reachable. */}
      <div aria-hidden="true" className="h-12" />

      <nav
        aria-label="Open windows"
        className="fixed inset-x-0 bottom-0 z-[46] flex h-12 items-center gap-2 overflow-x-auto border-t border-accent bg-surface/95 px-3 backdrop-blur"
      >
        {windows.map((item) => {
          const project = content.projects.find((candidate) => candidate.id === item.id);
          const isFront = !item.minimized && item.z === topZ;

          return (
            <button
              key={item.id}
              id={`dock-${item.id}`}
              type="button"
              onClick={() => dockAction(item.id)}
              // aria-pressed tells screen readers if this window is the one in front.
              aria-pressed={isFront}
              className={`shrink-0 border px-4 py-1 font-display text-xl tracking-wider uppercase transition-colors ${
                isFront
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-line text-ink hover:border-accent hover:text-accent"
              }`}
            >
              {project === undefined ? item.id : project.title}
              {item.minimized && <span className="sr-only"> (minimized)</span>}
            </button>
          );
        })}
      </nav>
    </>
  );
}
