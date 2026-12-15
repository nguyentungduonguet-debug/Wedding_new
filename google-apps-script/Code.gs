/** Wedding RSVP to a private Google Sheet, with a per-guest tracking dashboard.
 * The published Web App must be redeployed after this source is updated.
 * DO NOT expose the spreadsheet with "Anyone with the link" access.
 */
const SHEET_NAME = 'RSVP';
const TRACK_SHEET = 'THEO_DOI_KHACH';
const SUMMARY_SHEET = 'TONG_QUAN';
const HEADERS = ['Thời gian gửi','Họ và tên','Số điện thoại','Tham dự','Địa điểm tham dự','Số người','Lời nhắn','Tên người nhận thiệp','Mã khách mời','Nguồn'];
const TRACK_HEADERS = [
  'Mã khách','Tên khách','Link thiệp','Trạng thái','Địa điểm tham dự',
  'HP - xe chiều đi','HP - điểm đón','HP - xe chiều về','HP - tự đi',
  'PT - xe chiều đi','PT - điểm đón','PT - xe chiều về','PT - tự đi',
  'Thời gian phản hồi cuối','Số lần phản hồi','Chi tiết gửi lên','Ghi chú'
];
const INVITE_BASE = 'https://nguyentungduonguet-debug.github.io/Wedding_new/';
// Keep the private guest roster in the Google Sheet tab DANH_SACH_KHACH, not public code.
const ROSTER_SHEET = 'DANH_SACH_KHACH';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Thiệp cưới')
    .addItem('Tạo / làm mới bảng theo dõi', 'setupGuestDashboard')
    .addToUi();
}

function setupGuestDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Chạy từ Google Sheet đã liên kết Apps Script');
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    ensureRosterSheet_(ss);
    const tracker = getOrCreateTracker_(ss);
    seedGuestRows_(tracker);
    rebuildFromRsvp_(ss, tracker);
    createSummary_(ss);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
}

function doGet() {
  // Public health check only. Never return guest records in a public Web App.
  return jsonOutput_({ok:true,message:'Wedding RSVP endpoint is running.'});
}

function doPost(e) {
  try {
    const data = parseRequestData_(e);
    if (!data || typeof data !== 'object' || Array.isArray(data))
      return jsonOutput_({ok:false,error:'Missing payload'});
    const guestName = cleanText_(data.guestName,100);
    const attendance = data.attendance === 'yes' ? 'Có tham dự' :
      data.attendance === 'no' ? 'Không tham dự' : '';
    if (!guestName || !attendance)
      return jsonOutput_({ok:false,error:'Name and attendance required'});

    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      if (!ss) throw new Error('Apps Script must be bound to the invitation Google Sheet');
      const sheet = getOrCreateRsvp_(ss);
      const date = new Date();
      sheet.appendRow([
        date,safeCell_(guestName),safeCell_(data.phone || ''),attendance,
        safeCell_(data.attendance === 'yes' ? data.attendanceLocation : ''),
        Math.max(1,Math.min(5,Number(data.guestCount)||1)),
        safeCell_(data.message || ''),safeCell_(data.recipient || ''),
        safeCell_(data.guestToken || ''),'Wedding website'
      ]);
      // The raw log remains the source of truth even if dashboard rendering fails.
      try {
        const tracker = getOrCreateTracker_(ss);
        seedGuestRows_(tracker);
        recordGuest_(tracker,data,date);
        createSummary_(ss);
      } catch (dashboardError) {
        console.error('Dashboard update failed: '+String(dashboardError));
      }
    } finally { lock.releaseLock(); }
    return jsonOutput_({ok:true,message:'RSVP saved'});
  } catch (error) {
    console.error(error && error.stack ? error.stack : error);
    return jsonOutput_({ok:false,error:String(error && error.message || error)});
  }
}

function getOrCreateRsvp_(ss) {
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() > 0 && sheet.getRange(1,5).getValue() !== 'Địa điểm tham dự') {
    sheet.insertColumnBefore(5);
    sheet.getRange(1,5).setValue('Địa điểm tham dự');
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1,1,1,HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1,1,1,HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}
function getOrCreateTracker_(ss) {
  let sheet = ss.getSheetByName(TRACK_SHEET);
  if (!sheet) sheet = ss.insertSheet(TRACK_SHEET);
  sheet.getRange(1,1,1,TRACK_HEADERS.length).setValues([TRACK_HEADERS]);
  sheet.setFrozenRows(1);
  sheet.getRange(1,1,1,TRACK_HEADERS.length)
    .setBackground('#566751').setFontColor('#ffffff').setFontWeight('bold')
    .setWrap(true).setVerticalAlignment('middle');
  sheet.setRowHeight(1,46);
  sheet.setColumnWidth(1,150);
  sheet.setColumnWidth(2,170);
  sheet.setColumnWidth(3,240);
  sheet.setColumnWidths(4,2,155);
  sheet.setColumnWidths(6,8,150);
  sheet.setColumnWidth(14,180);
  sheet.setColumnWidth(15,125);
  sheet.setColumnWidth(16,380);
  sheet.setColumnWidth(17,220);
  sheet.getRange('N2:N').setNumberFormat('dd/MM/yyyy HH:mm');
  if (!sheet.getFilter()) sheet.getRange(1,1,Math.max(2,sheet.getMaxRows()),TRACK_HEADERS.length).createFilter();
  return sheet;
}

