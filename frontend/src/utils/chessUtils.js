export const HINT_COST = 25;
export const FREE_HINTS_INITIAL = 3;

export const LEVELS = [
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

export const BOARD_THEMES = {
  classic: {
    name: 'Classic Wood',
    light: '#e8d0aa',
    dark: '#a87447'
  },
  emerald: {
    name: 'Tournament Emerald',
    light: '#eeeed2',
    dark: '#769656'
  },
  ocean: {
    name: 'Ocean Slate',
    light: '#dee3e6',
    dark: '#5b84a2'
  },
  cyber: {
    name: 'Midnight Amber',
    light: '#d8cfc4',
    dark: '#59483b'
  }
};

export const PIECE_SYMBOLS = {
  w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' },
  b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' }
};

export function formatTime(seconds) {
  if (seconds === null || seconds === undefined) return '∞';
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Compare current board pieces with starting counts to list captured pieces
export function getCapturedPieces(game) {
  const startCounts = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const currentWhite = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  const currentBlack = { p: 0, n: 0, b: 0, r: 0, q: 0 };

  const board = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.type === 'k') continue;
      if (piece.color === 'w') currentWhite[piece.type] += 1;
      else currentBlack[piece.type] += 1;
    }
  }

  const capturedByWhite = [];
  const capturedByBlack = [];
  const order = ['q', 'r', 'b', 'n', 'p'];

  for (const type of order) {
    const lostBlack = startCounts[type] - currentBlack[type];
    for (let i = 0; i < lostBlack; i++) {
      capturedByWhite.push(PIECE_SYMBOLS.b[type]);
    }
    const lostWhite = startCounts[type] - currentWhite[type];
    for (let i = 0; i < lostWhite; i++) {
      capturedByBlack.push(PIECE_SYMBOLS.w[type]);
    }
  }

  return { capturedByWhite, capturedByBlack };
}

// Simple browser sound effect using Web Audio API (no external audio files needed)
export function playMoveSound(type = 'move', enabled = true) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'capture') {
      osc.frequency.value = 320;
    } else if (type === 'check') {
      osc.frequency.value = 540;
    } else if (type === 'gameover') {
      osc.frequency.value = 660;
    } else {
      osc.frequency.value = 240;
    }

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch (err) {
    // Ignore audio errors when browser blocks autoplay
  }
}
