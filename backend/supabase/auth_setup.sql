-- ==========================================
-- NÔDJUNTA MOBILIDADE
-- REGISTO AUTOMÁTICO DE UTILIZADORES
-- ==========================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    selected_role text;
    selected_license text;
begin

    -- Aceitar apenas passageiro ou motorista
    selected_role :=
        coalesce(new.raw_user_meta_data ->> 'role', 'passenger');

    if selected_role not in ('passenger', 'driver') then
        selected_role := 'passenger';
    end if;

    selected_license :=
        nullif(
            trim(new.raw_user_meta_data ->> 'license_number'),
            ''
        );

    -- Exigir carta de condução aos motoristas
    if selected_role = 'driver'
       and selected_license is null then
        raise exception
            'O número da carta de condução é obrigatório.';
    end if;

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
            nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
            'Utilizador'
        ),
        nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
        selected_role
    );

    -- Criar perfil do motorista
    if selected_role = 'driver' then

        insert into public.driver_profiles (
            id,
            license_number,
            verification_status
        )
        values (
            new.id,
            selected_license,
            'pending'
        );

    end if;

    return new;
end;
$$;

-- Recriar o trigger de registo
drop trigger if exists on_auth_user_created
on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

-- ==========================================
-- FIM
-- ==========================================
