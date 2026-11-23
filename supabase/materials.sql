-- ACADOVA course materials in the cloud.
-- Paste this whole file in Supabase -> SQL Editor -> Run. Safe to run more than once.

-- 1. Table with one row per folder / file --------------------------------------
create table if not exists public.course_materials (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  course_id text not null,
  parent_id text,
  type text not null check (type in ('folder', 'file')),
  name text not null,
  storage_path text,
  file_type text,
  size bigint not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists course_materials_course_idx
  on public.course_materials (user_id, course_id);

alter table public.course_materials enable row level security;

drop policy if exists course_materials_select_own on public.course_materials;
drop policy if exists course_materials_insert_own on public.course_materials;
drop policy if exists course_materials_update_own on public.course_materials;
drop policy if exists course_materials_delete_own on public.course_materials;

create policy course_materials_select_own on public.course_materials
  for select to authenticated using ((select auth.uid()) = user_id);
create policy course_materials_insert_own on public.course_materials
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy course_materials_update_own on public.course_materials
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy course_materials_delete_own on public.course_materials
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.course_materials to authenticated;

-- 2. Private storage bucket (20 MB per file) ------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('course-materials', 'course-materials', false, 20971520)
on conflict (id) do update
  set public = false, file_size_limit = 20971520;

-- 3. Storage rules: files live in a folder named after the user's id,
--    and a user can only touch their own folder.
drop policy if exists course_materials_files_select on storage.objects;
drop policy if exists course_materials_files_insert on storage.objects;
drop policy if exists course_materials_files_update on storage.objects;
drop policy if exists course_materials_files_delete on storage.objects;

create policy course_materials_files_select on storage.objects
  for select to authenticated
  using (bucket_id = 'course-materials'
         and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy course_materials_files_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'course-materials'
              and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy course_materials_files_update on storage.objects
  for update to authenticated
  using (bucket_id = 'course-materials'
         and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy course_materials_files_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'course-materials'
         and (storage.foldername(name))[1] = (select auth.uid())::text);
