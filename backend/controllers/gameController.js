const Game = require('../models/Game');
const User = require('../models/User');
const { isMongoConnected } = require('../config/db');
const { readData, writeData, createId } = require('../config/localStore');
const { sanitizeUser } = require('../middleware/authMiddleware');
const { getLevelInfo } = require('../services/chessService');
const { getBestMove } = require('../services/stockfishService');

// GET /api/games
async function getGames(req, res, next) {
  try {
    const userId = String(req.user._id);

    if (isMongoConnected()) {
      const games = await Game.find({ userId }).sort({ createdAt: -1 });
      return res.json({ games });
    }

    const data = readData();
    const games = data.games
      .filter((g) => String(g.userId) === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json({ games });
  } catch (error) {
    next(error);
  }
}

// POST /api/games
async function saveGame(req, res, next) {
  try {
    const userId = String(req.user._id);
    const {
      whiteName,
      blackName,
      gameMode = 'computer',
      difficulty = 'easy',
      levelNumber = 1,
      result,
      reason = 'Checkmate',
      moves = [],
      pgn = '',
      duration = 0
    } = req.body;

    if (!result) {
      return res.status(400).json({ message: 'Game result is required.' });
    }

    // Calculate coins & XP earned based on mode and outcome
    let coinsEarned = 0;
    let xpEarned = 20;
    const levelInfo = getLevelInfo(levelNumber);

    if (gameMode === 'computer') {
      if (result === 'win') {
        coinsEarned = levelInfo.coinReward;
        xpEarned = levelInfo.xpReward;
      } else if (result === 'draw') {
        coinsEarned = 15;
        xpEarned = 50;
      } else {
        coinsEarned = 5;
        xpEarned = 20;
      }
    } else if (gameMode === 'online') {
      if (result === 'win') {
        coinsEarned = 75;
        xpEarned = 150;
      } else if (result === 'draw') {
        coinsEarned = 25;
        xpEarned = 60;
      } else {
        coinsEarned = 10;
        xpEarned = 25;
      }
    } else {
      // Local 2-player match completion bonus
      coinsEarned = 20;
      xpEarned = 40;
    }

    let savedGame = null;
    let updatedUser = null;
    let unlockedNewLevel = false;

    if (isMongoConnected()) {
      savedGame = await Game.create({
        userId,
        whitePlayer: whiteName || req.user.username,
        blackPlayer: blackName || 'Computer',
        whiteName: whiteName || req.user.username,
        blackName: blackName || 'Computer',
        gameMode,
        difficulty,
        levelNumber,
        result,
        reason,
        moves,
        pgn,
        duration,
        coinsEarned
      });

      const user = await User.findById(userId);
      user.gamesPlayed += 1;
      if (result === 'win') user.gamesWon += 1;
      else if (result === 'loss') user.gamesLost += 1;
      else user.gamesDrawn += 1;

      user.coins += coinsEarned;
      user.xp += xpEarned;
      user.level = Math.floor(user.xp / 250) + 1;

      if (gameMode === 'computer' && result === 'win') {
        const nextLevel = Math.min(5, Number(levelNumber) + 1);
        if (nextLevel > user.unlockedLevel) {
          user.unlockedLevel = nextLevel;
          unlockedNewLevel = true;
        }
      }

      await user.save();
      updatedUser = sanitizeUser(user);
    } else {
      const data = readData();
      savedGame = {
        _id: createId(),
        userId,
        whitePlayer: whiteName || req.user.username,
        blackPlayer: blackName || 'Computer',
        whiteName: whiteName || req.user.username,
        blackName: blackName || 'Computer',
        gameMode,
        difficulty,
        levelNumber,
        result,
        reason,
        moves,
        pgn,
        duration,
        coinsEarned,
        createdAt: new Date().toISOString()
      };
      data.games.push(savedGame);

      const userIndex = data.users.findIndex((u) => u._id === userId);
      if (userIndex !== -1) {
        const user = data.users[userIndex];
        user.gamesPlayed = (user.gamesPlayed || 0) + 1;
        if (result === 'win') user.gamesWon = (user.gamesWon || 0) + 1;
        else if (result === 'loss') user.gamesLost = (user.gamesLost || 0) + 1;
        else user.gamesDrawn = (user.gamesDrawn || 0) + 1;

        user.coins = (user.coins || 0) + coinsEarned;
        user.xp = (user.xp || 0) + xpEarned;
        user.level = Math.floor(user.xp / 250) + 1;

        if (gameMode === 'computer' && result === 'win') {
          const nextLevel = Math.min(5, Number(levelNumber) + 1);
          if (nextLevel > (user.unlockedLevel || 1)) {
            user.unlockedLevel = nextLevel;
            unlockedNewLevel = true;
          }
        }
        updatedUser = sanitizeUser(user);
      }

      writeData(data);
    }

    return res.status(201).json({
      game: savedGame,
      user: updatedUser,
      coinsEarned,
      xpEarned,
      unlockedNewLevel
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/games/stats
async function getStats(req, res, next) {
  try {
    const userId = String(req.user._id);
    let games = [];

    if (isMongoConnected()) {
      games = await Game.find({ userId }).sort({ createdAt: -1 });
    } else {
      const data = readData();
      games = data.games
        .filter((g) => String(g.userId) === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const totalGames = games.length;
    const wins = games.filter((g) => g.result === 'win').length;
    const losses = games.filter((g) => g.result === 'loss').length;
    const draws = games.filter((g) => g.result === 'draw').length;
    const totalCoinsEarned = games.reduce((sum, g) => sum + (g.coinsEarned || 0), 0);
    const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;

    const byMode = {
      computer: games.filter((g) => g.gameMode === 'computer').length,
      local: games.filter((g) => g.gameMode === 'local').length,
      online: games.filter((g) => g.gameMode === 'online').length
    };

    return res.json({
      stats: {
        totalGames,
        wins,
        losses,
        draws,
        winRate,
        totalCoinsEarned,
        byMode,
        recentGames: games.slice(0, 5)
      }
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/games/ai-move
async function getAiMove(req, res, next) {
  try {
    const { fen, difficulty = 'easy', levelNumber = 1 } = req.body;
    if (!fen) {
      return res.status(400).json({ message: 'Board FEN is required.' });
    }

    const move = getBestMove(fen, difficulty, levelNumber);
    if (!move) {
      return res.status(400).json({ message: 'No legal moves left.' });
    }

    return res.json({ move });
  } catch (error) {
    next(error);
  }
}

module.exports = { getGames, saveGame, getStats, getAiMove };
