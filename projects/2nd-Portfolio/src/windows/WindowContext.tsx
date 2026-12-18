/*
  What this file does:
  The WINDOW MANAGER. It remembers which project windows are open and where they are
  (position, size, minimized or maximized, and which one is in front), and it gives every
  other component simple actions to use: openProject, closeWindow, minimizeWindow, toggleMaximize,
  focusWindow, moveWindow and dockAction.

  How a component uses it:   const { openProject } = useWindows();   then   openProject("calculator");

  Small ideas used here:
    - A "context" is a shared box. Any component inside <WindowProvider> can read it,
      so the project cards and the windows do not have to pass things to each other by hand.
    - Windows are drawn in the order they were opened. Which one is in front is decided only by
      the "z" number (a bigger number is in front), so the browser never has to move a window around
      in the page (moving a window with an iframe inside would reload the iframe).
    - On small screens (phones) windows open maximized, because dragging little windows on a phone is awkward.
*/

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { content } from "../data/content";
import type { Project, ProjectKind } from "../data/types";

export interface WindowState {
  id: string; // the same as the project id, for example "calculator"
  x: number; // distance from the left edge of the screen, in pixels
  y: number; // distance from the top edge of the screen, in pixels
  width: number;
  height: number;
  minimized: boolean;
  maximized: boolean;
  z: number; // bigger number = in front
}

interface WindowsContextValue {
  windows: readonly WindowState[];
  openProject: (projectId: string) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  toggleMaximize: (id: string) => void;
  focusWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  dockAction: (id: string) => void;
}

// The size each kind of project window starts with (in pixels).
const DEFAULT_SIZE: Record<ProjectKind, { width: number; height: number }> = {
  calculator: { width: 380, height: 640 },
  "rock-paper-scissors": { width: 560, height: 660 },
  iframe: { width: 980, height: 700 },
};

export const DOCK_HEIGHT = 48; // the height of the taskbar at the bottom
const MARGIN = 12; // keep this much space around a new window
// How much of a window must stay on the screen, so you can always grab its title bar and drag it back.
// On the left we keep more, because the three buttons sit at the right end of the title bar:
// 220px shows the buttons AND a free part of the bar to grab.
const MIN_VISIBLE_LEFT = 220;
const MIN_VISIBLE_RIGHT = 120;
const TITLE_BAR_HEIGHT = 48;
const SMALL_SCREEN = 640; // below this width, windows open maximized

// Keep the window reachable: its title bar can never be dragged out of sight.
function clampPosition(x: number, y: number, width: number): { x: number; y: number } {
  const maxX = Math.max(0, window.innerWidth - MIN_VISIBLE_RIGHT);
  const minX = MIN_VISIBLE_LEFT - width; // a window may stick out to the left, but not completely
  const maxY = Math.max(0, window.innerHeight - DOCK_HEIGHT - TITLE_BAR_HEIGHT);
  return {
    x: Math.min(Math.max(x, minX), maxX),
    y: Math.min(Math.max(y, 0), maxY),
  };
}

// A window can never be bigger than the screen.
function fitSize(width: number, height: number): { width: number; height: number } {
  return {
    width: Math.max(280, Math.min(width, window.innerWidth - MARGIN * 2)),
    height: Math.max(240, Math.min(height, window.innerHeight - DOCK_HEIGHT - MARGIN * 2)),
  };
}

// Make the state of a new window. "index" is how many windows are already open (each new one moves down and right a little).
function createWindow(project: Project, index: number, z: number): WindowState {
  const base = DEFAULT_SIZE[project.kind];
  const { width, height } = fitSize(base.width, base.height);
  const offset = (index % 6) * 28;

  const centeredX = Math.round((window.innerWidth - width) / 2) + offset;
  const centeredY = Math.round((window.innerHeight - DOCK_HEIGHT - height) / 2) + offset;
  const { x, y } = clampPosition(centeredX, Math.max(centeredY, MARGIN), width);

  return {
    id: project.id,
    x,
    y,
    width,
    height,
    minimized: false,
    maximized: window.innerWidth < SMALL_SCREEN,
    z,
  };
}

const WindowsContext = createContext<WindowsContextValue | null>(null);

