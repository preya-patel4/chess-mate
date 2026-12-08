import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Coins,
  Lightbulb,
  Play,
  GraduationCap,
  RotateCcw,
  Trophy,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { HINT_COST, LEVELS } from '../utils/chessUtils';

const PIECE_GUIDE = [
  { symbol: '♔', name: 'King', rule: 'Moves 1 square in any direction. Protect it at all costs!' },
  { symbol: '♕', name: 'Queen', rule: 'Moves any number of squares straight or diagonally.' },
  { symbol: '♖', name: 'Rook', rule: 'Moves any number of squares horizontally or vertically.' },
  { symbol: '♗', name: 'Bishop', rule: 'Moves any number of squares diagonally.' },
  { symbol: '♘', name: 'Knight', rule: 'Moves in an L-shape and can jump over pieces.' },
  { symbol: '♙', name: 'Pawn', rule: 'Moves forward 1 square (or 2 on first move), captures diagonally.' }
];

export default function InstructionsModal() {
  const { showInstructions, setShowInstructions, user } = useAuth();
  const navigate = useNavigate();

  if (!showInstructions) return null;

  function handleStartGame() {
    setShowInstructions(false);
    navigate('/computer-game');
  }

  function handleFreeTrial() {
    setShowInstructions(false);
    navigate('/free-trial');
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#211e1b] border border-[#3d352d] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#332c25] flex items-center justify-between sticky top-0 bg-[#211e1b] z-10">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-bold text-stone-100">
              Welcome{user?.username ? `, ${user.username}` : ''}! Game Instructions
            </h2>
          </div>
          <button
            onClick={() => setShowInstructions(false)}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-[#2c2620]"
            aria-label="Close instructions"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Quick Rules Summary */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="bg-[#28231e] border border-[#3b332b] rounded-xl p-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm mb-1">
                <Lightbulb className="w-4 h-4" />
                <span>3 Free Hints</span>
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                You get <strong>3 free hints</strong> to start. After that, each hint costs{' '}
                <strong>{HINT_COST} coins</strong>.
              </p>
            </div>

            <div className="bg-[#28231e] border border-[#3b332b] rounded-xl p-4">
              <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm mb-1">
                <Trophy className="w-4 h-4" />
                <span>Levels & Coins</span>
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                Beat Levels 1 to 5 to earn <strong>50 to 400 coins</strong> per win and unlock tougher AI!
              </p>
            </div>

            <div className="bg-[#28231e] border border-[#3b332b] rounded-xl p-4">
              <div className="flex items-center gap-2 text-sky-400 font-semibold text-sm mb-1">
                <RotateCcw className="w-4 h-4" />
                <span>Rewind Moves</span>
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                Use the <strong>Rewind buttons</strong> or click any move in Move History to review past moves.
              </p>
            </div>
          </div>

          {/* How Pieces Move */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400 mb-3">
              How Chess Pieces Move
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {PIECE_GUIDE.map((item) => (
                <div
                  key={item.name}
                  className="flex items-start gap-3 bg-[#1a1714] border border-[#302a24] rounded-xl p-3"
                >
                  <span className="text-2xl leading-none select-none text-amber-300">
                    {item.symbol}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-stone-100">{item.name}</div>
                    <p className="text-xs text-stone-400 mt-0.5">{item.rule}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Level Coin Rewards */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400 mb-2.5">
              Level Rewards
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {LEVELS.map((lvl) => (
                <div
                  key={lvl.level}
                  className="bg-[#1a1714] border border-[#302a24] rounded-lg p-2.5 text-center"
                >
                  <div className="text-xs font-semibold text-stone-200">Level {lvl.level}</div>
                  <div className="text-[11px] text-stone-400 capitalize">{lvl.difficulty}</div>
                  <div className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                    <Coins className="w-3 h-3" />
                    +{lvl.coinReward}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons: Start Game & Free Trial side-by-side */}
          <div className="pt-2 border-t border-[#332c25] flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleStartGame}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Game</span>
            </button>

            <button
              onClick={handleFreeTrial}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 text-emerald-300 font-bold text-sm transition"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Free Trial (Learn First)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
