import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  GraduationCap,
  Bot,
  Users,
  Globe,
  Coins,
  Lightbulb,
  Trophy,
  BookOpen,
  Flame
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getGameStats } from '../services/gameService';

export default function Dashboard() {
  const { user, setShowInstructions } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getGameStats();
        setStats(data.stats);
      } catch (err) {
        // Keep dashboard usable even if stats call fails
      }
    }
    loadStats();
  }, []);

  const currentXp = user?.xp || 0;
  const xpIntoLevel = currentXp % 250;
  const xpPercent = Math.round((xpIntoLevel / 250) * 100);

  return (
    <div className="space-y-6">
      {/* Hero Banner with Start Game & Free Trial beside each other */}
      <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-300">
            <Flame className="w-3.5 h-3.5" />
            <span>Level {user?.level || 1} Player • Unlocked Stage {user?.unlockedLevel || 1}/5</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-100">
            Ready to play, {user?.username}?
          </h1>
          <p className="text-sm text-stone-400">
            Start a match against the AI to win coins and unlock higher levels, or try the Free Trial
            first to practice with unlimited free hints.
          </p>

          {/* Primary Action Buttons: Start Game + Free Trial */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/computer-game"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Game</span>
            </Link>

            <Link
              to="/free-trial"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 text-emerald-300 font-bold text-sm transition"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Free Trial (Practice)</span>
            </Link>

            <button
              onClick={() => setShowInstructions(true)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#2a241e] hover:bg-[#332c25] border border-[#42382f] text-stone-200 font-medium text-sm transition"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>View Instructions</span>
            </button>
          </div>
        </div>

        {/* XP & Coin Progress Card */}
        <div className="bg-[#181512] border border-[#332c25] rounded-xl p-5 w-full lg:w-80 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 uppercase tracking-wider">Player Level</span>
            <span className="text-sm font-bold text-amber-400">{xpIntoLevel} / 250 XP</span>
          </div>
          <div className="w-full h-2.5 bg-[#2a241e] rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-[#211e1b] rounded-lg p-3 border border-[#332c25]">
              <div className="flex items-center gap-1.5 text-xs text-stone-400">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span>Coins</span>
              </div>
              <div className="text-xl font-bold text-amber-300 mt-1">{user?.coins ?? 0}</div>
            </div>
            <div className="bg-[#211e1b] rounded-lg p-3 border border-[#332c25]">
              <div className="flex items-center gap-1.5 text-xs text-stone-400">
                <Lightbulb className="w-3.5 h-3.5 text-emerald-400" />
                <span>Free Hints</span>
              </div>
              <div className="text-xl font-bold text-emerald-300 mt-1">
                {user?.freeHintsRemaining ?? 3} / 3
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Game Modes */}
      <div className="grid md:grid-cols-3 gap-4">
        <Link
          to="/play"
          className="bg-[#211e1b] hover:bg-[#27231f] border border-[#383028] rounded-xl p-5 transition group"
        >
          <div className="w-10 h-10 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center mb-3">
            <Bot className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-stone-100 group-hover:text-amber-300 transition">
            Levels vs AI
          </h3>
          <p className="text-xs text-stone-400 mt-1">
            Choose from 5 difficulty levels and earn 50 to 400 coins per victory.
          </p>
        </Link>

        <Link
          to="/local-game"
          className="bg-[#211e1b] hover:bg-[#27231f] border border-[#383028] rounded-xl p-5 transition group"
        >
          <div className="w-10 h-10 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center mb-3">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-stone-100 group-hover:text-sky-300 transition">
            Two-Player Local
          </h3>
          <p className="text-xs text-stone-400 mt-1">
            Play pass-and-play chess with a friend on the same device with separate timers.
          </p>
        </Link>

        <Link
          to="/online-game"
          className="bg-[#211e1b] hover:bg-[#27231f] border border-[#383028] rounded-xl p-5 transition group"
        >
          <div className="w-10 h-10 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-3">
            <Globe className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-stone-100 group-hover:text-emerald-300 transition">
            Online Multiplayer
          </h3>
          <p className="text-xs text-stone-400 mt-1">
            Create a room code or join a friend for real-time synced chess matches.
          </p>
        </Link>
      </div>

      {/* Stats Overview & Recent Games */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-[#211e1b] border border-[#332c25] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-stone-100 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Your Record</span>
            </h3>
            <Link to="/statistics" className="text-xs text-amber-400 hover:underline">
              Full Stats
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-[#181512] rounded-lg p-3 border border-[#302a24]">
              <div className="text-lg font-bold text-stone-100">{user?.gamesPlayed || 0}</div>
              <div className="text-xs text-stone-400">Played</div>
            </div>
            <div className="bg-[#181512] rounded-lg p-3 border border-[#302a24]">
              <div className="text-lg font-bold text-emerald-400">{user?.gamesWon || 0}</div>
              <div className="text-xs text-stone-400">Wins</div>
            </div>
            <div className="bg-[#181512] rounded-lg p-3 border border-[#302a24]">
              <div className="text-lg font-bold text-red-400">{user?.gamesLost || 0}</div>
              <div className="text-xs text-stone-400">Losses</div>
            </div>
            <div className="bg-[#181512] rounded-lg p-3 border border-[#302a24]">
              <div className="text-lg font-bold text-amber-300">{stats?.winRate ?? 0}%</div>
              <div className="text-xs text-stone-400">Win Rate</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-[#211e1b] border border-[#332c25] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-stone-100">Recent Matches</h3>
            <Link to="/history" className="text-xs text-amber-400 hover:underline">
              Replay All →
            </Link>
          </div>

          {!stats?.recentGames || stats.recentGames.length === 0 ? (
            <div className="text-center py-8 text-sm text-stone-400">
              No saved games yet. Hit <strong>Start Game</strong> above to play your first match!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="text-stone-400 border-b border-[#332c25]">
                    <th className="pb-2">Players</th>
                    <th className="pb-2">Mode</th>
                    <th className="pb-2">Result</th>
                    <th className="pb-2">Moves</th>
                    <th className="pb-2 text-right">Coins</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2d2721]">
                  {stats.recentGames.map((g) => (
                    <tr key={g._id}>
                      <td className="py-2.5 text-stone-200 font-medium">
                        {g.whiteName} vs {g.blackName}
                      </td>
                      <td className="py-2.5 capitalize text-stone-400">{g.gameMode}</td>
                      <td className="py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold uppercase text-[10px] ${
                            g.result === 'win'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : g.result === 'loss'
                              ? 'bg-red-500/20 text-red-300'
                              : 'bg-stone-500/20 text-stone-300'
                          }`}
                        >
                          {g.result}
                        </span>
                      </td>
                      <td className="py-2.5 text-stone-400">{g.moves?.length || 0}</td>
                      <td className="py-2.5 text-right text-amber-400 font-semibold">
                        +{g.coinsEarned || 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
