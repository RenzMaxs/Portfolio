import { memo, useCallback, useLayoutEffect, useRef, useState } from "react";
import { slash, watchHeading } from "./slash";
import { depthEntry } from "./transitions";
import { gsap } from "./gsap";
import { Flip } from "gsap/Flip";
import { createPortal } from "react-dom";
import { mountDrive, reduced, routeLength } from "./SummaryDrive";
import storageSource from "../projects/storage.js" with { type: "text" };
import calculatorSource from "../projects/calculator/Calculator.js" with { type: "text" };
import gameSource from "../projects/rock-paper-scissors/Rock-Paper-Scissors.js" with { type: "text" };
import "./ProjectShowcase.css";

const repo = "https://github.com/RenzMaxs/Portfolio";
const filters = ["All projects", "Utilities", "Games", "Websites"];
const projects = [
  {
    id: "calculator", routeLabel: "Calc", category: "Utilities", at: 0,
    stack: ["JavaScript", "CSS", "localStorage"],
    highlights: [
      "Close the tab midway through a calculation and the display picks up where you left off.",
      "The parser handles multiplication and division first, checks incomplete expressions and flags invalid results.",
    ],
    file: "Calculator.js", source: calculatorSource,
  },
  {
    id: "rock-paper-scissors", routeLabel: "RPS", category: "Games", at: 65,
    stack: ["JavaScript", "DOM", "localStorage"],
    highlights: [
      "Each round pairs your move with a random choice and shows both moves alongside the result.",
      "Wins, losses and ties survive a reload. An unreadable saved score starts a fresh game.",
    ],
    file: "Rock-Paper-Scissors.js", source: gameSource,
  },
  {
    id: "breakwater-brawl", routeLabel: "Brawl", category: "Games", at: 130,
    stack: ["Canvas", "JavaScript", "Web Audio"],
    highlights: [
      "Face a computer rival in a pixel-art arena with a round timer and live health meters.",
      "Keyboard and touch controls share the same moves. Longer kicks trade reach for recovery time.",
    ],
  },
  {
    id: "quintet", routeLabel: "Quintet", category: "Websites", at: 195,
    stack: ["JavaScript", "Canvas", "GitHub Pages"],
    highlights: [
      "A shared list of friends powers both the navigation and individual profile sections.",
      "A canvas starfield, layered planet and optional soundtrack set the scene for the group’s photos and stories.",
    ],
  },
  {
    id: "overview", name: "Summary", at: 250,
    description: "Four projects by Rensford Dave Macas.",
    github: repo, stack: ["React", "Three.js", "GSAP"],
    highlights: [
      "The calculator and Rock Paper Scissors save your progress locally. Breakwater Brawl and Quintet use Canvas for the action and the night sky.",
      "All four projects run in the browser. You can try each demo below.",
    ],
  },
].map(project => {
  if (project.id === "overview") return project;
  // Read the public catalog once, before the interactive island replaces it.
  const card = document.querySelector(`[data-project="${project.id}"]`);
  const [demo, source] = card.querySelectorAll("a");
  return {
    ...project,
    name: card.querySelector("h3").textContent,
    description: card.querySelector("p").textContent,
    href: demo.getAttribute("href"),
    preview: "projects/" + project.id + "/index.html",
    github: source.getAttribute("href"),
  };
});
const stops = projects.map(project => project.at);

function Icon({ name }) {
  return <svg aria-hidden="true"><use href={"#" + name} /></svg>;
}
function Wheel() {
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2"/>
    <path d="M3 10q9-3 18 0M4 13q6 0 6 8m4 0q0-8 6-8"/>
  </svg>;
}
function Credit() {
  return <a className="drive-credit" href="assets/Ferrari-458-CREDITS.txt" target="_blank" rel="noopener">
    Cockpit model credit <Icon name="up-right"/>
  </a>;
}
function Demo({ project, label = "Live Demo" }) {
  return <a className="work-demo" href={project.href} target="_blank" rel="noopener">
    {label} <Icon name="up-right"/>
  </a>;
}
function Badges({ project }) {
  return <span className="work-badges">{project.stack.map(name => <span key={name}>{name}</span>)}</span>;
}

function Artwork({ project }) {
  return <span className={"work-art art-" + project.id} aria-hidden="true">
    {project.id === "calculator" && <span className="calc-face">
      <b>24.00</b>
      {"789÷456×123−0.=+".split("").map(key => <i key={key}>{key}</i>)}
    </span>}
    {project.id === "rock-paper-scissors" && <>
      <svg viewBox="0 0 64 64"><path d="M14 37V24a5 5 0 0 1 10 0v6-12a5 5 0 0 1 10 0v12-10a5 5 0 0 1 10 0v11-6a5 5 0 0 1 10 0v15a18 18 0 0 1-18 18h-4c-9 0-16-6-20-13l-5-9c-3-6 4-10 7-5l6 7 6-4h10a5 5 0 0 1 0 10h-7"/></svg>
      <svg viewBox="0 0 64 64"><path d="M19 35 11 13c-2-7 6-10 9-4l10 20 8-22c3-6 11-3 9 4l-5 17c4-5 10-1 9 4 5-2 8 2 7 7l-2 5c-3 10-10 15-20 15h-3c-9 0-14-4-19-11l-6-9c-4-6 2-11 7-7l7 6 6-5h10c7 0 7 10 0 10h-7"/></svg>
    </>}
    {project.id === "breakwater-brawl" && <img src="projects/breakwater-brawl/cover.webp" loading="lazy" decoding="async" alt=""/>}
    {project.id === "quintet" && <span className="orbit"/>}
    {project.id === "overview" && <img src="assets/ferrari-458.webp" loading="lazy" decoding="async" alt=""/>}
  </span>;
}

