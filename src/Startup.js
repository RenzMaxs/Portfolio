// Set the theme before CSS paints, then initialize the static page at DOM readiness.
import "../theme";
import "../welcome";

document.addEventListener("DOMContentLoaded", () => {
  require("../app");
  // Give the landscape, headline and portrait a paint before compiling React.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const script = document.createElement("script");
    script.src = "assets/portfolio.js";
    document.head.append(script);
  }));
});
