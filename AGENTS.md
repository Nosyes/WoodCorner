# AGENTS.md – Luật làm việc cho agent

Bạn là agent lập trình dựng app **Wishdishes**. Đọc hết file này trước khi làm bất cứ việc gì.

## 1. Thứ tự đọc

1. `AGENTS.md` (file này)
2. `docs/01-san-pham.md` → `docs/08-kiem-thu.md`, theo số thứ tự
3. `prototype/rungrinh.html` (đọc code, mở bằng trình duyệt nếu có thể)
4. `TASKS.md`, rồi làm từng việc theo thứ tự

Khi tài liệu mâu thuẫn nhau, ưu tiên theo thứ tự: `docs/02-quy-tac.md` > `docs/05-database.md` > `docs/03-chuc-nang.md` > phần còn lại. Riêng hình vẽ, hoạt ảnh và âm thanh thì `prototype/rungrinh.html` là chuẩn.

## 2. Luật bắt buộc

### 2.1 Chi phí 0 đồng

App dùng cho cá nhân và chỉ dùng gói miễn phí. **Không được** thêm bất cứ thứ gì cần trả tiền, cần thẻ tín dụng, hoặc chỉ miễn phí trong thời gian dùng thử.

Chỉ được dùng các dịch vụ sau:

| Dịch vụ | Dùng cho | Gói |
| --- | --- | --- |
| GitHub (repo công khai), GitHub Pages, GitHub Actions | Code, chạy web, CI, deploy, giữ Supabase không ngủ | Free |
| Supabase | Đăng nhập, Postgres, hàm DB, một Edge Function | Free |
| Google Apps Script + Gmail | Gửi mail | Tài khoản Gmail thường |

**Cấm:**

- Bất kỳ gói trả phí hay add-on nào: Supabase Pro, tên miền riêng, compute add-on, sao lưu PITR, GitHub Pro…
- Dịch vụ gửi mail có phí hoặc cần tên miền: Resend, SendGrid, Mailgun, Postmark, Amazon SES…
- Gọi API AI bất kỳ (OpenAI, Anthropic, Gemini…). Ô "Copy prompt" ở F3 để người dùng tự dán sang AI chat miễn phí; app không gọi AI.
- Tính năng AI phân tích ảnh, video: không làm.
- Hosting khác, analytics, error tracking có phí hoặc cần đăng ký (Sentry, Vercel Pro…).
- Font, icon, hình, âm thanh, nhạc có bản quyền hoặc cần trả phí. Chỉ dùng thứ tự vẽ bằng code hoặc gói mã nguồn mở có giấy phép MIT, ISC, BSD, Apache-2.0 hoặc OFL.
- Thư viện npm có giấy phép khác các giấy phép trên, hoặc cần khoá API.

Nếu một việc không thể làm miễn phí, **dừng lại và hỏi người dùng**, không tự chọn dịch vụ trả phí.

### 2.2 Bí mật

- Repo là công khai. Không bao giờ commit email thật, mật khẩu, service role key, secret key, mã bí mật Apps Script, file `.env`.
- Thêm `.env*` vào `.gitignore` ngay ở việc đầu tiên. Chỉ commit `.env.example` với giá trị giả.
- Frontend chỉ được chứa URL Supabase và khoá công khai (anon/publishable key).
- Không tự gõ mật khẩu hay tạo tài khoản thay người dùng. Những bước đó có nhãn `[NGƯỜI DÙNG]`.

### 2.3 Luật nghiệp vụ nằm ở DB

- Mọi việc ghi dữ liệu có luật đi qua hàm Postgres (RPC) như `docs/05-database.md` mô tả. Trình duyệt không ghi thẳng vào bảng.
- Kết quả gacha, số lượt còn lại và bộ đếm bảo hiểm chỉ do DB tính. Hoạt ảnh chỉ diễn lại kết quả server trả về.
- Frontend được kiểm tra sớm để báo lỗi nhanh, nhưng không thay thế kiểm tra ở DB.

### 2.4 Quy ước code

