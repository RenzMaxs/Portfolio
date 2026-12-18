/*
  What this file does:
  The shared behavior of every popup on the site (Modal.tsx for info popups and the certificate viewer,
  and Lightbox.tsx for photos). When a popup opens, this hook:
    - moves the keyboard focus into the popup,
    - keeps the Tab key inside the popup,
    - closes the popup when Esc is pressed,
    - stops the page behind from scrolling,
    - and, when the popup closes, gives the focus back to what had it before.

  If a popup opens ON TOP of another popup (for example the certificate viewer on top of the Certificates popup),
  only the top popup reacts to the keyboard. The list "modalStack" below remembers which popups are open.
*/

import { useEffect, useId, useRef } from "react";
import type { RefObject } from "react";

// A list (a "stack") of the popups that are open now. The last one is the top one.
// It lives outside the hook, so every popup shares the same list.
const modalStack: string[] = [];

// Things the keyboard can reach with the Tab key.
const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function useModalBehavior(
  open: boolean, // is the popup shown?
  onClose: () => void, // what to call when the popup must close
  dialogRef: RefObject<HTMLElement | null>, // the popup box (used to keep Tab inside it)
  initialFocusRef: RefObject<HTMLElement | null>, // the element that gets the focus first
): void {
  // useId gives this popup its own unique name for the stack.
  const id = useId();

  // We keep the newest onClose in a ref. This way the effect below does not restart
  // every time the parent draws again (a restart would move the focus around).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // This effect runs when the popup opens. Its cleanup runs when the popup closes.
  useEffect(() => {
    if (!open) return;

    modalStack.push(id);

    // Remember who had the focus, so we can give it back later.
    const previouslyFocused = document.activeElement as HTMLElement | null;
    initialFocusRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      // If another popup is on top of this one, let that one handle the keys.
      if (modalStack[modalStack.length - 1] !== id) return;

      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      // Keep Tab inside the popup: from the last item go back to the first, and the reverse with Shift + Tab.
      const dialog = dialogRef.current;
      if (dialog === null) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    // Stop the page behind from scrolling.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // CLEANUP: undo everything we did when the popup closes.
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      const position = modalStack.lastIndexOf(id);
      if (position !== -1) modalStack.splice(position, 1);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open, id, dialogRef, initialFocusRef]);
}
