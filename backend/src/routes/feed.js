const express = require('express');
const db = require('../utils/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

// ============================================
// GET /api/feed — Fetch latest social posts
// ============================================
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const offset = (page - 1) * limit;

    const feedQuery = `
      SELECT 
        p.id, 
        p.media_url AS "mediaUrl", 
        p.media_type AS "mediaType", 
        p.caption, 
        p.related_trick AS "relatedTrick", 
        p.likes_count AS "likes",
        p.user_id AS "userId",
        p.created_at AS "createdAt",
        json_build_object(
          'username', u.username,
          'avatar', u.avatar_url
        ) AS user,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2;
    `;
    
    const { rows } = await db.query(feedQuery, [limit, offset]);
    res.json({ success: true, data: rows, page, limit });
  } catch (err) {
    next(err);
  }
});

const { upload, uploadToSupabase } = require('../utils/storage');

// ============================================
// POST /api/feed — Create a new post (with media upload)
// ============================================
router.post('/', auth, upload.single('mediaFile'), async (req, res, next) => {
  try {
    let { mediaUrl, mediaType, caption, relatedTrick } = req.body;

    // Detect media type automatically if file is uploaded
    if (req.file) {
       mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
       // Upload buffer to Supabase
       mediaUrl = await uploadToSupabase(req.file);
    }

    if (!mediaUrl || !mediaType) {
      return res.status(400).json({ success: false, message: 'media file (or URL) and mediaType are required.' });
    }

    if (!['image', 'video'].includes(mediaType)) {
      return res.status(400).json({ success: false, message: 'mediaType must be "image" or "video".' });
    }

    const insertQuery = `
      INSERT INTO posts (user_id, media_url, media_type, caption, related_trick)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, media_url AS "mediaUrl", media_type AS "mediaType", caption, related_trick AS "relatedTrick", likes_count AS "likes", created_at AS "createdAt"
    `;

    const { rows } = await db.query(insertQuery, [
      req.user.id,
      mediaUrl,
      mediaType,
      caption || null,
      relatedTrick || null,
    ]);

    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
});

// ============================================
// DELETE /api/feed/:id — Delete own post
// ============================================
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    const userId = req.user.id;

    // Only allow owner or admin to delete
    const check = await db.query('SELECT user_id FROM posts WHERE id = $1', [postId]);
    if (check.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    if (check.rows[0].user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post.' });
    }

    await db.query('DELETE FROM posts WHERE id = $1', [postId]);
    res.json({ success: true, message: 'Post deleted.' });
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

    const client = await db.getClient();
    try {
      await client.query('BEGIN');

      // Check if already liked
      const existing = await client.query(
        'SELECT 1 FROM likes WHERE post_id = $1 AND user_id = $2',
        [postId, userId]
      );

      if (existing.rows.length > 0) {
        // Unlike
        await client.query('DELETE FROM likes WHERE post_id = $1 AND user_id = $2', [postId, userId]);
        await client.query('UPDATE posts SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = $1', [postId]);
        await client.query('COMMIT');
        res.json({ success: true, message: 'Post unliked', liked: false });
      } else {
        // Like
        await client.query('INSERT INTO likes (post_id, user_id) VALUES ($1, $2)', [postId, userId]);
        await client.query('UPDATE posts SET likes_count = likes_count + 1 WHERE id = $1', [postId]);
        await client.query('COMMIT');
        res.json({ success: true, message: 'Post liked', liked: true });
      }
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    next(err);
  }
});

// ============================================
// GET /api/feed/:id/comments — Get comments
// ============================================
router.get('/:id/comments', async (req, res, next) => {
  try {
    const { id: postId } = req.params;

    const commentsQuery = `
      SELECT 
        c.id, c.content, c.created_at AS "createdAt",
        json_build_object('username', u.username, 'avatar', u.avatar_url) AS user
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = $1
      ORDER BY c.created_at ASC
    `;

    const { rows } = await db.query(commentsQuery, [postId]);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

// ============================================
// POST /api/feed/:id/comments — Add comment
// ============================================
router.post('/:id/comments', auth, async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Comment content is required.' });
    }

    const insertQuery = `
      INSERT INTO comments (post_id, user_id, content)
      VALUES ($1, $2, $3)
      RETURNING id, content, created_at AS "createdAt"
    `;

    const { rows } = await db.query(insertQuery, [postId, req.user.id, content.trim()]);

    // Get the user info for response
    const userResult = await db.query(
      'SELECT username, avatar_url FROM users WHERE id = $1',
      [req.user.id]
    );

    res.status(201).json({
      success: true,
      data: {
        ...rows[0],
        user: {
          username: userResult.rows[0].username,
          avatar: userResult.rows[0].avatar_url,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
