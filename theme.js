// Resolve the palette before the stylesheet paints the page.
(() => {
  const key = "rdm-portfolio-theme";
  let preference;
  let toggle;

  function readPreference() {
    try {
      const saved = localStorage.getItem(key);
      return saved === "light" || saved === "dark" ? saved : null;
    } catch {
      return null;
    }
  }

  function apply() {
    const theme = preference ?? "dark";
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      theme === "dark" ? "#040508" : "#f6f8fc";
    if (toggle) {
      toggle.setAttribute("aria-checked", String(theme === "dark"));
      toggle.title = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    }
  }

  preference = readPreference();
  apply();
  const landscape = document.createElement("link");
  landscape.rel = "preload";
  landscape.as = "image";
  landscape.fetchPriority = "high";
  landscape.href = preference === "light" ? "assets/field-dawn.webp" : "assets/field-dusk.webp";
  document.head.append(landscape);
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) {
      preference = readPreference();
      apply();
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    toggle = document.getElementById("theme-toggle");
    apply();
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      apply();
      try {
        localStorage.setItem(key, preference);
      } catch {
        // The switch still works for this visit if storage is unavailable.
      }
    });
  });
})();
