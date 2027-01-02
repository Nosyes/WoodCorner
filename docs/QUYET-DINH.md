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
| T1.1 | `#/ui` mở bằng `?debug=1` đặt trước dấu `#`, không cần đăng nhập | Trang chỉ có hình và nút mẫu, không có dữ liệu. |
| T1.2 | Nguyên liệu trùng tên trong một món: cùng đơn vị thì cộng số lượng, khác đơn vị thì giữ dòng đầu | Tài liệu chỉ nói "gộp". |
| T1.4 | Thêm ngày lễ trùng ngày trả `VALIDATION` với `reason: duplicate` | Bảng `holidays` chỉ cho một dòng mỗi ngày. |
| T1.5 | Hai phần tử trong cùng `save_menus` trùng nhau: phần tử đứng trước được coi là "cũ", `menu_id` là `null` | Để dùng chung một cách chọn giữ cũ hay lấy mới. |
| T1.5 | Bật Special mà chưa có món Special nào thì gợi ý bữa thường và kèm cảnh báo | Không để trống ngày đó. |
| T1.6 | Đổi một buổi đã có món cũng đi qua bảng chọn trùng | Đúng TD-06, tránh ghi đè nhầm món người kia vừa xếp. |
| T1.8 | CI chạy Playwright theo từng khung hình trên hai máy song song | Mỗi khung có DB riêng, kết quả sớm hơn. |
| T2.1 | Đề xuất món luôn tạo món mới, bỏ `id` nếu có trong payload | Không cho sửa món có sẵn qua đường đề xuất. |
| T2.1 | `request_resend` không làm gì với mail đã gửi | Tránh gửi trùng. |
| T2.2 | Danh sách cần mua dùng lỗi `NOT_OWNER` khi không phải người nhận | Bảng mã lỗi không có mã riêng cho việc này. |
| T2.3 | Trong lúc gửi, `mail_error` tạm là `SENDING` | Hai lần gọi cùng lúc chỉ gửi một mail. Bấm "Gửi lại" sẽ xoá dấu này. |
| T2.8 | Làm tiếp giai đoạn 3 trong lúc chờ xác nhận mail thật | Người dùng bảo làm tiếp ngày 2027-01-02; code của T2.8 đã xong, chỉ còn bước xem mail. |
| T3.1 | `bonus_of` là `position` của thẻ gốc, không phải thứ tự lần quay | Theo chú thích của cột trong bảng `gacha_cards`; thẻ tặng chen giữa nên hai số khác nhau. |
| T3.1 | Gửi lại `request_id` cũ thì thẻ giữ nguyên, còn số mắt và bộ đếm là giá trị hiện tại | Màn hình luôn hiện đúng số đang có. |
| T3.1 | `_simulate_gacha` gọi chính hàm `_draw_cards` mà `roll_gacha` dùng | Mô phỏng đúng thuật toán thật, không có bản sao. |
| T3.2 | Trang thử hoạt ảnh ở `?debug=1#/ui/rung-rinh`, chỉ có khi chạy `npm run dev` | Bản deploy không được có nút thử bậc. |
| T3.4 | Nút "Đề xuất" trên thẻ mở đề xuất **thực đơn** với món đó, không phải đề xuất món | Món quay ra đã có sẵn trong danh sách; đề xuất lại món sẽ tạo bản trùng. |
| T3.4 | Trong lúc diễn, số mắt trừ ngay nhưng thanh bảo hiểm và danh sách hôm nay chờ tới tổng kết | Không lộ kết quả trước khi món hiện ra. |
| T3.4 | Mất mạng thì tự thử lại 2 lần rồi mới báo lỗi | Cùng `request_id` nên không mất thêm mắt (CD-09). |
| T3.6 | Trong `seed.sql`, Bình bắt đầu với bộ đếm 19 | Lần roll đầu chắc chắn ra món ăn, luồng 4 không phụ thuộc may rủi. |

## Giai đoạn 2: giao diện

- Mail gửi ngầm ngay sau khi lưu. Mail lỗi không làm hỏng việc vừa làm; trạng thái và nút "Gửi lại" nằm ở Thông báo, tab "Mail mình gửi".
- Chuông tải lại mỗi phút, không dùng Realtime.
- `CalendarRoute` trong `src/app` nối Lịch với Đề xuất để hai chức năng không import vòng (CD-03).
- Mở đề xuất hay danh sách thì thông báo của nó tự chuyển thành đã đọc.
