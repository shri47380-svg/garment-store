create table if not exists public.admin_bootstrap_claims (
  id integer primary key check (id = 1),
  claimed_at timestamptz not null default now()
);

alter table public.admin_bootstrap_claims enable row level security;

revoke all on public.admin_bootstrap_claims from anon, authenticated;
grant select, insert, delete on public.admin_bootstrap_claims to service_role;
