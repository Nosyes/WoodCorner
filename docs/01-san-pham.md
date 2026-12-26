# 01 – Sản phẩm

## App là gì

Wishdishes là web app giúp **đúng hai người** trong một nhà lên thực đơn: chọn món có sẵn, thêm món mới, random, quay gacha (gọi là **Rung rinh**), hoặc đề xuất cho người kia duyệt. App chạy trên điện thoại là chính, giao diện tiếng Việt, phong cách hoạt hình pastel dễ thương.

## Quyết định đã chốt

- **Người dùng:** đúng 2 tài khoản, quyền ngang nhau. Không có vai trò Admin. Cả hai đều xem được Dashboard.
- **Thêm món, tạo thực đơn:** lưu ngay, không cần duyệt.
- **Đề xuất món, đề xuất thực đơn:** chỉ người còn lại được duyệt.
- **Món Special** (cơm tấm, phở, hủ tiếu…): là món cho cả ngày, chỉ xếp vào thứ Bảy, Chủ nhật hoặc ngày lễ. Ngày có Special thì không có bữa sáng, trưa, tối; chỉ còn được thêm bữa phụ.
- **Chi phí:** 0 đồng.

## Không làm

- AI phân tích ảnh, video. App không gọi API AI nào.
- Tên miền riêng, bất kỳ gói trả phí nào.
- Quản lý kho nguyên liệu (nhà còn gì, hết gì).
- Đăng ký tài khoản công khai.
- Tải ảnh món ăn lên.
- Thông báo đẩy (push notification). Thông báo chỉ có trong app và qua mail.

## Giai đoạn

| Giai đoạn | Nội dung |
| --- | --- |
| 0. Nền móng | Repo, CI, deploy, Supabase, đăng nhập |
| 1. Món và thực đơn | F1, F2 (chưa gửi mail), ngày lễ, xuất JSON |
| 2. Hai người phối hợp | Thông báo, mail, F3 nhập tay, F5, F6, nút gửi mail của F2 |
| 3. Rung rinh | F4 với hoạt ảnh và nhạc, dán JSON từ AI ở F3 |
| 4. Dashboard | F7 |
| 5. Hoàn thiện | Hiệu năng, trợ năng, README, nghiệm thu |

## Thuật ngữ

| Từ | Nghĩa |
| --- | --- |
| Buổi (slot) | `sang`, `trua`, `toi`, `phu` (bữa phụ), `ca_ngay` (chỉ dùng cho Special) |
| Rung rinh | Màn gacha quay món ăn |
| Mắt long lanh | Lượt quay. Mỗi người 5 mắt mỗi ngày |
| Bậc | Độ hiếm của thẻ: xanh dương, tím, vàng, cầu vồng |
| Bảo hiểm (pity) | Quay đủ 20 món chưa có Special thì món thứ 20 chắc chắn là Special |
| Nổ đôi | Thẻ tím, vàng, cầu vồng có thể tặng thêm một món cùng bậc |
| Anh Bếp | Nhân vật chính, chàng trai đeo tạp dề hồng, đứng nấu |
| Anh Chổi | Nhân vật phụ, khăn bandana vàng, cầm chổi, xuất hiện khi ra bậc vàng hoặc cầu vồng |
| Đề xuất | Món hoặc thực đơn gửi cho người kia duyệt |
| Sự kiện (event) | Một dòng trong dòng thời gian, đồng thời là thông báo |
