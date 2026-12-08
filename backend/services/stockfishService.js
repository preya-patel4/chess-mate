const { Chess } = require('chess.js');

// Piece values used to score a chess position
const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000
};

// Simple bonus table for controlling center squares
const CENTER_SQUARES = new Set(['d4', 'e4', 'd5', 'e5']);
const EXTENDED_CENTER = new Set(['c3', 'd3', 'e3', 'f3', 'c4', 'f4', 'c5', 'f5', 'c6', 'd6', 'e6', 'f6']);

const PIECE_NAMES = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king'
};

// Evaluate board score from White's perspective (positive = good for White)
function evaluateBoard(game) {
  if (game.isCheckmate()) {
    // Side whose turn it is has been checkmated
    return game.turn() === 'w' ? -99999 : 99999;
  }
  if (game.isDraw()) {
    return 0;
  }

  let score = 0;
  const board = game.board();

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (!piece) continue;

      let value = PIECE_VALUES[piece.type] || 0;
      const file = String.fromCharCode(97 + col);
      const rank = String(8 - row);
      const square = file + rank;

      if (CENTER_SQUARES.has(square)) {
        value += 25;
      } else if (EXTENDED_CENTER.has(square)) {
        value += 10;
      }

      // Encourage pawn advancement
      if (piece.type === 'p') {
        const advance = piece.color === 'w' ? 7 - row : row;
        value += advance * 5;
      }

      if (piece.color === 'w') {
        score += value;
      } else {
        score -= value;
      }
    }
  }

  return score;
}

// Put captures and checks first so alpha-beta pruning runs faster
function orderMoves(moves) {
  return moves.sort((a, b) => {
    const scoreA = (a.captured ? 10 : 0) + (a.san.includes('+') ? 5 : 0);
    const scoreB = (b.captured ? 10 : 0) + (b.san.includes('+') ? 5 : 0);
    return scoreB - scoreA;
  });
}

function minimax(game, depth, alpha, beta, isMaximizing) {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game);
  }

  const moves = orderMoves(game.moves({ verbose: true }));

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (const move of moves) {
      game.move(move);
      const score = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      if (score > bestScore) bestScore = score;
      if (score > alpha) alpha = score;
      if (beta <= alpha) break;
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (const move of moves) {
      game.move(move);
      const score = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      if (score < bestScore) bestScore = score;
      if (score < beta) beta = score;
      if (beta <= alpha) break;
    }
    return bestScore;
  }
}

function buildHintExplanation(move, afterCheckmate, afterCheck) {
  const pieceLabel = PIECE_NAMES[move.piece] || 'piece';

  if (afterCheckmate) {
    return `Plays ${move.san} for an immediate checkmate!`;
  }
  if (move.captured) {
    const capturedLabel = PIECE_NAMES[move.captured] || 'piece';
    return `Captures the opponent's ${capturedLabel} on ${move.to} with your ${pieceLabel}.`;
  }
  if (afterCheck) {
    return `Moves your ${pieceLabel} to ${move.to} and puts the enemy king in check.`;
  }
  if (move.flags && (move.flags.includes('k') || move.flags.includes('q'))) {
    return 'Castles your king to safety and connects your rook.';
  }
  if (CENTER_SQUARES.has(move.to)) {
    return `Moves your ${pieceLabel} to ${move.to} to control the center of the board.`;
  }
  return `Develops your ${pieceLabel} from ${move.from} to ${move.to} to improve your position.`;
}

// Compute the best AI move (used for Computer opponent and Hint system)
function getBestMove(fen, difficulty = 'medium', levelNumber = 1) {
  const game = new Chess(fen);
  const legalMoves = orderMoves(game.moves({ verbose: true }));

  if (legalMoves.length === 0) {
    return null;
  }

  // Decide search depth based on difficulty and level
  let depth = 2;
  let beginnerRandomness = false;

  if (difficulty === 'easy' || Number(levelNumber) === 1) {
    depth = 1;
    beginnerRandomness = Number(levelNumber) <= 1;
  } else if (Number(levelNumber) === 2) {
    depth = 1;
  } else if (difficulty === 'medium' || Number(levelNumber) === 3) {
    depth = 2;
  } else if (difficulty === 'hard' || Number(levelNumber) >= 4) {
    depth = 3;
  }

  const isWhiteTurn = game.turn() === 'w';
  const scoredMoves = [];

  for (const move of legalMoves) {
    game.move(move);
    const score = minimax(game, depth - 1, -Infinity, Infinity, !isWhiteTurn);
    game.undo();
    scoredMoves.push({ move, score });
  }

  // Sort from best to worst for the side to move
  scoredMoves.sort((a, b) => (isWhiteTurn ? b.score - a.score : a.score - b.score));

  let chosen = scoredMoves[0].move;

  // For Level 1 / Easy, occasionally pick among top 3 moves so beginners have fun
  if (beginnerRandomness && scoredMoves.length > 1) {
    const topPool = scoredMoves.slice(0, Math.min(3, scoredMoves.length));
    const pickIndex = Math.random() < 0.65 ? 0 : Math.floor(Math.random() * topPool.length);
    chosen = topPool[pickIndex].move;
  }

  game.move(chosen);
  const explanation = buildHintExplanation(chosen, game.isCheckmate(), game.isCheck());

  return {
    from: chosen.from,
    to: chosen.to,
    promotion: chosen.promotion || 'q',
    san: chosen.san,
    fen: game.fen(),
    explanation
  };
}

module.exports = { getBestMove };
