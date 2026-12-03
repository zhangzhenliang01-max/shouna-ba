-- 在 Supabase 控制台 → SQL Editor 里整段执行一次即可
create table if not exists public.rooms (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  image text,
  note text,
  created_at timestamptz not null default now()
);

-- 已执行过旧版建表语句的，补一列即可
alter table public.rooms add column if not exists note text;

create table if not exists public.items (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  name text not null,
  location text not null default '',
  expiry date,
  image text,
  note text,
  favorite boolean not null default false,
  special boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nickname text not null default '收纳达人',
  gender text not null default '',
  bio text not null default '',
  avatar text,
  warn_days int not null default 7
);

create index if not exists items_user_idx on public.items(user_id);
create index if not exists rooms_user_idx on public.rooms(user_id);

alter table public.rooms enable row level security;
alter table public.items enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "own rooms" on public.rooms;
drop policy if exists "own items" on public.items;
drop policy if exists "own profile" on public.profiles;

create policy "own rooms" on public.rooms for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own items" on public.items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own profile" on public.profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 新版 Supabase 默认不给数据表授权，需要显式授权给登录用户（行级权限仍然保证只能看到自己的数据）
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.rooms to authenticated;
grant select, insert, update, delete on public.items to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
