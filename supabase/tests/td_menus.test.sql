begin;
create extension if not exists pgtap with schema extensions;
select plan(41);
delete from dishes;
delete from holidays;

-- Mỗi category 2 món, riêng Special 2 món. Tên = category + số.
insert into dishes (name, category, created_by)
select c || n, c::dish_category, '00000000-0000-0000-0000-00000000000a'
from unnest(enum_range(null::dish_category)::text[]) c, generate_series(1, 2) n;

create function pg_temp.dish(p text) returns uuid language sql as $$ select id from dishes where name = p $$;
create function pg_temp.menu(p_date text, p_slot text, variadic p_dishes text[]) returns jsonb
language sql as $$
  select jsonb_build_object('meal_date', p_date, 'slot', p_slot,
    'dish_ids', coalesce((select jsonb_agg(pg_temp.dish(x) order by o) from unnest(p_dishes) with ordinality u(x, o)), '[]'))
$$;
create function pg_temp.active(p_date text) returns text language sql as $$
  select string_agg(m.slot || ':' || d.name, ',' order by m.slot, m.created_at, mi.position, d.name)
  from menus m join menu_items mi on mi.menu_id = m.id join dishes d on d.id = mi.dish_id
  where m.status = 'active' and m.meal_date = p_date::date
$$;
create function pg_temp.keep(p_date text, p_slot text, p_keep text) returns jsonb language sql as $$
  select jsonb_build_array(jsonb_build_object('meal_date', p_date, 'slot', p_slot, 'keep', p_keep))
$$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ff","role":"authenticated"}';
select throws_ok($$ select save_menus('[]') $$, 'NOT_MEMBER', 'BM-02: người lạ gọi save_menus bị chặn');
select throws_ok($$ select suggest_menus('{}', '{}', false) $$, 'NOT_MEMBER',
  'BM-02: người lạ gọi suggest_menus bị chặn');
select throws_ok($$ select export_all() $$, 'NOT_MEMBER', 'BM-02: người lạ gọi export_all bị chặn');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

-- 2027-03-02 là thứ Ba, 2027-03-06 là thứ Bảy.
select throws_ok($$ select save_menus('[]') $$, 'VALIDATION', 'TD-01: không có thực đơn nào');
select throws_ok(
  $$ select save_menus('[{"meal_date":"2027-03-02","slot":"trua","dish_ids":[]}]') $$,
  'VALIDATION', 'TD-01: thực đơn không món');
select throws_ok(
  $$ select save_menus('[{"meal_date":"hôm qua","slot":"trua","dish_ids":[]}]') $$,
  'VALIDATION', 'TD-01: ngày sai định dạng');

select throws_ok(
  $$ select save_menus(jsonb_build_array(pg_temp.menu('2027-03-02', 'ca_ngay', 'special1'))) $$,
  'SPECIAL_NOT_ALLOWED', 'TD-03: Special vào thứ Ba thường');
select save_holiday(null, '2027-03-02', 'Lễ thử', 'tu_them');
select is(
  save_menus(jsonb_build_array(pg_temp.menu('2027-03-02', 'ca_ngay', 'special1'))) ->> 'status',
  'saved', 'TD-03: Special vào ngày lễ thứ Ba thì được');
select is(
  save_menus(jsonb_build_array(pg_temp.menu('2027-03-06', 'ca_ngay', 'special1'))) ->> 'status',
  'saved', 'TD-03: Special vào thứ Bảy thì được');

select throws_ok(
  $$ select save_menus(jsonb_build_array(pg_temp.menu('2027-03-07', 'ca_ngay', 'special1', 'special2'))) $$,
  'SPECIAL_NOT_ALLOWED', 'TD-04: ca_ngay có 2 món');
select throws_ok(
  $$ select save_menus(jsonb_build_array(pg_temp.menu('2027-03-07', 'ca_ngay', 'canh1'))) $$,
  'SPECIAL_NOT_ALLOWED', 'TD-04: ca_ngay có món không phải Special');
select is(
  save_menus(jsonb_build_array(pg_temp.menu('2027-03-06', 'phu', 'an_vat1'))) ->> 'status',
  'saved', 'TD-04: ngày có ca_ngay vẫn thêm được phu');
select throws_ok(
  $$ select save_menus(jsonb_build_array(pg_temp.menu('2027-03-07', 'trua', 'special1'))) $$,
  'SPECIAL_NOT_ALLOWED', 'TD-05: Special ở slot trua');

