-- Alta, tarjeta web, escáner y enlaces de empleados.
-- Ejecutar solo en una base de Repi con las migraciones aplicadas. La transacción revierte todo.
begin;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  shop_a uuid;
  shop_b uuid;
  slug_a text;
  slug_b text;
  token_a text;
  token_b text;
  code text;
  r jsonb;
begin
  insert into auth.users(id) values (a), (b);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  shop_a := public.panel_write(null, 'create', '{"name":"Negocio A"}');
  select slug into slug_a from public.businesses where id = shop_a;
  token_a := public.panel_staff(shop_a, 'create', '{"name":"Ana"}')->0->>'token';
  perform set_config('request.jwt.claim.sub', b::text, true);
  shop_b := public.panel_write(null, 'create', '{"name":"Negocio B"}');
  select slug into slug_b from public.businesses where id = shop_b;
  token_b := public.panel_staff(shop_b, 'create', '{"name":"Berto"}')->0->>'token';
  begin
    perform public.panel_staff(shop_a, 'list');
    raise exception 'B ve los enlaces de A';
  exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;

  -- El cliente, sin sesión.
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  if public.join_info(slug_a)->>'name' <> 'Negocio A' or public.join_info('no-existe') is not null
    then raise exception 'join_info'; end if;
  code := public.join_shop(slug_a, '{"name":" Laura ","day":29,"month":2,"consent":true}');
  if public.card_info(code)->>'name' <> 'Laura' or public.card_info('xxx') is not null then raise exception 'card_info'; end if;
  perform public.join_shop(slug_a, '{"name":"Laura"}'); -- dos clientes pueden llamarse igual
  begin
    perform public.join_shop(slug_a, '{"name":"Luis","day":31,"month":2}');
    raise exception 'Aceptó el 31 de febrero';
  exception when others then if sqlerrm <> 'invalid_birthday' then raise; end if; end;
  begin
    perform public.join_shop(slug_a, '{"name":"   "}');
    raise exception 'Aceptó un nombre vacío';
  exception when others then if sqlerrm <> 'invalid_name' then raise; end if; end;

  -- El empleado.
  if public.scan_info(token_a)->>'staff' <> 'Ana' or public.scan_info('x') is not null then raise exception 'scan_info'; end if;
  r := public.scan_card(token_a, code, 'read');
  if (r->>'stamps')::int <> 0 or not (r->>'canStamp')::boolean then raise exception 'lectura %', r; end if;
  r := public.scan_card(token_a, code, 'stamp');
  if (r->>'stamps')::int <> 1 then raise exception 'sello %', r; end if;
  begin
    perform public.scan_card(token_a, code, 'stamp');
    raise exception 'Dos sellos seguidos';
  exception when others then if sqlerrm <> 'too_soon' then raise; end if; end;
  begin
    perform public.scan_card(token_a, code, 'redeem', (r->>'version')::timestamptz);
    raise exception 'Canje sin premio';
  exception when others then if sqlerrm <> 'no_reward' then raise; end if; end;
  begin
    perform public.scan_card(token_b, code, 'stamp');
    raise exception 'B sella una tarjeta de A';
  exception when others then if sqlerrm <> 'unknown_card' then raise; end if; end;

  -- Último sello: premio y vuelta a cero. Luego se canjea una sola vez.
  reset role;
  update public.cards set stamps = 7, last_stamp_at = now() - interval '3 hours' where secret_code = code;
  set local role anon;
  r := public.scan_card(token_a, code, 'stamp');
  if not (r->>'unlocked')::boolean or (r->>'stamps')::int <> 0 or (r->>'rewards')::int <> 1 then raise exception 'premio %', r; end if;
  begin
    perform public.scan_card(token_a, code, 'redeem', '2000-01-01');
    raise exception 'Canje con versión antigua';
  exception when others then if sqlerrm <> 'stale_card' then raise; end if; end;
  r := public.scan_card(token_a, code, 'redeem', (r->>'version')::timestamptz);
  if (r->>'rewards')::int <> 0 then raise exception 'canje %', r; end if;

  -- Un enlace desactivado deja de funcionar.
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  if public.panel_staff(shop_a, 'disable',
      jsonb_build_object('id', public.panel_staff(shop_a, 'list')->0->>'id')) <> '[]'::jsonb
    then raise exception 'desactivar'; end if;
  set local role anon;
  begin
    perform public.scan_card(token_a, code, 'read');
    raise exception 'Enlace desactivado aceptado';
  exception when others then if sqlerrm <> 'invalid_link' then raise; end if; end;

  reset role;
  if has_table_privilege('anon', 'public.cards', 'select') or has_table_privilege('anon', 'public.customers', 'select')
     or has_table_privilege('anon', 'public.staff_links', 'select')
     or has_function_privilege('anon', 'public.panel_staff(uuid,text,jsonb)', 'execute')
     or has_column_privilege('authenticated', 'public.staff_links', 'token', 'select')
     then raise exception 'Permisos excesivos'; end if;
end $$;
rollback;
