const express = require('express');
const feedRoutes = require('./feed');
const authRoutes = require('./auth');
const batchRoutes = require('./batches');
const statRoutes = require('./stats');

const router = express.Router();

// Authentication Routes
router.use('/auth', authRoutes);

// Social Media Routes
router.use('/feed', feedRoutes);

// Management Routes
router.use('/batches', batchRoutes);

// Business Intelligence Routes
router.use('/stats', statRoutes);

// Health check inside API
router.get('/status', (req, res) => {
  res.json({ success: true, message: 'Social API Offline - Check /health for full details' });
});

module.exports = router;
