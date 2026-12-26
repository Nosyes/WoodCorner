# 02 – Quy tắc nghiệp vụ

Mọi mốc ngày tính theo giờ Việt Nam (`Asia/Ho_Chi_Minh`, UTC+7). Mỗi quy tắc có mã để dẫn lại ở DB, API và test.

## Category và bậc

| Category | Mã trong DB | Bậc Rung rinh | Random cho buổi |
| --- | --- | --- | --- |
| Special | `special` | Cầu vồng (`rainbow`) | `ca_ngay`, chỉ cuối tuần hoặc lễ |
| Canh | `canh` | Vàng (`gold`) | Trưa, tối |
| Món mặn | `mon_man` | Vàng | Trưa, tối |
| Rau | `rau` | Vàng | Trưa, tối |
| Món sáng | `mon_sang` | Vàng | Sáng |
| Món phụ | `mon_phu` | Tím (`purple`) | Bữa phụ |
| Ăn vặt | `an_vat` | Tím | Bữa phụ |
| Tráng miệng | `trang_mieng` | Tím | Bữa phụ |

Nguyên liệu không phải category món ăn. Nguyên liệu chỉ xuất hiện trong gacha ở bậc xanh dương (`blue`).

## Món ăn (MA)

- **MA-01:** Tên, category và ít nhất 1 nguyên liệu là bắt buộc. Bước sơ chế và chế biến không bắt buộc.
- **MA-02:** Xoá món chỉ đổi `status` thành `disabled`. Món đó không còn trong danh sách, random hay gacha, nhưng vẫn hiện ở thực đơn cũ và khôi phục được.
- **MA-03:** Xoá món đang nằm trong thực đơn từ hôm nay trở đi thì app cảnh báo và liệt kê các ngày đó trước khi xoá.

## Thực đơn (TD)

- **TD-01:** Có 4 buổi thường: `sang`, `trua`, `toi`, `phu`. Thực đơn phải có ít nhất 1 món mới lưu được.
- **TD-02:** Random bữa trưa và tối luôn gồm 1 canh, 1 món mặn, 1 rau. Tạo thủ công mà thiếu thì app chỉ nhắc, không chặn.
- **TD-03:** Món Special chỉ được xếp vào thứ Bảy, Chủ nhật hoặc ngày có trong bảng `holidays`.
- **TD-04:** Món Special luôn lưu ở buổi `ca_ngay`, một mình một món. Ngày có `ca_ngay` thì không có `sang`, `trua`, `toi`. Bữa `phu` vẫn được thêm.
- **TD-05:** Mỗi ngày có tối đa 1 món Special. Món Special không được nằm ở buổi khác `ca_ngay`.
- **TD-06:** Tạo trùng ngày và buổi thì người dùng chọn giữ thực đơn cũ hoặc thay bằng thực đơn mới. Bữa `phu` không tính là trùng (một ngày có nhiều bữa phụ được).
- **TD-07:** Thêm Special vào ngày đã có `sang`, `trua` hoặc `toi`, hoặc ngược lại, cũng là trùng và phải chọn giữ bên nào.
- **TD-08:** Random không lấy món đã có trong thực đơn đang hiệu lực của 3 ngày trước ngày cần tạo, và không lặp món trong cùng một lần tạo. Thiếu món thì cho phép lặp và báo category đang thiếu.
- **TD-09:** Random chỉ lấy Special khi người dùng bật tuỳ chọn "Có món Special".

## Rung rinh (RR)

