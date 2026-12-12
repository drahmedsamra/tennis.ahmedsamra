-- Migration: payment methods configured by coach/admin and shown to players
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  account_info TEXT NOT NULL,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_payment_methods_active_order
  ON public.payment_methods (is_active, sort_order, created_at);

ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read payment methods" ON public.payment_methods;
DROP POLICY IF EXISTS "Public can insert payment methods" ON public.payment_methods;
DROP POLICY IF EXISTS "Public can update payment methods" ON public.payment_methods;
DROP POLICY IF EXISTS "Public can delete payment methods" ON public.payment_methods;

CREATE POLICY "Public can read payment methods" ON public.payment_methods FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public can insert payment methods" ON public.payment_methods FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public can update payment methods" ON public.payment_methods FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Public can delete payment methods" ON public.payment_methods FOR DELETE TO anon, authenticated USING (true);
