begin;
create extension if not exists pgtap with schema extensions;
select plan(46);
delete from dishes;
insert into dishes (name, category, created_by) values
  ('Canh A', 'canh', '00000000-0000-0000-0000-00000000000a'),
  ('Canh B', 'canh', '00000000-0000-0000-0000-00000000000a');

create function pg_temp.be(p_who text) returns void language sql as $$
  select set_config('request.jwt.claims',
    format('{"sub":"00000000-0000-0000-0000-0000000000%s","role":"authenticated"}', p_who), true)
$$;
create function pg_temp.menu(p_date date, p_dish text) returns jsonb language sql as $$
  select jsonb_build_object('menus', jsonb_build_array(jsonb_build_object('meal_date', p_date,
    'slot', 'trua', 'dish_ids', (select jsonb_agg(id) from dishes where name = p_dish))))
$$;
create function pg_temp.propose_menu(p_date date, p_dish text) returns uuid language sql as $$
  select (create_proposal('menu', pg_temp.menu(p_date, p_dish)) ->> 'proposal_id')::uuid
$$;
create function pg_temp.propose_dish(p_name text) returns uuid language sql as $$
  select (create_proposal('dish', jsonb_build_object('name', p_name, 'category', 'rau',
    'ingredients', '[{"name":"rau"}]'::jsonb)) ->> 'proposal_id')::uuid
$$;
create function pg_temp.status(p_id uuid) returns text language sql as $$
  select status || coalesce(':' || reject_reason, '') from proposals where id = p_id
$$;
create function pg_temp.last_event(p_id uuid) returns text language sql as $$
  select concat_ws('|', event, right(actor_id::text, 1), right(recipient_id::text, 1), mail_status)
  from events where entity_id = p_id order by array_position(array['proposal_sent','proposal_seen',
    'proposal_approved','proposal_rejected','proposal_cancelled','shopping_sent','shopping_seen',
    'shopping_bought','menu_shared'], event) desc limit 1
$$;
create temp table ids (name text primary key, id uuid);
grant all on ids to authenticated;
create function pg_temp.id(p text) returns uuid language sql as $$ select id from ids where name = p $$;

set local role authenticated;

select pg_temp.be('ff');
select throws_ok(q, 'NOT_MEMBER', 'BM-02: người lạ bị chặn ở ' || q) from unnest(array[
  $$ select create_proposal('dish', '{}') $$, $$ select mark_proposal_seen(null) $$,
  $$ select review_proposal(null, 'reject') $$, $$ select cancel_proposal(null) $$,
  $$ select share_menus('{}') $$, $$ select mark_events_read('{}') $$, $$ select request_resend(null) $$,
  $$ select shopping_suggestions(null, null) $$, $$ select create_shopping_list('[]') $$,
  $$ select mark_list_seen(null) $$, $$ select toggle_bought(null, true) $$]) q;

select pg_temp.be('0a');
select throws_ok($$ select create_proposal('dish', '{"name":"x"}') $$, 'VALIDATION',
  'MA-01: đề xuất món thiếu thông tin');
select throws_ok($$ select create_proposal('menu', '{"menus":[]}') $$, 'VALIDATION',
  'TD-01: đề xuất thực đơn trống');

-- Duyệt món
insert into ids values ('dish', pg_temp.propose_dish('Rau luộc'));
select is(pg_temp.last_event(pg_temp.id('dish')), 'proposal_sent|a|b|pending',
  'DX-01: gửi đề xuất báo cho người duyệt và chờ gửi mail');
select throws_ok($$ select review_proposal(pg_temp.id('dish'), 'approve') $$, 'NOT_REVIEWER',
  'DX-06: người gửi không tự duyệt được');
select throws_ok($$ select mark_proposal_seen(pg_temp.id('dish')) $$, 'NOT_REVIEWER',
  'DX-06: người gửi không tự đánh dấu đã xem');
select pg_temp.be('0b');
select throws_ok($$ select cancel_proposal(pg_temp.id('dish')) $$, 'NOT_OWNER',
  'DX-01: người duyệt không huỷ được đề xuất của người kia');
