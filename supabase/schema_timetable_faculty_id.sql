-- Run in Supabase SQL Editor.
-- Adds a faculty_id link so any signed-up faculty can see their own timetable by ID (not by name).

alter table public.timetable add column if not exists faculty_id uuid references auth.users(id);

create index if not exists idx_timetable_faculty_id on public.timetable(faculty_id);

-- Faculty read policy: see rows assigned to their own auth user id
drop policy if exists "faculty read own timetable" on public.timetable;
create policy "faculty read own timetable" on public.timetable
  for select using (
    public.my_role() = 'faculty'
    and faculty_id = auth.uid()
  );

notify pgrst, 'reload schema';
