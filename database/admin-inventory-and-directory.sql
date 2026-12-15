-- Apply once to an existing Aurelia project after schema.sql.
create table if not exists public.product_inventory (
  product_id text not null references public.products(id) on delete cascade,
  size text not null check (char_length(size) between 1 and 40),
  color text not null check (char_length(color) between 1 and 60),
  quantity integer not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now(),
  primary key (product_id, size, color)
);

alter table public.product_inventory enable row level security;

drop policy if exists "Admins manage product inventory" on public.product_inventory;
create policy "Admins manage product inventory"
on public.product_inventory for all to authenticated
using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.product_inventory to authenticated;

create or replace function public.admin_save_product_inventory(p_product_id text, p_variants jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception using errcode = '42501', message = 'Admin access required.';
  end if;
  if p_variants is null or jsonb_typeof(p_variants) <> 'array' then
    raise exception using errcode = '22023', message = 'Inventory variants must be an array.';
  end if;
  if exists (
    select 1
    from jsonb_to_recordset(p_variants) as variant(size text, color text, quantity integer)
    where variant.size is null
      or char_length(variant.size) not between 1 and 40
      or variant.color is null
      or char_length(variant.color) not between 1 and 60
      or variant.quantity is null
      or variant.quantity < 0
  ) then
    raise exception using errcode = '22023', message = 'Inventory sizes, colours, and quantities are invalid.';
  end if;
  if exists (
    select variant.size, variant.color
    from jsonb_to_recordset(p_variants) as variant(size text, color text, quantity integer)
    group by variant.size, variant.color
    having count(*) > 1
  ) then
    raise exception using errcode = '22023', message = 'Inventory variants must be unique.';
  end if;

  delete from public.product_inventory where product_id = p_product_id;
  insert into public.product_inventory (product_id, size, color, quantity, updated_at)
  select p_product_id, variant.size, variant.color, variant.quantity, now()
  from jsonb_to_recordset(p_variants) as variant(size text, color text, quantity integer);
end;
$$;

revoke all on function public.admin_save_product_inventory(text, jsonb) from public;
grant execute on function public.admin_save_product_inventory(text, jsonb) to authenticated;

create or replace function public.admin_customer_directory()
returns table (
  user_id uuid,
  email text,
  created_at timestamptz,
  last_sign_in_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception using errcode = '42501', message = 'Admin access required.';
  end if;

  return query
  select users.id, users.email, users.created_at, users.last_sign_in_at
  from auth.users as users
  order by users.created_at desc;
end;
$$;

revoke all on function public.admin_customer_directory() from public;
grant execute on function public.admin_customer_directory() to authenticated;
