/*
  What this file does:
  A temporary box for a section that is not built yet (Projects, Skills, Certificates, Hobbies, Contact).
  It has the right id, so the navbar links and the active highlight already work.
  Each phase replaces one of these boxes with the real section.

  Tailwind classes used here:
    scroll-mt-20 = when a link jumps here, stop 5rem lower, so the sticky navbar does not cover the title
    min-h-[60dvh] = at least 60% of the screen height
    border-t     = a thin line on top
*/

interface SectionPlaceholderProps {
  id: string; // must match the id in data/sections.ts
  title: string;
  phase: number; // the phase that builds this section
}

export default function SectionPlaceholder({ id, title, phase }: SectionPlaceholderProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="min-h-[60dvh] scroll-mt-20 border-t border-line px-6 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <h2 id={`${id}-title`} className="text-5xl sm:text-6xl">
          {title}
        </h2>
        <p className="mt-4 text-muted">This section is built in Phase {phase}.</p>
      </div>
    </section>
  );
}
