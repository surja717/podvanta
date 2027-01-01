-- Podvanta: Individual Service Email Audit Log (admin/server-only via RLS)
CREATE TABLE IF NOT EXISTS public.service_email_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sent_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_email text NOT NULL,
  purpose text NOT NULL CHECK (purpose IN ('account', 'booking', 'support', 'service')),
  subject text NOT NULL,
  resend_id text,
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'failed')),
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_service_email_logs_recipient
  ON public.service_email_logs(recipient_user_id, created_at DESC);

ALTER TABLE public.service_email_logs ENABLE ROW LEVEL SECURITY;
