# 06 – Giao diện, hoạt ảnh và âm thanh

Phong cách "căn bếp kẹo mềm": pastel, góc bo tròn, món ăn và đồ bếp có mặt cười. Mọi hình vẽ, hoạt ảnh và âm thanh viết bằng code (SVG, Canvas 2D, Web Audio). Không dùng hình, font, nhạc có phí hoặc có bản quyền, không dùng công cụ AI tạo hình.

**`prototype/rungrinh.html` là mẫu chuẩn.** Mở nó trong trình duyệt để xem. Khi tài liệu này và bản chơi thử khác nhau về hình hoặc nhịp, làm theo bản chơi thử.

## 1. Màu và chữ

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `--bg` | `#FFF8F0` kem sữa | Nền trang |
| `--card` | `#FFFFFF` | Thẻ, form |
| `--pink` | `#FF9CAE` hồng đào | Nút chính, mục đang chọn |
| `--pink-shadow` | `#D9687E` | Bóng dưới nút chính |
| `--mint` | `#A8D8B9` xanh bạc hà | Thành công, nhãn rau |
| `--ink` | `#5A3E36` nâu ca cao | Mọi chữ, kể cả chữ trên nút hồng |
| `--kitchen` | `#FFDCCB` | Nền cảnh bếp, màn tổng kết |
| `--tier-blue` | `#8EC5FF` | Bậc xanh dương |
| `--tier-purple` | `#C3A6FF` | Bậc tím |
| `--tier-gold` | `#FFD166` | Bậc vàng |
| `--tier-rainbow` | `linear-gradient(100deg,#FF9CAE,#FFC08A,#FFE08A,#A5E3B4,#9DCEFF,#CDB5FF)` | Bậc cầu vồng |

- Tiêu đề: **Baloo 2** (600–800). Nội dung: **Nunito** (600–800). Cài bằng `@fontsource`, có bộ chữ tiếng Việt.
- Chữ nội dung 16 px, không có chữ nào dưới 13 px.
- App chỉ có giao diện sáng (theo bản chơi thử). Đặt `color-scheme: light`.

## 2. Tiêu chí chung (UI)

- **UI-01:** Thiết kế cho điện thoại 375 px trước, thanh điều hướng ở cạnh dưới. Không cuộn ngang ở 320 px. Trên màn rộng, nội dung tối đa 720 px, căn giữa.
- **UI-02:** Thẻ bo góc 20 px, nút bo tròn hoàn toàn, bóng đổ nhạt. Vùng chạm tối thiểu 44 × 44 px.
- **UI-03:** Mỗi category có biểu tượng SVG riêng. Bậc gacha luôn có tên kèm màu.
- **UI-04:** Chữ có độ tương phản tối thiểu 4,5:1 với nền. Các màu trên đã đạt khi chữ là `--ink`.
- **UI-05:** Nút lún 2 px khi bấm, thẻ mới nảy vào trong 0,2 giây. Chỉ màn Rung rinh có hoạt ảnh dài.
- **UI-06:** Mỗi màn có đủ 4 trạng thái: đang tải (khung xương), trống, lỗi, có dữ liệu. Anh Bếp xuất hiện ở trạng thái trống và lỗi.
- **UI-07:** Lời nhắn ngắn, thân thiện, xưng "mình". Ví dụ: "Hôm nay chưa có món nào, mình chọn nhé?".
- **UI-08:** Biểu tượng và nhân vật dùng chung nét vẽ: viền `#5A3E36` dày 5 (theo hệ toạ độ của hình), đầu nét tròn.
- **UI-09:** Focus nhìn thấy được (viền 3 px màu `--ink`). Nút chỉ có biểu tượng phải có `aria-label`.
- **UI-10:** Có `prefers-reduced-motion` thì tắt mọi chuyển động trang trí.

## 3. Hình món ăn

- Không cho tải ảnh. Mỗi món hiện hình SVG theo category, vẽ cùng nét với bản chơi thử (bát có mặt cười, đĩa, ly…).
- Lấy các hàm `bowl()`, `plate()`, `face()` trong bản chơi thử làm nền. Mỗi category một hình mặc định:
  `special` bát lớn có sợi; `canh` bát nước; `mon_man` đĩa có miếng thịt; `rau` đĩa rau xanh; `mon_sang` đĩa bánh mì; `mon_phu`, `an_vat` đĩa nhỏ; `trang_mieng` ly chè; nguyên liệu: hình rau củ.
