'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  GameState,
  loadGameState,
  saveGameState,
  FESTIVALS,
  DAILY_CHALLENGES,
  getTimingScore,
  getDiversityScore,
  getHarmonyScore,
} from '@/lib/gameState';
import { FireworkType, FIREWORK_INFO } from '@/lib/fireworks';
import { ACHIEVEMENTS, checkAchievements, AchievementId } from '@/lib/achievements';
import TitleScreen from '@/components/TitleScreen';
import FestivalIntro from '@/components/FestivalIntro';
import HUD from '@/components/HUD';
import ResultScreen from '@/components/ResultScreen';
import Codex from '@/components/Codex';
import AchievementsScreen from '@/components/AchievementsScreen';
import { useAudio } from '@/components/AudioManager';
import type { FireworksCanvasHandle } from '@/components/FireworksCanvas';

const FireworksCanvas = dynamic(() => import('@/components/FireworksCanvas'), {
  ssr: false,
});

type Screen = 'title' | 'intro' | 'game' | 'result' | 'codex' | 'achievements';

const defaultGameState = (): GameState => ({
  currentFestival: 0,
  completedFestivals: new Set(),
  unlockedTypes: new Set(['kiku', 'botan', 'yanagi'] as FireworkType[]),
  screen: 'title',
  selectedType: 'kiku',
  score: 0,
  highScores: [],
  totalLaunches: 0,
  audienceMeter: 30,
  combo: 0,
  consecutiveTimingBonus: 0,
  consecutiveYanagi: 0,
  currentSessionTypes: new Set(),
  currentSessionScore: { timing: 0, diversity: 0, harmony: 0, audience: 0 },
  achievements: { ...ACHIEVEMENTS },
  newAchievements: [],
  dailyChallengeId: new Date().getDate() % DAILY_CHALLENGES.length,
  dailyChallengeProgress: 0,
  dailyStreak: 0,
  lastPlayDate: '',
});

