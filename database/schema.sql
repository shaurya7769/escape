-- 🛹 Skate CMS & Social Database Schema
-- Optimized for Postgres (Supabase)

-- Enable UUID extension if not present
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  two_factor_secret TEXT,
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  avatar_url TEXT DEFAULT 'https://i.pravatar.cc/150?u=default',
  role TEXT CHECK (role IN ('admin', 'coach', 'student')) DEFAULT 'student',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. POSTS TABLE (Social Feed)
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  media_type TEXT CHECK (media_type IN ('image', 'video')) NOT NULL,
  caption TEXT,
  related_trick TEXT,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. LIKES TABLE (Relational)
CREATE TABLE IF NOT EXISTS likes (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

-- 4. COMMENTS TABLE
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. BATCHES TABLE
CREATE TABLE IF NOT EXISTS batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  coach_id UUID REFERENCES users(id) ON DELETE SET NULL,
  venue TEXT NOT NULL,
  schedule TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ENROLLMENTS TABLE (Students in Batches)
CREATE TABLE IF NOT EXISTS enrollments (
  batch_id UUID REFERENCES batches(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (batch_id, student_id)
);

-- 7. TRICK MASTERY TABLE
CREATE TABLE IF NOT EXISTS trick_mastery (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  trick_name TEXT NOT NULL,
  status TEXT CHECK (status IN ('learning', 'mastered')) DEFAULT 'learning',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, trick_name)
);

-- SEED DATA (MOCK CONTENT)
-- Note: Replace these UUIDs if manually inserting
-- For now, we use temp variables for seeding

DO $$
DECLARE
  coach_id UUID;
  student_id UUID;
  post_id UUID;
BEGIN
  -- Clear existing data (optional for clean seed)
  -- DELETE FROM users;

  -- Create Coach
  INSERT INTO users (username, email, password_hash, role, avatar_url)
  VALUES ('Coach Alex', 'alex@skate.academy', '$2b$10$SampleHash', 'coach', 'https://i.pravatar.cc/150?u=alex')
  RETURNING id INTO coach_id;

  -- Create Student
  INSERT INTO users (username, email, password_hash, role, avatar_url)
  VALUES ('SkateStudent', 'student@skate.academy', '$2b$10$SampleHash', 'student', 'https://i.pravatar.cc/150?u=student')
  RETURNING id INTO student_id;

  -- Create Initial Posts
  INSERT INTO posts (user_id, media_url, media_type, caption, related_trick)
  VALUES (
    coach_id, 
    'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4', 
    'video', 
    'Landed the kickflip after 3 weeks of practice! #skate #progress', 
    'Kickflip'
  ) RETURNING id INTO post_id;

  INSERT INTO likes (post_id, user_id) VALUES (post_id, student_id);

  INSERT INTO posts (user_id, media_url, media_type, caption)
  VALUES (
    student_id, 
    'https://images.unsplash.com/photo-1564982752979-3f7cb9a4ca47', 
    'image', 
    'Sunset session at the park 🌅'
  );

  -- Create Batches
  INSERT INTO batches (name, description, coach_id, venue, schedule)
  VALUES ('Morning Shredders', 'Early morning technical session', coach_id, 'Burnside Skatepark', 'Mon, Wed, Fri - 8:00 AM')
  RETURNING id INTO post_id; -- Reuse post_id as batch_id temp

  INSERT INTO enrollments (batch_id, student_id) VALUES (post_id, student_id);

  -- Initial Trick Mastery
  INSERT INTO trick_mastery (user_id, trick_name, status) VALUES (student_id, 'Ollie', 'mastered');
  INSERT INTO trick_mastery (user_id, trick_name, status) VALUES (student_id, 'Kickflip', 'learning');
  INSERT INTO trick_mastery (user_id, trick_name, status) VALUES (student_id, 'Heelflip', 'learning');

END $$;