- **CD-01:** TypeScript strict, không dùng `any`. Kiểu DB sinh bằng `supabase gen types typescript`.
- **CD-02:** Component không gọi Supabase trực tiếp, chỉ qua hook trong `src/features/*/api`.
- **CD-03:** Các thư mục chức năng không import lẫn nhau, trừ những gì xuất ra ở `index.ts`.
- **CD-04:** Màu, font, bo góc chỉ lấy từ `src/styles` hoặc cấu hình Tailwind. Không viết mã màu trong component.
- **CD-05:** Tên trong code dùng tiếng Anh. Chữ hiển thị dùng tiếng Việt và gom vào `src/lib/strings.ts`.
- **CD-06:** Ngày thực đơn lưu kiểu `date`. "Hôm nay" tính theo `Asia/Ho_Chi_Minh` ở DB. Frontend không dùng `toISOString()` để lấy ngày.
- **CD-07:** Mọi thay đổi DB là một file trong `supabase/migrations/`. Không sửa tay trên trang Supabase.
- **CD-08:** Ghi nhiều bảng phải nằm trong một hàm DB (một transaction). Lỗi một bước thì huỷ tất cả.
- **CD-09:** `roll_gacha` khoá theo người dùng và nhận `request_id` duy nhất. Gửi lại cùng `request_id` trả lại đúng kết quả cũ, không trừ thêm lượt.
- **CD-10:** Mỗi luật có mã (TD-01, RR-07…) phải có ít nhất một test, tên test chứa mã luật.

## 3. Cách làm từng việc

1. Mở `TASKS.md`, lấy việc đầu tiên chưa tick.
2. Đọc lại các mã luật và mục tài liệu mà việc đó dẫn tới.
3. Làm, viết test, chạy `npm run check` (typecheck + lint + test) cho tới khi xanh.
4. Tick việc trong `TASKS.md`, ghi một dòng ghi chú nếu có quyết định mới.
5. Commit với thông điệp dạng `T1.3: lưu thực đơn và xử lý trùng buổi`.
6. Sang việc kế tiếp. Không làm trước việc của giai đoạn sau.

Gặp việc có nhãn `[NGƯỜI DÙNG]`: viết hướng dẫn ngắn, rõ cho người dùng (họ cần bấm gì, dán gì vào đâu), rồi dừng chờ.

## 4. Khi nào phải hỏi người dùng

- Một việc chỉ làm được bằng dịch vụ hay gói trả phí.
- Tài liệu thiếu hoặc mâu thuẫn mà mục 1 không giải quyết được.
- Sắp xoá dữ liệu thật trên project Supabase thật.
- Mọi bước có nhãn `[NGƯỜI DÙNG]`.

Những chỗ còn lại, tự chọn cách hợp lý nhất, ghi lại trong `docs/QUYET-DINH.md` (tạo nếu chưa có) và làm tiếp.

## 5. Quyết định đã chốt, không cần hỏi lại

| Chủ đề | Quyết định |
| --- | --- |
| Bảo hiểm gacha | Đếm theo **món**, ngưỡng 20. Lưu trong `gacha_settings` (`pity_unit`, `pity_threshold`) để đổi sang đếm theo lần roll mà không sửa code. |
| Nổ đôi | 10%, lưu ở `gacha_settings.double_chance`. |
| Tỉ lệ gacha | Xanh dương 50, tím 34, vàng 15, cầu vồng 1. Lưu ở `gacha_rates`. |
| Random tránh lặp | Không lấy món đã dùng trong 3 ngày trước. |
| Đăng nhập | Email + mật khẩu. Không dùng magic link. |
| Ngày lễ | Người dùng nhập tay mỗi năm. Không gọi API ngày lễ. |
| Sao lưu | Nút xuất toàn bộ dữ liệu ra file JSON. Không có khôi phục tự động. |
| Ảnh món ăn | Không cho tải ảnh lên. Mỗi category có hình SVG vẽ sẵn theo nét của bản chơi thử. |

## 6. Định nghĩa "xong"

App được coi là xong khi mọi việc trong `TASKS.md` đã tick, CI xanh, app chạy trên GitHub Pages, cả hai người dùng đăng nhập được, và người dùng đã thử tay danh sách ở việc cuối cùng của `TASKS.md`.
