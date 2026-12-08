import React, { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { History, Play, Pause, Coins } from 'lucide-react';
import Chessboard from '../components/Chessboard';
import MoveHistory from '../components/MoveHistory';
import { getSavedGames } from '../services/gameService';
import { useAuth } from '../context/AuthContext';
import { formatTime } from '../utils/chessUtils';

function buildReplayFens(moves = []) {
  const replay = new Chess();
  const fens = [replay.fen()];
  for (const san of moves) {
    try {
      replay.move(san);
      fens.push(replay.fen());
    } catch (err) {
      break;
    }
  }
  return fens;
}

export default function GameHistory() {
  const { user } = useAuth();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGame, setSelectedGame] = useState(null);
  const [replayFens, setReplayFens] = useState([]);
  const [replayIndex, setReplayIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getSavedGames();
        setGames(data.games || []);
        if (data.games && data.games.length > 0) {
          openReplay(data.games[0]);
        }
      } catch (err) {
        // Ignore error
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (!autoPlay || replayFens.length === 0) return;
    const timer = setInterval(() => {
      setReplayIndex((prev) => {
        if (prev >= replayFens.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);
    return () => clearInterval(timer);
  }, [autoPlay, replayFens]);

  function openReplay(game) {
    setSelectedGame(game);
    const fens = buildReplayFens(game.moves || []);
    setReplayFens(fens);
    setReplayIndex(0);
    setAutoPlay(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-100">Game History & Move Replay</h1>
        <p className="text-sm text-stone-400">
          Select any past match to rewind and step through every move.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-stone-400">Loading your match history...</div>
      ) : games.length === 0 ? (
        <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-10 text-center space-y-2">
          <History className="w-10 h-10 text-stone-500 mx-auto" />
          <h3 className="font-semibold text-stone-200">No matches saved yet</h3>
          <p className="text-xs text-stone-400">
            Finish a Computer, Local, or Online match to review it here.
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Match List */}
          <div className="lg:col-span-5 bg-[#211e1b] border border-[#332c25] rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#332c25] text-sm font-semibold text-stone-100">
              Saved Matches ({games.length})
            </div>
            <div className="divide-y divide-[#2d2721] max-h-[560px] overflow-y-auto">
              {games.map((g) => (
                <button
                  key={g._id}
                  onClick={() => openReplay(g)}
                  className={`w-full text-left px-4 py-3 transition ${
                    selectedGame?._id === g._id ? 'bg-amber-500/15' : 'hover:bg-[#27221d]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-stone-100">
                      {g.whiteName} vs {g.blackName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        g.result === 'win'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : g.result === 'loss'
                          ? 'bg-red-500/20 text-red-300'
                          : 'bg-stone-500/20 text-stone-300'
                      }`}
                    >
                      {g.result}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-stone-400">
                    <span className="capitalize">
                      {g.gameMode} • {g.reason} • {formatTime(g.duration)}
                    </span>
                    <span className="text-amber-400 font-semibold inline-flex items-center gap-1">
                      <Coins className="w-3 h-3" />+{g.coinsEarned || 0}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Replay Board */}
          {selectedGame && (
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[#211e1b] border border-[#332c25] rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-stone-100">
                    {selectedGame.whiteName} vs {selectedGame.blackName}
                  </div>
                  <div className="text-xs text-stone-400">
                    {selectedGame.reason} • {selectedGame.moves?.length || 0} moves
                  </div>
                </div>
                <button
                  onClick={() => setAutoPlay((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs"
                >
                  {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{autoPlay ? 'Pause' : 'Auto Replay'}</span>
                </button>
              </div>

              <Chessboard
                position={replayFens[replayIndex] || replayFens[0]}
                onMove={() => false}
                boardTheme={user?.boardTheme || 'classic'}
                disabled={true}
                isRewinding={replayIndex < replayFens.length - 1}
                currentMoveNumber={replayIndex}
                totalMoves={Math.max(0, replayFens.length - 1)}
                onGoToStart={() => setReplayIndex(0)}
                onStepBack={() => setReplayIndex((i) => Math.max(0, i - 1))}
                onStepForward={() => setReplayIndex((i) => Math.min(replayFens.length - 1, i + 1))}
                onGoToLive={() => setReplayIndex(Math.max(0, replayFens.length - 1))}
              />

              <MoveHistory
                moves={selectedGame.moves || []}
                currentMoveNumber={replayIndex}
                onSelectMove={(idx) => setReplayIndex(idx)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
