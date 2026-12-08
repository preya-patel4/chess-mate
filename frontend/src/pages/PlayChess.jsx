import React from 'react';
import { Link } from 'react-router-dom';
import { Coins, Lock, Play, GraduationCap, Users, Globe, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LEVELS } from '../utils/chessUtils';

export default function PlayChess() {
  const { user } = useAuth();
  const unlockedLevel = user?.unlockedLevel || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-100">Choose Your Mode & Level</h1>
          <p className="text-sm text-stone-400">
            Win AI levels to earn coins and unlock higher challenges, or practice in Free Trial.
          </p>
        </div>

        <Link
          to="/free-trial"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-sm font-semibold transition"
        >
          <GraduationCap className="w-4 h-4" />
          <span>Free Trial Mode</span>
        </Link>
      </div>

      {/* 5 Level Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {LEVELS.map((lvl) => {
          const isUnlocked = lvl.level <= unlockedLevel;
          return (
            <div
              key={lvl.level}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition ${
                isUnlocked
                  ? 'bg-[#211e1b] border-[#383028]'
                  : 'bg-[#1a1714] border-[#2b251f] opacity-75'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#161412] text-stone-300 border border-[#332c25]">
                    Level {lvl.level} • {lvl.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-400">
                    <Coins className="w-4 h-4" />+{lvl.coinReward}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-100 flex items-center gap-2">
                  <span>{lvl.name}</span>
                  {lvl.level < unlockedLevel && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                </h3>
                <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">{lvl.description}</p>
              </div>

              <div className="mt-5">
                {isUnlocked ? (
                  <Link
                    to={`/computer-game?level=${lvl.level}`}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Play Level {lvl.level}</span>
                  </Link>
                ) : (
                  <div className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#27221d] text-stone-500 font-semibold text-sm border border-[#332c25]">
                    <Lock className="w-4 h-4" />
                    <span>Win Level {lvl.level - 1} to Unlock</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Other Play Modes */}
      <div className="grid sm:grid-cols-2 gap-4 pt-2">
        <Link
          to="/local-game"
          className="bg-[#211e1b] hover:bg-[#27231f] border border-[#383028] rounded-xl p-5 flex items-center justify-between transition"
        >
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-100">Two-Player Local Match</h3>
              <p className="text-xs text-stone-400">Play against a friend on the same device</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-sky-400">Open →</span>
        </Link>

        <Link
          to="/online-game"
          className="bg-[#211e1b] hover:bg-[#27231f] border border-[#383028] rounded-xl p-5 flex items-center justify-between transition"
        >
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-100">Online Multiplayer Room</h3>
              <p className="text-xs text-stone-400">Create or join a live room with a code</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-400">Open →</span>
        </Link>
      </div>
    </div>
  );
}
