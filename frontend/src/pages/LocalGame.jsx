import React, { useRef, useState } from 'react';
import { Play, Undo2, RotateCcw, Flag, Trophy, Users } from 'lucide-react';
import Chessboard from '../components/Chessboard';
import PlayerCard from '../components/PlayerCard';
import MoveHistory from '../components/MoveHistory';
import { useChessGame } from '../hooks/useChessGame';
import { useTimer } from '../hooks/useTimer';
import { useAuth } from '../context/AuthContext';
import { saveCompletedGame } from '../services/gameService';
import { getCapturedPieces, playMoveSound } from '../utils/chessUtils';

export default function LocalGame() {
  const { user, updateUser } = useAuth();
  const [whiteName, setWhiteName] = useState(user?.username || 'Player 1');
  const [blackName, setBlackName] = useState('Player 2');
  const [timeLimit, setTimeLimit] = useState(600);
  const [autoFlip, setAutoFlip] = useState(false);
  const [manualFlip, setManualFlip] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [resultInfo, setResultInfo] = useState(null);

  const startTimeRef = useRef(Date.now());
  const savedOnceRef = useRef(false);

  const chess = useChessGame();
  const timer = useTimer(timeLimit, chess.turn, handleTimeout);
  const { capturedByWhite, capturedByBlack } = getCapturedPieces(chess.game);

  async function finishMatch(winnerText, resultForUser, reason) {
    if (savedOnceRef.current) return;
    savedOnceRef.current = true;
    timer.pause();

    const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    setResultInfo({ winnerText, reason });

    try {
      const data = await saveCompletedGame({
        whiteName,
        blackName,
        gameMode: 'local',
        difficulty: 'local',
        levelNumber: 1,
        result: resultForUser,
        reason,
        moves: chess.moveHistory.map((m) => m.san),
        pgn: chess.pgn,
        duration
      });
      if (data.user) updateUser(data.user);
    } catch (err) {
      // Ignore save failure
    }
  }

  function handleTimeout(color) {
    const winner = color === 'w' ? blackName : whiteName;
    finishMatch(`${winner} wins on time`, color === 'w' ? 'loss' : 'win', 'Time Out');
  }

  function startNewGame() {
    chess.resetGame();
    timer.reset(timeLimit);
    timer.start();
    startTimeRef.current = Date.now();
    savedOnceRef.current = false;
    setResultInfo(null);
    setGameStarted(true);
  }

  function handleMove(from, to, promotion) {
    if (!gameStarted || resultInfo || chess.isGameOver) return false;
    const move = chess.makeMove(from, to, promotion);
    if (!move) return false;

    playMoveSound(
      chess.game.isCheck() ? 'check' : move.captured ? 'capture' : 'move',
      user?.soundEnabled ?? true
    );

    if (chess.game.isCheckmate()) {
      playMoveSound('gameover', user?.soundEnabled ?? true);
      const winnerColor = chess.game.turn() === 'w' ? 'b' : 'w';
      const winner = winnerColor === 'w' ? whiteName : blackName;
      finishMatch(`${winner} wins by Checkmate`, winnerColor === 'w' ? 'win' : 'loss', 'Checkmate');
    } else if (chess.game.isDraw()) {
      playMoveSound('gameover', user?.soundEnabled ?? true);
      finishMatch('Game Drawn', 'draw', chess.game.isStalemate() ? 'Stalemate' : 'Draw');
    }

    return true;
  }

  function handleResign() {
    if (!gameStarted || resultInfo) return;
    const loser = chess.turn === 'w' ? whiteName : blackName;
    const winner = chess.turn === 'w' ? blackName : whiteName;
    finishMatch(
      `${winner} wins (${loser} resigned)`,
      chess.turn === 'w' ? 'loss' : 'win',
      'Resignation'
    );
  }

  let orientation = manualFlip ? 'black' : 'white';
  if (autoFlip && gameStarted) {
    orientation = chess.turn === 'w' ? 'white' : 'black';
  }

  return (
    <div className="space-y-5">
      {/* Setup Bar */}
      <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] text-stone-400 mb-1">White Player</label>
            <input
              type="text"
              value={whiteName}
              onChange={(e) => setWhiteName(e.target.value)}
              className="bg-[#161412] border border-[#383028] rounded-lg px-3 py-1.5 text-xs text-stone-100 w-36"
            />
          </div>

          <div>
            <label className="block text-[11px] text-stone-400 mb-1">Black Player</label>
            <input
              type="text"
              value={blackName}
              onChange={(e) => setBlackName(e.target.value)}
              className="bg-[#161412] border border-[#383028] rounded-lg px-3 py-1.5 text-xs text-stone-100 w-36"
            />
          </div>

          <div>
            <label className="block text-[11px] text-stone-400 mb-1">Timer</label>
            <select
              value={timeLimit}
              onChange={(e) => setTimeLimit(Number(e.target.value))}
              disabled={gameStarted && !resultInfo}
              className="bg-[#161412] border border-[#383028] rounded-lg px-3 py-1.5 text-xs text-stone-100 disabled:opacity-50"
            >
              <option value={300}>5 Minutes</option>
              <option value={600}>10 Minutes</option>
              <option value={900}>15 Minutes</option>
              <option value={0}>Unlimited</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs text-stone-300 cursor-pointer pt-4">
            <input
              type="checkbox"
              checked={autoFlip}
              onChange={(e) => setAutoFlip(e.target.checked)}
              className="accent-amber-500"
            />
            <span>Auto-flip board</span>
          </label>
        </div>

        <button
          onClick={startNewGame}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{gameStarted ? 'Restart Match' : 'Start Game'}</span>
        </button>
      </div>

      {/* Board & Controls */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <PlayerCard
            name={blackName}
            subtitle="Black"
            color="b"
            capturedPieces={capturedByBlack}
            timeSeconds={timer.blackTime}
            isTurn={gameStarted && !resultInfo && chess.turn === 'b'}
          />

          <div className="relative">
            <Chessboard
              game={chess.game}
              position={chess.displayFen}
              onMove={handleMove}
              orientation={orientation}
              onFlipBoard={() => setManualFlip((p) => !p)}
              boardTheme={user?.boardTheme || 'classic'}
              lastMove={chess.lastMove}
              isRewinding={chess.isRewinding}
              currentMoveNumber={chess.currentMoveNumber}
              totalMoves={chess.fenHistory.length - 1}
              onGoToStart={chess.goToStart}
              onStepBack={chess.stepBack}
              onStepForward={chess.stepForward}
              onGoToLive={chess.goToLive}
              disabled={!gameStarted || Boolean(resultInfo)}
            />

            {!gameStarted && (
              <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] rounded-xl flex items-center justify-center p-4">
                <div className="bg-[#211e1b] border border-[#3d352d] rounded-2xl p-6 text-center max-w-sm space-y-3">
                  <Users className="w-10 h-10 text-sky-400 mx-auto" />
                  <h3 className="text-lg font-bold text-stone-100">Two-Player Local Mode</h3>
                  <p className="text-xs text-stone-400">
                    Set player names and timer above, then hit Start Game to play on this device.
                  </p>
                  <button
                    onClick={startNewGame}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Start Game</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <PlayerCard
            name={whiteName}
            subtitle="White"
            color="w"
            capturedPieces={capturedByWhite}
            timeSeconds={timer.whiteTime}
            isTurn={gameStarted && !resultInfo && chess.turn === 'w'}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#211e1b] border border-[#332c25] rounded-xl p-4">
            <div className="text-xs text-stone-400">Turn Status</div>
            <div className="text-sm font-bold text-stone-100 mt-0.5">
              {!gameStarted
                ? 'Press Start Game to begin'
                : resultInfo
                ? resultInfo.winnerText
                : chess.statusText}
            </div>
          </div>

          {resultInfo && (
            <div className="bg-amber-500/15 border border-amber-500/40 rounded-xl p-4 flex items-center gap-3">
              <Trophy className="w-6 h-6 text-amber-400 shrink-0" />
              <div>
                <div className="font-bold text-sm text-amber-200">{resultInfo.winnerText}</div>
                <div className="text-xs text-stone-300">{resultInfo.reason} • Saved to History (+20 coins)</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={() => chess.undoMove(1)}
              disabled={!gameStarted || chess.moveHistory.length === 0 || Boolean(resultInfo)}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#211e1b] hover:bg-[#2a2520] border border-[#383028] text-xs font-semibold text-stone-200 disabled:opacity-40 transition"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>

            <button
              onClick={startNewGame}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#211e1b] hover:bg-[#2a2520] border border-[#383028] text-xs font-semibold text-stone-200 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>

            <button
              onClick={handleResign}
              disabled={!gameStarted || Boolean(resultInfo)}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-xs font-semibold text-red-300 disabled:opacity-40 transition"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Resign</span>
            </button>
          </div>

          <MoveHistory
            moves={chess.moveHistory}
            currentMoveNumber={chess.currentMoveNumber}
            onSelectMove={chess.goToMove}
          />
        </div>
      </div>
    </div>
  );
}
