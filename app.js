"use strict";

const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const volumeMenu = $(".volume-menu");
document.addEventListener("pointerdown", (event) => {
  if (!volumeMenu.contains(event.target)) volumeMenu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && volumeMenu.open) {
    volumeMenu.open = false;
    volumeMenu.querySelector("summary").focus();
  }
});

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
function tick() {
  $("#clock").textContent = clock.format(new Date());
}
tick();
setInterval(tick, 30000);

const skills = {
  js: [
    "JavaScript",
    "Calculator operations, game rules, and immediate feedback on every move.",
  ],
  ts: [
    "TypeScript",
    "Types that describe component data and catch mismatches while coding.",
  ],
  html: [
    "HTML",
    "Page structure, links, and controls that work with a keyboard.",
  ],
  css: [
    "CSS",
    "Responsive layouts, button states, and transitions across screen sizes.",
  ],
  react: [
    "React",
    "Reusable components that update as people interact with an interface.",
  ],
  git: [
    "Git",
    "Tracking changes, comparing revisions, and working on separate branches.",
  ],
  github: [
    "GitHub",
    "Hosting repositories and publishing front-end projects with GitHub Pages.",
  ],
  storage: [
    "Web Storage",
    "Keeping the game score and calculator display between visits.",
  ],
  node: [
    "Node.js",
    "Running JavaScript tools and server-side application logic.",
  ],
};
Object.assign(skills, {
  c: [
    "C",
    "Pointers, memory management, and data structures close to the hardware.",
  ],
  cpp: [
    "C++",
    "Value types, object lifetimes, and generic algorithms with the standard library.",
  ],
  java: [
    "Java",
    "Classes, interfaces, and collections on the Java Virtual Machine.",
  ],
  csharp: [
    "C#",
    "Strongly typed programs, LINQ queries, and asynchronous tasks with .NET.",
  ],
});

const keyboard = $(".keyboard");
const collections = {
  web: ["js", "ts", "html", "css", "react", "git", "github", "storage", "node"],
  languages: ["c", "cpp", "java", "csharp", "js", "ts"],
};
const bankButtons = [...document.querySelectorAll("[data-bank]")];
let currentBank = "web";
const selections = { web: "js", languages: "c" };

function selectSkill(id) {
  selections[currentBank] = id;
  const [name, description] = skills[id];
  for (const key of keyboard.querySelectorAll("button")) {
    key.setAttribute("aria-pressed", String(key.dataset.skill === id));
  }
  $("#skill-name").textContent = name;
  $("#skill-info").textContent = description;
}
function renderKeys(bank) {
  currentBank = bank;
  const ids = collections[bank];
  const slots = ids.map((id, index) => {
    const slot = document.createElement("button");
    slot.className = "skill-key";
    const cap = document.createElement("span");
    cap.className = "switch-cap";
    cap.setAttribute("aria-hidden", "true");
    for (const side of ["front", "back", "left", "right"]) {
      const wall = document.createElement("i");
      wall.className = "cap-wall " + side;
      cap.append(wall);
    }
    const top = document.createElement("span");
    top.className = "keytop";
    const name = skills[id][0];
    slot.type = "button";
    slot.dataset.skill = id;
    slot.title = name;
    slot.setAttribute("aria-label", name + ", key " + (index + 1));
    const number = document.createElement("small");
    number.textContent = index + 1;
    top.append(number);
    if (id === "storage") {
      const icon = document.createElement("b");
      icon.textContent = "{ }";
      top.append(icon);
    } else {
      const icon = document.createElement("img");
      icon.src = "assets/key-icons/" + id + ".svg";
      icon.alt = "";
      icon.draggable = false;
      top.append(icon);
    }
    slot.addEventListener("click", () => selectSkill(id));
    cap.append(top);
    slot.append(cap);
    return slot;
  });
  keyboard.replaceChildren(...slots);
  keyboard.setAttribute(
    "aria-label",
    "Skill keyboard. Use number keys 1 to " +
      ids.length +
      " while a skill key has focus.",
  );
  for (const button of bankButtons)
    button.setAttribute("aria-pressed", String(button.dataset.bank === bank));
  selectSkill(selections[bank]);
}
for (const button of bankButtons) {
  button.setAttribute("aria-controls", "skill-keyboard");
  button.addEventListener("click", () => renderKeys(button.dataset.bank));
}
keyboard.addEventListener("keydown", (event) => {
  if (
    event.altKey ||
    event.metaKey ||
    event.ctrlKey ||
    !/^[1-9]$/.test(event.key)
  )
    return;
  const key = keyboard.querySelectorAll("button")[Number(event.key) - 1];
  if (!key) return;
  event.preventDefault();
  key.focus();
  key.click();
  if (!reduced.matches && !event.repeat) {
    key
      .querySelector(".switch-cap")
      .animate(
        [
          { transform: "translateZ(0)" },
          { transform: "translateZ(-5px)" },
          { transform: "translateZ(0)" },
        ],
        { duration: 180 },
      );
  }
});
renderKeys("web");

