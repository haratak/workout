-- Supabase Schema for Workout App
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Plans table
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  default_set_interval INT DEFAULT 60, -- seconds between sets
  default_exercise_interval INT DEFAULT 120, -- seconds between exercises
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Exercises table
CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plan_id UUID REFERENCES plans(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('rep', 'time')) NOT NULL,
  set_interval INT, -- optional override for this exercise
  order_index INT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sets table
CREATE TABLE sets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exercise_id UUID REFERENCES exercises(id) ON DELETE CASCADE,
  set_number INT NOT NULL,
  target_reps INT, -- for rep-based exercises
  target_seconds INT, -- for time-based exercises
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scheduled workouts table
CREATE TABLE scheduled_workouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plan_id UUID REFERENCES plans(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  scheduled_at DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workout sessions table
CREATE TABLE workout_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES plans(id),
  scheduled_workout_id UUID REFERENCES scheduled_workouts(id),
  plan_snapshot JSONB, -- snapshot of plan data at execution time
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  finished_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performed sets table
CREATE TABLE performed_sets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workout_session_id UUID REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_id UUID,
  exercise_name TEXT NOT NULL,
  set_number INT NOT NULL,
  actual_reps INT,
  actual_seconds INT,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security Policies

-- Plans
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own plans"
  ON plans FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own plans"
  ON plans FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own plans"
  ON plans FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own plans"
  ON plans FOR DELETE
  USING (auth.uid() = user_id);

-- Exercises
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view exercises in their plans"
  ON exercises FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM plans WHERE plans.id = exercises.plan_id AND plans.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert exercises in their plans"
  ON exercises FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM plans WHERE plans.id = exercises.plan_id AND plans.user_id = auth.uid()
  ));

CREATE POLICY "Users can update exercises in their plans"
  ON exercises FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM plans WHERE plans.id = exercises.plan_id AND plans.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete exercises in their plans"
  ON exercises FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM plans WHERE plans.id = exercises.plan_id AND plans.user_id = auth.uid()
  ));

-- Sets
ALTER TABLE sets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view sets in their exercises"
  ON sets FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM exercises
    JOIN plans ON plans.id = exercises.plan_id
    WHERE exercises.id = sets.exercise_id AND plans.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert sets in their exercises"
  ON sets FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM exercises
    JOIN plans ON plans.id = exercises.plan_id
    WHERE exercises.id = sets.exercise_id AND plans.user_id = auth.uid()
  ));

CREATE POLICY "Users can update sets in their exercises"
  ON sets FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM exercises
    JOIN plans ON plans.id = exercises.plan_id
    WHERE exercises.id = sets.exercise_id AND plans.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete sets in their exercises"
  ON sets FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM exercises
    JOIN plans ON plans.id = exercises.plan_id
    WHERE exercises.id = sets.exercise_id AND plans.user_id = auth.uid()
  ));

-- Scheduled workouts
ALTER TABLE scheduled_workouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their scheduled workouts"
  ON scheduled_workouts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their scheduled workouts"
  ON scheduled_workouts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their scheduled workouts"
  ON scheduled_workouts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their scheduled workouts"
  ON scheduled_workouts FOR DELETE
  USING (auth.uid() = user_id);

-- Workout sessions
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their workout sessions"
  ON workout_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their workout sessions"
  ON workout_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their workout sessions"
  ON workout_sessions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their workout sessions"
  ON workout_sessions FOR DELETE
  USING (auth.uid() = user_id);

-- Performed sets
ALTER TABLE performed_sets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their performed sets"
  ON performed_sets FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM workout_sessions
    WHERE workout_sessions.id = performed_sets.workout_session_id
    AND workout_sessions.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert their performed sets"
  ON performed_sets FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM workout_sessions
    WHERE workout_sessions.id = performed_sets.workout_session_id
    AND workout_sessions.user_id = auth.uid()
  ));

CREATE POLICY "Users can update their performed sets"
  ON performed_sets FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM workout_sessions
    WHERE workout_sessions.id = performed_sets.workout_session_id
    AND workout_sessions.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete their performed sets"
  ON performed_sets FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM workout_sessions
    WHERE workout_sessions.id = performed_sets.workout_session_id
    AND workout_sessions.user_id = auth.uid()
  ));

-- Indexes for performance
CREATE INDEX idx_exercises_plan_id ON exercises(plan_id);
CREATE INDEX idx_exercises_order ON exercises(plan_id, order_index);
CREATE INDEX idx_sets_exercise_id ON sets(exercise_id);
CREATE INDEX idx_scheduled_workouts_user_date ON scheduled_workouts(user_id, scheduled_at);
CREATE INDEX idx_workout_sessions_user_id ON workout_sessions(user_id);
CREATE INDEX idx_performed_sets_session_id ON performed_sets(workout_session_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for plans table
CREATE TRIGGER update_plans_updated_at
  BEFORE UPDATE ON plans
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
