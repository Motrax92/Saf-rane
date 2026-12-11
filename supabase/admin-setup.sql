create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
on public.profiles for select to authenticated
using (user_id = (select auth.uid()));

create or replace function public.is_safrane_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_safrane_admin() from public, anon;
grant execute on function public.is_safrane_admin() to authenticated;

create or replace function public.handle_new_safrane_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_safrane_auth_user_created on auth.users;
create trigger on_safrane_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_safrane_user();

insert into public.profiles (user_id, role)
select id, 'customer'
from auth.users
on conflict (user_id) do nothing;

do $$
begin
  if not exists (
    select 1 from auth.users where lower(email) = lower('admin@safrane.com')
  ) then
    raise exception 'Le compte admin@safrane.com est introuvable dans Authentication > Users.';
  end if;
end;
$$;

insert into public.profiles (user_id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('admin@safrane.com')
on conflict (user_id) do update set role = 'admin';

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price integer not null check (price >= 0),
  description text not null default '',
  image text not null default '',
  tag text not null default '',
  stock integer check (stock is null or stock >= 0),
  sort_order integer not null default 100,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists "Products are publicly readable" on public.products;
create policy "Products are publicly readable"
on public.products for select to anon, authenticated
using (true);

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
on public.products for all to authenticated
using (public.is_safrane_admin())
with check (public.is_safrane_admin());

insert into public.products
  (id, name, category, price, description, image, tag, stock, sort_order)
values
  ('p1', 'Lait douceur', 'Lait pour le corps', 6500, 'Hydratation & confort',
   'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=720&q=82', 'Le favori', null, 1),
  ('p2', 'Savon aux plantes', 'Savon', 2500, 'Nettoie tout en douceur',
   'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=720&q=82', 'Naturel', null, 2),
  ('p3', 'Masque éclat', 'Masque', 5000, 'Un teint frais & lumineux',
   'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=720&q=82', 'Rituel éclat', null, 3),
  ('p4', 'Lait velours', 'Lait pour le corps', 7500, 'Le geste douceur du quotidien',
   'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=720&q=82', 'Nouveau', null, 4),
  ('p5', 'Savon douceur', 'Savon', 2000, 'Un moment de soin délicat',
   'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=720&q=82', 'Bientôt de retour', 0, 5),
  ('p6', 'Masque purifiant', 'Masque', 4500, 'Une pause beauté pour la peau',
   'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=720&q=82', 'Soin visage', null, 6)
on conflict (id) do nothing;

create sequence if not exists public.safrane_order_number_seq;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer jsonb not null,
  items jsonb not null,
  total bigint not null check (total >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'preparing', 'shipped', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);
alter table public.orders
  add column if not exists customer_access_hash text;
create index if not exists orders_customer_access_created_idx
  on public.orders (customer_access_hash, created_at desc);

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select, update on public.orders to authenticated;

drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders"
on public.orders for select to authenticated
using (public.is_safrane_admin());

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
on public.orders for update to authenticated
using (public.is_safrane_admin())
with check (public.is_safrane_admin());

drop function if exists public.submit_safrane_order(jsonb, jsonb);

create or replace function public.submit_safrane_order(
  p_customer jsonb,
  p_items jsonb,
  p_access_token text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_item record;
  v_product public.products%rowtype;
  v_quantity integer;
  v_total bigint := 0;
  v_order_items jsonb := '[]'::jsonb;
  v_order_id uuid := gen_random_uuid();
  v_order_code text;
begin
  if p_access_token is not null and p_access_token !~ '^[0-9a-f]{64}$' then
    raise exception 'Jeton de commande invalide.';
  end if;

  if jsonb_typeof(p_customer) is distinct from 'object'
     or length(trim(coalesce(p_customer->>'name', ''))) not between 2 and 120
     or length(trim(coalesce(p_customer->>'phone', ''))) not between 5 and 40
     or length(coalesce(p_customer->>'email', '')) > 254
     or length(coalesce(p_customer->>'address', '')) > 500 then
    raise exception 'Coordonnées client invalides.';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Panier invalide.';
  end if;

  if jsonb_array_length(p_items) < 1
     or jsonb_array_length(p_items) > 30 then
    raise exception 'Panier invalide.';
  end if;

  for v_item in
    select value->>'id' as product_id, value->>'quantity' as quantity
    from jsonb_array_elements(p_items)
    order by value->>'id'
  loop
    if v_item.product_id is null
       or v_item.product_id !~ '^[A-Za-z0-9_-]{1,80}$'
       or v_item.quantity is null
       or v_item.quantity !~ '^[1-9][0-9]{0,2}$' then
      raise exception 'Article de panier invalide.';
    end if;
    v_quantity := v_item.quantity::integer;

    select * into v_product
    from public.products
    where id = v_item.product_id
    for update;

    if not found or (v_product.stock is not null and v_product.stock < v_quantity) then
      raise exception 'Un produit n’est plus disponible en quantité suffisante.';
    end if;

    if v_product.stock is not null then
      update public.products
      set stock = stock - v_quantity
      where id = v_product.id;
    end if;

    v_total := v_total + (v_product.price::bigint * v_quantity);
    v_order_items := v_order_items || jsonb_build_array(jsonb_build_object(
      'id', v_product.id,
      'name', v_product.name,
      'price', v_product.price,
      'quantity', v_quantity
    ));
  end loop;

  v_order_code := 'SF-' || to_char(clock_timestamp(), 'YYYYMMDD') || '-' ||
    nextval('public.safrane_order_number_seq')::text;

  insert into public.orders (id, order_code, customer, items, total, customer_access_hash)
  values (
    v_order_id,
    v_order_code,
    p_customer,
    v_order_items,
    v_total,
    case when p_access_token is null then null
      else encode(extensions.digest(convert_to(lower(p_access_token), 'UTF8'), 'sha256'), 'hex')
    end
  );

  return jsonb_build_object(
    'id', v_order_id,
    'order_code', v_order_code,
    'customer', p_customer,
    'items', v_order_items,
    'total', v_total,
    'status', 'pending',
    'created_at', now()
  );
end;
$$;

revoke all on function public.submit_safrane_order(jsonb, jsonb, text) from public;
grant execute on function public.submit_safrane_order(jsonb, jsonb, text) to anon, authenticated;

create or replace function public.get_safrane_customer_orders(p_access_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_orders jsonb;
begin
  if p_access_token is null or p_access_token !~ '^[0-9a-f]{64}$' then
    raise exception 'Jeton de commande invalide.';
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'order_code', customer_orders.order_code,
        'items', customer_orders.items,
        'total', customer_orders.total,
        'status', customer_orders.status,
        'created_at', customer_orders.created_at
      ) order by customer_orders.created_at desc
    ),
    '[]'::jsonb
  )
  into v_orders
  from (
    select order_code, items, total, status, created_at
    from public.orders
    where customer_access_hash =
      encode(extensions.digest(convert_to(lower(p_access_token), 'UTF8'), 'sha256'), 'hex')
  ) as customer_orders;

  return v_orders;
end;
$$;

revoke all on function public.get_safrane_customer_orders(text) from public;
grant execute on function public.get_safrane_customer_orders(text) to anon, authenticated;

notify pgrst, 'reload schema';
