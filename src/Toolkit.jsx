import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "./gsap";
import { Flip } from "gsap/Flip";
import DecryptedText from "./react-bits/DecryptedText";
import atom from "../assets/key-icons/react.svg";
import SoundEngine from "./SoundEngine";
import "./Toolkit.css";

const skills = [
  ["JS", "JavaScript", "Core Language", 4, "I use JavaScript to handle calculator input, check game rules and update scores after each round."],
  ["TS", "TypeScript", "Core Language", 3, "I type component props and API responses to catch mismatches while building interfaces."],
  ["PY", "Python", "Core Language", 3, "I write scripts to process files, clean up data and automate repetitive tasks."],
  ["RS", "Rust", "Systems Language", 2, "I use ownership and borrowing to manage memory when parsing files and transforming data."],
  ["</>", "HTML5", "Core Web Markup", 4, "I structure pages with landmarks, headings and native controls that work with a keyboard."],
  ["#", "CSS3", "Styling & 3D Layout", 4, "I build responsive layouts and use perspective and transforms to give these keys their depth."],
  ["⚛", "React", "UI Framework", 3, "I build reusable controls and keep the selected key, sound indicator and readout in sync."],
  ["⑂", "Git", "Version Control", 3, "I isolate changes on branches, compare revisions and merge features into the main project."],
  ["GH", "GitHub", "Hosting & Workflows", 3, "I host repositories, review changes and publish front-end projects with GitHub Pages."],
  ["{ }", "JSON & APIs", "Data & Integration", 3, "I fetch JSON, map responses to interface elements and handle missing data and failed requests."],
  ["⬡", "WebGL", "3D & Graphics", 2, "I use Three.js to light 3D scenes and animate objects in response to pointer movement."],
];
const keys = [...skills, ["SFX", "Sound effects"]];
const shortcuts = "1234567890-";
const levels = ["Learning", "Familiar", "Proficient", "Advanced"];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const tilt = matchMedia("(min-width: 761px) and (hover: hover) and (pointer: fine)");

function press(button) {
  if (reduced.matches) return;
  const cap = button.firstElementChild;
  gsap.killTweensOf(cap);
  gsap.timeline()
    .to(cap, { z: -10, duration: .065, ease: "power2.out" })
    .to(cap, { z: 0, duration: .48, ease: "elastic.out(1.1,0.38)" });
}

function Legend({ symbol }) {
  if (symbol === "⚛") return <img alt="" src={atom} />;
  if (symbol === "⑂") return <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2">
    <path d="M5 7v2q0 3 3 3h8q3 0 3-3V7M12 12v5" />
    <circle cx="5" cy="5" r="2.3" /><circle cx="19" cy="5" r="2.3" /><circle cx="12" cy="19" r="2.3" />
  </svg>;
  return symbol;
}

function Readout({ index, tag }) {
  const [, title, category, level, description] = skills[index];
  return <article className="skill-readout" data-blue={index >= 5}>
    <div className="skill-channel">
      <span ref={tag}>{category}</span>
      <span>Key {shortcuts[index]}</span>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <h3 className={title.length > 12 ? "long-title" : undefined}><DecryptedText key={title} text={title} animateOn="view" speed={32}
        maxIterations={8} scrambleColor="var(--signal)" /></h3>
      <p>{description}</p>
      <div className="skill-level">Proficiency <strong>{levels[level - 1]}</strong></div>
    </div>
    <div className="skill-meter" aria-hidden="true">
      <i key={title} style={{ "--level": level / 4 }} />
    </div>
    <a href="#projects">See in projects <span aria-hidden="true">→</span></a>
  </article>;
}

const soundKey = "renzo_portfolio_sfx:v1";

