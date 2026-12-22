-- Apple Wallet y sincronización desde el panel.
--
-- El servicio web de Apple (/api/apple) se identifica con el authenticationToken que va dentro de cada
-- tarjeta (cards.apple_auth_token, 160 bits). El iPhone lo manda en cada petición, menos en la lista de
-- tarjetas cambiadas, donde Apple solo manda el identificador del dispositivo.

-- Lo que hace falta para fabricar la tarjeta. La pide el cliente con su código secreto…
create function public.apple_card(code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.card_info(code) || jsonb_build_object('code', c.secret_code, 'token', c.apple_auth_token,
                                                      'updated', c.updated_at)
  from public.cards c where c.secret_code = code;
$$;

-- …o su iPhone, con el número de serie y el token.
create function public.apple_card_by_serial(serial text, token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.apple_card(c.secret_code)
  from public.cards c where c.serial_number = serial and c.apple_auth_token = token;
$$;

-- El iPhone avisa de que tiene la tarjeta. Devuelve true si es nueva y false si ya constaba.
create function public.apple_register(serial text, token text, device text, push text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  card public.cards%rowtype;
  existed boolean;
begin
  select * into card from public.cards c where c.serial_number = serial and c.apple_auth_token = token for update;
  if not found then raise exception 'forbidden'; end if;
  if coalesce(length(device), 0) not between 1 and 200 or coalesce(push, '') !~ '^[0-9a-fA-F]{16,200}$'
    then raise exception 'invalid_device'; end if;
  select exists (select from public.apple_registrations r where r.card_id = card.id and r.device_library_id = device)
    into existed;
  if not existed and (select count(*) from public.apple_registrations r where r.card_id = card.id) >= 10
    then raise exception 'too_many'; end if;
  insert into public.apple_registrations (business_id, card_id, device_library_id, push_token)
    values (card.business_id, card.id, device, push)
    on conflict (device_library_id, card_id) do update set push_token = excluded.push_token;
  return not existed;
end;
$$;

create function public.apple_unregister(serial text, token text, device text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
begin
  select c.id into target from public.cards c where c.serial_number = serial and c.apple_auth_token = token;
  if target is null then raise exception 'forbidden'; end if;
  delete from public.apple_registrations r where r.card_id = target and r.device_library_id = device;
end;
$$;

-- Tarjetas de un iPhone que han cambiado desde la última vez. null si no hay ninguna.
create function public.apple_changed(device text, since timestamptz default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when count(*) > 0 then jsonb_build_object('serials', jsonb_agg(c.serial_number),
                                                        'updated', max(c.updated_at)) end
  from public.apple_registrations r
  join public.cards c on c.id = r.card_id
  where r.device_library_id = device and (since is null or c.updated_at > since);
$$;

-- iPhones a los que hay que avisar cuando cambia una tarjeta.
create function public.apple_push_tokens(code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(r.push_token), '[]'::jsonb)
  from public.apple_registrations r
  join public.cards c on c.id = r.card_id
  where c.secret_code = code;
$$;

-- El panel sella sin conocer el código de la tarjeta. Lo pide aquí para llevar el cambio a Wallet.
create function public.panel_card_code(target uuid, card uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.is_business_member(target) then raise exception 'forbidden'; end if;
  return (select c.secret_code from public.cards c where c.id = card and c.business_id = target);
end;
$$;

-- Borra a un cliente con su tarjeta y su historial (derecho de supresión). Solo el propietario.
create function public.panel_forget(target uuid, card uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.is_business_owner(target) then raise exception 'owner_only'; end if;
  delete from public.customers u using public.cards c
    where c.id = card and c.business_id = target and u.id = c.customer_id and u.business_id = target;
end;
$$;

revoke execute on function public.apple_card(text), public.apple_card_by_serial(text, text),
  public.apple_register(text, text, text, text), public.apple_unregister(text, text, text),
  public.apple_changed(text, timestamptz), public.apple_push_tokens(text),
  public.panel_card_code(uuid, uuid), public.panel_forget(uuid, uuid) from public, anon, authenticated;
grant execute on function public.apple_card(text), public.apple_card_by_serial(text, text),
  public.apple_register(text, text, text, text), public.apple_unregister(text, text, text),
  public.apple_changed(text, timestamptz), public.apple_push_tokens(text) to anon, authenticated;
grant execute on function public.panel_card_code(uuid, uuid), public.panel_forget(uuid, uuid) to authenticated;
