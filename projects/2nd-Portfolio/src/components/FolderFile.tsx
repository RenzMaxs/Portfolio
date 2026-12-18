/*
  What this file does:
  A reusable "FILE" card: a folder with a paper clip on its side.
  - Closed: you see the folder. Click it and the paper unfolds out of the folder.
  - Open: the content (children) shows on the paper. Click again to close.
  We use it for the About Me file and for the two Hobbies files, so they all look and work the same.
  Only people who did not ask for less motion see the unfold animation (the rule is in index.css).

  Tailwind classes used here:
    absolute -left-2 top-14 = place the paper clip on the left side, over the edge of the folder
    -rotate-12              = turn it a little to the left
    pointer-events-none     = clicks go through it
    grid grid-rows-[0fr] / grid-rows-[1fr] = a box whose height is 0 or its full content (animated smoothly)
    overflow-hidden         = hide whatever sticks out of the box
    origin-top              = turn around the top edge (like a page hinged at the top)
    invisible               = hidden, and it cannot be reached with the keyboard
*/

import { useState } from "react";
import type { ReactNode } from "react";
import { ChevronDownIcon, PaperclipIcon } from "./icons";

interface FolderFileProps {
  id: string; // a short unique name, for example "about". It links the button to the paper (for screen readers).
  tab: string; // the text on the folder tab, for example "File 01"
  title: string; // the big title on the folder
  children: ReactNode; // what is written on the paper
}

export default function FolderFile({ id, tab, title, children }: FolderFileProps) {
  // Is the file open? It starts closed.
  const [open, setOpen] = useState(false);
  const paperId = `${id}-paper`;

  return (
    <div className="relative w-full">
      {/* The paper clip, on the left side of the file. It is only decoration. */}
      <PaperclipIcon className="pointer-events-none absolute -left-2 top-14 z-10 size-14 -rotate-12 text-accent drop-shadow-md sm:-left-5 sm:size-16" />

      {/* The folder tab */}
      <div className="ml-10 inline-block rounded-t-lg border border-b-0 border-accent bg-panel px-4 py-1 font-display text-lg tracking-wider text-accent uppercase">
        {tab}
      </div>

      {/* The folder body */}
      <div
        className={`rounded-none rounded-br-3xl border border-accent bg-panel transition-shadow duration-500 ${
          open ? "shadow-glow" : ""
        }`}
      >
        {/* This button opens and closes the file. aria-expanded tells screen readers which state it is in. */}
        <button
          type="button"
          onClick={() => setOpen((isOpen) => !isOpen)}
          aria-expanded={open}
          aria-controls={paperId}
          className="flex min-h-40 w-full items-end justify-between gap-4 p-6 pl-12 text-left transition-colors hover:bg-accent/10 sm:p-8 sm:pl-14"
        >
          <span>
            <span className="block font-display text-4xl tracking-wide uppercase sm:text-5xl">{title}</span>
            <span className="mt-1 block text-muted">{open ? "Click to close the file" : "Click to open the file"}</span>
          </span>
          <ChevronDownIcon
            className={`size-8 shrink-0 text-accent transition-transform duration-500 ${open ? "rotate-180" : ""}`}
          />
        </button>

        {/* The paper. The grid trick lets its height grow smoothly from 0 to the full height. */}
        <div
          className={`grid transition-[grid-template-rows] duration-700 ease-in-out ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div
              id={paperId}
              // The paper is tilted back while closed and flat when open, like a page unfolding.
              style={{
                transform: open ? "perspective(1200px) rotateX(0deg)" : "perspective(1200px) rotateX(-40deg)",
              }}
              className={`origin-top border-t border-line bg-surface p-6 transition-[transform,opacity,visibility] duration-700 ease-out sm:p-8 ${
                open ? "visible opacity-100" : "invisible opacity-0"
              }`}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
