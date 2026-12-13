// Keyboard events in a sandboxed preview do not bubble into the inspector.
if (window.parent !== window) {
  document.documentElement.classList.add("embedded");
  window.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      parent.postMessage("portfolio:close-preview", location.origin);
    }
  });
}
