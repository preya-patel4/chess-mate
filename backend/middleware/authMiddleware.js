const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isMongoConnected } = require('../config/db');
const { readData, writeData } = require('../config/localStore');

function sanitizeUser(userObj) {
  if (!userObj) return null;
  const plain = userObj.toObject ? userObj.toObject() : { ...userObj };
  delete plain.password;
  return plain;
}

async function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized. Please log in.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'smart_chess_super_secret_key_2026');

    if (isMongoConnected()) {
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ message: 'User account not found.' });
      }
      req.user = sanitizeUser(user);
    } else {
      const data = readData();
      let user = data.users.find((u) => u._id === decoded.id);
      if (!user && decoded.email && decoded.username) {
        user = {
          _id: String(decoded.id),
          username: decoded.username,
          email: decoded.email,
          coins: 50,
          freeHintsRemaining: 3,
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
        data.users.push(user);
        writeData(data);
      }
      if (!user) {
        return res.status(401).json({ message: 'User account not found.' });
      }
      req.user = sanitizeUser(user);
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Session expired or invalid token.' });
  }
}

module.exports = { protect, sanitizeUser };
