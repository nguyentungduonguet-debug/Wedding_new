/* Reveal the invitation from its wedding photo cover. */
(() => {
  const gate = document.getElementById('envelopeGate');
  const button = document.getElementById('openEnvelope');
  if (!gate || !button) return;

  const cfg = window.WEDDING_CONFIG || {};
  const coverPhoto = gate.querySelector('[data-cover-photo]');
  const coverSource = cfg.images?.cover || cfg.images?.hero;
  if (coverPhoto && coverSource) coverPhoto.src = coverSource;
  const put = (selector, value) => gate.querySelectorAll(selector).forEach(el => { el.textContent = value; });
  put('[data-groom]', cfg.groom || 'Tùng Dương');
  put('[data-bride]', cfg.bride || 'Hoàng Hương');
  put('[data-monogram]', cfg.monogram || 'D&H');
  const recipient = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 100);
  put('[data-recipient]', recipient || 'Quý khách');
  const date = new Date(cfg.weddingDate || '2026-12-27T00:00:00+07:00');
  if (!Number.isNaN(date.getTime())) {
    const parts = new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh'
    }).formatToParts(date);
    const part = type => parts.find(item => item.type === type)?.value || '';
    put('[data-envelope-date]', part('day') + ' · ' + part('month') + ' · ' + part('year'));
  }

  const background = [...document.querySelectorAll('body > .site-header, body > main, body > footer, body > .lightbox')]
    .map(el => ({ el, inert: el.inert, ariaHidden: el.getAttribute('aria-hidden') }));
  const scrollPosition = { x: window.scrollX, y: window.scrollY };
  let opening = false;
  let finished = false;
  let finishTimer;

  const keepFocus = event => {
    if (!finished && !gate.contains(event.target)) button.focus({ preventScroll: true });
  };

  function finishOpening() {
    if (finished) return;
    finished = true;
    window.clearTimeout(finishTimer);
    document.removeEventListener('focusin', keepFocus);
    background.forEach(({ el, inert, ariaHidden }) => {
      el.inert = inert;
      if (ariaHidden === null) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', ariaHidden);
    });
    document.documentElement.classList.remove('has-envelope');
    document.body.classList.remove('envelope-locked');
    gate.hidden = true;

    let destination = null;
    try {
      const id = decodeURIComponent(location.hash.slice(1));
      const requested = id ? document.getElementById(id) : null;
      if (requested && document.querySelector('main')?.contains(requested)) destination = requested;
    } catch (_) { /* An invalid URL fragment should never prevent opening. */ }
    const focusTarget = (destination?.querySelector('h1, h2') || destination || document.querySelector('main h1'));
    if (focusTarget) {
      const previousTabIndex = focusTarget.getAttribute('tabindex');
      focusTarget.setAttribute('tabindex', '-1');
      focusTarget.focus({ preventScroll: true });
      focusTarget.addEventListener('blur', () => {
        if (previousTabIndex === null) focusTarget.removeAttribute('tabindex');
        else focusTarget.setAttribute('tabindex', previousTabIndex);
      }, { once: true });
    }
    if (destination) destination.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollTo({ left: scrollPosition.x, top: scrollPosition.y, behavior: 'instant' });
    document.dispatchEvent(new CustomEvent('wedding:opened'));
  }

  function openEnvelope() {
    if (opening || finished) return;
    opening = true;
    button.setAttribute('aria-disabled', 'true');
    // Keep this event inside the opening gesture so music can request playback.
    document.dispatchEvent(new CustomEvent('wedding:open'));
    gate.classList.add('is-opening');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishTimer = window.setTimeout(finishOpening, 0);
      return;
    }
    // A fixed fallback also completes opening when CSS animations are unavailable.
    finishTimer = window.setTimeout(finishOpening, 800);
  }

  button.addEventListener('click', openEnvelope);
  gate.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      event.preventDefault();
      button.focus({ preventScroll: true });
    } else if (event.key === 'Escape') {
      event.preventDefault();
      openEnvelope();
    }
  });
  document.addEventListener('focusin', keepFocus);
  // Only lock the page after the opening control is wired up.
  gate.hidden = false;
  document.documentElement.classList.add('has-envelope');
  document.body.classList.add('envelope-locked');
  button.focus({ preventScroll: true });
  // Native fragment navigation can move focus after the initial page parse.
  window.addEventListener('load', () => window.requestAnimationFrame(() => {
    if (!opening && !finished) button.focus({ preventScroll: true });
  }), { once: true });
  background.forEach(({ el }) => {
    el.inert = true;
    el.setAttribute('aria-hidden', 'true');
  });
})();