- **RR-01:** Mỗi người có 5 mắt long lanh mỗi ngày. Qua 00:00 giờ Việt Nam thì về lại 5, lượt dư không cộng dồn.
- **RR-02:** Roll 1 món tốn 1 mắt. Roll 5 món tốn 2 mắt. Tối đa 11 món một ngày (5 + 5 + 1), chưa tính món tặng khi nổ đôi.
- **RR-03:** Tỉ lệ gốc: xanh dương 50%, tím 34%, vàng 15%, cầu vồng 1%. Lưu trong bảng `gacha_rates` để chỉnh được.
- **RR-04:** Quay ra bậc trước, rồi chọn đều một thứ trong bậc đó. Bậc trống thì lấy bậc thấp hơn gần nhất còn thứ để chọn; không có thì lấy bậc cao hơn gần nhất.
- **RR-05:** Thẻ món ăn có nút "Tạo thực đơn" và "Đề xuất". Thẻ nguyên liệu không có hai nút này.
- **RR-06:** Thẻ Special quay được mọi ngày, nhưng khi tạo thực đơn từ thẻ, lịch chỉ cho chọn ngày hợp lệ theo TD-03.
- **RR-07 (bảo hiểm):** Mỗi món quay ra (trừ món tặng) cộng 1 vào bộ đếm. Khi bộ đếm chạm 20 mà chưa ra Special, món đó chắc chắn là Special. Ra Special lúc nào thì bộ đếm về 0 ngay lúc đó, kể cả giữa lượt roll 5 món.
- **RR-08:** Bộ đếm bảo hiểm tính riêng từng người, giữ qua ngày, không về 0 lúc nửa đêm. Màn Rung rinh luôn hiện còn bao nhiêu món nữa thì chắc chắn có Special.
- **RR-09 (nổ đôi):** Mỗi thẻ tím, vàng hoặc cầu vồng có 10% cơ hội tặng thêm một món khác cùng bậc. Món tặng không tốn mắt, không cộng vào bộ đếm bảo hiểm. Bậc chỉ có một món thì không nổ đôi.
- **RR-10:** Nếu chưa có món Special nào đang hoạt động, bảo hiểm vẫn áp RR-04 (lấy bậc thấp hơn) và **không** đưa bộ đếm về 0. Màn hình nhắc "Chưa có món Special nào".

Tính cả bảo hiểm (đếm theo món, ngưỡng 20), tỉ lệ thực tế khoảng: xanh dương 47,7%, tím 32,5%, vàng 14,3%, cầu vồng 5,5%.

Ngưỡng 20, cách đếm (`dish` hoặc `roll`), số mắt mỗi ngày, giá roll và tỉ lệ nổ đôi lưu trong `gacha_settings`. Khi `pity_unit = 'roll'`: mỗi lần bấm roll cộng 1; nếu chạm ngưỡng mà lượt đó không có Special tự nhiên thì thẻ cuối của lượt đó thành Special.

## Đề xuất và duyệt (DX)

- **DX-01:** Trạng thái: `sent` (Đã gửi) → `seen` (Đã xem) → `approved` (Đã duyệt và thêm) hoặc `rejected` (Từ chối). Người gửi huỷ được (`cancelled`) khi còn `sent` hoặc `seen`. Ba trạng thái cuối không đổi được nữa. Muốn gửi lại thì tạo đề xuất mới từ bản cũ.
- **DX-02:** Duyệt và thêm dữ liệu xảy ra trong cùng một transaction. Thêm thất bại thì đề xuất vẫn ở trạng thái cũ.
- **DX-03:** Thực đơn đề xuất bị trùng buổi thì người duyệt chọn giữ cũ hoặc lấy mới. Giữ cũ nghĩa là từ chối với lý do "Trùng buổi".
- **DX-04:** Ngày của thực đơn đề xuất đã qua thì không duyệt được, chỉ từ chối hoặc huỷ.
- **DX-05:** Danh sách cần mua có dòng thời gian riêng: `sent` (Đã gửi) → `seen` (Đã xem) → `bought` (Đã mua, khi tick đủ mọi dòng).
- **DX-06:** Người gửi không tự duyệt được đề xuất của mình.

## Bảo mật (BM)

- **BM-01:** Chỉ có 2 tài khoản, tạo tay trong Supabase. Tắt đăng ký mới.
- **BM-02:** Bật RLS cho mọi bảng. Chỉ tài khoản có dòng trong `profiles` mới đọc được dữ liệu. Không ai ghi thẳng vào bảng; mọi việc ghi đi qua hàm DB.
- **BM-03:** Frontend chỉ chứa URL Supabase và khoá công khai. Khoá quản trị và mã bí mật Apps Script chỉ nằm trong Secrets của Supabase Edge Function.
- **BM-04:** Edge Function `send-mail` chỉ nhận mã sự kiện. Người nhận và nội dung lấy từ DB. Apps Script chỉ gửi tới 2 địa chỉ trong danh sách cho phép.
