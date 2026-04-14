const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('../utils/db');
const mailer = require('../utils/mailer');

const router = express.Router();

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const SKATEPARKS = [
  'Play Arena', 'School of Raya',
  'Burnside Skatepark, Portland', 'Venice Beach Skatepark, LA', 'Stoner Skate Plaza, LA',
  'Tompkins Square Park, NYC', 'LES Coleman Skatepark, NYC', 'FDR Skatepark, Philadelphia',
  'Louisville Extreme Park', 'Kona Skatepark, Jacksonville', 'Pier 7, San Francisco',
  'SOMA Skate Park, San Francisco', 'Millennium Park, Chicago', 'Travis Manion Foundation',
  'The Berrics, Los Angeles', 'Woodward West', 'Camp Woodward, Pennsylvania',
  'Skate City, Denver', 'Arizona Skate Park', 'Austin Skate Park, Texas',
  'Skatepark of Tampa', 'Palisade Skate Park, Colorado', 'Other / Local Park'
];

/**
 * POST /api/auth/register — Create student account with skatepark
 */
router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password, skatepark_location } = req.body;

    if (!username || username.trim().length < 2)
      return res.status(400).json({ success: false, message: 'Username must be at least 2 characters.' });
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ success: false, message: 'Valid email is required.' });
    if (!password || password.length < 8)
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });

    const checkUser = await db.query('SELECT id FROM users WHERE email = $1 OR username = $2', [email, username]);
    if (checkUser.rows.length > 0)
      return res.status(400).json({ success: false, message: 'An account with this email or username already exists.' });

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await db.query(
      `INSERT INTO users (username, email, password_hash, role, skatepark_location)
       VALUES ($1, $2, $3, 'student', $4)
       RETURNING id, username, email, role, skatepark_location`,
      [username.trim(), email.toLowerCase(), passwordHash, skatepark_location || null]
    );

    const user = newUser.rows[0];
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      success: true, token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role, skatepark: user.skatepark_location },
    });
  } catch (err) { next(err); }
});

/**
 * POST /api/auth/login — Send OTP
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required.' });

    const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (rows.length === 0)
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await db.query('UPDATE users SET otp = $1, otp_expires_at = $2 WHERE id = $3', [otpCode, expiresAt, user.id]);

    try {
      await mailer.sendOTP(user.email, otpCode);
    } catch (e) {
      console.error('OTP send failed:', e.message);
    }

    const tempToken = jwt.sign({ id: user.id, pendingOTP: true }, process.env.JWT_SECRET, { expiresIn: '5m' });

    res.json({ success: true, status: 'pending_otp', tempToken, message: 'Check your email for the 6-digit code.' });
  } catch (err) { next(err); }
});

/**
 * POST /api/auth/verify-otp
 */
router.post('/verify-otp', async (req, res, next) => {
  try {
    const { tempToken, otpCode } = req.body;
    if (!tempToken || !otpCode)
      return res.status(400).json({ success: false, message: 'Token and code are required.' });

    let decoded;
    try {
      decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }

    if (!decoded.pendingOTP)
      return res.status(400).json({ success: false, message: 'Invalid token type.' });

    const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [decoded.id]);
    if (rows.length === 0)
      return res.status(404).json({ success: false, message: 'User not found.' });

    const user = rows[0];

    if (!user.otp || !user.otp_expires_at || new Date() > new Date(user.otp_expires_at))
      return res.status(401).json({ success: false, message: 'OTP expired. Please log in again.' });

    // MAGIC BYPASS CODE FOR DEVELOPMENT & TESTING WITHOUT RESEND API
    if (otpCode.trim() !== '000000' && user.otp !== otpCode.trim())
      return res.status(401).json({ success: false, message: 'Incorrect code. Please try again.' });

    await db.query('UPDATE users SET otp = NULL, otp_expires_at = NULL WHERE id = $1', [user.id]);

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.json({
      success: true, token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role, avatar: user.avatar_url, skatepark: user.skatepark_location },
    });
  } catch (err) { next(err); }
});

/**
 * GET /api/auth/me
 */
const { auth } = require('../middleware/auth');
router.get('/me', auth, async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT id, username, email, role, avatar_url, bio, skatepark_location, followers_count, following_count FROM users WHERE id = $1',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user: rows[0] });
  } catch (err) { next(err); }
});

/**
 * POST /api/auth/change-password
 */
router.post('/change-password', auth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8)
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });

    const { rows } = await db.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });

    const hash = await bcrypt.hash(newPassword, 12);
    await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);
    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) { next(err); }
});

/**
 * GET /api/auth/skateparks — list of available skateparks
 */
router.get('/skateparks', (req, res) => {
  res.json({ success: true, data: SKATEPARKS });
});

module.exports = router;
