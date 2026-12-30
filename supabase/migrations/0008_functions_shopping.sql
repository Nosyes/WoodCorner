-- 0008_functions_shopping.sql: cần mua (DX-05)

create function shopping_suggestions(p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  perform _require_member();
  if p_from is null or p_to is null or p_to < p_from then
    perform _fail('VALIDATION', '{"field":"dates"}');
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object('name', g.name, 'quantity', g.quantity,
      'unit', g.unit, 'dishes', g.dishes) order by g.name), '[]')
    from (
      select min(btrim(i.name)) as name, sum(di.quantity) as quantity, min(di.unit) as unit,
             jsonb_agg(distinct d.name) as dishes
      from menus m
      join menu_items mi on mi.menu_id = m.id
      join dishes d on d.id = mi.dish_id
      join dish_ingredients di on di.dish_id = d.id
      join ingredients i on i.id = di.ingredient_id
      where m.status = 'active' and m.meal_date between p_from and p_to
      group by lower(btrim(i.name)), coalesce(lower(btrim(di.unit)), '')
    ) g
  );
end
$$;

create function create_shopping_list(
  p_items jsonb, p_from date default null, p_to date default null
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_partner uuid;
  v_id uuid;
begin
  perform _require_member();
  v_partner := _require_partner();
  if coalesce(jsonb_typeof(p_items), '') <> 'array' or jsonb_array_length(p_items) = 0
    or exists (
      select 1 from jsonb_array_elements(p_items)
      where _clean(value ->> 'name') is null
        or coalesce(jsonb_typeof(value -> 'quantity'), 'null') not in ('null', 'number')
        or case when jsonb_typeof(value -> 'quantity') = 'number'
                then (value ->> 'quantity')::numeric <= 0 else false end
    )
  then
    perform _fail('VALIDATION', '{"field":"items"}');
  end if;

  insert into shopping_lists (date_from, date_to, created_by, recipient_id)
  values (p_from, p_to, auth.uid(), v_partner)
  returning id into v_id;
  insert into shopping_items (list_id, name, quantity, unit, position)
  select v_id, _clean(value ->> 'name'), (value ->> 'quantity')::numeric, _clean(value ->> 'unit'),
         ordinality - 1
  from jsonb_array_elements(p_items) with ordinality;

  return jsonb_build_object('list_id', v_id, 'event_id',
    _add_event('shopping_list', v_id, 'shopping_sent', v_partner, jsonb_build_object('items', (
      select jsonb_agg(jsonb_build_object('name', name, 'quantity', quantity, 'unit', unit)
                       order by position)
      from shopping_items where list_id = v_id
    )), true));
end
$$;

-- Khoá danh sách và kiểm tra người gọi là người nhận.
create function _lock_received_list(p_list_id uuid) returns shopping_lists
language plpgsql security definer set search_path = public
as $$
declare
  v_row shopping_lists;
begin
  select * into v_row from shopping_lists where id = p_list_id for update;
  if not found then
    perform _fail('VALIDATION', '{"field":"id"}');
  end if;
  if v_row.recipient_id <> auth.uid() then
    perform _fail('NOT_OWNER');
  end if;
  return v_row;
end
$$;

create function mark_list_seen(p_list_id uuid) returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_row shopping_lists;
begin
  perform _require_member();
  v_row := _lock_received_list(p_list_id);
  if v_row.status = 'sent' then
    update shopping_lists set status = 'seen' where id = p_list_id;
    perform _add_event('shopping_list', p_list_id, 'shopping_seen', v_row.created_by, '{}', false);
  end if;
end
$$;

create function toggle_bought(p_item_id uuid, p_value boolean) returns text
language plpgsql security definer set search_path = public
as $$
declare
  v_row shopping_lists;
  v_status text;
begin
  perform _require_member();
  v_row := _lock_received_list((select list_id from shopping_items where id = p_item_id));
  update shopping_items set is_bought = coalesce(p_value, false) where id = p_item_id;
  select case when bool_and(is_bought) then 'bought' else 'seen' end into v_status
  from shopping_items where list_id = v_row.id;
  if v_status <> v_row.status then
    update shopping_lists set status = v_status where id = v_row.id;
    if v_status = 'bought' then
      perform _add_event('shopping_list', v_row.id, 'shopping_bought', v_row.created_by, '{}', false);
    end if;
  end if;
  return v_status;
end
$$;

revoke execute on all functions in schema public from public;
grant execute on function shopping_suggestions(date, date), create_shopping_list(jsonb, date, date),
  mark_list_seen(uuid), toggle_bought(uuid, boolean) to authenticated;