select mark_proposal_seen(pg_temp.id('dish'));
select mark_proposal_seen(pg_temp.id('dish'));
select is(pg_temp.status(pg_temp.id('dish')), 'seen', 'DX-01: mở ra thì thành đã xem');
select is((select count(*)::int from events where event = 'proposal_seen'), 1,
  'DX-01: xem lại không báo thêm lần nữa');
select is(review_proposal(pg_temp.id('dish'), 'approve') ->> 'status', 'approved', 'DX-02: duyệt món');
select is(
  (select right(d.created_by::text, 1) from dishes d join proposals p on d.id = p.result_ids[1]
   where p.id = pg_temp.id('dish') and d.name = 'Rau luộc'),
  'a', 'DX-02: món được thêm, người tạo là người gửi đề xuất');
select is(pg_temp.last_event(pg_temp.id('dish')), 'proposal_approved|b|a|pending',
  'DX-01: duyệt xong báo cho người gửi');
select throws_ok($$ select review_proposal(pg_temp.id('dish'), 'reject') $$, 'PROPOSAL_CLOSED',
  'DX-01: đã duyệt thì không đổi được nữa');

-- Từ chối và huỷ
select pg_temp.be('0a');
insert into ids values ('no', pg_temp.propose_dish('Rau sống')), ('cancel', pg_temp.propose_dish('Rau xào'));
select cancel_proposal(pg_temp.id('cancel'));
select is(pg_temp.status(pg_temp.id('cancel')), 'cancelled', 'DX-01: người gửi huỷ được khi còn sent');
select is(pg_temp.last_event(pg_temp.id('cancel')), 'proposal_cancelled|a|b|none',
  'DX-01: huỷ chỉ thông báo, không gửi mail');
select throws_ok($$ select cancel_proposal(pg_temp.id('cancel')) $$, 'PROPOSAL_CLOSED',
  'DX-01: đã huỷ thì không huỷ lại được');
select pg_temp.be('0b');
select throws_ok($$ select review_proposal(pg_temp.id('cancel'), 'approve') $$, 'PROPOSAL_CLOSED',
  'DX-01: đã huỷ thì không duyệt được');
select review_proposal(pg_temp.id('no'), 'reject', ' Ăn rồi ');
select is(pg_temp.status(pg_temp.id('no')), 'rejected:Ăn rồi', 'DX-01: từ chối kèm lý do');

-- Thực đơn
select pg_temp.be('0a');
insert into ids values ('m1', pg_temp.propose_menu('2099-03-03', 'Canh A')),
  ('m2', pg_temp.propose_menu('2099-03-03', 'Canh B')), ('m3', pg_temp.propose_menu('2099-03-03', 'Canh B')),
  ('old', pg_temp.propose_menu('2020-03-03', 'Canh A')), ('gone', pg_temp.propose_menu('2099-03-04', 'Canh B'));
select pg_temp.be('0b');
select is(review_proposal(pg_temp.id('m1'), 'approve') ->> 'status', 'approved', 'DX-02: duyệt thực đơn');
select is(
  (select source || '|' || right(created_by::text, 1) from menus where meal_date = '2099-03-03'),
  'proposal|a', 'DX-02: thực đơn vào lịch, người tạo là người gửi đề xuất');
select is(review_proposal(pg_temp.id('m2'), 'approve') ->> 'status', 'conflict', 'DX-03: trùng buổi trả conflict');
select is(pg_temp.status(pg_temp.id('m2')), 'sent', 'DX-03: trùng buổi thì trạng thái giữ nguyên');
select is(
  review_proposal(pg_temp.id('m2'), 'approve', null,
    '[{"meal_date":"2099-03-03","slot":"trua","keep":"old"}]') ->> 'status',
  'rejected', 'DX-03: chọn giữ cũ nghĩa là từ chối');
