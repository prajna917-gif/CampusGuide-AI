-- Add sender_role column to chat_messages
-- This tracks if message is from CR, faculty, student, or admin

-- Step 1: Add sender_role column
alter table public.chat_messages add column if not exists sender_role text check (sender_role in ('student', 'faculty', 'admin', 'cr', 'assistant'));

-- Step 2: Update existing records to have default sender_role
update public.chat_messages set sender_role = 'student' where sender_role is null;

-- Step 3: Create policy for faculty to read CR messages
drop policy if exists "faculty read cr messages" on public.chat_messages;
create policy "faculty read cr messages" on public.chat_messages
for select using (public.my_role() = 'faculty' and (sender_role = 'cr' or sender_role = 'assistant'));

-- Step 5: Policy for CR to send messages (CR role)
drop policy if exists "cr insert messages" on public.chat_messages;
create policy "cr insert messages" on public.chat_messages
for insert with check (public.my_role() = 'cr' or auth.role() = 'student');

-- Step 6: Policy for students to send normal messages
drop policy if exists "student insert messages" on public.chat_messages;
create policy "student insert messages" on public.chat_messages
for insert with check (auth.role() = 'student' and sender_role = 'student');

-- Step 7: Policy for admin
drop policy if exists "admin manage messages" on public.chat_messages;
create policy "admin manage messages" on public.chat_messages
for all using (public.my_role() = 'admin');