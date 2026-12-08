const User = require('../models/User');
const { isMongoConnected } = require('../config/db');
const { readData, writeData } = require('../config/localStore');
const { sanitizeUser } = require('../middleware/authMiddleware');
const { LEVELS, HINT_COST } = require('../services/chessService');
const { getBestMove } = require('../services/stockfishService');

// GET /api/users/profile
async function getProfile(req, res, next) {
  try {
    return res.json({
      user: req.user,
      levels: LEVELS,
      hintCost: HINT_COST
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/users/settings
async function updateSettings(req, res, next) {
  try {
    const { boardTheme, soundEnabled, username } = req.body;
    const userId = String(req.user._id);

    if (isMongoConnected()) {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }
      if (boardTheme) user.boardTheme = boardTheme;
      if (typeof soundEnabled === 'boolean') user.soundEnabled = soundEnabled;
      if (username && username.trim()) user.username = username.trim();

      await user.save();
      return res.json({ user: sanitizeUser(user) });
    }

    const data = readData();
    const index = data.users.findIndex((u) => u._id === userId);
    if (index === -1) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (boardTheme) data.users[index].boardTheme = boardTheme;
    if (typeof soundEnabled === 'boolean') data.users[index].soundEnabled = soundEnabled;
    if (username && username.trim()) data.users[index].username = username.trim();

    writeData(data);
    return res.json({ user: sanitizeUser(data.users[index]) });
  } catch (error) {
    next(error);
  }
}

// POST /api/users/use-hint
// Uses 1 free hint first; after 3 free hints are used, deducts 25 coins per hint.
async function useHint(req, res, next) {
  try {
    const { fen } = req.body;
    if (!fen) {
      return res.status(400).json({ message: 'Current board position (fen) is required.' });
    }

    const userId = String(req.user._id);
    let currentUser = null;

    if (isMongoConnected()) {
      currentUser = await User.findById(userId);
    } else {
      const data = readData();
      currentUser = data.users.find((u) => u._id === userId);
    }

    if (!currentUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let usedFreeHint = false;

    if (currentUser.freeHintsRemaining > 0) {
      currentUser.freeHintsRemaining -= 1;
      usedFreeHint = true;
    } else if (currentUser.coins >= HINT_COST) {
      currentUser.coins -= HINT_COST;
    } else {
      return res.status(400).json({
        message: `You have no free hints left and need ${HINT_COST} coins for a hint. Win a level to earn more coins!`
      });
    }

    // Generate the best move hint for the current board
    const hint = getBestMove(fen, 'hard', 4);
    if (!hint) {
      return res.status(400).json({ message: 'No legal moves available for a hint.' });
    }

    if (isMongoConnected()) {
      await currentUser.save();
    } else {
      const data = readData();
      const idx = data.users.findIndex((u) => u._id === userId);
      if (idx !== -1) {
        data.users[idx] = currentUser;
        writeData(data);
      }
    }

    return res.json({
      hint,
      usedFreeHint,
      freeHintsRemaining: currentUser.freeHintsRemaining,
      coins: currentUser.coins,
      hintCost: HINT_COST
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getProfile, updateSettings, useHint };
