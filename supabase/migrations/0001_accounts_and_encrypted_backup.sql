-- Libo: accounts, Libo+ status and end-to-end encrypted backups.
-- Run once in Supabase → SQL Editor (or `supabase db push`).
-- The server never receives readable notes: `backups.ciphertext` is sealed on the phone
-- with a key that is itself stored here only wrapped by the user's recovery code.

-- ── profiles: one row per account, created automatically on sign-up ─────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- Libo+ status, written only by the server (RevenueCat webhook), never by the app
  plus_active boolean not null default false,
  plus_product text,
  plus_expires_at timestamptz
);

alter table public.profiles enable row level security;

create policy "Read own profile" on public.profiles
  for select using (auth.uid() = id);
-- no insert/update/delete policies: the app can't grant itself Libo+

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── vaults: the user's data key, wrapped by their recovery code ──────────────────
create table if not exists public.vaults (
  user_id uuid primary key references auth.users (id) on delete cascade,
  wrapped_key text not null,
  wrap_nonce text not null,
  salt text not null,
  version smallint not null default 1,
  created_at timestamptz not null default now()
);

alter table public.vaults enable row level security;

create policy "Own vault: read" on public.vaults
  for select using (auth.uid() = user_id);
create policy "Own vault: create" on public.vaults
  for insert with check (auth.uid() = user_id);
create policy "Own vault: replace" on public.vaults
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── backups: one sealed snapshot of the wall per account, replaced each time ─────
create table if not exists public.backups (
  user_id uuid primary key references auth.users (id) on delete cascade,
  ciphertext text not null,
  nonce text not null,
  version smallint not null default 1,
  size_bytes integer not null default 0 check (size_bytes <= 20000000),
  updated_at timestamptz not null default now()
);

alter table public.backups enable row level security;

create policy "Own backup: read" on public.backups
  for select using (auth.uid() = user_id);
create policy "Own backup: create" on public.backups
  for insert with check (auth.uid() = user_id);
create policy "Own backup: replace" on public.backups
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own backup: delete" on public.backups
  for delete using (auth.uid() = user_id);

-- ── delete_my_account: required by Google Play and the App Store ─────────────────
-- Deletes the signed-in user; profiles, vaults and backups go with it (on delete cascade).
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
