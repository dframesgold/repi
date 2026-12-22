-- Aviso automático "hace tiempo que no vienes".
--
-- Una tarea diaria (/api/avisos) busca a los clientes que llevan X días sin venir y les manda un aviso a su Wallet.
--   * Solo a quien marcó la casilla de avisos.
--   * Solo a quien tiene la tarjeta en Apple Wallet o Google Wallet: la tarjeta web no puede avisar.
--   * Una vez por ausencia: no se repite hasta que el cliente vuelve y desaparece otra vez.
--   * El negocio lo activa desde el panel. Viene apagado.

alter table public.businesses
  add column miss_you_on boolean not null default false,
  add column miss_you_days smallint not null default 21 check (miss_you_days between 7 and 120),
  add column miss_you_text text not null default 'Hola, {nombre}. Hace tiempo que no te vemos. ¿Te pasas esta semana?'
    check (char_length(miss_you_text) between 5 and 120);

-- Tarjetas que su cliente ha llevado a Google Wallet. Las de Apple están en apple_registrations.
create table public.google_saves (
  card_id uuid primary key references public.cards (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.google_saves enable row level security;
revoke all on public.google_saves from public, anon, authenticated;

create index message_deliveries_card_idx on public.message_deliveries (card_id, delivered_at desc);

create function public.google_saved(code text) returns void
language sql security definer set search_path = '' as $$
  insert into public.google_saves (card_id) select c.id from public.cards c where c.secret_code = code
    on conflict do nothing;
$$;

-- Última visita. updated_at no vale: también cambia al canjear.
create function public.last_visit(card public.cards) returns timestamptz
language sql stable set search_path = '' as $$ select coalesce(card.last_stamp_at, card.created_at); $$;

-- Aviso que tiene que enseñar la tarjeta ahora mismo. Desaparece cuando el cliente vuelve.
create function public.card_message(card public.cards) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('text', replace(m.body, '{nombre}', u.first_name), 'at', d.delivered_at)
  from public.message_deliveries d
  join public.messages m on m.id = d.message_id
  join public.customers u on u.id = card.customer_id
  where d.card_id = card.id and d.delivered_at > public.last_visit(card)
  order by d.delivered_at desc limit 1;
$$;

-- Reserva los avisos de hoy y los devuelve para enviarlos. Si se lanza dos veces, la segunda no repite.
create function public.reminders_claim(batch integer default 100) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  result jsonb;
begin
  perform pg_advisory_xact_lock(hashtextextended('reminders', 2));
  with due as materialized (
    select c.id, c.business_id, c.secret_code, b.name as shop, b.miss_you_text as body, u.first_name
    from public.cards c
    join public.customers u on u.id = c.customer_id
    join public.businesses b on b.id = c.business_id
    join public.programs p on p.id = c.program_id and p.is_active
    where b.miss_you_on and b.plan <> 'cancelled' and u.marketing_consent
      and public.last_visit(c) < now() - make_interval(days => b.miss_you_days)
      and not exists (select from public.message_deliveries d
                      where d.card_id = c.id and d.delivered_at > public.last_visit(c))
      and (exists (select from public.apple_registrations r where r.card_id = c.id)
        or exists (select from public.google_saves g where g.card_id = c.id))
    -- Al azar, para que unas pocas tarjetas que fallan no dejen fuera al resto.
    order by random() limit least(greatest(batch, 1), 500)
  ), sent as (
    insert into public.messages (business_id, kind, body, audience)
      select distinct d.business_id, 'we_miss_you', d.body, 'away' from due d
      returning id, business_id
  ), marked as (
    insert into public.message_deliveries (business_id, message_id, card_id)
      select d.business_id, s.id, d.id from due d join sent s on s.business_id = d.business_id
      returning message_id, card_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('message', k.message_id, 'card', d.id, 'code', d.secret_code,
      'shop', d.shop, 'text', replace(d.body, '{nombre}', d.first_name))), '[]'::jsonb)
    into result from marked k join due d on d.id = k.card_id;
  return result;
end;
$$;

-- El envío ha fallado: se borra la marca y se vuelve a intentar mañana.
create function public.reminders_undo(message uuid, card uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.message_deliveries d where d.message_id = message and d.card_id = card;
  delete from public.messages m where m.id = message
    and not exists (select from public.message_deliveries d where d.message_id = m.id);
end;
$$;

-- El cliente activa o retira su permiso desde su tarjeta.
create function public.card_consent(code text, accept boolean) returns void
language sql security definer set search_path = '' as $$
  update public.customers u set marketing_consent = accept, consent_at = case when accept then now() end
  from public.cards c
  where c.secret_code = code and u.id = c.customer_id and accept is not null and u.marketing_consent <> accept;
$$;

-- Ajustes y resultado de los avisos, para el panel. Solo el propietario los cambia.
create function public.panel_reminders(target uuid, action text, payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  days integer := (payload->>'days')::integer;
  body text := btrim(payload->>'text');
begin
  if auth.uid() is null or not public.is_business_member(target) then raise exception 'forbidden'; end if;
  if action = 'save' then
    if not public.is_business_owner(target) then raise exception 'owner_only'; end if;
    if days is null or days not between 7 and 120 then raise exception 'invalid_days'; end if;
    if coalesce(length(body), 0) not between 5 and 120 then raise exception 'invalid_text'; end if;
    update public.businesses b set miss_you_on = coalesce((payload->>'on')::boolean, false),
        miss_you_days = days, miss_you_text = body where b.id = target;
  elsif action is distinct from 'read' then raise exception 'invalid_action';
  end if;
  return (
    select jsonb_build_object('on', b.miss_you_on, 'days', b.miss_you_days, 'text', b.miss_you_text,
      'reachable', (select count(*) from public.cards c join public.customers u on u.id = c.customer_id
        where c.business_id = target and u.marketing_consent
          and (exists (select from public.apple_registrations r where r.card_id = c.id)
            or exists (select from public.google_saves g where g.card_id = c.id))),
      'sent', (select count(*) from public.message_deliveries d
        where d.business_id = target and d.delivered_at > now() - interval '90 days'),
      -- Vuelve quien suma un sello en los 14 días siguientes al aviso (docs/ARQUITECTURA.md, 2.5).
      'returned', (select count(*) from public.message_deliveries d
        where d.business_id = target and d.delivered_at > now() - interval '90 days'
          and exists (select from public.card_events e where e.card_id = d.card_id and e.kind = 'stamp'
            and e.created_at > d.delivered_at and e.created_at <= d.delivered_at + interval '14 days')))
    from public.businesses b where b.id = target);
end;
$$;

-- La tarjeta web enseña si el cliente acepta avisos.
create or replace function public.card_info(code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'shop', jsonb_build_object('slug', b.slug, 'name', b.name, 'color', b.primary_color, 'icon', p.icon_index,
                               'goal', p.stamps_for_reward, 'reward', p.reward_text),
    'serial', c.serial_number, 'name', u.first_name, 'stamps', c.stamps, 'rewards', c.rewards_available,
    'consent', u.marketing_consent)
  from public.cards c
  join public.customers u on u.id = c.customer_id
  join public.businesses b on b.id = c.business_id
  join public.programs p on p.id = c.program_id
  where c.secret_code = code;
$$;

-- Para el iPhone, un aviso nuevo también es un cambio en la tarjeta.
create or replace function public.apple_card(code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.card_info(code) || jsonb_build_object('code', c.secret_code, 'token', c.apple_auth_token,
    'message', n.message->>'text', 'updated', greatest(c.updated_at, (n.message->>'at')::timestamptz))
  from public.cards c cross join lateral (select public.card_message(c) as message) n
  where c.secret_code = code;
$$;

create or replace function public.apple_changed(device text, since timestamptz default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when count(*) > 0 then jsonb_build_object('serials', jsonb_agg(x.serial_number),
                                                        'updated', max(x.changed)) end
  from (
    select c.serial_number, greatest(c.updated_at, (public.card_message(c)->>'at')::timestamptz) as changed
    from public.apple_registrations r join public.cards c on c.id = r.card_id
    where r.device_library_id = device
  ) x where since is null or x.changed > since;
$$;

revoke execute on function public.google_saved(text), public.last_visit(public.cards), public.card_message(public.cards),
  public.reminders_claim(integer), public.reminders_undo(uuid, uuid), public.card_consent(text, boolean),
  public.panel_reminders(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.google_saved(text), public.card_consent(text, boolean) to anon, authenticated;
grant execute on function public.panel_reminders(uuid, text, jsonb) to authenticated;
-- Solo la tarea diaria, con la clave secreta del servidor.
grant execute on function public.reminders_claim(integer), public.reminders_undo(uuid, uuid) to service_role;
