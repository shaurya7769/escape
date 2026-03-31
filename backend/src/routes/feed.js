const express = require('express');
const db = require('../utils/db');

const router = express.Router();

// ============================================
// GET /api/feed — Fetch latest social posts
// ============================================
router.get('/', async (req, res, next) => {
  try {
    const feedQuery = `
      SELECT 
        p.id, p.media_url, p.media_type, p.caption, p.created_at,
        u.id as user_id, u.name as user_name, u.avatar_url,
        (SELECT count(*) FROM likes WHERE post_id = p.id) as likes_count,
        (SELECT count(*) FROM comments WHERE post_id = p.id) as comments_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
      LIMIT 20
    `;
    const { rows } = await db.query(feedQuery);
    
    // Transform rows slightly for the frontend Mockup structure
    const formattedFeed = rows.map(post => ({
      id: post.id,
      user: { name: post.user_name, avatar: post.avatar_url || 'https://i.pravatar.cc/150' },
      mediaUrl: post.media_url,
      mediaType: post.media_type,
      caption: post.caption,
      likes: parseInt(post.likes_count),
      comments: parseInt(post.comments_count)
    }));

    res.json({ success: true, data: formattedFeed });
  } catch (err) {
    next(err);
  }
});

// ============================================
// POST /api/feed/:id/like — Toggle a like
// ============================================
router.post('/:id/like', async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    // Mock user_id for now until auth middleware is restored
    const userId = '00000000-0000-0000-0000-000000000000'; 
    
    // UPSERT semantic via conflict (Postgres)
    const toggleQuery = `
      INSERT INTO likes (post_id, user_id) 
      VALUES ($1, $2)
      ON CONFLICT (post_id, user_id) DO NOTHING
    `;
    await db.query(toggleQuery, [postId, userId]);
    res.json({ success: true, message: 'Post liked' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
