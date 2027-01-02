begin;
create extension if not exists pgtap with schema extensions;
select plan(12);
delete from menus;
delete from proposals;
delete from gacha_rolls;
delete from dishes;

create function pg_temp.an() returns uuid language sql
as $$ select '00000000-0000-0000-0000-00000000000a'::uuid $$;
create function pg_temp.binh() returns uuid language sql
as $$ select '00000000-0000-0000-0000-00000000000b'::uuid $$;

-- 12 món rau tên 01..12, món 12 đã xoá; thêm 1 Special. An tạo 10 món rau đầu.
insert into dishes (name, category, status, created_by, created_at)
select lpad(n::text, 2, '0'), 'rau', case when n = 12 then 'disabled' else 'active' end,
  case when n <= 10 then pg_temp.an() else pg_temp.binh() end, '2027-03-10 05:00+00'
from generate_series(1, 12) n;
-- 17:30 UTC ngày 14/03 đã là 00:30 ngày 15/03 ở Việt Nam.
insert into dishes (name, category, created_by, created_at)
values ('Phở', 'special', pg_temp.binh(), '2027-03-14 17:30+00');

create function pg_temp.menu(p_date date, p_status text, variadic p_dishes text[]) returns void
language sql as $$
  with m as (
    insert into menus (meal_date, slot, status, source, created_by)
    values (p_date, 'phu', p_status, 'manual', pg_temp.an()) returning id
  )
  insert into menu_items (menu_id, dish_id)
  select m.id, d.id from m, unnest(p_dishes) x join dishes d on d.name = x
$$;
select pg_temp.menu('2027-03-08', 'active', '01', '12');
select pg_temp.menu('2027-03-14', 'active', '01', 'Phở');
select pg_temp.menu('2027-03-10', 'replaced', '02', '02');
select pg_temp.menu('2027-03-15', 'active', '03');

insert into proposals (type, payload, created_by, reviewer_id, created_at)
values ('dish', '{}', pg_temp.an(), pg_temp.binh(), '2027-03-08 00:00+07'),
       ('dish', '{}', pg_temp.an(), pg_temp.binh(), '2027-03-07 23:59+07');
with r as (
  insert into gacha_rolls (user_id, request_id, roll_date, cost, card_count)
  values (pg_temp.an(), gen_random_uuid(), '2027-03-09', 1, 1),
         (pg_temp.binh(), gen_random_uuid(), '2027-03-20', 1, 1)
  returning id
)
insert into gacha_cards (roll_id, position, tier, dish_id)
select r.id, p, 'gold', (select id from dishes where name = '01') from r, generate_series(1, 2) p;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ff","role":"authenticated"}';
select throws_ok($$ select get_dashboard('2027-03-08', '2027-03-14') $$, 'NOT_MEMBER', 'BM-02: người lạ gọi get_dashboard bị chặn');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select throws_ok($$ select get_dashboard('2027-03-14', '2027-03-08') $$, 'VALIDATION', 'F7: khoảng ngày ngược');
reset role;

create temp table r as select get_dashboard('2027-03-08', '2027-03-14') as v;
create function pg_temp.listing(p_key text) returns text language sql as $$
  select string_agg((value ->> 'name') || ':' || (value ->> 'count'), ',' order by ordinality)
  from r, jsonb_array_elements(v -> p_key) with ordinality
$$;
select is((select v #>> '{by_category,0,category}' || (v #>> '{by_category,0,count}') from r), 'special1', 'F7: đếm món Special trong kỳ');
select is((select sum((value ->> 'count')::int)::int from r, jsonb_array_elements(v -> 'by_category')), 4,
  'F7: chỉ tính thực đơn đang hiệu lực, trong khoảng ngày');
select is((select jsonb_array_length(v -> 'by_category') from r), 8, 'F7: có đủ mọi category');
select is(pg_temp.listing('top'), '01:2,12:1,Phở:1', 'F7: món dùng nhiều nhất, kể cả món đã xoá');
select is(pg_temp.listing('bottom'), '02:0,03:0,04:0,05:0,06:0,07:0,08:0,09:0,10:0,11:0',
  'F7: 10 món ít dùng nhất tính cả 0 lần, bỏ món đã xoá');
select is((select string_agg((value ->> 'dishes') || '/' || (value ->> 'proposals'), ',' order by value ->> 'id')
  from r, jsonb_array_elements(v -> 'per_user')), '10/1,2/0', 'F7: số món và đề xuất của từng người theo ngày Việt Nam');
select is((select string_agg((value ->> 'tier') || (value ->> 'count'), ',' order by ordinality)
  from r, jsonb_array_elements(v -> 'gacha') with ordinality), 'blue0,purple0,gold2,rainbow0', 'F7: số thẻ theo bậc trong kỳ');
update r set v = get_dashboard('2027-03-15', '2027-03-15');
select is((select sum((value ->> 'dishes')::int)::int from r, jsonb_array_elements(v -> 'per_user')), 1,
  'F7: món tạo lúc 00:30 giờ Việt Nam tính vào ngày mới');
delete from menu_items;
delete from menus;
delete from gacha_cards;
delete from dishes;
update r set v = get_dashboard('2027-03-08', '2027-03-14');
select is((select v -> 'top' from r), '[]'::jsonb, 'F7: chưa có gì thì danh sách rỗng');
select is((select v -> 'bottom' from r), '[]'::jsonb, 'F7: không có món thì danh sách ít dùng rỗng');

select * from finish();
rollback;
