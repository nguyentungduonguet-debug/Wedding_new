# Wedding New — Soft Luxury

Website thiệp cưới một trang, xây dựng bằng HTML, CSS và JavaScript thuần.

## Nội dung chuẩn của thiệp

Bản thiệp đã chỉnh sửa trong project này là mốc nội dung cho các lần cập nhật tiếp theo. Chỉ thay các thông tin dưới đây khi có yêu cầu mới của chủ thiệp.

- Chú rể: **Tùng Dương**. Cô dâu: **Hoàng Hương**.
- Ngày cưới: **Chủ nhật, 27/12/2026**; âm lịch **19/11/2026**.

| Tiệc | Thời gian | Địa điểm |
| --- | --- | --- |
| Nhà trai | 16h30 | Nhà đa năng, Công ty Supe Phốt Phát và Hóa Chất Lâm Thao |
| Nhà gái | 8h30 và 10h00 | Tư gia nhà gái, phường Bắc An Phụ, thành phố Hải Phòng |

Bì thư bên ngoài dùng tông đỏ, hiển thị **“Trân trọng kính mời + tên khách”**; chạm vào bì thư để mở thiệp. Nội dung bên trong giữ tông kem/olive.

Thứ tự các phần: ảnh bìa, lời mời, thời gian và địa điểm của hai gia đình, câu chuyện, album, xác nhận tham dự, đếm ngược, lời cảm ơn.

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

## Website và cập nhật nội dung

- Website công khai: https://nguyentungduonguet-debug.github.io/Wedding_new/
- Nhánh nguồn: `main`.
- Thông tin cô dâu, chú rể, ngày giờ, địa điểm, ảnh và endpoint RSVP nằm trong `config/wedding-config.js`. Nội dung dự phòng trong `index.html` cần khớp với cấu hình.

Khi có chỉnh sửa tiếp theo, cập nhật trên project hiện tại, kiểm tra giao diện và đưa thay đổi lên nhánh `main` để xuất bản tại cùng địa chỉ website. Các link mời đã gửi tiếp tục mở nội dung mới; không cần tạo lại link khi chỉ thay nội dung thiệp.

## Link cá nhân hóa

Tham số `to` chứa tên khách và được hiển thị trên bì thư cùng phần lời mời bên trong. Tham số `id` là mã riêng của khách, được gửi kèm xác nhận tham dự.

Ví dụ link công khai:
`https://nguyentungduonguet-debug.github.io/Wedding_new/?id=KH001&to=Nguyen%20Van%20An`

Khi tạo link, mã hóa tên khách bằng `URLSearchParams` hoặc `encodeURIComponent` để giữ đúng dấu tiếng Việt và các ký tự đặc biệt. Khi cập nhật nội dung website, giữ nguyên `id` và `to` trong những link đã tạo.

## RSVP → Google Sheets
Đã chuẩn bị mã Google Apps Script tại `google-apps-script/Code.gs` và luồng gửi form tại `js/rsvp.js`. Hướng dẫn triển khai từng bước nằm trong `GOOGLE_SHEETS_RSVP.md`.

`rsvpEndpoint` hiện đã được cấu hình trong `config/wedding-config.js`. Form không yêu cầu nhập họ tên hoặc số điện thoại; tên khách được lấy từ tham số `to` của link để tương thích với endpoint hiện có.

Form gồm lựa chọn có/không tham dự, địa điểm và số người tham dự. Địa điểm có đúng ba lựa chọn: **Nhà trai**, **Nhà gái**, **Cả nhà trai và nhà gái**. Khi chọn có tham dự, khách cần chọn địa điểm; khi chọn không tham dự, mục địa điểm được tắt.

Luồng gửi dùng Google Apps Script với `no-cors`, nên trình duyệt không đọc được phản hồi xác nhận cuối cùng. Việc có cấu hình endpoint không đồng nghĩa đã kiểm chứng dữ liệu được lưu; cần đối chiếu dòng mới trong tab `RSVP` khi thực hiện một lần gửi kiểm tra được cho phép. Các lần kiểm tra giao diện và link cá nhân hóa không tự gửi RSVP.
