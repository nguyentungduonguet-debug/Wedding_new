# RSVP Wedding - Google Sheets đã được cung cấp

## Tài nguyên đã nhận
- Google Sheet: https://docs.google.com/spreadsheets/d/1bhkEXObS3ILhFGNH22rgpbmUNDFbm9B55tL2ogxNf_Y/edit
- Apps Script Web App: https://script.google.com/macros/s/AKfycbysQrFzYleNkiQCaXFEJWDNh3YIrSA482u7PyZhDFpZPGhhHUsEje1XknOCBAGBi0kN/exec
- Website project: D:\Code\Wedding_new

## Cấu hình đã tích hợp
URL Web App đã được điền vào `config/wedding-config.js` trong thuộc tính `rsvpEndpoint`. Form tại `js/rsvp.js` gửi payload URL-encoded gồm `guestName`, `phone`, `attendance`, `guestCount`, `message`, `recipient` (tham số ?to=) và `guestToken` (tham số ?id=).

## Kiểm tra quyền triển khai Apps Script
Tôi đã thử GET URL Web App từ máy tính được kết nối và nhận HTTP 403 Forbidden. Vì vậy endpoint hiện chưa thể xác nhận là truy cập công khai được. Trong Google Apps Script, mở đúng project gắn với Google Sheet ở trên:
1. Deploy → Manage deployments.
2. Chọn deployment Web app → Edit (biểu tượng bút chì).
3. Execute as: Me.
4. Who has access: Anyone (không phải Only myself hoặc Anyone with Google account).
5. Version: New version (nếu đã chỉnh mã) → Deploy.
6. Chấp thuận quyền truy cập theo yêu cầu của Google.
7. Sao chép lại URL Web app kết thúc bằng /exec. Nếu URL đổi, thay rsvpEndpoint trong config.

Nếu tài khoản Google Workspace chặn quyền Anyone, quản trị viên tên miền cần cho phép triển khai Web App công khai hoặc cần dùng một tài khoản Google cá nhân phù hợp.

## Kiểm tra liên kết Sheet
Đảm bảo Apps Script được mở bằng Extensions → Apps Script từ chính Google Sheet có ID `1bhkEXObS3ILhFGNH22rgpbmUNDFbm9B55tL2ogxNf_Y`. Mã phải ghi vào tab `RSVP` của bảng tính này. Nếu Apps Script đang dùng `SpreadsheetApp.getActiveSpreadsheet()`, đây là điều kiện quan trọng.

## Kiểm tra sau khi mở quyền
1. Mở URL /exec trên trình duyệt không đăng nhập hoặc cửa sổ ẩn danh. Phải thấy `Wedding RSVP endpoint is running.`
2. Gửi một bản ghi thử qua form website.
3. Mở Google Sheet → tab RSVP, xác nhận có dòng mới.
4. Kiểm tra Apps Script → Executions nếu không có dữ liệu.

## Lưu ý phản hồi từ website
Form hiện dùng `fetch(..., mode: 'no-cors')`; trình duyệt không thể đọc HTTP status hay JSON trả về. Do đó trạng thái giao diện chỉ là xác nhận request đã được gửi đi, không phải xác nhận dữ liệu đã ghi. Cần kiểm tra sheet trong lần test đầu tiên.

## Cấu trúc dữ liệu kỳ vọng
Thời gian gửi | Họ và tên | Số điện thoại | Tham dự | Số người | Lời nhắn | Tên người nhận thiệp | Mã khách mời | Nguồn
