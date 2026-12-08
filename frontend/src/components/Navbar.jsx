import React from 'react';
import { BookOpen, Coins, Lightbulb, Flame } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ title }) {
  const { user, setShowInstructions } = useAuth();

  return (
    <header className="h-16 bg-[#1b1815] border-b border-[#332c25] px-6 flex items-center justify-between">
      <div>
        <h2 className="text-lg font-semibold text-stone-100">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        {/* Streak badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#26211c] border border-[#383028] text-xs font-medium text-orange-300">
          <Flame className="w-3.5 h-3.5 text-orange-400" />
          <span>{user?.streak || 1}d Streak</span>
        </div>

        {/* Free Hints badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#26211c] border border-[#383028] text-xs font-medium text-emerald-300">
          <Lightbulb className="w-3.5 h-3.5 text-emerald-400" />
          <span>{user?.freeHintsRemaining ?? 3} Free Hints</span>
        </div>

        {/* Coins badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-300">
          <Coins className="w-3.5 h-3.5 text-amber-400" />
          <span>{user?.coins ?? 0} Coins</span>
        </div>

        {/* Reopen Game Instructions anytime */}
        <button
          onClick={() => setShowInstructions(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2a241e] hover:bg-[#342c25] border border-[#42382f] text-xs font-medium text-stone-200 transition"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
          <span>Instructions</span>
        </button>
      </div>
    </header>
  );
}
