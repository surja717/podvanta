-- Podvanta Clipping Campaign Agency: Isolated Intake Tables
-- Does NOT modify, drop, or delete any existing tables, users, storage buckets, or booking data.

-- 1. Campaign Inquiries (For Podcasters)
CREATE TABLE IF NOT EXISTS public.campaign_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(trim(email)) BETWEEN 5 AND 254),
  podcast_name text NOT NULL CHECK (char_length(trim(podcast_name)) BETWEEN 2 AND 160),
  podcast_url text NOT NULL CHECK (char_length(trim(podcast_url)) BETWEEN 8 AND 500),
  monthly_episodes text NOT NULL CHECK (char_length(trim(monthly_episodes)) BETWEEN 1 AND 60),
  campaign_budget text NOT NULL CHECK (char_length(trim(campaign_budget)) BETWEEN 1 AND 80),
  message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 3000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'contacted', 'approved', 'declined')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.campaign_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can submit campaign inquiries" ON public.campaign_inquiries;
CREATE POLICY "Public can submit campaign inquiries"
  ON public.campaign_inquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new');

REVOKE ALL ON TABLE public.campaign_inquiries FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.campaign_inquiries TO anon, authenticated;

-- 2. Clipper Applications (For Clippers)
CREATE TABLE IF NOT EXISTS public.clipper_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(trim(email)) BETWEEN 5 AND 254),
  country text NOT NULL CHECK (char_length(trim(country)) BETWEEN 2 AND 100),
  portfolio_url text NOT NULL CHECK (char_length(trim(portfolio_url)) BETWEEN 8 AND 500),
  editing_experience text NOT NULL CHECK (char_length(trim(editing_experience)) BETWEEN 1 AND 100),
  preferred_platforms text[] NOT NULL CHECK (array_length(preferred_platforms, 1) >= 1),
  intro text NOT NULL CHECK (char_length(trim(intro)) BETWEEN 10 AND 3000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'accepted', 'declined')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.clipper_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can submit clipper applications" ON public.clipper_applications;
CREATE POLICY "Public can submit clipper applications"
  ON public.clipper_applications FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new');

REVOKE ALL ON TABLE public.clipper_applications FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.clipper_applications TO anon, authenticated;

-- 3. Contact Messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(trim(email)) BETWEEN 5 AND 254),
  subject text NOT NULL CHECK (char_length(trim(subject)) BETWEEN 2 AND 200),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 5 AND 3000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public can submit contact messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new');

REVOKE ALL ON TABLE public.contact_messages FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.contact_messages TO anon, authenticated;
