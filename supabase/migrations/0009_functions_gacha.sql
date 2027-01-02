-- 0009_functions_gacha.sql: Rung rinh (RR-01..10, CD-09)

-- RR-03: p_rand nằm trong [0, tổng rate), xét lần lượt từ bậc thấp đến cao.
create function _draw_tier(p_rates jsonb, p_rand numeric) returns gacha_tier
language plpgsql immutable set search_path = public
as $$
declare
  v_tier gacha_tier;
  v_last gacha_tier := 'blue';
  v_rate numeric;
  v_upper numeric := 0;
begin
  foreach v_tier in array enum_range(null::gacha_tier) loop
    v_rate := coalesce((p_rates ->> v_tier::text)::numeric, 0);
    if v_rate > 0 then
      v_upper := v_upper + v_rate;
      v_last := v_tier;
      if p_rand < v_upper then
        return v_tier;
      end if;
    end if;
  end loop;
  return v_last;
end
$$;

-- Những thứ đang quay được: {"blue":[id nguyên liệu],"purple":[id món],...}. Bậc trống thì không có khoá.
create function _gacha_pool() returns jsonb
language sql stable security definer set search_path = public
as $$
  select coalesce(jsonb_object_agg(t.tier, t.ids), '{}')
  from (
    select 'blue' as tier, jsonb_agg(x.ingredient_id order by x.ingredient_id) as ids
    from (
      select distinct di.ingredient_id
      from dish_ingredients di join dishes d on d.id = di.dish_id
      where d.status = 'active'
    ) x
    having count(*) > 0
    union all
    select tier_of(category)::text, jsonb_agg(id order by id)
    from dishes where status = 'active'
    group by 1
  ) t
$$;

-- RR-04: bậc trống thì lấy bậc thấp hơn gần nhất, không có thì bậc cao hơn gần nhất.
create function _nearest_tier(p_pool jsonb, p_tier gacha_tier) returns gacha_tier
language sql immutable set search_path = public
as $$
  select t from unnest(enum_range(null::gacha_tier)) t
  where p_pool ? t::text
  order by t > p_tier, case when t > p_tier then t end, t desc
  limit 1
$$;

-- Quay p_count thẻ từ bộ đếm p_pity, chỉ tính trong bộ nhớ.
-- Trả {"pity", "cards":[{"position","tier","item_id","is_pity","bonus_of"}]}.
create function _draw_cards(p_count int, p_pity int) returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  v_settings gacha_settings;
  v_rates jsonb;
  v_total numeric;
  v_pool jsonb := _gacha_pool();
  v_cards jsonb := '[]';
  v_pity int := p_pity;
  v_by_roll boolean;
  v_forced boolean;
  v_rainbow boolean := false;
  v_tier gacha_tier;
  v_ids jsonb;
  v_size int;
  v_pick int;
  v_position int := 0;
  v_base int := 0;
begin
  select * into v_settings from gacha_settings;
  select jsonb_object_agg(tier, rate), sum(rate) into v_rates, v_total from gacha_rates;
  if v_pool = '{}' then
    perform _fail('VALIDATION', '{"reason":"no_items"}');
  end if;

  v_by_roll := v_settings.pity_unit = 'roll';
  if v_by_roll then
    v_pity := v_pity + 1;
  end if;

  for i in 1..p_count loop
    v_forced := false;
    if not v_by_roll then
      v_pity := v_pity + 1;
      v_forced := v_pity >= v_settings.pity_threshold;
    end if;
    v_tier := case when v_forced then 'rainbow'
      else _draw_tier(v_rates, random()::numeric * v_total) end;
    v_tier := _nearest_tier(v_pool, v_tier);

    v_ids := v_pool -> v_tier::text;
    v_size := jsonb_array_length(v_ids);
    v_pick := floor(random() * v_size)::int;
    v_position := v_position + 1;
    v_base := v_position;
    v_cards := v_cards || jsonb_build_object('position', v_base, 'tier', v_tier,
      'item_id', v_ids -> v_pick, 'is_pity', v_forced and v_tier = 'rainbow', 'bonus_of', null);

    -- RR-07, RR-10: chỉ Special thật mới đưa bộ đếm về 0.
    if v_tier = 'rainbow' then
      v_pity := 0;
      v_rainbow := true;
    end if;

    -- RR-09: món tặng cùng bậc, khác món gốc, không đụng tới bộ đếm.
    if v_tier <> 'blue' and v_size > 1 and random() < v_settings.double_chance then
      v_pick := (v_pick + 1 + floor(random() * (v_size - 1))::int) % v_size;
      v_position := v_position + 1;
      v_cards := v_cards || jsonb_build_object('position', v_position, 'tier', v_tier,
        'item_id', v_ids -> v_pick, 'is_pity', false, 'bonus_of', v_base);
    end if;
  end loop;

  -- Bảo hiểm đếm theo lần roll: thẻ gốc cuối cùng thành Special, bỏ món tặng của nó.
  if v_by_roll and not v_rainbow and v_pity >= v_settings.pity_threshold and v_pool ? 'rainbow' then
    v_ids := v_pool -> 'rainbow';
    select coalesce(jsonb_agg(value order by ordinality), '[]') into v_cards
    from jsonb_array_elements(v_cards) with ordinality
    where (value ->> 'position')::int < v_base;
    v_cards := v_cards || jsonb_build_object('position', v_base, 'tier', 'rainbow',
      'item_id', v_ids -> floor(random() * jsonb_array_length(v_ids))::int,
      'is_pity', true, 'bonus_of', null);
    v_pity := 0;
  end if;

  return jsonb_build_object('pity', v_pity, 'cards', v_cards);
