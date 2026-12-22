-- Panel del negocio. La web no recibe los secretos de las tarjetas.
alter table public.programs add column icon_index smallint not null default 0 check (icon_index between 0 and 3);
alter table public.card_events add column reward_label text;

revoke all on public.businesses, public.programs, public.customers, public.cards,
  public.card_events, public.business_members, public.staff_links, public.apple_registrations,
  public.messages, public.message_deliveries from public, anon, authenticated;
grant select (id, name, primary_color) on public.businesses to authenticated;
grant select (id, business_id, is_active, stamps_for_reward, reward_text, icon_index) on public.programs to authenticated;
grant select (id, business_id, first_name) on public.customers to authenticated;
grant select (id, business_id, customer_id, program_id, stamps, rewards_available, created_at, updated_at) on public.cards to authenticated;
grant select (card_id, business_id, kind, created_at, reward_label) on public.card_events to authenticated;
revoke execute on function public.is_business_member(uuid), public.is_business_owner(uuid) from public, anon;
grant execute on function public.is_business_member(uuid), public.is_business_owner(uuid) to authenticated;

-- Lectura con los permisos de la sesión y las políticas RLS originales.
create function public.panel_read(target uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with roster as (
    select c.id, u.first_name, c.created_at, c.updated_at, c.stamps, c.rewards_available
    from public.cards c
    join public.customers u on u.id=c.customer_id and u.business_id=c.business_id
    join public.programs p on p.id=c.program_id and p.business_id=c.business_id
    where c.business_id=target and p.is_active
  ), activity as (
    select r.id, 'join' as kind, r.created_at as at_time, null::text as detail from roster r
    union all
    select r.id, case e.kind when 'redeem' then 'reward' else 'stamp' end, e.created_at, e.reward_label
    from public.card_events e join roster r on e.card_id=r.id
    where e.business_id=target and e.kind in ('stamp','redeem')
  )
  select jsonb_build_object(
    'program',jsonb_build_object('name',b.name,'reward',p.reward_text,'goal',p.stamps_for_reward,
                                 'color',b.primary_color,'icon',p.icon_index),
    'customers',coalesce((select jsonb_agg(jsonb_build_object(
      'id',id,'name',first_name,'last',extract(epoch from updated_at)*1000,
      'stamps',stamps,'rewards',rewards_available,'version',updated_at)) from roster),'[]'::jsonb),
    'log',coalesce((select jsonb_agg(jsonb_build_object(
      'customer',id,'at',extract(epoch from at_time)*1000,'kind',kind,'detail',detail)
      order by at_time desc) from activity),'[]'::jsonb)
  ) from public.businesses b join public.programs p on p.business_id=b.id and p.is_active
  where b.id=target and public.is_business_member(target);
$$;

-- El alta y cada movimiento se confirman en una única transacción.
create function public.panel_write(target uuid, action text, payload jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  label text := btrim(payload->>'name');
  rules public.programs%rowtype;
  card public.cards%rowtype;
  client_id uuid;
  goal integer;
begin
  if actor is null then raise exception 'forbidden'; end if;
  if action in ('create','join','edit') and coalesce(length(label),0) not between 1 and
      (case when action='join' then 32 else 26 end) then raise exception 'invalid_name'; end if;
  if action='create' then
    perform pg_advisory_xact_lock(hashtextextended(actor::text,0));
    if exists(select from public.business_members where user_id=actor) then raise exception 'already_member'; end if;
    insert into public.businesses(name, slug, primary_color)
      values(label, gen_random_uuid()::text, '#2051ee') returning id into target;
    insert into public.business_members(business_id,user_id) values(target,actor);
    insert into public.programs(business_id,stamps_for_reward,reward_text) values(target,8,'Un café gratis');
    return target;
  end if;
  if not public.is_business_member(target) then raise exception 'forbidden'; end if;
  select * into strict rules from public.programs where business_id=target and is_active for update;
  if action='edit' then
    if not public.is_business_owner(target) then raise exception 'owner_only'; end if;
    goal := (payload->>'goal')::integer;
    if goal not between 4 and 12 or coalesce(length(btrim(payload->>'reward')),0) not between 1 and 38
      then raise exception 'invalid_program'; end if;
    update public.businesses set name=label, primary_color=payload->>'color' where id=target;
    update public.programs set stamps_for_reward=goal,reward_text=btrim(payload->>'reward'),
      icon_index=(payload->>'icon')::smallint where id=rules.id;
    -- Conservar los premios ya ganados al cambiar de objetivo.
    update public.cards set rewards_available=rewards_available+stamps/goal, stamps=stamps%goal
      where business_id=target and program_id=rules.id and stamps>=goal;
  elsif action='join' then
    if exists(select from public.customers where business_id=target and lower(first_name)=lower(label))
      then raise exception 'duplicate_name'; end if;
    insert into public.customers(business_id,first_name) values(target,label) returning id into client_id;
    insert into public.cards(business_id,customer_id,program_id,platform) values(target,client_id,rules.id,'web');
  elsif action in ('stamp','reward') then
    select * into card from public.cards where id=(payload->>'id')::uuid and business_id=target
      and program_id=rules.id for update;
    if not found or card.updated_at is distinct from (payload->>'version')::timestamptz
      or rules.stamps_for_reward is distinct from (payload->>'goal')::int
      or rules.reward_text is distinct from payload->>'reward' then raise exception 'stale_card'; end if;
    if action='stamp' then
      if card.last_stamp_at + make_interval(mins=>rules.min_minutes_between_stamps)>now()
        then raise exception 'too_soon'; end if;
      update public.cards set last_stamp_at=now(), stamps=(stamps+1)%rules.stamps_for_reward,
        rewards_available=rewards_available+(stamps+1)/rules.stamps_for_reward where id=card.id;
    else
      if card.rewards_available<1 then raise exception 'no_reward'; end if;
      update public.cards set rewards_available=rewards_available-1 where id=card.id;
    end if;
    insert into public.card_events(business_id,card_id,kind,reward_label) values
      (target,card.id,case when action='stamp' then 'stamp' else 'redeem' end,
       case when action='reward' then rules.reward_text end);
  else raise exception 'invalid_action';
  end if;
  return target;
end;
$$;
revoke execute on function public.panel_read(uuid), public.panel_write(uuid,text,jsonb) from public, anon;
grant execute on function public.panel_read(uuid), public.panel_write(uuid,text,jsonb) to authenticated;
