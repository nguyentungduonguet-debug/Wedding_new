(() => {
  const cfg = window.WEDDING_CONFIG || {};
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  const photos = cfg.images?.gallery || [];
  const lightbox = document.getElementById("lightbox");
  const fullImage = document.getElementById("lightboxImage");
  if (!photos.length || !lightbox || !fullImage) return;

  grid.classList.add("gallery-slideshow");
  grid.setAttribute("aria-roledescription", "trình chiếu ảnh cưới");

  const stage = document.createElement("button");
  stage.type = "button";
  stage.className = "gallery-stage";
  stage.setAttribute("aria-label", "Phóng to ảnh đang hiển thị");

  const photo = document.createElement("img");
  photo.className = "gallery-current-photo";
  photo.alt = "Ảnh cưới 1";
  photo.loading = "lazy";
  stage.append(photo);

  const back = document.createElement("button");
  back.type = "button";
  back.className = "gallery-slide-arrow gallery-slide-prev";
  back.textContent = "‹";
  back.setAttribute("aria-label", "Ảnh trước");

  const forward = document.createElement("button");
  forward.type = "button";
  forward.className = "gallery-slide-arrow gallery-slide-next";
  forward.textContent = "›";
  forward.setAttribute("aria-label", "Ảnh tiếp theo");

  const foot = document.createElement("div");
  foot.className = "gallery-slide-footer";
  const indicator = document.createElement("span");
  indicator.className = "gallery-slide-counter";
  indicator.setAttribute("aria-live", "polite");
  const caption = document.createElement("span");
  caption.textContent = "NHỮNG KHOẢNH KHẮC CỦA CHÚNG MÌNH";
  foot.append(indicator, caption);
  grid.append(stage, back, forward, foot);

  let active = 0;
  let timer = null;
  let visible = false;
  let lightboxOpen = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function render(index) {
    active = (index + photos.length) % photos.length;
    photo.classList.remove("gallery-photo-in");
    photo.src = photos[active];
    photo.alt = "Khoảnh khắc cưới " + (active + 1) + " trên " + photos.length;
    indicator.textContent = (active + 1) + " / " + photos.length;
    if (!reducedMotion.matches) {
      void photo.offsetWidth;
      photo.classList.add("gallery-photo-in");
    }
  }

  function stop() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }
  function play() {
    stop();
    if (!visible || lightboxOpen || reducedMotion.matches || document.hidden) return;
    timer = window.setInterval(() => render(active + 1), 4000);
  }
  function change(step) {
    render(active + step);
    play();
  }

  back.addEventListener("click", () => change(-1));
  forward.addEventListener("click", () => change(1));
  stage.addEventListener("click", () => open(active));
  grid.addEventListener("mouseenter", stop);
  grid.addEventListener("mouseleave", play);
  grid.addEventListener("focusin", stop);
  grid.addEventListener("focusout", event => {
    if (!grid.contains(event.relatedTarget)) play();
  });
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : play());

  const observer = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    if (visible) play(); else stop();
  }, { threshold: .25 });
  observer.observe(grid);

  function open(index) {
    active = (index + photos.length) % photos.length;
    fullImage.src = photos[active];
    fullImage.alt = "Khoảnh khắc cưới " + (active + 1);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    lightboxOpen = true;
    stop();
    document.getElementById("lightboxClose").focus();
  }
  function close() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    lightboxOpen = false;
    stage.focus({ preventScroll: true });
    play();
  }
  document.getElementById("lightboxClose").addEventListener("click", close);
  document.getElementById("lightboxPrev").addEventListener("click", () => open(active - 1));
  document.getElementById("lightboxNext").addEventListener("click", () => open(active + 1));
  lightbox.addEventListener("click", event => { if (event.target === lightbox) close(); });
  document.addEventListener("keydown", event => {
    if (!lightboxOpen) {
      if (!grid.contains(document.activeElement)) return;
      if (event.key === "ArrowLeft") { event.preventDefault(); change(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); change(1); }
      return;
    }
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") open(active - 1);
    if (event.key === "ArrowRight") open(active + 1);
  });
  render(0);
})();