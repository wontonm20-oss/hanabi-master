'use client';

import React from 'react';
import { ACHIEVEMENTS, Achievement } from '@/lib/achievements';

interface Props {
  achievements: Record<string, Achievement>;
  onClose: () => void;
}

export default function AchievementsScreen({ achievements, onClose }: Props) {
  const allIds = Object.keys(ACHIEVEMENTS);
  const unlocked = allIds.filter(id => achievements[id]?.unlocked);
  const locked = allIds.filter(id => !achievements[id]?.unlocked);

  return (
    <div className="absolute inset-0 z-20 bg-[#05000a]/95 backdrop-blur-md flex flex-col">
      {/* ヘッダー */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h2 className="text-white font-bold text-lg" style={{ fontFamily: '"Noto Serif JP", serif' }}>
          実績
        </h2>
        <div className="text-amber-400 text-sm">
          {unlocked.length} / {allIds.length}
        </div>
        <button
          onClick={onClose}
          className="text-white/50 hover:text-white text-xl px-2 py-1 transition-colors"
        >
          ✕
        </button>
      </div>

      {/* 進捗バー */}
      <div className="px-4 py-2">
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${(unlocked.length / allIds.length) * 100}%`,
              background: 'linear-gradient(90deg, #FFD700, #FF6347)',
            }}
          />
        </div>
      </div>

      {/* リスト */}
      <div className="flex-1 overflow-auto p-4 space-y-2">
        {/* 解放済み */}
        {unlocked.length > 0 && (
          <>
            <div className="text-amber-400/70 text-xs tracking-widest mb-2">解放済み</div>
            {unlocked.map(id => {
              const ach = achievements[id] ?? ACHIEVEMENTS[id as keyof typeof ACHIEVEMENTS];
              return (
                <div
                  key={id}
                  className="flex items-center gap-3 bg-amber-900/20 rounded-xl px-4 py-3 border border-amber-500/20"
                >
                  <span className="text-2xl">{ach.icon}</span>
                  <div>
                    <div className="text-amber-300 text-sm font-bold">{ach.nameJa}</div>
                    <div className="text-white/40 text-xs">{ach.description}</div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* 未解放 */}
        {locked.length > 0 && (
          <>
            <div className="text-white/30 text-xs tracking-widest mt-4 mb-2">未解放</div>
            {locked.map(id => {
              const ach = ACHIEVEMENTS[id as keyof typeof ACHIEVEMENTS];
              return (
                <div
                  key={id}
                  className="flex items-center gap-3 bg-white/3 rounded-xl px-4 py-3 border border-white/5 opacity-50"
                >
                  <span className="text-2xl grayscale">{ach.icon}</span>
                  <div>
                    <div className="text-white/50 text-sm font-bold">{ach.nameJa}</div>
                    <div className="text-white/30 text-xs">{ach.description}</div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
