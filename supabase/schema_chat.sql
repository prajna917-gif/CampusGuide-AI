-- CampusGuide: AI Chat Schema
-- Run in Supabase SQL Editor after schema.sql.
-- Safe to re-run (all statements are idempotent).

-- ============================================
-- CONVERSATIONS
--    One row per chat thread. title defaults to
--    "New chat" until the first message is sent.
-- ============================================
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  title text not null default 'New chat',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.conversations enable row level security;

drop policy if exists "users read own conversations" on public.conversations;
create policy "users read own conversations" on public.conversations
  for select using (auth.uid() = user_id);

drop policy if exists "users insert own conversations" on public.conversations;
create policy "users insert own conversations" on public.conversations
  for insert with check (auth.uid() = user_id);

drop policy if exists "users update own conversations" on public.conversations;
create policy "users update own conversations" on public.conversations
  for update using (auth.uid() = user_id);

drop policy if exists "users delete own conversations" on public.conversations;
create policy "users delete own conversations" on public.conversations
  for delete using (auth.uid() = user_id);

create index if not exists idx_conversations_user
  on public.conversations (user_id, updated_at desc);

-- ============================================
-- CHAT MESSAGES
--    One row per message. conversation_id scopes
--    messages to a thread so history works like
--    ChatGPT (previous chats persist).
-- ============================================
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);

-- Add conversation_id column if the table already existed without it
alter table public.chat_messages
  add column if not exists conversation_id uuid
    references public.conversations(id) on delete cascade;

-- Add foreign key constraint if it doesn't already exist
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'chat_messages_conversation_id_fkey'
      and conrelid = 'public.chat_messages'::regclass
  ) then
    alter table public.chat_messages
      add constraint chat_messages_conversation_id_fkey
      foreign key (conversation_id) references public.conversations(id) on delete cascade;
  end if;
end $$;

alter table public.chat_messages enable row level security;

drop policy if exists "users read own messages" on public.chat_messages;
create policy "users read own messages" on public.chat_messages
  for select using (auth.uid() = user_id);

drop policy if exists "users insert own messages" on public.chat_messages;
create policy "users insert own messages" on public.chat_messages
  for insert with check (auth.uid() = user_id);

drop policy if exists "users delete own messages" on public.chat_messages;
create policy "users delete own messages" on public.chat_messages
  for delete using (auth.uid() = user_id);

create index if not exists idx_chat_messages_user_conv
  on public.chat_messages (user_id, conversation_id, created_at);

-- ============================================
-- REALTIME
-- ============================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'conversations'
  ) then
    alter publication supabase_realtime add table public.conversations;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'chat_messages'
  ) then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end $$;
