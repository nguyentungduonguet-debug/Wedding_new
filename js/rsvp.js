(() => {
  const form = document.getElementById('rsvpForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;

  const locationRadios = form.querySelectorAll('input[name="attendanceLocation"]');
  const attendanceRadios = form.querySelectorAll('input[name="attendance"]');
  const syncLocationRequirement = () => {
    const attending = form.querySelector('input[name="attendance"]:checked')?.value === 'yes';
    // Every choice remains available; attendance only changes validation at submission.
    locationRadios.forEach(radio => { radio.required = attending; });
  };
  attendanceRadios.forEach(radio => radio.addEventListener('change', syncLocationRequirement));
  syncLocationRequirement();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form).entries());
    // Preserve visible selections, but omit a venue from a declined RSVP.
    if (data.attendance === 'no') data.attendanceLocation = '';
    const params = new URLSearchParams(location.search);
    data.guestToken = params.get('id') || '';
    data.recipient = params.get('to') || '';
    // Keep the existing RSVP endpoint compatible without asking guests to enter a name.
    data.guestName = data.recipient.trim().slice(0, 100) || 'Khách mời';
    data.submittedAt = new Date().toISOString();

    const endpoint = String(window.WEDDING_CONFIG?.rsvpEndpoint || '').trim();
    const button = form.querySelector('button[type=submit]');
    if (!button) return;

    button.disabled = true;
    button.textContent = 'ĐANG GỬI...';
    status.textContent = '';
    status.className = 'form-status';

    try {
      if (!endpoint) {
        status.textContent = 'Form đang ở chế độ xem thử. Hãy cấu hình rsvpEndpoint trong config/wedding-config.js để lưu dữ liệu.';
        status.className = 'form-status is-demo';
        return;
      }

      // Use a simple URL-encoded POST. no-cors avoids the browser preflight
      // limitation of Apps Script; its response is opaque and cannot be inspected.
      const body = new URLSearchParams({ payload: JSON.stringify(data) });
      await fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: body.toString()
      });

      status.textContent = 'Đã gửi yêu cầu xác nhận. Cảm ơn bạn! Nếu cần kiểm tra, vui lòng liên hệ cô dâu chú rể.';
      status.className = 'form-status is-success';
      form.reset();
      syncLocationRequirement();
    } catch (error) {
      console.error('RSVP submit failed:', error);
      status.textContent = 'Chưa gửi được yêu cầu. Vui lòng kiểm tra kết nối mạng và thử lại sau.';
      status.className = 'form-status is-error';
    } finally {
      button.disabled = false;
      button.innerHTML = 'GỬI XÁC NHẬN <span>↗</span>';
    }
  });
})();