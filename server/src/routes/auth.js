const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { authMiddleware, signToken } = require('../middleware/auth');
const { isUsernameOnline } = require('../utils/onlineTracker');

const router = express.Router();

const AVATAR_COLORS = ['#2563EB', '#22C55E', '#F97316', '#EC4899', '#8B5CF6'];

function pickAvatarColor(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function validateUsername(username = '') {
  const trimmed = String(username).trim();
  if (trimmed.length < 3 || trimmed.length > 20) {
    return 'Username must be between 3 and 20 characters.';
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(trimmed)) {
    return 'Username can only use letters, numbers, "_", ".", and "-".';
  }
  return null;
}

// Guest login
router.post('/guest', async (req, res) => {
  try {
    const rawUsername = req.body?.username || '';
    const err = validateUsername(rawUsername);
    if (err) return res.status(400).json({ error: err });

    const username = rawUsername.trim();
    const usernameLower = username.toLowerCase();

    if (isUsernameOnline(username)) {
      return res.status(409).json({
        error: 'That username is currently in use by an online user.',
      });
    }

    let user = await User.findOne({ usernameLower });
    if (user && !user.isGuest) {
      return res.status(409).json({
        error: 'This username belongs to a registered account. Please sign in.',
      });
    }

    if (!user) {
      user = await User.create({
        username,
        usernameLower,
        displayName: username,
        isGuest: true,
        avatarColor: pickAvatarColor(username),
        joinedAt: new Date(),
        lastSeenAt: new Date(),
      });
    } else {
      user.lastSeenAt = new Date();
      await user.save();
    }

    const token = signToken(user);
    return res.json({ user: user.toPublicJSON(true), token });
  } catch (err) {
    console.error('Guest login error:', err);
    return res.status(500).json({ error: 'Unable to start guest session.' });
  }
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { displayName = '', username: rawUsername = '', email = '', password = '' } =
      req.body || {};

    const usernameErr = validateUsername(rawUsername);
    if (usernameErr) return res.status(400).json({ error: usernameErr });

    const trimmedEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const username = rawUsername.trim();
    const usernameLower = username.toLowerCase();

    const existing = await User.findOne({
      $or: [{ usernameLower }, { email: trimmedEmail }],
    });
    if (existing) {
      return res.status(409).json({
        error: 'An account with that username or email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      usernameLower,
      displayName: String(displayName).trim() || username,
      email: trimmedEmail,
      passwordHash,
      isGuest: false,
      avatarColor: pickAvatarColor(username),
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });

    const token = signToken(user);
    return res.status(201).json({ user: user.toPublicJSON(true), token });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Unable to create account.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { identifier = '', password = '' } = req.body || {};
    const key = String(identifier).trim().toLowerCase();
    if (!key || !password) {
      return res.status(400).json({ error: 'Username/email and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ usernameLower: key }, { email: key }],
      isGuest: false,
    }).select('+passwordHash');

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    user.lastSeenAt = new Date();
    await user.save();

    const token = signToken(user);
    return res.json({ user: user.toPublicJSON(true), token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to sign in.' });
  }
});

// Current session
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    return res.json({ user: user.toPublicJSON(true) });
  } catch (err) {
    console.error('Get me error:', err);
    return res.status(500).json({ error: 'Unable to verify session.' });
  }
});

module.exports = router;
