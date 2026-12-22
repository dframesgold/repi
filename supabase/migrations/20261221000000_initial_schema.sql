-- Esquema inicial de Repi (fase 1: tarjeta de sellos).
-- Ver docs/ARQUITECTURA.md, sección 4.
--
-- Reglas:
--   * Todas las tablas llevan business_id y tienen RLS activado.
--   * El dueño y sus encargados solo ven los datos de sus negocios.
--   * La página de alta (/t/{código}), el escáner y el servicio de Apple
--     hablan con la base de datos desde el servidor con la service role,
--     que se salta RLS. Por eso el rol anon no tiene ninguna política.
--   * Del cliente final solo guardamos nombre, cumpleaños (día y mes) y consentimiento.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Negocios y quién puede entrar al panel
-- ---------------------------------------------------------------------------

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'), -- va en somosrepi.com/t/{slug}: no se cambia
  name text not null,
  sector text,
  address text,
  logo_url text,
  primary_color text not null default '#1f4fff' check (primary_color ~ '^#[0-9a-fA-F]{6}$'),
  google_review_url text,
  average_ticket_cents integer check (average_ticket_cents >= 0),
  plan text not null default 'trial' check (plan in ('trial', 'starter', 'pro', 'cancelled')),
  trial_ends_at timestamptz,
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz not null default now()
);

create table public.business_members (
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'manager')),
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);

