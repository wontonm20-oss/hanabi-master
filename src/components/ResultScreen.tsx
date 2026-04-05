'use client';

import React, { useEffect, useState } from 'react';
import { FESTIVALS } from '@/lib/gameState';
import { ACHIEVEMENTS, AchievementId } from '@/lib/achievements';

interface ScoreBreakdown {
  timing: number;
  diversity: number;
  harmony: number;
  audience: number;
}

interface Props {
  festivalId: number;
  totalScore: number;
  breakdown: ScoreBreakdown;
  newAchievements: AchievementId[];
  hasNextFestival: boolean;
  onReplay: () => void;
  onNext: () => void;
  onTitle: () => void;
}

export default function ResultScreen({
  festivalId,
  totalScore,
  breakdown,
  newAchievements,
  hasNextFestival,
  onReplay,
  onNext,
  onTitle,
}: Props) {
  const fest = FESTIVALS[festivalId];
  const [animScore, setAnimScore] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!revealed) return;
    const duration = 1500;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimScore(Math.floor(totalScore * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [revealed, totalScore]);

  const rank = totalScore >= 80000 ? '匠' : totalScore >= 60000 ? '職人' : totalScore >= 40000 ? '弟子' : totalScore >= 20000 ? '見習い' : '入門';
  const rankColor = rank === '匠' ? '#FFD700' : rank === '職人' ? '#FF6347' : rank === '弟子' ? '#9370DB' : rank === '見習い' ? '#4169E1' : '#9FA8A3';

  const breakdownItems = [
    { label: 'タイミング', value: breakdown.timing, icon: '⏱', color: '#4FC3F7' },
    { label: '多様性', value: breakdown.diversity, icon: '🎨', color: '#81C784' },
    { label: '調和', value: breakdown.harmony, icon: '🎵', color: '#CE93D8' },
    { label: '観客', value: breakdown.audience, icon: '👥', color: '#FFB74D' },
  ];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-auto bg-[#05000a]">
      {/* 背景グロー */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(ellipse at 50% 30%, ${fest.accentColor}40, transparent 70%)`,
        }}
      />

      <div
        className={`relative z-10 w-full max-w-sm px-5 py-8 transition-all duration-700 ${
          revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        {/* 結果ヘッダー */}
        <div className="text-center mb-6">
          <div className="text-white/40 text-xs tracking-widest mb-2">RESULT</div>
          <div className="text-white/70 text-sm mb-3">{fest.nameJa}</div>

          {/* ランク */}
          <div
            className="text-6xl font-bold mb-1"
            style={{
              color: rankColor,
              fontFamily: '"Noto Serif JP", serif',
              textShadow: `0 0 30px ${rankColor}`,
            }}
          >
            {rank}
          </div>

          {/* スコア */}
          <div className="text-white text-4xl font-bold tabular-nums">
            {animScore.toLocaleString()}
          </div>
          <div className="text-white/40 text-xs mt-1">点</div>
        </div>

        {/* スコア内訳 */}
        <div className="bg-white/5 rounded-2xl p-4 mb-4 border border-white/10">
          <div className="text-white/50 text-xs text-center mb-3 tracking-widest">スコア内訳</div>
          <div className="grid grid-cols-2 gap-3">
            {breakdownItems.map(item => (
              <div key={item.label} className="text-center">
                <div className="text-lg mb-0.5">{item.icon}</div>
                <div className="text-white font-bold text-xl" style={{ color: item.color }}>
                  {item.value.toLocaleString()}
                </div>
                <div className="text-white/40 text-xs">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 新実績 */}
        {newAchievements.length > 0 && (
          <div className="mb-4">
            <div className="text-amber-400/70 text-xs text-center mb-2 tracking-widest">獲得実績</div>
            <div className="flex flex-col gap-2">
              {newAchievements.map(id => {
                const ach = ACHIEVEMENTS[id];
                return (
                  <div
                    key={id}
                    className="flex items-center gap-3 bg-amber-900/30 rounded-xl px-3 py-2 border border-amber-500/30"
                  >
                    <span className="text-2xl">{ach.icon}</span>
                    <div>
                      <div className="text-amber-300 text-sm font-bold">{ach.nameJa}</div>
                      <div className="text-white/50 text-xs">{ach.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* アクションボタン */}
        <div className="flex flex-col gap-2">
          {hasNextFestival && (
            <button
              onClick={onNext}
              className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all hover:brightness-110 active:scale-95"
              style={{
                background: `linear-gradient(135deg, ${fest.accentColor}, #FF6347)`,
                boxShadow: `0 0 20px ${fest.accentColor}40`,
              }}
            >
              次の祭りへ →
            </button>
          )}
          <div className="flex gap-2">
            <button
              onClick={onReplay}
              className="flex-1 py-3 rounded-xl border border-white/20 text-white/80 text-sm hover:bg-white/10 active:scale-95 transition-all"
            >
              もう一度
            </button>
            <button
              onClick={onTitle}
              className="flex-1 py-3 rounded-xl border border-white/20 text-white/80 text-sm hover:bg-white/10 active:scale-95 transition-all"
            >
              タイトルへ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
