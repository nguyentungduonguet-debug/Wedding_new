(() => {
  const form = document.getElementById('rsvpForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;

  const locationRadios = [...form.querySelectorAll('input[name="attendanceLocation"]')];
  const attendanceRadios = [...form.querySelectorAll('input[name="attendance"]')];
  const shuttlePanel = document.getElementById('shuttlePanel');
  const pickupSection = document.getElementById('shuttlePickupSelection');
  const outbound = form.querySelector('input[name="shuttleOutbound"]');
  const returning = form.querySelector('input[name="shuttleReturn"]');
  const self = form.querySelector('input[name="shuttleSelf"]');
  const pickups = [...form.querySelectorAll('input[name="shuttlePickup"]')];
  const shuttleNotice = document.getElementById('shuttleNotice');

  const choice = name => form.querySelector('input[name="' + name + '"]:checked')?.value || '';
  const isAttending = () => choice('attendance') === 'yes';
  const isHaiPhong = () => ['Hải Phòng', 'Cả hai'].includes(choice('attendanceLocation'));
  const isShuttleRelevant = () => isAttending() && isHaiPhong();

  function syncShuttle() {
    const relevant = isShuttleRelevant();
    shuttlePanel.hidden = !relevant;
    shuttlePanel.querySelectorAll('input').forEach(input => { input.disabled = !relevant; });
    const outboundSelected = relevant && outbound.checked;
    pickupSection.hidden = !outboundSelected;
    pickups.forEach(pickup => {
      pickup.disabled = !outboundSelected;
      pickup.required = outboundSelected;
    });
    outbound.setCustomValidity('');
    shuttleNotice.textContent = self.checked && relevant
      ? 'Gia đình đã ghi nhận lựa chọn tự di chuyển của Quý khách'
      : 'Quý khách vui lòng chọn phương án di chuyển để gia đình sắp xếp xe chu đáo';
  }

  function syncForm() {
    const attending = isAttending();
    locationRadios.forEach(radio => { radio.required = attending; });
    syncShuttle();
  }

  attendanceRadios.forEach(radio => radio.addEventListener('change', syncForm));
  locationRadios.forEach(radio => radio.addEventListener('change', () => {
    if (radio.checked && choice('attendance') !== 'yes') {
      const yes = form.querySelector('input[name="attendance"][value="yes"]');
      if (yes) yes.checked = true;
    }
    syncForm();
  }));

  [outbound, returning].forEach(input => input.addEventListener('change', () => {
    if (input.checked) self.checked = false;
    syncShuttle();
  }));
  self.addEventListener('change', () => {
    if (self.checked) {
      outbound.checked = false;
      returning.checked = false;
      pickups.forEach(input => { input.checked = false; });
    }
    syncShuttle();
  });
  pickups.forEach(pickup => pickup.addEventListener('change', syncShuttle));
  syncForm();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (isShuttleRelevant() && !outbound.checked && !returning.checked && !self.checked) {
      shuttleNotice.textContent = 'Vui lòng chọn chiều xe cần sử dụng hoặc chọn tự di chuyển';
      outbound.setCustomValidity('Vui lòng chọn phương án di chuyển');
      outbound.reportValidity();
      outbound.setCustomValidity('');
      return;
    }
    syncForm();
    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form).entries());
    if (data.attendance === 'no') data.attendanceLocation = '';
    const params = new URLSearchParams(location.search);
    data.guestToken = params.get('id') || '';
    data.recipient = params.get('to') || '';
    data.guestName = data.recipient.trim().slice(0, 100) || 'Khách mời';
    data.submittedAt = new Date().toISOString();

    if (isShuttleRelevant()) {
      data.shuttleOutbound = outbound.checked ? 'Có' : 'Không';
      data.shuttleReturn = returning.checked ? 'Có' : 'Không';
      data.shuttleSelf = self.checked ? 'Có' : 'Không';
      data.shuttlePickup = outbound.checked ? choice('shuttlePickup') : '';
      // The current deployed Google Apps Script records a 'Lời nhắn' column.
      // Store shuttle details there without changing the deployed endpoint.
      data.message = [
        'XE ĐƯA ĐÓN HẢI PHÒNG - Chủ nhật 27/12/2026',
        'Chiều đi 07:00 Hà Nội - Hải Phòng: ' + data.shuttleOutbound,
        'Chiều về Hải Phòng - Hà Nội (chưa có giờ): ' + data.shuttleReturn,
        'Tự đi: ' + data.shuttleSelf,
        'Điểm đón: ' + (data.shuttlePickup || 'Không đăng ký chiều đi')
      ].join(' | ');
    } else {
      data.shuttleOutbound = '';
      data.shuttleReturn = '';
      data.shuttleSelf = '';
      data.shuttlePickup = '';
      data.message = '';
    }

    const endpoint = String(window.WEDDING_CONFIG?.rsvpEndpoint || '').trim();
    const button = form.querySelector('button[type=submit]');
    if (!button) return;
    button.disabled = true;
    button.textContent = 'ĐANG GỬI...';
    status.textContent = '';
    status.className = 'form-status';
    try {
      if (!endpoint) {
        status.textContent = 'Form đang ở chế độ xem thử, chưa có nơi lưu xác nhận';
        status.className = 'form-status is-demo';
        return;
      }
      const body = new URLSearchParams({ payload: JSON.stringify(data) });
      await fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: body.toString()
      });
      status.textContent = 'Đã gửi yêu cầu xác nhận, cảm ơn bạn! Nếu cần kiểm tra, vui lòng liên hệ cô dâu chú rể';
      status.className = 'form-status is-success';
      form.reset();
      syncForm();
    } catch (error) {
      console.error('RSVP submit failed:', error);
      status.textContent = 'Chưa gửi được yêu cầu, vui lòng kiểm tra kết nối và thử lại';
      status.className = 'form-status is-error';
    } finally {
      button.disabled = false;
      button.innerHTML = 'GỬI XÁC NHẬN <span>↗</span>';
    }
  });
})();
