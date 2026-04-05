'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { FireworkType, FIREWORK_INFO } from '@/lib/fireworks';
import FireworksCanvas from './FireworksCanvas';

interface Props {
  onPlay: () => void;
  onCodex: () => void;
  onAchievements: () => void;
  totalLaunches: number;
  completedFestivals: Set<number>;
}

const AUTO_TYPES: FireworkType[] = ['kiku', 'botan', 'yanagi', 'yashi', 'kanmuriKiku', 'saishiki'];
let autoIdx = 0;

export default function TitleScreen({ onPlay, onCodex, onAchievements, totalLaunches, completedFestivals }: Props) {
  const autoLaunch = useCallback(() => {
    const type = AUTO_TYPES[autoIdx % AUTO_TYPES.length];
    autoIdx++;
    return type;
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0a0015]">
      {/* 背景花火 */}
      <FireworksCanvas
        selectedType="kiku"
        festivalTheme="local"
        isPlaying={false}
        onLaunch={() => {}}
        onAutoLaunch={autoLaunch}
        bgColor="#0a0015"
      />

      {/* メインコンテンツ */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 z-10">
        {/* タイトル */}
        <div className="text-center">
          <div className="text-amber-300/80 text-sm tracking-[0.4em] mb-2 font-light">
            ― 和火の道を極めよ ―
          </div>
          <h1 className="text-white font-bold leading-tight drop-shadow-[0_0_20px_rgba(255,200,50,0.5)]">
            <span className="block text-4xl md:text-6xl" style={{
              fontFamily: '"Noto Serif JP", "Hiragino Mincho ProN", serif',
              background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF6347 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              花火職人への道
            </span>
            <span className="block text-lg md:text-2xl text-amber-200/80 tracking-[0.3em] mt-1"
              style={{ fontFamily: 'Georgia, serif' }}>
              Hanabi Master
            </span>
          </h1>
          <div className="mt-3 flex gap-1 justify-center">
            {[...Array(5)].map((_, i) => (
              <span key={i} className={`text-sm ${i < completedFestivals.size ? 'text-amber-400' : 'text-white/20'}`}>
                ✦
              </span>
            ))}
          </div>
        </div>

        {/* ボタン群 */}
        <div className="flex flex-col gap-3 w-64">
          <button
            onClick={onPlay}
            className="relative overflow-hidden px-8 py-4 rounded-2xl font-bold text-lg text-white transition-all active:scale-95 hover:brightness-110"
            style={{
              background: 'linear-gradient(135deg, #FF6B35 0%, #FF4500 100%)',
              boxShadow: '0 0 20px rgba(255,107,53,0.4), 0 4px 15px rgba(0,0,0,0.3)',
            }}
          >
            <span className="relative z-10">
              {completedFestivals.size > 0 ? '続きからプレイ' : '花火師になる'}
            </span>
            <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity" />
          </button>

          <div className="flex gap-3">
            <button
              onClick={onCodex}
              className="flex-1 px-4 py-3 rounded-xl border border-white/20 text-white/80 text-sm font-medium hover:bg-white/10 active:scale-95 transition-all backdrop-blur-sm"
            >
              📖 図鑑
            </button>
            <button
              onClick={onAchievements}
              className="flex-1 px-4 py-3 rounded-xl border border-white/20 text-white/80 text-sm font-medium hover:bg-white/10 active:scale-95 transition-all backdrop-blur-sm"
            >
              🏆 実績
            </button>
          </div>
        </div>

        {/* 統計 */}
        {totalLaunches > 0 && (
          <div className="text-center">
            <div className="text-white/30 text-xs">
              累計 {totalLaunches.toLocaleString()} 発打ち上げ済み
            </div>
          </div>
        )}

        {/* 操作説明 */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center">
          <div className="text-white/30 text-xs text-center leading-relaxed">
            <div>タップ: 打ち上げ　長押し: 溜め撃ち　スワイプ: 昇曲導</div>
          </div>
        </div>
      </div>
    </div>
  );
}
