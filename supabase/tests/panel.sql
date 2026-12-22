-- Ejecutar solo en una base de Repi con las migraciones aplicadas.
-- La transacción revierte los dos negocios y los usuarios de prueba.
begin;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  first_shop uuid;
  second_shop uuid;
  snapshot jsonb;
  move jsonb;
begin
  insert into auth.users(id) values(a),(b);
  perform set_config('request.jwt.claim.sub',a::text,true);
  set local role authenticated;
  first_shop := public.panel_write(null,'create','{"name":"Negocio A"}');
  perform public.panel_write(first_shop,'join','{"name":"Ejemplo"}');
  snapshot := public.panel_read(first_shop);
  if snapshot is null or jsonb_array_length(snapshot->'customers')<>1 then raise exception 'Error al leer la tarjeta'; end if;
  move := (snapshot->'customers'->0) || (snapshot->'program');
  perform public.panel_write(first_shop,'stamp',move);
  if public.panel_read(first_shop)#>>'{customers,0,stamps}' is distinct from '1' then raise exception 'Error de sellado'; end if;
  begin
    perform public.panel_write(first_shop,'stamp',move);
    raise exception 'Se aceptó una versión antigua';
  exception when others then if sqlerrm not in ('stale_card','too_soon') then raise; end if;
  end;
  perform set_config('request.jwt.claim.sub',b::text,true);
  second_shop := public.panel_write(null,'create','{"name":"Negocio B"}');
  if public.panel_read(first_shop) is not null or exists(select id from public.cards where business_id=first_shop)
     or exists(select id from public.businesses where id=first_shop)
     or public.panel_read(second_shop) is null then raise exception 'Fallo de aislamiento'; end if;
  begin
    perform public.panel_write(first_shop,'join','{"name":"Ajeno"}');
    raise exception 'Escritura cruzada';
  exception when others then if sqlerrm<>'forbidden' then raise; end if;
  end;
  if has_column_privilege('authenticated','public.cards','secret_code','select')
     or has_function_privilege('anon','public.panel_write(uuid,text,jsonb)','execute')
     then raise exception 'Permisos excesivos'; end if;
end $$;
rollback;
