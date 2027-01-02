-- 0010_get_dashboard.sql: số liệu cho Dashboard (F7)

-- Ngày theo giờ Việt Nam của một mốc thời gian.
create function _vn_date(p_at timestamptz) returns date
language sql stable set search_path = public
as $$ select (p_at at time zone 'Asia/Ho_Chi_Minh')::date $$;

create function get_dashboard(p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  perform _require_member();
  if p_from is null or p_to is null or p_from > p_to then
    perform _fail('VALIDATION', '{"field":"date"}');
  end if;

  return (
    with used as (
      select d.id, d.name, d.category, d.status, count(m.id)::int as times
      from dishes d
      left join menu_items mi on mi.dish_id = d.id
      left join menus m on m.id = mi.menu_id and m.status = 'active'
        and m.meal_date between p_from and p_to
      group by d.id
    )
    select jsonb_build_object(
      'by_category', (
        select jsonb_agg(jsonb_build_object('category', c,
          'count', (select coalesce(sum(times), 0) from used where category = c)) order by c)
        from unnest(enum_range(null::dish_category)) c
      ),
      'top', (
        select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name,
          'category', category, 'count', times) order by times desc, name, id), '[]')
        from (select * from used where times > 0 order by times desc, name, id limit 10) t
      ),
      'bottom', (
        select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name,
          'category', category, 'count', times) order by times, name, id), '[]')
        from (select * from used where status = 'active' order by times, name, id limit 10) b
      ),
      'per_user', (
        select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.display_name,
          'dishes', (select count(*) from dishes d
            where d.created_by = p.id and _vn_date(d.created_at) between p_from and p_to),
          'proposals', (select count(*) from proposals r
            where r.created_by = p.id and _vn_date(r.created_at) between p_from and p_to)
        ) order by p.created_at, p.id)
        from profiles p
      ),
      'gacha', (
        select jsonb_agg(jsonb_build_object('tier', t, 'count', (
          select count(*) from gacha_cards c join gacha_rolls r on r.id = c.roll_id
          where c.tier = t and r.roll_date between p_from and p_to
        )) order by t)
        from unnest(enum_range(null::gacha_tier)) t
      )
    )
  );
end
$$;

revoke execute on all functions in schema public from public;
grant execute on function get_dashboard(date, date) to authenticated;
