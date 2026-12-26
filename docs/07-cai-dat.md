# 07 – Cài đặt

Bước có nhãn **`[NGƯỜI DÙNG]`** do người dùng tự làm. Agent viết hướng dẫn ngắn, chờ người dùng báo xong rồi mới làm tiếp. Tất cả đều miễn phí, không cần thẻ tín dụng.

## Bước 1 – Repo GitHub `[NGƯỜI DÙNG]`

1. Tạo repo **Public** tên `wishdishes` (hoặc tên khác, nhớ báo agent).
2. Chép bộ tài liệu này vào gốc repo.
3. Settings → Pages → Build and deployment → Source: **GitHub Actions**.

App sẽ chạy ở `https://<tên-github>.github.io/<tên-repo>/`.

## Bước 2 – Khung dự án (agent)

- Tạo app Vite + React + TypeScript ở gốc repo, cài thư viện theo `docs/04-kien-truc.md`.
- `vite.config.ts`: `base: '/<tên-repo>/'`.
- `.gitignore` có `.env*` (trừ `.env.example`), `node_modules`, `dist`, `supabase/.temp`.
- Script trong `package.json`: `dev`, `build`, `typecheck`, `lint`, `test`, `e2e`, `check` (= typecheck + lint + test), `db:types`.
- `npx supabase init` để có `supabase/config.toml`.
- Viết `ci.yml`, `deploy.yml`, `keepalive.yml` theo `docs/04-kien-truc.md`. Deploy tạm một trang "Wishdishes đang được nấu…" để thử Pages.

## Bước 3 – Project Supabase `[NGƯỜI DÙNG]`

1. Vào https://supabase.com, đăng ký gói **Free**, tạo project mới. Region gần nhất: Singapore. Lưu mật khẩu database ở chỗ an toàn.
2. Authentication → Sign In / Providers:
   - Email: bật. **Tắt "Allow new users to sign up"** (BM-01). Tắt "Confirm email" cũng được vì chỉ có 2 người.
3. Authentication → URL Configuration: Site URL = địa chỉ GitHub Pages ở bước 1.
4. Authentication → Users → Add user → Create new user: tạo **2 tài khoản** bằng email và mật khẩu của hai người. (Làm sau khi agent đã đẩy migration ở bước 4, để trigger tự tạo `profiles`. Nếu lỡ tạo trước, báo agent.)
5. Gửi cho agent (qua chat là được vì đều công khai): **Project URL**, **Project ref**, khoá **anon/publishable**.
6. Account → Access Tokens: tạo một token. **Không gửi qua chat**, tự dán vào GitHub ở bước 4.

## Bước 4 – GitHub Secrets và Variables `[NGƯỜI DÙNG]`

Repo → Settings → Secrets and variables → Actions.

| Loại | Tên | Giá trị |
| --- | --- | --- |
| Variable | `VITE_SUPABASE_URL` | Project URL |
| Variable | `VITE_SUPABASE_ANON_KEY` | Khoá anon/publishable |
| Variable | `SUPABASE_PROJECT_REF` | Project ref |
| Secret | `SUPABASE_ACCESS_TOKEN` | Token ở bước 3.6 |
| Secret | `SUPABASE_DB_PASSWORD` | Mật khẩu database ở bước 3.1 |

Sau đó agent push lên `main`; `deploy.yml` sẽ đẩy migration và deploy app. Rồi người dùng làm bước 3.4 (tạo 2 tài khoản).

## Bước 5 – Gửi mail bằng Apps Script `[NGƯỜI DÙNG]` (giai đoạn 2)

1. Làm theo phần chú thích đầu file `apps-script/Code.gs`.
2. Tạo `SHARED_SECRET` ngẫu nhiên, ví dụ chạy `openssl rand -hex 32` hoặc dùng trình tạo mật khẩu.
3. Trong editor Apps Script, chạy hàm `testSend` một lần để cấp quyền và kiểm tra mail tới.
4. Supabase → Edge Functions → Secrets (hoặc Project Settings → Edge Functions), thêm:
   - `APPS_SCRIPT_URL` = Web app URL
   - `APPS_SCRIPT_SECRET` = giá trị `SHARED_SECRET`
   - `APP_URL` = địa chỉ GitHub Pages, có `/` ở cuối

Mỗi lần sửa `Code.gs` phải Deploy → Manage deployments → sửa bản hiện có → New version, để URL giữ nguyên.

## Bước 6 – Chạy local (agent)

- Cần Docker để chạy `npx supabase start`. Nếu môi trường của agent không có Docker, viết test DB và chạy chúng trong CI (runner GitHub có sẵn Docker), không bỏ qua test.
- `supabase/seed.sql` chỉ cho local: tạo 2 user giả `an@example.com`, `binh@example.com` (mật khẩu `local-only-123`), khoảng 20 món mẫu đủ mọi category, vài ngày lễ mẫu. Không bao giờ chạy file này lên project thật.
- `.env.local` trỏ tới Supabase local (URL và khoá do `supabase start` in ra).

## Khi Supabase bị tạm dừng

Nếu app báo không kết nối được: vào trang Supabase, mở project, bấm **Restore**. Dữ liệu vẫn còn. Workflow `keepalive` giúp việc này hiếm khi xảy ra; nếu GitHub đã tắt workflow do repo 60 ngày không có commit, vào tab Actions → `keepalive` → **Enable workflow**.
