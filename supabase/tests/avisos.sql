-- Avisos automáticos. La transacción revierte todo.
begin;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  shop uuid;
  slug_a text;
  yes text;      -- acepta avisos y tiene Google Wallet
  no text;       -- no acepta
  web text;      -- acepta, pero solo tiene la tarjeta web
  recent text;   -- acepta y vino hace poco
  r jsonb;
  since timestamptz;
begin
  insert into auth.users(id) values (a), (b);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  shop := public.panel_write(null, 'create', '{"name":"Negocio"}');
  select slug into slug_a from public.businesses where id = shop;
  if (public.panel_reminders(shop, 'read')->>'on')::boolean then raise exception 'Debe venir apagado'; end if;

  set local role anon;
  yes := public.join_shop(slug_a, '{"name":"Dani","consent":true}');
  no := public.join_shop(slug_a, '{"name":"Marta"}');
  web := public.join_shop(slug_a, '{"name":"Pablo","consent":true}');
  recent := public.join_shop(slug_a, '{"name":"Lucía","consent":true}');
  perform public.google_saved(yes);
  perform public.google_saved(yes);
  perform public.google_saved(no);
  perform public.google_saved(recent);
  r := public.apple_card(yes);
  perform public.apple_register(r->>'serial', r->>'token', 'iphone', repeat('ab', 32));

  reset role;
  update public.cards set last_stamp_at = now() - interval '22 days' where secret_code in (yes, no, web);
  update public.cards set last_stamp_at = now() - interval '20 days' where secret_code = recent;

  set local role service_role;
  if public.reminders_claim() <> '[]'::jsonb then raise exception 'Envía con los avisos apagados'; end if;
  set local role authenticated;
  perform public.panel_reminders(shop, 'save', '{"on":true,"days":21,"text":"Hola, {nombre}. ¿Te pasas?"}');
  begin
    perform public.panel_reminders(shop, 'save', '{"on":true,"days":2,"text":"Hola, {nombre}"}');
    raise exception 'Acepta 2 días';
  exception when others then if sqlerrm <> 'invalid_days' then raise; end if; end;

  set local role service_role;
  r := public.reminders_claim();
  if jsonb_array_length(r) <> 1 or r->0->>'code' <> yes or r->0->>'text' <> 'Hola, Dani. ¿Te pasas?'
    then raise exception 'Destinatarios: %', r; end if;
  if public.reminders_claim() <> '[]'::jsonb then raise exception 'Repite el aviso'; end if;
  perform public.reminders_undo((r->0->>'message')::uuid, (r->0->>'card')::uuid);
  if jsonb_array_length(public.reminders_claim()) <> 1 then raise exception 'No reintenta un fallo'; end if;

  -- El iPhone ve el aviso como un cambio, sin tocar la fecha de la última visita.
  reset role;
  select updated_at into since from public.cards where secret_code = yes;
  update public.message_deliveries set delivered_at = now() + interval '1 second';
  set local role anon;
  if public.apple_card(yes)->>'message' <> 'Hola, Dani. ¿Te pasas?' then raise exception 'Mensaje en la tarjeta'; end if;
  if public.apple_changed('iphone', since) is null then raise exception 'El iPhone no se entera'; end if;

  -- Vuelve: cuenta como recuperado y el aviso desaparece de la tarjeta.
  reset role;
  update public.message_deliveries set delivered_at = now() - interval '2 days';
  update public.cards set last_stamp_at = now() where secret_code = yes;
  insert into public.card_events (business_id, card_id, kind) select business_id, id, 'stamp' from public.cards where secret_code = yes;
  if public.apple_card(yes)->>'message' is not null then raise exception 'El aviso sigue'; end if;
  set local role authenticated;
  r := public.panel_reminders(shop, 'read');
  if r->>'reachable' <> '2' or r->>'sent' <> '1' or r->>'returned' <> '1' then raise exception 'Cuentas: %', r; end if;

  -- Si falta otra vez, se le avisa otra vez. Si retira el permiso, no.
  reset role;
  update public.cards set last_stamp_at = now() - interval '30 days' where secret_code = yes;
  update public.message_deliveries set delivered_at = now() - interval '40 days';
  set local role anon;
  perform public.card_consent(yes, false);
  if (public.card_info(yes)->>'consent')::boolean then raise exception 'Permiso'; end if;
  set local role service_role;
  if public.reminders_claim() <> '[]'::jsonb then raise exception 'Avisa sin permiso'; end if;
  set local role anon;
  perform public.card_consent(yes, true);
  set local role service_role;
  if jsonb_array_length(public.reminders_claim()) <> 1 then raise exception 'Segunda ausencia'; end if;

  reset role;
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;
  begin
    perform public.panel_reminders(shop, 'read');
    raise exception 'B lee los avisos de A';
  exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
  if has_function_privilege('anon', 'public.reminders_claim(integer)', 'execute')
     or has_function_privilege('authenticated', 'public.reminders_claim(integer)', 'execute')
     or has_function_privilege('anon', 'public.reminders_undo(uuid,uuid)', 'execute')
     or has_function_privilege('anon', 'public.card_message(public.cards)', 'execute')
     or has_table_privilege('anon', 'public.google_saves', 'select')
    then raise exception 'Permisos de más'; end if;
end;
$$;
rollback;
