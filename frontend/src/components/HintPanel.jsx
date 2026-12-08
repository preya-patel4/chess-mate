import React from 'react';
import { Lightbulb, Coins, Sparkles } from 'lucide-react';
import { HINT_COST } from '../utils/chessUtils';

export default function HintPanel({
  freeHintsRemaining = 0,
  coins = 0,
  activeHint = null,
  loading = false,
  error = '',
  disabled = false,
  isFreeTrial = false,
  onRequestHint
}) {
  const canAfford = isFreeTrial || freeHintsRemaining > 0 || coins >= HINT_COST;

  return (
    <div className="bg-[#211e1b] border border-[#332c25] rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-stone-100">
          <Lightbulb className="w-4 h-4 text-emerald-400" />
          <span>{isFreeTrial ? 'Free Practice Hint' : 'Smart Hint'}</span>
        </div>

        {isFreeTrial ? (
          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">
            Unlimited Free
          </span>
        ) : freeHintsRemaining > 0 ? (
          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">
            {freeHintsRemaining} Free Left
          </span>
        ) : (
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-medium inline-flex items-center gap-1">
            <Coins className="w-3 h-3" />
            {HINT_COST} Coins / Hint
          </span>
        )}
      </div>

      <button
        onClick={onRequestHint}
        disabled={disabled || loading || !canAfford}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-[#2e2924] disabled:text-stone-500 text-white text-sm font-semibold transition"
      >
        <Sparkles className="w-4 h-4" />
        <span>
          {loading
            ? 'Calculating best move...'
            : isFreeTrial
            ? 'Show Free Hint'
            : freeHintsRemaining > 0
            ? `Use Free Hint (${freeHintsRemaining} left)`
            : `Get Hint (${HINT_COST} Coins)`}
        </span>
      </button>

      {!isFreeTrial && freeHintsRemaining === 0 && coins < HINT_COST && (
        <p className="text-xs text-amber-400">
          You need {HINT_COST} coins for a hint. Beat a level to earn more coins!
        </p>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}

      {activeHint && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 text-xs space-y-1">
          <div className="font-bold text-emerald-300">
            Suggested Move: {activeHint.san} ({activeHint.from} → {activeHint.to})
          </div>
          <p className="text-stone-300">{activeHint.explanation}</p>
        </div>
      )}
    </div>
  );
}
