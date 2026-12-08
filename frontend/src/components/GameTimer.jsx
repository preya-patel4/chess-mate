import React from 'react';
import { Clock } from 'lucide-react';
import { formatTime } from '../utils/chessUtils';

export default function GameTimer({ seconds, isActive }) {
  const isLow = seconds !== null && seconds <= 30;

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm font-bold tabular-nums transition ${
        isActive
          ? isLow
            ? 'bg-red-500/20 border-red-500 text-red-300 animate-pulse'
            : 'bg-amber-500/20 border-amber-500 text-amber-300'
          : 'bg-[#1a1714] border-[#332c25] text-stone-400'
      }`}
    >
      <Clock className="w-3.5 h-3.5" />
      <span>{formatTime(seconds)}</span>
    </div>
  );
}