export default function Page() {
  const [screen, setScreen] = useState<Screen>('title');
  const [gameState, setGameState] = useState<GameState>(defaultGameState);
  const [timeLeft, setTimeLeft] = useState(90);
  const [gameStartTime, setGameStartTime] = useState(0);
  const [newAchievementNames, setNewAchievementNames] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState<FireworkType>('kiku');
  const [audienceMeter, setAudienceMeter] = useState(30);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [sessionScore, setSessionScore] = useState({ timing: 0, diversity: 0, harmony: 0, audience: 0 });
  const [sessionTypes, setSessionTypes] = useState(new Set<FireworkType>());
  const [usageCounts, setUsageCounts] = useState<Partial<Record<FireworkType, number>>>({});
  const [recentTypes, setRecentTypes] = useState<FireworkType[]>([]);
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [consecutiveTimingBonus, setConsecutiveTimingBonus] = useState(0);
  const [consecutiveYanagi, setConsecutiveYanagi] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasRef = useRef<FireworksCanvasHandle>(null);
  const endGameCalledRef = useRef(false);
  const audio = useAudio();

  // ゲーム状態をlocalStorageから読み込む
  useEffect(() => {
    const saved = loadGameState();
    setGameState(saved);
    setSelectedType(saved.selectedType);
  }, []);

  const endGame = useCallback(() => {
    if (endGameCalledRef.current) return;
    endGameCalledRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);

    setScore(currentScore => {
      setSessionScore(currentSessionScore => {
        setAudienceMeter(currentAudienceMeter => {
          setGameState(gs => {
            const finalAudienceScore = Math.floor(currentAudienceMeter * 500);
            const finalSessionScore = {
              ...currentSessionScore,
              audience: finalAudienceScore,
            };
            const totalScore = Object.values(finalSessionScore).reduce((a, b) => a + b, 0) + currentScore;

            const newIds = checkAchievements({
              totalLaunches: gs.totalLaunches,
              currentCombo: combo,
              consecutiveTimingBonus,
              audienceMeter: currentAudienceMeter,
              unlockedTypes: new Set([...gs.unlockedTypes, ...sessionTypes]),
              currentSessionTypes: sessionTypes,
              currentFestival: gs.currentFestival,
              completedFestivals: new Set([...gs.completedFestivals, gs.currentFestival]),
              consecutiveYanagi,
              dailyStreak: gs.dailyStreak,
              currentAchievements: gs.achievements,
            });

            const updatedAchievements = { ...gs.achievements };
            newIds.forEach(id => {
              updatedAchievements[id] = { ...ACHIEVEMENTS[id], unlocked: true, unlockedAt: Date.now() };
            });

            const updatedFestivals = new Set([...gs.completedFestivals, gs.currentFestival]);
            const newHighScores = [...gs.highScores, totalScore].sort((a, b) => b - a).slice(0, 10);

            const newState: GameState = {
              ...gs,
              completedFestivals: updatedFestivals,
              unlockedTypes: new Set([...gs.unlockedTypes, ...sessionTypes]),
              achievements: updatedAchievements,
              newAchievements: newIds,
              highScores: newHighScores,
              score: totalScore,
              currentSessionScore: finalSessionScore,
            };

            saveGameState(newState);
            setNewAchievementNames(newIds.map(id => ACHIEVEMENTS[id].nameJa));
            audio.stopBGM();
            setTimeout(() => setScreen('result'), 100);
            return newState;
          });
          return currentAudienceMeter;
        });
        return currentSessionScore;
      });
      return currentScore;
    });
  }, [combo, consecutiveTimingBonus, sessionTypes, consecutiveYanagi, audio]);

  // タイマー
  useEffect(() => {
    if (screen !== 'game') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    endGameCalledRef.current = false;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          endGame();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [screen, endGame]);

  const startFestival = useCallback((festivalId: number) => {
    const fest = FESTIVALS[festivalId];
    const newUnlocked = new Set(gameState.unlockedTypes);
    fest.unlockTypes.forEach(t => newUnlocked.add(t));

    setGameState(prev => ({
      ...prev,
      unlockedTypes: newUnlocked,
      currentFestival: festivalId,
    }));
    setTimeLeft(fest.duration);
    setGameStartTime(Date.now());
    setScore(0);
    setCombo(0);
    setAudienceMeter(30);
    setSessionScore({ timing: 0, diversity: 0, harmony: 0, audience: 0 });
    setSessionTypes(new Set());
    setRecentTypes([]);
    setRecentColors([]);
    setConsecutiveTimingBonus(0);
    setConsecutiveYanagi(0);
    canvasRef.current?.clearAll();
    setScreen('game');
    audio.enable();
    audio.startBGM(festivalId);
  }, [gameState.unlockedTypes, audio]);

  const handleLaunch = useCallback((x: number, y: number, type: FireworkType) => {
    const now = Date.now();
    const info = FIREWORK_INFO[type];

    audio.playLaunch(type);
    setTimeout(() => audio.playExplosion(type), 700 + Math.random() * 300);

    const timingScore = getTimingScore(now, gameStartTime);
    const isTiming = timingScore >= 80;

    setRecentTypes(prev => {
      const newTypes = [...prev, type].slice(-10);
      const divScore = getDiversityScore(newTypes);

      setRecentColors(prevColors => {
        const mainColor = info.color[0];
        const newColors = [...prevColors, mainColor].slice(-6);
        const harmScore = getHarmonyScore(newColors);

        const launchBonus = timingScore * 10 + divScore * 5 + harmScore * 3;
        setScore(s => s + launchBonus);
        setSessionScore(ss => ({
          timing: ss.timing + timingScore * 8,
          diversity: ss.diversity + divScore * 2,
          harmony: ss.harmony + harmScore * 2,
          audience: ss.audience,
        }));

        return newColors;
      });
      return newTypes;
    });

    setSessionTypes(prev => new Set([...prev, type]));

    if (isTiming) {
      setCombo(c => c + 1);
      setConsecutiveTimingBonus(c => c + 1);
    } else {
      setCombo(0);
      setConsecutiveTimingBonus(0);
    }

    if (type === 'yanagi') {
      setConsecutiveYanagi(c => c + 1);
    } else {
      setConsecutiveYanagi(0);
    }

    setUsageCounts(prev => ({ ...prev, [type]: (prev[type] ?? 0) + 1 }));

    setAudienceMeter(prev => {
      const gain = (timingScore / 100) * 5 + 1;
      const newVal = Math.min(100, prev + gain);
      if (newVal >= 95 && prev < 95) audio.playCrowd(1.0);
      else if (newVal >= 70 && prev < 70) audio.playCrowd(0.5);
      return newVal;
    });

    setGameState(prev => ({
      ...prev,
      totalLaunches: prev.totalLaunches + 1,
      dailyChallengeProgress: prev.dailyChallengeProgress +
        (DAILY_CHALLENGES[prev.dailyChallengeId].type == null ||
         DAILY_CHALLENGES[prev.dailyChallengeId].type === type ? 1 : 0),
    }));
  }, [audio, gameStartTime]);

  // 観客メーターの自然減衰
  useEffect(() => {
    if (screen !== 'game') return;
    const decay = setInterval(() => {
      setAudienceMeter(prev => Math.max(0, prev - 0.2));
    }, 500);
    return () => clearInterval(decay);
  }, [screen]);

  const autoLaunch = useCallback((): FireworkType => {
    const types: FireworkType[] = ['kiku', 'botan', 'yanagi', 'yashi', 'kanmuriKiku', 'saishiki'];
    return types[Math.floor(Math.random() * types.length)];
  }, []);

  const currentFest = FESTIVALS[gameState.currentFestival];

  if (screen === 'codex') {
    return (
      <div className="relative w-full h-dvh bg-[#05000a] overflow-hidden">
        <Codex
          unlockedTypes={gameState.unlockedTypes}
          usageCounts={usageCounts}
          onClose={() => setScreen('title')}
        />
      </div>
    );
  }

  if (screen === 'achievements') {
    return (
      <div className="relative w-full h-dvh bg-[#05000a] overflow-hidden">
        <AchievementsScreen
          achievements={gameState.achievements}
          onClose={() => setScreen('title')}
        />
      </div>
    );
  }

  if (screen === 'title') {
    return (
      <div className="w-full h-dvh overflow-hidden">
        <TitleScreen
          onPlay={() => {
            const nextFest = [0, 1, 2, 3].find(i => !gameState.completedFestivals.has(i)) ?? 0;
            setGameState(prev => ({ ...prev, currentFestival: nextFest }));
            setScreen('intro');
          }}
          onCodex={() => setScreen('codex')}
          onAchievements={() => setScreen('achievements')}
          totalLaunches={gameState.totalLaunches}
          completedFestivals={gameState.completedFestivals}
        />
      </div>
    );
  }

  if (screen === 'intro') {
    return (
      <div className="w-full h-dvh overflow-hidden">
        <FestivalIntro
          festivalId={gameState.currentFestival}
          onStart={() => startFestival(gameState.currentFestival)}
        />
      </div>
    );
  }

  if (screen === 'result') {
    const nextFestival = gameState.currentFestival + 1;
    return (
      <div className="w-full h-dvh overflow-hidden">
        <ResultScreen
          festivalId={gameState.currentFestival}
          totalScore={gameState.score}
          breakdown={gameState.currentSessionScore}
          newAchievements={gameState.newAchievements}
          hasNextFestival={nextFestival < FESTIVALS.length}
          onReplay={() => setScreen('intro')}
          onNext={() => {
            if (nextFestival < FESTIVALS.length) {
              setGameState(prev => ({ ...prev, currentFestival: nextFestival }));
              setScreen('intro');
            } else {
              setScreen('title');
            }
          }}
          onTitle={() => setScreen('title')}
        />
      </div>
    );
  }

  // ゲーム画面
  const unlockedList = Array.from(gameState.unlockedTypes) as FireworkType[];

  return (
    <div
      className="relative w-full h-dvh overflow-hidden"
      style={{ background: currentFest.bgColor }}
    >
      <FireworksCanvas
        ref={canvasRef}
        selectedType={selectedType}
        festivalTheme={currentFest.bgTheme}
        isPlaying={true}
        onLaunch={handleLaunch}
        bgColor={currentFest.bgColor}
      />
      <HUD
        festival={gameState.currentFestival}
        score={score}
        combo={combo}
        audienceMeter={audienceMeter}
        timeLeft={timeLeft}
        selectedType={selectedType}
        unlockedTypes={unlockedList}
        dailyChallengeId={gameState.dailyChallengeId}
        dailyChallengeProgress={gameState.dailyChallengeProgress}
        onSelectType={setSelectedType}
        newAchievements={newAchievementNames}
      />
    </div>
  );
}
