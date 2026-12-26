# 04 – Kiến trúc

## Tổng quan

```
GitHub Pages (file tĩnh)  ──tải app──▶  Trình duyệt của 2 người dùng
                                            │ supabase-js (khoá công khai)
                                            ▼
                         Supabase: Auth · Postgres + hàm RPC · Edge Function send-mail
                                                                   │ HTTPS + mã bí mật
                                                                   ▼
                                                   Google Apps Script → Gmail
GitHub Actions: CI, deploy, gọi ping 2 lần/tuần cho Supabase không ngủ
```

GitHub Pages chỉ phát file tĩnh, không chạy code server. Dữ liệu và luật nằm ở Supabase. Mail gửi qua Apps Script bằng Gmail của người dùng.

## Giới hạn miễn phí cần tôn trọng

| Dịch vụ | Giới hạn | Cách xử lý |
| --- | --- | --- |
| GitHub Free | Pages chỉ dùng với repo công khai. Actions miễn phí cho repo công khai. | Không commit bí mật. |
| GitHub Actions lịch chạy | Repo công khai không có commit trong 60 ngày thì GitHub tự tắt workflow theo lịch. | Ghi trong README: vào tab Actions bật lại `keepalive`. |
| Supabase Free | DB 500 MB, 500.000 lượt gọi Edge Function/tháng, 2 project đang chạy, không tự sao lưu, project bị tạm dừng nếu ít hoạt động trong 1 tuần. | Workflow `keepalive` gọi `ping()` 2 lần/tuần. Nút xuất JSON để tự sao lưu. Bị dừng thì người dùng bấm Restore trong trang Supabase. |
| Supabase Auth mail có sẵn | Giới hạn rất ít mail mỗi giờ. | Chỉ dùng cho "Quên mật khẩu". Không dùng magic link. |
| Apps Script (Gmail thường) | 100 người nhận mail mỗi ngày. | Đủ cho 2 người. Lỗi thì `mail_status = failed`, có nút gửi lại. |

## Công nghệ

| Việc | Dùng | Giấy phép |
| --- | --- | --- |
| Khung | React 18+, TypeScript strict, Vite | MIT |
| Style | Tailwind CSS | MIT |
| Điều hướng | React Router, **HashRouter** | MIT |
| Dữ liệu | `@supabase/supabase-js`, TanStack Query | MIT |
| Form | React Hook Form, Zod | MIT |
| Biểu đồ | Recharts | MIT |
| Font | `@fontsource/baloo-2`, `@fontsource/nunito` (đóng gói cùng app) | OFL |
| Hoạt ảnh, nhạc | SVG, Canvas 2D, Web Audio có sẵn trong trình duyệt, theo `prototype/rungrinh.html` | Không cần thư viện |
| Test | Vitest, Testing Library, Playwright, pgTAP (qua Supabase CLI) | MIT / Apache / PostgreSQL |
| Lint | ESLint, Prettier | MIT |
| Supabase CLI | `npx supabase` | MIT |

Không thêm thư viện ngoài danh sách nếu chưa kiểm tra giấy phép (xem `AGENTS.md` mục 2.1).

## Cấu trúc thư mục

```
wishdishes/
├─ AGENTS.md  TASKS.md  README.md
├─ docs/                    tài liệu này
├─ prototype/rungrinh.html  mẫu chuẩn hoạt ảnh
├─ apps-script/Code.gs      dán vào Google Apps Script
├─ src/
│  ├─ app/                  router, layout, provider, guard đăng nhập
│  ├─ features/
│  │  ├─ auth/
│  │  ├─ dishes/            F1
│  │  ├─ menus/             F2
│  │  ├─ proposals/         F3, F5
│  │  ├─ gacha/             F4: CookingScene, DishReveal, Summary, sound.ts, useRoll
│  │  ├─ shopping/          F6
│  │  ├─ dashboard/         F7
│  │  ├─ holidays/          F8
│  │  └─ notifications/
│  │     (mỗi feature: api/ components/ index.ts)
│  ├─ components/ui/        Button, Card, Sheet, Dialog, Tag, EmptyState, DishArt…
│  ├─ lib/                  supabase.ts, dates.ts, errors.ts, strings.ts, database.types.ts
│  └─ styles/               tokens.css
├─ supabase/
│  ├─ config.toml
│  ├─ migrations/           0001_schema.sql, 0002_rls.sql, 0003_functions_*.sql …
│  ├─ functions/send-mail/index.ts
│  ├─ tests/                *.test.sql (pgTAP)
│  └─ seed.sql              chỉ cho môi trường local: 2 user giả, món mẫu
├─ e2e/                     Playwright
└─ .github/workflows/       ci.yml, deploy.yml, keepalive.yml
```