const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal");
        reveal.unobserve(entry.target);
      }
  },
  { threshold: 0.15 },
);
document.querySelectorAll(".about-body").forEach((el) => reveal.observe(el));

const ring = $(".cursor-ring");
document.addEventListener(
  "pointermove",
  (event) => {
    if (!fine.matches || reduced.matches || event.pointerType === "touch")
      return;
    ring.style.opacity = ".8";
    ring.classList.toggle("active", !!event.target.closest("a,button,label"));
    ring.style.transform =
      "translate(" +
      event.clientX +
      "px," +
      event.clientY +
      "px) translate(-50%,-50%)";
  },
  { passive: true },
);
document.documentElement.addEventListener(
  "pointerleave",
  () => (ring.style.opacity = "0"),
);
// Project tilted circular orbits into the portrait plane. Depth controls the
// foreshortening so that the wireframe reads as a volume behind the cutout.
const canvas = $("#orbit");
const ctx = canvas.getContext("2d");
if (ctx) {
  let visible = false,
    frame = 0,
    last = 0,
    phase = 0;
  function draw() {
    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    const tilt = 0.44 + Math.sin(phase) * 0.13;
    for (let ringIndex = 0; ringIndex < 11; ringIndex++) {
      const plane = (ringIndex - 5) * 0.038;
      const angle = -0.56 + plane;
      ctx.beginPath();
      for (let step = 0; step <= 145; step++) {
        const t = (step * Math.PI * 2) / 145;
        const x = Math.cos(t);
        const z = Math.sin(t) * Math.cos(tilt + plane);
        const y = Math.sin(t) * Math.sin(tilt + plane);
        const scale = (w * 0.53) / (1.04 - z * 0.12);
        const px =
          w * 0.5 + (x * Math.cos(angle) - y * Math.sin(angle)) * scale;
        const py =
          h * 0.51 + (x * Math.sin(angle) + y * Math.cos(angle)) * scale;
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = ringIndex % 3 === 0 ? "#c8b6f680" : "#a492c952";
      ctx.lineWidth = Math.max(0.85, w / 670);
      ctx.stroke();
    }
  }
  function animate(now) {
    frame = 0;
    if (!visible || document.hidden || reduced.matches) return;
    if (now - last >= 40) {
      phase += Math.min(now - last, 60) * 0.00037;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    const rect = canvas.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    draw();
    if (visible && !document.hidden && !reduced.matches)
      frame = requestAnimationFrame(animate);
  }
  new ResizeObserver(refresh).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  document.addEventListener("visibilitychange", refresh);
  reduced.addEventListener("change", refresh);
}

document.getElementById("music").volume = 0.38;

const roleText = $(".role-value");
const roles = [roleText.textContent, "BSIT Student", "Gamer", "Gym Rat"];
let roleIndex = 0;
let roleVisible = false;
let roleTimer;
function scheduleRole() {
  clearInterval(roleTimer);
  if (reduced.matches) {
    roleText.getAnimations().forEach((animation) => animation.cancel());
    roleText.textContent = roles.join(" · ");
    return;
  }
  roleText.textContent = roles[roleIndex];
  if (!roleVisible || document.hidden) return;
  roleTimer = setInterval(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    roleText.textContent = roles[roleIndex];
    roleText.animate(
      [
        { opacity: 0.6, transform: "translateY(.18em)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 230, easing: "ease-out" },
    );
  }, 4000);
}
new IntersectionObserver(([entry]) => {
  roleVisible = entry.isIntersecting;
  scheduleRole();
}).observe(roleText.parentElement);
reduced.addEventListener("change", scheduleRole);
document.addEventListener("visibilitychange", scheduleRole);
scheduleRole();

const photoGallery = document.getElementById("photo-gallery");
let galleryTrigger;
document.addEventListener("click", event => {
  const trigger = event.target.closest("[data-photo-gallery]");
  if (trigger && !photoGallery.open) {
    galleryTrigger = trigger;
    photoGallery.showModal();
  }
});
photoGallery.addEventListener("click", event => {
  if (event.target !== photoGallery) return;
  const rect = photoGallery.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) photoGallery.close();
});
photoGallery.addEventListener("close", () => galleryTrigger?.focus({preventScroll: true}));

for (const print of photoGallery.querySelectorAll("figure")) {
  print.addEventListener("pointermove", event => {
    if (reduced.matches || event.pointerType !== "mouse") return;
    const rect = print.getBoundingClientRect();
    print.style.setProperty("--pitch", (0.5 - (event.clientY - rect.top) / rect.height) * 10 + "deg");
    print.style.setProperty("--yaw", ((event.clientX - rect.left) / rect.width - 0.5) * 12 + "deg");
  });
  print.addEventListener("pointerleave", () => {
    print.style.removeProperty("--pitch");
    print.style.removeProperty("--yaw");
  });
}
