const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isMongoConnected } = require('../config/db');
const { readData, writeData, createId } = require('../config/localStore');
const { sanitizeUser } = require('../middleware/authMiddleware');
const { FREE_HINTS_INITIAL } = require('../services/chessService');

function generateToken(userOrId) {
  const payload =
    userOrId && typeof userOrId === 'object' && userOrId._id
      ? {
          id: String(userOrId._id),
          username: userOrId.username,
          email: userOrId.email
        }
      : { id: String(userOrId) };

  return jwt.sign(
    payload,
    process.env.JWT_SECRET || 'smart_chess_super_secret_key_2026',
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
async function registerUser(req, res, next) {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Please provide username, email, and password.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim();
    const hashedPassword = await bcrypt.hash(password, 10);

    if (isMongoConnected()) {
      const existing = await User.findOne({
        $or: [{ email: cleanEmail }, { username: cleanUsername }]
      });
      if (existing) {
        return res.status(400).json({ message: 'Username or email already exists.' });
      }

      const user = await User.create({
        username: cleanUsername,
        email: cleanEmail,
        password: hashedPassword,
        coins: 50,
        freeHintsRemaining: FREE_HINTS_INITIAL,
        level: 1,
        unlockedLevel: 1,
        xp: 0,
        streak: 1
      });

      const token = generateToken(user);
      return res.status(201).json({ token, user: sanitizeUser(user) });
    }

    // Local JSON fallback
    const data = readData();
    const existingLocal = data.users.find(
      (u) => u.email === cleanEmail || u.username.toLowerCase() === cleanUsername.toLowerCase()
    );
    if (existingLocal) {
      return res.status(400).json({ message: 'Username or email already exists.' });
    }

    const newUser = {
      _id: createId(),
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
      coins: 50,
      freeHintsRemaining: FREE_HINTS_INITIAL,
      level: 1,
      unlockedLevel: 1,
      xp: 0,
      streak: 1,
      gamesPlayed: 0,
      gamesWon: 0,
      gamesLost: 0,
      gamesDrawn: 0,
      boardTheme: 'classic',
      soundEnabled: true,
      createdAt: new Date().toISOString()
    };

    data.users.push(newUser);
    writeData(data);

    const token = generateToken(newUser);
    return res.status(201).json({ token, user: sanitizeUser(newUser) });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    let user = null;

    if (isMongoConnected()) {
      user = await User.findOne({ email: cleanEmail });
    } else {
      const data = readData();
      user = data.users.find((u) => u.email === cleanEmail);
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
}

module.exports = { registerUser, loginUser };
