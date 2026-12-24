CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  user_id UUID NOT NULL
    REFERENCES public.profiles(id)
    ON DELETE CASCADE,

  trip_id UUID
    REFERENCES public.trips(id)
    ON DELETE CASCADE,

  title TEXT NOT NULL,
  body TEXT NOT NULL,

  is_read BOOLEAN NOT NULL DEFAULT false,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notifications_user_id_idx
ON public.notifications(user_id);

CREATE INDEX IF NOT EXISTS notifications_created_at_idx
ON public.notifications(created_at DESC);

ALTER TABLE public.notifications
ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own notifications"
ON public.notifications;

CREATE POLICY "Users read own notifications"
ON public.notifications
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
