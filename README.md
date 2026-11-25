# Wedding New — Soft Luxury

Website thiệp cưới một trang, xây dựng bằng HTML, CSS và JavaScript thuần.

## Chạy thử
Mở thư mục bằng VS Code và chạy `index.html` với Live Server.

## Cấu trúc
- `index.html`: cấu trúc trang.
- `css/`: giao diện, album, hiệu ứng, responsive.
- `js/`: điều hướng, đếm ngược, album/lightbox, RSVP.
- `config/wedding-config.js`: thông tin cô dâu chú rể, ngày giờ, địa điểm, ảnh và API RSVP.
- `assets/images/hero/cover.jpg`: ảnh bìa chính.
- `assets/images/gallery/`: 11 ảnh album cưới.

## Font chữ tiếng Việt
- Be Vietnam Pro: nội dung, menu, biểu mẫu; tối ưu hiển thị tiếng Việt rõ nét.
- Noto Serif: tiêu đề và phần nội dung nhấn mạnh, hỗ trợ dấu tiếng Việt.
- Italianno: chữ viết tay trang trí ngắn.
Font được tải từ Google Fonts; cần kết nối Internet khi mở website. Nếu không tải được, trình duyệt dùng font dự phòng.

## Ảnh
Ảnh có sẵn trong `assets/images` đã được khai báo và gắn vào hero, phần câu chuyện, ảnh kết thúc và album. Muốn thay ảnh, thay file tương ứng hoặc sửa đường dẫn trong `config/wedding-config.js`.

## Cá nhân hóa
Mở `config/wedding-config.js` và cập nhật:
1. Tên chú rể, cô dâu.
2. Ngày giờ cưới và hạn RSVP.
3. Địa điểm, địa chỉ, Google Maps URL.
4. Đường dẫn ảnh nếu thay bộ ảnh hiện tại.

Link cá nhân hóa tên khách:
`index.html?to=Nguyen%20Van%20An`
Có thể thêm mã khách riêng:
`index.html?id=KH001&to=Nguyen%20Van%20An`

## RSVP → Google Sheets
Đã chuẩn bị mã Google Apps Script tại `google-apps-script/Code.gs` và luồng gửi form tại `js/rsvp.js`. Hướng dẫn triển khai từng bước nằm trong `GOOGLE_SHEETS_RSVP.md`.

Mặc định `rsvpEndpoint` vẫn để trống nên form chạy chế độ demo. Sau khi tạo Google Sheet, triển khai Apps Script Web App và dán URL `/exec` vào `config/wedding-config.js`, dữ liệu mới được gửi tới Google Sheet. Do giới hạn CORS của Apps Script, giao diện không đọc được phản hồi xác nhận cuối cùng; cần kiểm tra dòng mới trong tab `RSVP` sau lần gửi thử đầu tiên.

## Lưu ý
Tên và thông tin ngày/địa điểm hiện vẫn là dữ liệu mẫu. Hãy cập nhật dữ liệu chính xác trước khi public.
