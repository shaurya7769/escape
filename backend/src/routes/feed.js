const express = require('express');
const db = require('../utils/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

// ============================================
// GET /api/feed — Fetch latest social posts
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
          'username', u.username,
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
router.post('/:id/like', auth, async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    const userId = req.user.id; 
    
    // UPSERT semantic via conflict (Postgres)
    // Also update the posts table count (simplified logic)
    await db.query('BEGIN');
    
    const toggleQuery = `
      INSERT INTO likes (post_id, user_id) 
      VALUES ($1, $2)
      ON CONFLICT (post_id, user_id) DO NOTHING
      RETURNING *;
    `;
    const { rowCount } = await db.query(toggleQuery, [postId, userId]);
    
    if (rowCount > 0) {
      await db.query('UPDATE posts SET likes_count = likes_count + 1 WHERE id = $1', [postId]);
    }

    await db.query('COMMIT');
    
    res.json({ success: true, message: rowCount > 0 ? 'Post liked' : 'Already liked' });
  } catch (err) {
    await db.query('ROLLBACK');
    next(err);
  }
});

module.exports = router;
