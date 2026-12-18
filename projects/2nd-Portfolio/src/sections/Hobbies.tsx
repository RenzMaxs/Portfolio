/*
  What this file does:
  The HOBBIES section. Each hobby from content.ts (hobbies) is a FILE card, in the same style as About Me.
  Click a file and it opens and shows the photo gallery of that hobby.
  To add a photo or a hobby, edit content.ts.

  Tailwind classes used here:
    space-y-10 = vertical space between the file cards
    max-w-3xl  = keep the files a comfortable width (the same width as the About Me file)
*/

import FolderFile from "../components/FolderFile";
import PhotoGallery from "../components/PhotoGallery";
import Reveal from "../components/Reveal";
import { content } from "../data/content";

export default function Hobbies() {
  return (
    <section id="hobbies" aria-labelledby="hobbies-title" className="scroll-mt-20 border-t border-line px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 id="hobbies-title" className="text-5xl sm:text-6xl">
            Hobbies
          </h2>
          <p className="mt-3 max-w-xl text-muted">Open a file to see my pictures.</p>
        </Reveal>

        <div className="mt-10 max-w-3xl space-y-10">
          {content.hobbies.map((hobby, index) => (
            <Reveal key={hobby.id} delayMs={150}>
              {/* The tab number continues after the About Me file: File 02, File 03 ... */}
              <FolderFile id={`hobby-${hobby.id}`} tab={`File ${String(index + 2).padStart(2, "0")}`} title={hobby.title}>
                <p className="mb-6 max-w-xl text-muted">{hobby.description}</p>
                <PhotoGallery photos={hobby.photos} label={hobby.title} />
              </FolderFile>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
