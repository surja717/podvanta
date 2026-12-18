-- Podvanta: Paddle Sandbox/Live Isolation, Webhook Idempotency & Hardened RPC
-- Preserves existing 0001–0006 migrations and user data.

-- 1. Add environment isolation & event ordering columns to subscriptions
ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS environment text NOT NULL DEFAULT 'production',
  ADD COLUMN IF NOT EXISTS last_paddle_event_at timestamptz;

ALTER TABLE public.subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_environment_check;

ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_environment_check
  CHECK (environment IN ('production', 'sandbox'));

-- 2. Ensure paddle_webhook_events table exists with environment tracking & RLS
CREATE TABLE IF NOT EXISTS public.paddle_webhook_events (
  event_id text PRIMARY KEY,
  event_type text NOT NULL,
  environment text NOT NULL DEFAULT 'production' CHECK (environment IN ('production', 'sandbox')),
  occurred_at timestamptz NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.paddle_webhook_events
  ADD COLUMN IF NOT EXISTS environment text NOT NULL DEFAULT 'production';

ALTER TABLE public.paddle_webhook_events ENABLE ROW LEVEL SECURITY;

-- 3. Hardened RPC: process_paddle_subscription_event
--    Called ONLY by the paddle-webhook Edge Function (service_role).
CREATE OR REPLACE FUNCTION public.process_paddle_subscription_event(
  p_event_id text,
  p_event_type text,
  p_occurred_at timestamptz,
  p_environment text,
  p_user_id uuid,
  p_paddle_customer_id text,
  p_paddle_subscription_id text,
  p_paddle_price_id text,
  p_status text,
  p_current_period_start timestamptz,
  p_current_period_end timestamptz,
  p_cancel_at_period_end boolean DEFAULT false,
  p_canceled_at timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_env text;
  v_plan_tier text;
  v_mapped_status text;
  v_existing public.subscriptions%ROWTYPE;
BEGIN
  -- Validate environment
  v_env := lower(coalesce(trim(p_environment), ''));
  IF v_env NOT IN ('production', 'sandbox') THEN
    RAISE EXCEPTION 'Invalid environment: %', p_environment USING ERRCODE = '22023';
  END IF;

  -- Idempotency check
  IF EXISTS (
    SELECT 1 FROM public.paddle_webhook_events e WHERE e.event_id = p_event_id
  ) THEN
    RETURN jsonb_build_object('ok', true, 'duplicate', true);
  END IF;

  -- Validate user exists in profiles
  IF p_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles pr WHERE pr.id = p_user_id
  ) THEN
    RAISE EXCEPTION 'User profile not found for custom_data.user_id' USING ERRCODE = 'P0002';
  END IF;

  -- Environment-strict price ID mapping
  IF v_env = 'production' THEN
    IF p_paddle_price_id = 'pri_01ma1easr6pexvpxpt7q0w6d7v' THEN
      v_plan_tier := 'pro_monthly';
    ELSIF p_paddle_price_id = 'pri_01ma1ef2kskzw4b8v2xfgy1be9' THEN
      v_plan_tier := 'pro_yearly';
    ELSE
      RAISE EXCEPTION 'Unexpected Live price ID: %', p_paddle_price_id USING ERRCODE = '22023';
    END IF;
  ELSE
    IF p_paddle_price_id = 'pri_01m9ng9b8mbk4p2ptdz02b06kn' THEN
      v_plan_tier := 'pro_monthly';
    ELSIF p_paddle_price_id = 'pri_01m9ngc1hmrp0x53h3cc012trv' THEN
      v_plan_tier := 'pro_yearly';
    ELSE
      RAISE EXCEPTION 'Unexpected Sandbox price ID: %', p_paddle_price_id USING ERRCODE = '22023';
    END IF;
  END IF;

  -- Map Paddle status to Podvanta subscription status
  v_mapped_status := CASE lower(coalesce(p_status, ''))
    WHEN 'active' THEN 'active'
    WHEN 'trialing' THEN 'trialing'
    WHEN 'past_due' THEN 'past_due'
    WHEN 'canceled' THEN 'canceled'
    WHEN 'paused' THEN 'canceled'
    ELSE 'expired'
  END;

  IF p_event_type = 'subscription.canceled' THEN
    v_mapped_status := 'canceled';
  END IF;

  -- Check existing subscription for this user
  SELECT * INTO v_existing
  FROM public.subscriptions s
  WHERE s.user_id = p_user_id
  LIMIT 1;

  IF FOUND THEN
    -- Prevent Sandbox events from overwriting a Production subscription
    IF v_existing.environment = 'production'
       AND v_existing.paddle_subscription_id IS NOT NULL
       AND v_env = 'sandbox' THEN
      INSERT INTO public.paddle_webhook_events (event_id, event_type, environment, occurred_at)
      VALUES (p_event_id, p_event_type, v_env, p_occurred_at)
      ON CONFLICT (event_id) DO NOTHING;

      RETURN jsonb_build_object('ok', true, 'ignored', 'sandbox_cannot_overwrite_production');
    END IF;

    -- Prevent older events from overwriting newer subscription state
    IF v_existing.last_paddle_event_at IS NOT NULL
       AND p_occurred_at < v_existing.last_paddle_event_at THEN
      INSERT INTO public.paddle_webhook_events (event_id, event_type, environment, occurred_at)
      VALUES (p_event_id, p_event_type, v_env, p_occurred_at)
      ON CONFLICT (event_id) DO NOTHING;

      RETURN jsonb_build_object('ok', true, 'ignored', 'stale_event');
    END IF;

    UPDATE public.subscriptions
    SET
      environment = v_env,
      plan_tier = v_plan_tier,
      status = v_mapped_status,
      paddle_customer_id = COALESCE(p_paddle_customer_id, paddle_customer_id),
      paddle_subscription_id = COALESCE(p_paddle_subscription_id, paddle_subscription_id),
      paddle_price_id = COALESCE(p_paddle_price_id, paddle_price_id),
      current_period_start = COALESCE(p_current_period_start, current_period_start),
      current_period_end = COALESCE(p_current_period_end, current_period_end),
      cancel_at_period_end = COALESCE(p_cancel_at_period_end, false),
      canceled_at = COALESCE(p_canceled_at, canceled_at),
      last_paddle_event_at = p_occurred_at,
      updated_at = pg_catalog.now()
    WHERE user_id = p_user_id;
  ELSE
    INSERT INTO public.subscriptions (
      user_id,
      environment,
      plan_tier,
      status,
      paddle_customer_id,
      paddle_subscription_id,
      paddle_price_id,
      current_period_start,
      current_period_end,
      cancel_at_period_end,
      canceled_at,
      last_paddle_event_at
    ) VALUES (
      p_user_id,
      v_env,
      v_plan_tier,
      v_mapped_status,
      p_paddle_customer_id,
      p_paddle_subscription_id,
      p_paddle_price_id,
      p_current_period_start,
      p_current_period_end,
      COALESCE(p_cancel_at_period_end, false),
      p_canceled_at,
      p_occurred_at
    );
  END IF;

  INSERT INTO public.paddle_webhook_events (event_id, event_type, environment, occurred_at)
  VALUES (p_event_id, p_event_type, v_env, p_occurred_at)
  ON CONFLICT (event_id) DO NOTHING;

  RETURN jsonb_build_object('ok', true, 'environment', v_env, 'plan_tier', v_plan_tier, 'status', v_mapped_status);
END;
$$;

REVOKE ALL ON FUNCTION public.process_paddle_subscription_event(
  text, text, timestamptz, text, uuid, text, text, text, text, timestamptz, timestamptz, boolean, timestamptz
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.process_paddle_subscription_event(
  text, text, timestamptz, text, uuid, text, text, text, text, timestamptz, timestamptz, boolean, timestamptz
) TO service_role;
