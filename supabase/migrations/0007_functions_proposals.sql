-- 0007_functions_proposals.sql: sự kiện, đề xuất và duyệt (DX-01..04, DX-06)

create function _add_event(
  p_entity_type text, p_entity_id uuid, p_event text, p_recipient uuid, p_payload jsonb, p_mail boolean
) returns uuid
language sql security definer set search_path = public
as $$
  insert into events (entity_type, entity_id, event, actor_id, recipient_id, payload, mail_status)
  values (p_entity_type, p_entity_id, p_event, auth.uid(), p_recipient, p_payload,
          case when p_mail then 'pending' else 'none' end)
  returning id
$$;

-- App cần đủ hai người thì mới gửi gì được cho người kia.
create function _require_partner() returns uuid
language plpgsql stable security definer set search_path = public
as $$
declare
  v_id uuid := other_member();
begin
  if v_id is null then
    perform _fail('VALIDATION', '{"field":"partner"}');
  end if;
  return v_id;
end
$$;

-- Tóm tắt đề xuất để hiện trong thông báo và mail.
create function _proposal_summary(p_type text, p_payload jsonb) returns jsonb
language sql stable security definer set search_path = public
as $$
  select case p_type
    when 'dish' then jsonb_build_object('type', 'dish', 'name', p_payload -> 'name')
    else jsonb_build_object('type', 'menu', 'menus', (
      select jsonb_agg(jsonb_build_object('meal_date', m.value -> 'meal_date', 'slot', m.value -> 'slot',
        'dishes', (
          select coalesce(jsonb_agg(d.name order by x.ordinality), '[]')
          from jsonb_array_elements_text(m.value -> 'dish_ids') with ordinality x
          join dishes d on d.id = x.value::uuid
        )) order by m.value ->> 'meal_date', (m.value ->> 'slot')::meal_slot)
      from jsonb_array_elements(p_payload -> 'menus') m
    ))
  end
$$;

create function share_menus(p_menu_ids uuid[]) returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_partner uuid;
  v_menus jsonb;
begin
  perform _require_member();
  v_partner := _require_partner();
  select jsonb_agg(jsonb_build_object('meal_date', m.meal_date, 'slot', m.slot, 'dishes', (
      select coalesce(jsonb_agg(d.name order by mi.position), '[]')
      from menu_items mi join dishes d on d.id = mi.dish_id where mi.menu_id = m.id
    )) order by m.meal_date, m.slot)
  into v_menus
  from menus m where m.id = any (p_menu_ids);
  if v_menus is null or jsonb_array_length(v_menus) <> cardinality(p_menu_ids) then
    perform _fail('VALIDATION', '{"field":"menu_ids"}');
  end if;
  return _add_event('menu', p_menu_ids[1], 'menu_shared', v_partner,
    jsonb_build_object('menus', v_menus), true);
end
$$;

create function create_proposal(p_type text, p_payload jsonb) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_partner uuid;
  v_payload jsonb;
  v_id uuid;
begin
  perform _require_member();
  v_partner := _require_partner();
  if p_type = 'dish' then
    perform _validate_dish(p_payload);
    -- Đề xuất luôn là món mới, không được dùng để sửa món có sẵn.
    v_payload := p_payload - 'id';
  elsif p_type = 'menu' then
    perform count(*) from _parse_menus(p_payload -> 'menus');
    v_payload := jsonb_build_object('menus', p_payload -> 'menus');
  else
    perform _fail('VALIDATION', '{"field":"type"}');
  end if;

  insert into proposals (type, payload, created_by, reviewer_id)
  values (p_type, v_payload, auth.uid(), v_partner)
  returning id into v_id;
  return jsonb_build_object('proposal_id', v_id, 'event_id',
    _add_event('proposal', v_id, 'proposal_sent', v_partner, _proposal_summary(p_type, v_payload), true));
end
$$;

-- Khoá dòng đề xuất để hai người bấm cùng lúc không ghi đè nhau.
create function _lock_proposal(p_id uuid) returns proposals
language plpgsql security definer set search_path = public
as $$
declare
  v_row proposals;
begin
  select * into v_row from proposals where id = p_id for update;
  if not found then
    perform _fail('VALIDATION', '{"field":"id"}');
  end if;
  return v_row;
end
$$;

