-- 0005_functions_menus.sql: gợi ý và lưu thực đơn (TD-01..09)

-- TD-04, TD-06, TD-07: hai buổi cùng ngày có loại trừ nhau không.
create function _slots_conflict(a meal_slot, b meal_slot) returns boolean
language sql immutable set search_path = public
as $$ select a <> 'phu' and b <> 'phu' and (a = b or 'ca_ngay' in (a, b)) $$;

create function suggest_menus(p_dates date[], p_slots meal_slot[], p_include_special boolean)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_menus jsonb := '[]';
  v_warnings jsonb := '[]';
  v_used uuid[] := '{}';
  v_recent uuid[];
  v_date date;
  v_slot meal_slot;
  v_slots meal_slot[];
  v_group jsonb;
  v_groups jsonb;
  v_cats dish_category[];
  v_ids uuid[];
  v_pick uuid;
  v_repeated boolean;
begin
  perform _require_member();

  for v_date in select distinct x from unnest(p_dates) x where x is not null order by x loop
    select coalesce(array_agg(distinct mi.dish_id), '{}') into v_recent
    from menus m join menu_items mi on mi.menu_id = m.id
    where m.status = 'active' and m.meal_date between v_date - 3 and v_date - 1;

    -- Giữ thứ tự sáng, trưa, tối, phụ; ca_ngay chỉ do tuỳ chọn Special quyết định.
    select coalesce(array_agg(distinct x order by x), '{}') into v_slots
    from unnest(p_slots) x where x <> 'ca_ngay';

    if coalesce(p_include_special, false) and is_special_day(v_date) then
      if exists (select 1 from dishes where status = 'active' and category = 'special') then
        v_slots := array['ca_ngay'::meal_slot]
          || case when 'phu' = any (v_slots) then array['phu'::meal_slot] else '{}' end;
      else
        v_warnings := v_warnings || jsonb_build_object('meal_date', v_date, 'slot', 'ca_ngay',
          'category', 'special', 'reason', 'not_enough');
      end if;
    end if;

    foreach v_slot in array v_slots loop
      -- Mỗi nhóm category góp đúng một món.
      v_groups := case v_slot
        when 'ca_ngay' then '[["special"]]'
        when 'sang' then '[["mon_sang"]]'
        when 'phu' then '[["mon_phu","an_vat","trang_mieng"]]'
        else '[["canh"],["mon_man"],["rau"]]'
      end::jsonb;
      v_ids := '{}';

      for v_group in select value from jsonb_array_elements(v_groups) loop
        select array_agg(value::dish_category) into v_cats from jsonb_array_elements_text(v_group);
        v_pick := null;
        select d.id, d.id = any (v_used) or d.id = any (v_recent) into v_pick, v_repeated
        from dishes d
        where d.status = 'active' and d.category = any (v_cats)
        order by d.id = any (v_used), d.id = any (v_recent), random()
        limit 1;

        if v_pick is null or v_repeated then
          v_warnings := v_warnings || jsonb_build_object('meal_date', v_date, 'slot', v_slot,
            'category', v_cats[1],
            'reason', case when v_pick is null then 'not_enough' else 'repeated' end);
        end if;
        if v_pick is not null then
          v_ids := v_ids || v_pick;
          v_used := v_used || v_pick;
        end if;
      end loop;

      v_menus := v_menus || jsonb_build_object('meal_date', v_date, 'slot', v_slot,
        'dish_ids', to_jsonb(v_ids));
    end loop;
  end loop;

  return jsonb_build_object('menus', v_menus, 'warnings', v_warnings);
end
$$;

-- TD-01, TD-03..05. Trả về danh sách đã làm sạch; dùng chung cho lưu và đề xuất thực đơn.
create function _parse_menus(p_menus jsonb)
returns table (idx int, meal_date date, slot meal_slot, dish_ids uuid[])
language plpgsql stable security definer set search_path = public
as $$
declare
  v_item jsonb;
  v_index int := 0;
  v_active int;
  v_special int;
begin
  if coalesce(jsonb_typeof(p_menus), '') <> 'array' or jsonb_array_length(p_menus) = 0 then
    perform _fail('VALIDATION', '{"field":"menus"}');
  end if;

  for v_item in select value from jsonb_array_elements(p_menus) loop
    v_index := v_index + 1;
    idx := v_index;
    begin
      meal_date := (v_item ->> 'meal_date')::date;
      slot := (v_item ->> 'slot')::meal_slot;
      select coalesce(array_agg(x.id order by x.first_row), '{}') into dish_ids
      from (
        select value::uuid as id, min(ordinality) as first_row
        from jsonb_array_elements_text(v_item -> 'dish_ids') with ordinality
        group by value::uuid
      ) x;
    exception when data_exception then
      meal_date := null;
    end;
    if meal_date is null or slot is null then
      perform _fail('VALIDATION', jsonb_build_object('field', 'menus', 'index', v_index - 1));
    end if;
    if cardinality(dish_ids) = 0 then
      perform _fail('VALIDATION',
        jsonb_build_object('field', 'dish_ids', 'meal_date', meal_date, 'slot', slot));
    end if;

    select count(*), count(*) filter (where d.category = 'special') into v_active, v_special
    from dishes d where d.id = any (dish_ids) and d.status = 'active';
    if v_active <> cardinality(dish_ids) then
      perform _fail('DISH_INACTIVE', jsonb_build_object('meal_date', meal_date, 'slot', slot));
    end if;
    if (v_special > 0 or slot = 'ca_ngay')
      and not (slot = 'ca_ngay' and v_special = 1 and cardinality(dish_ids) = 1
               and is_special_day(meal_date))
    then
      perform _fail('SPECIAL_NOT_ALLOWED',
        jsonb_build_object('meal_date', meal_date, 'slot', slot));
    end if;
    return next;
  end loop;
