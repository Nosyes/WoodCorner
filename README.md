# Wishdishes

App lên thực đơn cho đúng hai người trong nhà: lưu món, xếp lịch ăn cả tuần, random, quay **Rung rinh**, đề xuất món cho người kia duyệt và gửi danh sách cần mua. App chạy trên điện thoại, không tốn đồng nào.

**Mở app:** <https://nosyes.github.io/WoodCorner/>

Mẹo: mở link bằng trình duyệt trên điện thoại rồi chọn "Thêm vào màn hình chính" để bấm vào như một app.

## Mỗi năm một lần: thêm ngày lễ

Món Special chỉ xếp được vào thứ Bảy, Chủ nhật và ngày lễ, nên app cần biết ngày lễ.

1. Mở **Thêm → Ngày lễ → Dán nhiều ngày**.
2. Dán lịch nghỉ của năm mới, mỗi dòng một ngày:

   ```
   2027-02-06 Mùng 1 Tết
   2027-04-30 Ngày Giải phóng miền Nam
   ```

3. Bấm **Nhập**. Ngày đã có thì app tự bỏ qua.

## Mỗi tháng một lần: sao lưu

Gói miễn phí không tự sao lưu. Mở **Thêm → Xuất dữ liệu** để tải file `wishdishes-YYYY-MM-DD.json`, rồi cất vào Google Drive hoặc máy tính. App chưa có nút khôi phục; file này để bạn không mất công thức và lịch sử nếu có sự cố.

## Khi app báo không kết nối được

Supabase tạm dừng project miễn phí nếu cả tuần ít ai dùng. Dữ liệu vẫn còn.

1. Vào <https://supabase.com/dashboard>, mở project.
2. Bấm **Restore** và đợi vài phút.
3. Mở lại app.

### Bật lại `keepalive`

Repo có một việc tự chạy hai lần mỗi tuần để Supabase không ngủ. GitHub tự tắt nó khi repo 60 ngày không có thay đổi. Bật lại:

1. Vào tab **Actions** của repo trên GitHub.
2. Chọn **keepalive** ở cột trái.
3. Bấm **Enable workflow**, rồi **Run workflow** để chạy thử.

## Khi không nhận được mail

- Xem hộp thư rác trước.
- Trong app, mở **Thông báo → Mail mình gửi**. Mail lỗi có nút **Gửi lại**.
- Gmail thường chỉ gửi được tới 100 người nhận mỗi ngày. Quá số đó thì mai gửi lại.

## Dành cho người sửa code

Luật làm việc nằm ở [AGENTS.md](AGENTS.md), việc cần làm ở [TASKS.md](TASKS.md), tài liệu ở [docs/](docs/).

```bash
npm ci
cp .env.example .env.local   # điền URL và khoá công khai của Supabase
npm run dev
npm run check                # kiểu, lint, test
```

- Test DB và Playwright cần Docker (`npx supabase start`). Không có Docker thì push lên một nhánh, CI sẽ chạy đủ.
- Push lên `main` mà CI xanh thì app và database tự cập nhật.
- Xem thử hoạt ảnh không cần đăng nhập: chạy `npm run dev` rồi mở `?debug=1#/ui/rung-rinh`.
