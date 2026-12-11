// Demos stay playable in browsers that block local storage.
const demoStorage = {
  read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* State lives in memory for this visit. */ }
  },
};
