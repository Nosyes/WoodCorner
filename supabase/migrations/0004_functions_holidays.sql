-- 0004_functions_holidays.sql: ngày lễ, ngày được xếp Special, bậc của category

create function is_special_day(d date) returns boolean
language sql stable security definer set search_path = public
as $$
  select extract(isodow from d) in (6, 7)
    or exists (select 1 from holidays where holiday_date = d)
$$;

create function tier_of(c dish_category) returns gacha_tier
language sql immutable set search_path = public
as $$
  select case
    when c = 'special' then 'rainbow'
    when c in ('canh', 'mon_man', 'rau', 'mon_sang') then 'gold'
    else 'purple'
  end::gacha_tier
$$;

create function save_holiday(p_id uuid, p_date date, p_name text, p_source text) returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_id uuid;
begin
  perform _require_member();
  if p_date is null then
    perform _fail('VALIDATION', '{"field":"date"}');
  end if;
  if _clean(p_name) is null then
    perform _fail('VALIDATION', '{"field":"name"}');
  end if;
  if coalesce(p_source, 'tu_them') not in ('nha_nuoc', 'tu_them') then
    perform _fail('VALIDATION', '{"field":"source"}');
  end if;

  begin
    if p_id is null then
      insert into holidays (holiday_date, name, source)
      values (p_date, _clean(p_name), coalesce(p_source, 'tu_them'))
      returning id into v_id;
    else
      update holidays
      set holiday_date = p_date, name = _clean(p_name), source = coalesce(p_source, source)
      where id = p_id
      returning id into v_id;
    end if;
  exception when unique_violation then
    perform _fail('VALIDATION', '{"field":"date","reason":"duplicate"}');
  end;
  if v_id is null then
    perform _fail('VALIDATION', '{"field":"id"}');
  end if;
  return v_id;
end
$$;

create function delete_holiday(p_id uuid) returns void
language plpgsql security definer set search_path = public
as $$
begin
  perform _require_member();
  delete from holidays where id = p_id;
end
$$;

create function import_holidays(p_rows jsonb) returns int
language plpgsql security definer set search_path = public
as $$
declare
  v_count int;
begin
  perform _require_member();
  if coalesce(jsonb_typeof(p_rows), '') <> 'array'
    or exists (select 1 from jsonb_array_elements(p_rows) where _clean(value ->> 'name') is null
               or _clean(value ->> 'date') is null)
  then
    perform _fail('VALIDATION', '{"field":"rows"}');
  end if;
  begin
    insert into holidays (holiday_date, name, source)
    select (value ->> 'date')::date, _clean(value ->> 'name'), 'nha_nuoc'
    from jsonb_array_elements(p_rows) with ordinality
    order by ordinality
    on conflict (holiday_date) do nothing;
    get diagnostics v_count = row_count;
  exception when data_exception then
    perform _fail('VALIDATION', '{"field":"rows","reason":"date"}');
  end;
  return v_count;
end
$$;

revoke execute on all functions in schema public from public;
grant execute on function is_special_day(date), tier_of(dish_category),
  save_holiday(uuid, date, text, text), delete_holiday(uuid), import_holidays(jsonb)
  to authenticated;
