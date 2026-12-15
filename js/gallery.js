(() => {
  const cfg = window.WEDDING_CONFIG || {};
  const grid = document.getElementById("galleryGrid");
  const lightbox = document.getElementById("lightbox");
  const fullImage = document.getElementById("lightboxImage");
  const photos = cfg.images?.gallery || [];
  if (!grid || !lightbox || !fullImage || !photos.length) return;

  grid.classList.add("gallery-slideshow", "gallery-horizontal");
  grid.setAttribute("aria-roledescription", "trình chiếu ảnh cưới tự động");
  const stage = document.createElement("button");
  stage.type = "button";
  stage.className = "gallery-stage gallery-track-stage";
  stage.setAttribute("aria-label", "Mở lớn ảnh cưới đang trình chiếu");

  const track = document.createElement("span");
  track.className = "gallery-motion-track";
  const current = document.createElement("img");
  const incoming = document.createElement("img");
  for (const img of [current, incoming]) {
    img.className = "gallery-slide-image";
    img.alt = "";
    img.draggable = false;
    track.append(img);
  }
  stage.append(track);
  const foot = document.createElement("div");
  foot.className = "gallery-slide-footer";
  const count = document.createElement("span");
  count.className = "gallery-slide-counter";
  count.setAttribute("aria-live", "off");
  const caption = document.createElement("span");
  caption.textContent = "NHỮNG KHOẢNH KHẮC CỦA CHÚNG MÌNH";
  foot.append(count, caption);
  grid.append(stage, foot);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const advanceMs = 3800;
  let index = 0, timer, moving = false, visible = false, lightboxOpen = false, resumeFocus;
  const preload = photos.map(src => {
    const image = new Image();
    image.src = src;
    return image;
  });

  function setCount() { count.textContent = (index + 1) + " / " + photos.length; }
  function initialize() {
    current.src = photos[0];
    current.alt = "Ảnh cưới 1";
    incoming.src = photos[1 % photos.length];
    track.classList.remove("is-moving");
    setCount();
  }
  function stop() { clearInterval(timer); timer = undefined; }
  function play() {
    stop();
    if (!visible || lightboxOpen || document.hidden || photos.length < 2) return;
    timer = setInterval(next, advanceMs);
  }
  function next() {
    if (moving || lightboxOpen) return;
    const nextIndex = (index + 1) % photos.length;
    if (reducedMotion.matches) {
      index = nextIndex;
      current.src = photos[index];
      current.alt = "Ảnh cưới " + (index + 1);
      setCount();
      return;
    }
    moving = true;
    incoming.src = photos[nextIndex];
    incoming.alt = "Ảnh cưới " + (nextIndex + 1);
    track.classList.add("is-moving");
    const finish = () => {
      track.classList.remove("is-moving");
      current.src = photos[nextIndex];
      current.alt = "Ảnh cưới " + (nextIndex + 1);
      index = nextIndex;
      setCount();
      moving = false;
    };
    window.setTimeout(finish, 800);
  }
  initialize();
  stage.addEventListener("click", () => open(index));
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : play());
  const observer = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    if (visible) play(); else stop();
  }, { threshold: .2 });
  observer.observe(grid);

  function open(i) {
    resumeFocus = document.activeElement;
    index = (i + photos.length) % photos.length;
    fullImage.src = photos[index];
    fullImage.alt = "Khoảnh khắc cưới " + (index + 1);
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
    initializeAt(index);
    (resumeFocus || stage).focus({ preventScroll: true });
    play();
  }
  function initializeAt(i) {
    current.src = photos[i];
    current.alt = "Ảnh cưới " + (i + 1);
    incoming.src = photos[(i + 1) % photos.length];
    track.classList.remove("is-moving");
    moving = false;
    setCount();
  }
  function openRelative(delta) {
    index = (index + delta + photos.length) % photos.length;
    fullImage.src = photos[index];
    fullImage.alt = "Khoảnh khắc cưới " + (index + 1);
  }
  document.getElementById("lightboxClose").addEventListener("click", close);
  document.getElementById("lightboxPrev").addEventListener("click", () => openRelative(-1));
  document.getElementById("lightboxNext").addEventListener("click", () => openRelative(1));
  lightbox.addEventListener("click", event => { if (event.target === lightbox) close(); });
  document.addEventListener("keydown", event => {
    if (!lightboxOpen) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") openRelative(-1);
    if (event.key === "ArrowRight") openRelative(1);
  });
})();