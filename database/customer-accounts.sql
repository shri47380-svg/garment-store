alter table public.enquiries
  add column if not exists customer_id uuid references auth.users(id) on delete set null;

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

grant insert (customer_id) on public.enquiries to authenticated;
