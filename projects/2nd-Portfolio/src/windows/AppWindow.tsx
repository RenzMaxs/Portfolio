/*
  What this file does:
  ONE app window, like a window on a desktop computer:
    - a title bar you can DRAG with the mouse or a finger (double-click it to maximize or restore),
    - three buttons: Minimize (it goes to the taskbar at the bottom), Maximize / Restore, and Close,
    - clicking anywhere on the window brings it to the front,
    - keyboard: Esc closes the window, and Alt + arrow keys move it.
  The window itself does not know what is inside. The content (calculator, game, website) is passed in as "children".
  Where the window is, and what it does, is kept by the window manager (WindowContext.tsx).

  How dragging works (Pointer Events, built into the browser, they work for mouse, touch and pen):
    pointer down on the title bar  -> remember where the pointer and the window were
    pointer move                   -> move the window by how far the pointer moved
    pointer up                     -> stop
  "setPointerCapture" makes the title bar keep receiving the moves even when the pointer goes over
  an iframe or outside the window, so the drag never gets stuck.

  Tailwind classes used here:
    fixed                  = the window stays in place on the screen while the page scrolls
    touch-none             = the browser does not scroll the page while a finger drags the title bar
    select-none            = the text is not selected while dragging
    cursor-grab            = the mouse shows an open hand on the title bar
    truncate               = a long title is cut with "..." instead of breaking
    hidden                 = the window is not drawn at all (this is how "minimized" works)
    animate-modal-in       = the small "pop in" animation (defined in index.css)
*/

import { useEffect, useId, useRef } from "react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { CloseIcon, DumbbellIcon, MaximizeIcon, MinusIcon, RestoreIcon } from "../components/icons";
import { DOCK_HEIGHT, useWindows } from "./WindowContext";
import type { WindowState } from "./WindowContext";

interface AppWindowProps {
  state: WindowState; // where the window is (from the window manager)
  title: string; // the text in the title bar
  rank: number; // 0 for the window furthest back, 1 for the next one, and so on (used for z-index)
  children: ReactNode; // what is inside the window
}

// What we remember while the title bar is being dragged.
interface DragInfo {
  pointerX: number;
  pointerY: number;
  windowX: number;
  windowY: number;
}

// The small square buttons in the title bar.
function WindowButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex size-9 items-center justify-center border border-line text-ink transition-colors hover:border-accent hover:text-accent"
    >
      {children}
    </button>
  );
}

export default function AppWindow({ state, title, rank, children }: AppWindowProps) {
  const { closeWindow, minimizeWindow, toggleMaximize, focusWindow, moveWindow } = useWindows();
  const { id, x, y, width, height, minimized, maximized } = state;

  const titleId = useId();
  const windowRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragInfo | null>(null);

  // Put the keyboard focus on the window when it opens and when it comes back from the dock.
  useEffect(() => {
    if (!minimized) windowRef.current?.focus();
  }, [minimized]);

  // ---- Dragging --------------------------------------------------------------------------------

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    // A click on one of the buttons is not the start of a drag.
    if ((event.target as HTMLElement).closest("button") !== null) return;
    // Only the main mouse button drags. A maximized window cannot be dragged.
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (maximized) return;

    dragRef.current = { pointerX: event.clientX, pointerY: event.clientY, windowX: x, windowY: y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag === null) return;
    moveWindow(id, drag.windowX + (event.clientX - drag.pointerX), drag.windowY + (event.clientY - drag.pointerY));
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  // ---- Keyboard --------------------------------------------------------------------------------

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closeWindow(id);
      return;
    }

    // Alt + an arrow key moves the window by 24 pixels.
    if (event.altKey && !maximized && event.key.startsWith("Arrow")) {
      event.preventDefault();
      const step = 24;
      const moveX = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
      const moveY = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
      moveWindow(id, x + moveX, y + moveY);
    }
  };

  // ---- Where the window is drawn ---------------------------------------------------------------

  // Maximized: it fills the screen, except the taskbar at the bottom. Otherwise it sits at its own place.
  const geometry = maximized
    ? { left: 0, top: 0, width: "100%", height: `calc(100dvh - ${DOCK_HEIGHT}px)` }
    : { left: x, top: y, width, height };

  return (
    <div
      id={`window-${id}`}
      ref={windowRef}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      // A press anywhere on the window brings it to the front.
      onPointerDown={() => focusWindow(id)}
      // z-index 41 and up: above the navbar (40), below the popups (50).
      style={{ ...geometry, zIndex: 41 + rank }}
      // "hidden" and "flex" both set the display, so we pick ONE of them (never both at the same time).
      className={`fixed animate-modal-in flex-col overflow-hidden border border-accent bg-panel shadow-glow ${
        minimized ? "hidden" : "flex"
      }`}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={(event: ReactMouseEvent<HTMLDivElement>) => {
          // A double-click on the title bar (but not on a button) maximizes or restores the window.
          if ((event.target as HTMLElement).closest("button") === null) toggleMaximize(id);
        }}
        className={`flex h-12 shrink-0 touch-none items-center justify-between gap-3 border-b border-line bg-surface px-3 select-none ${
          maximized ? "" : "cursor-grab active:cursor-grabbing"
        }`}
      >
        <span
          className="flex min-w-0 items-center gap-2"
          title="Drag to move. Double-click to maximize. Alt and the arrow keys also move the window."
        >
          <DumbbellIcon className="size-5 shrink-0 text-accent" />
          <span id={titleId} className="truncate font-display text-2xl tracking-wider uppercase">
            {title}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1">
          <WindowButton label="Minimize window" onClick={() => minimizeWindow(id)}>
            <MinusIcon className="size-5" />
          </WindowButton>
          <WindowButton label={maximized ? "Restore window" : "Maximize window"} onClick={() => toggleMaximize(id)}>
            {maximized ? <RestoreIcon className="size-5" /> : <MaximizeIcon className="size-5" />}
          </WindowButton>
          <WindowButton label="Close window" onClick={() => closeWindow(id)}>
            <CloseIcon className="size-5" />
          </WindowButton>
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
