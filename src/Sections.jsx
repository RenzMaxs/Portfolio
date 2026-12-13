import ProjectShowcase from "./ProjectShowcase";
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import markPattern from "../assets/mark.svg";
import Toolkit from "./Toolkit";
import Yamato from "./Yamato";
import { Contact, Gym, setupDialogs } from "./Studio";
import NeonGlyphs from "./react-bits/NeonGlyphs";
import ProfileCard from "./react-bits/ProfileCard";
import AnimatedContent from "./react-bits/AnimatedContent";
import { ScrollFadeEffect } from "./21st/ScrollFadeEffect";
import startMarquee from "./21st/InterestMarquee";
import { gsap } from "./gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./motion";
import "./transitions";
import { watchHeading } from "./slash";
import DecryptedText from "./react-bits/DecryptedText";
import { mount, useTheme } from "./island";

function Profile() {
  const theme = useTheme();
  return (
    <AnimatedContent distance={24} duration={0.55} once>
      <ProfileCard
        name="Rensford Dave Macas"
        title="Full-Stack Software Engineer"
        handle="RenzMaxs"
        status=""
        avatarUrl="assets/portrait.webp"
        iconUrl={markPattern}
        theme={theme}
        intro={false}
        holo={0.45}
        glare={0.38}
        tiltStrength={8}
        enableMobileTilt={false}
        contactText="Contact"
        onContactClick={() => {
          mountWork();
          location.hash = "contact";
          document.getElementById("contact").focus({ preventScroll: true });
        }}
      />
    </AnimatedContent>
  );
}

const glyphColors = {
  light: ["#063b80", "#0066ff", "#007591"],
  dark: ["#479aff", "#0066ff", "#00d4ff"],
};

const compact = matchMedia("(max-width: 768px), (pointer: coarse)");
function watchTier(update) {
  compact.addEventListener("change", update);
  return () => compact.removeEventListener("change", update);
}

function GlyphField() {
  const theme = useTheme();
  const small = useSyncExternalStore(watchTier, () => compact.matches);
  if (small) return null;
  return (
    <NeonGlyphs
      colors={glyphColors[theme]}
      lightMode={theme === "light"}
      characters="01<>/{}*"
      cellSize={24}
      depth={8}
      density={0.14}
      speed={0.12}
      brightness={0.85}
      glow={0}
      dpr={0.65}
      mouseInteraction={false}
      burstOnClick={false}
    />
  );
}

setupDialogs(() => flushSync(() => mount("gym-stats", <Gym />)));
let sectionsMounted = false;
function mountSections() {
  if (sectionsMounted) return;
  sectionsMounted = true;
  belowFold.disconnect();
  mount("toolkit", <Toolkit />);
  mount("profile-display", <Profile />);
  mount("contact-actions", <Contact />);

  startMarquee(document.querySelector(".marquee-track"));
  mount("scroll-fade-edge", <ScrollFadeEffect className="page-edge-mask" />);
}
const belowFold = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) mountSections();
}, { rootMargin: "180px" });
for (const section of document.querySelectorAll("#yamato, #about, #skills, #projects, #contact"))
  belowFold.observe(section);

// Keep the document anchors and fallback links usable during startup.
let workMounted = false;
function mountWork() {
  if (workMounted) return;
  workMounted = true;
  work.disconnect();
  // The sticky drive adds several viewport heights. Commit its runway before
  // Lenis calculates a destination in or beyond this section.
  flushSync(() => mount("work-cards", <ProjectShowcase />));
}
const work = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) mountWork();
}, { rootMargin: "600px" });
work.observe(document.getElementById("projects"));
document.addEventListener("portfolio:navigate", event => {
  if (event.detail.matches("#about, #skills, #projects, #contact")) flushSync(mountSections);
  if (event.detail.matches("#projects, #contact")) mountWork();
});

function loadOptics() {
  const script = document.createElement("script");
  script.src = "assets/field-camera.js";
  script.fetchPriority = "low";
  function fallback() {
    document.documentElement.dataset.worldFallback = "";
    mount("yamato", <Yamato />);
  }
  script.onerror = fallback;
  script.onload = () => {
    const dispose = window.mountWorld?.(document.getElementById("world"), gsap, ScrollTrigger);
    if (!dispose) return fallback();
    function unload(event) {
      if (event.persisted) return;
      window.removeEventListener("pagehide", unload);
      dispose();
    }
    window.addEventListener("pagehide", unload);
  };
  document.head.append(script);
  const glyphs = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    glyphs.disconnect();
    mount("glyph-field", <GlyphField />);
  });
  glyphs.observe(document.getElementById("portrait-pass"));
}
requestAnimationFrame(() => requestAnimationFrame(() => {
  if (window.requestIdleCallback) requestIdleCallback(loadOptics, { timeout: 1500 });
  else setTimeout(loadOptics, 100);
}));

// Resolve direct links after the content above the destination has its final height.
function alignAnchor() {
  if (!["#about", "#skills", "#projects", "#summary", "#contact"].includes(location.hash)) return;
  const anchor = document.querySelector(location.hash);
  flushSync(mountSections);
  if (anchor.matches("#projects, #summary, #contact")) mountWork();
  requestAnimationFrame(() => {
    if (location.hash === "#" + anchor.id) anchor.scrollIntoView({ behavior: "instant" });
  });
}
alignAnchor();
window.addEventListener("hashchange", alignAnchor);

for (const line of document.querySelectorAll("#name > .name-mask > span")) {
  const dot = line.querySelector("b");
  const text = line.firstChild.textContent;
  createRoot(line).render(
    <><DecryptedText
      text={text}
      animateOn="hover"
      speed={35}
      maxIterations={7}
      useOriginalCharsOnly
      scrambleColor="var(--accent-text)"
    />{dot && <b>.</b>}</>,
  );
}
for (const heading of document.querySelectorAll(".section-heading")) watchHeading(heading);
