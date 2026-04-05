'use client';

import React, { useEffect, useRef } from 'react';
import { FireworkType, FIREWORK_INFO } from '@/lib/fireworks';
import { FESTIVALS, DAILY_CHALLENGES } from '@/lib/gameState';

interface Props {
  festival: number;
  score: number;
  combo: number;
  audienceMeter: number;
  timeLeft: number;
  selectedType: FireworkType;
  unlockedTypes: FireworkType[];
  dailyChallengeId: number;
  dailyChallengeProgress: number;
  onSelectType: (type: FireworkType) => void;
  newAchievements: string[];
}

export default function HUD({
  festival,
  score,
  combo,
  audienceMeter,
  timeLeft,
  selectedType,
  unlockedTypes,
  dailyChallengeId,
  dailyChallengeProgress,
  onSelectType,
  newAchievements,
}: Props) {
  const fest = FESTIVALS[festival];
  const challenge = DAILY_CHALLENGES[dailyChallengeId];
  const challengeRatio = Math.min(dailyChallengeProgress / challenge.target, 1);
  const audienceRatio = audienceMeter / 100;

  // タイマー表示
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

  // 観客メーターの色
  const audienceColor = audienceRatio >= 0.8 ? '#FFD700' : audienceRatio >= 0.5 ? '#FF6B35' : '#4169E1';

  return (
    <div className="absolute inset-0 pointer-events-none select-none">
      {/* 左上: レベル・祭り名・スコア */}
      <div className="absolute top-3 left-3 pointer-events-none">
        <div className="bg-black/60 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/10">
          <div className="text-amber-400 text-xs font-bold tracking-widest mb-0.5">
            {fest.nameJa}
          </div>
          <div className="text-white text-2xl font-bold tabular-nums leading-none">
            {score.toLocaleString()}
          </div>
          <div className="text-white/50 text-xs mt-0.5">スコア</div>
        </div>

        {/* タイマー */}
        <div className={`mt-2 bg-black/60 backdrop-blur-sm rounded-xl px-3 py-1.5 border ${timeLeft <= 30 ? 'border-red-500 animate-pulse' : 'border-white/10'}`}>
          <div className={`text-xl font-bold tabular-nums ${timeLeft <= 30 ? 'text-red-400' : 'text-white'}`}>
            {timeStr}
          </div>
        </div>
      </div>

      {/* 右上: 観客メーター + コンボ */}
      <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
        {/* 観客メーター（円形） */}
        <div className="bg-black/60 backdrop-blur-sm rounded-xl p-2 border border-white/10 flex flex-col items-center">
          <svg width="64" height="64" className="transform -rotate-90">
            <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="5" />
            <circle
              cx="32" cy="32" r="26"
              fill="none"
              stroke={audienceColor}
              strokeWidth="5"
              strokeDasharray={`${2 * Math.PI * 26}`}
              strokeDashoffset={`${2 * Math.PI * 26 * (1 - audienceRatio)}`}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.3s ease, stroke 0.3s ease' }}
            />
          </svg>
          <div className="absolute" style={{ top: '50%', transform: 'translateY(-50%)' }}>
          </div>
          <div className="text-center -mt-1">
            <div className="text-white font-bold text-lg leading-none" style={{ color: audienceColor }}>
              {Math.round(audienceMeter)}
            </div>
            <div className="text-white/50 text-xs">観客</div>
          </div>
        </div>

        {/* コンボ */}
        {combo > 1 && (
          <div className="bg-black/60 backdrop-blur-sm rounded-xl px-3 py-1.5 border border-yellow-500/50">
            <div className="text-yellow-400 font-bold text-lg tabular-nums">
              {combo}<span className="text-sm ml-0.5">COMBO</span>
            </div>
          </div>
        )}
      </div>

      {/* 下部: 花火選択 */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center pointer-events-auto">
        <div className="bg-black/70 backdrop-blur-md rounded-2xl px-3 py-2 border border-white/10 flex gap-2 overflow-x-auto max-w-full">
          {unlockedTypes.map(type => {
            const info = FIREWORK_INFO[type];
            const isSelected = type === selectedType;
            return (
              <button
                key={type}
                onClick={() => onSelectType(type)}
                className={`flex flex-col items-center min-w-[52px] px-2 py-1.5 rounded-xl transition-all ${
                  isSelected
                    ? 'bg-amber-500/30 border border-amber-400/70 scale-110'
                    : 'border border-white/10 hover:bg-white/10 active:scale-95'
                }`}
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-sm"
                  style={{ background: `radial-gradient(circle, ${info.color[0]}, ${info.color[info.color.length-1]})` }}
                >
                  ✦
                </div>
                <div className="text-white/80 text-xs mt-0.5 whitespace-nowrap">
                  {info.nameJa}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 右下: デイリーチャレンジ */}
      <div className="absolute bottom-24 right-3">
        <div className="bg-black/60 backdrop-blur-sm rounded-xl px-3 py-2 border border-purple-500/30 max-w-[160px]">
          <div className="text-purple-400 text-xs font-bold mb-1">DAILY</div>
          <div className="text-white/80 text-xs leading-tight mb-1.5">
            {challenge.description}
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${challengeRatio * 100}%`,
                background: 'linear-gradient(90deg, #7B2D8B, #C471ED)',
              }}
            />
          </div>
          <div className="text-white/50 text-xs mt-0.5 text-right">
            {dailyChallengeProgress}/{challenge.target}
          </div>
        </div>
      </div>

      {/* 新実績ポップアップ */}
      {newAchievements.length > 0 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="bg-gradient-to-r from-amber-900/90 to-amber-700/90 backdrop-blur-md rounded-2xl px-6 py-4 border border-amber-400/50 text-center animate-bounce-once">
            <div className="text-amber-300 text-xs font-bold mb-1">実績解除！</div>
            <div className="text-white text-xl font-bold">
              {newAchievements[0]}
            </div>
          </div>
        </div>
      )}

      {/* 操作ガイド（薄く） */}
      <div className="absolute bottom-[88px] left-3">
        <div className="text-white/20 text-xs leading-relaxed">
          <div>タップ: 打ち上げ</div>
          <div>長押し: 溜め撃ち</div>
          <div>スワイプ: 昇曲導</div>
        </div>
      </div>
    </div>
  );
}
