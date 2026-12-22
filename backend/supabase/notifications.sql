-- ==========================================
-- NÔDJUNTA MOBILIDADE
-- SISTEMA DE NOTIFICAÇÕES
-- ==========================================

create table if not exists public.notifications (
    id uuid primary key default gen_random_uuid(),

    user_id uuid not null
        references public.profiles(id)
        on delete cascade,

    trip_id uuid
        references public.trips(id)
        on delete set null,

    title text not null,
    message text not null,

    type text not null default 'general'
        check (type in (
            'general',
            'trip_requested',
            'trip_accepted',
            'trip_started',
            'trip_completed',
            'trip_cancelled',
            'payment'
        )),

    is_read boolean not null default false,

    created_at timestamptz not null default now()
);

-- Índice para consultar notificações de cada utilizador
create index if not exists
notifications_user_created_idx
on public.notifications (user_id, created_at desc);

-- Ativar segurança RLS
alter table public.notifications
enable row level security;

-- Remover políticas anteriores, se existirem
drop policy if exists
"Users can view own notifications"
on public.notifications;

drop policy if exists
"Users can update own notifications"
on public.notifications;

-- Cada utilizador só pode consultar as suas notificações
create policy "Users can view own notifications"
on public.notifications
for select
to authenticated
using (user_id = (select auth.uid()));

-- Cada utilizador só pode atualizar as suas notificações
create policy "Users can update own notifications"
on public.notifications
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Permitir consultar notificações
grant select
on public.notifications
to authenticated;

-- Permitir atualizar apenas o estado de leitura
revoke update
on public.notifications
from authenticated;

grant update (is_read)
on public.notifications
to authenticated;

-- Não permitir inserções ou eliminações diretamente
-- pelo utilizador autenticado.

-- ==========================================
-- FIM DO SISTEMA DE NOTIFICAÇÕES
-- ==========================================
