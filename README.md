# Wishdishes – Bộ tài liệu cho agent

Bộ tài liệu này đủ để một agent lập trình dựng app Wishdishes từ repo trống đến khi chạy được trên GitHub Pages. Mọi thứ dùng gói miễn phí, chi phí 0 đồng.

## Cách dùng

1. Tạo một repo **công khai** trống trên GitHub (xem `docs/07-cai-dat.md`, bước 1).
2. Chép toàn bộ thư mục này vào gốc repo, giữ nguyên cấu trúc.
3. Mở agent trong repo và nói: **"Đọc AGENTS.md rồi làm theo TASKS.md từ đầu đến cuối."**
4. Khi agent dừng ở bước có nhãn `[NGƯỜI DÙNG]`, bạn tự làm bước đó (tạo tài khoản, dán khoá bí mật…), rồi bảo agent làm tiếp.

## Trong bộ này có gì

| File | Nội dung |
| --- | --- |
| `AGENTS.md` | Luật làm việc của agent. Agent đọc file này đầu tiên. |
| `TASKS.md` | Danh sách việc theo thứ tự, mỗi việc có điều kiện hoàn thành. |
| `docs/01-san-pham.md` | App là gì, phạm vi, những gì không làm, thuật ngữ. |
| `docs/02-quy-tac.md` | Toàn bộ quy tắc nghiệp vụ có mã (TD, RR, MA, DX, BM). |
| `docs/03-chuc-nang.md` | Chức năng F1–F7 và tiêu chí nghiệm thu. |
| `docs/04-kien-truc.md` | Công nghệ, giới hạn miễn phí, cấu trúc thư mục, quy ước code, deploy. |
| `docs/05-database.md` | SQL tạo bảng, phân quyền, đặc tả từng hàm DB, mã lỗi. |
| `docs/06-giao-dien.md` | Màu, chữ, các màn hình, hoạt ảnh Rung rinh, âm thanh. |
| `docs/07-cai-dat.md` | Các bước cài đặt, phần nào người dùng làm, phần nào agent làm. |
| `docs/08-kiem-thu.md` | Test bắt buộc và cách chạy. |
| `prototype/rungrinh.html` | Bản chơi thử Rung rinh. Đây là mẫu chuẩn cho hình vẽ, hoạt ảnh và nhạc. |
| `apps-script/Code.gs` | Code gửi mail bằng Gmail, dán vào Google Apps Script. |

## Những việc chỉ bạn làm được

Agent không tạo tài khoản và không gõ mật khẩu thay bạn. Bạn sẽ cần:

- Một tài khoản GitHub, một tài khoản Supabase, một tài khoản Gmail (đều miễn phí).
- Tạo 2 tài khoản đăng nhập cho hai người dùng trong Supabase.
- Dán các khoá vào GitHub Secrets, Supabase Secrets và Apps Script.

Chi tiết từng bước nằm ở `docs/07-cai-dat.md`.
