import React from 'react';
import { History } from 'lucide-react';

export default function MoveHistory({ moves = [], currentMoveNumber, onSelectMove }) {
  // Group flat moves into pairs: [{ moveNum: 1, white, black, whiteIdx, blackIdx }]
  const rows = [];
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({
      moveNum: Math.floor(i / 2) + 1,
      white: moves[i]?.san || moves[i],
      black: moves[i + 1]?.san || moves[i + 1] || null,
      whiteIdx: i + 1,
      blackIdx: i + 2
    });
  }

  return (
    <div className="bg-[#211e1b] border border-[#332c25] rounded-xl flex flex-col h-64">
      <div className="px-4 py-2.5 border-b border-[#332c25] flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-stone-200">
          <History className="w-4 h-4 text-amber-400" />
          <span>Move History</span>
        </div>
        <span className="text-[11px] text-stone-400">Click any move to rewind</span>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {rows.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-stone-500">
            No moves played yet. Make a move to begin!
          </div>
        ) : (
          <div className="space-y-1 text-xs font-mono">
            {rows.map((row) => (
              <div key={row.moveNum} className="grid grid-cols-12 items-center gap-1">
                <span className="col-span-2 text-stone-500 pl-2">{row.moveNum}.</span>
                <button
                  onClick={() => onSelectMove && onSelectMove(row.whiteIdx)}
                  className={`col-span-5 text-left px-2 py-1 rounded transition ${
                    currentMoveNumber === row.whiteIdx
                      ? 'bg-amber-500/25 text-amber-300 font-bold'
                      : 'text-stone-200 hover:bg-[#2c2620]'
                  }`}
                >
                  {row.white}
                </button>
                {row.black ? (
                  <button
                    onClick={() => onSelectMove && onSelectMove(row.blackIdx)}
                    className={`col-span-5 text-left px-2 py-1 rounded transition ${
                      currentMoveNumber === row.blackIdx
                        ? 'bg-amber-500/25 text-amber-300 font-bold'
                        : 'text-stone-200 hover:bg-[#2c2620]'
                    }`}
                  >
                    {row.black}
                  </button>
                ) : (
                  <span className="col-span-5" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