function ensureRosterSheet_(ss) {
  let sheet=ss.getSheetByName(ROSTER_SHEET);
  if (!sheet) sheet=ss.insertSheet(ROSTER_SHEET);
  if (sheet.getLastRow()===0) {
    sheet.getRange(1,1,1,3).setValues([['Mã khách','Tên khách','Link thiệp']]);
    sheet.getRange(1,1,1,3).setBackground('#566751')
      .setFontColor('#ffffff').setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1,170);sheet.setColumnWidth(2,210);sheet.setColumnWidth(3,450);
  }
  return sheet;
}
function seedGuestRows_(sheet) {
  const existing = sheet.getLastRow()>1
    ? sheet.getRange(2,1,sheet.getLastRow()-1,1).getValues().map(row=>String(row[0]))
    : [];
  const roster = sheet.getParent().getSheetByName(ROSTER_SHEET);
  if (!roster || roster.getLastRow()<2) return;
  const entries = roster.getRange(2,1,roster.getLastRow()-1,3).getValues();
  entries.forEach(([id,name,url])=>{
    id=cleanText_(id,100);
    name=cleanText_(name,100);
    if (!id || !name || existing.indexOf(id)>=0) return;
    const invitationUrl = String(url||'').trim()
      || INVITE_BASE+'?id='+encodeURIComponent(id)+'&to='+encodeURIComponent(name);
    const row = [id,safeCell_(name),safeCell_(invitationUrl),'Chưa phản hồi',
      '','','','','','','','','','',0,'',''];
    sheet.getRange(sheet.getLastRow()+1,1,1,row.length).setValues([row]);
    existing.push(id);
  });
}

function recordGuest_(sheet,data,date,backfill) {
  const id = cleanText_(data.guestToken,100);
  const name = cleanText_(data.recipient || data.guestName,100) || 'Khách mời';
  const lastRow = sheet.getLastRow();
  const identifiers = lastRow>1 ? sheet.getRange(2,1,lastRow-1,1).getValues() : [];
  let row = identifiers.findIndex(r=>id && String(r[0])===id)+2;
  if (row<2) {
    // Generic links without a token are tracked by name.
    const names = lastRow>1 ? sheet.getRange(2,2,lastRow-1,1).getValues() : [];
    const n = names.findIndex(r=>String(r[0])===name);
    row = n>=0 ? n+2 : lastRow+1;
  }
  const previous = row<=lastRow ? sheet.getRange(row,1,1,TRACK_HEADERS.length).getValues()[0] : [];
  const flag = k => data[k]==='Có' ? 'Có' : data[k]==='Không' ? 'Không' : '';
  const attendance = data.attendance==='yes' ? 'Có tham dự' : 'Không tham dự';
  const place = data.attendance==='yes' ? cleanText_(data.attendanceLocation,60) : '';
  const link = id ? INVITE_BASE+'?id='+encodeURIComponent(id)+'&to='+encodeURIComponent(name) : '';
  const rowValues = [
    id || previous[0] || '',
    name,
    link || previous[2] || '',
    attendance,place,
    flag('shuttleOutbound'),cleanText_(data.shuttlePickup,100),flag('shuttleReturn'),flag('shuttleSelf'),
    flag('groomShuttleOutbound'),cleanText_(data.groomShuttlePickup,100),
    flag('groomShuttleReturn'),flag('groomShuttleSelf'),
    date,Number(previous[14]||0)+1,cleanText_(data.message,650),previous[16]||''
  ].map((v,i)=>typeof v==='string' ? safeCell_(v) : v);
  sheet.getRange(row,1,1,rowValues.length).setValues([rowValues]);
  sheet.getRange(row,1,1,rowValues.length).setVerticalAlignment('middle');
  sheet.getRange(row,1,1,rowValues.length).setWrap(true);
}