- Các món mẫu trong bản chơi thử (Phở bò, Cơm tấm, Hủ tiếu, Canh chua cá lóc, Thịt kho trứng…) dùng hình riêng nếu tên trùng khớp (so không dấu, không phân biệt hoa thường).

## 4. Các màn hình

| Màn | Nội dung chính |
| --- | --- |
| Đăng nhập | Anh Bếp vẫy tay, form email và mật khẩu |
| Lịch | Tuần hiện tại, mỗi ngày một thẻ; ngày lễ và cuối tuần có nhãn; nút "+" theo buổi; nút "Random tuần" |
| Món ăn | Ô tìm, chip lọc category, danh sách thẻ món, tab "Đã xoá" |
| Chi tiết món / Form món | Tên, category, nguyên liệu, sơ chế, chế biến |
| Rung rinh | Cảnh bếp chiếm nửa trên, bảng điều khiển nửa dưới (giống bản chơi thử, bỏ các nút thử) |
| Đề xuất | Hai tab, mỗi đề xuất có dòng thời gian kiểu đơn giao hàng |
| Cần mua | Gợi ý theo khoảng ngày, danh sách tick |
| Thông báo | Danh sách sự kiện, trạng thái mail, nút gửi lại |
| Dashboard | Chọn kỳ, các biểu đồ và danh sách |
| Ngày lễ | Theo năm, form thêm, ô dán nhiều dòng |

## 5. Hoạt ảnh Rung rinh

Concept "Anh Bếp vào bếp": Anh Bếp thả nguyên liệu vào nồi, nước sôi trào tung toé theo màu của bậc cao nhất, rồi từng món hiện ra. Nhịp diễn lấy cảm hứng từ các game gacha (màu báo trước bậc, loé sáng, bóng món rồi rõ hình). Không dùng hình, âm thanh, tên hay nhân vật của bất kỳ game nào (**HA-11**).

### 5.1 Các bước

| Bước | Trạng thái trong prototype | Thời lượng | Diễn |
| --- | --- | --- | --- |
| 1. Chờ | `idle` | Lặp | Anh Bếp khuấy nồi, chớp mắt |
| 2. Thả nguyên liệu | `toss` | 0,8 s | Nguyên liệu bay vào nồi, mỗi món một tiếng "bụp" |
| 3. Sôi lăn tăn | `sim` | 1,2 s, lặp nếu server chưa trả | Nồi rung, nước chưa có màu |
| 4. Sôi trào | `boil` | Xem bảng 5.3 | Nước mang màu bậc cao nhất, bắn càng cao khi bậc càng cao |
| 5. Hiện từng món | `rev` | ~1 s mỗi món | Loé sáng, bóng tối, rồi rõ hình với tên và nhãn bậc |
| 6. Tổng kết | `sum` | — | Lưới thẻ món, nút theo RR-05 |

### 5.2 Hiệu ứng theo bậc

| Bậc | Nước | Khi món hiện ra | Anh Bếp |
| --- | --- | --- | --- |
| Xanh dương | Sủi xanh, vài giọt | Nền xanh, vài giọt | Gãi đầu, cười trừ |
| Tím | Sôi tím, bắn cao hơn | Nền tím, đốm sáng bay lên | Giơ ngón cái |
| Vàng | Trào vàng, tràn ra bếp | Nền vàng, tia sáng xoay, sao bung | Tròn mắt, giơ cao cái vá |
| Cầu vồng | Cột nước sáu màu, giọt bắn lên màn hình, nền tối lại | Nền tím đậm, vòng cầu vồng, pháo giấy | Ôm đầu kinh ngạc rồi nhảy mừng |

### 5.3 Anh Chổi và nổ đôi

Anh Chổi: khăn bandana vàng, áo xanh bạc hà, quần yếm, cầm chổi, mắt sao, miệng há hốc vui sướng. Chỉ xuất hiện khi bậc cao nhất là vàng hoặc cầu vồng.

| Trường hợp | Diễn | Bước 4 dài |
| --- | --- | --- |
| Xanh dương, tím | Không có Anh Chổi | 0,8 s |
| Vàng | Anh Chổi chạy từ bên phải vào, đứng cạnh nồi | 1,9 s |
| Cầu vồng | 4 Anh Chổi ló ra lần lượt từ trái, phải, dưới, và treo ngược từ trên | 2,8 s |
| Có nổ đôi | Nồi trào lần hai kèm chữ "Nổ đôi!" | +0,8 s nếu bậc cao nhất là xanh hoặc tím |
| Có nổ đôi, bậc vàng hoặc cầu vồng | Như trên, thêm: Anh Chổi lấy đà rồi bay vút lên như tên lửa, chân phụt lửa và khói | +1,45 s |