## Biến môi trường

| Tên | Ở đâu | Công khai? |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `.env.local`, GitHub Actions variables | Có |
| `VITE_SUPABASE_ANON_KEY` | như trên (khoá anon hoặc publishable) | Có |
| `SUPABASE_ACCESS_TOKEN` | GitHub Actions secrets | **Không** |
| `SUPABASE_PROJECT_REF` | GitHub Actions variables | Có |
| `SUPABASE_DB_PASSWORD` | GitHub Actions secrets | **Không** |
| `APPS_SCRIPT_URL` | Supabase Edge Function secrets | **Không** |
| `APPS_SCRIPT_SECRET` | Supabase Edge Function secrets | **Không** |
| `APP_URL` | Supabase Edge Function secrets, ví dụ `https://<user>.github.io/<repo>/` | Có |

`SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` được Supabase tự cấp cho Edge Function, không cần đặt.

## Workflow GitHub Actions

### `ci.yml` (mỗi pull request và push)

1. `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test` (Vitest).
2. `npx supabase start` (Docker có sẵn trên runner `ubuntu-latest`), `npx supabase db reset`, `npx supabase test db`.
3. `npm run build`, `npx playwright install --with-deps chromium`, `npm run e2e` với Supabase local.

### `deploy.yml` (push vào `main`, sau khi CI xanh)

1. `npx supabase link --project-ref $SUPABASE_PROJECT_REF`
2. `npx supabase db push` (dùng `SUPABASE_DB_PASSWORD`)
3. `npx supabase functions deploy send-mail`
4. `npm run build` với `VITE_*`, rồi deploy thư mục `dist` bằng `actions/upload-pages-artifact` và `actions/deploy-pages`.

`vite.config.ts` đặt `base: '/<tên-repo>/'`.

### `keepalive.yml`

- Lịch `cron: '17 2 * * 1,4'` (2 lần/tuần) và cho chạy tay (`workflow_dispatch`).
- Gọi `POST $VITE_SUPABASE_URL/rest/v1/rpc/ping` với header `apikey` là khoá công khai. Hàm `ping()` chỉ trả về `1`.

## Định tuyến (hash)

| Đường dẫn | Màn |
| --- | --- |
| `#/dang-nhap` | Đăng nhập |
| `#/lich?tuan=2027-01-04` | Lịch theo tuần |
| `#/mon-an`, `#/mon-an/:id` | Danh sách, chi tiết món |
| `#/rung-rinh` | Rung rinh |
| `#/de-xuat`, `#/de-xuat/:id` | Danh sách, chi tiết đề xuất |
| `#/can-mua`, `#/can-mua/:id` | Danh sách cần mua |
| `#/thong-bao` | Thông báo |
| `#/dashboard` | Dashboard |
| `#/ngay-le` | Ngày lễ |

Link trong mail luôn dùng `APP_URL` + một trong các đường dẫn trên.

## Hiệu năng

- JavaScript lần tải đầu dưới 250 KB sau gzip. Rung rinh và Dashboard tách chunk, chỉ tải khi mở.
- Hoạt ảnh mượt 60 khung hình/giây trên điện thoại tầm trung, tối đa 150 giọt nước cùng lúc.
