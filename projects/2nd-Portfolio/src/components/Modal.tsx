/*
  What this file does:
  A reusable POPUP (also called a "modal"). It darkens the page and shows a box in the middle.
  The keyboard and focus behavior (Esc, Tab trap, scroll lock, giving the focus back) comes from
  useModalBehavior, so every popup on the site behaves the same way.
  We use it for the Projects, Skills and Certificates popups and for the certificate viewer.

  Tailwind classes used here:
    fixed inset-0   = cover the whole screen
    z-50            = sit above the page
    bg-black/70     = black at 70% strength
    max-h-[85dvh]   = at most 85% of the screen height
    overflow-y-auto = scroll inside the box when the content is long
    animate-modal-in = the small "pop in" animation (defined in index.css)
*/

import { useId, useRef } from "react";
import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "./icons";
import { useModalBehavior } from "../hooks/useModalBehavior";

interface ModalProps {
  open: boolean; // is the popup shown?
  title: string; // the title at the top of the popup
  onClose: () => void; // the function to call when the popup should close
  children: ReactNode; // the content inside the popup
  wide?: boolean; // true = a wider box (used for the certificate PDF)
}

export default function Modal({ open, title, onClose, children, wide = false }: ModalProps) {
  // useId makes a unique id, so the title can be linked to the dialog (for screen readers).
  const titleId = useId();

  // useRef gives us a handle to real elements on the page.
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Esc, Tab trap, scroll lock and focus handling. The close button gets the focus first.
  useModalBehavior(open, onClose, dialogRef, closeButtonRef);

  // Hooks must always run in the same order, so this "return null" comes AFTER all the hooks.
  if (!open) return null;

  // createPortal draws the popup directly inside <body>, outside our page boxes.
  // This keeps "position: fixed" working in every case.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
      // A click on the dark area (and not on the box) closes the popup.
      // "event" tells us what was clicked. event.target = the thing clicked, event.currentTarget = this dark area.
      onClick={(event: ReactMouseEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex max-h-[85dvh] w-full animate-modal-in flex-col border border-accent bg-panel shadow-glow ${
          wide ? "max-w-5xl" : "max-w-2xl"
        }`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h2 id={titleId} className="text-3xl">
            {title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="inline-flex size-11 shrink-0 items-center justify-center border border-line text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <CloseIcon className="size-6" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