const Showroom = memo(function Showroom({ inspect }) {
  const [filter, setFilter] = useState("All projects");
  return <div className="showroom" id="showroom">
    <div className="work-filters" role="group" aria-label="Filter projects">
      {filters.map(label =>
        <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}
    </div>
    <div className="work-grid">
      {projects.map((project, i) => (filter === "All projects" || project.category === filter) &&
        <button key={project.id} className="work-tile" data-reticle="VIEW" aria-haspopup="dialog"
          onClick={() => inspect(project)}>
          <Artwork project={project}/>
          {project.id !== "overview" && <span className="tile-number">0{i+1}</span>}
          <span className="tile-title">{project.name} <Icon name="up-right"/></span>
          <span className="tile-copy">{project.description}</span>
          <Badges project={project}/>
        </button>)}
    </div>
    <Credit/>
  </div>;
});

function Device({ project }) {
  const [live, setLive] = useState(false);
  return <div className="inspector-device" data-live={live}>
    <div className="device-bezel">
      {live ? <iframe title={project.name + " interactive demo"}
        sandbox="allow-scripts" referrerPolicy="no-referrer" src={project.preview}/>
        : <Artwork project={project}/>}
    </div>
    <button className="launch-app" aria-describedby="preview-note" aria-pressed={live} onClick={() => setLive(!live)}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d={live ? "M6 6h12v12H6z" : "M7 4v16l13-8z"}/></svg>
      {live ? "Stop preview" : "Try here"}
    </button>
    <p id="preview-note" className="preview-note">This preview resets when closed. The full demo opens in a new tab.</p>
  </div>;
}

function Drawer({ project, close }) {
  const ref = useRef(null);
  const exit = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    const stopCut = slash(dialog);
    function onMessage(event) {
      const preview = dialog.querySelector("iframe");
      if (preview && event.source === preview.contentWindow &&
          event.data === "portfolio:close-preview") dismiss();
    }
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      exit.current?.cancel();
      stopCut?.();
      dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);
  function dismiss() {
    if (reduced.matches) return close();
    if (exit.current) return;
    const dialog = ref.current;
    dialog.dataset.closing = "true";
    exit.current = dialog.animate({ opacity: [1, 0] }, { duration: 150, fill: "forwards" });
    exit.current.onfinish = close;
  }
  const summary = project.id === "overview";
  return <dialog className={"work-drawer" + (summary ? "" : " inspector")} ref={ref}
    aria-labelledby="case-title" data-lenis-prevent=""
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => {
      if (event.target !== ref.current) return;
      const box = ref.current.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dismiss();
    }}>
    <div className="drawer-top">
      <span>{summary ? "Selected work" : "App inspector / 0" + (projects.indexOf(project) + 1)}</span>
      <button aria-label="Close project details" onClick={dismiss}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
      </button>
    </div>
    <div className="inspector-stage">
      {summary ? <Artwork project={project}/> : <Device project={project}/>}
      <div className="project-notes">
        <h2 id="case-title">{project.name}</h2>
        <p>{project.description}</p>
        <Badges project={project}/>
        <div className="drawer-actions">
          {!summary && <Demo project={project} label="Open full demo"/>}
          <a href={project.github} target="_blank" rel="noopener">GitHub <Icon name="up-right"/></a>
        </div>
        <h3>{summary ? "My projects" : "Highlights"}</h3>
        {project.highlights.map(item => <p key={item}>{item}</p>)}
        {project.source && <a className="work-download" download={project.file}
          href={"data:text/javascript;charset=utf-8," + encodeURIComponent(storageSource + "\n" + project.source)}>
          Download {project.file}
        </a>}
        {summary && <><h3>Live demos</h3>{projects.slice(0, 4).map(item =>
          <a className="summary-demo" key={item.id} href={item.href} target="_blank" rel="noopener">
            {item.name} <Icon name="up-right"/>
          </a>)}<Credit/></>}
      </div>
    </div>
  </dialog>;
}

