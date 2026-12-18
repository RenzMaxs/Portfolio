/*
  What this file does:
  The popup that opens when you click one of the three stat cards on the About Me file.
  - Skills: shows the same skill cards as the Skills section.
  - Certificates: shows the same certificate cards as the Certificates section.
    Clicking a certificate opens the PDF window on top of this popup.
  - Projects: the same project cards as the Projects section. Clicking one closes the popup
    and opens the project in its own window.
*/

import CertificatesList from "./CertificatesList";
import Modal from "./Modal";
import ProjectsGrid from "./ProjectsGrid";
import SkillsGrid from "./SkillsGrid";
import type { PopupKind } from "../data/sections";

// Record<PopupKind, string> means: one text for each kind of popup.
const TITLES: Record<PopupKind, string> = {
  projects: "Projects",
  skills: "Skills",
  certificates: "Certificates",
};

interface StatPopupProps {
  kind: PopupKind | null; // which popup to show, or null for none
  onClose: () => void;
}

export default function StatPopup({ kind, onClose }: StatPopupProps) {
  return (
    <Modal open={kind !== null} title={kind === null ? "" : TITLES[kind]} onClose={onClose}>
      {/* The popup closes itself first (onBeforeOpen), then the project window opens. */}
      {kind === "projects" && <ProjectsGrid compact onBeforeOpen={onClose} />}
      {kind === "skills" && <SkillsGrid />}
      {kind === "certificates" && <CertificatesList />}
    </Modal>
  );
}
