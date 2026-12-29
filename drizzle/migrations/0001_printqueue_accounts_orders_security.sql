create type public.app_role as enum ('admin', 'client');
create type public.print_order_status as enum ('waiting', 'processing', 'completed', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default 'Pelanggan',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update (display_name) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create index user_roles_user_id_idx on public.user_roles (user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users and admins can view account profiles"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Users and admins can update display names"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Users and admins can view account roles"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.set_printqueue_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.sync_printqueue_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  safe_name text;
begin
  safe_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Pelanggan'
  );
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, safe_name)
  on conflict (id) do update set email = excluded.email;
  insert into public.user_roles (user_id, role)
  values (new.id, 'client')
  on conflict (user_id, role) do nothing;
  return new;
end;
$$;
revoke execute on function public.sync_printqueue_auth_user() from public, anon, authenticated;
create trigger on_printqueue_auth_user_created
  after insert on auth.users
  for each row execute function public.sync_printqueue_auth_user();
create trigger on_printqueue_auth_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.sync_printqueue_auth_user();
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_printqueue_updated_at();

create table public.print_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  service_id uuid not null references public.print_services(id) on delete restrict,
  service_name text not null,
  service_unit text not null,
  unit_price integer not null default 0 check (unit_price >= 0),
  quantity integer not null default 1 check (quantity between 1 and 5000),
  copies integer not null default 1 check (copies between 1 and 500),
  paper_type text not null default 'HVS 70 gsm',
  notes text not null default '',
  total_price bigint generated always as (unit_price::bigint * quantity::bigint * copies::bigint) stored,
  status public.print_order_status not null default 'waiting',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.print_orders to authenticated;
grant all on public.print_orders to service_role;
alter table public.print_orders enable row level security;
create index print_orders_customer_created_idx on public.print_orders (customer_id, created_at desc, id desc);
create index print_orders_status_created_idx on public.print_orders (status, created_at desc, id desc);

create policy "Customers and admins can view print orders"
  on public.print_orders for select to authenticated
  using (customer_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Customers can create their own print orders"
  on public.print_orders for insert to authenticated
  with check (customer_id = (select auth.uid()));
create policy "Admins can update print orders"
  on public.print_orders for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.prepare_printqueue_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  selected_service public.print_services%rowtype;
begin
  select * into selected_service
  from public.print_services
  where id = new.service_id and is_active = true;
  if not found then
    raise exception 'Layanan cetak tidak tersedia';
  end if;
  new.service_name := selected_service.name;
  new.service_unit := selected_service.unit;
  new.unit_price := selected_service.unit_price;
  new.status := 'waiting';
  return new;
end;
$$;
revoke execute on function public.prepare_printqueue_order() from public, anon, authenticated;
create trigger prepare_printqueue_order_before_insert
  before insert on public.print_orders
  for each row execute function public.prepare_printqueue_order();
create trigger print_orders_updated_at
  before update on public.print_orders
  for each row execute function public.set_printqueue_updated_at();

create policy "Admins can view active and inactive print services"
  on public.print_services for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can create print services"
  on public.print_services for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update print services"
  on public.print_services for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete print services"
  on public.print_services for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
grant insert, update, delete on public.print_services to authenticated;
grant all on public.print_services to service_role;