-- شغّل الملف ده كله في Supabase > SQL Editor > New query > Run
-- 1) غيّر الإيميل ده لإيميلك (هو اللي هتدخل بيه لوحة الإدارة)
create table if not exists public.admins(email text primary key);
alter table public.admins enable row level security;
insert into public.admins(email) values ('abdulla7deabs@gmail.com') on conflict do nothing;

create table if not exists public.docs(
  coll text not null, id text not null, data jsonb not null default '{}'::jsonb,
  primary key (coll, id));
alter table public.docs enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admins where email = (auth.jwt() ->> 'email'))
$$;
grant execute on function public.is_admin() to anon, authenticated;

create policy read_public on public.docs for select
  using (coll in ('products','settings','news'));
create policy read_orders on public.docs for select
  using (coll = 'orders' and (public.is_admin() or id = auth.uid()::text));
create policy write_admin on public.docs for all
  using (public.is_admin()) with check (public.is_admin());
create policy orders_insert on public.docs for insert
  with check (coll = 'orders' and id = auth.uid()::text);
create policy orders_update on public.docs for update
  using (coll = 'orders' and id = auth.uid()::text)
  with check (coll = 'orders' and id = auth.uid()::text);

alter publication supabase_realtime add table public.docs;

insert into storage.buckets(id, name, public) values ('products','products',true) on conflict do nothing;
create policy products_read on storage.objects for select using (bucket_id = 'products');
create policy products_admin_upload on storage.objects for insert
  with check (bucket_id = 'products' and public.is_admin());
