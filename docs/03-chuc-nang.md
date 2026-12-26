# 03 – Chức năng và tiêu chí nghiệm thu

Một chức năng chỉ xong khi đạt mọi tiêu chí trong mục của nó. Mã luật dẫn tới `docs/02-quy-tac.md`, tên hàm dẫn tới `docs/05-database.md`.

## F0. Đăng nhập và khung app

- Màn đăng nhập bằng email và mật khẩu. Sai thì báo "Email hoặc mật khẩu chưa đúng", không nói rõ sai cái nào.
- Có link "Quên mật khẩu" dùng tính năng đặt lại mật khẩu có sẵn của Supabase.
- Đăng nhập xong vào màn **Lịch**. Mở link từ mail khi chưa đăng nhập thì đăng nhập xong quay về đúng link đó.
- Thanh điều hướng dưới cùng: Lịch, Món ăn, Rung rinh, Đề xuất, Thêm (gồm Cần mua, Thông báo, Dashboard, Ngày lễ, Xuất dữ liệu, Đăng xuất).
- Biểu tượng chuông hiện số thông báo chưa đọc.

## F1. Quản lý món ăn

- Thêm, sửa, xoá, khôi phục món theo MA-01 đến MA-03 (`save_dish`, `set_dish_status`).
- Mỗi nguyên liệu gồm tên, số lượng, đơn vị. Số lượng và đơn vị được để trống. Ô tên nguyên liệu gợi ý từ các nguyên liệu đã có.
- Bước sơ chế và chế biến là danh sách, thêm, xoá, đổi thứ tự được.
- Tìm theo tên món hoặc tên nguyên liệu, lọc theo category. Có tab "Đã xoá" để khôi phục.
- Nhập trùng tên món đang có thì cảnh báo nhưng vẫn cho lưu.

## F2. Tạo thực đơn

- Màn **Lịch** hiện theo tuần (thứ Hai đến Chủ nhật), mỗi ngày có các buổi và món. Ngày lễ và cuối tuần có dấu riêng.
- Tạo cho một buổi, nhiều buổi hoặc cả tuần. Chọn món thủ công hoặc bấm "Random" (`suggest_menus`). Kết quả random đổi được từng món trước khi lưu.
- Tuỳ chọn "Có món Special" (TD-09). Khi bật, ngày hợp lệ được đề xuất một món Special cho cả ngày.
- Tạo thủ công bữa trưa hoặc tối mà thiếu canh, mặn hoặc rau thì hiện nhắc nhẹ (TD-02), vẫn lưu được.
- Nút "Lưu" bị khoá khi có buổi chưa có món (TD-01).
- Lưu là có hiệu lực ngay (`save_menus`).
- Khi DB trả về trùng (TD-06, TD-07), hiện thực đơn cũ và mới cạnh nhau để chọn. Tạo cả tuần mà trùng nhiều buổi thì chọn riêng từng buổi. Chưa chọn hết thì chưa lưu buổi nào.
- Sau khi lưu có nút "Gửi mail cho người còn lại" (từ giai đoạn 2). Mail liệt kê ngày, buổi và tên món, kèm link mở Lịch.
- Có nút "Đề xuất thay vì lưu" để chuyển cùng nội dung sang F3.

## F3. Đề xuất

