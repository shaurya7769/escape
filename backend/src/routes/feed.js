const express = require('express');
const db = require('../utils/db');

const router = express.Router();

// ============================================
// GET /api/feed — Fetch latest social posts (MOCK)
// ============================================
router.get('/', async (req, res, next) => {
  try {
    const feedQuery = `
      SELECT 
        p.id, 
        p.media_url AS "mediaUrl", 
        p.media_type AS "mediaType", 
        p.caption, 
        p.related_trick AS "relatedTrick", 
        p.likes_count AS "likes",
        json_build_object(
          'name', u.username,
          'avatar', u.avatar_url
        ) AS user,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
      LIMIT 20;
    `;
    
    const { rows } = await db.query(feedQuery);
    res.json({ success: true, data: rows });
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
