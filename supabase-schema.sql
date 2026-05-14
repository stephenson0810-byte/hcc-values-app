-- ============================================================
-- HCC Values App — Supabase Schema (v2)
-- Run this in the Supabase SQL Editor:
-- https://supabase.com/dashboard/project/yugnduliqedltedzossy/sql/new
-- ============================================================


-- ─────────────────────────────────────────────────────────────
-- TABLE: user_progress
-- Tracks which stage of the journey a user is currently on.
-- One row per user, upserted on every stage transition.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_progress (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid        NOT NULL UNIQUE,
  current_stage text        NOT NULL DEFAULT 'selection',
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Row-Level Security
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own progress"
  ON user_progress FOR SELECT
  USING ((auth.uid())::text = (user_id)::text);

CREATE POLICY "Users can insert their own progress"
  ON user_progress FOR INSERT
  WITH CHECK ((auth.uid())::text = (user_id)::text);

CREATE POLICY "Users can update their own progress"
  ON user_progress FOR UPDATE
  USING ((auth.uid())::text = (user_id)::text);


-- ─────────────────────────────────────────────────────────────
-- TABLE: coachee_values
-- Stores the user's top 7 values with definitions and scores.
-- session_id = auth.users.id (the user's UUID).
-- One row per (user, value). Written in two stages:
--   Stage 3 (Definitions): inserts value_name, rank, definition
--   Stage 4 (Wheel):       updates current_score and ideal_score
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coachee_values (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id    uuid        NOT NULL,
  value_id      text        NOT NULL,   -- e.g. "v72" matching data/values.json
  value_name    text        NOT NULL,   -- e.g. "Integrity"
  rank          integer,                -- 1 = highest priority
  definition    text,                   -- user's personal definition
  current_score integer     DEFAULT 5,  -- 0–10 slider (Stage 4)
  ideal_score   integer     DEFAULT 10, -- 0–10 slider (Stage 4)
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),

  UNIQUE (session_id, value_id)         -- one row per user per value
);

-- Auto-update updated_at on every write
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER set_coachee_values_updated_at
  BEFORE UPDATE ON coachee_values
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Row-Level Security
ALTER TABLE coachee_values ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own values"
  ON coachee_values FOR SELECT
  USING ((auth.uid())::text = (session_id)::text);

CREATE POLICY "Users can insert their own values"
  ON coachee_values FOR INSERT
  WITH CHECK ((auth.uid())::text = (session_id)::text);

CREATE POLICY "Users can update their own values"
  ON coachee_values FOR UPDATE
  USING ((auth.uid())::text = (session_id)::text);

CREATE POLICY "Users can delete their own values"
  ON coachee_values FOR DELETE
  USING ((auth.uid())::text = (session_id)::text);