end
$$;

create function _save_menus_core(p_menus jsonb, p_resolutions jsonb, p_source text, p_actor uuid)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_item record;
  v_other record;
  v_items jsonb := '[]';       -- các thực đơn mới đang được giữ
  v_existing jsonb;
  v_conflicts jsonb := '[]';
  v_skipped jsonb := '[]';
  v_ids jsonb := '[]';
  v_keep text;
  v_menu_id uuid;
begin
  -- Hai người lưu cùng lúc thì xếp hàng, để kiểm tra trùng luôn đúng.
  perform pg_advisory_xact_lock(hashtext('wishdishes.menus'));

  for v_item in select * from _parse_menus(p_menus) order by idx loop
    -- Trùng với thực đơn đang có, và với phần tử đứng trước trong cùng lần lưu (menu_id null).
    select coalesce(jsonb_agg(e.entry order by e.sort), '[]') into v_existing
    from (
      select m.slot::text as sort, jsonb_build_object('menu_id', m.id, 'slot', m.slot, 'dishes', (
        select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'name', d.name)
                                  order by mi.position), '[]')
        from menu_items mi join dishes d on d.id = mi.dish_id where mi.menu_id = m.id
      )) as entry
      from menus m
      where m.status = 'active' and m.meal_date = v_item.meal_date
        and _slots_conflict(m.slot, v_item.slot)
      union all
      select 'z' || (value ->> 'idx'), jsonb_build_object('menu_id', null, 'slot', value -> 'slot',
        'dishes', (
          select jsonb_agg(jsonb_build_object('id', d.id, 'name', d.name) order by x.ordinality)
          from jsonb_array_elements_text(value -> 'dish_ids') with ordinality x
          join dishes d on d.id = x.value::uuid
        ))
      from jsonb_array_elements(v_items)
      where (value ->> 'meal_date')::date = v_item.meal_date
        and _slots_conflict((value ->> 'slot')::meal_slot, v_item.slot)
    ) e;

    if v_existing <> '[]' then
      select r.value ->> 'keep' into v_keep
      from jsonb_array_elements(coalesce(p_resolutions, '[]')) r
      where r.value ->> 'meal_date' = v_item.meal_date::text
        and r.value ->> 'slot' = v_item.slot::text
        and r.value ->> 'keep' in ('old', 'new')
      limit 1;
      if not found then
        v_conflicts := v_conflicts || jsonb_build_object('meal_date', v_item.meal_date,
          'slot', v_item.slot, 'existing', v_existing);
      elsif v_keep = 'old' then
        v_skipped := v_skipped || jsonb_build_object('meal_date', v_item.meal_date, 'slot', v_item.slot);
        continue;
      else
        -- Phần tử đứng trước bị chính lần lưu này thay thế.
        for v_other in
          select value from jsonb_array_elements(v_items)
          where (value ->> 'meal_date')::date = v_item.meal_date
            and _slots_conflict((value ->> 'slot')::meal_slot, v_item.slot)
        loop
          v_skipped := v_skipped || jsonb_build_object('meal_date', v_other.value -> 'meal_date',
            'slot', v_other.value -> 'slot');
        end loop;
        select coalesce(jsonb_agg(value order by ordinality), '[]') into v_items
        from jsonb_array_elements(v_items) with ordinality
        where not ((value ->> 'meal_date')::date = v_item.meal_date
          and _slots_conflict((value ->> 'slot')::meal_slot, v_item.slot));
      end if;
    end if;
    v_items := v_items || jsonb_build_object('idx', v_item.idx, 'meal_date', v_item.meal_date,
      'slot', v_item.slot, 'dish_ids', to_jsonb(v_item.dish_ids));
  end loop;

  if v_conflicts <> '[]' then
    return jsonb_build_object('status', 'conflict', 'conflicts', v_conflicts);
  end if;

  update menus m
  set status = 'replaced', replaced_at = now()
  where m.status = 'active' and exists (
    select 1 from jsonb_array_elements(v_items)
    where (value ->> 'meal_date')::date = m.meal_date
      and _slots_conflict(m.slot, (value ->> 'slot')::meal_slot)
  );

  for v_other in select value from jsonb_array_elements(v_items) with ordinality order by ordinality
  loop
    insert into menus (meal_date, slot, source, created_by)
    values ((v_other.value ->> 'meal_date')::date, (v_other.value ->> 'slot')::meal_slot,
            p_source, p_actor)
    returning id into v_menu_id;
    insert into menu_items (menu_id, dish_id, position)
    select v_menu_id, value::uuid, ordinality - 1
    from jsonb_array_elements_text(v_other.value -> 'dish_ids') with ordinality;
    v_ids := v_ids || to_jsonb(v_menu_id);
  end loop;

  return jsonb_build_object('status', 'saved', 'menu_ids', v_ids, 'skipped', v_skipped);
end
$$;

create function save_menus(
  p_menus jsonb, p_resolutions jsonb default '[]', p_source text default 'manual'
) returns jsonb
language plpgsql security definer set search_path = public
as $$
begin
  perform _require_member();
  if p_source is null or p_source not in ('manual', 'random', 'gacha') then
    perform _fail('VALIDATION', '{"field":"source"}');
  end if;
  return _save_menus_core(p_menus, p_resolutions, p_source, auth.uid());
end
$$;

revoke execute on all functions in schema public from public;
grant execute on function suggest_menus(date[], meal_slot[], boolean),
  save_menus(jsonb, jsonb, text) to authenticated;
