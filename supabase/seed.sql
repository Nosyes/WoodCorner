-- CHỈ cho Supabase local và CI. Không bao giờ chạy trên project thật.
-- Hai người dùng giả, mật khẩu: local-only-123
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
  extensions.crypt('local-only-123', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from (values
  ('00000000-0000-0000-0000-00000000000a'::uuid, 'an@example.com'),
  ('00000000-0000-0000-0000-00000000000b'::uuid, 'binh@example.com')
) as u (id, email);

insert into auth.identities (
  id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), id::text, id,
  jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users;

-- Bình còn đúng 1 món nữa là tới bảo hiểm, để luồng Playwright 4 chắc chắn ra món Special.
update profiles set gacha_pity = 19 where email = 'binh@example.com';

-- Món và ngày lễ mẫu, tạo qua chính hàm của app.
select set_config(
  'request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', false
);

select save_dish(jsonb_build_object(
  'name', d.name, 'category', d.category,
  'ingredients', (
    select jsonb_agg(jsonb_build_object('name', btrim(i), 'quantity', null, 'unit', null))
    from unnest(string_to_array(d.ingredients, ',')) i
  ),
  'prep_steps', '["Rửa sạch, sơ chế nguyên liệu"]'::jsonb,
  'cooking_steps', '["Nấu chín, nêm vừa ăn"]'::jsonb
))
from (values
  ('Phở bò', 'special', 'bánh phở, thịt bò, hành tây'),
  ('Cơm tấm', 'special', 'gạo tấm, sườn heo, trứng gà'),
  ('Hủ tiếu', 'special', 'hủ tiếu, tôm, thịt heo'),
  ('Canh chua cá lóc', 'canh', 'cá lóc, me, cà chua'),
  ('Canh bí đỏ', 'canh', 'bí đỏ, thịt bằm'),
  ('Canh rau ngót', 'canh', 'rau ngót, thịt bằm'),
  ('Thịt kho trứng', 'mon_man', 'thịt ba chỉ, trứng gà, nước dừa'),
  ('Cá kho tộ', 'mon_man', 'cá lóc, nước màu'),
  ('Gà kho gừng', 'mon_man', 'thịt gà, gừng'),
  ('Rau muống xào tỏi', 'rau', 'rau muống, tỏi'),
  ('Cải thìa luộc', 'rau', 'cải thìa'),
  ('Đậu que xào', 'rau', 'đậu que, tỏi'),
  ('Bánh mì ốp la', 'mon_sang', 'bánh mì, trứng gà'),
  ('Xôi mặn', 'mon_sang', 'nếp, lạp xưởng'),
  ('Cháo thịt bằm', 'mon_sang', 'gạo, thịt bằm'),
  ('Đậu hũ chiên', 'mon_phu', 'đậu hũ'),
  ('Dưa leo trộn', 'mon_phu', 'dưa leo, giấm'),
  ('Bắp xào', 'an_vat', 'bắp, bơ'),
  ('Khoai lang chiên', 'an_vat', 'khoai lang'),
  ('Chè ba màu', 'trang_mieng', 'đậu đỏ, đậu xanh, nước cốt dừa'),
  ('Bánh flan', 'trang_mieng', 'trứng gà, sữa tươi')
) as d (name, category, ingredients);

select import_holidays('[
  {"date":"2027-01-01","name":"Tết Dương lịch"},
  {"date":"2027-02-06","name":"Mùng 1 Tết"},
  {"date":"2027-04-30","name":"Ngày Giải phóng miền Nam"}
]');

select set_config('request.jwt.claims', '', false);
