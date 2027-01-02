begin;
create extension if not exists pgtap with schema extensions;
select plan(46);

-- Mỗi category 2 món (Special 2, vàng 8, tím 6), 2 nguyên liệu.
delete from menu_items;
delete from gacha_cards;
delete from gacha_rolls;
delete from dishes;
delete from ingredients;
insert into dishes (name, category, created_by)
select c || n, c::dish_category, '00000000-0000-0000-0000-00000000000a'
from unnest(enum_range(null::dish_category)::text[]) c, generate_series(1, 2) n;
insert into ingredients (name) values ('hành'), ('tỏi'), ('không món nào dùng');
insert into dish_ingredients (dish_id, ingredient_id)
select d.id, i.id from dishes d, ingredients i where d.name = 'canh1' and i.name in ('hành', 'tỏi');

create function pg_temp.an() returns uuid language sql
as $$ select '00000000-0000-0000-0000-00000000000a'::uuid $$;
create function pg_temp.rates(b int, p int, g int, r int) returns void language sql as $$
  update gacha_rates set rate = case tier when 'blue' then b when 'purple' then p when 'gold' then g else r end
$$;
-- Bắt đầu lại từ đầu ngày với bộ đếm cho trước.
create function pg_temp.reset(p_pity int) returns void language sql as $$
  delete from gacha_cards;
  delete from gacha_rolls;
  update profiles set gacha_pity = p_pity where id = pg_temp.an();
$$;
create function pg_temp.pity() returns int language sql
as $$ select gacha_pity from profiles where id = pg_temp.an() $$;
create function pg_temp.tiers(p jsonb) returns text language sql as $$
  select string_agg(value ->> 'tier', ',' order by ordinality)
  from jsonb_array_elements(p -> 'cards') with ordinality
$$;
create function pg_temp.request(n int) returns uuid language sql
as $$ select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid $$;

-- RR-03: biên của từng bậc
select is(_draw_tier('{"blue":50,"purple":34,"gold":15,"rainbow":1}', x), t::gacha_tier,
  format('RR-03: %s ra bậc %s', x, t))
from (values (0, 'blue'), (49.999, 'blue'), (50, 'purple'), (83.999, 'purple'), (84, 'gold'),
             (98.999, 'gold'), (99, 'rainbow'), (99.999, 'rainbow')) v (x, t);
select is(_draw_tier('{"blue":0,"purple":1,"gold":0,"rainbow":0}', 0), 'purple',
  'RR-03: bậc có tỉ lệ 0 không bao giờ ra');

-- RR-04
select is(_nearest_tier('{"blue":[1],"gold":[1]}', 'rainbow'), 'gold', 'RR-04: lùi xuống bậc thấp hơn gần nhất');
select is(_nearest_tier('{"blue":[1],"gold":[1]}', 'purple'), 'blue', 'RR-04: ưu tiên bậc thấp hơn');
select is(_nearest_tier('{"gold":[1],"rainbow":[1]}', 'blue'), 'gold', 'RR-04: không có bậc thấp hơn thì lên bậc cao hơn gần nhất');
select is(_nearest_tier('{"gold":[1]}', 'gold'), 'gold', 'RR-04: bậc còn đồ thì giữ nguyên');

-- Quyền
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ff","role":"authenticated"}';
select throws_ok($$ select roll_gacha(1, gen_random_uuid()) $$, 'NOT_MEMBER', 'BM-02: người lạ gọi roll_gacha bị chặn');
select throws_ok($$ select gacha_today() $$, 'NOT_MEMBER', 'BM-02: người lạ gọi gacha_today bị chặn');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select throws_ok($$ select _simulate_gacha(1) $$, '42501', null, 'BM-02: người dùng không gọi được hàm mô phỏng');
select throws_ok($$ select roll_gacha(2, gen_random_uuid()) $$, 'VALIDATION', 'RR-02: chỉ roll 1 hoặc 5 món');
reset role;

-- RR-01, RR-02: 5 mắt = 2 + 2 + 1
update gacha_settings set double_chance = 0;
select pg_temp.rates(50, 34, 16, 0);
select pg_temp.reset(0);
select is((roll_gacha(5, pg_temp.request(1)) ->> 'eyes_left')::int, 3, 'RR-02: roll 5 món tốn 2 mắt');
select is((roll_gacha(5, pg_temp.request(2)) ->> 'eyes_left')::int, 1, 'RR-02: roll 5 món lần nữa còn 1 mắt');
select throws_ok($$ select roll_gacha(5, pg_temp.request(3)) $$, 'NOT_ENOUGH_ROLLS', 'RR-02: 1 mắt không đủ roll 5 món');
create temp table r as select roll_gacha(1, pg_temp.request(4)) as v;
select is((select (v ->> 'eyes_left')::int from r), 0, 'RR-02: roll 1 món tốn 1 mắt');
select throws_ok($$ select roll_gacha(1, pg_temp.request(5)) $$, 'NOT_ENOUGH_ROLLS', 'RR-01: hết mắt thì không roll được');
select is(jsonb_array_length(gacha_today() -> 'cards'), 11, 'RR-02: tối đa 11 món một ngày');
select is((gacha_today() ->> 'pity_left')::int, 9, 'RR-08: báo còn bao nhiêu món nữa');

-- CD-09: gửi lại lượt cũ, kể cả khi đã hết mắt
select is(roll_gacha(1, pg_temp.request(4)), (select v from r),
  'CD-09: cùng request_id trả lại đúng thẻ cũ');
