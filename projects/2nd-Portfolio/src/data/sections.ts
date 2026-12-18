/*
  What this file does:
  The list of sections of the page. The navbar uses it to make its links,
  and the page uses it to know the id of each section.
  The "id" must match the id="..." of the matching <section> in the page,
  because a navbar link like #about jumps to the section with id="about".
  You can change a "label" to change the text shown in the navbar.
*/

// An "interface" describes the shape of one item in the list.
export interface SectionInfo {
  id: string;
  label: string;
}

// "readonly" means the list is only read, never changed while the site runs.
export const SECTIONS: readonly SectionInfo[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About Me" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "certificates", label: "Certificates" },
  { id: "hobbies", label: "Hobbies" },
  { id: "contact", label: "Contact" },
];

// Only the ids, in order. .map() makes a new list by changing each item (here: keep only the id).
export const SECTION_IDS: readonly string[] = SECTIONS.map((section) => section.id);

// The three popups that the stat cards on the About Me file can open.
export type PopupKind = "projects" | "skills" | "certificates";
