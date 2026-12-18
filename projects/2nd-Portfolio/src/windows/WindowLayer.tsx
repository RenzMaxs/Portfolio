/*
  What this file does:
  Draws every open window and the taskbar. It sits once at the end of the page (in App.tsx).
  The windows are drawn in the order they were opened. Which one is in front is set only by
  z-index, so no window is ever moved in the page (that keeps websites inside iframes from reloading).
  A minimized window is only hidden, not removed, so the calculator keeps its numbers
  and the website keeps its place while it waits in the taskbar.
*/

import ProjectWindowContent from "./ProjectWindowContent";
import AppWindow from "./AppWindow";
import WindowDock from "./WindowDock";
import { useWindows } from "./WindowContext";
import { content } from "../data/content";

export default function WindowLayer() {
  const { windows } = useWindows();

  // A copy of the list, sorted from back to front. [...windows] makes the copy (sort would change the original).
  const backToFront = [...windows].sort((a, b) => a.z - b.z);

  return (
    <>
      {windows.map((state) => {
        const project = content.projects.find((item) => item.id === state.id);
        if (project === undefined) return null;

        // rank = the place of this window in the back-to-front list. It becomes part of the z-index.
        const rank = backToFront.findIndex((item) => item.id === state.id);

        return (
          <AppWindow key={state.id} state={state} title={project.title} rank={rank}>
            <ProjectWindowContent project={project} />
          </AppWindow>
        );
      })}

      <WindowDock />
    </>
  );
}
