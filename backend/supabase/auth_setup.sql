
-- ==========================================
-- NÔDJUNTA MOBILIDADE
-- AUTHENTICATION SETUP
-- ==========================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    user_role text;
begin
    -- Aceitar apenas passageiros ou motoristas
    user_role := case
        when new.raw_user_meta_data ->> 'role' = 'driver'
        then 'driver'
        else 'passenger'
    end;

    -- Criar perfil do utilizador
    insert into public.profiles (
        id,
        full_name,
        phone,
        role
    )
    values (
        new.id,
        coalesce(
            new.raw_user_meta_data ->> 'full_name',
            'Utilizador'
        ),
        new.raw_user_meta_data ->> 'phone',
        user_role
    );

    -- Criar perfil do motorista
    if user_role = 'driver' then
        insert into public.driver_profiles (
            id,
            license_number,
            verification_status
        )
        values (
            new.id,
            new.raw_user_meta_data ->> 'license_number',
            'pending'
        );
    end if;

    return new;
end;
$$;

-- Garantir que o trigger está ativo
drop trigger if exists on_auth_user_created
on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

-- ==========================================
-- FIM DA CONFIGURAÇÃO
-- ==========================================
