-- Migration: add price and payment status to player_reports
ALTER TABLE public.player_reports
ADD COLUMN IF NOT EXISTS price NUMERIC(10,2),
ADD COLUMN IF NOT EXISTS is_paid BOOLEAN NOT NULL DEFAULT false;
