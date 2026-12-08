import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, RotateCcw, Undo2, Play, CheckCircle2 } from 'lucide-react';
import Chessboard from '../components/Chessboard';
import MoveHistory from '../components/MoveHistory';
import HintPanel from '../components/HintPanel';
import { useChessGame } from '../hooks/useChessGame';
import { useAuth } from '../context/AuthContext';
import { getAiMove } from '../services/gameService';
import { playMoveSound } from '../utils/chessUtils';

const LESSONS = [
  {
    id: 'opening',
    title: 'Lesson 1: Control the Center',
    tip: 'In chess, moving your center pawns (e4 or d4) gives your bishops and queen room to attack. Try moving a piece or click "Show Free Hint"!',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  },
  {
    id: 'capture',
    title: 'Lesson 2: Capture Free Pieces',
    tip: 'Always look for unprotected enemy pieces! Here your Bishop or Knight can win material safely.',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 3'
  },
  {
    id: 'checkmate',
    title: 'Lesson 3: Deliver Checkmate',
    tip: 'Look for a move where the enemy King is attacked and has nowhere to escape. Hint: Bring your Queen to f7!',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4'
  },
  {
    id: 'sandbox',
    title: 'Lesson 4: Full Practice vs Friendly Bot',
    tip: 'Play a full practice game with unlimited free hints and rewind enabled. No coins are spent here!',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  }
];

export default function FreeTrial() {
  const { user } = useAuth();
  const [lessonIndex, setLessonIndex] = useState(0);
  const [activeHint, setActiveHint] = useState(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [botThinking, setBotThinking] = useState(false);

  const currentLesson = LESSONS[lessonIndex];
  const chess = useChessGame(currentLesson.fen);

  function selectLesson(idx) {
    setLessonIndex(idx);
    setActiveHint(null);
    chess.resetGame(LESSONS[idx].fen);
  }

  async function handlePlayerMove(from, to, promotion) {
    if (botThinking || chess.isGameOver) return false;
    const move = chess.makeMove(from, to, promotion);
    if (!move) return false;

    setActiveHint(null);
    playMoveSound(move.captured ? 'capture' : 'move', user?.soundEnabled ?? true);

    if (chess.game.isGameOver()) {
      playMoveSound('gameover', user?.soundEnabled ?? true);
      return true;
    }

    // Friendly bot replies after a short delay
    setBotThinking(true);
    setTimeout(async () => {
      try {
        const res = await getAiMove(chess.game.fen(), 'easy', 1);
        if (res.move) {
          const aiMove = chess.makeMove(res.move.from, res.move.to, res.move.promotion || 'q');
          if (aiMove) {
            playMoveSound(aiMove.captured ? 'capture' : 'move', user?.soundEnabled ?? true);
          }
        }
      } catch (err) {
        // Ignore error if board reset
      } finally {
        setBotThinking(false);
      }
    }, 350);

    return true;
  }

  async function handleFreeHint() {
    if (chess.isGameOver || botThinking) return;
    setHintLoading(true);
    try {
      const res = await getAiMove(chess.game.fen(), 'hard', 4);
      setActiveHint(res.move);
    } catch (err) {
      // Ignore
    } finally {
      setHintLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#211e1b] border border-emerald-500/30 rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-stone-100">Free Trial & Beginner Practice</h1>
            <p className="text-xs text-stone-400 mt-0.5">
              Learn how to play with unlimited free hints and step-by-step practice lessons.
            </p>
          </div>
        </div>

        <Link
          to="/computer-game"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Ready? Start Real Game</span>
        </Link>
      </div>

      {/* Lesson Tabs */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {LESSONS.map((lesson, idx) => (
          <button
            key={lesson.id}
            onClick={() => selectLesson(idx)}
            className={`text-left p-3.5 rounded-xl border transition ${
              idx === lessonIndex
                ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200'
                : 'bg-[#211e1b] border-[#332c25] text-stone-300 hover:bg-[#27231f]'
            }`}
          >
            <div className="text-xs font-bold">{lesson.title}</div>
          </button>
        ))}
      </div>

      {/* Main Board & Practice Sidebar */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <Chessboard
            game={chess.game}
            position={chess.displayFen}
            onMove={handlePlayerMove}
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
            disabled={botThinking || chess.isGameOver}
            allowedColor="w"
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Coach Tip Card */}
          <div className="bg-[#211e1b] border border-[#332c25] rounded-xl p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {currentLesson.title}
            </div>
            <p className="text-sm text-stone-200 leading-relaxed">{currentLesson.tip}</p>

            {chess.isCheckmate && (
              <div className="mt-2 p-2.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Awesome! {chess.statusText}</span>
              </div>
            )}
          </div>

          {/* Unlimited Free Hint Panel */}
          <HintPanel
            isFreeTrial={true}
            activeHint={activeHint}
            loading={hintLoading}
            disabled={botThinking || chess.isGameOver}
            onRequestHint={handleFreeHint}
          />

          {/* Controls */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setActiveHint(null);
                chess.undoMove(2);
              }}
              disabled={chess.moveHistory.length < 2 || botThinking}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#211e1b] hover:bg-[#2a2520] border border-[#383028] text-sm font-medium text-stone-200 disabled:opacity-40 transition"
            >
              <Undo2 className="w-4 h-4" />
              <span>Undo Move</span>
            </button>

            <button
              onClick={() => selectLesson(lessonIndex)}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#211e1b] hover:bg-[#2a2520] border border-[#383028] text-sm font-medium text-stone-200 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Lesson</span>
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
