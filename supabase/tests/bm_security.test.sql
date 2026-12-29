begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

-- Người lạ: tài khoản thứ ba, sau 2 người trong seed.sql.
insert into auth.users (id, email)
values ('00000000-0000-0000-0000-00000000000c', 'stranger@example.com');

insert into events (entity_type, entity_id, event, actor_id, recipient_id)
values
  ('menu', gen_random_uuid(), 'menu_shared',
   '00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b'),
  ('menu', gen_random_uuid(), 'menu_shared',
   '00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b');

select is((select count(*)::int from profiles), 2, 'BM-01: chỉ 2 tài khoản đầu có profile');
select is(
  (select display_name from profiles where email = 'an@example.com'), 'an',
  'BM-01: trigger lấy tên hiển thị từ email'
);

select is_empty(
  $$ select relname from pg_class
     where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity $$,
  'BM-02: mọi bảng đều bật RLS'
);
select is_empty(
  $$ select t.tablename from pg_tables t
     left join pg_policies p on p.schemaname = t.schemaname and p.tablename = t.tablename
     where t.schemaname = 'public'
     group by t.tablename
     having count(p.policyname) <> 1
       or bool_or(p.cmd <> 'SELECT' or p.roles <> '{authenticated}') $$,
  'BM-02: mỗi bảng có đúng một policy select cho authenticated'
);
select is_empty(
  $$ select t.tablename, v.priv from pg_tables t
     cross join unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE']) as v (priv)
     where t.schemaname = 'public'
       and has_table_privilege('anon', format('public.%I', t.tablename), v.priv) $$,
  'BM-02: anon không có quyền trên bảng nào'
);
select is_empty(
  $$ select t.tablename, v.priv from pg_tables t
     cross join unnest(array['INSERT','UPDATE','DELETE','TRUNCATE']) as v (priv)
     where t.schemaname = 'public'
       and has_table_privilege('authenticated', format('public.%I', t.tablename), v.priv) $$,
  'BM-02: authenticated không ghi thẳng được bảng nào'
);
select is_empty(
  $$ select p.proname from pg_proc p
     where p.pronamespace = 'public'::regnamespace
       and p.proname <> 'ping'
       and has_function_privilege('anon', p.oid, 'EXECUTE') $$,
  'BM-02: anon chỉ gọi được ping'
);
select is_empty(
  $$ select p.proname from pg_proc p
     where p.pronamespace = 'public'::regnamespace
       and (p.proname like '\_%' or p.proname in ('handle_new_user', 'other_member'))
       and has_function_privilege('authenticated', p.oid, 'EXECUTE') $$,
  'BM-02: authenticated không gọi được hàm nội bộ'
);

set local role anon;
select is(ping(), 1, 'BM-02: anon gọi được ping');
select throws_ok('select * from profiles', '42501', null, 'BM-02: anon không đọc được profiles');
select throws_ok('select * from dishes', '42501', null, 'BM-02: anon không đọc được dishes');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select is((select count(*)::int from profiles), 2, 'BM-02: thành viên đọc được profiles');
select is((select count(*)::int from events), 1, 'BM-02: chỉ thấy sự kiện mình gửi hoặc nhận');
select throws_ok(
  $$ insert into holidays (holiday_date, name) values ('2027-01-01', 'x') $$,
  '42501', null, 'BM-02: thành viên không insert thẳng được'
);
select throws_ok(
  $$ update profiles set gacha_pity = 19 $$,
  '42501', null, 'BM-02: thành viên không tự sửa bộ đếm bảo hiểm'
);

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}';
select is(is_member(), false, 'BM-02: người lạ không phải thành viên');
select is(
  (select count(*)::int from profiles) + (select count(*)::int from gacha_rates), 0,
  'BM-02: người lạ không đọc được dữ liệu'
);

select * from finish();
rollback;
