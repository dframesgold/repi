-- Servicio de Apple Wallet y funciones nuevas del panel. La transacción revierte todo.
begin;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  shop_a uuid;
  shop_b uuid;
  slug_a text;
  code text;
  card uuid;
  r jsonb;
  last timestamptz;
begin
  insert into auth.users(id) values (a), (b);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  shop_a := public.panel_write(null, 'create', '{"name":"Negocio A"}');
  select slug into slug_a from public.businesses where id = shop_a;
  perform set_config('request.jwt.claim.sub', b::text, true);
  shop_b := public.panel_write(null, 'create', '{"name":"Negocio B"}');

  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  code := public.join_shop(slug_a, '{"name":"Laura"}');
  r := public.apple_card(code);
  if public.apple_card_by_serial(r->>'serial', r->>'token')->>'code' <> code
     or public.apple_card_by_serial(r->>'serial', 'otro') is not null or public.apple_card('x') is not null
    then raise exception 'apple_card'; end if;
  if not public.apple_register(r->>'serial', r->>'token', 'iphone', repeat('ab', 32))
     or public.apple_register(r->>'serial', r->>'token', 'iphone', repeat('cd', 32)) then raise exception 'registro'; end if;
  if public.apple_push_tokens(code) <> jsonb_build_array(repeat('cd', 32)) then raise exception 'push'; end if;
  begin
    perform public.apple_register(r->>'serial', 'otro', 'iphone2', repeat('ab', 32));
    raise exception 'Registro sin token';
  exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
  last := (public.apple_changed('iphone')->>'updated')::timestamptz;
  if public.apple_changed('iphone', last) is not null or public.apple_changed('otro') is not null
     or public.apple_changed('iphone', last - interval '1 second')->'serials'->>0 <> r->>'serial'
    then raise exception 'cambios'; end if;
  perform public.apple_unregister(r->>'serial', r->>'token', 'iphone');
  if public.apple_push_tokens(code) <> '[]'::jsonb then raise exception 'baja'; end if;

  reset role;
  select c.id into card from public.cards c where c.secret_code = code;
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;
  begin
    perform public.panel_card_code(shop_a, card);
    raise exception 'B pide el código de A';
  exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
  if public.panel_card_code(shop_b, card) is not null then raise exception 'Código cruzado'; end if;
  perform public.panel_forget(shop_b, card);
  if public.card_info(code) is null then raise exception 'B borró un cliente de A'; end if;
  perform set_config('request.jwt.claim.sub', a::text, true);
  if public.panel_card_code(shop_a, card) <> code then raise exception 'panel_card_code'; end if;
  perform public.panel_forget(shop_a, card);
  if public.card_info(code) is not null or exists (select id from public.customers where business_id = shop_a)
    then raise exception 'No se borró'; end if;
  if has_function_privilege('anon', 'public.panel_forget(uuid,uuid)', 'execute')
     or has_function_privilege('anon', 'public.panel_card_code(uuid,uuid)', 'execute')
    then raise exception 'Permisos excesivos'; end if;
end $$;
rollback;
