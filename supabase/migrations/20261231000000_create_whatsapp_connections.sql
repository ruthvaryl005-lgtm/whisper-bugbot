create table if not exists public.whatsapp_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'disconnected'
    check (status in ('disconnected', 'pairing', 'connected', 'reconnecting', 'logged_out', 'error')),
  phone_masked text,
  display_name text,
  last_connected_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create index if not exists whatsapp_connections_user_id_idx
  on public.whatsapp_connections(user_id);

alter table public.whatsapp_connections enable row level security;

revoke insert, update, delete on public.whatsapp_connections from anon, authenticated;
grant select on public.whatsapp_connections to authenticated;

drop policy if exists "Users can view their own WhatsApp connection"
  on public.whatsapp_connections;
create policy "Users can view their own WhatsApp connection"
  on public.whatsapp_connections
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

comment on table public.whatsapp_connections is
  'Safe connection metadata only. WhatsApp auth credentials must never be stored in this table.';