function rebuildFromRsvp_(ss,tracker) {
  const raw = ss.getSheetByName(SHEET_NAME);
  if (!raw || raw.getLastRow()<2) return;
  const values = raw.getRange(2,1,raw.getLastRow()-1,HEADERS.length).getValues();
  // Repeatable rebuild: clear only derived response columns, preserve names, IDs, links and notes.
  if (tracker.getLastRow()>1) {
    const count=tracker.getLastRow()-1;
    tracker.getRange(2,4,count,13).clearContent(); // D:P, keeps manual notes in Q
    tracker.getRange(2,4,count,1).setValues(Array.from({length:count},()=>['Chưa phản hồi']));
    tracker.getRange(2,15,count,1).setValues(Array.from({length:count},()=>[0]));
  }
  values.forEach(record=>{
    const id = String(record[8]||'').trim() || String(record[7]||record[1]||'').trim();
    if (!id) return;
    const extra = parseLegacyMessage_(String(record[6]||''));
    recordGuest_(tracker,Object.assign({
      guestName:record[1],recipient:record[7],guestToken:record[8],
      attendance:record[3]==='Có tham dự'?'yes':'no',
      attendanceLocation:record[4],message:record[6]
    },extra),record[0]);
  });
}
function parseLegacyMessage_(message) {
  const result={};
  const segments=message.split(' || ');
  segments.forEach(segment=>{
    const prefix=segment.includes('XE PHÚ THỌ')?'groomShuttle':
      segment.includes('XE HẢI PHÒNG')?'shuttle':null;
    if (!prefix) return;
    const match=(label)=>{
      const part=segment.split(' | ').find(x=>x.indexOf(label)===0);
      return part ? part.slice(part.lastIndexOf(':')+1).trim() : '';
    };
    result[prefix+'Outbound']=match('Chiều đi');
    result[prefix+'Return']=match('Chiều về');
    result[prefix+'Self']=match('Tự đi');
    result[prefix+'Pickup']=match('Đón:');
  });
  return result;
}

function createSummary_(ss) {
  let sheet=ss.getSheetByName(SUMMARY_SHEET);
  if(!sheet) sheet=ss.insertSheet(SUMMARY_SHEET);
  sheet.getRange('A1:D15').clearContent();
  sheet.getRange('A1:D1').merge().setValue('TỔNG QUAN XÁC NHẬN THIỆP CƯỚI')
    .setBackground('#566751').setFontColor('#ffffff').setFontWeight('bold').setFontSize(15);
  const rows=[
    ['Chỉ tiêu','Số lượng'],['Tổng khách mời', '=COUNTA(\''+TRACK_SHEET+'\'!A2:A)'],
    ['Đã phản hồi', '=COUNTIF(\''+TRACK_SHEET+'\'!D2:D,"Có tham dự")+COUNTIF(\''+TRACK_SHEET+'\'!D2:D,"Không tham dự")'],
    ['Chưa phản hồi', '=COUNTIF(\''+TRACK_SHEET+'\'!D2:D,"Chưa phản hồi")'],
    ['Có tham dự', '=COUNTIF(\''+TRACK_SHEET+'\'!D2:D,"Có tham dự")'],
    ['Không tham dự', '=COUNTIF(\''+TRACK_SHEET+'\'!D2:D,"Không tham dự")'],
    ['Chọn Hải Phòng', '=COUNTIF(\''+TRACK_SHEET+'\'!E2:E,"Hải Phòng")'],
    ['Chọn Phú Thọ', '=COUNTIF(\''+TRACK_SHEET+'\'!E2:E,"Phú Thọ")'],
    ['Chọn cả hai', '=COUNTIF(\''+TRACK_SHEET+'\'!E2:E,"Cả hai")'],
    ['Xe HP chiều đi', '=COUNTIF(\''+TRACK_SHEET+'\'!F2:F,"Có")'],
    ['Xe HP chiều về', '=COUNTIF(\''+TRACK_SHEET+'\'!H2:H,"Có")'],
    ['Xe PT chiều đi', '=COUNTIF(\''+TRACK_SHEET+'\'!J2:J,"Có")'],
    ['Xe PT chiều về', '=COUNTIF(\''+TRACK_SHEET+'\'!L2:L,"Có")']
  ];
  sheet.getRange(3,1,rows.length,2).setValues(rows);
  sheet.getRange('A3:B3').setFontWeight('bold').setBackground('#e9eee6');
  sheet.setColumnWidth(1,260);sheet.setColumnWidth(2,125);
  sheet.setFrozenRows(3);
}

function parseRequestData_(e) {
  if (!e) return null;
  const params=e.parameter||{};
  if (params.payload) return typeof params.payload==='string'?JSON.parse(params.payload):params.payload;
  const raw=e.postData&&e.postData.contents?String(e.postData.contents).trim():'';
  if(raw){
    const contentType=String(e.postData.type||'').toLowerCase();
    if(contentType.indexOf('application/json')!==-1||raw.charAt(0)==='{')return JSON.parse(raw);
    const match=raw.match(/(?:^|&)payload=([^&]*)/);
    if(match)return JSON.parse(decodeURIComponent(match[1].replace(/\+/g,' ')));
  }
  return params.guestName||params.attendance?params:null;
}
function cleanText_(v,maxLength) {return String(v==null?'':v).trim().slice(0,maxLength);}
function safeCell_(v) {const t=String(v==null?'':v);return ['=','+','@','-'].indexOf(t.charAt(0))>=0?"'"+t:t;}
function jsonOutput_(v) {return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);}
