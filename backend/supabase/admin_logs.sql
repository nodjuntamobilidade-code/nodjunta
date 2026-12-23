CREATE TABLE IF NOT EXISTS public.admin_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES public.profiles(id),
    action TEXT NOT NULL,
    target_user_id UUID REFERENCES public.profiles(id),
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_logs_admin_id
ON public.admin_logs(admin_id);

CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at
ON public.admin_logs(created_at DESC);

ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view admin logs"
ON public.admin_logs;

CREATE POLICY "Admins can view admin logs"
ON public.admin_logs
FOR SELECT
TO authenticated
USING (
    (SELECT public.is_admin())
);
