(() => {
  "use strict";
  const audio = document.getElementById("weddingMusic");
  const toggle = document.getElementById("weddingMusicToggle");
  if (!audio || !toggle) return;
  let requested = false;
  audio.volume = 0.55;
  const update = () => {
    const playing = !audio.paused;
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.setAttribute("aria-label", playing ? "Tắt nhạc Váy Cưới" : "Bật nhạc Váy Cưới");
    toggle.title = playing ? "Tắt nhạc Váy Cưới" : "Bật nhạc Váy Cưới";
    const label = toggle.querySelector(".music-label");
    if (label) label.textContent = playing ? "Tắt nhạc" : "Bật nhạc";
    toggle.classList.toggle("is-playing", playing);
  };
  audio.addEventListener("play", update);
  audio.addEventListener("pause", update);
  audio.addEventListener("error", update);
  const tryPlay = () => {
    const result = audio.play();
    if (result && typeof result.catch === "function") result.catch(() => update());
  };
  document.addEventListener("wedding:open", () => {
    requested = true;
    toggle.hidden = false;
    tryPlay();
  });
  document.addEventListener("wedding:opened", () => {
    toggle.hidden = false;
    if (requested && audio.paused) update();
  });
  toggle.addEventListener("click", () => {
    if (audio.paused) tryPlay();
    else audio.pause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !audio.paused) audio.pause();
  });
  update();
})();