### 5.4 Tiêu chí hoạt ảnh (HA)

- **HA-01:** Server trả kết quả xong mới sang bước 4. Mạng chậm thì bước 3 lặp, không hiện vòng xoay tải.
- **HA-02:** Lỗi hoặc mất mạng thì bếp tắt lửa, báo lỗi, có nút "Thử lại" (cùng `request_id`). Nếu server đã ghi lượt, tải lại trang sẽ thấy các món.
- **HA-03:** Nút "Bỏ qua" luôn hiện từ bước 2 đến 5, đưa thẳng tới tổng kết. Phím Esc cũng vậy.
- **HA-04:** Roll 5 món thì nước sôi theo màu bậc cao nhất trong cả lượt (tính cả thẻ tặng).
- **HA-05:** Món hiện lần lượt từ bậc thấp đến cao. Thẻ gốc và thẻ tặng hiện cạnh nhau trong cùng một lần. Chạm một lần để hiện đủ hình, chạm lần nữa sang món kế.
- **HA-06:** Màn tổng kết xếp mọi món, thẻ tặng có nhãn "tặng", thẻ bảo hiểm có nhãn "Bảo hiểm 20 món".
- **HA-07:** `prefers-reduced-motion` thì chỉ mờ dần, không tung toé, không loé sáng, không rung.
- **HA-08:** Không loé sáng quá 3 lần mỗi giây.
- **HA-09:** Nhạc và tiếng động mặc định tắt, nút "♪ Bật nhạc" ở góc trên. Chuyển tab thì tạm dừng nhạc. Lựa chọn bật/tắt nhớ bằng `localStorage`.
- **HA-10:** Mượt 60 khung hình/giây trên điện thoại tầm trung, tối đa 150 giọt nước cùng lúc. Chỉ animate `transform` và `opacity` với phần tử DOM; giọt nước vẽ bằng Canvas.
- **HA-11:** Không dùng tài sản của game có bản quyền.

## 6. Âm thanh

Tạo bằng Web Audio như bản chơi thử, không có file nhạc. Chép nguyên các hàm âm thanh sang `src/features/gacha/sound.ts`:

| Hàm prototype | Dùng khi |
| --- | --- |
| `band()` + `MEL`, `CHO` | Nhạc nền lặp, tự soạn |
| `duck()` | Nhỏ nhạc khi sôi và khi hiện món, to lại ở tổng kết |
| `bubble()` | Nguyên liệu rơi vào nồi, bọt khi sôi lăn tăn |
| `roll()` | Trống dồn ở bước 3 |
| `splash(i)` | Nồi trào |
| `fanfare(tier)` | Nhạc mừng theo bậc |
| `step()`, `pop(k)`, `whoosh()` | Bước chân, Anh Chổi ló ra, tên lửa cất cánh |
| `tone()` | Âm báo nhỏ khi hiện món |

## 7. Chuyển bản chơi thử sang React

- Tách `prototype/rungrinh.html` thành: `CookingScene.tsx` (SVG cảnh bếp, Anh Bếp, Anh Chổi, nồi, canvas giọt nước), `DishReveal.tsx`, `Summary.tsx`, `sound.ts`, `art/` (các hàm vẽ món và nhân vật).
- Vòng lặp `requestAnimationFrame` giữ trong một hook `useCookingLoop`, đọc trạng thái từ `useRef` để không render lại React mỗi khung hình.
- Prototype tự quay kết quả bằng `Math.random()`; bản thật lấy `cards` từ `roll_gacha`. Gom thẻ tặng vào thẻ gốc theo `bonus_of` thành cấu trúc `{t, sure, items:[...]}` giống prototype.
- Bỏ các nút "Nút thử", "Nổ đôi: bật", "Tới sát bảo hiểm", "Nạp lại" ở bản thật. Chỉ giữ sau `?debug=1` khi chạy local.
- Bộ đếm mắt và thanh bảo hiểm đọc từ `gacha_today()` và từ kết quả `roll_gacha`.
- Nút "Tạo thực đơn" và "Đề xuất" ở tổng kết mở F2 và F3 với món đã điền sẵn.
