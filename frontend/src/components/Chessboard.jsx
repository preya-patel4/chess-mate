import React, { useState } from 'react';
import { Chessboard as ReactChessboard } from 'react-chessboard';
import {
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  ArrowUpDown,
  RotateCcw
} from 'lucide-react';
import { BOARD_THEMES } from '../utils/chessUtils';

export default function Chessboard({
  game,
  position,
  onMove,
  orientation = 'white',
  onFlipBoard,
  boardTheme = 'classic',
  lastMove = null,
  activeHint = null,
  isRewinding = false,
  currentMoveNumber = 0,
  totalMoves = 0,
  onGoToStart,
  onStepBack,
  onStepForward,
  onGoToLive,
  disabled = false,
  allowedColor = null
}) {
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [optionSquares, setOptionSquares] = useState({});

  const theme = BOARD_THEMES[boardTheme] || BOARD_THEMES.classic;
  const canInteract = !disabled && !isRewinding;

  function highlightMovesForSquare(square) {
    if (!game) return;
    const moves = game.moves({ square, verbose: true });
    if (moves.length === 0) {
      setSelectedSquare(null);
      setOptionSquares({});
      return;
    }

    const styles = {};
    styles[square] = { backgroundColor: 'rgba(229, 169, 60, 0.45)' };

    for (const move of moves) {
      const targetPiece = game.get(move.to);
      styles[move.to] = {
        background: targetPiece
          ? 'radial-gradient(circle, rgba(229,169,60,0.85) 85%, transparent 85%)'
          : 'radial-gradient(circle, rgba(229,169,60,0.65) 24%, transparent 25%)',
        borderRadius: '50%'
      };
    }

    setSelectedSquare(square);
    setOptionSquares(styles);
  }

  function handleSquareClick(square) {
    if (!canInteract || !game) return;

    // If a piece is already selected, try moving to the clicked square
    if (selectedSquare && selectedSquare !== square) {
      const moved = onMove(selectedSquare, square, 'q');
      if (moved) {
        setSelectedSquare(null);
        setOptionSquares({});
        return;
      }
    }

    const piece = game.get(square);
    if (!piece) {
      setSelectedSquare(null);
      setOptionSquares({});
      return;
    }

    if (allowedColor && piece.color !== allowedColor) {
      setSelectedSquare(null);
      setOptionSquares({});
      return;
    }

    if (piece.color !== game.turn()) {
      setSelectedSquare(null);
      setOptionSquares({});
      return;
    }

    highlightMovesForSquare(square);
  }

  function handlePieceDrop(sourceSquare, targetSquare) {
    if (!canInteract) return false;
    setSelectedSquare(null);
    setOptionSquares({});
    return Boolean(onMove(sourceSquare, targetSquare, 'q'));
  }

  // Merge custom square styles: last move, check, legal options, and active hint
  const customSquareStyles = { ...optionSquares };

  if (lastMove && !isRewinding) {
    customSquareStyles[lastMove.from] = {
      backgroundColor: 'rgba(229, 169, 60, 0.25)',
      ...customSquareStyles[lastMove.from]
    };
    customSquareStyles[lastMove.to] = {
      backgroundColor: 'rgba(229, 169, 60, 0.35)',
      ...customSquareStyles[lastMove.to]
    };
  }

  if (activeHint && !isRewinding) {
    customSquareStyles[activeHint.from] = {
      backgroundColor: 'rgba(16, 185, 129, 0.45)'
    };
    customSquareStyles[activeHint.to] = {
      backgroundColor: 'rgba(16, 185, 129, 0.6)'
    };
  }

  // Highlight King square in red when in check
  if (game && !isRewinding && game.isCheck()) {
    const turnColor = game.turn();
    const board = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sqPiece = board[r][c];
        if (sqPiece && sqPiece.type === 'k' && sqPiece.color === turnColor) {
          const sqName = String.fromCharCode(97 + c) + String(8 - r);
          customSquareStyles[sqName] = {
            backgroundColor: 'rgba(239, 68, 68, 0.65)'
          };
        }
      }
    }
  }

  const customArrows =
    activeHint && !isRewinding ? [[activeHint.from, activeHint.to, '#10b981']] : [];

  return (
    <div className="w-full max-w-[540px] mx-auto">
      {/* Rewind Mode Banner */}
      {isRewinding && (
        <div className="mb-2 px-3 py-2 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-between text-xs">
          <span className="text-amber-300 font-medium">
            Rewind Mode: Viewing move {currentMoveNumber} of {totalMoves}
          </span>
          {onGoToLive && (
            <button
              onClick={onGoToLive}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500 text-stone-950 font-semibold hover:bg-amber-400 transition"
            >
              <RotateCcw className="w-3 h-3" />
              Back to Live
            </button>
          )}
        </div>
      )}

      {/* Chessboard Container */}
      <div className="rounded-xl overflow-hidden border-2 border-[#383028] shadow-2xl">
        <ReactChessboard
          position={position}
          onPieceDrop={handlePieceDrop}
          onSquareClick={handleSquareClick}
          boardOrientation={orientation}
          arePiecesDraggable={canInteract}
          customSquareStyles={customSquareStyles}
          customArrows={customArrows}
          customDarkSquareStyle={{ backgroundColor: theme.dark }}
          customLightSquareStyle={{ backgroundColor: theme.light }}
          animationDuration={180}
        />
      </div>

      {/* Rewind & Board Controls Bar */}
      <div className="mt-3 flex items-center justify-between bg-[#211e1b] border border-[#332c25] rounded-xl px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            onClick={onGoToStart}
            disabled={totalMoves === 0 || currentMoveNumber === 0}
            title="Go to start"
            className="p-2 rounded-lg text-stone-300 hover:bg-[#2c2620] disabled:opacity-35 transition"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onStepBack}
            disabled={totalMoves === 0 || currentMoveNumber === 0}
            title="Rewind 1 move"
            className="p-2 rounded-lg text-stone-300 hover:bg-[#2c2620] disabled:opacity-35 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-3 text-xs font-medium text-stone-300 tabular-nums">
            {currentMoveNumber} / {totalMoves}
          </span>

          <button
            onClick={onStepForward}
            disabled={!isRewinding}
            title="Forward 1 move"
            className="p-2 rounded-lg text-stone-300 hover:bg-[#2c2620] disabled:opacity-35 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={onGoToLive}
            disabled={!isRewinding}
            title="Jump to latest move"
            className="p-2 rounded-lg text-stone-300 hover:bg-[#2c2620] disabled:opacity-35 transition"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>

        {onFlipBoard && (
          <button
            onClick={onFlipBoard}
            title="Flip board"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-stone-300 hover:bg-[#2c2620] transition"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Flip</span>
          </button>
        )}
      </div>
    </div>
  );
}