-- Devuelve true si el usuario conectado pertenece al negocio.
-- security definer para que las políticas no se llamen a sí mismas en bucle.
create or replace function public.is_business_member(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.business_members m
    where m.business_id = target and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_business_owner(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.business_members m
    where m.business_id = target and m.user_id = auth.uid() and m.role = 'owner'
  );
$$;

-- ---------------------------------------------------------------------------
-- Reglas de la tarjeta y enlaces del escáner
-- ---------------------------------------------------------------------------

create table public.programs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  stamps_for_reward integer not null default 10 check (stamps_for_reward between 2 and 30),
  reward_text text not null,                       -- p. ej. "Un café gratis"
  min_minutes_between_stamps integer not null default 120 check (min_minutes_between_stamps >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index programs_one_active_per_business on public.programs (business_id) where is_active;

create table public.staff_links (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  staff_name text not null,
  token text not null unique default encode(gen_random_bytes(24), 'hex'), -- va en /escanear/{token}
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Clientes finales y sus tarjetas
-- ---------------------------------------------------------------------------

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  first_name text not null check (char_length(first_name) between 1 and 60),
  birthday_day smallint check (birthday_day between 1 and 31),
  birthday_month smallint check (birthday_month between 1 and 12),
  marketing_consent boolean not null default false,
  consent_at timestamptz,
  created_at timestamptz not null default now(),
  check ((birthday_day is null) = (birthday_month is null))
);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  program_id uuid not null references public.programs (id),
  platform text not null check (platform in ('apple', 'google', 'web')),
  serial_number text not null unique default encode(gen_random_bytes(12), 'hex'),
  secret_code text not null unique default encode(gen_random_bytes(16), 'hex'), -- lo que lleva el QR de la tarjeta
  apple_auth_token text not null default encode(gen_random_bytes(20), 'hex'),   -- authenticationToken del .pkpass
  stamps integer not null default 0 check (stamps >= 0),
  rewards_available integer not null default 0 check (rewards_available >= 0),
  last_stamp_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index cards_business_idx on public.cards (business_id);

create table public.card_events (
  id bigint generated always as identity primary key,
  business_id uuid not null references public.businesses (id) on delete cascade,
  card_id uuid not null references public.cards (id) on delete cascade,
  kind text not null check (kind in ('stamp', 'redeem', 'adjust')),
  delta integer not null default 0,               -- solo para 'adjust'
  staff_link_id uuid references public.staff_links (id) on delete set null,
  created_at timestamptz not null default now()
);
create index card_events_business_created_idx on public.card_events (business_id, created_at desc);

-- iPhones que tienen cada tarjeta (servicio web de Apple Wallet)
create table public.apple_registrations (
  business_id uuid not null references public.businesses (id) on delete cascade,
  card_id uuid not null references public.cards (id) on delete cascade,
  device_library_id text not null,
  push_token text not null,
  created_at timestamptz not null default now(),
  primary key (device_library_id, card_id)
);

-- ---------------------------------------------------------------------------
-- Mensajes (fase 2, pero la tabla ya existe para medir "visitas traídas")
-- ---------------------------------------------------------------------------

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  kind text not null check (kind in ('manual', 'welcome', 'we_miss_you', 'one_left', 'reward_waiting', 'birthday', 'review')),
  body text not null check (char_length(body) <= 200),
  audience text not null default 'all',
  sent_at timestamptz not null default now()
);

create table public.message_deliveries (
  business_id uuid not null references public.businesses (id) on delete cascade,
  message_id uuid not null references public.messages (id) on delete cascade,
  card_id uuid not null references public.cards (id) on delete cascade,
  delivered_at timestamptz not null default now(),
  primary key (message_id, card_id)
);

-- ---------------------------------------------------------------------------
-- Integridad: el business_id de cada fila tiene que cuadrar con el de su tarjeta
-- ---------------------------------------------------------------------------

create or replace function public.check_card_business()
returns trigger
language plpgsql
as $$
begin
  if not exists (select 1 from public.cards c where c.id = new.card_id and c.business_id = new.business_id) then
    raise exception 'business_id no coincide con el de la tarjeta';
  end if;
  return new;
end;
$$;

create trigger card_events_business_check before insert or update on public.card_events
  for each row execute function public.check_card_business();
create trigger apple_registrations_business_check before insert or update on public.apple_registrations
  for each row execute function public.check_card_business();
create trigger message_deliveries_business_check before insert or update on public.message_deliveries
  for each row execute function public.check_card_business();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger cards_touch_updated_at before update on public.cards
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Seguridad por filas (RLS)
-- ---------------------------------------------------------------------------

alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.programs enable row level security;
alter table public.staff_links enable row level security;
alter table public.customers enable row level security;
alter table public.cards enable row level security;
alter table public.card_events enable row level security;
alter table public.apple_registrations enable row level security;
alter table public.messages enable row level security;
alter table public.message_deliveries enable row level security;

-- Negocio: los miembros lo ven; solo el dueño lo edita. El alta de negocios se hace desde el servidor.
create policy businesses_select on public.businesses for select to authenticated
  using (public.is_business_member(id));
create policy businesses_update on public.businesses for update to authenticated
  using (public.is_business_owner(id)) with check (public.is_business_owner(id));

-- Miembros: cada uno ve los de sus negocios; solo el dueño los gestiona.
create policy members_select on public.business_members for select to authenticated
  using (public.is_business_member(business_id));
create policy members_write on public.business_members for all to authenticated
  using (public.is_business_owner(business_id)) with check (public.is_business_owner(business_id));

-- Reglas, enlaces de empleados y mensajes: los miembros los gestionan.
create policy programs_all on public.programs for all to authenticated
  using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));
create policy staff_links_all on public.staff_links for all to authenticated
  using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));
create policy messages_all on public.messages for all to authenticated
  using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));

-- Clientes, tarjetas e historial: los miembros solo leen. Los cambios los hace el servidor
-- (alta, escáner, ajustes) para aplicar las reglas antitrampas en un único sitio.
create policy customers_select on public.customers for select to authenticated
  using (public.is_business_member(business_id));
create policy cards_select on public.cards for select to authenticated
  using (public.is_business_member(business_id));
create policy card_events_select on public.card_events for select to authenticated
  using (public.is_business_member(business_id));
create policy message_deliveries_select on public.message_deliveries for select to authenticated
  using (public.is_business_member(business_id));
-- apple_registrations: sin políticas. Solo la usa el servidor.
