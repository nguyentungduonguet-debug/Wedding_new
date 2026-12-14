(() => {
  const cfg = window.WEDDING_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const put = (selector, value) => document.querySelectorAll(selector).forEach(el => { if (value) el.textContent = value; });
  put("[data-groom]", cfg.groom || "Tên chú rể");
  put("[data-bride]", cfg.bride || "Tên cô dâu");
  put("[data-monogram]", cfg.monogram || "D&H");
  put("[data-couple]", (cfg.groom || "Tên chú rể") + " & " + (cfg.bride || "Tên cô dâu"));
  put("[data-rsvp-deadline]", cfg.rsvpDeadline || "trước ngày cưới");
  put("[data-lunar-date]", cfg.lunarDate || "");
  [["reception", cfg.reception], ["bride-reception", cfg.brideReception]].forEach(([prefix, reception]) => {
    put(`[data-${prefix}-label]`, reception?.label);
    put(`[data-${prefix}-ceremony]`, reception?.ceremony);
    put(`[data-${prefix}-time]`, reception?.time);
    put(`[data-${prefix}-place]`, reception?.place);
    put(`[data-${prefix}-address]`, reception?.address);
    const map = $(`[data-${prefix}-map]`);
    if (!map) return;
    if (reception?.mapUrl) {
      map.href = reception.mapUrl;
      map.hidden = false;
    } else map.hidden = true;
  });

  const date = new Date(cfg.weddingDate || "2026-12-27T00:00:00+07:00");
  if (!Number.isNaN(date.getTime())) {
    const long = new Intl.DateTimeFormat("vi-VN", {weekday:"long",day:"2-digit",month:"2-digit",year:"numeric"}).format(date).toUpperCase();
    const short = new Intl.DateTimeFormat("vi-VN", {day:"2-digit",month:"2-digit",year:"numeric"}).format(date);
    const month = new Intl.DateTimeFormat("en",{month:"short"}).format(date).toUpperCase();
    put("[data-date-long]", long);
    put("[data-short-date]", short);
    put("[data-day]", String(date.getDate()).padStart(2,"0"));
    put("[data-month]", month);
    put("[data-year]", String(date.getFullYear()));
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    const ymd = d => d.getFullYear() + String(d.getMonth()+1).padStart(2,"0") + String(d.getDate()).padStart(2,"0");
    const title = encodeURIComponent("Tiệc cưới " + (cfg.groom || "") + " & " + (cfg.bride || ""));
    const details = encodeURIComponent([
      ["Nhà trai", cfg.reception, "Chỉ đường"],
      ["Nhà gái", cfg.brideReception, "Chỉ đường"]
    ].filter(([, reception]) => reception).map(([family, reception, mapLabel]) => [
      (reception.label || family) + (reception.time ? ": " + reception.time : ""),
      reception.ceremony || "",
      [reception.place, reception.address].filter(Boolean).join(", "),
      reception.mapUrl ? mapLabel + ": " + reception.mapUrl : ""
    ].filter(Boolean).join("\n")).join("\n\n"));
    const cal = $("[data-calendar-link]");
    if (cal) cal.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + title + "&dates=" + ymd(date) + "/" + ymd(nextDay) + "&details=" + details;
  }

  const hero = $(".hero-image"), story1 = $(".story-photo-one"), story2 = $(".story-photo-two"), closing = $(".closing-photo"), day = $(".day-image");
  [[hero,cfg.images?.hero],[story1,cfg.images?.storyOne],[story2,cfg.images?.storyTwo],[closing,cfg.images?.closing],[day,cfg.images?.hero]].forEach(([el,src]) => {
    if (!el || !src) return;
    const img = new Image();
    img.onload = () => el.style.backgroundImage = "url('" + src.replace(/'/g,"%27") + "')";
    img.src = src;
  });
  const toggle = $("#menuToggle"), nav = $("#mainNav");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded","false");
  }));
  const params = new URLSearchParams(location.search), recipient = params.get("to");
  if (recipient) {
    const name = recipient.trim().slice(0,100), input = $("#guestName");
    if (input && !input.value) input.value = name;
    put("[data-recipient]", name);
    document.title = "Thiệp cưới gửi " + name;
  }
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  }), {threshold:.12});
  document.querySelectorAll(".section-shell,.section-kicker,.story-photo,.story-copy,.event-card,.rsvp-form,.closing-content").forEach(el => revealObserver.observe(el));
})();
