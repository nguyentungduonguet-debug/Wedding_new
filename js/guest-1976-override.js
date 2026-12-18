/* Copy changes only for the requested guest invitation.
   All other invitation URLs keep the existing wording. */
(() => {
  const guestId = new URLSearchParams(window.location.search).get("id");
  if (guestId !== "kh-dc8e1f2de7") return;

  const heading = document.getElementById("weddingDayHeading");
  if (heading) {
    heading.textContent = "Ngày vui ";
    const emphasis = document.createElement("em");
    emphasis.textContent = "của 2 con chúng tôi";
    heading.appendChild(emphasis);
  }

  const invitation = document.querySelector(".invitation .invitation-copy");
  if (invitation) {
    invitation.textContent =
      "Đến dự tiệc mừng Lễ Vu Quy và Lễ Thành Hôn của 2 con chúng tôi";
  }

  // The bride-side celebration is at 09:00 for this guest only.
  const brideTime = document.querySelector("[data-bride-reception-time]");
  if (brideTime) brideTime.textContent = "09:00";

  // Keep the calendar invitation consistent with the on-screen time.
  const calendar = document.querySelector("[data-calendar-link]");
  if (calendar && calendar.href) {
    const url = new URL(calendar.href);
    const details = url.searchParams.get("details");
    if (details && details.includes("10:00")) {
      url.searchParams.set("details", details.replace("10:00", "09:00"));
      calendar.href = url.toString();
    }
  }
})();
