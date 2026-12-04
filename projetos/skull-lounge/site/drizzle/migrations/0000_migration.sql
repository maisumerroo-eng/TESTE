create type public.app_role as enum ('admin', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "users read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  cpf text not null,
  ticket_type text not null check (ticket_type in ('entrada_masculino','entrada_feminino','lounge')),
  quantity int not null default 1 check (quantity between 1 and 10),
  amount_cents int not null,
  payment_method text not null check (payment_method in ('credito','debito','pix')),
  status text not null default 'pending' check (status in ('pending','paid','cancelled')),
  qr_token uuid not null default gen_random_uuid() unique,
  external_payment_id text,
  paid_at timestamptz,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
grant all on public.orders to service_role;
grant select, update on public.orders to authenticated;
alter table public.orders enable row level security;
create policy "admins read orders" on public.orders for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admins update orders" on public.orders for update to authenticated using (public.has_role(auth.uid(),'admin'));