/** Wedding RSVP -> Google Sheets.
 * Deploy as Web App: Execute as Me; access Anyone.
 */
const SHEET_NAME = 'RSVP';
const HEADERS = ['Thời gian gửi','Họ và tên','Số điện thoại','Tham dự','Địa điểm tham dự','Số người','Lời nhắn','Tên người nhận thiệp','Mã khách mời','Nguồn'];

function doGet() {
  return jsonOutput_({ ok: true, message: 'Wedding RSVP endpoint is running.' });
}

function doPost(e) {
  try {
    const data = parseRequestData_(e);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return jsonOutput_({ ok: false, error: 'Missing payload. Send JSON in a field named payload.' });
    }

    const guestName = cleanText_(data.guestName, 100);
    const phone = cleanText_(data.phone, 25);
    const attendance = data.attendance === 'yes' ? 'Có tham dự' :
      data.attendance === 'no' ? 'Không tham dự' : '';
    const attendanceLocation = data.attendance === 'yes' ? cleanText_(data.attendanceLocation, 30) : '';
    const guestCount = Math.max(1, Math.min(5, Number(data.guestCount) || 1));
    const message = cleanText_(data.message, 600);
    const recipient = cleanText_(data.recipient, 100);
    const guestToken = cleanText_(data.guestToken, 100);

    if (!guestName || !attendance) {
      return jsonOutput_({ ok: false, error: 'Name and attendance are required.' });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      if (!ss) throw new Error('This Apps Script is not bound to the destination Google Sheet.');
      let sheet = ss.getSheetByName(SHEET_NAME);
      if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

      if (sheet.getLastRow() > 0 && sheet.getRange(1, 5).getValue() !== 'Địa điểm tham dự') {
        sheet.insertColumnBefore(5);
        sheet.getRange(1, 5).setValue('Địa điểm tham dự');
      }

      if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
        sheet.setFrozenRows(1);
        sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      }

      sheet.appendRow([
        new Date(), safeCell_(guestName), safeCell_(phone), attendance,
        safeCell_(attendanceLocation), guestCount, safeCell_(message), safeCell_(recipient),
        safeCell_(guestToken), 'Wedding website'
      ]);
    } finally {
      lock.releaseLock();
    }

    return jsonOutput_({ ok: true, message: 'RSVP saved.' });
  } catch (error) {
    console.error(error && error.stack ? error.stack : error);
    return jsonOutput_({ ok: false, error: String(error && error.message ? error.message : error) });
  }
}

/**
 * Accepts all common Apps Script POST shapes:
 * 1) URL-encoded form: payload=<JSON> (used by the current website)
 * 2) Raw JSON request body
 * 3) URL-encoded form fields sent directly (guestName, attendance, ...)
 */
function parseRequestData_(e) {
  if (!e) return null;

  const params = e.parameter || {};
  if (params.payload) {
    return typeof params.payload === 'string' ? JSON.parse(params.payload) : params.payload;
  }

  const raw = e.postData && e.postData.contents ? String(e.postData.contents).trim() : '';
  if (raw) {
    const contentType = String(e.postData.type || '').toLowerCase();
    if (contentType.indexOf('application/json') !== -1 || raw.charAt(0) === '{') {
      return JSON.parse(raw);
    }

    // Apps Script normally fills e.parameter for form-urlencoded requests.
    // This fallback also handles runtimes where only postData.contents is populated.
    const match = raw.match(/(?:^|&)payload=([^&]*)/);
    if (match) return JSON.parse(decodeURIComponent(match[1].replace(/\+/g, ' ')));
  }

  // Also accept direct form fields for easier testing/integration.
  if (params.guestName || params.attendance) return params;
  return null;
}

function cleanText_(value, maxLength) {
  return String(value == null ? '' : value).trim().slice(0, maxLength);
}

function safeCell_(value) {
  const text = String(value == null ? '' : value);
  return ['=', '+', '@', '-'].indexOf(text.charAt(0)) >= 0 ? "'" + text : text;
}

function jsonOutput_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
