import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "./gsap";
import { Flip } from "gsap/Flip";
import atom from "../assets/key-icons/react.svg";
import { setSound, strike, soundEnabled } from "./SoundEngine";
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
const keys = [...skills, ["SFX", "Sound effects", "Web Audio", 0,
  "Toggle the key clicks, camera shutter and slash sounds. Music has its own volume control in the header."]];
const shortcuts = "1234567890-";
const levels = ["Learning", "Familiar", "Proficient", "Advanced"];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const tilt = matchMedia("(min-width: 761px) and (hover: hover) and (pointer: fine)");

function Legend({ symbol }) {
  if (symbol === "⚛") return <img alt="" src={atom} />;
  if (symbol === "⑂") return <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2">
    <path d="M5 7v2q0 3 3 3h8q3 0 3-3V7M12 12v5" />
    <circle cx="5" cy="5" r="2.3" /><circle cx="19" cy="5" r="2.3" /><circle cx="12" cy="19" r="2.3" />
  </svg>;
  return symbol;
}

const snippets = [
  'const total = evaluate(input);\ndisplay.textContent = total;',
  'type Score = { wins: number };\nconst game: Score = { wins: 0 };',
  'for photo in album:\n    print(photo.name)',
  'let bytes = text.as_bytes();\nlet size = bytes.len();',
  '<button type="button">\n  Play again\n</button>',
  '.key:active {\n  transform: translateZ(-8px);\n}',
  'const [key, select] = useState(0);\n<Readout index={key} />',
  'git switch -c feature/lens\ngit diff --stat',
  'steps:\n  - uses: actions/checkout@v4\n  - run: npm run build',
  'const res = await fetch("/api");\nconst data = await res.json();',
  'camera.lookAt(subject.position);\nrenderer.render(scene, camera);',
];

function Snippet({ index, sound }) {
  const source = snippets[index] ?? (sound ? 'await engine.enable();\nengine.play("key");' : 'engine.close();');
  const parts = source.split(/("[^"]*"|\b(?:type|const|let|await|for|in|git|number|on|jobs|button)\b|-?\d+(?:px)?|[\w-]+(?=[(:]))/g);
  return <pre className="snippet" key={source}><code>{parts.map((part, i) =>
    i % 2 ? <span key={i} className={/^["\d-]/.test(part) ? "literal" : /[(:]/.test(parts[i + 1][0]) ? "method" : "keyword"}>{part}</span> : part
  )}</code></pre>;
}

function Readout({ index, tag, sound }) {
  const [, title, category, level, description] = keys[index];
  return <article className="skill-readout" data-blue={index >= 5}>
    <div className="skill-channel">
      <span ref={tag}>{category}</span>
      <span>Key {shortcuts[index] || "SFX"}</span>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <h3 className={title.length > 12 ? "long-title" : undefined}>{title}</h3>
      <Snippet index={index} sound={sound}/>
      <p>{description}</p>
      <div className="skill-level">
        {level ? "Proficiency" : "Effects"}
        <strong>{level ? levels[level - 1] : sound ? "On" : "Off"}</strong>
      </div>
    </div>
    <div className="skill-meter" aria-hidden="true">
      <i key={title} style={{ "--level": level ? level / 4 : Number(sound) }} />
    </div>
    <a href="#projects">See in projects <span aria-hidden="true">→</span></a>
  </article>;
}

function subscribeSound(notify) {
  document.addEventListener("portfolio:sound", notify);
  return () => document.removeEventListener("portfolio:sound", notify);
}

export default function Toolkit() {
  const [index, select] = useState(0);
  const sound = useSyncExternalStore(subscribeSound, soundEnabled);
  const presses = useRef(new Map());
  const pad = useRef(null);
  const tag = useRef(null);
  const previous = useRef(null);
  const tiltFrame = useRef(0);

  useLayoutEffect(() => {
    if (!previous.current) return;
    const context = gsap.context(() => {
      Flip.from(previous.current, { scale: true, duration: .32, ease: "power3.out" });
    }, tag);
    previous.current = null;
    return () => context.revert();
  }, [index]);

  useLayoutEffect(() => {
    const animations = presses.current;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      for (const cap of pad.current.querySelectorAll(".switch-cap")) {
        animations.set(cap.parentElement, gsap.timeline({ paused: true })
          .to(cap, { z: -10, duration: .065, ease: "power2.out" })
          .to(cap, { z: 0, duration: .48, ease: "elastic.out(1.1,0.38)" }));
      }
      return () => animations.clear();
    });
    return () => media.revert();
  }, []);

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
    const reset = () => {
      cancelAnimationFrame(tiltFrame.current);
      pad.current.style.removeProperty("--pitch");
      pad.current.style.removeProperty("--yaw");
    };
    reduced.addEventListener("change", reset);
    document.addEventListener("keydown", shortcut);
    return () => {
      reduced.removeEventListener("change", reset);
      document.removeEventListener("keydown", shortcut);
      cancelAnimationFrame(tiltFrame.current);
    };
  }, []);

  function activate(button, i) {
    presses.current.get(button)?.restart();
    const rect = button.getBoundingClientRect();
    button.dispatchEvent(new CustomEvent("portfolio:key-press", {
      bubbles: true,
      detail: { index: i, blue: i >= 5, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    }));
    if (i === skills.length) setSound(!sound);
    if (!reduced.matches && i !== index) previous.current = Flip.getState(tag.current);
    select(i);
    strike();
  }

  function orient(event) {
    const deck = pad.current;
    cancelAnimationFrame(tiltFrame.current);
    if (!tilt.matches || reduced.matches || event.pointerType !== "mouse" || event.type === "pointerleave") {
      deck.style.removeProperty("--pitch");
      deck.style.removeProperty("--yaw");
      return;
    }
    const { currentTarget, clientX, clientY } = event;
    tiltFrame.current = requestAnimationFrame(() => {
      const rect = currentTarget.getBoundingClientRect();
      deck.style.setProperty("--pitch", (0.5 - (clientY - rect.top) / rect.height) * 7 + "deg");
      deck.style.setProperty("--yaw", ((clientX - rect.left) / rect.width - .5) * 9 + "deg");
    });
  }

  return <>
    <div className="skill-layout">
      <div className="keyboard-stage" onPointerMove={orient} onPointerLeave={orient}>
        <div className="macro-pad" ref={pad}>
          <div className="pad-bezel" aria-hidden="true">
            <b>{keys[index][1]}</b><span data-on={sound}>SFX {sound ? "ON" : "OFF"}</span>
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
                    {!audio && <span className="key-label">{title === "JSON & APIs" ? "JSON/API" : title}</span>}
                  </span>
                </span>
              </button>;
            })}
          </div>
        </div>
        <p id="pad-help">Tap a key or press <kbd>1</kbd>–<kbd>9</kbd> <kbd>0</kbd> <kbd>-</kbd></p>
      </div>
      <Readout index={index} tag={tag} sound={sound} />
    </div>
  </>;
}
