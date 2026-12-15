
-- Podvanta: Paddle subscriptions and 5-day trial
-- Existing profiles, podcasts and bookings remain untouched.

-- 1. Extend existing subscriptions table
ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS trial_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS trial_ends_at timestamptz,
  ADD COLUMN IF NOT EXISTS paddle_customer_id text,
  ADD COLUMN IF NOT EXISTS paddle_subscription_id text,
  ADD COLUMN IF NOT EXISTS paddle_price_id text,
  ADD COLUMN IF NOT EXISTS current_period_start timestamptz,
  ADD COLUMN IF NOT EXISTS cancel_at_period_end boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS canceled_at timestamptz;

-- 2. Support trialing and expired subscription states
ALTER TABLE public.subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_status_check;

ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_status_check
  CHECK (
    status IN ('trialing', 'active', 'canceled', 'past_due', 'expired')
  );

-- 3. Validate trial dates
ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_valid_trial_dates
  CHECK (
    trial_started_at IS NULL
    OR trial_ends_at IS NULL
    OR trial_ends_at >= trial_started_at
  );

-- 4. Indexes for Paddle webhook lookups
CREATE UNIQUE INDEX IF NOT EXISTS
  idx_subscriptions_paddle_subscription_id
  ON public.subscriptions (paddle_subscription_id)
  WHERE paddle_subscription_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS
  idx_subscriptions_paddle_customer_id
  ON public.subscriptions (paddle_customer_id)
  WHERE paddle_customer_id IS NOT NULL;

-- 5. Give existing users without trial dates a fresh 5-day trial
UPDATE public.subscriptions
SET
  trial_started_at = COALESCE(trial_started_at, now()),
  trial_ends_at = COALESCE(trial_ends_at, now() + interval '5 days'),
  status = CASE
    WHEN plan_tier = 'free' AND status = 'active' THEN 'trialing'
    ELSE status
  END,
  updated_at = now()
WHERE trial_started_at IS NULL
   OR trial_ends_at IS NULL;

-- 6. Create trial subscriptions for existing profiles
INSERT INTO public.subscriptions (
  user_id,
  plan_tier,
  status,
  trial_started_at,
  trial_ends_at
)
SELECT
  p.id,
  'free',
  'trialing',
  now(),
  now() + interval '5 days'
FROM public.profiles p
LEFT JOIN public.subscriptions s ON s.user_id = p.id
WHERE s.user_id IS NULL;

-- 7. Automatically create a 5-day trial for new users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );

  INSERT INTO public.subscriptions (
    user_id,
    plan_tier,
    status,
    trial_started_at,
    trial_ends_at
  )
  VALUES (
    NEW.id,
    'free',
    'trialing',
    now(),
    now() + interval '5 days'
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- 8. Keep subscription data private
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Existing users can read their own subscription.
-- No client-side INSERT or UPDATE permission is granted.
-- Trusted server-side webhook will manage subscription updates.
