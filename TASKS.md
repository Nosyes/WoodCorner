# TASKS.md – Việc cần làm theo thứ tự

Làm từ trên xuống. Mỗi việc xong khi đạt "Xong khi" và `npm run check` xanh. Tick `[x]` rồi commit với mã việc. Việc có `[NGƯỜI DÙNG]`: viết hướng dẫn, dừng chờ.

## Giai đoạn 0 – Nền móng

- [x] **T0.1 [NGƯỜI DÙNG]** Tạo repo công khai và bật Pages (`docs/07-cai-dat.md` bước 1).
- [x] **T0.2** Khung dự án Vite + React + TS, Tailwind với token màu, font `@fontsource`, ESLint, Prettier, Vitest, `.gitignore`, `.env.example`.
  Xong khi: `npm run check` và `npm run build` chạy được.
- [x] **T0.3** Workflow `ci.yml`, `deploy.yml` (tạm chỉ phần build và Pages), `keepalive.yml` (tạm tắt bước gọi ping).
  Xong khi: push lên `main` thì trang tạm hiện ở GitHub Pages.
- [x] **T0.4 [NGƯỜI DÙNG]** Tạo project Supabase, cài Auth, gửi URL, ref, khoá công khai; dán Secrets và Variables (bước 3 và 4, trừ 3.4).
- [x] **T0.5** `supabase init`, migration `0001_schema.sql`, `0002_rls.sql` (gồm `is_member`, `other_member`, `ping`, trigger tạo profile), test BM-02. Bật đủ các bước Supabase trong `deploy.yml` và `keepalive.yml`.
  Xong khi: CI chạy test DB xanh, deploy đẩy được migration lên project thật.
- [x] **T0.6 [NGƯỜI DÙNG]** Tạo 2 tài khoản (bước 3.4). Báo agent tên hiển thị mong muốn.
- [x] **T0.7** F0: đăng nhập, quên mật khẩu, guard, khung app với thanh điều hướng dưới, các trạng thái tải/trống/lỗi dùng chung, `strings.ts`, ánh xạ mã lỗi.
  Xong khi: cả hai tài khoản đăng nhập được trên GitHub Pages; đăng xuất được.

## Giai đoạn 1 – Món và thực đơn

- [x] **T1.1** Bộ UI dùng chung (`components/ui`): Button, Card, Tag theo bậc, Sheet, Dialog, EmptyState có Anh Bếp, `DishArt` theo category (lấy hình từ prototype).
  Xong khi: có trang `#/ui` chỉ hiện ở `?debug=1` để xem các thành phần.
- [x] **T1.2** DB: `save_dish`, `set_dish_status`, `update_display_name` + test MA-01..03.
- [x] **T1.3** F1 giao diện đầy đủ.
- [x] **T1.4** DB: `is_special_day`, `tier_of`, `save_holiday`, `delete_holiday`, `import_holidays`; giao diện Ngày lễ (F8).
- [x] **T1.5** DB: `suggest_menus`, `save_menus` (+ `_save_menus_core`) + test TD-01..09.
- [x] **T1.6** F2 giao diện: Lịch theo tuần, tạo thủ công, random, bảng chọn khi trùng, nhắc TD-02. Chưa có nút gửi mail.
- [x] **T1.7** DB `export_all` + nút Xuất dữ liệu.
- [x] **T1.8** Playwright luồng 1 và 2 (`docs/08-kiem-thu.md` mục 3).

## Giai đoạn 2 – Hai người phối hợp

- [x] **T2.1** DB: `share_menus`, `create_proposal`, `mark_proposal_seen`, `review_proposal`, `cancel_proposal`, `mark_events_read`, `request_resend` + test DX-01..04, DX-06.
- [x] **T2.2** DB: `shopping_suggestions`, `create_shopping_list`, `mark_list_seen`, `toggle_bought` + test DX-05.
- [x] **T2.3** Edge Function `send-mail` (có `MAIL_DRY_RUN`), mẫu mail tiếng Việt, deploy qua `deploy.yml`.
- [x] **T2.4 [NGƯỜI DÙNG]** Cài Apps Script và Secrets của Edge Function (bước 5).
- [x] **T2.5** Màn Thông báo, chuông số chưa đọc, trạng thái mail và nút gửi lại.
- [x] **T2.6** F3 nhập tay (món và thực đơn), F5 duyệt với dòng thời gian, nút "Gửi mail" và "Đề xuất thay vì lưu" ở F2.
- [x] **T2.7** F6 Cần mua.
- [ ] **T2.8** Playwright luồng 3. (Test đã xong và xanh, chờ người dùng xác nhận mail thật.)
  Xong khi: người dùng xác nhận đã nhận được mail thật cho đề xuất, duyệt và cần mua.

