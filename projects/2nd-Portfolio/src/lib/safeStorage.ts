/*
  What this file does:
  Small helper functions to read and write the browser's localStorage SAFELY.

  localStorage is a small box in the browser where a website can keep data
  (for example your theme choice, your game score, your music volume).
  Sometimes it is not available: private mode, blocked by the browser, or the box is full.
  In those cases the browser throws an error, and if we do not handle it the page can crash.

  So every function here uses try/catch:
    "try"   runs the risky code.
    "catch" runs only if the risky code failed.
  If it fails we do nothing (or return a backup value) and the page keeps working.
*/

// Read a saved text. Gives null when nothing is saved or when storage is not available.
export function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Save a text. If saving fails, we quietly ignore it. The site still works, it just will not remember.
export function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Nothing to do here on purpose.
  }
}

// Delete a saved value.
export function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing to do here on purpose.
  }
}

// Read a saved object (it is stored as JSON text). Gives back "fallback" if anything goes wrong.
// <T> is a "generic": the caller says what kind of data is expected,
// for example safeGetJSON<number>("volume", 0.5).
export function safeGetJSON<T>(key: string, fallback: T): T {
  try {
    const text = window.localStorage.getItem(key);
    if (text === null) return fallback;
    return JSON.parse(text) as T;
  } catch {
    return fallback;
  }
}

// Save an object as JSON text. Errors are ignored, same as safeSetItem.
export function safeSetJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Nothing to do here on purpose.
  }
}
