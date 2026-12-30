# Quyết định nhỏ của agent

| Việc | Quyết định | Lý do |
| --- | --- | --- |
| T0.2, T0.5 | `base` mặc định `/WoodCorner/`; khi deploy lấy theo tên repo thật (`BASE_PATH`) | Đường dẫn GitHub Pages phải khớp tên repo. Đổi tên repo thì app vẫn chạy. |
| T0.2 | Dùng TypeScript 6.0, chưa lên 7 | `typescript-eslint` hiện chỉ hỗ trợ dưới 6.1. |
| T0.2 | Chấp nhận giấy phép MPL-2.0, MIT-0, BlueOak-1.0.0, CC0-1.0, CC-BY-4.0 ở gói phụ thuộc gián tiếp | Do công cụ build và test kéo theo, đều miễn phí. Thư viện cài trực tiếp vẫn chỉ theo danh sách ở `AGENTS.md` mục 2.1. |
| T0.3 | `ci.yml` chạy typecheck, lint, test, build thành các job song song | Có kết quả sớm hơn, vẫn đủ mọi bước. |
| T0.3 | `deploy.yml` chạy bằng `workflow_run` sau khi `ci` xanh trên `main` | Không deploy khi CI đỏ. |
| T0.5 | Trigger chỉ tạo `profiles` cho 2 tài khoản đầu tiên | Lớp bảo vệ thêm cho BM-01 nếu lỡ bật đăng ký công khai. |
| T0.5 | `deploy.yml` dừng nếu project còn cho đăng ký mới hoặc thiếu Secrets | Không đẩy DB lên khi người lạ còn có thể tạo tài khoản. |
| T0.5 | Cấu hình Supabase nằm ở `supabase/config.jsonc` thay vì `config.toml` | CLI 3.x tạo file dạng này. |
| T0.5 | CI không chạy riêng `db reset` | `supabase start` trên máy mới đã chạy đủ migration và seed. |
| T0.5 | Repo là `Nosyes/WoodCorner`, app vẫn tên Wishdishes. Địa chỉ app: `https://nosyes.github.io/WoodCorner/` | Người dùng chốt ngày 2026-12-30. |
| T0.7 | Link đặt lại mật khẩu dùng kiểu `implicit` | Mở link ở máy khác hoặc trong app Gmail vẫn được. |
| T0.7 | Thêm đường dẫn `#/quen-mat-khau` và `#/them` | F0 cần hai màn này nhưng bảng định tuyến chưa có. |
| T0.7 | Hình vẽ SVG giữ mã màu trong `components/ui/art/` | Màu là một phần của hình, chép nguyên từ prototype; CD-04 vẫn áp cho component. |
| T0.7 | Số chưa đọc trên chuông làm ở T2.5 | Chưa có sự kiện nào trước giai đoạn 2. |
| T0.7 | CI so `database.types.ts` với kết quả `supabase gen types` | Đổi schema mà quên sinh lại kiểu thì CI báo. |
