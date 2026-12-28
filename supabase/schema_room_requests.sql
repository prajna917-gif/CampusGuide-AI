-- Run this in Supabase SQL Editor AFTER schema.sql and schema_notifications.sql
create table if not exists public.room_requests (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid references auth.users(id) on delete cascade,
  subject text not null,
  old_room text not null,
  new_room text not null,
  time text not null,
  reason text,
  status text default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.room_requests enable row level security;

drop policy if exists "room_requests read own" on public.room_requests;
create policy "room_requests read own" on public.room_requests
  for select using (
    faculty_id = auth.uid()
    or public.my_role() = 'admin'
  );

drop policy if exists "room_requests insert own" on public.room_requests;
create policy "room_requests insert own" on public.room_requests
  for insert
  with check (faculty_id = auth.uid());

drop policy if exists "admin manage room_requests" on public.room_requests;
create policy "admin manage room_requests" on public.room_requests
  for all
  using (public.my_role() = 'admin')
  with check (public.my_role() = 'admin');

create index if not exists idx_room_requests_faculty
  on public.room_requests(faculty_id, status, created_at desc);

notify pgrst, 'reload schema';
