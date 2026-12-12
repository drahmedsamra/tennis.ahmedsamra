-- Migration: add is_observation flag to player_reports (observation reports always have 0 hours)
ALTER TABLE public.player_reports
  ADD COLUMN IF NOT EXISTS is_observation BOOLEAN NOT NULL DEFAULT false;
