-- =============================================================================
-- DECODED — Supabase PostgreSQL Schema, RLS Policies, Storage & Realtime
-- Run this script in your Supabase Project's SQL Editor.
-- =============================================================================

-- Enable UUID generation extension if not already active
create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  gender text not null check (gender in ('male', 'female')),
  name text not null,
  age integer not null check (age >= 18 and age <= 99),
  bio text not null default '',
  body_type text not null,
  humor_style text not null,
  interests text[] not null default '{}',
  avatar_url text not null default '',
  humor_prompt_question text not null default '',
  humor_prompt_answer text not null default '',
  created_at timestamptz not null default now()
);

-- 2. USER PREFERENCES TABLE ("The Decoder")
create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  preferred_body_types text[] not null default '{}',
  preferred_humor text[] not null default '{}',
  preferred_interests text[] not null default '{}',
  min_age integer not null default 21 check (min_age >= 18),
  max_age integer not null default 35 check (max_age <= 99),
  updated_at timestamptz not null default now()
);

-- 3. SHORTLISTS TABLE
create table if not exists public.shortlists (
  id uuid primary key default gen_random_uuid(),
  male_user_id uuid not null references public.profiles(id) on delete cascade,
  target_profile_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('shortlisted', 'connected', 'passed')),
  created_at timestamptz not null default now(),
  unique (male_user_id, target_profile_id)
);

-- 4. MESSAGES TABLE (Realtime 1-on-1 Chat)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_participants
  on public.messages (sender_id, receiver_id, created_at);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.shortlists enable row level security;
alter table public.messages enable row level security;

-- Profiles: Authenticated users can view all profiles (for discovery) and manage their own
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- User Preferences: Private to the owning user
create policy "Users can view their own preferences"
  on public.user_preferences for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can upsert their own preferences"
  on public.user_preferences for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own preferences"
  on public.user_preferences for update
  to authenticated
  using (auth.uid() = user_id);

-- Shortlists: Owned by the male_user_id
create policy "Users can view their own shortlists"
  on public.shortlists for select
  to authenticated
  using (auth.uid() = male_user_id);

create policy "Users can insert their own shortlists"
  on public.shortlists for insert
  to authenticated
  with check (auth.uid() = male_user_id);

create policy "Users can update their own shortlists"
  on public.shortlists for update
  to authenticated
  using (auth.uid() = male_user_id);

create policy "Users can delete their own shortlists"
  on public.shortlists for delete
  to authenticated
  using (auth.uid() = male_user_id);

-- Messages: Viewable by sender or receiver; insertable only by sender
create policy "Users can read messages they sent or received"
  on public.messages for select
  to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Users can send messages as themselves"
  on public.messages for insert
  to authenticated
  with check (auth.uid() = sender_id);

-- =============================================================================
-- REALTIME PUBLICATION
-- =============================================================================
alter publication supabase_realtime add table public.messages;

-- =============================================================================
-- STORAGE BUCKET FOR AVATARS
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Authenticated users can upload their own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users can update their own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
