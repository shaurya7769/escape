-- ============================================
-- Skate CMS - Full Database Schema
-- PostgreSQL / Supabase Compatible
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) UNIQUE,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'coach', 'student')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- BATCHES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  location VARCHAR(255),
  schedule VARCHAR(255),
  coach_id UUID REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- STUDENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
  age INTEGER CHECK (age > 0 AND age < 100),
  level VARCHAR(50) DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced', 'pro')),
  joined_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TRICKS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS tricks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(50) NOT NULL CHECK (category IN ('flatground', 'ramp', 'grind', 'grab', 'flip', 'manual', 'transition')),
  difficulty INTEGER NOT NULL CHECK (difficulty BETWEEN 1 AND 5),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SESSIONS TABLE (Core - Immutable History)
-- ============================================
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  coach_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  trick_id UUID REFERENCES tricks(id) ON DELETE SET NULL,
  batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  attendance BOOLEAN NOT NULL DEFAULT true,
  remarks TEXT,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW()
  -- NOTE: No updated_at - sessions are immutable
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_sessions_student_id ON sessions(student_id);
CREATE INDEX IF NOT EXISTS idx_sessions_coach_id ON sessions(coach_id);
CREATE INDEX IF NOT EXISTS idx_sessions_batch_id ON sessions(batch_id);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date);
CREATE INDEX IF NOT EXISTS idx_sessions_trick_id ON sessions(trick_id);
CREATE INDEX IF NOT EXISTS idx_students_batch_id ON students(batch_id);
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_batches_coach_id ON batches(coach_id);

-- ============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_batches_updated_at BEFORE UPDATE ON batches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ATTENDANCE VIEW (Derived)
-- ============================================
CREATE OR REPLACE VIEW student_attendance AS
SELECT
  s.student_id,
  u.name AS student_name,
  b.id AS batch_id,
  b.name AS batch_name,
  COUNT(*) AS total_sessions,
  SUM(CASE WHEN s.attendance = true THEN 1 ELSE 0 END) AS present_count,
  ROUND(
    (SUM(CASE WHEN s.attendance = true THEN 1 ELSE 0 END)::NUMERIC / COUNT(*)) * 100, 2
  ) AS attendance_percentage
FROM sessions s
JOIN students st ON s.student_id = st.id
JOIN users u ON st.user_id = u.id
LEFT JOIN batches b ON s.batch_id = b.id
GROUP BY s.student_id, u.name, b.id, b.name;

-- ============================================
-- TRICK PROGRESS VIEW
-- ============================================
CREATE OR REPLACE VIEW student_trick_progress AS
SELECT
  s.student_id,
  s.trick_id,
  t.name AS trick_name,
  t.category,
  t.difficulty,
  COUNT(*) AS session_count,
  AVG(s.rating) AS avg_rating,
  MAX(s.date) AS last_practiced,
  MIN(s.date) AS first_practiced
FROM sessions s
JOIN tricks t ON s.trick_id = t.id
WHERE s.attendance = true AND s.trick_id IS NOT NULL
GROUP BY s.student_id, s.trick_id, t.name, t.category, t.difficulty;
