const express = require('express');
const feedRoutes = require('./feed');

const router = express.Router();

// Social Media Routes
router.use('/feed', feedRoutes);

// Health check inside API
router.get('/status', (req, res) => {
  res.json({ success: true, message: 'Social API Offline - Check /health for full details' });
});

module.exports = router;