-- TD-06
select save_menus(jsonb_build_array(pg_temp.menu('2027-03-10', 'trua', 'canh1', 'rau1')));
select is(
  save_menus(jsonb_build_array(
    pg_temp.menu('2027-03-10', 'trua', 'canh2'), pg_temp.menu('2027-03-10', 'toi', 'canh2')))
    #>> '{conflicts,0,existing,0,dishes,1,name}',
  'rau1', 'TD-06: trùng buổi trả conflict kèm thực đơn cũ');
select is(pg_temp.active('2027-03-10'), 'trua:canh1,trua:rau1', 'TD-06: trùng thì không lưu buổi nào');
select is(
  save_menus(jsonb_build_array(pg_temp.menu('2027-03-10', 'trua', 'canh2'),
    pg_temp.menu('2027-03-10', 'toi', 'mon_man1')), pg_temp.keep('2027-03-10', 'trua', 'old')) -> 'skipped',
  '[{"slot":"trua","meal_date":"2027-03-10"}]'::jsonb, 'TD-06: keep=old bỏ qua thực đơn mới');
select is(pg_temp.active('2027-03-10'), 'trua:canh1,trua:rau1,toi:mon_man1',
  'TD-06: keep=old giữ bữa cũ, vẫn lưu buổi không trùng');
select save_menus(jsonb_build_array(pg_temp.menu('2027-03-10', 'trua', 'canh2')),
  pg_temp.keep('2027-03-10', 'trua', 'new'));
select is(pg_temp.active('2027-03-10'), 'trua:canh2,toi:mon_man1', 'TD-06: keep=new thay thực đơn cũ');
select is((select count(*)::int from menus where status = 'replaced' and replaced_at is not null), 1,
  'TD-06: thực đơn cũ thành replaced');
select save_menus(jsonb_build_array(pg_temp.menu('2027-03-10', 'phu', 'an_vat1')));
select is(
  save_menus(jsonb_build_array(pg_temp.menu('2027-03-10', 'phu', 'an_vat2'))) ->> 'status',
  'saved', 'TD-06: phu không bao giờ trùng');
select is(
  save_menus(jsonb_build_array(pg_temp.menu('2027-03-11', 'sang', 'mon_sang1'),
    pg_temp.menu('2027-03-11', 'sang', 'mon_sang2'))) ->> 'status',
  'conflict', 'TD-06: trùng ngay trong cùng một lần lưu');

-- TD-07
select save_menus(jsonb_build_array(pg_temp.menu('2027-03-13', 'trua', 'canh1')));
select is(
  save_menus(jsonb_build_array(pg_temp.menu('2027-03-13', 'ca_ngay', 'special1'))) ->> 'status',
  'conflict', 'TD-07: ca_ngay gặp trua cùng ngày');
select save_menus(jsonb_build_array(pg_temp.menu('2027-03-13', 'ca_ngay', 'special1')),
  pg_temp.keep('2027-03-13', 'ca_ngay', 'new'));
select is(pg_temp.active('2027-03-13'), 'ca_ngay:special1', 'TD-07: chọn Special thì thay các bữa thường');
select is(
  save_menus(jsonb_build_array(pg_temp.menu('2027-03-13', 'toi', 'canh1'))) ->> 'status',
  'conflict', 'TD-07: toi gặp ca_ngay cùng ngày');
select save_menus(jsonb_build_array(pg_temp.menu('2027-03-13', 'toi', 'canh1')),
  pg_temp.keep('2027-03-13', 'toi', 'new'));
select is(pg_temp.active('2027-03-13'), 'toi:canh1', 'TD-07: chọn bữa thường thì thay Special');

-- Gợi ý
create function pg_temp.suggest(p_dates date[], p_slots text[], p_special boolean) returns jsonb
language sql as $$ select suggest_menus(p_dates, p_slots::meal_slot[], p_special) $$;
create function pg_temp.names(p jsonb, p_index int) returns text language sql as $$
  select string_agg(d.category::text, ',' order by d.category)
  from jsonb_array_elements_text(p -> 'menus' -> p_index -> 'dish_ids') x join dishes d on d.id = x::uuid
