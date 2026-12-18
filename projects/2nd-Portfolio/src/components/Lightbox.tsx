/*
  What this file does:
  The LIGHTBOX: a big photo viewer that opens when you click a photo in the gallery.
    - Left and right arrow keys (or the arrow buttons) show the previous and next photo.
      After the last photo it goes back to the first one.
    - Esc, the close button, or a click on the dark area closes it.
    - The focus stays inside, and goes back to the photo you clicked when it closes
      (all of that comes from useModalBehavior).
  The photos and the number of the open photo come from the gallery that uses it.

  Tailwind classes used here:
    fixed inset-0 z-50 = cover the whole screen, above the page
    bg-black/90        = black at 90% strength (the lightbox is dark in both themes)
    max-h-[65dvh]      = the photo is at most 65% as tall as the screen
    object-contain     = show the whole picture, never crop it
    min-w-0 flex-1     = this box takes the free space between the two arrow buttons
*/

import { useEffect, useRef } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import SafeImage from "./SafeImage";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./icons";
import type { GalleryPhoto } from "../data/types";
import { useModalBehavior } from "../hooks/useModalBehavior";
import { isPlaceholder } from "../lib/isPlaceholder";

interface LightboxProps {
  photos: GalleryPhoto[];
  index: number | null; // which photo is open (0 is the first), or null for closed
  label: string; // the name of the gallery, for example "Landscape Photography"
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

// The small round-ish buttons of the lightbox.
const lightboxButton =
  "inline-flex size-12 shrink-0 items-center justify-center border border-white/50 text-white transition-colors hover:border-white hover:bg-white/10";

export default function Lightbox({ photos, index, label, onIndexChange, onClose }: LightboxProps) {
  const open = index !== null && index >= 0 && index < photos.length;

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Esc, Tab trap, scroll lock and giving the focus back.
  useModalBehavior(open, onClose, dialogRef, closeButtonRef);

  // The arrow keys. The effect starts again every time the photo number changes,
  // so the function always knows which photo is open.
  useEffect(() => {
    if (!open || index === null) return;

    const count = photos.length;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onIndexChange((index + 1) % count); // "%" (remainder) makes the number go back to 0 after the last photo
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        onIndexChange((index - 1 + count) % count);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    // Cleanup: remove the listener before the next one is added.
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, index, photos.length, onIndexChange]);

  if (!open || index === null) return null;

  const photo = photos[index];
  const count = photos.length;
  const hasMany = count > 1;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${label}, photo ${index + 1} of ${count}`}
      className="fixed inset-0 z-50 flex animate-modal-in flex-col items-center justify-center gap-4 bg-black/90 p-4 text-white sm:p-8"
      // A click on the dark area (and not on the photo or the buttons) closes the viewer.
      onClick={(event: ReactMouseEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex w-full max-w-5xl items-center justify-between gap-4">
        <p className="font-display text-2xl tracking-wider uppercase">
          {label}: {index + 1} / {count}
        </p>
        <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Close photo viewer" className={lightboxButton}>
          <CloseIcon className="size-6" />
        </button>
      </div>

      <div className="flex w-full max-w-5xl items-center justify-center gap-2 sm:gap-4">
        {hasMany && (
          <button
            type="button"
            onClick={() => onIndexChange((index - 1 + count) % count)}
            aria-label="Previous photo"
            className={lightboxButton}
          >
            <ChevronLeftIcon className="size-6" />
          </button>
        )}

        <div className="flex min-w-0 flex-1 justify-center">
          <SafeImage
            src={photo.src}
            alt={photo.alt}
            loading="eager"
            className="max-h-[65dvh] max-w-full object-contain"
          />
        </div>

        {hasMany && (
          <button
            type="button"
            onClick={() => onIndexChange((index + 1) % count)}
            aria-label="Next photo"
            className={lightboxButton}
          >
            <ChevronRightIcon className="size-6" />
          </button>
        )}
      </div>

      <p className={`max-w-3xl text-center text-lg ${isPlaceholder(photo.caption) ? "text-white/60 italic" : ""}`}>
        {photo.caption}
      </p>
    </div>,
    document.body,
  );
}
