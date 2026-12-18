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
})();
