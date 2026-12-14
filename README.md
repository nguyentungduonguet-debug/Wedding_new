# Wedding New — Soft Luxury

Website thiệp cưới một trang, xây dựng bằng HTML, CSS và JavaScript thuần.

## Nội dung chuẩn của thiệp

Bản thiệp đã chỉnh sửa trong project này là mốc nội dung cho các lần cập nhật tiếp theo. Chỉ thay các thông tin dưới đây khi có yêu cầu mới của chủ thiệp.

- Chú rể: **Tùng Dương**. Cô dâu: **Hoàng Hương**.
- Ngày cưới: **Chủ nhật, 27/12/2026**; âm lịch **19/11/2026**.

| Tiệc | Nghi lễ | Thời gian | Địa điểm |
| --- | --- | --- | --- |
| NHÀ TRAI * PHÚ THỌ | LỄ THÀNH HÔN | 16h30 | TẠI NHÀ ĐA NĂNG — Công ty Supe Phốt Phát và Hóa Chất Lâm Thao |
| NHÀ GÁI * HẢI PHÒNG | LỄ VU QUY | 10h00 | TẠI TƯ GIA NHÀ GÁI — Phường Bắc An Phụ, thành phố Hải Phòng |

Tên nghi lễ nằm ở dòng riêng dưới tiêu đề từng bên. Liên kết chỉ đường nhà gái dùng nguyên URL Google Maps người dùng đã cung cấp, lưu tại `brideReception.mapUrl` trong `config/wedding-config.js` và đồng bộ trong `index.html`.

Màn hình mở thiệp dùng ảnh cưới `assets/images/hero/cover.jpg`, có nút **MỞ THIỆP** và dòng **“Trân trọng kính mời + tên khách”**. Cả màn hình mở thiệp và phần ảnh bìa chính đều ghi chính xác **“Save a date”**. Trên ảnh bìa chính, tên chú rể, dấu **&** và tên cô dâu được căn giữa trên ba dòng riêng; đã bỏ liên kết **XEM LỜI MỜI**. Nội dung bên trong giữ tông kem/olive.

Câu lời mời: **“Đến dự tiệc mừng Lễ Vu Quy và Lễ Thành Hôn của chúng mình”**.

Thứ tự các phần: màn hình mở thiệp bằng ảnh cưới, ảnh bìa chính, lời mời, thời gian và địa điểm của hai gia đình, câu chuyện, album, xác nhận tham dự, đếm ngược, lời cảm ơn.

## Chạy thử
Mở thư mục bằng VS Code và chạy `index.html` với Live Server.

## Cấu trúc
- `index.html`: cấu trúc trang.
- `css/`: giao diện, màn hình mở thiệp, album, hiệu ứng, responsive.
- `js/`: mở thiệp, điều hướng, đếm ngược, album/lightbox, RSVP.
- `config/wedding-config.js`: thông tin cô dâu chú rể, ngày giờ, địa điểm, ảnh và API RSVP.
- `assets/images/hero/cover.jpg`: ảnh cho màn hình mở thiệp và ảnh bìa chính.
- `assets/images/gallery/`: 11 ảnh album cưới.

## Font chữ tiếng Việt
- Be Vietnam Pro: nội dung, menu, biểu mẫu; tối ưu hiển thị tiếng Việt rõ nét.
- Noto Serif: tiêu đề và phần nội dung nhấn mạnh, hỗ trợ dấu tiếng Việt.
- Italianno: chữ viết tay trang trí ngắn.
Font được tải từ Google Fonts; cần kết nối Internet khi mở website. Nếu không tải được, trình duyệt dùng font dự phòng.

## Ảnh
Ảnh có sẵn trong `assets/images` đã được khai báo và gắn vào hero, phần câu chuyện, ảnh kết thúc và album. Muốn thay ảnh, thay file tương ứng hoặc sửa đường dẫn trong `config/wedding-config.js`.

## Nhạc thiệp cưới — tạm hoãn

Theo yêu cầu mới nhất, website hiện chưa tích hợp nhạc hoặc trình phát. Chủ thiệp sẽ gửi tệp nhạc sau; phần nhạc chỉ được bổ sung khi nhận được tệp và yêu cầu tiếp tục.

## Website và cập nhật nội dung

- Website công khai: https://nguyentungduonguet-debug.github.io/Wedding_new/
- Nhánh nguồn: `main`.
- Thông tin cô dâu, chú rể, ngày giờ, địa điểm, ảnh và endpoint RSVP nằm trong `config/wedding-config.js`. Nội dung dự phòng trong `index.html` cần khớp với cấu hình.

Khi có chỉnh sửa tiếp theo, cập nhật trên project hiện tại, kiểm tra giao diện và đưa thay đổi lên nhánh `main` để xuất bản tại cùng địa chỉ website. Các link mời đã gửi tiếp tục mở nội dung mới; không cần tạo lại link khi chỉ thay nội dung thiệp.

## Link cá nhân hóa

Tham số `to` chứa tên khách và được hiển thị trên màn hình mở thiệp cùng phần lời mời bên trong. Tham số `id` là mã riêng của khách, được gửi kèm xác nhận tham dự.

Ví dụ link công khai:
`https://nguyentungduonguet-debug.github.io/Wedding_new/?id=KH001&to=Nguyen%20Van%20An`

Khi tạo link, mã hóa tên khách bằng `URLSearchParams` hoặc `encodeURIComponent` để giữ đúng dấu tiếng Việt và các ký tự đặc biệt. Khi cập nhật nội dung website, giữ nguyên `id` và `to` trong những link đã tạo.

## RSVP → Google Sheets
Đã chuẩn bị mã Google Apps Script tại `google-apps-script/Code.gs` và luồng gửi form tại `js/rsvp.js`. Hướng dẫn triển khai từng bước nằm trong `GOOGLE_SHEETS_RSVP.md`.

`rsvpEndpoint` hiện đã được cấu hình trong `config/wedding-config.js`. Form không yêu cầu nhập họ tên hoặc số điện thoại; tên khách được lấy từ tham số `to` của link để tương thích với endpoint hiện có.

Form gồm lựa chọn có/không tham dự, địa điểm và số người tham dự. Địa điểm có đúng ba lựa chọn: **Nhà trai**, **Nhà gái**, **Cả nhà trai và nhà gái**. Khi chọn có tham dự, khách cần chọn địa điểm; khi chọn không tham dự, mục địa điểm được tắt.

Luồng gửi dùng Google Apps Script với `no-cors`, nên trình duyệt không đọc được phản hồi xác nhận cuối cùng. Việc có cấu hình endpoint không đồng nghĩa đã kiểm chứng dữ liệu được lưu; cần đối chiếu dòng mới trong tab `RSVP` khi thực hiện một lần gửi kiểm tra được cho phép. Các lần kiểm tra giao diện và link cá nhân hóa không tự gửi RSVP.
