// The interactive pieces share one React bundle. The page and its section
// anchors remain regular HTML so direct links also work from a local file.
import { useEffect, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import markPattern from "../assets/mark.svg";
import storageSource from "../projects/storage.js" with { type: "text" };
import calculatorSource from "../projects/calculator/Calculator.js" with { type: "text" };
import gameSource from "../projects/rock-paper-scissors/Rock-Paper-Scissors.js" with { type: "text" };
import LineSidebar from "./react-bits/LineSidebar";
import BranchedMenu from "./react-bits/BranchedMenu";
import FolderFloat from "./react-bits/FolderFloat";
import SpecularButton from "./react-bits/SpecularButton";
import Crosshair from "./react-bits/Crosshair";
import NeonGlyphs from "./react-bits/NeonGlyphs";
import ProfileCard from "./react-bits/ProfileCard";
import AnimatedContent from "./react-bits/AnimatedContent";
import PortraitLanyard from "./PortraitLanyard";
import InterestMarquee from "./21st/InterestMarquee";
import CardNav from "./react-bits/CardNav";
import ScrollReveal from "./react-bits/ScrollReveal";
import DecryptedText from "./react-bits/DecryptedText";
import SpotlightCard from "./react-bits/SpotlightCard";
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

const menuCards = [
  {
    label: "Profile",
    links: [
      { label: "Home", href: "#home" },
      { label: "About me", href: "#about" },
    ],
  },
  {
    label: "Work",
    links: [
      { label: "Skills", href: "#skills" },
      { label: "Projects", href: "#projects" },
    ],
  },
  {
    label: "Connect",
    links: [
      { label: "Summary", href: "#summary" },
      { label: "Contact me", href: "#contact" },
    ],
  },
];

function Navigation() {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#home");
  useEffect(() => {
    const sections = [...document.querySelectorAll("main section[id]")];
    let frame = 0;
    function update() {
      frame = 0;
      const atBottom =
        Math.ceil(scrollY + innerHeight) >=
        document.documentElement.scrollHeight - 2;
      const current = atBottom
        ? sections.at(-1)
        : sections
            .filter(
              (el) => el.getBoundingClientRect().top <= innerHeight * 0.36,
            )
            .at(-1);
      setActive("#" + (current || sections[0]).id);
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
  const items = menuCards.map((card) => ({
    ...card,
    links: card.links.map((link) => ({
      ...link,
      current: link.href === active,
    })),
  }));
  return (
    <CardNav
      theme={theme}
      surface="solid"
      cardEffect="unfold"
      intro={false}
      open={open}
      onOpenChange={setOpen}
      items={items}
      cardHeight={122}
      maxWidth={1180}
      logo={
        <span className="brand">
          <img src="assets/mark.svg" alt="" />
          RDM<span>.</span>
        </span>
      }
      logoHref="#home"
      logoAlt="RDM home"
      ariaLabel="Main navigation"
      className="portfolio-nav"
      style={{
        "--cn-bar": "56px",
        "--cn-radius": "10px",
        "--cn-panel": "var(--bg)",
        "--cn-shadow": "none",
      }}
      onLinkClick={(link, _item, event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        const destination = document.querySelector(link.href);
        destination?.focus({ preventScroll: true });
      }}
    />
  );
}

const projects = [
  {
    name: "Calculator",
    href: "projects/calculator/index.html",
    type: "JavaScript / Utility",
    description: "A pocket calculator with a persistent display.",
    art: "calc-art",
    illustration: (
      <div className="mini-calc">
        <strong>24.00</strong>
        <div className="keys" />
      </div>
    ),
  },
  {
    name: "Rock Paper Scissors",
    href: "projects/rock-paper-scissors/index.html",
    type: "JavaScript / Game",
    description: "Play the computer and keep track of every round.",
    art: "game-art",
    illustration: (
      <>
        <span>✊︎</span>
        <span>✌︎</span>
      </>
    ),
  },
  {
    name: "Quintet",
    href: "https://renzmaxs.github.io/quintet/",
    type: "Web / GitHub Pages",
    description: "Explore Quintet on GitHub Pages.",
    art: "web-art",
    illustration: (
      <>
        <svg>
          <use href="#globe" />
        </svg>
        <b>↗</b>
      </>
    ),
  },
];
function tiltProject(event) {
  if (
    event.pointerType === "touch" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  card.style.setProperty(
    "--pitch",
    (0.5 - (event.clientY - rect.top) / rect.height) * 9 + "deg",
  );
  card.style.setProperty(
    "--turn",
    ((event.clientX - rect.left) / rect.width - 0.5) * 13 + "deg",
  );
}
function clearTilt(event) {
  event.currentTarget.style.removeProperty("--pitch");
  event.currentTarget.style.removeProperty("--turn");
}

function ProjectGallery() {
  const theme = useTheme();
  const [filter, setFilter] = useState(0);
  const files = [
    { label: "Calculator.js", value: "Calculator.js", source: calculatorSource },
    { label: "Rock Paper Scissors.js", value: "Rock-Paper-Scissors.js", source: gameSource },
  ];
  function download(filename, index) {
    const content = new Blob([storageSource, "\n", files[index].source], { type: "text/javascript" });
    const url = URL.createObjectURL(content);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="work-layout">
      <aside className="work-index">
        <LineSidebar
          showIndex={false}
          items={["All projects", "Utilities", "Games", "Websites"]}
          fontSize={0.94}
          markerLength={18}
          markerGap={7}
          maxShift={5}
          itemGap={0}
          defaultActive={0}
          accentColor="var(--lilac)"
          textColor="var(--muted)"
          markerColor="var(--control-line)"
          onItemClick={setFilter}
        />
        <div className="work-folder">
          <FolderFloat
            items={files}
            label="Source files"
            sublabel="Download JavaScript"
            trigger="click"
            width={144}
            height={90}
            spread={85}
            lift={14}
            drift={0.2}
            folderColor="#64557f"
            frontColor="#b4a1d7"
            labelColor="#211c2c"
            paperColor="#ded6eb"
            onSelect={download}
          />
        </div>
      </aside>
      <div className="project-grid" aria-label="Filtered projects">
        {projects
          .filter((_, index) => !filter || index + 1 === filter)
          .map((project) => (
            <SpotlightCard
              key={project.href}
              theme={theme}
              className="work-card"
              spotlightColor={theme === "dark" ? "#beaaff" : "#684897"}
              intensity={0.3}
              borderGlow={0.85}
              style={{
                "--spotlight-card-surface": "var(--panel)",
                "--spotlight-card-border": "var(--line)",
              }}
            >
              <a
                className="project"
                onPointerMove={tiltProject}
                onPointerLeave={clearTilt}
                href={project.href}
                target="_blank"
                rel="noopener"
              >
                <div
                  className={"project-art " + project.art}
                  aria-hidden="true"
                >
                  {project.illustration}
                </div>
                <div className="project-info">
                  <small>{project.type}</small>
                  <h3>
                    {project.name}
                    <svg aria-hidden="true">
                      <use href="#up-right" />
                    </svg>
                  </h3>
                  <p>{project.description}</p>
                </div>
              </a>
            </SpotlightCard>
          ))}
      </div>
    </div>
  );
}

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
        }}
        isStepped
        stepSize={1}
        thumb
        restOpacity={1}
        maxStretch={16}
        valuePosition="none"
        formatValue={(n) => n + "%"}
        rangeColor="var(--lilac)"
        style={{ "--elastic-slider-hit": "44px" }}
      />
    </>
  );
}

const contactGroups = [
  {
    label: "Phone",
    children: [
      { value: "call", label: "+63 985 030 5421", href: "tel:+639850305421" },
    ],
  },
  {
    label: "Social profiles",
    children: [
      {
        value: "github",
        label: "GitHub · RenzMaxs",
        href: "https://github.com/RenzMaxs",
        newTab: true,
      },
      {
        value: "facebook",
        label: "Facebook · renz.maxs",
        href: "https://www.facebook.com/renz.maxs/",
        newTab: true,
      },
    ],
  },
];
function ContactTree() {
  return (
    <BranchedMenu
      items={contactGroups}
      defaultOpen={[0, 1]}
      width={340}
      rowHeight={44}
      fontSize={16}
      color="var(--ink)"
      accentColor="var(--lilac)"
      lineColor="var(--control-line)"
    />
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
          ? ["#645294", "#8a69ba", "#565c94"]
          : ["#b7a0ff", "#958dd1", "#dbbfff"]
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

function Playback({ audio }) {
  const theme = useTheme();
  const [playing, setPlaying] = useState(!audio.paused);
  const [error, setError] = useState(false);
  useEffect(() => {
    const sync = () => setPlaying(!audio.paused);
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    return () => {
      audio.removeEventListener("play", sync);
      audio.removeEventListener("pause", sync);
    };
  }, [audio]);
  async function toggle() {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      await audio.play();
      setError(false);
    } catch {
      setError(true);
      document.getElementById("audio-status").textContent =
        "Music could not play. Press the sound button to retry.";
    }
  }
  return (
    <SpecularButton
      id="sound"
      className="sound"
      size="sm"
      radius={24}
      proximity={80}
      textColor={theme === "light" ? "#201d28" : "#f4f2f0"}
      lineColor={theme === "light" ? "#8064aa" : "#bfadff"}
      aria-pressed={playing}
      aria-label={
        (playing ? "Pause" : "Play") + " BrooklynBloodPop (slowed + reverb)"
      }
      onClick={toggle}
    >
      <span className="sound-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="sound-label">
        {error ? "Retry sound" : playing ? "Sound on" : "Sound off"}
      </span>
    </SpecularButton>
  );
}

function mount(id, component) {
  createRoot(document.getElementById(id)).render(component);
}
const keyboardArea = { current: document.querySelector(".keyboard-stage") };
mount(
  "skill-crosshair",
  <Crosshair
    containerRef={keyboardArea}
    color="#bdabff"
    targetEffect="lock"
    targetSelector="button[data-skill]"
    opacity={0.72}
    showCoordinates={false}
    hideCursor={false}
    style={{ zIndex: 2 }}
  />,
);
mount("profile-display", <Profile />);
mount("contact-tree", <ContactTree />);
mount("glyph-field", <GlyphField />);
mount(
  "playback-control",
  <Playback audio={document.getElementById("music")} />,
);
const interests = Array.from(document.querySelector(".marquee-set").children, item => ({
  label: item.textContent,
  opensGallery: item.hasAttribute("data-photo-gallery"),
}));
mount("interest-marquee", <InterestMarquee interests={interests} />);
mount("navigation", <Navigation />);
mount("lanyard", <PortraitLanyard />);
mount("work-cards", <ProjectGallery />);
mount(
  "volume-control",
  <VolumeControl audio={document.getElementById("music")} />,
);
for (const line of document.querySelectorAll("#name > span")) {
  const text = line.textContent;
  createRoot(line).render(
    <DecryptedText
      text={text}
      animateOn="inViewHover"
      speed={35}
      maxIterations={7}
      useOriginalCharsOnly
      scrambleColor="var(--lilac)"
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
      baseOpacity={0.4}
      stagger={0.09}
      duration={0.55}
    >
      {text}
    </ScrollReveal>,
  );
}
