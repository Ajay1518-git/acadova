-- Adds Room No and Venue to courses. Paste in Supabase -> SQL Editor -> Run.
-- Safe to run more than once.
alter table public.courses add column if not exists room text not null default '';
alter table public.courses add column if not exists venue text not null default '';
