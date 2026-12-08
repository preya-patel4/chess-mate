import { useRef, useState } from 'react';
import { Chess } from 'chess.js';

export function useChessGame(initialFen) {
  const gameRef = useRef(new Chess(initialFen));
  const startFen = gameRef.current.fen();

  const [fen, setFen] = useState(startFen);
  const [fenHistory, setFenHistory] = useState([startFen]);
  const [moveHistory, setMoveHistory] = useState([]);
  const [lastMove, setLastMove] = useState(null);
  // viewIndex is null when viewing the live board; otherwise it holds the move index being rewound
  const [viewIndex, setViewIndex] = useState(null);

  const game = gameRef.current;

  function makeMove(from, to, promotion = 'q') {
    try {
      const move = game.move({ from, to, promotion });
      if (!move) return null;

      const updatedFen = game.fen();
      setFen(updatedFen);
      setFenHistory((prev) => [...prev, updatedFen]);
      setMoveHistory((prev) => [...prev, move]);
      setLastMove({ from: move.from, to: move.to });
      setViewIndex(null);
      return move;
    } catch (err) {
      return null;
    }
  }

  function undoMove(steps = 1) {
    let undoneCount = 0;
    for (let i = 0; i < steps; i++) {
      const undone = game.undo();
      if (undone) undoneCount += 1;
    }
    if (undoneCount === 0) return false;

    const updatedFen = game.fen();
    setFen(updatedFen);
    setFenHistory((prev) => prev.slice(0, Math.max(1, prev.length - undoneCount)));
    setMoveHistory((prev) => {
      const trimmed = prev.slice(0, Math.max(0, prev.length - undoneCount));
      const last = trimmed[trimmed.length - 1];
      setLastMove(last ? { from: last.from, to: last.to } : null);
      return trimmed;
    });
    setViewIndex(null);
    return true;
  }

  function resetGame(customFen) {
    gameRef.current = new Chess(customFen);
    const freshFen = gameRef.current.fen();
    setFen(freshFen);
    setFenHistory([freshFen]);
    setMoveHistory([]);
    setLastMove(null);
    setViewIndex(null);
  }

  // Load an external position (used by Online multiplayer sync)
  function syncExternalState(newFen, newMoves = [], newFenHistory = null) {
    gameRef.current = new Chess(newFen);
    setFen(newFen);
    if (newFenHistory && newFenHistory.length > 0) {
      setFenHistory(newFenHistory);
    }
    const formattedMoves = newMoves.map((san, idx) =>
      typeof san === 'string' ? { san, index: idx } : san
    );
    setMoveHistory(formattedMoves);
    setViewIndex(null);
  }

  // Rewind navigation functions
  function goToMove(index) {
    if (index < 0) {
      setViewIndex(0);
      return;
    }
    if (index >= fenHistory.length - 1) {
      setViewIndex(null);
      return;
    }
    setViewIndex(index);
  }

  function stepBack() {
    if (fenHistory.length <= 1) return;
    if (viewIndex === null) {
      setViewIndex(fenHistory.length - 2);
    } else if (viewIndex > 0) {
      setViewIndex(viewIndex - 1);
    }
  }

  function stepForward() {
    if (viewIndex === null) return;
    if (viewIndex + 1 >= fenHistory.length - 1) {
      setViewIndex(null);
    } else {
      setViewIndex(viewIndex + 1);
    }
  }

  function goToStart() {
    if (fenHistory.length > 1) {
      setViewIndex(0);
    }
  }

  function goToLive() {
    setViewIndex(null);
  }

  const isRewinding = viewIndex !== null && viewIndex < fenHistory.length - 1;
  const displayFen = isRewinding ? fenHistory[viewIndex] : fen;
  const currentMoveNumber = viewIndex !== null ? viewIndex : fenHistory.length - 1;

  // Build readable status message
  let statusText = game.turn() === 'w' ? 'White to move' : 'Black to move';
  if (game.isCheckmate()) {
    const winner = game.turn() === 'w' ? 'Black' : 'White';
    statusText = `Checkmate! ${winner} wins`;
  } else if (game.isStalemate()) {
    statusText = 'Draw by Stalemate';
  } else if (game.isDraw()) {
    statusText = 'Game Drawn';
  } else if (game.isCheck()) {
    statusText = `${game.turn() === 'w' ? 'White' : 'Black'} is in Check!`;
  }

  return {
    game,
    fen,
    displayFen,
    fenHistory,
    moveHistory,
    lastMove,
    viewIndex,
    currentMoveNumber,
    isRewinding,
    turn: game.turn(),
    isCheck: game.isCheck(),
    isCheckmate: game.isCheckmate(),
    isDraw: game.isDraw(),
    isStalemate: game.isStalemate(),
    isGameOver: game.isGameOver(),
    statusText,
    pgn: game.pgn(),
    makeMove,
    undoMove,
    resetGame,
    syncExternalState,
    goToMove,
    stepBack,
    stepForward,
    goToStart,
    goToLive
  };
}
