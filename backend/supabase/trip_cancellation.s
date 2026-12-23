
-- ==========================================
-- NÔDJUNTA MOBILIDADE
-- SEGURANÇA DO CANCELAMENTO DE VIAGENS
-- ==========================================

-- 1. Permitir ao passageiro cancelar a sua
-- própria viagem quando solicitada ou aceite.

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
);

-- 2. Permitir ao motorista cancelar apenas
-- uma viagem aceite que lhe esteja atribuída.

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

-- 3. Autorizar atualização da coluna status.
-- A coluna driver_id continua protegida pelas regras existentes.

grant update (status)
on public.trips
to authenticated;

-- ==========================================
-- FIM
-- ==========================================
