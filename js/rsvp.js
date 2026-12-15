(() => {
  const form = document.getElementById('rsvpForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;

  const choice = name => form.querySelector('input[name="' + name + '"]:checked')?.value || '';
  const selectedLocation = () => choice('attendanceLocation');
  const attending = () => choice('attendance') === 'yes';
  const locationRadios = [...form.querySelectorAll('input[name="attendanceLocation"]')];

  function buildShuttle(opts) {
    const panel = document.getElementById(opts.panel);
    const outbound = form.querySelector('input[name="' + opts.prefix + 'Outbound"]');
    const returning = form.querySelector('input[name="' + opts.prefix + 'Return"]');
    const self = form.querySelector('input[name="' + opts.prefix + 'Self"]');
    const notice = document.getElementById(opts.notice);
    const pickupSection = opts.pickupSection ? document.getElementById(opts.pickupSection) : null;
    const pickups = opts.pickupName ? [...form.querySelectorAll('input[name="' + opts.pickupName + '"]')] : [];

    const relevant = () => attending() && (selectedLocation() === opts.location || selectedLocation() === 'Cả hai');
    const suppressReturn = () => opts.noReturnForBoth && selectedLocation() === 'Cả hai';
    const returnLabel = returning.closest('label');
    const bothReturnNote = opts.noReturnForBoth ? document.getElementById('bothReturnNote') : null;

    function sync() {
      const enabled = relevant();
      panel.hidden = !enabled;
      panel.querySelectorAll('input').forEach(input => { input.disabled = !enabled; });
      // Guests attending both ceremonies return from Phu Tho, never from Hai Phong.
      if (suppressReturn()) returning.checked = false;
      returning.disabled = !enabled || suppressReturn();
      if (returnLabel) returnLabel.hidden = !!suppressReturn();
      if (bothReturnNote) bothReturnNote.hidden = !enabled || !suppressReturn();
      const needsPickup = enabled && outbound.checked && !!pickupSection;
      if (pickupSection) pickupSection.hidden = !needsPickup;
      pickups.forEach(input => { input.disabled = !needsPickup; input.required = needsPickup; });
      outbound.setCustomValidity('');
      notice.textContent = self.checked && enabled
        ? 'Gia đình đã ghi nhận lựa chọn tự di chuyển của Quý khách'
        : 'Quý khách vui lòng chọn phương án di chuyển để gia đình sắp xếp xe chu đáo';
    }

    [outbound, returning].forEach(input => input.addEventListener('change', () => {
      if (input.checked) self.checked = false;
      sync();
    }));
    self.addEventListener('change', () => {
      if (self.checked) {
        outbound.checked = false;
        returning.checked = false;
        pickups.forEach(input => { input.checked = false; });
      }
      sync();
    });
    pickups.forEach(input => input.addEventListener('change', sync));

    function validate() {
      if (!relevant() || outbound.checked || returning.checked || self.checked) return true;
      notice.textContent = 'Vui lòng chọn chiều xe cần sử dụng hoặc chọn tự di chuyển';
      outbound.setCustomValidity('Vui lòng chọn phương án di chuyển');
      outbound.reportValidity();
      outbound.setCustomValidity('');
      return false;
    }

    function serialize(data) {
      const enabled = relevant();
      const yesNo = (value) => value ? 'Có' : 'Không';
      data[opts.prefix + 'Outbound'] = enabled ? yesNo(outbound.checked) : '';
      data[opts.prefix + 'Return'] = enabled ? yesNo(returning.checked && !suppressReturn()) : '';
      data[opts.prefix + 'Self'] = enabled ? yesNo(self.checked) : '';
      const pickup = enabled && outbound.checked
        ? (opts.pickupName ? choice(opts.pickupName) : opts.defaultPickup)
        : '';
      data[opts.prefix + 'Pickup'] = pickup;
      if (!enabled) return '';
      return [
        opts.title + ' 27/12/2026',
        'Chiều đi ' + opts.departure + ': ' + data[opts.prefix + 'Outbound'],
        suppressReturn() ? '' : 'Chiều về ' + (opts.returnRoute || '') + ' (chưa có giờ): ' + data[opts.prefix + 'Return'],
        'Tự đi: ' + data[opts.prefix + 'Self'],
        'Đón: ' + (pickup || 'Không đi chiều đi')
      ].filter(Boolean).join(' | ');
    }
    return {sync, validate, serialize};
  }

  const brideShuttle = buildShuttle({
    prefix: 'shuttle',
    location: 'Hải Phòng',
    panel: 'shuttlePanel',
    notice: 'shuttleNotice',
    pickupSection: 'shuttlePickupSelection',
    pickupName: 'shuttlePickup',
    title: 'XE HẢI PHÒNG',
    departure: '07:00 HN-HP',
    returnRoute: 'Hải Phòng-Hà Nội',
    noReturnForBoth: true
  });
  const groomShuttle = buildShuttle({
    prefix: 'groomShuttle',
    location: 'Phú Thọ',
    panel: 'groomShuttlePanel',
    notice: 'groomShuttleNotice',
    defaultPickup: '115 Trần Duy Hưng, Hà Nội',
    title: 'XE PHÚ THỌ',
    departure: '13:30 HN-PT',
    returnRoute: 'Phú Thọ-Hà Nội'
  });
  const shuttles = [brideShuttle, groomShuttle];

  function syncForm() {
    const needsLocation = attending();
    locationRadios.forEach(input => { input.required = needsLocation; });
    shuttles.forEach(shuttle => shuttle.sync());
  }
  form.querySelectorAll('input[name="attendance"]').forEach(input => input.addEventListener('change', syncForm));
  locationRadios.forEach(input => input.addEventListener('change', () => {
    if (input.checked && !attending()) form.querySelector('input[name="attendance"][value="yes"]').checked = true;
    syncForm();
  }));
  syncForm();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    syncForm();
    for (const shuttle of shuttles) if (!shuttle.validate()) return;
    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form).entries());
    if (data.attendance === 'no') data.attendanceLocation = '';
    const params = new URLSearchParams(location.search);
    data.guestToken = params.get('id') || '';
    data.recipient = params.get('to') || '';
    data.guestName = data.recipient.trim().slice(0, 100) || 'Khách mời';
    data.submittedAt = new Date().toISOString();
    // The deployed Google Apps Script stores extra transport information in its "Lời nhắn" column.
    data.message = shuttles.map(shuttle => shuttle.serialize(data)).filter(Boolean).join(' || ');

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
