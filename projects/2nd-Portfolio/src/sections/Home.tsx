/*
  What this file does:
  The HOME section (the first thing a visitor sees):
  your name, "Dream job" with a typing effect, the language badges, a short description of the website,
  two buttons (About Me and Contact) and your profile picture in a gym-style frame.
  All the text comes from content.ts (the "profile" part).

  Tailwind classes used here:
    min-h-[calc(100dvh-4rem)] = at least the screen height minus the navbar height
    overflow-x-clip           = cut off anything that sticks out on the left or right (no sideways scroll)
    grid lg:grid-cols-[1.2fr_1fr] = one column on small screens; from "lg" up, two columns (text wider than picture)
    flex-wrap gap-2           = a row of items that wraps to the next line when needed
    aspect-square             = the box is always as tall as it is wide
    object-cover              = the picture fills the box and is cropped if needed
    rounded-tr-[2.5rem] rounded-bl-[2.5rem] = two big round corners, the other two stay sharp
    border-accent/25          = the turquoise border at 25% strength
    -inset-5                  = the box grows 1.25rem beyond its parent on every side
*/

import Reveal from "../components/Reveal";
import TypingText from "../components/TypingText";
import SafeImage from "../components/SafeImage";
import { DumbbellIcon } from "../components/icons";
import { content } from "../data/content";

export default function Home() {
  const { profile } = content;

  return (
    <section
      id="home"
      aria-labelledby="home-title"
      className="relative flex min-h-[calc(100dvh-4rem)] scroll-mt-20 items-center overflow-x-clip px-6 py-16 sm:py-24"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-16 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <Reveal>
            <h1 id="home-title" className="text-5xl leading-none sm:text-7xl lg:text-8xl">
              {profile.fullName}
            </h1>
          </Reveal>

          <Reveal delayMs={150}>
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl tracking-wide uppercase sm:text-4xl">
              <span className="inline-flex items-center gap-2 text-muted">
                <DumbbellIcon className="size-7 text-accent" />
                Dream job:
              </span>
              <span className="text-accent">
                <TypingText text={profile.dreamJob} />
              </span>
            </p>
          </Reveal>

          <Reveal delayMs={300}>
            <p className="mt-6 max-w-xl text-lg text-muted">{profile.siteDescription}</p>
          </Reveal>

          <Reveal delayMs={450} className="mt-8">
            <h2 className="text-2xl text-muted">Languages</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {profile.languages.map((language) => (
                <li
                  key={language}
                  className="border border-accent px-3 py-1 font-display text-xl tracking-wider uppercase"
                >
                  {language}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delayMs={600} className="mt-10">
            <div className="flex flex-wrap gap-4">
              {/* These are links that jump to a section, styled like buttons. */}
              <a
                href="#about"
                className="inline-block bg-accent px-7 py-3 font-display text-2xl tracking-wider text-accent-ink uppercase transition duration-300 hover:-translate-y-0.5 hover:shadow-glow"
              >
                About Me
              </a>
              <a
                href="#contact"
                className="inline-block border border-accent px-7 py-3 font-display text-2xl tracking-wider text-accent uppercase transition duration-300 hover:-translate-y-0.5 hover:bg-accent/10"
              >
                Contact
              </a>
            </div>
          </Reveal>
        </div>

        {/* The profile picture in a strong frame. */}
        <Reveal delayMs={250}>
          <div className="relative mx-auto w-full max-w-xs sm:max-w-sm">
            {/* Two thin rings behind the picture, like weight plates. Only decoration. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-5 rounded-full border border-accent/25 sm:-inset-8"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 rounded-full border border-accent/15 sm:-inset-16"
            />
            {/* A second frame, moved a little down and right, for a layered look. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-3 translate-y-3 rounded-tr-[2.5rem] rounded-bl-[2.5rem] border border-accent/50"
            />
            {/* SafeImage shows a clear "Image not found" box if the path in content.ts is wrong. */}
            <SafeImage
              src={profile.picture.src}
              alt={profile.picture.alt}
              width={700}
              height={700}
              loading="eager"
              className="relative aspect-square w-full rounded-tr-[2.5rem] rounded-bl-[2.5rem] border-2 border-accent object-cover shadow-glow"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
