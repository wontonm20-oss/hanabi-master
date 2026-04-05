'use client';

import React, { useState } from 'react';
import { FireworkType, FIREWORK_INFO } from '@/lib/fireworks';

interface Props {
  unlockedTypes: Set<FireworkType>;
  usageCounts: Partial<Record<FireworkType, number>>;
  onClose: () => void;
}

const ALL_TYPES: FireworkType[] = [
  'kiku', 'botan', 'yanagi', 'yashi', 'kanmuriKiku',
  'kumo', 'katamono', 'senrin', 'saishiki', 'noboriKyokudou',
];

export default function Codex({ unlockedTypes, usageCounts, onClose }: Props) {
  const [selected, setSelected] = useState<FireworkType | null>(null);

  const selectedInfo = selected ? FIREWORK_INFO[selected] : null;
  const isUnlocked = selected ? unlockedTypes.has(selected) : false;

  return (
    <div className="absolute inset-0 z-20 bg-[#05000a]/95 backdrop-blur-md flex flex-col">
      {/* ヘッダー */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h2 className="text-white font-bold text-lg" style={{ fontFamily: '"Noto Serif JP", serif' }}>
          花火図鑑
        </h2>
        <div className="text-white/40 text-sm">
          {unlockedTypes.size} / {ALL_TYPES.length}
        </div>
        <button
          onClick={onClose}
          className="text-white/50 hover:text-white text-xl px-2 py-1 transition-colors active:scale-95"
        >
          ✕
        </button>
      </div>

      {/* グリッド */}
      <div className="flex-1 overflow-auto p-4">
        {selected && selectedInfo ? (
          /* 詳細表示 */
          <div className="max-w-sm mx-auto">
            <button
              onClick={() => setSelected(null)}
              className="text-white/50 text-sm mb-4 hover:text-white transition-colors"
            >
              ← 一覧に戻る
            </button>

            <div
              className="rounded-2xl p-5 border mb-4"
              style={{
                background: isUnlocked
                  ? `radial-gradient(ellipse at top, ${selectedInfo.color[0]}20, transparent 60%), rgba(255,255,255,0.03)`
                  : 'rgba(255,255,255,0.03)',
                borderColor: isUnlocked ? `${selectedInfo.color[0]}40` : 'rgba(255,255,255,0.1)',
              }}
            >
              {isUnlocked ? (
                <>
                  {/* 花火プレビュー */}
                  <div
                    className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl"
                    style={{
                      background: `radial-gradient(circle, ${selectedInfo.color[0]}60, ${selectedInfo.color[selectedInfo.color.length - 1]}30)`,
                      boxShadow: `0 0 30px ${selectedInfo.color[0]}40`,
                    }}
                  >
                    ✦
                  </div>

                  <h3
                    className="text-2xl font-bold text-center mb-1"
                    style={{ color: selectedInfo.color[0], fontFamily: '"Noto Serif JP", serif' }}
                  >
                    {selectedInfo.nameJa}
                  </h3>
                  <div className="text-white/40 text-sm text-center mb-4">
                    {selectedInfo.nameEn}
                  </div>
                  <p className="text-white/80 text-sm leading-relaxed mb-4 text-center">
                    {selectedInfo.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="bg-white/5 rounded-xl p-3">
                      <div className="text-white font-bold text-xl">
                        {usageCounts[selected] ?? 0}
                      </div>
                      <div className="text-white/40 text-xs">使用回数</div>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3">
                      <div className="text-white font-bold text-xl">
                        {selectedInfo.particleCount}
                      </div>
                      <div className="text-white/40 text-xs">粒子数</div>
                    </div>
                  </div>

                  {/* 色パレット */}
                  <div className="mt-3">
                    <div className="text-white/40 text-xs text-center mb-2">カラーパレット</div>
                    <div className="flex justify-center gap-2">
                      {selectedInfo.color.map((c, i) => (
                        <div
                          key={i}
                          className="w-6 h-6 rounded-full border border-white/20"
                          style={{ background: c, boxShadow: `0 0 8px ${c}80` }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                /* 未解放 */
                <div className="text-center py-6">
                  <div className="text-5xl mb-3 opacity-30">❓</div>
                  <div className="text-white/30 text-lg font-bold mb-2">
                    {selectedInfo.nameJa}
                  </div>
                  <div className="text-white/20 text-sm">
                    解放条件: ステージ {selectedInfo.unlockLevel + 1} クリア
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* グリッド表示 */
          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
            {ALL_TYPES.map(type => {
              const info = FIREWORK_INFO[type];
              const unlocked = unlockedTypes.has(type);
              return (
                <button
                  key={type}
                  onClick={() => setSelected(type)}
                  className={`rounded-2xl p-4 border transition-all active:scale-95 text-left ${
                    unlocked
                      ? 'border-white/20 hover:border-white/40 bg-white/5'
                      : 'border-white/5 bg-white/2 opacity-50'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-full mb-2 flex items-center justify-center text-xl"
                    style={unlocked ? {
                      background: `radial-gradient(circle, ${info.color[0]}, ${info.color[info.color.length - 1]})`,
                      boxShadow: `0 0 15px ${info.color[0]}50`,
                    } : {
                      background: 'rgba(255,255,255,0.1)',
                    }}
                  >
                    {unlocked ? '✦' : '?'}
                  </div>
                  <div className={`text-sm font-bold ${unlocked ? 'text-white' : 'text-white/30'}`}
                    style={unlocked ? { fontFamily: '"Noto Serif JP", serif' } : {}}>
                    {info.nameJa}
                  </div>
                  <div className="text-white/30 text-xs mt-0.5">
                    {unlocked ? `${usageCounts[type] ?? 0}回` : `Stage ${info.unlockLevel + 1}`}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
