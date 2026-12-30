-- 0006_export_all.sql: sao lưu ra JSON (F8)
create function export_all() returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare
  v_result jsonb := jsonb_build_object('exported_at', now());
  v_rows jsonb;
  t text;
begin
  perform _require_member();
  for t in select tablename from pg_tables where schemaname = 'public' order by tablename loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]'') from public.%I x', t) into v_rows;
    if t = 'profiles' then
      select coalesce(jsonb_agg(value - 'email'), '[]') into v_rows from jsonb_array_elements(v_rows);
    end if;
    v_result := v_result || jsonb_build_object(t, v_rows);
  end loop;
  return v_result;
end
$$;

revoke execute on all functions in schema public from public;
grant execute on function export_all() to authenticated;
