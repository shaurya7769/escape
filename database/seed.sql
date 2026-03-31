-- ============================================
-- Skate CMS - Seed Data
-- 30 Tricks + Default Admin Account
-- ============================================

-- Default Admin (password: Admin@123 - CHANGE IMMEDIATELY)
-- bcrypt hash of 'Admin@123'
INSERT INTO users (id, name, email, password_hash, role) VALUES
  (uuid_generate_v4(), 'System Admin', 'admin@skatecms.com',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGniMFZzQoRl9nBrGOuEBJ6G0wy', 'admin')
ON CONFLICT (email) DO NOTHING;

-- ============================================
-- 30 TRICKS SEED
-- ============================================
INSERT INTO tricks (name, category, difficulty, description) VALUES
  -- FLATGROUND BASICS (difficulty 1-2)
  ('Ollie',              'flatground',   1, 'The foundational trick - popping the tail and sliding the foot up'),
  ('Fakie Ollie',        'flatground',   1, 'Ollie while riding fakie'),
  ('Nollie',             'flatground',   2, 'Ollie off the nose'),
  ('Manual',             'manual',       1, 'Balancing on back wheels while rolling'),
  ('Nose Manual',        'manual',       2, 'Balancing on front wheels while rolling'),

  -- FLIP TRICKS (difficulty 2-4)
  ('Kickflip',           'flip',         2, 'Flicking the board to rotate along its long axis'),
  ('Heelflip',           'flip',         2, 'Heelflip rotation of the board'),
  ('Pop Shove-It',       'flatground',   2, '180° backside board rotation without body rotation'),
  ('Frontside Pop Shove-It', 'flatground', 2, 'Frontside 180° board rotation'),
  ('Varial Kickflip',    'flip',         3, 'Kickflip combined with a pop shove-it'),
  ('Varial Heelflip',    'flip',         3, 'Heelflip combined with a frontside pop shove-it'),
  ('Hardflip',           'flip',         4, 'Frontside pop shove-it with kickflip'),
  ('Inward Heel',        'flip',         4, 'Backside pop shove-it with heelflip'),
  ('Double Kickflip',    'flip',         4, 'Kickflip with two full rotations'),
  ('360 Flip (Tre Flip)','flip',         4, '360° pop shove-it with a kickflip'),

  -- BODY ROTATIONS (difficulty 2-4)
  ('Frontside 180',      'flatground',   2, 'Frontside 180° body rotation with ollie'),
  ('Backside 180',       'flatground',   2, 'Backside 180° body rotation with ollie'),
  ('Frontside 360',      'flatground',   4, 'Full frontside 360° rotation'),
  ('Backside 360',       'flatground',   4, 'Full backside 360° rotation'),

  -- GRINDS & SLIDES (difficulty 3-5)
  ('50-50 Grind',        'grind',        2, 'Both trucks on the rail or ledge'),
  ('5-0 Grind',          'grind',        3, 'Back truck only on the rail'),
  ('Nosegrind',          'grind',        3, 'Front truck only on the rail'),
  ('Boardslide',         'grind',        3, 'Board perpendicular, sliding on center'),
  ('Noseslide',          'grind',        3, 'Nose of board on the rail or ledge'),
  ('Tailslide',          'grind',        3, 'Tail of board on the rail or ledge'),
  ('Crooked Grind',      'grind',        4, 'Nosegrind with slight boardslide'),
  ('Feeble Grind',       'grind',        4, 'Back truck on rail, nose slightly over'),

  -- GRABS (difficulty 3-5)
  ('Melon Grab',         'grab',         3, 'Grabbing backside rail with back hand'),
  ('Indy Grab',          'grab',         3, 'Frontside rail grab with back hand'),
  ('Kickflip Indy',      'grab',         5, 'Kickflip with an Indy grab')

ON CONFLICT (name) DO NOTHING;
