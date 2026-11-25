(() => {
  const cfg = window.WEDDING_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const put = (selector, value) => document.querySelectorAll(selector).forEach(el => { if (value) el.textContent = value; });
  put("[data-groom]", cfg.groom || "Tên chú rể");
  put("[data-bride]", cfg.bride || "Tên cô dâu");
  put("[data-monogram]", cfg.monogram || "M&A");
  put("[data-couple]", (cfg.groom || "Tên chú rể") + " & " + (cfg.bride || "Tên cô dâu"));
  put("[data-rsvp-deadline]", cfg.rsvpDeadline || "trước ngày cưới");
  put("[data-ceremony-time]", cfg.ceremony?.time);
  put("[data-ceremony-place]", cfg.ceremony?.place);
  put("[data-ceremony-address]", cfg.ceremony?.address);
  put("[data-reception-time]", cfg.reception?.time);
  put("[data-reception-place]", cfg.reception?.place);
  put("[data-reception-address]", cfg.reception?.address);
  const map1 = $("[data-ceremony-map]"), map2 = $("[data-reception-map]");
  if (cfg.ceremony?.mapUrl) map1.href = cfg.ceremony.mapUrl; else map1.hidden = true;
  if (cfg.reception?.mapUrl) map2.href = cfg.reception.mapUrl; else map2.hidden = true;
  const date = new Date(cfg.weddingDate || "2026-12-20T09:00:00+07:00");
  if (!Number.isNaN(date.getTime())) {
    const long = new Intl.DateTimeFormat("vi-VN", {weekday:"long",day:"2-digit",month:"2-digit",year:"numeric"}).format(date).toUpperCase();
    const short = new Intl.DateTimeFormat("vi-VN", {day:"2-digit",month:"2-digit",year:"numeric"}).format(date);
    const month = new Intl.DateTimeFormat("en",{month:"short"}).format(date).toUpperCase();
    put("[data-date-long]", long); put("[data-short-date]", short);
    put("[data-day]", String(date.getDate()).padStart(2,"0")); put("[data-month]", month); put("[data-year]", String(date.getFullYear()));
    const calendarEnd = new Date(date.getTime() + 3*60*60*1000);
    const toCal = d => d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
    const title = encodeURIComponent("Lễ cưới " + (cfg.groom || "") + " & " + (cfg.bride || ""));
    const details = encodeURIComponent((cfg.ceremony?.place || "") + " - " + (cfg.ceremony?.address || ""));
    const link = "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+title+"&dates="+toCal(date)+"/"+toCal(calendarEnd)+"&details="+details;
    const cal = $("[data-calendar-link]"); cal.href = link;
  }
  const hero = $(".hero-image"), story1 = $(".story-photo-one"), story2 = $(".story-photo-two"), closing = $(".closing-photo"), day = $(".day-image");
  [[hero,cfg.images?.hero],[story1,cfg.images?.storyOne],[story2,cfg.images?.storyTwo],[closing,cfg.images?.closing],[day,cfg.images?.hero]].forEach(([el,src]) => {
    if (!el || !src) return;
    const img = new Image(); img.onload = () => el.style.backgroundImage = "url('" + src.replace(/'/g,"%27") + "')"; img.src = src;
  });
  const toggle = $("#menuToggle"), nav = $("#mainNav");
  toggle.addEventListener("click", () => { const open = toggle.getAttribute("aria-expanded") !== "true"; toggle.setAttribute("aria-expanded", String(open)); nav.classList.toggle("is-open", open); });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded","false"); }));
  const params = new URLSearchParams(location.search), recipient = params.get("to");
  if (recipient) { const name = recipient.trim().slice(0,100); const input = $("#guestName"); if (input && !input.value) input.value = name; document.title = "Thiệp cưới gửi " + name; }
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); revealObserver.unobserve(entry.target); } }), {threshold:.12});
  document.querySelectorAll(".section-shell,.section-kicker,.story-photo,.story-copy,.event-card,.rsvp-form,.closing-content").forEach(el => revealObserver.observe(el));
})();