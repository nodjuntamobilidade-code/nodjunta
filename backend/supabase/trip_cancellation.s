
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
-- FIM DA VALIDAÇÃO
-- ==========================================
