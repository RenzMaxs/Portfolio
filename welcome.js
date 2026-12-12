document.addEventListener("DOMContentLoaded", () => {
  const dialog = document.getElementById("welcome");
  if (!dialog.close) return;

  const greetings = [
    ["de", "Hallo", "Deutsch"],
    ["ko", "안녕하세요", "한국어"],
    ["ja", "こんにちは", "日本語"],
    ["ru", "Здравствуйте", "Русский"],
    ["en", "Hello", "English"],
  ];
  const word = document.getElementById("greeting");
  const language = document.getElementById("welcome-language");
  const counter = document.getElementById("frame-count");
  const bar = document.getElementById("load-progress");
  const digits = [...document.querySelectorAll("#load-percent i")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sessionKey = "renzo-aperture-seen";
  let seen = false;
  try {
    seen = sessionStorage.getItem(sessionKey) === "1";
    sessionStorage.setItem(sessionKey, "1");
  } catch {}
  if (seen || reduced.matches || location.hash) return;
  const compact = matchMedia("(max-width: 768px), (pointer: coarse)").matches;
  if (compact) dialog.dataset.fast = "";

  const interval = compact ? 140 : 320;
  const start = performance.now();
  let index = 0;
  let frame;
  let wordAnimation;
  const fill = bar.firstElementChild;
  const reels = [" 1", " 1234567890", "01234567890"];
  digits.forEach((digit, i) => digit.textContent = [...reels[i]].join("\n"));

  // A continuous units reel wraps on the identical zero. The higher
  // places only roll during the last few counts before a carry.
  function showProgress(value) {
    const count = reduced.matches ? Math.floor(value) : value;
    bar.setAttribute("aria-valuenow", Math.floor(count));
    fill.style.transform = `scaleX(${count / 100})`;
    const carry = Math.max(0, (count % 10 - 7) / 3);
    const rows = [
      reduced.matches ? Math.floor(count / 100) : Math.max(0, (count - 97) / 3),
      Math.floor(count / 10) + (reduced.matches ? 0 : carry),
      count % 10,
    ];
    digits.forEach((digit, i) => {
      digit.style.transform = `translate3d(0, ${-rows[i] * 100}%, 0)`;
    });
  }

  const skip = new AbortController();
  function finish() {
    skip.abort();
    cancelAnimationFrame(frame);
    if (dialog.open) dialog.close();
  }

  function advance(now) {
    if (!dialog.open) return;
    const elapsed = Math.max(0, now - start);
    const next = Math.min(greetings.length - 1, Math.floor(elapsed / interval));
    if (next !== index) {
      index = next;
      [word.lang, word.textContent, language.textContent] = greetings[index];
      counter.textContent = String(index + 1).padStart(2, "0") + " / 05";
      if (!reduced.matches) {
        wordAnimation?.cancel();
        wordAnimation = word.animate([
          { transform: "translateY(28%)", textShadow: "-3px 0 var(--accent-red), 3px 0 var(--accent-cyan)" },
          { transform: "translateY(-3%)", textShadow: "2px 0 var(--accent-red), -2px 0 var(--accent-blue)", offset: .26 },
          { transform: "translateY(0)", textShadow: "0 0 transparent" },
        ], { duration: compact ? 100 : 210, easing: "ease-out" });
      }
    }

    const value = Math.min(100, 100 * elapsed / (interval * greetings.length));
    showProgress(value);
    if (value < 100) {
      frame = requestAnimationFrame(advance);
      return;
    }
    dialog.dataset.opening = "";
    if (compact) {
      const x = innerWidth / 2, y = innerHeight / 2;
      const mask = r => ({
        clipPath: `path(evenodd, "M0 0 H${2*x} V${2*y} H0 Z M${x-r} ${y} a${r} ${r} 0 1 0 ${2*r} 0 a${r} ${r} 0 1 0 ${-2*r} 0 Z")`,
      });
      dialog.animate([mask(.1), mask(Math.hypot(x, y) + 2)], {
        duration: 270, easing: "cubic-bezier(.77,0,.18,1)", fill: "forwards",
      }).onfinish = finish;
      return;
    }
    // The early viewfinder also works if the main bundle fails to load.
    const event = new CustomEvent("portfolio:aperture", {
      cancelable: true,
      detail: { finish },
    });
    if (reduced.matches || document.dispatchEvent(event)) finish();
  }

  // Leave the document interactive and paintable underneath the viewfinder.
  dialog.open = true;
  for (const event of ["pointerdown", "keydown", "wheel", "touchstart", "scroll"])
    window.addEventListener(event, finish, { signal: skip.signal, passive: true });
  reduced.addEventListener("change", finish, { signal: skip.signal });
  frame = requestAnimationFrame(advance);
  window.addEventListener("pagehide", finish, { signal: skip.signal });
});
