-- Saves the student's break length in the cloud so every device shows the same value.
-- Paste in Supabase -> SQL Editor -> Run. Safe to run more than once.
alter table public.profiles
  add column if not exists break_minutes integer
  check (break_minutes is null or break_minutes between 5 and 180);
