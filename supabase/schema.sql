create extension if not exists pgcrypto;
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(), code text unique, name text not null, name_en text,
 price integer not null check(price>=0), size text not null,
 category text not null check(category in('hoodies','jackets','tees','bottoms')),
 rarity text not null check(rarity in('archive_rare','grade_a','metal_merch')),
 status text not null default 'available' check(status in('available','reserved','sold','archived')),
 image_url text, gallery text[] not null default '{}', notes text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.reservations(
 id uuid primary key default gen_random_uuid(), reference text unique default('VD-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))),
 customer_name text not null, phone text not null, governorate text not null, address text,
 items jsonb not null, total_iqd integer not null check(total_iqd>=0),
 status text not null default 'pending' check(status in('pending','confirmed','completed','cancelled')), created_at timestamptz not null default now()
);
create table if not exists public.store_settings(id integer primary key default 1 check(id=1),next_drop_at timestamptz,drop_name text not null default 'AFTER DARK',updated_at timestamptz not null default now());
insert into public.store_settings(id) values(1) on conflict(id) do nothing;
create sequence if not exists public.volden_product_seq start 1;
create or replace function public.set_volden_product_code() returns trigger language plpgsql as $$
begin if new.code is null or new.code='' then new.code:='VD-'||lpad(nextval('public.volden_product_seq')::text,3,'0'); end if; new.updated_at:=now(); return new; end; $$;
drop trigger if exists trg_volden_product_code on public.products;
create trigger trg_volden_product_code before insert or update on public.products for each row execute function public.set_volden_product_code();
alter table public.products enable row level security; alter table public.reservations enable row level security; alter table public.store_settings enable row level security;
create policy "Public can view products" on public.products for select to anon,authenticated using(true);
create policy "Admins insert products" on public.products for insert to authenticated with check((select auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Admins update products" on public.products for update to authenticated using((select auth.jwt()->'app_metadata'->>'role')='admin') with check((select auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Admins delete products" on public.products for delete to authenticated using((select auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Visitors can create reservation requests" on public.reservations for insert to anon,authenticated with check(length(customer_name) between 2 and 100 and length(phone) between 8 and 30 and length(governorate) between 2 and 80 and jsonb_typeof(items)='array' and jsonb_array_length(items) between 1 and 10);
create policy "Admins can read reservations" on public.reservations for select to authenticated using((select auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Admins can update reservations" on public.reservations for update to authenticated using((select auth.jwt()->'app_metadata'->>'role')='admin') with check((select auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Public can read store settings" on public.store_settings for select to anon,authenticated using(true);
create policy "Admins can update store settings" on public.store_settings for update to authenticated using((select auth.jwt()->'app_metadata'->>'role')='admin') with check((select auth.jwt()->'app_metadata'->>'role')='admin');
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('volden-products','volden-products',true,10485760,array['image/jpeg','image/png','image/webp','image/avif']) on conflict(id) do nothing;
create policy "Public can view VOLDEN product images" on storage.objects for select to anon,authenticated using(bucket_id='volden-products');
create policy "Admins upload VOLDEN product images" on storage.objects for insert to authenticated with check(bucket_id='volden-products' and (select auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Admins update VOLDEN product images" on storage.objects for update to authenticated using(bucket_id='volden-products' and (select auth.jwt()->'app_metadata'->>'role')='admin') with check(bucket_id='volden-products' and (select auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Admins delete VOLDEN product images" on storage.objects for delete to authenticated using(bucket_id='volden-products' and (select auth.jwt()->'app_metadata'->>'role')='admin');
grant usage on schema public to anon,authenticated;
grant select on public.products to anon,authenticated; grant insert,update,delete on public.products to authenticated;
grant insert on public.reservations to anon,authenticated; grant select,update on public.reservations to authenticated;
grant select on public.store_settings to anon,authenticated; grant update on public.store_settings to authenticated;
grant select on storage.objects to anon,authenticated; grant insert,update,delete on storage.objects to authenticated;
