
-- Permitir que administradores alterem o estado dos utilizadores
GRANT UPDATE (is_active)
ON public.profiles
TO authenticated;

DROP POLICY IF EXISTS "Admins can update user status"
ON public.profiles;

CREATE POLICY "Admins can update user status"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
    (SELECT public.is_admin())
    AND role <> 'admin'
)
WITH CHECK (
    (SELECT public.is_admin())
    AND role <> 'admin'
);

-- Permitir que administradores registem as suas próprias ações
GRANT INSERT ON public.admin_logs TO authenticated;

DROP POLICY IF EXISTS "Admins can insert admin logs"
ON public.admin_logs;

CREATE POLICY "Admins can insert admin logs"
ON public.admin_logs
FOR INSERT
TO authenticated
WITH CHECK (
    admin_id = (SELECT auth.uid())
    AND (SELECT public.is_admin())
);