end
$$;

-- RR-01, RR-02, RR-08: số mắt còn lại hôm nay và bộ đếm bảo hiểm của một người.
create function _gacha_state(p_user uuid) returns jsonb
language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'eyes_left', greatest(0, s.daily_eyes - (
      select coalesce(sum(r.cost), 0) from gacha_rolls r
      where r.user_id = p_user and r.roll_date = _today()
    )),
    'pity', p.gacha_pity,
    'pity_left', greatest(1, s.pity_threshold - p.gacha_pity)
  )
  from profiles p, gacha_settings s
  where p.id = p_user
$$;

-- Thẻ của các lượt roll, theo đúng thứ tự đã quay.
create function _gacha_cards(p_roll_ids uuid[]) returns jsonb
language sql stable security definer set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'position', c.position,
    'tier', c.tier,
    'is_pity', c.is_pity,
    'bonus_of', c.bonus_of,
    'dish', case when d.id is not null
      then jsonb_build_object('id', d.id, 'name', d.name, 'category', d.category) end,
    'ingredient', case when i.id is not null
      then jsonb_build_object('id', i.id, 'name', i.name) end
  ) order by r.created_at, r.id, c.position), '[]')
  from gacha_cards c
  join gacha_rolls r on r.id = c.roll_id
  left join dishes d on d.id = c.dish_id
  left join ingredients i on i.id = c.ingredient_id
  where c.roll_id = any (p_roll_ids)
$$;

create function roll_gacha(p_count int, p_request_id uuid) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_settings gacha_settings;
  v_user uuid := auth.uid();
  v_pity int;
  v_cost int;
  v_used int;
  v_roll uuid;
  v_result jsonb;
begin
  perform _require_member();
  if p_count is null or p_count not in (1, 5) then
    perform _fail('VALIDATION', '{"field":"count"}');
  end if;
  if p_request_id is null then
    perform _fail('VALIDATION', '{"field":"request_id"}');
  end if;

  -- CD-09: khoá theo người dùng trước, rồi mới tìm lượt cũ, để hai lần gửi cùng lúc không quay đôi.
  select gacha_pity into v_pity from profiles where id = v_user for update;
  select id into v_roll from gacha_rolls where user_id = v_user and request_id = p_request_id;

  if v_roll is null then
    select * into v_settings from gacha_settings;
    v_cost := case p_count when 1 then v_settings.cost_one else v_settings.cost_five end;
    select coalesce(sum(cost), 0) into v_used
    from gacha_rolls where user_id = v_user and roll_date = _today();
    if v_used + v_cost > v_settings.daily_eyes then
      perform _fail('NOT_ENOUGH_ROLLS');
    end if;

    v_result := _draw_cards(p_count, v_pity);

    insert into gacha_rolls (user_id, request_id, roll_date, cost, card_count)
    values (v_user, p_request_id, _today(), v_cost, p_count)
    returning id into v_roll;
    insert into gacha_cards (roll_id, position, tier, dish_id, ingredient_id, is_pity, bonus_of)
    select v_roll, c.position, c.tier,
      case when c.tier <> 'blue' then c.item_id end,
      case when c.tier = 'blue' then c.item_id end,
      c.is_pity, c.bonus_of
    from jsonb_to_recordset(v_result -> 'cards')
      as c (position int, tier gacha_tier, item_id uuid, is_pity boolean, bonus_of int);
    update profiles set gacha_pity = (v_result ->> 'pity')::int where id = v_user;
  end if;

  return jsonb_build_object('roll_id', v_roll, 'cards', _gacha_cards(array[v_roll]))
    || _gacha_state(v_user);
end
$$;

create function gacha_today() returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  perform _require_member();
  return _gacha_state(auth.uid()) || jsonb_build_object('cards', _gacha_cards(array(
    select id from gacha_rolls where user_id = auth.uid() and roll_date = _today()
  )));
end
$$;

-- Chỉ dùng cho test: chạy đúng thuật toán quay thẻ, không ghi gì. Không tính món tặng.
create function _simulate_gacha(p_cards int) returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  v_draw jsonb;
  v_tier text;
  v_pity int := 0;
  v_done int := 0;
  v_counts int[] := '{0,0,0,0}';
  v_index int;
  v_streak int := 0;
  v_longest int := 0;
begin
  while v_done < p_cards loop
    v_draw := _draw_cards(least(5, p_cards - v_done), v_pity);
    v_pity := (v_draw ->> 'pity')::int;
    for v_tier in
      select value ->> 'tier' from jsonb_array_elements(v_draw -> 'cards') with ordinality
      where value ->> 'bonus_of' is null order by ordinality
    loop
      v_index := array_position(enum_range(null::gacha_tier), v_tier::gacha_tier);
      v_counts[v_index] := v_counts[v_index] + 1;
      v_done := v_done + 1;
      v_streak := case when v_tier = 'rainbow' then 0 else v_streak + 1 end;
      v_longest := greatest(v_longest, v_streak);
    end loop;
  end loop;
  return jsonb_build_object('blue', v_counts[1], 'purple', v_counts[2], 'gold', v_counts[3],
    'rainbow', v_counts[4], 'longest_without_rainbow', v_longest);
end
$$;

revoke execute on all functions in schema public from public;
grant execute on function roll_gacha(int, uuid), gacha_today() to authenticated;