create function mark_proposal_seen(p_id uuid) returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_row proposals;
begin
  perform _require_member();
  v_row := _lock_proposal(p_id);
  if v_row.reviewer_id <> auth.uid() then
    perform _fail('NOT_REVIEWER');
  end if;
  if v_row.status = 'sent' then
    update proposals set status = 'seen' where id = p_id;
    perform _add_event('proposal', p_id, 'proposal_seen', v_row.created_by,
      _proposal_summary(v_row.type, v_row.payload), false);
  end if;
end
$$;

create function review_proposal(
  p_id uuid, p_decision text, p_reason text default null, p_resolutions jsonb default '[]'
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_row proposals;
  v_saved jsonb;
  v_ids uuid[] := '{}';
  v_status text;
  v_reason text;
begin
  perform _require_member();
  v_row := _lock_proposal(p_id);
  if v_row.reviewer_id <> auth.uid() then
    perform _fail('NOT_REVIEWER');
  end if;
  if v_row.status not in ('sent', 'seen') then
    perform _fail('PROPOSAL_CLOSED', jsonb_build_object('status', v_row.status));
  end if;

  if p_decision = 'reject' then
    v_status := 'rejected';
    v_reason := _clean(p_reason);
  elsif p_decision = 'approve' and v_row.type = 'dish' then
    v_ids := array[_save_dish_core(v_row.payload, v_row.created_by)];
    v_status := 'approved';
  elsif p_decision = 'approve' then
    if exists (
      select 1 from jsonb_array_elements(v_row.payload -> 'menus')
      where (value ->> 'meal_date')::date < _today()
    ) then
      perform _fail('DATE_PASSED');
    end if;
    v_saved := _save_menus_core(v_row.payload -> 'menus', p_resolutions, 'proposal', v_row.created_by);
    if v_saved ->> 'status' = 'conflict' then
      return v_saved;
    end if;
    select coalesce(array_agg(value::uuid), '{}') into v_ids
    from jsonb_array_elements_text(v_saved -> 'menu_ids');
    -- DX-03: giữ cũ hết nghĩa là từ chối.
    if cardinality(v_ids) = 0 then
      v_status := 'rejected';
      v_reason := 'Trùng buổi';
    else
      v_status := 'approved';
    end if;
  else
    perform _fail('VALIDATION', '{"field":"decision"}');
  end if;

  update proposals
  set status = v_status, reject_reason = v_reason, result_ids = v_ids, decided_at = now()
  where id = p_id;
  return jsonb_build_object('status', v_status, 'event_id',
    _add_event('proposal', p_id, 'proposal_' || v_status, v_row.created_by,
      _proposal_summary(v_row.type, v_row.payload)
        || case when v_reason is null then '{}' else jsonb_build_object('reason', v_reason) end,
      true));
end
$$;

create function cancel_proposal(p_id uuid) returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_row proposals;
begin
  perform _require_member();
  v_row := _lock_proposal(p_id);
  if v_row.created_by <> auth.uid() then
    perform _fail('NOT_OWNER');
  end if;
  if v_row.status not in ('sent', 'seen') then
    perform _fail('PROPOSAL_CLOSED', jsonb_build_object('status', v_row.status));
  end if;
  update proposals set status = 'cancelled', decided_at = now() where id = p_id;
  perform _add_event('proposal', p_id, 'proposal_cancelled', v_row.reviewer_id,
    _proposal_summary(v_row.type, v_row.payload), false);
end
$$;

create function mark_events_read(p_ids uuid[]) returns void
language plpgsql security definer set search_path = public
as $$
begin
  perform _require_member();
  update events set read_at = now()
  where id = any (p_ids) and recipient_id = auth.uid() and read_at is null;
end
$$;

create function request_resend(p_event_id uuid) returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_row events;
begin
  perform _require_member();
  select * into v_row from events where id = p_event_id for update;
  if not found or v_row.mail_status = 'none' then
    perform _fail('VALIDATION', '{"field":"event_id"}');
  end if;
  if v_row.actor_id <> auth.uid() then
    perform _fail('NOT_OWNER');
  end if;
  -- Mail đã gửi thì thôi, tránh gửi hai lần.
  if v_row.mail_status <> 'sent' then
    update events set mail_status = 'pending', mail_error = null where id = p_event_id;
  end if;
end
$$;

revoke execute on all functions in schema public from public;
grant execute on function share_menus(uuid[]), create_proposal(text, jsonb), mark_proposal_seen(uuid),
  review_proposal(uuid, text, text, jsonb), cancel_proposal(uuid), mark_events_read(uuid[]),
  request_resend(uuid) to authenticated;
