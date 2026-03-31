-- ============================================
-- V2 Migration: Social Media Features
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. SOCIAL FEEDS (POSTS)
CREATE TABLE public.posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  media_type TEXT CHECK (media_type IN ('video', 'image')),
  caption TEXT,
  related_trick_id UUID REFERENCES public.tricks(id) ON DELETE SET NULL, -- Optional Link to CMS
  related_session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Realtime for feeds
alter publication supabase_realtime add table public.posts;

-- 2. LIKES (PROPS)
CREATE TABLE public.likes (
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);
alter publication supabase_realtime add table public.likes;

-- 3. COMMENTS
CREATE TABLE public.comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
alter publication supabase_realtime add table public.comments;

-- 4. FOLLOWERS / CONNECTIONS
CREATE TABLE public.follows (
  follower_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  following_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id)
);

-- ============================================
-- RLS (Row Level Security) Policies
-- ============================================
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read posts (Public Feed)
CREATE POLICY "Public profiles are viewable by everyone."
ON public.posts FOR SELECT
USING ( true );

-- Allow users to insert their own posts
CREATE POLICY "Users can insert their own posts."
ON public.posts FOR INSERT
WITH CHECK ( auth.uid() = user_id );

-- Similarly for likes/comments
CREATE POLICY "Anyone can see likes" ON public.likes FOR SELECT USING (true);
CREATE POLICY "Users can like" ON public.likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unlike" ON public.likes FOR DELETE USING (auth.uid() = user_id);
