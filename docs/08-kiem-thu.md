# 08 – Kiểm thử

Mọi test chạy được bằng công cụ miễn phí, trên máy local hoặc GitHub Actions.

## 1. Test DB (pgTAP) – bắt buộc

Đặt trong `supabase/tests/*.test.sql`, chạy bằng `npx supabase test db`. Tên mỗi test bắt đầu bằng mã luật, ví dụ `TD-06: trùng buổi trả conflict`.

| Mã | Ít nhất phải kiểm |
| --- | --- |
| MA-01 | Thiếu tên, thiếu category, không có nguyên liệu → `VALIDATION` |
| MA-02 | Món `disabled` không xuất hiện trong `suggest_menus` và `roll_gacha`, vẫn còn trong thực đơn cũ |
| MA-03 | Xoá món có trong thực đơn sắp tới trả `needs_confirm` kèm ngày |
| TD-01 | Thực đơn không món → `VALIDATION` |
| TD-02 | `suggest_menus` cho trưa/tối luôn có canh, mặn, rau |
| TD-03 | Special vào thứ Ba thường → `SPECIAL_NOT_ALLOWED`; vào ngày lễ thứ Ba → được |
| TD-04 | `ca_ngay` có 2 món, hoặc có món không phải Special → lỗi; ngày có `ca_ngay` vẫn thêm được `phu` |
| TD-05 | Special ở slot `trua` → lỗi |
| TD-06 | Trùng buổi trả `conflict` và không lưu gì; `keep=new` thay cũ; `keep=old` bỏ qua mới; `phu` không trùng |
| TD-07 | `ca_ngay` gặp `trua` cùng ngày là trùng, cả hai chiều |
| TD-08 | Không gợi ý món đã dùng trong 3 ngày trước; thiếu món thì có cảnh báo |
| TD-09 | `p_include_special = false` không bao giờ trả Special |
| RR-01, RR-02 | Roll đến hết 5 mắt; lượt tiếp theo → `NOT_ENOUGH_ROLLS`; sang ngày mới (giả lập `roll_date`) được lại |
| RR-03, RR-04 | `_draw_tier` đúng biên; bậc trống lùi xuống bậc thấp hơn, rồi lên bậc cao hơn |
| RR-07 | Đặt `gacha_pity = 19`, roll 1 → thẻ `rainbow`, `is_pity`, pity về 0; roll 5 với pity 17 → thẻ thứ 3 là Special |
| RR-08 | Pity giữ nguyên qua ngày |
| RR-09 | Đặt `double_chance = 1`: thẻ tím/vàng/cầu vồng có thẻ tặng khác món, `bonus_of` đúng, không tăng pity; thẻ xanh không có |
| RR-10 | Không có Special: bảo hiểm ra bậc khác, pity không về 0 |
| CD-09 | Gọi `roll_gacha` 2 lần cùng `request_id` → cùng kết quả, chỉ trừ mắt 1 lần |
| DX-01 | Không đổi được trạng thái cuối → `PROPOSAL_CLOSED`; huỷ được khi `sent`/`seen` |
| DX-02 | Duyệt món thì món xuất hiện; lỗi giữa chừng thì không có dữ liệu thừa |
| DX-03 | Duyệt thực đơn trùng trả `conflict`; chọn giữ cũ thành `rejected` lý do "Trùng buổi" |
| DX-04 | Thực đơn quá ngày → `DATE_PASSED` |
| DX-05 | Tick đủ thì `bought`, bỏ tick thì về `seen` |
| DX-06 | Người gửi tự duyệt → `NOT_REVIEWER` |
| BM-02 | `anon` không đọc được bảng nào; `authenticated` không `insert/update/delete` thẳng được bảng nào; người không có `profiles` gọi RPC → `NOT_MEMBER` |

### Mô phỏng tỉ lệ gacha

Gọi `_simulate_gacha(100000)` với cài đặt mặc định. Đạt khi:

- Tỉ lệ từng bậc lệch không quá 0,5 điểm phần trăm so với: xanh dương 47,7%, tím 32,5%, vàng 14,3%, cầu vồng 5,5%.
- Chuỗi dài nhất không có cầu vồng không quá 20 thẻ.

## 2. Test frontend (Vitest)

- Zod schema của JSON dán từ AI: đúng, thiếu trường, sai category, có ```` ``` ```` bao quanh, có chữ thừa trước JSON.
- Hàm ngày: tuần bắt đầu thứ Hai, "hôm nay" theo giờ Việt Nam lúc 23:30 và 00:30.
- Gom thẻ gacha theo `bonus_of`, sắp thứ tự hiện từ bậc thấp đến cao, chọn màu nước theo bậc cao nhất.
- Thời lượng bước 4 theo bảng 5.3 của `docs/06-giao-dien.md`.
- Ánh xạ mã lỗi DB sang câu tiếng Việt: mọi mã trong `docs/05-database.md` đều có câu.

## 3. Test luồng (Playwright, Supabase local)

Chạy ở khung 390 × 780 và 1280 × 800:

1. Đăng nhập người A, thêm món, tạo thực đơn trưa, lưu.
2. Tạo lại trưa cùng ngày → bảng chọn trùng → chọn mới → Lịch hiện thực đơn mới.
3. A đề xuất một món → đăng nhập B → thấy thông báo → mở → duyệt → món có trong danh sách.
4. B roll 1 món (bấm "Bỏ qua") → tổng kết có thẻ → "Tạo thực đơn" → lưu được.
5. B roll tới khi hết mắt → nút roll bị khoá.
6. Không có lỗi console, không có cuộn ngang ở 320 px.

Mail không gửi thật khi test: Edge Function đọc biến `MAIL_DRY_RUN=1` thì chỉ ghi `mail_status = 'sent'` mà không gọi Apps Script.

## 4. Kiểm tra tay trước khi bàn giao

Agent viết danh sách này vào cuối `TASKS.md` để người dùng tự thử trên điện thoại thật:

- Đăng nhập cả hai tài khoản trên hai điện thoại.
- Nhận đủ mail: đề xuất, duyệt, cần mua.
- Bấm link trong mail mở đúng màn.
- Rung rinh mượt, nhạc phát khi bật, "Bỏ qua" hoạt động.
- Xuất dữ liệu ra file JSON mở được.