$$;
select is(pg_temp.names(pg_temp.suggest('{2027-05-04}', '{trua,toi}', false), 0), 'canh,mon_man,rau',
  'TD-02: gợi ý bữa trưa có canh, mặn, rau');
select is(pg_temp.names(pg_temp.suggest('{2027-05-04}', '{trua,toi}', false), 1), 'canh,mon_man,rau',
  'TD-02: gợi ý bữa tối có canh, mặn, rau');
select is(
  (select count(distinct x)::int from jsonb_path_query(
    pg_temp.suggest('{2027-05-04}', '{sang,trua,toi,phu}', false), '$.menus[*].dish_ids[*]') x),
  8, 'TD-08: không lặp món trong cùng một lần tạo');

select save_menus(jsonb_build_array(pg_temp.menu('2027-05-03', 'sang', 'mon_sang1')));
select is(
  (select count(*)::int from generate_series(1, 20)
   where pg_temp.suggest('{2027-05-06}', '{sang}', false) @>
     jsonb_build_object('menus', jsonb_build_array(jsonb_build_object('dish_ids',
       jsonb_build_array(pg_temp.dish('mon_sang1')))))),
  0, 'TD-08: không lấy món đã dùng trong 3 ngày trước');
select ok(
  (select bool_or(pg_temp.suggest('{2027-05-07}', '{sang}', false) @>
     jsonb_build_object('menus', jsonb_build_array(jsonb_build_object('dish_ids',
       jsonb_build_array(pg_temp.dish('mon_sang1'))))))
   from generate_series(1, 60)),
  'TD-08: quá 3 ngày thì dùng lại được');
select is(
  pg_temp.suggest('{2027-05-10,2027-05-11,2027-05-12}', '{sang}', false) -> 'warnings',
  '[{"slot":"sang","reason":"repeated","category":"mon_sang","meal_date":"2027-05-12"}]'::jsonb,
  'TD-08: thiếu món thì cho lặp và cảnh báo');
select set_dish_status(id, 'disabled', true) from dishes where name = 'canh1';
select is(
  (select count(*)::int from generate_series(1, 20)
   where pg_temp.suggest('{2027-06-01}', '{trua}', false)::text like '%' || pg_temp.dish('canh1') || '%'),
  0, 'MA-02: món đã xoá không được gợi ý');
select throws_ok(
  $$ select save_menus(jsonb_build_array(pg_temp.menu('2027-06-01', 'trua', 'canh1'))) $$,
  'DISH_INACTIVE', 'MA-02: không lưu được thực đơn có món đã xoá');
select set_dish_status(id, 'disabled', true) from dishes where category = 'canh';
select is(
  pg_temp.suggest('{2027-06-01}', '{trua}', false) #>> '{warnings,0,reason}',
  'not_enough', 'TD-08: hết món trong category thì cảnh báo');

select is(
  (select count(*)::int from generate_series(1, 20)
   where pg_temp.suggest('{2027-06-05,2027-06-06}', '{sang,trua,toi,phu}', false)::text like '%ca_ngay%'),
  0, 'TD-09: không bật thì không bao giờ có Special');
select is(
  (select string_agg(value ->> 'slot', ',') from jsonb_array_elements(
    pg_temp.suggest('{2027-06-05}', '{sang,trua,toi,phu}', true) -> 'menus')),
  'ca_ngay,phu', 'TD-04: gợi ý Special thì bỏ sáng, trưa, tối');
select is(
  (select string_agg(value ->> 'slot', ',') from jsonb_array_elements(
    pg_temp.suggest('{2027-06-01}', '{sang,toi}', true) -> 'menus')),
  'sang,toi', 'TD-03: ngày thường không gợi ý Special');

-- Ngày lễ và xuất dữ liệu
select is(import_holidays('[{"date":"2027-03-02","name":"Trùng"},{"date":"2027-09-02","name":"Quốc khánh"}]'),
  1, 'F8: nhập nhanh bỏ qua ngày đã có');
select throws_ok($$ select save_holiday(null, '2027-09-02', 'x', 'tu_them') $$, 'VALIDATION',
  'F8: không thêm trùng ngày lễ');
select ok(not (export_all() -> 'profiles' -> 0 ? 'email'), 'F8: bản xuất không có email');
select ok(
  (select bool_and(export_all() ? tablename) from pg_tables where schemaname = 'public'),
  'F8: bản xuất có đủ mọi bảng');

select * from finish();
rollback;