select is((select count(*)::int from gacha_rolls), 3, 'CD-09: gửi lại không tạo lượt mới');
select is(pg_temp.pity(), 11, 'CD-09: gửi lại không cộng bộ đếm');

-- Sang ngày mới
update gacha_rolls set roll_date = roll_date - 1;
select is((gacha_today() ->> 'eyes_left')::int, 5, 'RR-01: sang ngày mới về lại 5 mắt');
select is((gacha_today() ->> 'pity')::int, 11, 'RR-08: bộ đếm giữ nguyên qua ngày');
select is(gacha_today() -> 'cards', '[]'::jsonb, 'RR-01: ngày mới chưa có thẻ nào');

-- RR-07
select pg_temp.reset(19);
update r set v = roll_gacha(1, gen_random_uuid());
select is((select v #>> '{cards,0,tier}' || (v #>> '{cards,0,is_pity}') || pg_temp.pity() from r),
  'rainbowtrue0', 'RR-07: món thứ 20 chắc chắn là Special, bộ đếm về 0');
select pg_temp.reset(17);
update r set v = roll_gacha(5, gen_random_uuid());
select is((select string_agg((value ->> 'is_pity'), ',' order by ordinality)
  from r, jsonb_array_elements(v -> 'cards') with ordinality),
  'false,false,true,false,false', 'RR-07: đang ở 17, roll 5 thì thẻ thứ 3 là Special');
select is(pg_temp.pity(), 2, 'RR-07: bộ đếm về 0 giữa lượt rồi đếm tiếp');
select pg_temp.rates(0, 0, 0, 1);
select pg_temp.reset(3);
update r set v = roll_gacha(1, gen_random_uuid());
select is((select (v #>> '{cards,0,is_pity}') || pg_temp.pity() from r),
  'false0', 'RR-07: Special tự nhiên cũng đưa bộ đếm về 0');

-- RR-09
update gacha_settings set double_chance = 1;
select pg_temp.rates(0, 1, 1, 0);
select pg_temp.reset(0);
update r set v = roll_gacha(5, gen_random_uuid());
select is((select string_agg(coalesce(value ->> 'bonus_of', '-'), ',' order by ordinality)
  from r, jsonb_array_elements(v -> 'cards') with ordinality),
  '-,1,-,3,-,5,-,7,-,9', 'RR-09: thẻ tặng đứng ngay sau thẻ gốc và trỏ về nó');
select ok((select bool_and(b.value ->> 'tier' = g.value ->> 'tier' and b.value -> 'dish' <> g.value -> 'dish')
  from r, jsonb_array_elements(v -> 'cards') b
  join lateral jsonb_array_elements(v -> 'cards') g on g.value -> 'position' = b.value -> 'bonus_of'),
  'RR-09: món tặng cùng bậc nhưng khác món');
select is(pg_temp.pity(), 5, 'RR-09: món tặng không cộng bộ đếm');
select pg_temp.rates(1, 0, 0, 0);
select pg_temp.reset(0);
select is(pg_temp.tiers(roll_gacha(5, gen_random_uuid())), 'blue,blue,blue,blue,blue', 'RR-09: bậc xanh dương không nổ đôi');

-- Đếm theo lần roll
update gacha_settings set pity_unit = 'roll', pity_threshold = 3;
select pg_temp.rates(0, 1, 0, 0);
select pg_temp.reset(2);
select is(pg_temp.tiers(roll_gacha(5, gen_random_uuid())) || pg_temp.pity(),
  'purple,purple,purple,purple,purple,purple,purple,purple,rainbow0',
  'RR-07: đếm theo lần roll thì thẻ cuối thành Special và bỏ món tặng của nó');
update gacha_settings set pity_unit = 'dish', pity_threshold = 20, double_chance = 0;

-- Mô phỏng với cài đặt mặc định
select pg_temp.rates(50, 34, 15, 1);
update gacha_settings set double_chance = 0.1;
select setseed(0.2027);
create temp table sim as select _simulate_gacha(100000) as v;
select ok(abs((v ->> t)::numeric / 1000 - want) <= 0.5, format('RR-03: mô phỏng bậc %s gần %s%%, được %s', t, want, v ->> t))
from sim, (values ('blue', 47.7), ('purple', 32.5), ('gold', 14.3), ('rainbow', 5.5)) w (t, want);
select ok((v ->> 'longest_without_rainbow')::int <= 20, 'RR-07: không có chuỗi nào quá 20 món thiếu Special') from sim;

-- RR-10 và MA-02
update gacha_settings set double_chance = 0;
update dishes set status = 'disabled' where category = 'special';
select pg_temp.reset(19);
update r set v = roll_gacha(1, gen_random_uuid());
select is((select (v #>> '{cards,0,tier}') || (v #>> '{cards,0,is_pity}') || pg_temp.pity() from r),
  'goldfalse20', 'RR-10: không có Special thì ra bậc vàng, bộ đếm không về 0');
update dishes set status = 'disabled' where name <> 'canh1';
select pg_temp.rates(0, 1, 1, 1);
select pg_temp.reset(0);
update r set v = roll_gacha(5, gen_random_uuid());
select ok((select bool_and(coalesce(value #>> '{dish,name}', 'canh1') = 'canh1')
  from r, jsonb_array_elements(v -> 'cards')), 'MA-02: món đã xoá không quay ra nữa');

select * from finish();
rollback;
