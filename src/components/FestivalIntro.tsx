'use client';

import React, { useEffect, useState } from 'react';
import { FESTIVALS } from '@/lib/gameState';
import { FIREWORK_INFO } from '@/lib/fireworks';

interface Props {
  festivalId: number;
  onStart: () => void;
}

export default function FestivalIntro({ festivalId, onStart }: Props) {
  const fest = FESTIVALS[festivalId];
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  const themeGradients: Record<string, string> = {
    local: 'from-[#0a0015] via-[#200030] to-[#0a0015]',
    sumida: 'from-[#00001a] via-[#000840] to-[#00001a]',
    nagaoka: 'from-[#000a1a] via-[#001530] to-[#000a1a]',
    daichou: 'from-[#05000a] via-[#150025] to-[#05000a]',
  };

  const accentGradients: Record<string, string> = {
    local: 'from-orange-500 to-red-600',
    sumida: 'from-blue-500 to-indigo-600',
    nagaoka: 'from-red-600 to-rose-700',
    daichou: 'from-yellow-400 to-amber-600',
  };

  return (
    <div className={`relative w-full h-full flex items-center justify-center bg-gradient-to-b ${themeGradients[fest.bgTheme]} overflow-hidden`}>
      {/* デコレーション */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-20 blur-xl"
            style={{
              width: `${Math.random() * 200 + 50}px`,
              height: `${Math.random() * 200 + 50}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: fest.accentColor,
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>

      <div
        className={`relative z-10 text-center px-6 transition-all duration-700 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        {/* 祭り番号 */}
        <div className="text-white/40 text-xs tracking-[0.5em] mb-3">
          STAGE {festivalId + 1} / 4
        </div>

        {/* タイトル */}
        <h2
          className="text-4xl font-bold mb-2"
          style={{
            fontFamily: '"Noto Serif JP", serif',
            background: `linear-gradient(135deg, ${fest.accentColor}, #FFFFFF)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          {fest.nameJa}
        </h2>
        <div className="text-white/60 text-sm mb-1">{fest.nameEn}</div>
        <div className="text-white/40 text-xs mb-6">📍 {fest.location}</div>

        {/* 説明 */}
        <p className="text-white/80 text-sm max-w-[280px] mx-auto mb-8 leading-relaxed">
          {fest.description}
        </p>

        {/* 解放される花火 */}
        {fest.unlockTypes.length > 0 && (
          <div className="mb-8">
            <div className="text-white/50 text-xs mb-3 tracking-widest">新たに解放される花火</div>
            <div className="flex gap-3 justify-center flex-wrap">
              {fest.unlockTypes.map(type => {
                const info = FIREWORK_INFO[type];
                return (
                  <div
                    key={type}
                    className="flex flex-col items-center px-3 py-2 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm"
                  >
                    <div
                      className="w-8 h-8 rounded-full mb-1 flex items-center justify-center text-lg"
                      style={{
                        background: `radial-gradient(circle, ${info.color[0]}, ${info.color[info.color.length - 1]})`,
                        boxShadow: `0 0 12px ${info.color[0]}60`,
                      }}
                    >
                      ✦
                    </div>
                    <div className="text-white/90 text-xs font-bold">{info.nameJa}</div>
                    <div className="text-white/40 text-xs">{info.nameEn}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 制限時間 */}
        <div className="text-white/40 text-xs mb-6">
          制限時間: {Math.floor(fest.duration / 60)}分{fest.duration % 60 > 0 ? `${fest.duration % 60}秒` : ''}
        </div>

        {/* スタートボタン */}
        <button
          onClick={onStart}
          className={`px-10 py-4 rounded-2xl text-white font-bold text-lg transition-all hover:brightness-110 active:scale-95`}
          style={{
            background: `linear-gradient(135deg, ${fest.accentColor}, ${fest.accentColor}99)`,
            boxShadow: `0 0 25px ${fest.accentColor}40, 0 4px 20px rgba(0,0,0,0.4)`,
          }}
        >
          花火を上げる！
        </button>
      </div>
    </div>
  );
}