## Giai đoạn 3 – Rung rinh

- [x] **T3.1** DB: `_draw_tier`, `roll_gacha`, `gacha_today`, `_simulate_gacha` + test RR-01..10, CD-09 và mô phỏng tỉ lệ.
- [x] **T3.2** Tách prototype thành `CookingScene`, `DishReveal`, `Summary`, `art/`, `useCookingLoop` (`docs/06-giao-dien.md` mục 7). Chạy với dữ liệu giả ở `?debug=1`.
  Xong khi: so cạnh bản chơi thử thì hình và nhịp 4 bậc, nổ đôi, Anh Chổi giống nhau.
- [x] **T3.3** `sound.ts` từ prototype, nút bật nhạc nhớ lựa chọn.
- [x] **T3.4** Nối với `roll_gacha`: `request_id`, thử lại khi lỗi, HA-01..10, mục "Hôm nay đã quay", thanh bảo hiểm, nút ở tổng kết mở F2/F3.
- [x] **T3.5** F3 dán JSON từ AI: nút Copy prompt, Zod, điền form, báo lỗi theo trường.
- [x] **T3.6** Playwright luồng 4 và 5.

## Giai đoạn 4 – Dashboard

- [x] **T4.1** DB `get_dashboard` + test với dữ liệu cố định.
- [x] **T4.2** F7 giao diện với Recharts, tách chunk.

## Giai đoạn 5 – Hoàn thiện và bàn giao

- [x] **T5.1** Kiểm tra ngân sách JS (< 250 KB gzip lần tải đầu), Lighthouse trợ năng ≥ 90 ở màn Lịch và Món ăn, không cuộn ngang ở 320 px.
- [x] **T5.2** README cho người dùng: app là gì, link app, cách thêm ngày lễ mỗi năm, cách sao lưu, Supabase bị dừng thì làm gì, bật lại `keepalive`.
- [x] **T5.3** Rà soát bí mật: tìm trong toàn bộ lịch sử git các chuỗi giống khoá, email thật, mật khẩu. Không được có.
- [ ] **T5.4 [NGƯỜI DÙNG]** Kiểm tra tay trên điện thoại thật theo `docs/08-kiem-thu.md` mục 4.

## Ghi chú của agent

(Agent ghi quyết định nhỏ hoặc vấn đề gặp phải ở đây, kèm mã việc.)

- **T0.5:** Repo là `Nosyes/WoodCorner`, app ở `https://nosyes.github.io/WoodCorner/`. Database đặt ở Frankfurt (`eu-central-1`). Bước deploy Edge Function để tới T2.3 vì chưa có function.
- **T0.5:** Test `NOT_MEMBER` của BM-02 viết cùng hàm RPC ghi dữ liệu đầu tiên (T1.2), vì hiện chưa có hàm nào để gọi.
- **T5.1:** JS lần tải đầu 219 KB gzip. Lighthouse trợ năng 100 ở Lịch, Món ăn, Rung rinh, Dashboard, Đề xuất (dữ liệu giả, bản build). Không cuộn ngang ở 320 px.
- **T5.3:** Quét toàn bộ lịch sử git ngày 2027-01-02: không có khoá, mật khẩu hay email thật.

## Danh sách thử tay (T5.4)

Hai người cùng làm, mỗi người một điện thoại. Cần cả hai tài khoản.

- [ ] Cả hai đăng nhập được ở <https://nosyes.github.io/WoodCorner/>.
- [ ] A gửi một đề xuất món: B nhận được mail, bấm link trong mail mở đúng đề xuất đó.
- [ ] B duyệt: A nhận được mail, món có trong Món ăn.
- [ ] A gửi danh sách cần mua: B nhận được mail. B tick đủ thì A thấy "Đã mua".
- [ ] Rung rinh chạy mượt; bật nhạc thì nghe tiếng, sang app khác thì nhạc dừng.
- [ ] Nút "Bỏ qua" đưa thẳng tới "Mẻ này có gì?". Tải lại trang vẫn thấy mục "Hôm nay đã quay".
- [ ] Xuất dữ liệu tải về một file JSON mở được.
