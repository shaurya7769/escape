const express = require('express');
const db = require('../utils/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

/**
 * @desc    Get batches for current user (Coach seeing their own, Student seeing enrolled)
 * @route   GET /api/batches
 */
router.get('/', auth, async (req, res, next) => {
  try {
    const { id: userId, role } = req.user;
    let batchesQuery;
    let params = [];

    if (role === 'coach') {
      batchesQuery = 'SELECT * FROM batches WHERE coach_id = $1 ORDER BY created_at DESC';
      params = [userId];
    } else if (role === 'student') {
      batchesQuery = `
        SELECT b.* FROM batches b
        JOIN enrollments e ON b.id = e.batch_id
        WHERE e.student_id = $1
        ORDER BY b.created_at DESC
      `;
      params = [userId];
    } else {
      // Admin sees everything
      batchesQuery = 'SELECT * FROM batches ORDER BY created_at DESC';
    }

    const { rows } = await db.query(batchesQuery, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * @desc    Get detailed batch information including students
 * @route   GET /api/batches/:id
 */
router.get('/:id', auth, async (req, res, next) => {
  try {
    const { id: batchId } = req.params;
    
    // Batch base data
    const batchResult = await db.query('SELECT * FROM batches WHERE id = $1', [batchId]);
    if (batchResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    const batch = batchResult.rows[0];

    // Enrolled students
    const studentsResult = await db.query(`
      SELECT u.id, u.username, u.avatar_url, e.enrolled_at
      FROM users u
      JOIN enrollments e ON u.id = e.student_id
      WHERE e.batch_id = $1
    `, [batchId]);

    res.json({
      success: true,
      data: {
        ...batch,
        students: studentsResult.rows
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
