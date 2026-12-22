-- Alta del cliente (/t/{slug}), tarjeta web (/tarjeta/{código}) y escáner (/escanear/{token}).
--
-- El rol anon sigue sin poder leer ni escribir ninguna tabla. Solo puede llamar a estas funciones,
-- y cada una exige algo que hace de llave:
--   * el slug del negocio, que es público (va impreso en el cartel);
--   * el código secreto de la tarjeta (128 bits), que solo tiene su cliente;
--   * el token del empleado (192 bits), que se puede desactivar desde el panel.
-- Así ni la web ni el escáner necesitan la clave secreta de Supabase.

-- El panel necesita el slug para dibujar el QR del mostrador.
grant select (slug) on public.businesses to authenticated;

-- Datos públicos de la tarjeta de un negocio.
create function public.join_info(shop text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', b.name, 'color', b.primary_color, 'icon', p.icon_index,
                            'goal', p.stamps_for_reward, 'reward', p.reward_text)
  from public.businesses b
  join public.programs p on p.business_id = b.id and p.is_active
  where b.slug = shop;
$$;

-- Un cliente se apunta. Devuelve el código secreto de su tarjeta.
create function public.join_shop(shop text, payload jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
  rules_id uuid;
  label text := btrim(payload->>'name');
  d smallint := (payload->>'day')::smallint;
  m smallint := (payload->>'month')::smallint;
  consent boolean := coalesce((payload->>'consent')::boolean, false);
  client_id uuid;
  code text;
begin
  select b.id, p.id into target, rules_id
    from public.businesses b
    join public.programs p on p.business_id = b.id and p.is_active
    where b.slug = shop;
  if target is null then raise exception 'not_found'; end if;
  if coalesce(length(label), 0) not between 1 and 32 then raise exception 'invalid_name'; end if;
  if (d is null) <> (m is null) then raise exception 'invalid_birthday'; end if;
  if d is not null then
    begin
      perform make_date(2024, m, d); -- bisiesto, para aceptar el 29 de febrero
    exception when others then raise exception 'invalid_birthday';
    end;
  end if;
  -- Freno a altas masivas: ningún mostrador da 120 tarjetas en una hora.
  if (select count(*) from public.customers c
      where c.business_id = target and c.created_at > now() - interval '1 hour') >= 120
    then raise exception 'busy'; end if;

  insert into public.customers (business_id, first_name, birthday_day, birthday_month, marketing_consent, consent_at)
    values (target, label, d, m, consent, case when consent then now() end)
    returning id into client_id;
  insert into public.cards (business_id, customer_id, program_id, platform)
    values (target, client_id, rules_id, 'web')
    returning secret_code into code;
  return code;
end;
$$;

-- La tarjeta tal y como la ve su cliente.
create function public.card_info(code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'shop', jsonb_build_object('slug', b.slug, 'name', b.name, 'color', b.primary_color, 'icon', p.icon_index,
                               'goal', p.stamps_for_reward, 'reward', p.reward_text),
    'serial', c.serial_number, 'name', u.first_name, 'stamps', c.stamps, 'rewards', c.rewards_available)
  from public.cards c
  join public.customers u on u.id = c.customer_id
  join public.businesses b on b.id = c.business_id
  join public.programs p on p.id = c.program_id
  where c.secret_code = code;
$$;

-- Qué negocio y qué empleado hay detrás de un enlace de escáner.
create function public.scan_info(token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('shop', b.name, 'staff', l.staff_name, 'color', b.primary_color,
                            'goal', p.stamps_for_reward, 'reward', p.reward_text)
  from public.staff_links l
  join public.businesses b on b.id = l.business_id
  join public.programs p on p.business_id = b.id and p.is_active
  where l.token = scan_info.token and l.is_active;
$$;

-- El empleado lee una tarjeta.
--   action 'read'   no cambia nada;
--   action 'stamp'  suma un sello;
--   action 'redeem' canjea un premio.
-- version evita canjear dos veces si se pulsa dos veces o hay dos móviles a la vez.
create function public.scan_card(token text, code text, action text, version timestamptz default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  link public.staff_links%rowtype;
  rules public.programs%rowtype;
  card public.cards%rowtype;
  unlocked boolean := false;
  free_at timestamptz;
begin
  select * into link from public.staff_links l where l.token = scan_card.token and l.is_active;
  if not found then raise exception 'invalid_link'; end if;
  if action is null or action not in ('read', 'stamp', 'redeem') then raise exception 'invalid_action'; end if;

  -- Mismo orden de bloqueo que panel_write: primero el programa y después la tarjeta.
  select * into rules from public.programs p where p.business_id = link.business_id and p.is_active for share;
  select * into card from public.cards c
    where c.secret_code = code and c.business_id = link.business_id and c.program_id = rules.id for update;
  if not found then raise exception 'unknown_card'; end if;
  if version is not null and version is distinct from card.updated_at then raise exception 'stale_card'; end if;

  free_at := card.last_stamp_at + make_interval(mins => rules.min_minutes_between_stamps);
  if action = 'stamp' then
    if free_at > now() then raise exception 'too_soon'; end if;
    unlocked := card.stamps + 1 >= rules.stamps_for_reward;
    update public.cards c set last_stamp_at = now(),
        stamps = (c.stamps + 1) % rules.stamps_for_reward,
        rewards_available = c.rewards_available + (c.stamps + 1) / rules.stamps_for_reward
      where c.id = card.id returning * into card;
    insert into public.card_events (business_id, card_id, kind, staff_link_id)
      values (link.business_id, card.id, 'stamp', link.id);
  elsif action = 'redeem' then
    if card.rewards_available < 1 then raise exception 'no_reward'; end if;
    if version is null then raise exception 'stale_card'; end if;
    update public.cards c set rewards_available = c.rewards_available - 1
      where c.id = card.id returning * into card;
    insert into public.card_events (business_id, card_id, kind, staff_link_id, reward_label)
      values (link.business_id, card.id, 'redeem', link.id, rules.reward_text);
  end if;

  return jsonb_build_object(
    'name', (select u.first_name from public.customers u where u.id = card.customer_id),
    'stamps', card.stamps, 'rewards', card.rewards_available,
    'goal', rules.stamps_for_reward, 'reward', rules.reward_text,
    'version', card.updated_at, 'unlocked', unlocked,
    'canStamp', action = 'read' and coalesce(free_at <= now(), true));
end;
$$;

-- Enlaces de escáner del negocio: listar, crear y desactivar.
create function public.panel_staff(target uuid, action text, payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  label text := btrim(payload->>'name');
begin
  if auth.uid() is null or not public.is_business_member(target) then raise exception 'forbidden'; end if;
  if action = 'create' then
    if coalesce(length(label), 0) not between 1 and 30 then raise exception 'invalid_name'; end if;
    perform pg_advisory_xact_lock(hashtextextended(target::text, 1));
    if (select count(*) from public.staff_links l where l.business_id = target and l.is_active) >= 20
      then raise exception 'too_many'; end if;
    insert into public.staff_links (business_id, staff_name) values (target, label);
  elsif action = 'disable' then
    update public.staff_links l set is_active = false
      where l.business_id = target and l.id = (payload->>'id')::uuid;
  elsif action is distinct from 'list' then raise exception 'invalid_action';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', l.id, 'name', l.staff_name, 'token', l.token) order by l.created_at)
    from public.staff_links l where l.business_id = target and l.is_active), '[]'::jsonb);
end;
$$;

revoke execute on function public.join_info(text), public.join_shop(text, jsonb), public.card_info(text),
  public.scan_info(text), public.scan_card(text, text, text, timestamptz),
  public.panel_staff(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.join_info(text), public.join_shop(text, jsonb), public.card_info(text),
  public.scan_info(text), public.scan_card(text, text, text, timestamptz) to anon, authenticated;
grant execute on function public.panel_staff(uuid, text, jsonb) to authenticated;
