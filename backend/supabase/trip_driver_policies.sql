-- ==========================================
-- NÔDJUNTA MOBILIDADE
-- SEGURANÇA DAS VIAGENS DOS MOTORISTAS
-- ==========================================

-- 1. Remover política anterior, caso exista
drop policy if exists
"Approved drivers can update assigned trips"
on public.trips;

-- 2. Permitir atualizações apenas a motoristas aprovados
create policy "Approved drivers can update assigned trips"
on public.trips
for update
to authenticated
using (
    exists (
        select 1
        from public.driver_profiles d
        where d.id = (select auth.uid())
        and d.verification_status = 'approved'
    )
    and (
        driver_id = (select auth.uid())
        or (
            status = 'requested'
            and driver_id is null
        )
    )
)
with check (
    driver_id = (select auth.uid())
    and exists (
        select 1
        from public.driver_profiles d
        where d.id = (select auth.uid())
        and d.verification_status = 'approved'
    )
);

-- 3. Restringir as colunas que os motoristas podem atualizar
revoke update on public.trips from authenticated;

grant update (driver_id, status)
on public.trips
to authenticated;

-- 4. Validar as transições dos estados das viagens
create or replace function public.validate_driver_trip_update()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin

    -- Aceitar uma viagem disponível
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

    -- Iniciar uma viagem aceite
    if old.status = 'accepted'
       and old.driver_id = (select auth.uid())
       and new.driver_id = old.driver_id
       and new.status = 'in_progress' then
        return new;
    end if;

    -- Concluir uma viagem em andamento
    if old.status = 'in_progress'
       and old.driver_id = (select auth.uid())
       and new.driver_id = old.driver_id
       and new.status = 'completed' then
        return new;
    end if;

    raise exception 'Transição de viagem não autorizada.';
end;
$$;

-- 5. Criar trigger de validação
drop trigger if exists validate_driver_trip_update_trigger
on public.trips;

create trigger validate_driver_trip_update_trigger
before update of driver_id, status
on public.trips
for each row
execute function public.validate_driver_trip_update();

-- ==========================================
-- FIM
-- ==========================================
