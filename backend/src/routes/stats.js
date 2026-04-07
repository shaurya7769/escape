const express = require('express');
const db = require('../utils/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

/**
 * @desc    Get dashboard summary statistics
 * @route   GET /api/stats/summary
 */
router.get('/summary', auth, async (req, res, next) => {
  try {
    const { id: userId, role } = req.user;
    let summary = {};

    if (role === 'coach') {
      const { rows: batchRows } = await db.query('SELECT COUNT(*) FROM batches WHERE coach_id = $1', [userId]);
      const { rows: studentRows } = await db.query(`
        SELECT COUNT(DISTINCT student_id) FROM enrollments e
        JOIN batches b ON e.batch_id = b.id
        WHERE b.coach_id = $1
      `, [userId]);

      summary = {
        activeBatches: parseInt(batchRows[0].count),
        totalStudents: parseInt(studentRows[0].count),
      };
    } else if (role === 'student') {
      const { rows: masteryRows } = await db.query('SELECT COUNT(*) FROM trick_mastery WHERE user_id = $1 AND status = $2', [userId, 'mastered']);
      const { rows: totalRows } = await db.query('SELECT COUNT(*) FROM trick_mastery WHERE user_id = $1', [userId]);
      const { rows: nextBatchRows } = await db.query(`
        SELECT b.venue, b.schedule FROM batches b
        JOIN enrollments e ON b.id = e.batch_id
        WHERE e.student_id = $1
        LIMIT 1
      `, [userId]);

      summary = {
        masteredTricks: parseInt(masteryRows[0].count),
        totalTricks: parseInt(totalRows[0].count),
        nextSession: nextBatchRows[0] || { venue: 'Burnside Skatepark', schedule: 'TBD' }
      };
    } else {
      // Admin stats
      const { rows: poolRows } = await db.query('SELECT COUNT(*) FROM users');
      const { rows: poolBatches } = await db.query('SELECT COUNT(*) FROM batches');
      summary = {
        totalUsers: parseInt(poolRows[0].count),
        totalBatches: parseInt(poolBatches[0].count),
        status: 'ONLINE'
      };
    }

    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
