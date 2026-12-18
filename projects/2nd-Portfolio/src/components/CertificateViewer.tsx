/*
  What this file does:
  A window (popup) that shows a certificate PDF, with two buttons:
  - Download: saves the PDF on the computer (the "download" attribute of a link).
  - Open in new tab: opens the PDF in a new browser tab.
  The PDF file is in the "public" folder (public/certificate.pdf). Its name comes from content.ts.
  Some phones cannot show a PDF inside a page, so we also say that the buttons always work.
*/

import Modal from "./Modal";
import { DownloadIcon, ExternalLinkIcon } from "./icons";
import { primaryButton, outlineButton } from "./buttonClasses";
import type { Certificate } from "../data/types";
import { assetUrl } from "../lib/assetUrl";

interface CertificateViewerProps {
  certificate: Certificate | null; // which certificate to show, or null for none
  onClose: () => void;
}

export default function CertificateViewer({ certificate, onClose }: CertificateViewerProps) {
  const url = certificate === null ? "" : assetUrl(certificate.file);

  // A safe file name for the download, for example "AI-Fluency-Framework-Foundations.pdf".
  // .replace(/[^a-z0-9]+/gi, "-") swaps every group of other characters for one dash.
  const downloadName =
    certificate === null ? "" : `${certificate.title.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "")}.pdf`;

  return (
    <Modal open={certificate !== null} title={certificate === null ? "" : certificate.title} onClose={onClose} wide>
      {certificate !== null && (
        <>
          <div className="flex flex-wrap gap-3">
            <a href={url} download={downloadName} className={primaryButton}>
              <DownloadIcon className="size-5" />
              Download
            </a>
            <a href={url} target="_blank" rel="noopener noreferrer" className={outlineButton}>
              <ExternalLinkIcon className="size-5" />
              Open in new tab
            </a>
          </div>

          {/* An iframe shows another page (here the PDF) inside our page. "title" is needed for screen readers. */}
          <iframe src={url} title={`${certificate.title} (PDF)`} className="mt-5 h-[60dvh] w-full border border-line bg-white" />

          <p className="mt-3 text-sm text-muted">
            If the PDF does not show here (some phones cannot show it), use Download or Open in new tab.
          </p>
        </>
      )}
    </Modal>
  );
}
