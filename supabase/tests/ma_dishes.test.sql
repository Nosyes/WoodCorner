begin;
create extension if not exists pgtap with schema extensions;
select plan(19);
delete from dishes;
set local role authenticated;

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ff","role":"authenticated"}';
select throws_ok($$ select save_dish('{}') $$, 'NOT_MEMBER', 'BM-02: người lạ gọi save_dish bị chặn');
select throws_ok($$ select set_dish_status(gen_random_uuid(), 'active') $$, 'NOT_MEMBER',
  'BM-02: người lạ gọi set_dish_status bị chặn');
select throws_ok($$ select update_display_name('x') $$, 'NOT_MEMBER',
  'BM-02: người lạ gọi update_display_name bị chặn');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select throws_ok(
  $$ select save_dish('{"name":"  ","category":"canh","ingredients":[{"name":"me"}]}') $$,
  'VALIDATION', 'MA-01: thiếu tên');
select throws_ok(
  $$ select save_dish('{"name":"Canh","ingredients":[{"name":"me"}]}') $$,
  'VALIDATION', 'MA-01: thiếu category');
select throws_ok(
  $$ select save_dish('{"name":"Canh","category":"lau","ingredients":[{"name":"me"}]}') $$,
  'VALIDATION', 'MA-01: category lạ');
select throws_ok(
  $$ select save_dish('{"name":"Canh","category":"canh","ingredients":[]}') $$,
  'VALIDATION', 'MA-01: không có nguyên liệu');
select throws_ok(
  $$ select save_dish('{"name":"Canh","category":"canh","ingredients":[{"name":" "}]}') $$,
  'VALIDATION', 'MA-01: nguyên liệu không tên');
select throws_ok(
  $$ select save_dish('{"name":"Canh","category":"canh","ingredients":[{"name":"me","quantity":0}]}') $$,
  'VALIDATION', 'MA-01: số lượng phải lớn hơn 0');

select lives_ok($$ select save_dish('{"name":" Canh chua ","category":"canh",
  "ingredients":[{"name":"Me","quantity":10,"unit":"g"},{"name":" me ","quantity":5,"unit":"G"},{"name":"cá lóc"}],
  "cooking_steps":["Nấu"," "]}') $$, 'MA-01: lưu món không có bước sơ chế');
select results_eq(
  $$ select d.name || '|' || cardinality(d.prep_steps) || '|' || cardinality(d.cooking_steps) from dishes d $$,
  $$ values ('Canh chua|0|1'::text) $$, 'MA-01: bỏ khoảng trắng và bước trống');
select results_eq(
  $$ select di.position, di.quantity from dish_ingredients di order by di.position $$,
  $$ values (0, 15::numeric), (1, null::numeric) $$, 'MA-01: gộp nguyên liệu trùng tên');
select is((select count(*)::int from ingredients where lower(name) = 'me'), 1,
  'MA-01: nguyên liệu không bị tạo trùng');

select save_dish(jsonb_build_object('id', id, 'name', 'Canh me', 'category', 'canh',
  'ingredients', '[{"name":"me"}]'::jsonb)) from dishes;
select is((select count(*)::int from dish_ingredients), 1, 'MA-01: sửa món thay toàn bộ nguyên liệu');

select save_menus(jsonb_build_array(
  jsonb_build_object('meal_date', (now() at time zone 'Asia/Ho_Chi_Minh')::date, 'slot', 'trua',
    'dish_ids', jsonb_build_array(id)))) from dishes;
select is(
  (select set_dish_status(id, 'disabled') from dishes),
  jsonb_build_object('status', 'needs_confirm',
    'dates', jsonb_build_array((now() at time zone 'Asia/Ho_Chi_Minh')::date)),
  'MA-03: món có trong thực đơn sắp tới cần xác nhận, kèm ngày');
select is((select status from dishes), 'active', 'MA-03: chưa xác nhận thì chưa xoá');
select is((select set_dish_status(id, 'disabled', true) ->> 'status' from dishes), 'ok',
  'MA-03: xác nhận rồi thì xoá');
select is((select count(*)::int from menu_items), 1, 'MA-02: món đã xoá vẫn còn trong thực đơn cũ');
select is((select set_dish_status(id, 'active') ->> 'status' from dishes), 'ok', 'MA-02: khôi phục được');

select * from finish();
rollback;
