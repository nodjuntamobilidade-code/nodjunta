
-- NÔDJUNTA MOBILIDADE
-- Localização GPS dos motoristas

create table if not exists public.driver_locations (
  driver_id uuid primary key
    references public.drivers(id)
    on delete cascade,

  latitude double precision not null,
  longitude double precision not null,

  updated_at timestamptz default now(),

  constraint valid_latitude
    check (latitude between -90 and 90),

  constraint valid_longitude
    check (longitude between -180 and 180)
);

create index if not exists
driver_locations_updated_at_idx
on public.driver_locations(updated_at);

alter table public.driver_locations
enable row level security;

-- A localização será consultada através do backend
-- autenticado, utilizando a chave de serviço.
