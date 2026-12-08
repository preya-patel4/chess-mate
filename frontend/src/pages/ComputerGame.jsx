import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Play,
  Undo2,
  RotateCcw,
  Flag,
  Coins,
  Trophy,
  Bot,
  Sparkles
} from 'lucide-react';
import Chessboard from '../components/Chessboard';
import PlayerCard from '../components/PlayerCard';
import MoveHistory from '../components/MoveHistory';
import HintPanel from '../components/HintPanel';
import { useChessGame } from '../hooks/useChessGame';
import { useTimer } from '../hooks/useTimer';
import { useAuth } from '../context/AuthContext';
import { getAiMove, saveCompletedGame } from '../services/gameService';
import { requestHint } from '../services/authService';
import { LEVELS, getCapturedPieces, playMoveSound } from '../utils/chessUtils';

export default function ComputerGame() {
  const { user, updateUser } = useAuth();
  const [searchParams] = useSearchParams();
  const initialLevel = Number(searchParams.get('level')) || 1;

  const [selectedLevel, setSelectedLevel] = useState(
    Math.min(initialLevel, user?.unlockedLevel || 1)
  );
  const [playerColor, setPlayerColor] = useState('w');
  const [timeLimit, setTimeLimit] = useState(600);
  const [gameStarted, setGameStarted] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);

  const [activeHint, setActiveHint] = useState(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [hintError, setHintError] = useState('');

  const [gameSummary, setGameSummary] = useState(null);
  const startTimeRef = useRef(Date.now());
  const savedOnceRef = useRef(false);

  const levelInfo = LEVELS.find((l) => l.level === selectedLevel) || LEVELS[0];
  const aiColor = playerColor === 'w' ? 'b' : 'w';

  const chess = useChessGame();
  const timer = useTimer(timeLimit, chess.turn, handleTimeout);

  const { capturedByWhite, capturedByBlack } = getCapturedPieces(chess.game);

  async function finishAndSaveGame(result, reason) {
    if (savedOnceRef.current) return;
    savedOnceRef.current = true;
    timer.pause();

    const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const whiteName = playerColor === 'w' ? user?.username || 'Player' : `AI (${levelInfo.name})`;
    const blackName = playerColor === 'b' ? user?.username || 'Player' : `AI (${levelInfo.name})`;

    try {
      const data = await saveCompletedGame({
        whiteName,
        blackName,
        gameMode: 'computer',
        difficulty: levelInfo.difficulty,
        levelNumber: levelInfo.level,
        result,
        reason,
        moves: chess.moveHistory.map((m) => m.san),
        pgn: chess.pgn,
        duration
      });

      if (data.user) {
        updateUser(data.user);
      }

      setGameSummary({
        result,
        reason,
        coinsEarned: data.coinsEarned || 0,
        xpEarned: data.xpEarned || 0,
        unlockedNewLevel: data.unlockedNewLevel || false
      });
    } catch (err) {
      setGameSummary({ result, reason, coinsEarned: 0, xpEarned: 0, unlockedNewLevel: false });
    }
  }

  function handleTimeout(timedOutColor) {
    const result = timedOutColor === playerColor ? 'loss' : 'win';
    finishAndSaveGame(result, 'Time Out');
  }

  async function triggerAiMove(currentFen) {
    setAiThinking(true);
    setTimeout(async () => {
      try {
        const res = await getAiMove(currentFen, levelInfo.difficulty, levelInfo.level);
        if (res.move) {
          const move = chess.makeMove(res.move.from, res.move.to, res.move.promotion || 'q');
          if (move) {
            playMoveSound(
              chess.game.isCheck() ? 'check' : move.captured ? 'capture' : 'move',
              user?.soundEnabled ?? true
            );
          }

          if (chess.game.isCheckmate()) {
            playMoveSound('gameover', user?.soundEnabled ?? true);
            const result = chess.game.turn() === playerColor ? 'loss' : 'win';
            finishAndSaveGame(result, 'Checkmate');
          } else if (chess.game.isDraw()) {
            playMoveSound('gameover', user?.soundEnabled ?? true);
            finishAndSaveGame('draw', chess.game.isStalemate() ? 'Stalemate' : 'Draw');
          }
        }
      } catch (err) {
        // Ignore if user reset the game
      } finally {
        setAiThinking(false);
      }
    }, 350);
  }

  function startNewGame(overrideLevel = selectedLevel) {
    setSelectedLevel(overrideLevel);
    chess.resetGame();
    timer.reset(timeLimit);
    timer.start();
    startTimeRef.current = Date.now();
    savedOnceRef.current = false;
    setActiveHint(null);
    setHintError('');
    setGameSummary(null);
    setGameStarted(true);

    // If user chose Black, AI plays the opening move as White
    if (playerColor === 'b') {
      triggerAiMove(chess.game.fen());
    }
  }

  function handlePlayerMove(from, to, promotion) {
    if (!gameStarted || aiThinking || gameSummary || chess.isGameOver) return false;
    if (chess.turn !== playerColor) return false;

    const move = chess.makeMove(from, to, promotion);
    if (!move) return false;

    setActiveHint(null);
    setHintError('');
    playMoveSound(
      chess.game.isCheck() ? 'check' : move.captured ? 'capture' : 'move',
      user?.soundEnabled ?? true
    );

    if (chess.game.isCheckmate()) {
      playMoveSound('gameover', user?.soundEnabled ?? true);
      finishAndSaveGame('win', 'Checkmate');
      return true;
    }

    if (chess.game.isDraw()) {
      playMoveSound('gameover', user?.soundEnabled ?? true);
      finishAndSaveGame('draw', chess.game.isStalemate() ? 'Stalemate' : 'Draw');
      return true;
    }

    triggerAiMove(chess.game.fen());
    return true;
  }

  async function handleRequestHint() {
    if (!gameStarted || aiThinking || gameSummary || chess.turn !== playerColor) return;
    setHintError('');
    setHintLoading(true);
    try {
      const data = await requestHint(chess.game.fen());
      setActiveHint(data.hint);
      updateUser({
        freeHintsRemaining: data.freeHintsRemaining,
        coins: data.coins
      });
    } catch (err) {
      setHintError(err.response?.data?.message || 'Could not get hint.');
    } finally {
      setHintLoading(false);
    }
  }

  function handleUndo() {
    if (!gameStarted || aiThinking || gameSummary) return;
    setActiveHint(null);
    chess.undoMove(2);
  }

  function handleResign() {
    if (!gameStarted || gameSummary) return;
    finishAndSaveGame('loss', 'Resignation');
  }

  // Keep selected level synced if URL param changes
  useEffect(() => {
    const paramLvl = Number(searchParams.get('level'));
    if (paramLvl && paramLvl <= (user?.unlockedLevel || 1)) {
      setSelectedLevel(paramLvl);
    }
  }, [searchParams, user?.unlockedLevel]);

  const unlockedLevel = user?.unlockedLevel || 1;
  const boardOrientation = playerColor === 'w' ? 'white' : 'black';

  return (
    <div className="space-y-5">
      {/* Top Match Setup & Start Game Bar */}
      <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] text-stone-400 mb-1">Level & Reward</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(Number(e.target.value))}
              className="bg-[#161412] border border-[#383028] rounded-lg px-3 py-2 text-xs text-stone-100"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl.level} value={lvl.level} disabled={lvl.level > unlockedLevel}>
                  Lv.{lvl.level} {lvl.name} ({lvl.difficulty}) — +{lvl.coinReward} Coins{' '}
                  {lvl.level > unlockedLevel ? '🔒' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-stone-400 mb-1">Play As</label>
            <select
              value={playerColor}
              onChange={(e) => setPlayerColor(e.target.value)}
              disabled={gameStarted && !gameSummary}
              className="bg-[#161412] border border-[#383028] rounded-lg px-3 py-2 text-xs text-stone-100 disabled:opacity-50"
            >
              <option value="w">White (First Move)</option>
              <option value="b">Black (Second Move)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-stone-400 mb-1">Timer</label>
            <select
              value={timeLimit}
              onChange={(e) => setTimeLimit(Number(e.target.value))}
              disabled={gameStarted && !gameSummary}
              className="bg-[#161412] border border-[#383028] rounded-lg px-3 py-2 text-xs text-stone-100 disabled:opacity-50"
            >
              <option value={300}>5 Minutes</option>
              <option value={600}>10 Minutes</option>
              <option value={900}>15 Minutes</option>
              <option value={0}>Unlimited</option>
            </select>
          </div>
        </div>

        <button
          onClick={() => startNewGame(selectedLevel)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{gameStarted ? 'Restart Match' : 'Start Game'}</span>
        </button>
      </div>

      {/* Main Board & Side Controls */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          {/* Top Opponent Card */}
          <PlayerCard
            name={`Computer • ${levelInfo.name}`}
            subtitle={aiThinking ? 'Thinking...' : `Lv.${levelInfo.level} (${levelInfo.difficulty})`}
            color={aiColor}
            capturedPieces={aiColor === 'w' ? capturedByWhite : capturedByBlack}
            timeSeconds={aiColor === 'w' ? timer.whiteTime : timer.blackTime}
            isTurn={gameStarted && !gameSummary && chess.turn === aiColor}
          />

          <div className="relative">
            <Chessboard
              game={chess.game}
              position={chess.displayFen}
              onMove={handlePlayerMove}
              orientation={boardOrientation}
              boardTheme={user?.boardTheme || 'classic'}
              lastMove={chess.lastMove}
              activeHint={activeHint}
              isRewinding={chess.isRewinding}
              currentMoveNumber={chess.currentMoveNumber}
              totalMoves={chess.fenHistory.length - 1}
              onGoToStart={chess.goToStart}
              onStepBack={chess.stepBack}
              onStepForward={chess.stepForward}
              onGoToLive={chess.goToLive}
              disabled={!gameStarted || aiThinking || Boolean(gameSummary)}
              allowedColor={playerColor}
            />

            {!gameStarted && (
              <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] rounded-xl flex items-center justify-center p-4">
                <div className="bg-[#211e1b] border border-[#3d352d] rounded-2xl p-6 text-center max-w-sm space-y-3 shadow-2xl">
                  <Bot className="w-10 h-10 text-amber-400 mx-auto" />
                  <h3 className="text-lg font-bold text-stone-100">
                    Level {levelInfo.level}: {levelInfo.name}
                  </h3>
                  <p className="text-xs text-stone-400">
                    Win this match to earn <strong className="text-amber-400">+{levelInfo.coinReward} coins</strong>!
                  </p>
                  <button
                    onClick={() => startNewGame(selectedLevel)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Start Game</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom User Card */}
          <PlayerCard
            name={user?.username || 'You'}
            subtitle={`Level ${user?.level || 1}`}
            color={playerColor}
            capturedPieces={playerColor === 'w' ? capturedByWhite : capturedByBlack}
            timeSeconds={playerColor === 'w' ? timer.whiteTime : timer.blackTime}
            isTurn={gameStarted && !gameSummary && chess.turn === playerColor}
          />
        </div>

        {/* Right Side Panel */}
        <div className="lg:col-span-5 space-y-4">
          {/* Status Box */}
          <div className="bg-[#211e1b] border border-[#332c25] rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-stone-400">Match Status</div>
              <div className="text-sm font-bold text-stone-100 mt-0.5">
                {!gameStarted ? 'Press Start Game to begin' : chess.statusText}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-stone-400">Win Reward</div>
              <div className="text-sm font-bold text-amber-400 inline-flex items-center gap-1">
                <Coins className="w-4 h-4" />+{levelInfo.coinReward}
              </div>
            </div>
          </div>

          {/* Smart Hint Panel */}
          <HintPanel
            freeHintsRemaining={user?.freeHintsRemaining ?? 0}
            coins={user?.coins ?? 0}
            activeHint={activeHint}
            loading={hintLoading}
            error={hintError}
            disabled={!gameStarted || aiThinking || Boolean(gameSummary) || chess.turn !== playerColor}
            onRequestHint={handleRequestHint}
          />

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={handleUndo}
              disabled={!gameStarted || chess.moveHistory.length < 2 || aiThinking || Boolean(gameSummary)}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#211e1b] hover:bg-[#2a2520] border border-[#383028] text-xs font-semibold text-stone-200 disabled:opacity-40 transition"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>

            <button
              onClick={() => startNewGame(selectedLevel)}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#211e1b] hover:bg-[#2a2520] border border-[#383028] text-xs font-semibold text-stone-200 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>

            <button
              onClick={handleResign}
              disabled={!gameStarted || Boolean(gameSummary)}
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

      {/* Game Over Modal */}
      {gameSummary && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#211e1b] border border-[#3d352d] rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
              <Trophy className="w-7 h-7" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-stone-100">
                {gameSummary.result === 'win'
                  ? 'Victory!'
                  : gameSummary.result === 'draw'
                  ? 'Match Drawn'
                  : 'Defeat'}
              </h2>
              <p className="text-sm text-stone-400 mt-1">{gameSummary.reason}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#181512] border border-[#332c25] rounded-xl p-3">
                <div className="text-xs text-stone-400">Coins Earned</div>
                <div className="text-xl font-bold text-amber-400 mt-0.5">
                  +{gameSummary.coinsEarned}
                </div>
              </div>
              <div className="bg-[#181512] border border-[#332c25] rounded-xl p-3">
                <div className="text-xs text-stone-400">XP Gained</div>
                <div className="text-xl font-bold text-emerald-400 mt-0.5">
                  +{gameSummary.xpEarned}
                </div>
              </div>
            </div>

            {gameSummary.unlockedNewLevel && (
              <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-300 flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Next Level Unlocked!</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              {gameSummary.result === 'win' && selectedLevel < 5 && (
                <button
                  onClick={() => startNewGame(selectedLevel + 1)}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition"
                >
                  Next Level
                </button>
              )}
              <button
                onClick={() => startNewGame(selectedLevel)}
                className="flex-1 py-2.5 rounded-xl bg-[#2a2520] hover:bg-[#342e27] border border-[#42382f] text-stone-100 font-semibold text-sm transition"
              >
                Play Again
              </button>
              <button
                onClick={() => setGameSummary(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#181512] hover:bg-[#241f1b] border border-[#332c25] text-stone-300 font-semibold text-sm transition"
              >
                Review Board
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