select is(pg_temp.status(pg_temp.id('m2')), 'rejected:Trùng buổi', 'DX-03: lý do là "Trùng buổi"');
select is(
  review_proposal(pg_temp.id('m3'), 'approve', null,
    '[{"meal_date":"2099-03-03","slot":"trua","keep":"new"}]') ->> 'status',
  'approved', 'DX-03: chọn lấy mới thì duyệt và thay');
select throws_ok($$ select review_proposal(pg_temp.id('old'), 'approve') $$, 'DATE_PASSED',
  'DX-04: thực đơn đã qua ngày không duyệt được');
select is(review_proposal(pg_temp.id('old'), 'reject') ->> 'status', 'rejected', 'DX-04: vẫn từ chối được');
select set_dish_status(id, 'disabled', true) from dishes where name = 'Canh B';
select throws_ok($$ select review_proposal(pg_temp.id('gone'), 'approve') $$, 'DISH_INACTIVE',
  'DX-02: thêm thất bại thì báo lỗi');
select is(
  pg_temp.status(pg_temp.id('gone')) || (select count(*) from menus where meal_date = '2099-03-04'),
  'sent0', 'DX-02: lỗi giữa chừng không để lại dữ liệu thừa');

-- Chia sẻ thực đơn, thông báo, gửi lại mail
insert into ids select 'share', share_menus(array_agg(id)) from menus where meal_date = '2099-03-03' and status = 'active';
select is((select payload #>> '{menus,0,dishes,0}' from events where id = pg_temp.id('share')), 'Canh B',
  'F2: mail thực đơn có tên món');
select mark_events_read((select array_agg(id) from events));
select is(
  (select count(*)::int from events where read_at is not null and recipient_id <> '00000000-0000-0000-0000-00000000000b'),
  0, 'BM-02: chỉ đánh dấu đọc thông báo của mình');

-- Cần mua
select create_shopping_list('[{"name":"Muối","quantity":1,"unit":"gói"},{"name":"Tỏi"}]');
insert into ids select 'list', id from shopping_lists;
insert into ids select name, id from shopping_items;
select throws_ok($$ select toggle_bought(pg_temp.id('Tỏi'), true) $$, 'NOT_OWNER',
  'DX-05: người gửi không tự tick được');
select pg_temp.be('0a');
select mark_list_seen(pg_temp.id('list'));
select results_eq(
  $$ select toggle_bought(pg_temp.id('Muối'), true) || ',' || toggle_bought(pg_temp.id('Tỏi'), true)
     || ',' || pg_temp.last_event(pg_temp.id('list')) || ',' || toggle_bought(pg_temp.id('Muối'), false) $$,
  $$ values ('seen,bought,shopping_bought|a|b|none,seen'::text) $$,
  'DX-05: tick đủ thì đã mua và báo người gửi, bỏ tick thì về đã xem');
select throws_ok($$ select create_shopping_list('[]') $$, 'VALIDATION', 'DX-05: danh sách phải có ít nhất 1 dòng');

-- Gợi ý cộng dồn
select save_dish('{"name":"M1","category":"mon_man","ingredients":[{"name":"Thịt","quantity":200,"unit":"g"},{"name":"Hành"}]}');
select save_dish('{"name":"M2","category":"mon_man","ingredients":[{"name":"thịt","quantity":300,"unit":"G"},{"name":"thìa là"}]}');
select save_menus((select jsonb_build_array(jsonb_build_object('meal_date', '2099-05-05', 'slot', 'toi',
  'dish_ids', jsonb_agg(id))) from dishes where name in ('M1', 'M2')));
select is(
  (select value ->> 'quantity' || '|' || (value ->> 'dishes')
   from jsonb_array_elements(shopping_suggestions('2099-05-05', '2099-05-05')) where value ->> 'name' ilike 'thịt'),
  '500|["M1", "M2"]', 'F6: cộng số lượng cùng tên và đơn vị');
select is(jsonb_array_length(shopping_suggestions('2099-05-06', '2099-05-07')), 0,
  'F6: ngày không có thực đơn thì không gợi ý');

select * from finish();
rollback;