export function WindowProvider({ children }: { children: ReactNode }) {
  const [windows, setWindows] = useState<WindowState[]>([]);

  // useRef keeps a value between redraws without causing a redraw.
  const zCounter = useRef(0); // the biggest z given so far
  const openers = useRef(new Map<string, HTMLElement | null>()); // who opened each window (to give the focus back)

  // After the page is redrawn, move the keyboard focus to the element with this id.
  const focusLater = useCallback((elementId: string) => {
    window.setTimeout(() => document.getElementById(elementId)?.focus(), 0);
  }, []);

  const openProject = useCallback((projectId: string) => {
    const project = content.projects.find((item) => item.id === projectId);
    if (project === undefined) return;

    openers.current.set(projectId, document.activeElement as HTMLElement | null);
    zCounter.current += 1;
    const z = zCounter.current;

    setWindows((current) => {
      // Already open? Then bring it back to the front (and out of the dock if it was minimized).
      if (current.some((item) => item.id === projectId)) {
        return current.map((item) => (item.id === projectId ? { ...item, minimized: false, z } : item));
      }
      return [...current, createWindow(project, current.length, z)];
    });
  }, []);

  const closeWindow = useCallback((id: string) => {
    setWindows((current) => current.filter((item) => item.id !== id));

    // Give the focus back to the button or card that opened the window.
    const opener = openers.current.get(id);
    openers.current.delete(id);
    window.setTimeout(() => {
      if (opener && opener.isConnected) opener.focus();
    }, 0);
  }, []);

  const minimizeWindow = useCallback(
    (id: string) => {
      setWindows((current) => current.map((item) => (item.id === id ? { ...item, minimized: true } : item)));
      focusLater(`dock-${id}`); // the window is hidden now, so the focus goes to its button in the dock
    },
    [focusLater],
  );

  const toggleMaximize = useCallback((id: string) => {
    setWindows((current) => current.map((item) => (item.id === id ? { ...item, maximized: !item.maximized } : item)));
  }, []);

  const focusWindow = useCallback((id: string) => {
    zCounter.current += 1;
    const z = zCounter.current;
    setWindows((current) => {
      const target = current.find((item) => item.id === id);
      if (target === undefined) return current;

      // Already in front? Do nothing, so we do not redraw for no reason.
      const visible = current.filter((item) => !item.minimized);
      const topZ = visible.length === 0 ? -1 : Math.max(...visible.map((item) => item.z));
      if (!target.minimized && target.z === topZ) return current;

      return current.map((item) => (item.id === id ? { ...item, z } : item));
    });
  }, []);

  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const next = clampPosition(x, y, item.width);
        return next.x === item.x && next.y === item.y ? item : { ...item, ...next };
      }),
    );
  }, []);

  // A click on a window's button in the dock:
  //   minimized -> bring it back, in front.   in front -> minimize it.   behind another window -> bring it to the front.
  const dockAction = useCallback(
    (id: string) => {
      const target = windows.find((item) => item.id === id);
      if (target === undefined) return;

      const visible = windows.filter((item) => !item.minimized);
      const topZ = visible.length === 0 ? -1 : Math.max(...visible.map((item) => item.z));

      if (target.minimized) {
        zCounter.current += 1;
        const z = zCounter.current;
        setWindows((current) => current.map((item) => (item.id === id ? { ...item, minimized: false, z } : item)));
      } else if (target.z === topZ) {
        minimizeWindow(id);
      } else {
        focusWindow(id);
        focusLater(`window-${id}`);
      }
    },
    [windows, minimizeWindow, focusWindow, focusLater],
  );

  // When the browser window changes size, keep every window on the screen.
  useEffect(() => {
    const handleResize = () => {
      setWindows((current) =>
        current.map((item) => {
          const size = fitSize(item.width, item.height);
          const position = clampPosition(item.x, item.y, size.width);
          return { ...item, ...size, ...position };
        }),
      );
    };

    window.addEventListener("resize", handleResize);
    // Cleanup: stop listening when the provider goes away.
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // useMemo keeps the same object until something inside it changes.
  const value = useMemo<WindowsContextValue>(
    () => ({ windows, openProject, closeWindow, minimizeWindow, toggleMaximize, focusWindow, moveWindow, dockAction }),
    [windows, openProject, closeWindow, minimizeWindow, toggleMaximize, focusWindow, moveWindow, dockAction],
  );

  return <WindowsContext.Provider value={value}>{children}</WindowsContext.Provider>;
}

// The hook the other components use.
export function useWindows(): WindowsContextValue {
  const value = useContext(WindowsContext);
  if (value === null) {
    throw new Error("useWindows must be used inside <WindowProvider>.");
  }
  return value;
}
