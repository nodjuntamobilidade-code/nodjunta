-- ==========================================================
-- NÔDJUNTA MOBILIDADE — ESQUEMA BASE (v1)
-- PostgreSQL / Supabase
--
-- Este ficheiro substitui os scripts dispersos em backend/supabase/*.sql
-- e backend/database/*.sql, que se contradiziam entre si (por exemplo
-- `drivers` vs `driver_profiles`, `origin` vs `pickup_address`,
-- `pending` vs `requested`). É a única fonte de verdade do esquema.
--
-- É idempotente: pode ser executado mais do que uma vez.
-- Requer que o schema `auth` (GoTrue/Supabase Auth) já exista.
-- ==========================================================

create extension if not exists pgcrypto with schema public;

-- ----------------------------------------------------------
-- 1. PERFIS
-- ----------------------------------------------------------
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text not null,
    phone text unique,
    role text not null default 'passenger'
        check (role in ('passenger', 'driver', 'admin')),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_is_active on public.profiles(is_active);

-- Função auxiliar: evita recursão nas políticas RLS que consultam a própria
-- tabela profiles. Definida depois da tabela porque o PostgreSQL valida o
-- corpo das funções SQL na criação.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and p.is_active
  );
$$;

-- ----------------------------------------------------------
-- 2. PERFIS DE MOTORISTA
-- ----------------------------------------------------------
create table if not exists public.driver_profiles (
    id uuid primary key references public.profiles(id) on delete cascade,
    license_number text unique not null,
    verification_status text not null default 'pending'
        check (verification_status in ('pending', 'approved', 'rejected')),
    rejection_reason text,
    is_online boolean not null default false,
    last_seen_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_driver_profiles_status
    on public.driver_profiles(verification_status);

-- As políticas de `trips` precisam de saber se quem pergunta é motorista
-- aprovado. Consultar `driver_profiles` diretamente dentro de uma política de
-- `trips` provoca recursão (a política de `driver_profiles` volta a `trips`).
-- Esta função é SECURITY DEFINER, por isso não passa por RLS.
create or replace function public.is_approved_driver()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.driver_profiles d
    where d.id = auth.uid()
      and d.verification_status = 'approved'
  );
$$;

-- ----------------------------------------------------------
-- 3. VIATURAS
-- ----------------------------------------------------------
create table if not exists public.vehicles (
    id uuid primary key default gen_random_uuid(),
    driver_id uuid not null references public.driver_profiles(id) on delete cascade,
    brand text not null,
    model text not null,
    plate_number text unique not null,
    color text,
    seats integer not null default 4 check (seats > 0),
    is_active boolean not null default false,
    created_at timestamptz not null default now()
);

create index if not exists idx_vehicles_driver on public.vehicles(driver_id);

-- ----------------------------------------------------------
-- 4. VIAGENS
-- ----------------------------------------------------------
create table if not exists public.trips (
    id uuid primary key default gen_random_uuid(),
    passenger_id uuid not null references public.profiles(id) on delete cascade,
    driver_id uuid references public.driver_profiles(id) on delete set null,
    vehicle_id uuid references public.vehicles(id) on delete set null,

    pickup_address text not null,
    destination_address text not null,
    pickup_lat double precision,
    pickup_lng double precision,
    destination_lat double precision,
    destination_lng double precision,

    distance_km numeric(8,2),
    duration_min integer,

    status text not null default 'requested'
        check (status in ('requested', 'accepted', 'in_progress', 'completed', 'cancelled')),

    estimated_price numeric(12,2),
    final_price numeric(12,2),
    cancellation_reason text,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    accepted_at timestamptz,
    started_at timestamptz,
    completed_at timestamptz,
    cancelled_at timestamptz
);

create index if not exists idx_trips_passenger on public.trips(passenger_id, created_at desc);
create index if not exists idx_trips_driver on public.trips(driver_id, created_at desc);
create index if not exists idx_trips_status on public.trips(status);

-- ----------------------------------------------------------
-- 5. PAGAMENTOS
-- ----------------------------------------------------------
create table if not exists public.payments (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid not null unique references public.trips(id) on delete cascade,
    amount numeric(12,2) not null check (amount >= 0),
    currency text not null default 'XOF',
    payment_method text not null default 'cash'
        check (payment_method in ('cash', 'mobile_money', 'card')),
    status text not null default 'pending'
        check (status in ('pending', 'paid', 'failed', 'refunded')),
    created_at timestamptz not null default now(),
    paid_at timestamptz
);

create index if not exists idx_payments_status on public.payments(status);

-- ----------------------------------------------------------
-- 6. NOTIFICAÇÕES
-- ----------------------------------------------------------
create table if not exists public.notifications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    trip_id uuid references public.trips(id) on delete set null,
    title text not null,
    message text not null,
    type text not null default 'general'
        check (type in (
            'general',
            'trip_requested',
            'trip_accepted',
            'trip_started',
            'trip_completed',
            'trip_cancelled',
            'payment'
        )),
    is_read boolean not null default false,
    created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user
    on public.notifications(user_id, created_at desc);

-- ----------------------------------------------------------
-- 7. TOKENS PUSH
-- ----------------------------------------------------------
create table if not exists public.push_tokens (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    token text not null unique,
    updated_at timestamptz not null default now()
);

create index if not exists idx_push_tokens_user on public.push_tokens(user_id);

-- ----------------------------------------------------------
-- 8. LOCALIZAÇÃO DOS MOTORISTAS
-- ----------------------------------------------------------
create table if not exists public.driver_locations (
    driver_id uuid primary key references public.driver_profiles(id) on delete cascade,
    latitude double precision not null check (latitude between -90 and 90),
    longitude double precision not null check (longitude between -180 and 180),
    updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------
-- 9. AVALIAÇÕES
-- ----------------------------------------------------------
create table if not exists public.ratings (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid not null unique references public.trips(id) on delete cascade,
    passenger_id uuid not null references public.profiles(id) on delete cascade,
    driver_id uuid not null references public.driver_profiles(id) on delete cascade,
    rating integer not null check (rating between 1 and 5),
    comment text,
    created_at timestamptz not null default now()
);

create index if not exists idx_ratings_driver on public.ratings(driver_id);

-- ----------------------------------------------------------
-- 10. REGISTO DE ATIVIDADES ADMINISTRATIVAS
-- ----------------------------------------------------------
create table if not exists public.admin_logs (
    id uuid primary key default gen_random_uuid(),
    admin_id uuid not null references public.profiles(id) on delete cascade,
    action text not null,
    target_user_id uuid references public.profiles(id) on delete set null,
    description text,
    created_at timestamptz not null default now()
);

create index if not exists idx_admin_logs_created on public.admin_logs(created_at desc);

-- ----------------------------------------------------------
-- 11. CRIAÇÃO AUTOMÁTICA DE PERFIL NO REGISTO
-- ----------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    selected_role text;
    selected_license text;
begin
    selected_role := coalesce(new.raw_user_meta_data ->> 'role', 'passenger');

    if selected_role not in ('passenger', 'driver') then
        selected_role := 'passenger';
    end if;

    selected_license := nullif(trim(new.raw_user_meta_data ->> 'license_number'), '');

    insert into public.profiles (id, full_name, phone, role)
    values (
        new.id,
        coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Utilizador'),
        nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
        selected_role
    )
    on conflict (id) do nothing;

    if selected_role = 'driver' and selected_license is not null then
        insert into public.driver_profiles (id, license_number, verification_status)
        values (new.id, selected_license, 'pending')
        on conflict (id) do nothing;
    end if;

    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------
-- 12. SEGURANÇA (RLS)
-- ----------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.driver_profiles   enable row level security;
alter table public.vehicles          enable row level security;
alter table public.trips             enable row level security;
alter table public.payments          enable row level security;
alter table public.notifications     enable row level security;
alter table public.push_tokens       enable row level security;
alter table public.driver_locations  enable row level security;
alter table public.ratings           enable row level security;
alter table public.admin_logs        enable row level security;

-- PERFIS
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

-- MOTORISTAS
drop policy if exists "driver_profiles_select_own" on public.driver_profiles;
create policy "driver_profiles_select_own" on public.driver_profiles
for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

-- Um passageiro pode ver o motorista da sua viagem (dados do condutor).
drop policy if exists "driver_profiles_select_trip_driver" on public.driver_profiles;
create policy "driver_profiles_select_trip_driver" on public.driver_profiles
for select to authenticated
using (
    exists (
        select 1 from public.trips t
        where t.driver_id = driver_profiles.id
          and t.passenger_id = (select auth.uid())
    )
);

drop policy if exists "driver_profiles_update_own" on public.driver_profiles;
create policy "driver_profiles_update_own" on public.driver_profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "driver_profiles_admin_all" on public.driver_profiles;
create policy "driver_profiles_admin_all" on public.driver_profiles
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

-- VIATURAS
drop policy if exists "vehicles_select" on public.vehicles;
create policy "vehicles_select" on public.vehicles
for select to authenticated
using (
    is_active = true
    or driver_id = (select auth.uid())
    or public.is_admin()
);

drop policy if exists "vehicles_insert_own" on public.vehicles;
create policy "vehicles_insert_own" on public.vehicles
for insert to authenticated
with check (driver_id = (select auth.uid()));

drop policy if exists "vehicles_update_own" on public.vehicles;
create policy "vehicles_update_own" on public.vehicles
for update to authenticated
using (driver_id = (select auth.uid()) or public.is_admin())
with check (driver_id = (select auth.uid()) or public.is_admin());

-- VIAGENS
drop policy if exists "trips_insert_passenger" on public.trips;
create policy "trips_insert_passenger" on public.trips
for insert to authenticated
with check (
    passenger_id = (select auth.uid())
    and driver_id is null
    and status = 'requested'
);

drop policy if exists "trips_select" on public.trips;
create policy "trips_select" on public.trips
for select to authenticated
using (
    passenger_id = (select auth.uid())
    or driver_id = (select auth.uid())
    or public.is_admin()
    or (status = 'requested' and public.is_approved_driver())
);

-- O passageiro aceita um motorista? Não: o motorista aceita a viagem.
drop policy if exists "trips_update_driver" on public.trips;
create policy "trips_update_driver" on public.trips
for update to authenticated
using (
    (status = 'requested' and driver_id is null)
    or driver_id = (select auth.uid())
    or public.is_admin()
)
with check (
    driver_id = (select auth.uid())
    or public.is_admin()
);

-- O passageiro pode cancelar a própria viagem.
drop policy if exists "trips_cancel_passenger" on public.trips;
create policy "trips_cancel_passenger" on public.trips
for update to authenticated
using (
    passenger_id = (select auth.uid())
    and status in ('requested', 'accepted')
)
with check (
    passenger_id = (select auth.uid())
    and status = 'cancelled'
);

-- PAGAMENTOS
drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own" on public.payments
for select to authenticated
using (
    public.is_admin()
    or exists (
        select 1 from public.trips t
        where t.id = payments.trip_id
          and (t.passenger_id = (select auth.uid()) or t.driver_id = (select auth.uid()))
    )
);

drop policy if exists "payments_insert_passenger" on public.payments;
create policy "payments_insert_passenger" on public.payments
for insert to authenticated
with check (
    exists (
        select 1 from public.trips t
        where t.id = payments.trip_id
          and t.passenger_id = (select auth.uid())
    )
);

-- NOTIFICAÇÕES (o backend escreve com a chave de serviço; o utilizador só lê)
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications
for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- TOKENS PUSH
drop policy if exists "push_tokens_own" on public.push_tokens;
create policy "push_tokens_own" on public.push_tokens
for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- LOCALIZAÇÕES
drop policy if exists "driver_locations_select" on public.driver_locations;
create policy "driver_locations_select" on public.driver_locations
for select to authenticated
using (
    driver_id = (select auth.uid())
    or public.is_admin()
    or exists (
        select 1 from public.trips t
        where t.driver_id = driver_locations.driver_id
          and t.passenger_id = (select auth.uid())
          and t.status in ('accepted', 'in_progress')
    )
);

drop policy if exists "driver_locations_write_own" on public.driver_locations;
create policy "driver_locations_write_own" on public.driver_locations
for insert to authenticated
with check (driver_id = (select auth.uid()));

drop policy if exists "driver_locations_update_own" on public.driver_locations;
create policy "driver_locations_update_own" on public.driver_locations
for update to authenticated
using (driver_id = (select auth.uid()))
with check (driver_id = (select auth.uid()));

-- AVALIAÇÕES
drop policy if exists "ratings_select" on public.ratings;
create policy "ratings_select" on public.ratings
for select to authenticated
using (
    passenger_id = (select auth.uid())
    or driver_id = (select auth.uid())
    or public.is_admin()
);

drop policy if exists "ratings_insert_passenger" on public.ratings;
create policy "ratings_insert_passenger" on public.ratings
for insert to authenticated
with check (
    passenger_id = (select auth.uid())
    and exists (
        select 1 from public.trips t
        where t.id = ratings.trip_id
          and t.passenger_id = (select auth.uid())
          and t.status = 'completed'
    )
);

-- REGISTO ADMINISTRATIVO
drop policy if exists "admin_logs_select" on public.admin_logs;
create policy "admin_logs_select" on public.admin_logs
for select to authenticated
using (public.is_admin());

drop policy if exists "admin_logs_insert" on public.admin_logs;
create policy "admin_logs_insert" on public.admin_logs
for insert to authenticated
with check (admin_id = (select auth.uid()) and public.is_admin());

-- ----------------------------------------------------------
-- 13. PERMISSÕES (PostgREST)
-- ----------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant select on all tables in schema public to anon;

-- A coluna `role` de um perfil nunca é alterável pelo próprio utilizador.
-- `is_active` é permitido pela coluna mas protegido pelo trigger abaixo, que
-- só deixa um administrador (ou o servidor) suspender contas.
revoke update on public.profiles from authenticated;
grant update (full_name, phone, is_active) on public.profiles to authenticated;

-- Não permitir elevar o próprio perfil a administrador.
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
    -- Só se aplica a pedidos feitos por um utilizador autenticado. A criação do
    -- primeiro administrador é feita diretamente na base de dados, sem sessão.
    if new.role is distinct from old.role
       and auth.uid() is not null
       and not coalesce(public.is_admin(), false) then
        raise exception 'Não é permitido alterar a função da conta.';
    end if;

    -- Um utilizador suspenso não pode reativar a própria conta.
    if new.is_active is distinct from old.is_active
       and auth.uid() is not null
       and not coalesce(public.is_admin(), false) then
        raise exception 'Não é permitido alterar o estado da conta.';
    end if;
    new.updated_at := now();
    return new;
end;
$$;

drop trigger if exists trg_profiles_guard on public.profiles;
create trigger trg_profiles_guard
before update on public.profiles
for each row execute procedure public.prevent_role_escalation();

-- ----------------------------------------------------------
-- 14. RECARREGAR O CACHE DO POSTGREST
-- ----------------------------------------------------------
notify pgrst, 'reload schema';
