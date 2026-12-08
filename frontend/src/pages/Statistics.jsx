import React, { useEffect, useState } from 'react';
import { BarChart3, Trophy, Coins, Swords } from 'lucide-react';
import { getGameStats } from '../services/gameService';

export default function Statistics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getGameStats();
        setStats(data.stats);
      } catch (err) {
        // Ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <div className="text-sm text-stone-400">Loading statistics...</div>;
  }

  const total = stats?.totalGames || 0;
  const winPct = total > 0 ? Math.round((stats.wins / total) * 100) : 0;
  const lossPct = total > 0 ? Math.round((stats.losses / total) * 100) : 0;
  const drawPct = total > 0 ? Math.max(0, 100 - winPct - lossPct) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-100">Performance Statistics</h1>
        <p className="text-sm text-stone-400">Your match outcomes, win rate, and coins earned.</p>
      </div>

      {/* Top Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#211e1b] border border-[#383028] rounded-xl p-5">
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <Swords className="w-4 h-4 text-sky-400" />
            <span>Total Games</span>
          </div>
          <div className="text-3xl font-bold text-stone-100 mt-2">{total}</div>
        </div>

        <div className="bg-[#211e1b] border border-[#383028] rounded-xl p-5">
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <Trophy className="w-4 h-4 text-emerald-400" />
            <span>Wins / Win Rate</span>
          </div>
          <div className="text-3xl font-bold text-emerald-400 mt-2">
            {stats?.wins || 0} <span className="text-base text-stone-400">({winPct}%)</span>
          </div>
        </div>

        <div className="bg-[#211e1b] border border-[#383028] rounded-xl p-5">
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <BarChart3 className="w-4 h-4 text-red-400" />
            <span>Losses / Draws</span>
          </div>
          <div className="text-3xl font-bold text-stone-100 mt-2">
            {stats?.losses || 0} / {stats?.draws || 0}
          </div>
        </div>

        <div className="bg-[#211e1b] border border-[#383028] rounded-xl p-5">
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <Coins className="w-4 h-4 text-amber-400" />
            <span>Total Coins Earned</span>
          </div>
          <div className="text-3xl font-bold text-amber-400 mt-2">
            {stats?.totalCoinsEarned || 0}
          </div>
        </div>
      </div>

      {/* Outcome Bar */}
      <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-stone-100">Win / Draw / Loss Breakdown</h2>
        <div className="w-full h-4 rounded-full bg-[#161412] overflow-hidden flex">
          <div className="bg-emerald-500 h-full" style={{ width: `${winPct}%` }} />
          <div className="bg-stone-500 h-full" style={{ width: `${drawPct}%` }} />
          <div className="bg-red-500 h-full" style={{ width: `${lossPct}%` }} />
        </div>
        <div className="flex flex-wrap gap-6 text-xs text-stone-300">
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500" /> Wins ({winPct}%)
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-stone-500" /> Draws ({drawPct}%)
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500" /> Losses ({lossPct}%)
          </span>
        </div>
      </div>

      {/* Mode Breakdown */}
      <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-6">
        <h2 className="font-semibold text-stone-100 mb-4">Matches by Mode</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-[#181512] border border-[#302a24] rounded-xl p-4">
            <div className="text-xs text-stone-400">Computer (AI)</div>
            <div className="text-2xl font-bold text-amber-300 mt-1">
              {stats?.byMode?.computer || 0}
            </div>
          </div>
          <div className="bg-[#181512] border border-[#302a24] rounded-xl p-4">
            <div className="text-xs text-stone-400">Local 2-Player</div>
            <div className="text-2xl font-bold text-sky-300">{stats?.byMode?.local || 0}</div>
          </div>
          <div className="bg-[#181512] border border-[#302a24] rounded-xl p-4">
            <div className="text-xs text-stone-400">Online Multiplayer</div>
            <div className="text-2xl font-bold text-emerald-300">
              {stats?.byMode?.online || 0}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
