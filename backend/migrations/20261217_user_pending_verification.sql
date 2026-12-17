ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_users_is_verified_pending
ON public.users (created_at DESC)
WHERE is_verified = false;
