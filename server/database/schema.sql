-- ============================================================================
-- GILADSA Lessons Manager - PostgreSQL Schema (Supabase Compatible)
-- ============================================================================
-- Run this script in the Supabase SQL Editor as the database owner (postgres).
-- Before running, replace 'REPLACE_WITH_LONG_RANDOM_PASSWORD' with a strong,
-- randomly generated password (e.g., 32+ characters) and use that same
-- password in your server's DATABASE_URL environment variable.
-- ============================================================================

-- 1. Create Tables
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS modules (
    id SERIAL PRIMARY KEY,
    level_number INTEGER UNIQUE NOT NULL CHECK (level_number BETWEEN 1 AND 6),
    title VARCHAR(120) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lessons (
    id SERIAL PRIMARY KEY,
    module_id INTEGER NOT NULL REFERENCES modules(id) ON DELETE RESTRICT,
    title VARCHAR(120) NOT NULL,
    slug VARCHAR(80) UNIQUE NOT NULL,
    summary TEXT,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    estimated_minutes INTEGER CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),
    xp_reward INTEGER CHECK (xp_reward IS NULL OR (xp_reward >= 0 AND xp_reward <= 500)),
    order_index INTEGER NOT NULL CHECK (order_index >= 1),
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS learning_objectives (
    id SERIAL PRIMARY KEY,
    lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL CHECK (order_index >= 1),
    objective_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lesson_sections (
    id SERIAL PRIMARY KEY,
    lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL CHECK (step_number >= 1),
    heading VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    code_example TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Indexes for Search, Filtering, and Joins
-- ----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_lessons_module_id ON lessons(module_id);
CREATE INDEX IF NOT EXISTS idx_lessons_lower_title ON lessons(lower(title));
CREATE INDEX IF NOT EXISTS idx_lessons_created_at ON lessons(created_at);
CREATE INDEX IF NOT EXISTS idx_learning_objectives_lesson_id ON learning_objectives(lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_sections_lesson_id ON lesson_sections(lesson_id);

-- 3. Dedicated Limited Application Role (SR7)
-- ----------------------------------------------------------------------------

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'giladsa_app') THEN
        CREATE ROLE giladsa_app WITH LOGIN PASSWORD 'REPLACE_WITH_LONG_RANDOM_PASSWORD';
    END IF;
END
$$;

-- Revoke default public privileges and grant least-privilege access
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO giladsa_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    modules,
    lessons,
    learning_objectives,
    lesson_sections
TO giladsa_app;

GRANT USAGE, SELECT ON SEQUENCE
    modules_id_seq,
    lessons_id_seq,
    learning_objectives_id_seq,
    lesson_sections_id_seq
TO giladsa_app;

-- 4. Row Level Security (RLS) & Policies
-- ----------------------------------------------------------------------------

ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_sections ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running script
DROP POLICY IF EXISTS giladsa_app_modules_policy ON modules;
DROP POLICY IF EXISTS giladsa_app_lessons_policy ON lessons;
DROP POLICY IF EXISTS giladsa_app_objectives_policy ON learning_objectives;
DROP POLICY IF EXISTS giladsa_app_sections_policy ON lesson_sections;

-- Allow only the limited application role to access rows
CREATE POLICY giladsa_app_modules_policy
    ON modules
    FOR ALL
    TO giladsa_app
    USING (true)
    WITH CHECK (true);

CREATE POLICY giladsa_app_lessons_policy
    ON lessons
    FOR ALL
    TO giladsa_app
    USING (true)
    WITH CHECK (true);

CREATE POLICY giladsa_app_objectives_policy
    ON learning_objectives
    FOR ALL
    TO giladsa_app
    USING (true)
    WITH CHECK (true);

CREATE POLICY giladsa_app_sections_policy
    ON lesson_sections
    FOR ALL
    TO giladsa_app
    USING (true)
    WITH CHECK (true);
