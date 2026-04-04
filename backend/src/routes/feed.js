const express = require('express');
const db = require('../utils/db');

const router = express.Router();

// ============================================
// GET /api/feed — Fetch latest social posts (MOCK)
// ============================================
router.get('/', async (req, res, next) => {
  try {
    const mockFeed = [
      {
        id: '1',
        user: { name: "Coach Alex", avatar: "https://i.pravatar.cc/150?u=alex" },
        mediaUrl: "https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4",
        mediaType: "video",
        caption: "Standalone version running! No database needed. #skate",
        likes: 42,
        comments: 7
      },
      {
        id: '2',
        user: { name: "SkateStudent", avatar: "https://i.pravatar.cc/150?u=student" },
        mediaUrl: "https://images.unsplash.com/photo-1564982752979-3f7cb9a4ca47",
        mediaType: "image",
        caption: "Sunset at the park. #lifestyle",
        likes: 12,
        comments: 2
      }
    ];

    res.json({ success: true, data: mockFeed });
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
