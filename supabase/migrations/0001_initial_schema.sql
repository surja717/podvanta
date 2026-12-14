-- Podly Phase 2: Initial Database Schema & Row Level Security
-- Run this in your Supabase SQL Editor or via Supabase CLI migrations.

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. PODCASTS
create table if not exists public.podcasts (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles(id) on delete cascade,
  slug text not null unique,
  name text not null,
  description text not null default '',
  website text,
  social_links jsonb not null default '{}'::jsonb,
  booking_instructions text not null default '',
  duration_minutes integer not null default 45 check (duration_minutes in (30, 45, 60)),
  notice_hours integer not null default 24 check (notice_hours >= 0),
  buffer_minutes integer not null default 15 check (buffer_minutes >= 0),
  require_approval boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_podcasts_host_id on public.podcasts(host_id);
create index if not exists idx_podcasts_slug on public.podcasts(slug);

-- 3. AVAILABILITY RULES
create table if not exists public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  podcast_id uuid not null references public.podcasts(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint valid_time_range check (end_time > start_time)
);

create index if not exists idx_availability_rules_podcast on public.availability_rules(podcast_id);

-- 4. AVAILABILITY EXCEPTIONS
create table if not exists public.availability_exceptions (
  id uuid primary key default gen_random_uuid(),
  podcast_id uuid not null references public.podcasts(id) on delete cascade,
  exception_date date not null,
  is_available boolean not null default false,
  custom_slots jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (podcast_id, exception_date)
);

create index if not exists idx_availability_exceptions_podcast_date
  on public.availability_exceptions(podcast_id, exception_date);

-- 5. CUSTOM QUESTIONS
create table if not exists public.custom_questions (
  id uuid primary key default gen_random_uuid(),
  podcast_id uuid not null references public.podcasts(id) on delete cascade,
  question_text text not null,
  is_required boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_custom_questions_podcast on public.custom_questions(podcast_id);

-- 6. BOOKINGS
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  podcast_id uuid not null references public.podcasts(id) on delete cascade,
  guest_name text not null,
  guest_email text not null,
  guest_website text,
  guest_social text,
  topic text not null,
  intro text not null default '',
  custom_answers jsonb not null default '{}'::jsonb,
  start_time_utc timestamptz not null,
  end_time_utc timestamptz not null,
  guest_timezone text not null default 'UTC',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_booking_range check (end_time_utc > start_time_utc)
);

create index if not exists idx_bookings_podcast_start on public.bookings(podcast_id, start_time_utc);
create index if not exists idx_bookings_status on public.bookings(podcast_id, status);

-- Prevent double-booking of the same start_time_utc for active bookings
create unique index if not exists idx_bookings_no_double_booking
  on public.bookings(podcast_id, start_time_utc)
  where status <> 'cancelled';

-- 7. SUBSCRIPTIONS
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'pro_monthly', 'pro_yearly')),
  status text not null default 'active' check (status in ('active', 'canceled', 'past_due')),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.podcasts enable row level security;
alter table public.availability_rules enable row level security;
alter table public.availability_exceptions enable row level security;
alter table public.custom_questions enable row level security;
alter table public.bookings enable row level security;
alter table public.subscriptions enable row level security;

-- Profiles: users can only read/update their own profile
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Podcasts: hosts manage their own; public can view published podcasts
create policy "Hosts can manage own podcasts"
  on public.podcasts for all
  using (auth.uid() = host_id)
  with check (auth.uid() = host_id);

create policy "Public can view published podcasts"
  on public.podcasts for select
  using (is_published = true);

-- Availability rules: hosts manage their own; public can read for published podcasts
create policy "Hosts can manage own availability rules"
  on public.availability_rules for all
  using (
    exists (
      select 1 from public.podcasts p
      where p.id = podcast_id and p.host_id = auth.uid()
    )
  );

create policy "Public can view availability rules for published podcasts"
  on public.availability_rules for select
  using (
    exists (
      select 1 from public.podcasts p
      where p.id = podcast_id and p.is_published = true
    )
  );

-- Availability exceptions: hosts manage their own; public can read for published podcasts
create policy "Hosts can manage own availability exceptions"
  on public.availability_exceptions for all
  using (
    exists (
      select 1 from public.podcasts p
      where p.id = podcast_id and p.host_id = auth.uid()
    )
  );

create policy "Public can view availability exceptions for published podcasts"
  on public.availability_exceptions for select
  using (
    exists (
      select 1 from public.podcasts p
      where p.id = podcast_id and p.is_published = true
    )
  );

-- Custom questions: hosts manage their own; public can read for published podcasts
create policy "Hosts can manage own custom questions"
  on public.custom_questions for all
  using (
    exists (
      select 1 from public.podcasts p
      where p.id = podcast_id and p.host_id = auth.uid()
    )
  );

create policy "Public can view custom questions for published podcasts"
  on public.custom_questions for select
  using (
    exists (
      select 1 from public.podcasts p
      where p.id = podcast_id and p.is_published = true
    )
  );

-- Bookings: hosts can read/update their own podcast bookings;
-- public guests can insert bookings for published podcasts, but CANNOT read other guests' bookings
create policy "Hosts can view and manage own podcast bookings"
  on public.bookings for all
  using (
    exists (
      select 1 from public.podcasts p
      where p.id = podcast_id and p.host_id = auth.uid()
    )
  );

create policy "Public can create bookings for published podcasts"
  on public.bookings for insert
  with check (
    exists (
      select 1 from public.podcasts p
      where p.id = podcast_id and p.is_published = true
    )
  );

-- Subscriptions: users can only view their own subscription
create policy "Users can view own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);
