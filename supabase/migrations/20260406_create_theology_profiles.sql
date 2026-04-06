-- Stores pastor theology & leadership philosophy context for AI prompts.
-- Each pastor can customize the AI context that shapes visit prep summaries,
-- pastoral advice, and other AI features.

create table if not exists public.theology_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  profile_name text not null default 'My Theology Profile',

  -- Core theology sections (editable by the pastor)
  denominational_tradition text,
  core_beliefs text,
  pastoral_care_philosophy text,
  leadership_philosophy text,
  preaching_emphasis text,
  church_mission_vision text,
  key_frameworks text,
  pastoral_instincts text,

  -- The full compiled context sent to AI (auto-generated or manually edited)
  compiled_context text,

  -- Whether this is the active profile used for AI prompts
  is_active boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Each user can only have one active profile at a time
create unique index if not exists idx_theology_profiles_active
  on public.theology_profiles (user_id)
  where is_active = true;

-- RLS: users can only access their own profiles
alter table public.theology_profiles enable row level security;

create policy "Users can view own theology profiles"
  on public.theology_profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert own theology profiles"
  on public.theology_profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own theology profiles"
  on public.theology_profiles for update
  using (auth.uid() = user_id);

create policy "Users can delete own theology profiles"
  on public.theology_profiles for delete
  using (auth.uid() = user_id);
