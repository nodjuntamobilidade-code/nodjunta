
-- ==========================================
-- NÔDJUNTA MOBILIDADE
-- SEGURANÇA DO CANCELAMENTO DE VIAGENS
-- ==========================================

-- 1. Permitir ao passageiro cancelar a própria viagem
drop policy if exists
"Passengers can cancel their own trips"
on public.trips;

create policy "Passengers can cancel their own trips"
on public.trips
for update
to authenticated
using (
    passenger_id = (select auth.uid())
    and status in ('requested', 'accepted')
)
with check (
    passenger_id = (select auth.uid())
    and status = 'cancelled'
    and driver_id is not distinct from (
        select driver_id
        from public.trips
        where id = trips.id
    )
);

-- 2. Permitir ao motorista cancelar uma viagem aceite
drop policy if exists
"Drivers can cancel accepted trips"
on public.trips;

create policy "Drivers can cancel accepted trips"
on public.trips
for update
to authenticated
using (
    driver_id = (select auth.uid())
    and status = 'accepted'
    and exists (
        select 1
        from public.driver_profiles d
        where d.id = (select auth.uid())
        and d.verification_status = 'approved'
    )
)
with check (
    driver_id = (select auth.uid())
    and status = 'cancelled'
    and exists (
        select 1
        from public.driver_profiles d
        where d.id = (select auth.uid())
        and d.verification_status = 'approved'
    )
);

-- 3. Autorizar atualização do estado da viagem
grant update (status)
on public.trips
to authenticated;

-- 4. Atualizar a validação das transições
create or replace function public.validate_driver_trip_update()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin

    -- Passageiro cancela a própria viagem
    if old.passenger_id = (select auth.uid())
       and new.passenger_id = old.passenger_id
       and new.driver_id is not distinct from old.driver_id
       and old.status in ('requested', 'accepted')
       and new.status = 'cancelled' then
        return new;
    end if;

    -- Motorista cancela uma viagem aceite
    if old.driver_id = (select auth.uid())
       and new.driver_id = old.driver_id
       and new.passenger_id = old.passenger_id
       and old.status = 'accepted'
       and new.status = 'cancelled'
       and exists (
           select 1
           from public.driver_profiles d
           where d.id = (select auth.uid())
           and d.verification_status = 'approved'
       ) then
        return new;
    end if;

    -- Motorista aceita uma viagem disponível
    if old.status = 'requested'
       and old.driver_id is null
       and new.status = 'accepted'
       and new.driver_id = (select auth.uid())
       and exists (
           select 1
           from public.driver_profiles d
           where d.id = (select auth.uid())
           and d.verification_status = 'approved'
       ) then
        return new;
    end if;

    -- Motorista inicia uma viagem aceite
    if old.status = 'accepted'
       and old.driver_id = (select auth.uid())
       and new.driver_id = old.driver_id
       and new.status = 'in_progress' then
        return new;
    end if;

    -- Motorista conclui uma viagem em andamento
    if old.status = 'in_progress'
       and old.driver_id = (select auth.uid())
       and new.driver_id = old.driver_id
       and new.status = 'completed' then
        return new;
    end if;

    raise exception 'Transição de viagem não autorizada.';
end;
$$;

-- ==========================================
-- FIM
-- ==========================================
