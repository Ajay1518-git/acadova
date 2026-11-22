-- ACADOVA database schema. Paste this whole file in Supabase -> SQL Editor -> Run.
-- Safe to run more than once.

-- 1. PROFILES -------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

-- 2. COURSES (academic = timetable courses with slots, manual = Lecture Log courses)
create table if not exists public.courses (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  kind text not null check (kind in ('academic', 'manual')),
  code text not null default '',
  name text not null,
  slots text[] not null default '{}',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- 3. LECTURE TOPICS ---------------------------------------------------------
create table if not exists public.lecture_topics (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  course_id text,
  course text not null default '',
  code text not null default '',
  topic text not null,
  date date,
  status text not null default 'Pending' check (status in ('Pending', 'Completed')),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- 4. OLD TIMETABLE (kept for compatibility) -----------------------------------
create table if not exists public.timetables (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  schedule_data jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists lecture_topics_course_idx on public.lecture_topics (user_id, course_id);

-- 5. ROW LEVEL SECURITY: every user can touch ONLY their own rows -----------
alter table public.profiles enable row level security;

drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;

create policy profiles_select_own on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

do $$
declare t text;
begin
  foreach t in array array['courses', 'lecture_topics', 'timetables'] loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists %I on public.%I', t || '_select_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_update_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete_own', t);

    execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t || '_select_own', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t || '_insert_own', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t || '_update_own', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t || '_delete_own', t);
  end loop;
end $$;

-- 6. API ACCESS: logged-in users only, never anonymous visitors --------------
grant select, insert, update, delete on public.profiles, public.courses,
  public.lecture_topics, public.timetables to authenticated;

-- 7. Auto-create a profile when someone signs up --------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles for accounts that were created before this script ran
insert into public.profiles (id, full_name)
select id, raw_user_meta_data ->> 'full_name' from auth.users
on conflict (id) do nothing;
