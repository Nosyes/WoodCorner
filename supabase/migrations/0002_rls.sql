-- 0002_rls.sql: hàm nền, tạo profile tự động và phân quyền (BM-01, BM-02)

create function ping() returns int
language sql immutable set search_path = ''
as $$ select 1 $$;

create function is_member() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from profiles where id = auth.uid()) $$;

create function other_member() returns uuid
language sql stable security definer set search_path = public
as $$ select id from profiles where id <> auth.uid() order by created_at limit 1 $$;

-- App chỉ dành cho đúng 2 người: tài khoản thứ ba trở đi không có profile,
-- nên không đọc hay ghi được gì, kể cả khi lỡ bật đăng ký công khai.
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('wishdishes.handle_new_user'));
  if (select count(*) from profiles) < 2 then
    insert into profiles (id, email, display_name)
    values (new.id, new.email, split_part(new.email, '@', 1));
  end if;
  return new;
end
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Quyền trên bảng: chỉ được đọc, và chỉ khi RLS cho phép.
revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
alter default privileges in schema public revoke all on tables from anon, authenticated;

do $$
declare
  t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    if t <> 'events' then
      execute format(
        'create policy member_select on public.%I for select to authenticated using ((select public.is_member()))',
        t
      );
    end if;
  end loop;
end
$$;

create policy member_select on events for select to authenticated
  using ((select is_member()) and (select auth.uid()) in (recipient_id, actor_id));

-- Quyền gọi hàm: mặc định không ai gọi được, mở từng hàm một.
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
grant execute on function ping() to anon, authenticated;
grant execute on function is_member() to authenticated;