export default function Toolkit() {
  const [index, select] = useState(0);
  const [sound, setSound] = useState(() => {
    try {
      const raw = localStorage.getItem(soundKey);
      if (raw === null) return localStorage.getItem("renzo_portfolio_sfx") === "true";
      const saved = JSON.parse(raw);
      return saved?.version === 1 && saved.enabled === true;
    }
    catch { return false; }
  });
  function changeSound(value) {
    if (!value) engine.close();
    setSound(value);
    try { localStorage.setItem(soundKey, JSON.stringify({ version: 1, enabled: value })); } catch {}
  }
  function strike(shing = false) {
    engine.enable().then(() => engine.play(shing)).catch(() => changeSound(false));
  }
  const [engine] = useState(() => new SoundEngine());
  const pad = useRef(null);
  const tag = useRef(null);
  const previous = useRef(null);

  useLayoutEffect(() => {
    if (previous.current) {
      Flip.from(previous.current, { scale: true, duration: .32, ease: "power3.out" });
      previous.current = null;
    }
  }, [index]);

  useEffect(() => {
    if (!sound) return;
    const shing = () => strike(true);
    document.addEventListener("portfolio:shing", shing);
    return () => document.removeEventListener("portfolio:shing", shing);
  }, [engine, sound]);

  useEffect(() => {
    function shortcut(event) {
      const i = shortcuts.indexOf(event.key);
      if (i < 0 || event.key.length !== 1 || event.repeat || event.defaultPrevented ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          event.target.isContentEditable ||
          event.target.closest?.('input, textarea, select, [role="textbox"], [role="combobox"]') ||
          document.querySelector('.volume-menu[open], dialog[open], [aria-modal="true"]:not([hidden])')) return;
      const rect = pad.current.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) return;
      event.preventDefault();
      pad.current.querySelectorAll("button")[i].click();
    }
    document.addEventListener("keydown", shortcut);
    return () => {
      document.removeEventListener("keydown", shortcut);
      engine.close();
    };
  }, [engine]);

  function activate(button, i) {
    press(button);
    if (i === skills.length) {
      changeSound(!sound);
      if (!sound) strike();
    } else {
      if (!reduced.matches && i !== index) previous.current = Flip.getState(tag.current);
      select(i);
      if (sound) strike();
    }
  }

  function orient(event) {
    const deck = pad.current;
    if (!tilt.matches || reduced.matches || event.pointerType !== "mouse" || event.type === "pointerleave") {
      deck.style.removeProperty("--pitch");
      deck.style.removeProperty("--yaw");
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    deck.style.setProperty("--pitch", (0.5 - (event.clientY - rect.top) / rect.height) * 7 + "deg");
    deck.style.setProperty("--yaw", ((event.clientX - rect.left) / rect.width - .5) * 9 + "deg");
  }

  return <>
    <div className="skill-layout">
      <div className="keyboard-stage" onPointerMove={orient} onPointerLeave={orient}>
        <div className="macro-pad" ref={pad}>
          <div className="pad-bezel" aria-hidden="true">
            <b>RDM / 12</b><span data-on={sound}>SFX {sound ? "ON" : "OFF"}</span>
          </div>
          <div className="keyboard" role="group" aria-label="Skill keypad" aria-describedby="pad-help">
            {keys.map(([legend, title], i) => {
              const audio = i === skills.length;
              return <button type="button" className="skill-key" key={title} data-blue={i >= 5}
                aria-pressed={audio ? sound : index === i} aria-label={audio ? "SFX, sound effects" : title}
                aria-keyshortcuts={shortcuts[i]} title={title} onClick={e => activate(e.currentTarget, i)}>
                <span className="switch-cap" aria-hidden="true">
                  <i className="cap-front" /><i className="cap-side" /><i className="cap-side opposite" />
                  <span className="keytop">
                    <small>{shortcuts[i] || (sound ? "ON" : "OFF")}</small>
                    <b><Legend symbol={legend} /></b>
                  </span>
                </span>
              </button>;
            })}
          </div>
        </div>
        <p id="pad-help">Tap a key or press <kbd>1</kbd>–<kbd>9</kbd> <kbd>0</kbd> <kbd>-</kbd></p>
      </div>
      <Readout index={index} tag={tag} />
    </div>
  </>;
}
