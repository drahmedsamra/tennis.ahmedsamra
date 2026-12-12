-- Migration: add per-player default session_price and per-report sessions_count (supports 1, 1.5, 2, etc.)
ALTER TABLE public.players
  ADD COLUMN IF NOT EXISTS session_price NUMERIC(10,2);

ALTER TABLE public.player_reports
  ADD COLUMN IF NOT EXISTS sessions_count NUMERIC(4,1) NOT NULL DEFAULT 1;
