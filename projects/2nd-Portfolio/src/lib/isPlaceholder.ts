/*
  What this file does:
  Tells us if a text is still a placeholder like "[ADD YOUR NAME]".
  Later, the Call button and the Maps button use this to know if you already filled in your
  phone number and address. If not, they show a friendly "add your number" message instead of a broken link.
*/

// "export" lets other files use this function.
// (value: string) means it needs one text. ": boolean" means it answers true or false.
export function isPlaceholder(value: string): boolean {
  // .trim() removes spaces at the start and the end.
  const text = value.trim();

  // Empty text counts as a placeholder.
  if (text === "") return true;

  // Our placeholders always start with "[" and end with "]".
  return text.startsWith("[") && text.endsWith("]");
}
