# Bảng quản lý xác nhận thiệp cưới (riêng tư)

Google Sheet gốc: https://docs.google.com/spreadsheets/d/1bhkEXObS3ILhFGNH22rgpbmUNDFbm9B55tL2ogxNf_Y/edit

## Mục tiêu
- `RSVP`: Nhật ký gốc, một dòng mỗi lượt khách nhấn GỬI XÁC NHẬN.
- `DANH_SACH_KHACH`: Danh sách riêng tư gồm Mã khách / Tên khách / Link thiệp (lấy từ Excel); **không công khai**.
- `THEO_DOI_KHACH`: Mỗi mã khách một dòng, phản hồi mới nhất; có các lựa chọn Phú Thọ, Hải Phòng, cả hai; xe đi/về từng bên, địa điểm đón, tự đi, thời điểm, số lần gửi, ghi chú.
- `TONG_QUAN`: Tổng khách, đã/chưa phản hồi, từng địa điểm, số người đăng ký từng chiều xe.

## Bước kích hoạt thực tế
**Quan trọng:** Chỉnh file `google-apps-script/Code.gs` ở ổ D không tự cập nhật Apps Script đang chạy trên Google.

1. Mở Google Sheet ở link trên bằng tài khoản sở hữu; **không** bật chia sẻ `Anyone with the link`.
2. Tạo tab `DANH_SACH_KHACH` và nhập đủ 3 cột A:B:C với tiêu đề `Mã khách | Tên khách | Link thiệp`. Dùng file `Danh_sach_khach_Google_Sheets.csv` gửi trong cuộc trò chuyện (chỉ nhập vào bảng riêng tư).
3. Chọn **Tiện ích mở rộng → Apps Script**, thay mã trong `Code.gs` của project đang liên kết bằng mã tại `D:\Code\Wedding_new\Wedding_new\google-apps-script\Code.gs`. Lưu lại.
4. Trong Apps Script, chọn hàm `setupGuestDashboard` rồi bấm **Run** một lần, đồng ý cấp quyền Google cho ứng dụng do bạn sở hữu. Bảng sẽ tạo các tab và lấy lại những xác nhận cũ trong `RSVP`.
5. Chọn **Deploy → Manage deployments → Edit** deployment Web app đang sử dụng → **Version: New version** → **Deploy**. Giữ `Execute as: Me` và `Who has access: Anyone` để khách không phải đăng nhập. Không đổi endpoint trừ khi URL Web app thay đổi.
6. Kiểm tra bằng **một link thử riêng**, gửi xác nhận thật rồi mở `RSVP`, `THEO_DOI_KHACH` và `TONG_QUAN`. Nếu không có dòng mới, kiểm tra **Apps Script → Executions** và quyền Web app. Sau thử nghiệm, xóa phản hồi thử nếu cần.

## Vận hành
- Chỉ tính một phản hồi khi khách bấm nút **GỬI XÁC NHẬN**; các lần bấm thử tùy chọn **không tự ghi dữ liệu**.
- Khách có thể gửi lại: tab theo dõi hiển thị **lựa chọn mới nhất**, cột số lần phản hồi tăng; tab `RSVP` vẫn giữ mọi lượt gửi.
- Mã khách từ `?id=` giúp nhận diện đúng người trong link mời riêng. Với link chung không có mã, tên mặc định `Khách mời` có thể trùng, không nên dùng link chung khi cần thống kê chính xác.
- Khi chọn cả hai lễ, chiều về **Phú Thọ → Hà Nội**; không đăng ký chiều về từ Hải Phòng.
- Do form không yêu cầu số điện thoại hay số lượng khách, những thông tin này **không thể tự suy ra**.
- Website dùng `fetch(..., mode:'no-cors')`, nên thông báo trên màn hình **không chứng minh** dòng đã được ghi. Hãy xác nhận trong Sheet.
- Bảng Excel trong chat là **bản mẫu/bản sao thủ công**, không tự đồng bộ với Google Sheet. Bảng Google Sheet mới là nơi tự động cập nhật sau bước kích hoạt.
