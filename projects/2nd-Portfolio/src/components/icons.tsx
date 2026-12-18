/*
  What this file does:
  Small icons drawn with SVG (lines and shapes), so we do not need an icon library.
  The line icons are free "Feather" style icons. The dumbbell was drawn for this site.
  Use them like this: <DumbbellIcon className="size-6 text-accent" />
  The icon takes the color of the text next to it (currentColor).
*/

interface IconProps {
  // className lets the parent choose the size and the color, for example "size-6 text-accent".
  className?: string;
}

// These settings are the same for every line icon, so we write them once.
// "as const" tells TypeScript that the values never change (so "round" stays exactly "round").
const lineIconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true, // hides the picture from screen readers (it is only decoration)
} as const;

export function PaperclipIcon({ className }: IconProps) {
  return (
    // {...lineIconProps} copies all the settings above onto the <svg> tag.
    <svg {...lineIconProps} className={className}>
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

export function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

// The dumbbell is made of filled rectangles (plates and a bar), not lines.
export function DumbbellIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="1" y="8" width="3" height="8" rx="1" />
      <rect x="4" y="6" width="3" height="12" rx="1" />
      <rect x="7" y="11" width="10" height="2" />
      <rect x="17" y="6" width="3" height="12" rx="1" />
      <rect x="20" y="8" width="3" height="8" rx="1" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Icons added in Phase 3 (skills, certificate, contact, gallery and lightbox)
// ---------------------------------------------------------------------------

export function MessageIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

export function CodeIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

export function UsersIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

// A game controller: a rounded body, a cross on the left and two buttons on the right.
export function GamepadIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <rect x="2" y="7" width="20" height="11" rx="5.5" />
      <path d="M7 10.5v4M5 12.5h4" />
      <path d="M16 11.5h.01M18.5 14h.01" />
    </svg>
  );
}

export function AwardIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
    </svg>
  );
}

export function DownloadIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export function ExternalLinkIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

export function PhoneIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

export function MapPinIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function CopyIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

export function ChevronRightIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Icons added in Phase 4 (window buttons and project cards)
// ---------------------------------------------------------------------------

export function MinusIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function MaximizeIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <rect x="4" y="4" width="16" height="16" rx="1" />
    </svg>
  );
}

// Two squares on top of each other: "go back to the smaller size".
export function RestoreIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <rect x="3" y="8" width="13" height="13" rx="1" />
      <path d="M8 8V4h13v13h-4" />
    </svg>
  );
}

// A small window: a frame with a title bar.
export function WindowIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Icons added in Phase 5 (music player)
// ---------------------------------------------------------------------------

// Play and pause are filled shapes (not lines), so they look bold on the round button.
export function PlayIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" />
    </svg>
  );
}

export function PauseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="6" y="4" width="4.5" height="16" rx="1" />
      <rect x="13.5" y="4" width="4.5" height="16" rx="1" />
    </svg>
  );
}

export function VolumeIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

export function VolumeOffIcon({ className }: IconProps) {
  return (
    <svg {...lineIconProps} className={className}>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}

