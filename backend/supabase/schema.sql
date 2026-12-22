
-- ==========================================
-- NÔDJUNTA MOBILIDADE
-- DATABASE SCHEMA - VERSION 1.0
-- PostgreSQL / Supabase
-- ==========================================

create extension if not exists pgcrypto;

-- 1. PERFIS DOS UTILIZADORES
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text not null,
    phone text unique,
    role text not null default 'passenger'
        check (role in ('passenger', 'driver', 'admin')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 2. PERFIS DOS MOTORISTAS
create table if not exists public.driver_profiles (
    id uuid primary key references public.profiles(id) on delete cascade,
    license_number text unique not null,
    verification_status text not null default 'pending'
        check (verification_status in ('pending', 'approved', 'rejected')),
    created_at timestamptz not null default now()
);

-- 3. VIATURAS
create table if not exists public.vehicles (
    id uuid primary key default gen_random_uuid(),
    driver_id uuid not null references public.driver_profiles(id),
    brand text not null,
    model text not null,
    plate_number text unique not null,
    color text,
    seats integer not null default 4 check (seats > 0),
    is_active boolean not null default false,
    created_at timestamptz not null default now()
);

-- 4. VIAGENS
create table if not exists public.trips (
    id uuid primary key default gen_random_uuid(),
    passenger_id uuid not null references public.profiles(id),
    driver_id uuid references public.driver_profiles(id),
    vehicle_id uuid references public.vehicles(id),
    pickup_address text not null,
    destination_address text not null,
    status text not null default 'requested'
        check (status in (
            'requested',
            'accepted',
            'in_progress',
            'completed',
            'cancelled'
        )),
    estimated_price numeric(12,2),
    final_price numeric(12,2),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 5. PAGAMENTOS
create table if not exists public.payments (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid not null unique references public.trips(id),
    amount numeric(12,2) not null check (amount >= 0),
    currency text not null default 'XOF',
    payment_method text,
    status text not null default 'pending'
        check (status in ('pending', 'paid', 'failed', 'refunded')),
    created_at timestamptz not null default now()
);

-- 6. CRIAR PERFIL AUTOMATICAMENTE
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, full_name, phone)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'full_name', 'Utilizador'),
        new.raw_user_meta_data ->> 'phone'
    );

    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- 7. ATIVAR SEGURANÇA RLS
alter table public.profiles enable row level security;
alter table public.driver_profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.trips enable row level security;
alter table public.payments enable row level security;

-- 8. POLÍTICAS DOS PERFIS
create policy "Users can view own profile"
on public.profiles
for select to authenticated
using (id = (select auth.uid()));

revoke update on public.profiles from authenticated;
grant update (full_name, phone)
on public.profiles to authenticated;

create policy "Users can update own profile"
on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- 9. POLÍTICAS DOS MOTORISTAS
create policy "Drivers can view own driver profile"
on public.driver_profiles
for select to authenticated
using (id = (select auth.uid()));

-- 10. POLÍTICAS DAS VIATURAS
create policy "Users can view active vehicles"
on public.vehicles
for select to authenticated
using (
    is_active = true
    or driver_id = (select auth.uid())
);

create policy "Drivers can register own vehicles"
on public.vehicles
for insert to authenticated
with check (
    driver_id = (select auth.uid())
    and exists (
        select 1
        from public.driver_profiles d
        where d.id = (select auth.uid())
        and d.verification_status = 'approved'
    )
);

create policy "Drivers can update own vehicles"
on public.vehicles
for update to authenticated
using (driver_id = (select auth.uid()))
with check (driver_id = (select auth.uid()));

-- 11. POLÍTICAS DAS VIAGENS
create policy "Passengers can request trips"
on public.trips
for insert to authenticated
with check (
    passenger_id = (select auth.uid())
    and driver_id is null
    and status = 'requested'
);

create policy "Users can view relevant trips"
on public.trips
for select to authenticated
using (
    passenger_id = (select auth.uid())
    or driver_id = (select auth.uid())
    or (
        status = 'requested'
        and exists (
            select 1
            from public.driver_profiles d
            where d.id = (select auth.uid())
            and d.verification_status = 'approved'
        )
    )
);

-- 12. POLÍTICAS DOS PAGAMENTOS
create policy "Users can view own trip payments"
on public.payments
for select to authenticated
using (
    exists (
        select 1
        from public.trips t
        where t.id = payments.trip_id
        and (
            t.passenger_id = (select auth.uid())
            or t.driver_id = (select auth.uid())
        )
    )
);

-- ==========================================
-- FIM DO SCHEMA
-- NÔDJUNTA MOBILIDADE
-- ==========================================
