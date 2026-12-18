/*
  What this file does:
  The CERTIFICATE CARDS. Each card shows the title, who issued it and who got it.
  Clicking a card opens the CertificateViewer window with the PDF.
  The list comes from content.ts (certificates). It is used in the Certificates section
  and in the Certificates popup (there the viewer opens on top of the popup).

  Tailwind classes used here:
    border-l-4 border-l-accent = a thick turquoise left edge
    rounded-full               = a circle
    shrink-0                   = do not let this box get squeezed
    group-hover:scale-110      = when the card is hovered, make this child a bit bigger
*/

import { useCallback, useState } from "react";
import CertificateViewer from "./CertificateViewer";
import { AwardIcon } from "./icons";
import { content } from "../data/content";
import type { Certificate } from "../data/types";

export default function CertificatesList() {
  // Which certificate is open in the viewer? null means none.
  const [selected, setSelected] = useState<Certificate | null>(null);
  const closeViewer = useCallback(() => setSelected(null), []);

  return (
    <>
      <ul className="grid gap-4">
        {content.certificates.map((certificate) => (
          <li key={certificate.id}>
            <button
              type="button"
              onClick={() => setSelected(certificate)}
              aria-label={`${certificate.title}, issued by ${certificate.issuer}. Click to view the certificate.`}
              className="group flex w-full items-center gap-5 rounded-none rounded-br-3xl border border-l-4 border-line border-l-accent bg-panel p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-glow"
            >
              <span
                aria-hidden="true"
                className="grid size-16 shrink-0 place-items-center rounded-full border border-accent text-accent transition-transform duration-300 group-hover:scale-110"
              >
                <AwardIcon className="size-8" />
              </span>
              <span aria-hidden="true">
                <span className="block font-display text-3xl leading-tight">{certificate.title}</span>
                <span className="mt-2 block text-muted">Issued by {certificate.issuer}</span>
                <span className="block text-muted">Awarded to {certificate.awardedTo}</span>
                <span className="mt-2 block font-display text-lg tracking-wider text-accent uppercase">
                  Click to view
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <CertificateViewer certificate={selected} onClose={closeViewer} />
    </>
  );
}
