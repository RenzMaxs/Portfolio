// The interactive pieces share one React bundle. The page and its section
// anchors remain regular HTML so direct links also work from a local file.
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import markPattern from "../assets/mark.svg";
import Toolkit from "./Toolkit";
import ProjectShowcase from "./ProjectShowcase";
import { Contact, Gym } from "./Studio";
import MusicPlayer from "./MusicPlayer";
import NeonGlyphs from "./react-bits/NeonGlyphs";
import ProfileCard from "./react-bits/ProfileCard";
import AnimatedContent from "./react-bits/AnimatedContent";
import PortraitLanyard from "./PortraitLanyard";
import { ScrollFadeEffect } from "./21st/ScrollFadeEffect";
import InterestMarquee from "./21st/InterestMarquee";
import "./motion";
import "./transitions";
import "./FieldControls";
import ScrollReveal from "./react-bits/ScrollReveal";
import DecryptedText from "./react-bits/DecryptedText";
import ElasticSlider from "./react-bits/ElasticSlider";

function subscribeTheme(notify) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}
const readTheme = () => document.documentElement.dataset.theme || "dark";
const useTheme = () => useSyncExternalStore(subscribeTheme, readTheme);

function VolumeControl({ audio }) {
  const volume = useSyncExternalStore(subscribeVolume, () =>
    Math.round(audio.volume * 100),
  );
  function subscribeVolume(notify) {
    audio.addEventListener("volumechange", notify);
    return () => audio.removeEventListener("volumechange", notify);
  }
  return (
    <>
      <div className="volume-heading">
        Music volume <output aria-hidden="true">{volume}%</output>
      </div>
      <ElasticSlider
        ariaLabel="Music volume"
        value={volume}
        onChange={(n) => {
          audio.volume = n / 100;
          if (n > 0) audio.muted = false;
        }}
        isStepped
        stepSize={1}
        thumb
        restOpacity={1}
        maxStretch={16}
        valuePosition="none"
        formatValue={(n) => n + "%"}
        rangeColor="var(--action)"
        style={{ "--elastic-slider-hit": "44px" }}
      />
    </>
  );
}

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

function GlyphField() {
  const theme = useTheme();
  return (
    <NeonGlyphs
      colors={
        theme === "light"
          ? ["#063b80", "#0066ff", "#007591"]
          : ["#479aff", "#0066ff", "#00d4ff"]
      }
      lightMode={theme === "light"}
      characters="01<>/{}*"
      cellSize={24}
      depth={8}
      density={0.14}
      speed={0.12}
      brightness={0.85}
      glow={0.35}
      dpr={0.65}
      mouseInteraction={false}
      burstOnClick={false}
    />
  );
}

function PortfolioPlayer() {
  const theme = useTheme();
  const audio = document.getElementById("music");
  return <MusicPlayer audio={audio} theme={theme} volumeControl={<VolumeControl audio={audio} />} />;
}

function mount(id, component) {
  createRoot(document.getElementById(id)).render(component);
}
mount("playback-control", <PortfolioPlayer />);
mount("lanyard", <PortraitLanyard />);

requestAnimationFrame(() => {
  mount("toolkit", <Toolkit />);
  mount("profile-display", <Profile />);
  mount("contact-actions", <Contact />);
  mount("gym-stats", <Gym />);

  const interests = Array.from(document.querySelector(".marquee-set").children, item => ({
    label: item.textContent,
    dialog: item.getAttribute("aria-controls"),
  }));
  mount("scroll-fade-edge", <ScrollFadeEffect className="page-edge-mask" />);
  mount("interest-marquee", <InterestMarquee interests={interests} />);
});

// Keep the document anchors and fallback links usable during startup.
let workMounted = false;
function mountWork() {
  if (workMounted) return;
  workMounted = true;
  work.disconnect();
  scheduleOptics();
  // The sticky drive adds several viewport heights. Commit its runway before
  // Lenis calculates a destination in or beyond this section.
  flushSync(() => mount("work-cards", <ProjectShowcase />));
}
const work = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) mountWork();
}, { rootMargin: "600px" });
work.observe(document.getElementById("projects"));
document.addEventListener("portfolio:navigate", event => {
  if (event.detail.matches("#projects, #contact")) mountWork();
});

function loadOptics() {
  const script = document.createElement("script");
  script.src = "assets/field-camera.js";
  script.fetchPriority = "low";
  document.head.append(script);
  const glyphs = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    glyphs.disconnect();
    mount("glyph-field", <GlyphField />);
  });
  glyphs.observe(document.getElementById("portrait-pass"));
}
const intent = new AbortController();
function scheduleOptics() {
  if (intent.signal.aborted) return;
  intent.abort();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (window.requestIdleCallback) requestIdleCallback(loadOptics, { timeout: 1500 });
    else setTimeout(loadOptics, 100);
  }));
}
if (matchMedia("(max-width: 768px), (pointer: coarse)").matches) {
  // Use the still treatment until a gesture or the approach to Selected Work.
  for (const event of ["pointerdown", "keydown", "scroll"])
    window.addEventListener(event, scheduleOptics, { passive: true, signal: intent.signal });
} else scheduleOptics();

if (["#projects", "#summary", "#contact"].includes(location.hash)) {
  const anchor = document.querySelector(location.hash);
  mountWork();
  requestAnimationFrame(() => anchor.scrollIntoView({ behavior: "instant" }));
}

for (const line of document.querySelectorAll("#name > .name-mask > span")) {
  const text = line.textContent;
  createRoot(line).render(
    <DecryptedText
      text={text}
      animateOn="hover"
      speed={35}
      maxIterations={7}
      useOriginalCharsOnly
      scrambleColor="var(--accent-text)"
    />,
  );
}
for (const host of document.querySelectorAll("[data-scroll-heading]")) {
  const text = host.textContent.trim();
  createRoot(host).render(
    <ScrollReveal
      mode="enter"
      effect="rise"
      enableBlur={false}
      baseRotation={0}
      baseOpacity={1}
      stagger={0.09}
      duration={0.55}
    >
      {text}
    </ScrollReveal>,
  );
}
