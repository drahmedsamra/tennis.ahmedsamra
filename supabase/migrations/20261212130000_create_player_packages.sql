-- Migration: player packages (e.g. 12 sessions for 10,000) + link reports/sessions to a package
CREATE TABLE IF NOT EXISTS public.player_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sessions_count INTEGER NOT NULL CHECK (sessions_count > 0),
  original_price NUMERIC(10,2),
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  paid_amount NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_player_packages_player_id ON public.player_packages (player_id);

ALTER TABLE public.player_reports
  ADD COLUMN IF NOT EXISTS package_id UUID REFERENCES public.player_packages(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_player_reports_package_id ON public.player_reports (package_id);

-- Same access model as players / player_reports (app uses the anon key)
ALTER TABLE public.player_packages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read player packages" ON public.player_packages;
DROP POLICY IF EXISTS "Public can insert player packages" ON public.player_packages;
DROP POLICY IF EXISTS "Public can update player packages" ON public.player_packages;
DROP POLICY IF EXISTS "Public can delete player packages" ON public.player_packages;
CREATE POLICY "Public can read player packages" ON public.player_packages FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public can insert player packages" ON public.player_packages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public can update player packages" ON public.player_packages FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Public can delete player packages" ON public.player_packages FOR DELETE TO anon, authenticated USING (true);
