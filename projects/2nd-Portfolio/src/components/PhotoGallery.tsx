/*
  What this file does:
  The PHOTO GALLERY of a hobby: the photos are laid out in columns of different heights (a "masonry" look).
  - Photos load lazily: the browser loads a photo only when it gets close to the screen.
  - Clicking a photo opens the Lightbox (big viewer with arrow keys).
  The list of photos, with a caption and an alt text for each one, comes from content.ts
  (hobbies > photos). To add or remove a picture, edit that list.

  Tailwind classes used here:
    columns-2 sm:columns-3 = flow the items into 2 columns (3 from the "sm" size up)
    break-inside-avoid     = never split one photo between two columns
    mb-3                   = a small space under each photo
    group-hover:scale-105  = when the photo is hovered, zoom it a little
    overflow-hidden        = the zoomed photo stays inside its frame
*/

import { useCallback, useState } from "react";
import Lightbox from "./Lightbox";
import SafeImage from "./SafeImage";
import type { GalleryPhoto } from "../data/types";
import { isPlaceholder } from "../lib/isPlaceholder";

interface PhotoGalleryProps {
  photos: GalleryPhoto[];
  label: string; // the name of the hobby, for example "Gym Workout"
}

export default function PhotoGallery({ photos, label }: PhotoGalleryProps) {
  // Which photo is open in the lightbox? null means none.
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeLightbox = useCallback(() => setOpenIndex(null), []);

  if (photos.length === 0) {
    return <p className="text-muted">No photos yet. Add them in src/data/content.ts (hobbies).</p>;
  }

  return (
    <>
      <ul className="columns-2 gap-3 sm:columns-3" aria-label={`${label} photos`}>
        {photos.map((photo, index) => (
          <li key={`${photo.src}-${index}`} className="mb-3 break-inside-avoid">
            <figure>
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                aria-label={`Open photo ${index + 1} of ${photos.length}: ${photo.alt}`}
                className="group block w-full overflow-hidden border border-line transition duration-300 hover:border-accent hover:shadow-glow"
              >
                <SafeImage
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="block h-auto w-full transition-transform duration-500 group-hover:scale-105"
                />
              </button>
              <figcaption className={`mt-1 text-sm ${isPlaceholder(photo.caption) ? "text-muted italic" : "text-ink"}`}>
                {photo.caption}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <Lightbox photos={photos} index={openIndex} label={label} onIndexChange={setOpenIndex} onClose={closeLightbox} />
    </>
  );
}
