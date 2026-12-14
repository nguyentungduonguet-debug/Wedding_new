# Wedding New — Soft Luxury

Website thiệp cưới một trang, xây dựng bằng HTML, CSS và JavaScript thuần.

## Nội dung chuẩn của thiệp

Bản thiệp đã chỉnh sửa trong project này là mốc nội dung cho các lần cập nhật tiếp theo. Chỉ thay các thông tin dưới đây khi có yêu cầu mới của chủ thiệp.

- Chú rể: **Tùng Dương**. Cô dâu: **Hoàng Hương**.
- Ngày cưới: **27.12.2026**. Các vị trí hiển thị ngày dùng định dạng có dấu chấm; số ngày trên ảnh bìa chính và phần thời gian, địa điểm được phóng to. Giao diện không hiển thị dòng thứ hoặc ngày âm lịch.
- Màn hình mở thiệp bằng ảnh cưới ghi **SAVE THE DATE**; phần ảnh bìa chính sau khi mở thiệp ghi **“We're getting married!”**.

| Bên gia đình | Nghi lễ | Thời gian | Địa điểm |
| --- | --- | --- | --- |
| NHÀ GÁI ♥ HẢI PHÒNG | LỄ VU QUY | 10:00 | TẠI TƯ GIA NHÀ GÁI — Phường Bắc An Phụ, thành phố Hải Phòng |
| NHÀ TRAI ♥ PHÚ THỌ | LỄ THÀNH HÔN | 16:30 | TẠI NHÀ ĐA NĂNG — Công ty Supe Phốt Phát và Hóa Chất Lâm Thao |

Nhà gái đứng trước nhà trai. Dấu phân cách giữa bên gia đình và địa phương là hình trái tim; tên nghi lễ nằm ở dòng riêng ngay dưới tiêu đề. Liên kết chỉ đường nhà gái dùng nguyên URL Google Maps người dùng đã cung cấp, lưu tại `brideReception.mapUrl` trong `config/wedding-config.js` và đồng bộ trong `index.html`.

Màn hình mở thiệp dùng ảnh cưới `assets/images/hero/cover.jpg`, có nút **MỞ THIỆP** và dòng **“Trân trọng kính mời + tên khách”**. Trên ảnh bìa chính, tên chú rể, dấu **&** và tên cô dâu được căn giữa trên ba dòng riêng. Nội dung bên trong giữ tông kem/olive.

Phần lời mời bắt đầu trực tiếp bằng tiêu đề **“Trân trọng kính mời”**, tiếp đến là tên khách và câu **“Đến dự tiệc mừng Lễ Vu Quy và Lễ Thành Hôn của chúng mình”**. Phần này không lặp lại ngày hoặc giờ. Câu **“Sự hiện diện và những lời chúc tốt đẹp của bạn sẽ làm ngày vui của chúng mình thêm trọn vẹn.”** hiển thị trên một dòng ở màn hình rộng; trên màn hình nhỏ, chữ được xuống dòng tự nhiên để vẫn dễ đọc.

Phần **HÀNH TRÌNH YÊU THƯƠNG** dùng hai ảnh cưới và ba đoạn văn nhẹ nhàng về sự đồng hành, những điều giản dị trong tình yêu và lời cảm ơn gia đình, bạn bè. Nội dung không gắn thêm mốc thời gian hoặc sự kiện cá nhân chưa được chủ thiệp cung cấp.

Bộ đếm ngược hiển thị số ngày không có số 0 đệm ở đầu, ví dụ **11**. Giờ, phút và giây vẫn hiển thị bằng hai chữ số.

Thứ tự các phần: màn hình mở thiệp bằng ảnh cưới, ảnh bìa chính, lời mời, thời gian và địa điểm của hai gia đình, hành trình yêu thương, album, xác nhận tham dự, quà mừng cưới, đếm ngược, lời cảm ơn.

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
- Great Vibes: tên cô dâu/chú rể và các dòng chữ viết tay.
- Be Vietnam Pro: nội dung, menu, biểu mẫu; tối ưu hiển thị tiếng Việt rõ nét.
- Noto Serif: tiêu đề và phần nội dung nhấn mạnh, hỗ trợ dấu tiếng Việt.
- Italianno: chữ viết tay trang trí ngắn.
Font được tải từ Google Fonts; cần kết nối Internet khi mở website. Nếu không tải được, trình duyệt dùng font dự phòng.

## Ảnh
Ảnh có sẵn trong `assets/images` đã được khai báo và gắn vào hero, phần câu chuyện, ảnh kết thúc và album. Muốn thay ảnh, thay file tương ứng hoặc sửa đường dẫn trong `config/wedding-config.js`.

## Quà mừng cưới — chờ mã QR

Phần `#gifts` nằm sau xác nhận tham dự và trước đếm ngược, gồm **Quà mừng cưới cô dâu** ở trước và **Quà mừng cưới chú rể** ở sau. Mỗi ô hiện tên người nhận cùng dòng **“Mã QR sẽ được cập nhật”** và biểu tượng quà tặng trang trí.

Chủ thiệp sẽ gửi mã QR sau. Hiện chưa có ảnh QR, số tài khoản hoặc liên kết nhận tiền; không tạo dữ liệu thay thế. Khi được cung cấp, chỉ thêm đúng mã QR và thông tin của chủ thiệp.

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

Các lựa chọn có/không tham dự, địa điểm và số người tham dự đều hiển thị sẵn thành các nút chọn, không dùng danh sách thả xuống. Khách có thể chọn địa điểm hoặc số người ngay từ đầu, không cần chọn mục trước để mở mục sau.

Địa điểm có đúng ba lựa chọn: **Phú Thọ** với **16h30** ở phía dưới, **Hải Phòng** với **10h** ở phía dưới, và **Cả hai** với hai khung giờ. Số người có các lựa chọn từ **1 đến 5**, mặc định là **1 người**.

Khi xác nhận có tham dự, khách cần chọn địa điểm trước khi gửi. Các lựa chọn vẫn hiển thị và có thể thao tác khi thay đổi câu trả lời về việc tham dự.

Luồng gửi dùng Google Apps Script với `no-cors`, nên trình duyệt không đọc được phản hồi xác nhận cuối cùng. Việc có cấu hình endpoint không đồng nghĩa đã kiểm chứng dữ liệu được lưu; cần đối chiếu dòng mới trong tab `RSVP` khi thực hiện một lần gửi kiểm tra được cho phép. Các lần kiểm tra giao diện và link cá nhân hóa không tự gửi RSVP.
