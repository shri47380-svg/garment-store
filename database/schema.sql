create table if not exists public.categories (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  name text not null check (char_length(name) between 1 and 80),
  tagline text not null default '',
  description text not null default '',
  image_url text,
  sort_order integer not null default 0
);

create table if not exists public.products (
  id text primary key check (id ~ '^[a-z0-9-]{2,80}$'),
  category_id text not null references public.categories(id) on update cascade,
  name text not null check (char_length(name) between 1 and 160),
  description text not null default '' check (char_length(description) <= 5000),
  fabric text not null default '' check (char_length(fabric) <= 200),
  price integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price is null or compare_at_price >= price),
  badge text check (badge is null or badge in ('New', 'Bestseller', 'Limited')),
  featured boolean not null default false,
  sizes jsonb not null default '[]'::jsonb check (jsonb_typeof(sizes) = 'array'),
  colors jsonb not null default '[]'::jsonb check (jsonb_typeof(colors) = 'array'),
  image_urls jsonb not null default '[]'::jsonb check (jsonb_typeof(image_urls) = 'array'),
  published boolean not null default false,
  is_sample boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_inventory (
  product_id text not null references public.products(id) on delete cascade,
  size text not null check (char_length(size) between 1 and 40),
  color text not null check (char_length(color) between 1 and 60),
  quantity integer not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now(),
  primary key (product_id, size, color)
);

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role = 'admin'),
  created_at timestamptz not null default now()
);

create table if not exists public.admin_bootstrap_claims (
  id integer primary key check (id = 1),
  claimed_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (char_length(reference) between 6 and 32),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254),
  customer_id uuid references auth.users(id) on delete set null,
  phone text check (phone is null or char_length(phone) <= 32),
  contact_method text not null check (contact_method in ('Email', 'Phone', 'WhatsApp')),
  product_id text not null,
  product_name text not null check (char_length(product_name) between 1 and 160),
  category_id text not null,
  size text not null check (char_length(size) between 1 and 40),
  colour text check (colour is null or char_length(colour) <= 60),
  quantity integer not null check (quantity between 1 and 20),
  message text not null check (char_length(message) between 10 and 3000),
  status text not null default 'new' check (status in ('new', 'in_progress', 'responded', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.enquiries
  add column if not exists customer_id uuid references auth.users(id) on delete set null;

insert into public.categories (id, name, tagline, description, sort_order)
values
  ('men', 'Men', 'Relaxed tailoring & everyday essentials', 'Breathable linens, soft knits and easy trousers built for warm, unhurried days.', 1),
  ('women', 'Women', 'Considered silhouettes, day to night', 'Fluid dresses, refined separates and co-ords made to move with you.', 2),
  ('kids', 'Kids', 'Playful, sturdy & kind on skin', 'Organic cottons and comfy sets designed for climbing, twirling and everything in between.', 3),
  ('ethnic', 'Ethnic', 'Handcrafted Indian heirlooms', 'Handblock prints, Banarasi weaves and embroidered occasion wear, made by artisans.', 4)
on conflict (id) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  description = excluded.description,
  sort_order = excluded.sort_order;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.user_roles enable row level security;
alter table public.admin_bootstrap_claims enable row level security;
alter table public.enquiries enable row level security;
alter table public.product_inventory enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
on public.categories for select to anon, authenticated
using (true);

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
on public.categories for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
on public.products for select to anon, authenticated
using (published);

drop policy if exists "Admins can read all products" on public.products;
create policy "Admins can read all products"
on public.products for select to authenticated
using (public.is_admin());

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
on public.products for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage product inventory" on public.product_inventory;
create policy "Admins manage product inventory"
on public.product_inventory for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users can read their own role" on public.user_roles;
create policy "Users can read their own role"
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Public can submit enquiries" on public.enquiries;
drop policy if exists "Visitors can submit enquiries" on public.enquiries;
create policy "Visitors can submit enquiries"
on public.enquiries for insert to anon
with check (status = 'new' and customer_id is null);

drop policy if exists "Customers can submit enquiries" on public.enquiries;
create policy "Customers can submit enquiries"
on public.enquiries for insert to authenticated
with check (status = 'new' and customer_id = (select auth.uid()));

drop policy if exists "Customers read own enquiries" on public.enquiries;
create policy "Customers read own enquiries"
on public.enquiries for select to authenticated
using (customer_id = (select auth.uid()));

drop policy if exists "Admins read enquiries" on public.enquiries;
create policy "Admins read enquiries"
on public.enquiries for select to authenticated
using (public.is_admin());

drop policy if exists "Admins update enquiries" on public.enquiries;
create policy "Admins update enquiries"
on public.enquiries for update to authenticated
using (public.is_admin()) with check (public.is_admin());

grant select on public.categories, public.products to anon, authenticated;
grant insert (reference, name, email, phone, contact_method, product_id, product_name, category_id, size, colour, quantity, message)
on public.enquiries to anon, authenticated;
grant insert (customer_id) on public.enquiries to authenticated;
grant select, insert, update, delete on public.categories, public.products to authenticated;
grant select, insert, update, delete on public.product_inventory to authenticated;
grant select, update on public.enquiries to authenticated;
grant select on public.user_roles to authenticated;
revoke all on public.admin_bootstrap_claims from anon, authenticated;
grant select, insert, delete on public.admin_bootstrap_claims to service_role;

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
