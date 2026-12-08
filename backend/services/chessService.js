const { Chess } = require('chess.js');

const HINT_COST = 25;
const FREE_HINTS_INITIAL = 3;

const LEVELS = [
  {
    level: 1,
    name: 'Beginner Pawn',
    difficulty: 'easy',
    coinReward: 50,
    xpReward: 100,
    description: 'Friendly AI that plays simple moves. Great for getting started.'
  },
  {
    level: 2,
    name: 'Club Knight',
    difficulty: 'easy',
    coinReward: 100,
    xpReward: 180,
    description: 'Looks for basic captures and avoids simple traps.'
  },
  {
    level: 3,
    name: 'Tactical Bishop',
    difficulty: 'medium',
    coinReward: 150,
    xpReward: 280,
    description: 'Thinks two moves ahead and spots tactical forks.'
  },
  {
    level: 4,
    name: 'Royal Rook',
    difficulty: 'hard',
    coinReward: 250,
    xpReward: 400,
    description: 'Strong positional play with sharp tactical awareness.'
  },
  {
    level: 5,
    name: 'Grandmaster Crown',
    difficulty: 'hard',
    coinReward: 400,
    xpReward: 600,
    description: 'Deep calculation and ruthless endgame precision.'
  }
];

function getLevelInfo(levelNumber) {
  const num = Number(levelNumber) || 1;
  return LEVELS.find((item) => item.level === num) || LEVELS[0];
}

// Safely try a move on a FEN string and return updated game state
function validateMove(fen, moveInput) {
  const game = new Chess(fen);
  try {
    const move = game.move(moveInput);
    if (!move) {
      return { valid: false, error: 'Illegal move' };
    }
    return {
      valid: true,
      move,
      fen: game.fen(),
      turn: game.turn(),
      isCheck: game.isCheck(),
      isCheckmate: game.isCheckmate(),
      isDraw: game.isDraw(),
      isGameOver: game.isGameOver()
    };
  } catch (err) {
    return { valid: false, error: 'Invalid move format or illegal move' };
  }
}

module.exports = {
  HINT_COST,
  FREE_HINTS_INITIAL,
  LEVELS,
  getLevelInfo,
  validateMove
};
