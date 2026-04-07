const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// ============================================
// MOCK DATA FOR STANDALONE VERIFICATION
// ============================================
const MOCK_DATA = {
  users: [
    { id: '00000000-0000-0000-0000-000000000001', username: 'Alex_Coach', email: 'alex@skate.academy', role: 'coach' },
    { id: '00000000-0000-0000-0000-000000000002', username: 'Skate_Student', email: 'skater@skate.academy', role: 'student' },
  ],
  posts: [
    { id: 'post-1', user_id: '00000000-0000-0000-0000-000000000001', media_url: 'https://images.unsplash.com/photo-1547447134-cd3f5c716030', media_type: 'image', caption: 'Starting the week with a kickflip! 🛹', likes_count: 42, created_at: new Date() },
    { id: 'post-2', user_id: '00000000-0000-0000-0000-000000000002', media_url: 'https://images.unsplash.com/photo-1520156582985-31368bd1f075', media_type: 'image', caption: 'Sunset session 🌅', likes_count: 89, created_at: new Date() },
  ],
  batches: [
    { id: 'batch-1', name: 'Morning Shredders', description: 'Early morning technical session', coach_id: '00000000-0000-0000-0000-000000000001', venue: 'Burnside Skatepark', schedule: 'Mon, Wed, Fri - 8:00 AM', created_at: new Date() },
    { id: 'batch-2', name: 'Weekend Warriors', description: 'Weekend freestyle jam', coach_id: '00000000-0000-0000-0000-000000000001', venue: 'Venice Beach Bowl', schedule: 'Sat, Sun - 10:00 AM', created_at: new Date() },
  ],
  enrollments: [
    { batch_id: 'batch-1', student_id: '00000000-0000-0000-0000-000000000002', enrolled_at: new Date() },
  ],
  trick_mastery: [
    { user_id: '00000000-0000-0000-0000-000000000002', trick_name: 'Ollie', status: 'mastered' },
    { user_id: '00000000-0000-0000-0000-000000000002', trick_name: 'Kickflip', status: 'learning' },
    { user_id: '00000000-0000-0000-0000-000000000002', trick_name: 'Heelflip', status: 'learning' },
  ],
};

/**
 * Execute a SQL query (with mock fallback)
 * @param {string} text - SQL query text
 * @param {Array} params - Query parameters
 */
const query = async (text, params) => {
  if (!process.env.DATABASE_URL) {
    const q = text.toLowerCase();

    // --- Social Feed ---
    if (q.includes('from posts')) {
      return { 
        rows: MOCK_DATA.posts.map(p => ({
          ...p,
          user: { username: 'Coach Alex', avatar: 'https://i.pravatar.cc/150?u=alex' },
          comments: 4
        })) 
      };
    }

    // --- User Lookup (login) ---
    if (q.includes('from users where email')) {
      const user = MOCK_DATA.users.find(u => u.email === params[0]);
      return { rows: user ? [{ ...user, password_hash: '$2b$10$SampleHash' }] : [] };
    }

    // --- Batches ---
    if (q.includes('from batches where coach_id')) {
      return { rows: MOCK_DATA.batches.filter(b => b.coach_id === params[0]) };
    }
    if (q.includes('from batches b') && q.includes('join enrollments')) {
      const enrolled = MOCK_DATA.enrollments.filter(e => e.student_id === params[0]);
      return { rows: enrolled.map(e => MOCK_DATA.batches.find(b => b.id === e.batch_id)).filter(Boolean) };
    }
    if (q.includes('from batches where id')) {
      return { rows: MOCK_DATA.batches.filter(b => b.id === params[0]) };
    }
    if (q.includes('from batches order')) {
      return { rows: MOCK_DATA.batches };
    }

    // --- Enrollments (student list for a batch) ---
    if (q.includes('from users u') && q.includes('join enrollments')) {
      const batchId = params[0];
      const enrolled = MOCK_DATA.enrollments.filter(e => e.batch_id === batchId);
      return { rows: enrolled.map(e => {
        const u = MOCK_DATA.users.find(u => u.id === e.student_id);
        return u ? { ...u, avatar_url: 'https://i.pravatar.cc/150?u=student', enrolled_at: e.enrolled_at } : null;
      }).filter(Boolean) };
    }

    // --- Stats: COUNT queries ---
    if (q.includes('count(*)') && q.includes('from batches where coach_id')) {
      return { rows: [{ count: String(MOCK_DATA.batches.filter(b => b.coach_id === params[0]).length) }] };
    }
    if (q.includes('count(distinct student_id)')) {
      return { rows: [{ count: String(new Set(MOCK_DATA.enrollments.map(e => e.student_id)).size) }] };
    }
    if (q.includes('count(*)') && q.includes('trick_mastery') && q.includes('mastered')) {
      return { rows: [{ count: String(MOCK_DATA.trick_mastery.filter(t => t.user_id === params[0] && t.status === 'mastered').length) }] };
    }
    if (q.includes('count(*)') && q.includes('trick_mastery')) {
      return { rows: [{ count: String(MOCK_DATA.trick_mastery.filter(t => t.user_id === params[0]).length) }] };
    }
    if (q.includes('count(*)') && q.includes('from users')) {
      return { rows: [{ count: String(MOCK_DATA.users.length) }] };
    }
    if (q.includes('count(*)') && q.includes('from batches')) {
      return { rows: [{ count: String(MOCK_DATA.batches.length) }] };
    }

    // --- Next session for student ---
    if (q.includes('from batches b') && q.includes('limit 1')) {
      const enrolled = MOCK_DATA.enrollments.find(e => e.student_id === params[0]);
      if (enrolled) {
        const batch = MOCK_DATA.batches.find(b => b.id === enrolled.batch_id);
        return { rows: batch ? [{ venue: batch.venue, schedule: batch.schedule }] : [] };
      }
      return { rows: [] };
    }

    // --- Fallback ---
    return { rows: [], rowCount: 0 };
  }
  return pool.query(text, params);
};

/**
 * Test the database connection
 */
const testConnection = async () => {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
};

module.exports = {
  query,
  testConnection,
};

