(() => {
  const dialog = document.getElementById("welcome");
  if (!dialog.showModal) return;
  const greetings = [
    ["de", "Hallo", "Deutsch"], ["ko", "안녕하세요", "한국어"], ["ja", "こんにちは", "日本語"],
    ["ru", "Здравствуйте", "Русский"], ["en", "Hello", "English"],
  ];
  const word = document.getElementById("greeting");
  const language = document.getElementById("welcome-language");
  const counter = document.getElementById("frame-count");
  const bar = document.getElementById("load-progress");
  const number = document.getElementById("load-percent");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const interval = reduced.matches ? 500 : 740;
  const start = performance.now();
  let ready = false;
  let index = 0;
  let wordStarted = start;
  let frame;
  const loaded = new Promise(resolve => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", resolve, { once: true });
  });
  loaded.then(() => document.fonts?.ready).then(() => { ready = true; });
  function finish() {
    cancelAnimationFrame(frame);
    if (dialog.open) dialog.close();
  }
  function advance(now) {
    if (!dialog.open) return;
    const elapsed = now - start;
    if (now - wordStarted >= interval && index < greetings.length - 1) {
      index++;
      wordStarted = now;
      [word.lang, word.textContent, language.textContent] = greetings[index];
      counter.textContent = String(index + 1).padStart(2, "0") + " / 05";
      dialog.style.setProperty("--shift", (2 - index) * 1.3 + "%");
      if (!reduced.matches) {
        word.animate([
          { opacity: .1, transform: "translateY(55%) rotate(2deg)" },
          { opacity: 1, transform: "translateY(0) rotate(0)" },
        ], { duration: 320, easing: "cubic-bezier(.16,1,.3,1)" });
      }
    }
    const fraction = Math.min(1, (now - wordStarted) / interval);
    const done = index === greetings.length - 1 && fraction === 1 && (ready || elapsed >= 6000);
    const progress = done ? 100 : Math.min(99, Math.floor((index + fraction) * 100 / greetings.length));
    if (bar.value !== progress) {
      bar.value = progress;
      number.textContent = progress + "%";
    }
    if (!done) {
      frame = requestAnimationFrame(advance);
    } else if (reduced.matches) {
      setTimeout(finish, 120);
    } else {
      dialog.dataset.leaving = "";
      setTimeout(finish, 460);
    }
  }
  dialog.showModal();
  frame = requestAnimationFrame(advance);
  window.addEventListener("pagehide", finish, { once: true });
})();
