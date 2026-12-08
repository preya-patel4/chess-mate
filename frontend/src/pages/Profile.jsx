import React from 'react';
import { Coins, Lightbulb, Trophy, User, CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LEVELS } from '../utils/chessUtils';

export default function Profile() {
  const { user } = useAuth();
  const unlockedLevel = user?.unlockedLevel || 1;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-stone-100">{user?.username}</h1>
            <p className="text-sm text-stone-400">{user?.email}</p>
            <div className="mt-1 inline-flex items-center gap-2 text-xs text-amber-300 font-semibold">
              <span>Level {user?.level || 1}</span>
              <span>•</span>
              <span>{user?.xp || 0} Total XP</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="bg-[#181512] border border-[#302a24] rounded-xl px-4 py-3 text-center">
            <div className="text-xs text-stone-400 flex items-center gap-1 justify-center">
              <Coins className="w-3.5 h-3.5 text-amber-400" /> Coins
            </div>
            <div className="text-xl font-bold text-amber-400 mt-0.5">{user?.coins ?? 0}</div>
          </div>
          <div className="bg-[#181512] border border-[#302a24] rounded-xl px-4 py-3 text-center">
            <div className="text-xs text-stone-400 flex items-center gap-1 justify-center">
              <Lightbulb className="w-3.5 h-3.5 text-emerald-400" /> Free Hints
            </div>
            <div className="text-xl font-bold text-emerald-300 mt-0.5">
              {user?.freeHintsRemaining ?? 0}
            </div>
          </div>
        </div>
      </div>

      {/* Level Progression Ladder */}
      <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-stone-100 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>Level Rewards Ladder</span>
        </h2>

        <div className="space-y-3">
          {LEVELS.map((lvl) => {
            const unlocked = lvl.level <= unlockedLevel;
            return (
              <div
                key={lvl.level}
                className="flex items-center justify-between bg-[#181512] border border-[#302a24] rounded-xl px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  {unlocked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Lock className="w-5 h-5 text-stone-500" />
                  )}
                  <div>
                    <div className="text-sm font-semibold text-stone-100">
                      Level {lvl.level}: {lvl.name}
                    </div>
                    <div className="text-xs text-stone-400 capitalize">
                      Difficulty: {lvl.difficulty}
                    </div>
                  </div>
                </div>
                <span className="text-sm font-bold text-amber-400">+{lvl.coinReward} Coins</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
