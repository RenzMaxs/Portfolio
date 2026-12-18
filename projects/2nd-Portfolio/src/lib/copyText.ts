/*
  What this file does:
  Copies a text to the clipboard (this is the Clipboard API of the browser).
  It tells us if the copy worked (true) or failed (false). It never crashes the page.

  Why two ways: the modern way (navigator.clipboard) only works on secure pages (https or localhost),
  and some browsers may refuse it. When it fails we try the old way with a hidden text box.
*/

// "async" means the function takes some time and gives its answer later (a "Promise").
// We write "await" in front of a slow action to wait for it.
export async function copyText(text: string): Promise<boolean> {
  // 1) The modern way.
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // It failed. We go on to the old way below.
  }

  // 2) The old way: put the text in a hidden box, select it, and ask the browser to copy the selection.
  try {
    const box = document.createElement("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.appendChild(box);
    box.select();
    const worked = document.execCommand("copy");
    document.body.removeChild(box);
    return worked;
  } catch {
    return false;
  }
}