- Đề xuất món mới hoặc thực đơn. Form giống form F1 và F2.
- Gửi đề xuất (`create_proposal`) tạo thông báo và gửi mail cho người còn lại.
- Màn **Đề xuất** có hai tab: "Gửi cho mình" và "Mình đã gửi". Mỗi đề xuất hiện dòng thời gian kiểu đơn giao hàng: trạng thái, người làm, giờ.
- **Dán từ AI (giai đoạn 3):**
  - Nút "Copy prompt" chép prompt bên dưới vào clipboard. Người dùng tự dán sang AI chat miễn phí bất kỳ, kèm nội dung hoặc hình của họ.
  - Ô văn bản để dán kết quả. App tìm khối JSON đầu tiên trong đoạn dán (chấp nhận có ```` ```json ```` bao quanh), kiểm tra bằng Zod, rồi điền vào form để xem và sửa trước khi gửi.
  - Nhiều món trong một lần dán thì hiện danh sách, chọn món nào để đề xuất.
  - Sai định dạng thì chỉ ra trường lỗi, giữ nguyên đoạn đã dán.
  - App không gọi API AI nào.

Định dạng JSON:

```json
{
  "dishes": [
    {
      "name": "Canh chua cá lóc",
      "category": "canh",
      "ingredients": [
        { "name": "cá lóc", "quantity": 500, "unit": "g" },
        { "name": "me", "quantity": null, "unit": null }
      ],
      "prep_steps": ["Làm sạch cá, cắt khúc"],
      "cooking_steps": ["Nấu nước me", "Cho cá vào nấu chín"]
    }
  ]
}
```

Prompt để copy (giữ nguyên văn):

```
Hãy phân tích nội dung tôi gửi và liệt kê các món ăn có trong đó.
Chỉ trả về JSON, không giải thích, theo đúng cấu trúc:
{"dishes":[{"name":"","category":"","ingredients":[{"name":"","quantity":null,"unit":null}],"prep_steps":[],"cooking_steps":[]}]}
category chỉ được là một trong: special, canh, mon_man, rau, mon_sang, mon_phu, an_vat, trang_mieng.
Không rõ số lượng hoặc đơn vị thì để null. Không tự bịa nguyên liệu.
```

## F4. Rung rinh

- Màn hình luôn hiện số mắt còn lại và thanh bảo hiểm "Chậm nhất N món nữa có Special" (RR-08).
- Nút "Roll 1 món" và "Roll 5 món" khoá khi không đủ mắt. Hết mắt thì báo "Mai có lượt mới nha".
- Mỗi lần bấm tạo `request_id` mới (UUID) và gọi `roll_gacha`. Lỗi mạng thì thử lại với **cùng** `request_id`.
- Hoạt ảnh chạy theo `docs/06-giao-dien.md` và giống `prototype/rungrinh.html`. Kết quả lấy từ server.
- Tải lại trang vẫn thấy các thẻ đã quay trong ngày (mục "Hôm nay đã quay").
- Màn tổng kết: thẻ món ăn có "Tạo thực đơn" (mở F2 điền sẵn món, lưu ngay) và "Đề xuất" (mở F3 điền sẵn). Thẻ nguyên liệu không có nút (RR-05).
- Các nút thử bậc trong bản chơi thử **không** có trong app thật. Có thể giữ sau tham số `?debug=1` khi chạy local.

## F5. Duyệt đề xuất

- Link trong mail mở đúng đề xuất sau khi đăng nhập. Mail không có nút duyệt trực tiếp.
- Người nhận mở đề xuất thì gọi `mark_proposal_seen`.
- Nút "Duyệt" và "Từ chối" (lý do không bắt buộc) gọi `review_proposal`. Người gửi không thấy hai nút này, chỉ thấy "Huỷ" khi còn `sent` hoặc `seen`.
- Duyệt món mới thì món vào danh sách. Duyệt thực đơn thì thực đơn vào Lịch. Trùng buổi thì hiện bảng chọn như F2 (DX-03).
- Thực đơn đã qua ngày thì chỉ còn nút "Từ chối" (DX-04).
- Duyệt hay từ chối đều tạo thông báo và gửi mail cho người gửi.

## F6. Cần mua

- Chọn khoảng ngày, app gợi ý nguyên liệu từ thực đơn các ngày đó. Nguyên liệu trùng tên và cùng đơn vị thì cộng số lượng.
- Người dùng tick những thứ đang thiếu, thêm dòng nhập tay, rồi gửi (`create_shopping_list`). Gửi thì tạo thông báo và mail.
- Người nhận mở danh sách thì `mark_list_seen`. Tick từng dòng đã mua (`toggle_bought`). Tick đủ thì danh sách thành "Đã mua" và người gửi nhận thông báo.

## F7. Dashboard

- Chọn kỳ: hôm nay, tuần này (thứ Hai đến Chủ nhật), tháng này, năm nay (`get_dashboard`).
- Biểu đồ số món theo category trong kỳ.
- 10 món dùng nhiều nhất và 10 món ít dùng nhất. Món đang hoạt động mà chưa dùng lần nào tính là 0 lần.
- Số món đã thêm và số đề xuất đã gửi của từng người trong kỳ.
- Thống kê Rung rinh: số món đã quay theo bậc.

## F8. Ngày lễ và xuất dữ liệu

- Màn **Ngày lễ**: xem theo năm, thêm, sửa, xoá (`save_holiday`, `delete_holiday`). Có ô dán nhiều dòng dạng `2027-02-06 Mùng 1 Tết` để nhập nhanh lịch nghỉ nhà nước.
- Nút **Xuất dữ liệu**: tải về một file `wishdishes-YYYY-MM-DD.json` chứa toàn bộ bảng (`export_all`). Đây là cách sao lưu duy nhất vì gói Supabase miễn phí không tự sao lưu.

## Thông báo và mail

| Sự kiện (`events.event`) | Người nhận | Mail |
| --- | --- | --- |
| `menu_shared` | Người còn lại | Khi bấm "Gửi mail" ở F2 |
| `proposal_sent` | Người duyệt | Tự động |
| `proposal_approved`, `proposal_rejected` | Người gửi đề xuất | Tự động |
| `proposal_cancelled` | Người duyệt | Không gửi mail, chỉ thông báo |
| `shopping_sent` | Người còn lại | Tự động |
| `shopping_bought` | Người gửi danh sách | Không gửi mail, chỉ thông báo |

- Mail lỗi không làm mất dữ liệu. Thông báo vẫn lưu, kèm trạng thái mail (`pending`, `sent`, `failed`) và nút "Gửi lại".
- Màn **Thông báo** liệt kê sự kiện gửi cho mình, mới nhất trước. Mở thì đánh dấu đã đọc (`mark_events_read`).
