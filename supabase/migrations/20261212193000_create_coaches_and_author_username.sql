-- Migration: multi-coach accounts (admin / coach) + author_username on player_reports
CREATE TABLE IF NOT EXISTS public.coaches (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'coach' CHECK (role IN ('admin', 'coach')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_coaches_username ON public.coaches (username);

ALTER TABLE public.coaches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read coaches" ON public.coaches;
DROP POLICY IF EXISTS "Public can insert coaches" ON public.coaches;
DROP POLICY IF EXISTS "Public can update coaches" ON public.coaches;
DROP POLICY IF EXISTS "Public can delete coaches" ON public.coaches;
CREATE POLICY "Public can read coaches" ON public.coaches FOR SELECT TO anon, authenticated, service_role USING (true);
CREATE POLICY "Public can insert coaches" ON public.coaches FOR INSERT TO anon, authenticated, service_role WITH CHECK (true);
CREATE POLICY "Public can update coaches" ON public.coaches FOR UPDATE TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Public can delete coaches" ON public.coaches FOR DELETE TO anon, authenticated, service_role USING (true);

ALTER TABLE public.player_reports
  ADD COLUMN IF NOT EXISTS author_username TEXT;

-- Backfill existing reports to samra and seed samra as admin
UPDATE public.player_reports
  SET author_username = 'samra'
  WHERE author_username IS NULL;

INSERT INTO public.coaches (id, username, display_name, role, is_active)
SELECT id, 'samra', 'أحمد سمرة', 'admin', true
FROM auth.users
WHERE email = 'samra@ahmedsamra.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin', username = 'samra';
