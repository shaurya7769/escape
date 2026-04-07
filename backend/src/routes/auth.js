const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const db = require('../utils/db');

const router = express.Router();

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 */
router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;

    // Check if user exists
    const checkUser = await db.query('SELECT * FROM users WHERE email = $1 OR username = $2', [email, username]);
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert user
    const newUser = await db.query(
      'INSERT INTO users (username, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role',
      [username, email, passwordHash, role || 'student']
    );

    const user = newUser.rows[0];

    // Create token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'fallback_secret_for_dev_only',
      { expiresIn: '30d' }
    );

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // find user
    const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = rows[0];

    // check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // check if 2FA is enabled
    if (user.two_factor_enabled) {
      // Return a temporary token just for 2FA validation
      const tempToken = jwt.sign(
        { id: user.id, pending2FA: true },
        process.env.JWT_SECRET || 'fallback_secret_for_dev_only',
        { expiresIn: '5m' }
      );
      return res.json({
        success: true,
        status: 'pending_2fa',
        tempToken,
        message: '2FA verification required'
      });
    }

    // sign token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'fallback_secret_for_dev_only',
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar_url,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @desc    Verify 2FA for login
 * @route   POST /api/auth/2fa/login
 */
router.post('/2fa/login', async (req, res, next) => {
  try {
    const { tempToken, totpCode } = req.body;

    if (!tempToken || !totpCode) {
      return res.status(400).json({ success: false, message: 'Token and code are required' });
    }

    // Verify temp token
    let decoded;
    try {
      decoded = jwt.verify(tempToken, process.env.JWT_SECRET || 'fallback_secret_for_dev_only');
    } catch (e) {
      return res.status(401).json({ success: false, message: 'Invalid or expired 2FA token' });
    }

    if (!decoded.pending2FA) {
      return res.status(400).json({ success: false, message: 'Invalid token type' });
    }

    // Get user
    const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [decoded.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const user = rows[0];

    // Verify code
    const isVerified = speakeasy.totp.verify({
      secret: user.two_factor_secret,
      encoding: 'base32',
      token: totpCode,
      window: 1 // Allow 30 seconds drift before and after
    });

    if (!isVerified) {
      return res.status(401).json({ success: false, message: 'Invalid 2FA code' });
    }

    // Issue real token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'fallback_secret_for_dev_only',
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar_url,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 */
const { auth } = require('../middleware/auth');
router.get('/me', auth, async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT id, username, email, role, avatar_url FROM users WHERE id = $1', [req.user.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    next(err);
  }
});

/**
 * @desc    Setup 2FA for current user
 * @route   POST /api/auth/2fa/setup
 */
router.post('/2fa/setup', auth, async (req, res, next) => {
  try {
    const secret = speakeasy.generateSecret({ length: 20, name: `Skate CMS (${req.user.role})` });

    await db.query('UPDATE users SET two_factor_secret = $1 WHERE id = $2', [secret.base32, req.user.id]);

    QRCode.toDataURL(secret.otpauth_url, (err, data_url) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Error generating QR code' });
      }
      res.json({
        success: true,
        secret: secret.base32,
        qrCodeUrl: data_url
      });
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @desc    Verify and enable 2FA for current user
 * @route   POST /api/auth/2fa/verify
 */
router.post('/2fa/verify', auth, async (req, res, next) => {
  try {
    const { token } = req.body;
    
    const { rows } = await db.query('SELECT two_factor_secret FROM users WHERE id = $1', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    
    const userSecret = rows[0].two_factor_secret;

    const isVerified = speakeasy.totp.verify({
      secret: userSecret,
      encoding: 'base32',
      token,
      window: 1
    });

    if (isVerified) {
      await db.query('UPDATE users SET two_factor_enabled = true WHERE id = $1', [req.user.id]);
      res.json({ success: true, message: '2FA enabled successfully' });
    } else {
      res.status(400).json({ success: false, message: 'Invalid 2FA code' });
    }
  } catch (err) {
    next(err);
  }
});

/**
 * @desc    Disable 2FA for current user
 * @route   POST /api/auth/2fa/disable
 */
router.post('/2fa/disable', auth, async (req, res, next) => {
  try {
    const { token } = req.body;
    
    const { rows } = await db.query('SELECT two_factor_secret FROM users WHERE id = $1', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    
    const userSecret = rows[0].two_factor_secret;

    const isVerified = speakeasy.totp.verify({
      secret: userSecret,
      encoding: 'base32',
      token,
      window: 1
    });

    if (isVerified) {
      await db.query('UPDATE users SET two_factor_enabled = false, two_factor_secret = NULL WHERE id = $1', [req.user.id]);
      res.json({ success: true, message: '2FA disabled successfully' });
    } else {
      res.status(400).json({ success: false, message: 'Invalid 2FA code' });
    }
  } catch (err) {
    next(err);
  }
});

module.exports = router;
