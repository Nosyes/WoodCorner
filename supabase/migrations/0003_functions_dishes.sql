-- 0003_functions_dishes.sql: món ăn và tên hiển thị (MA-01..03)

-- Báo lỗi theo quy ước ở docs/05-database.md mục 3.
create function _fail(p_code text, p_detail jsonb default '{}') returns void
language plpgsql set search_path = public
as $$
begin
  raise exception using message = p_code, detail = p_detail::text;
end
$$;

create function _require_member() returns void
language plpgsql stable security definer set search_path = public
as $$
begin
  if not is_member() then
    raise exception 'NOT_MEMBER';
  end if;
end
$$;

create function _today() returns date
language sql stable set search_path = public
as $$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date $$;

-- Bỏ khoảng trắng thừa, đưa chữ có dấu về một dạng để "cá" gõ kiểu nào cũng trùng nhau.
create function _clean(p_text text) returns text
language sql immutable set search_path = public
as $$ select nullif(btrim(normalize(p_text, NFC)), '') $$;

create function update_display_name(p_name text) returns void
language plpgsql security definer set search_path = public
as $$
begin
  perform _require_member();
  if _clean(p_name) is null or length(_clean(p_name)) > 40 then
    perform _fail('VALIDATION', '{"field":"name"}');
  end if;
  update profiles set display_name = _clean(p_name) where id = auth.uid();
end
$$;

-- MA-01. Dùng chung cho lưu món và đề xuất món.
create function _validate_dish(p_dish jsonb) returns void
language plpgsql set search_path = public
as $$
declare
  v_item jsonb;
  v_named int := 0;
  v_field text;
begin
  if p_dish is null or jsonb_typeof(p_dish) <> 'object' or _clean(p_dish ->> 'name') is null then
    perform _fail('VALIDATION', '{"field":"name"}');
  end if;
  if not coalesce(p_dish ->> 'category' = any (enum_range(null::dish_category)::text[]), false) then
    perform _fail('VALIDATION', '{"field":"category"}');
  end if;
  if coalesce(jsonb_typeof(p_dish -> 'ingredients'), '') <> 'array' then
    perform _fail('VALIDATION', '{"field":"ingredients"}');
  end if;
  for v_item in select value from jsonb_array_elements(p_dish -> 'ingredients') loop
    if _clean(v_item ->> 'name') is not null then
      v_named := v_named + 1;
      if coalesce(jsonb_typeof(v_item -> 'quantity'), 'null') not in ('null', 'number')
        or (jsonb_typeof(v_item -> 'quantity') = 'number' and (v_item ->> 'quantity')::numeric <= 0)
      then
        perform _fail('VALIDATION', '{"field":"ingredients","reason":"quantity"}');
      end if;
    end if;
  end loop;
  if v_named = 0 then
    perform _fail('VALIDATION', '{"field":"ingredients"}');
  end if;
  foreach v_field in array array['prep_steps', 'cooking_steps'] loop
    if coalesce(jsonb_typeof(p_dish -> v_field), 'null') not in ('null', 'array') then
      perform _fail('VALIDATION', jsonb_build_object('field', v_field));
    end if;
  end loop;
end
$$;

create function _steps(p_steps jsonb) returns text[]
language sql immutable set search_path = public
as $$
  select coalesce(array_agg(_clean(value) order by ordinality), '{}')
  from jsonb_array_elements_text(case when jsonb_typeof(p_steps) = 'array' then p_steps else '[]' end)
    with ordinality
  where _clean(value) is not null
$$;

create function _save_dish_core(p_dish jsonb, p_actor uuid) returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_id uuid;
begin
  perform _validate_dish(p_dish);

  if _clean(p_dish ->> 'id') is not null then
    begin
      update dishes
      set name = _clean(p_dish ->> 'name'),
          category = (p_dish ->> 'category')::dish_category,
          prep_steps = _steps(p_dish -> 'prep_steps'),
          cooking_steps = _steps(p_dish -> 'cooking_steps'),
          updated_at = now()
      where id = (p_dish ->> 'id')::uuid
      returning id into v_id;
    exception when invalid_text_representation then
      v_id := null;
    end;
    if v_id is null then
      perform _fail('VALIDATION', '{"field":"id"}');
    end if;
    delete from dish_ingredients where dish_id = v_id;
  else
    insert into dishes (name, category, prep_steps, cooking_steps, created_by)
    values (
      _clean(p_dish ->> 'name'), (p_dish ->> 'category')::dish_category,
      _steps(p_dish -> 'prep_steps'), _steps(p_dish -> 'cooking_steps'), p_actor
    )
    returning id into v_id;
  end if;

  insert into ingredients (name)
  select _clean(value ->> 'name')
  from jsonb_array_elements(p_dish -> 'ingredients') with ordinality
  where _clean(value ->> 'name') is not null
  order by ordinality
  on conflict (lower(btrim(name))) do nothing;

  -- Trùng tên trong cùng món: cùng đơn vị thì cộng số lượng, khác đơn vị thì giữ dòng đầu.
  insert into dish_ingredients (dish_id, ingredient_id, quantity, unit, position)
  select v_id, i.id, m.quantity, m.unit, row_number() over (order by m.first_row) - 1
  from (
    select
      r.key,
      case when count(distinct coalesce(lower(r.unit), '')) = 1 then sum(r.quantity)
           else (array_agg(r.quantity order by r.ordinality))[1] end as quantity,
      (array_agg(r.unit order by r.ordinality))[1] as unit,
      min(r.ordinality) as first_row
    from (
      select lower(_clean(value ->> 'name')) as key, (value ->> 'quantity')::numeric as quantity,
             _clean(value ->> 'unit') as unit, ordinality
      from jsonb_array_elements(p_dish -> 'ingredients') with ordinality
      where _clean(value ->> 'name') is not null
    ) r
    group by r.key
  ) m
  join ingredients i on lower(btrim(i.name)) = m.key;

  return v_id;
end
$$;

create function save_dish(p_dish jsonb) returns uuid
language plpgsql security definer set search_path = public
as $$
begin
  perform _require_member();
  return _save_dish_core(p_dish, auth.uid());
end
$$;

-- MA-02, MA-03
create function set_dish_status(p_id uuid, p_status text, p_confirm boolean default false)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_dates jsonb;
begin
  perform _require_member();
  if p_status is null or p_status not in ('active', 'disabled') then
    perform _fail('VALIDATION', '{"field":"status"}');
  end if;
  if not exists (select 1 from dishes where id = p_id) then
    perform _fail('VALIDATION', '{"field":"id"}');
  end if;

  if p_status = 'disabled' and not coalesce(p_confirm, false) then
    select jsonb_agg(d.meal_date order by d.meal_date) into v_dates
    from (
      select distinct m.meal_date
      from menus m join menu_items mi on mi.menu_id = m.id
      where mi.dish_id = p_id and m.status = 'active' and m.meal_date >= _today()
    ) d;
    if v_dates is not null then
      return jsonb_build_object('status', 'needs_confirm', 'dates', v_dates);
    end if;
  end if;

  update dishes set status = p_status, updated_at = now() where id = p_id;
  return jsonb_build_object('status', 'ok');
end
$$;

revoke execute on all functions in schema public from public;
grant execute on function update_display_name(text), save_dish(jsonb),
  set_dish_status(uuid, text, boolean) to authenticated;
