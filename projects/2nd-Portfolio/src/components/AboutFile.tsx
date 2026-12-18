/*
  What this file does:
  The ABOUT ME file. It is a FolderFile (folder with a paper clip) and on its paper it shows:
  - the fields Name, Age, Program and Description (from content.ts). A field that is still a placeholder
    like [ADD YOUR NAME] is shown softer.
  - the three stat cards. They open the Projects, Skills and Certificates popups.

  Tailwind classes used here:
    grid gap-x-8 gap-y-6 sm:grid-cols-2 = a grid with space between items; two columns from the "sm" size up
    sm:col-span-2 = this item uses both columns
    border-dashed = a dashed line (like a form field to write on)
    italic        = slanted text
*/

import FolderFile from "./FolderFile";
import StatCard from "./StatCard";
import { content, stats } from "../data/content";
import type { PopupKind } from "../data/sections";
import { isPlaceholder } from "../lib/isPlaceholder";

interface AboutFileProps {
  // A function from the page. We call it with "projects", "skills" or "certificates".
  onOpenPopup: (kind: PopupKind) => void;
}

export default function AboutFile({ onOpenPopup }: AboutFileProps) {
  const { about } = content;

  // The fields shown on the paper. "wide: true" means the field uses the full width.
  const fields = [
    { label: "Name", value: about.name, wide: false },
    { label: "Age", value: about.age, wide: false },
    { label: "Program", value: about.program, wide: false },
    { label: "Description", value: about.description, wide: true },
  ];

  // The three stat cards. The numbers come from stats (counted from the lists in content.ts).
  const statCards: { kind: PopupKind; label: string; value: number; hint: string }[] = [
    { kind: "projects", label: "No. Projects", value: stats.projects, hint: "Tap to see the projects" },
    { kind: "skills", label: "No. Skills", value: stats.skills, hint: "Tap to see the skills" },
    {
      kind: "certificates",
      label: "No. Certificates",
      value: stats.certificates,
      hint: "Tap to see the certificates",
    },
  ];

  return (
    <FolderFile id="about" tab="File 01" title="Personal file">
      <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.label} className={field.wide ? "sm:col-span-2" : ""}>
            <dt className="font-display text-xl tracking-wider text-accent uppercase">{field.label}</dt>
            <dd
              className={`mt-1 border-b border-dashed border-line pb-2 ${
                isPlaceholder(field.value) ? "text-muted italic" : "text-ink"
              }`}
            >
              {field.value}
            </dd>
          </div>
        ))}
      </dl>

      <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map((card) => (
          <li key={card.kind}>
            <StatCard
              label={card.label}
              value={card.value}
              hint={card.hint}
              onClick={() => onOpenPopup(card.kind)}
            />
          </li>
        ))}
      </ul>
    </FolderFile>
  );
}