function Cockpit({ index, inspect }) {
  const project = projects[index];
  return <div id="cockpit">
    <div className="drive-view" data-reticle="DRIVE" role="group" aria-label="Ferrari 458 Italia driver’s seat">
      <canvas className="drive-road" aria-hidden="true"/>
      <div className="drive-cabin" aria-hidden="true">
        <img className="drive-dash" src="assets/ferrari-cockpit.webp" alt="" width="1440" height="740" loading="lazy" decoding="async"/>
        <span className="drive-dial"><i/></span>
        <div className="drive-wheel">
          <img src="assets/ferrari-wheel.webp" width="1440" height="740" alt="" loading="lazy" decoding="async"/>
          <span>Ferrari</span>
        </div>
      </div>
      <div className="drive-model">Ferrari 458 Italia</div>
      <div className="odometer"><strong className="drive-distance">0 m</strong> / {routeLength} m</div>
      <div className="tach">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <path pathLength="100" d="M20 94a52 52 0 1 1 80 0"/>
          <path pathLength="100" d="M20 94a52 52 0 1 1 80 0"/>
          <path pathLength="100" d="M28 87a42 42 0 1 1 64 0"/>
        </svg>
        <strong className="speed-value">0</strong> km/h
      </div>
      <div className="drive-steer">
        <button data-steer="-1" aria-label="Steer left"><Icon name="arrow"/></button>
        <Wheel/>
        <button data-steer="1" aria-label="Steer right"><Icon name="arrow"/></button>
      </div>
    </div>
    <div className="billboard" aria-live="polite">
      <div key={index}>
        <small>{index === 4 ? "Finish" : "Project 0" + (index+1) + " / 04"}</small>
        <h3>{project.name}</h3>
        <p>{project.description}</p>
      </div>
      <div className="billboard-actions">
        <button aria-haspopup="dialog" onClick={() => inspect(project)}>
          {index === 4 ? "View Summary" : "Inspect Project"} <Icon name="arrow"/>
        </button>
        {index !== 4 && <Demo project={project}/>}
      </div>
    </div>
    <div className="route" role="group" aria-label="Jump to a milestone">
      {projects.map((item, i) => <button key={item.id} data-stop={item.id === "overview" ? routeLength : item.at}
        aria-label={item.name} aria-pressed={i === index}>
        {item.routeLabel && <span>0{i+1}</span>}
        <b>{item.name}</b>
        <strong>{item.routeLabel || item.name}</strong>
      </button>)}
    </div>
    <div className="drive-tools">
      <span className="drive-hint">Scroll to drive · <span>← → to steer</span></span>
      <button className="drive-replay"><Icon name="replay-drive"/>Replay drive</button>
      <Credit/>
    </div>
  </div>;
}

export default function ProjectShowcase() {
  const [drive, setDrive] = useState(!reduced.matches);
  const [index, setIndex] = useState(0);
  const [project, setProject] = useState(null);
  const root = useRef(null);
  const controller = useRef(null);
  const marker = useRef(null);

  useLayoutEffect(() => watchHeading(root.current.querySelector(".section-heading")), []);
  useLayoutEffect(() => {
    const instance = mountDrive(root.current, stops, setIndex);
    controller.current = instance;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      depthEntry(root.current, root.current.querySelector(".work-layers"));
    });
    return () => { media.revert(); instance.destroy(); };
  }, []);
  useLayoutEffect(() => {
    const indicator = marker.current;
    const initial = !indicator.dataset.active;
    if (!initial) controller.current.changeMode(drive);
    // Measure both ends after restoring scroll. Flip uses page coordinates,
    // which include the distance travelled by the sticky stage.
    const before = !initial && !reduced.matches && Flip.getState(indicator);
    indicator.dataset.active = drive ? "drive" : "grid";
    if (!before) return;
    const context = gsap.context(() => {
      Flip.from(before, { duration: .38, ease: "power3.out", scale: true });
    }, root);
    return () => context.revert();
  }, [drive]);

  const inspect = useCallback(item => {
    controller.current.stopReplay();
    setProject(item);
  }, []);
  return <div ref={root} className="work-experience" data-mode={drive ? "drive" : "grid"}>
    <div className="work-stage">
      <div className="work-head">
        <div className="section-heading">
          <div className="eyebrow"><i/> Projects</div>
          <h2>Selected <span>work.</span></h2>
        </div>
        <div className="work-switch" role="group" aria-label="Selected work view">
          <i ref={marker} aria-hidden="true"/>
          <button aria-controls="cockpit" aria-pressed={drive} onClick={() => setDrive(true)}>
            <Wheel/> Cockpit Drive
          </button>
          <button title="Showroom grid" aria-controls="showroom" aria-pressed={!drive} onClick={() => setDrive(false)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{[3,13].flatMap(x => [3,13].map(y =>
              <rect key={x+"-"+y} x={x} y={y} width="7.5" height="7.5" rx="1.5"/>))}</svg>
            Browse {projects.length - 1} projects
          </button>
        </div>
      </div>
      <div className="work-layers">
        <div className="work-layer" inert={!drive}><Cockpit index={index} inspect={inspect}/></div>
        <div className="work-layer" inert={drive}><Showroom inspect={inspect}/></div>
      </div>
    </div>
    {project && createPortal(<Drawer project={project} close={() => setProject(null)}/>, document.body)}
  </div>;
}
