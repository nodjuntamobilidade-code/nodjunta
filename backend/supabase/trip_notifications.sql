-- ==========================================
-- NÔDJUNTA MOBILIDADE
-- NOTIFICAÇÕES AUTOMÁTICAS DAS VIAGENS
-- ==========================================

create or replace function public.notify_trip_events()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin

    -- 1. NOVA VIAGEM: avisar motoristas aprovados
    if tg_op = 'INSERT' then

        insert into public.notifications (
            user_id,
            trip_id,
            title,
            message,
            type
        )
        select
            d.id,
            new.id,
            'Nova viagem disponível',
            'Existe uma nova solicitação de viagem disponível.',
            'trip_requested'
        from public.driver_profiles d
        where d.verification_status = 'approved';

        return new;
    end if;

    -- 2. VIAGEM ACEITE: avisar passageiro
    if old.status is distinct from new.status
       and new.status = 'accepted' then

        insert into public.notifications (
            user_id,
            trip_id,
            title,
            message,
            type
        )
        values (
            new.passenger_id,
            new.id,
            'Viagem aceite',
            'Um motorista aceitou a tua viagem.',
            'trip_accepted'
        );

    end if;

    -- 3. VIAGEM INICIADA: avisar passageiro
    if old.status is distinct from new.status
       and new.status = 'in_progress' then

        insert into public.notifications (
            user_id,
            trip_id,
            title,
            message,
            type
        )
        values (
            new.passenger_id,
            new.id,
            'Viagem iniciada',
            'A tua viagem já começou.',
            'trip_started'
        );

    end if;

    -- 4. VIAGEM CONCLUÍDA: avisar passageiro
    if old.status is distinct from new.status
       and new.status = 'completed' then

        insert into public.notifications (
            user_id,
            trip_id,
            title,
            message,
            type
        )
        values (
            new.passenger_id,
            new.id,
            'Viagem concluída',
            'A tua viagem foi concluída.',
            'trip_completed'
        );

    end if;

    -- 5. VIAGEM CANCELADA: avisar passageiro
    if old.status is distinct from new.status
       and new.status = 'cancelled' then

        insert into public.notifications (
            user_id,
            trip_id,
            title,
            message,
            type
        )
        values (
            new.passenger_id,
            new.id,
            'Viagem cancelada',
            'A tua viagem foi cancelada.',
            'trip_cancelled'
        );

    end if;

    return new;
end;
$$;

drop trigger if exists trip_notifications_trigger
on public.trips;

create trigger trip_notifications_trigger
after insert or update of status
on public.trips
for each row
execute function public.notify_trip_events();

-- ==========================================
-- FIM
-- ==========================================
