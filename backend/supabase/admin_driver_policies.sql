-- ==========================================
-- NÔDJUNTA MOBILIDADE
-- PERMISSÕES ADMINISTRATIVAS DOS MOTORISTAS
-- ==========================================

-- 1. Permitir que administradores consultem
-- os perfis de todos os motoristas
drop policy if exists
"Admins can view all driver profiles"
on public.driver_profiles;

create policy "Admins can view all driver profiles"
on public.driver_profiles
for select
to authenticated
using (
    exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
        and p.role = 'admin'
    )
);

-- 2. Permitir que administradores atualizem
-- o estado de verificação dos motoristas
drop policy if exists
"Admins can update driver verification"
on public.driver_profiles;

create policy "Admins can update driver verification"
on public.driver_profiles
for update
to authenticated
using (
    exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
        and p.role = 'admin'
    )
)
with check (
    exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
        and p.role = 'admin'
    )
);

-- 3. Permitir consulta e atualização
grant select on public.driver_profiles to authenticated;

grant update (verification_status)
on public.driver_profiles
to authenticated;

-- ==========================================
-- FIM
-- ==========================================
