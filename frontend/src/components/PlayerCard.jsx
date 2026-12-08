import React from 'react';
import GameTimer from './GameTimer';

export default function PlayerCard({
  name,
  subtitle,
  color = 'w',
  capturedPieces = [],
  timeSeconds,
  isTurn = false
}) {
  return (
    <div
      className={`flex items-center justify-between px-4 py-2.5 rounded-xl border transition ${
        isTurn
          ? 'bg-[#28231d] border-amber-500/50'
          : 'bg-[#211e1b] border-[#332c25]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg font-bold shrink-0 border ${
            color === 'w'
              ? 'bg-stone-100 text-stone-900 border-stone-300'
              : 'bg-stone-900 text-stone-100 border-stone-700'
          }`}
        >
          {color === 'w' ? '♔' : '♚'}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-stone-100 truncate">{name}</span>
            {subtitle && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#181512] text-stone-400">
                {subtitle}
              </span>
            )}
          </div>
          {capturedPieces.length > 0 && (
            <div className="text-xs text-stone-300 tracking-wider truncate mt-0.5">
              {capturedPieces.join(' ')}
            </div>
          )}
        </div>
      </div>

      <GameTimer seconds={timeSeconds} isActive={isTurn} />
    </div>
  );
}
