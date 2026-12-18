/*
  What this file does:
  The CERTIFICATES section: a title and the certificate cards (CertificatesList).
  Clicking a card opens a window with the PDF. The list is in content.ts (certificates).
*/

import CertificatesList from "../components/CertificatesList";
import Reveal from "../components/Reveal";

export default function Certificates() {
  return (
    <section
      id="certificates"
      aria-labelledby="certificates-title"
      className="scroll-mt-20 border-t border-line px-6 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 id="certificates-title" className="text-5xl sm:text-6xl">
            Certificates
          </h2>
          <p className="mt-3 max-w-xl text-muted">Click a certificate to see it.</p>
        </Reveal>

        <Reveal delayMs={150} className="mt-10 max-w-3xl">
          <CertificatesList />
        </Reveal>
      </div>
    </section>
  );
}
