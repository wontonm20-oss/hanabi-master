import type { FireworkType } from './fireworks';
import type { Achievement, AchievementId } from './achievements';
import { ACHIEVEMENTS } from './achievements';

export type Screen = 'title' | 'stageSelect' | 'intro' | 'game' | 'result';

export interface Festival {
  id: number;
  nameJa: string;
  nameEn: string;
  location: string;
  description: string;
  duration: number; // seconds
  unlockTypes: FireworkType[];
  bgColor: string;
  accentColor: string;
  bgTheme: 'local' | 'sumida' | 'nagaoka' | 'daichou';
}

export const FESTIVALS: Festival[] = [
  {
    id: 0,
    nameJa: '地元の夏祭り',
    nameEn: 'Local Summer Festival',
    location: '商店街・神社境内',
    description: '故郷の小さな夏祭り。菊・牡丹・柳の3種で観客を喜ばせよう。',
    duration: 90,
    unlockTypes: ['kiku', 'botan', 'yanagi'],
    bgColor: '#0a0015',
    accentColor: '#FF6B35',
    bgTheme: 'local',
  },
  {
    id: 1,
    nameJa: '隅田川花火大会',
    nameEn: 'Sumida River Fireworks',
    location: '東京・隅田川',
    description: '江戸時代から続く伝統の大会。新たに椰子・冠菊・蜘蛛が解放される。',
    duration: 120,
    unlockTypes: ['yashi', 'kanmuriKiku', 'kumo'],
    bgColor: '#00001a',
    accentColor: '#4169E1',
    bgTheme: 'sumida',
  },
  {
    id: 2,
    nameJa: '長岡花火',
    nameEn: 'Nagaoka Fireworks',
    location: '新潟・長岡',
    description: '復興への祈りを込めた花火。型物・千輪という高難度の花火が解放される。',
    duration: 150,
    unlockTypes: ['katamono', 'senrin'],
    bgColor: '#000a1a',
    accentColor: '#C0392B',
    bgTheme: 'nagaoka',
  },
  {
    id: 3,
    nameJa: '大曲全国花火競技大会',
    nameEn: 'Daichou National Competition',
    location: '秋田・大曲',
    description: '日本最高峰の花火競技会。彩色・昇曲導を駆使して審査員を魅了せよ。',
    duration: 180,
    unlockTypes: ['saishiki', 'noboriKyokudou'],
    bgColor: '#05000a',
    accentColor: '#FFD700',
    bgTheme: 'daichou',
  },
];

export const DAILY_CHALLENGES = [
  { id: 0, description: '柳で30秒間雨を降らせろ', type: 'yanagi' as FireworkType, target: 15, unit: '回' },
  { id: 1, description: '3色のみで100発打ち上げろ', type: null, target: 100, unit: '発' },
  { id: 2, description: '観客メーターを3回MAXにせよ', type: null, target: 3, unit: '回' },
  { id: 3, description: '10コンボを2回達成せよ', type: null, target: 2, unit: '回' },
  { id: 4, description: '菊と牡丹を交互に50発', type: null, target: 50, unit: '発' },
];

export interface GameState {
  // 進行
  currentFestival: number;
  completedFestivals: Set<number>;
  unlockedTypes: Set<FireworkType>;
  screen: Screen;
  selectedType: FireworkType;

  // スコア
  score: number;
  highScores: number[];
  totalLaunches: number;

  // ゲームプレイ
  audienceMeter: number; // 0-100
  combo: number;
  consecutiveTimingBonus: number;
  consecutiveYanagi: number;
  currentSessionTypes: Set<FireworkType>;
  currentSessionScore: {
    timing: number;
    diversity: number;
    harmony: number;
    audience: number;
  };

  // 実績
  achievements: Record<string, Achievement>;
  newAchievements: AchievementId[];

  // デイリーチャレンジ
  dailyChallengeId: number;
  dailyChallengeProgress: number;
  dailyStreak: number;
  lastPlayDate: string;
}

function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function defaultState(): GameState {
  const dailyChallengeId = new Date().getDate() % DAILY_CHALLENGES.length;
  return {
    currentFestival: 0,
    completedFestivals: new Set(),
    unlockedTypes: new Set(['kiku', 'botan', 'yanagi']),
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
    dailyChallengeId,
    dailyChallengeProgress: 0,
    dailyStreak: 0,
    lastPlayDate: '',
  };
}

interface SerializedState {
  currentFestival: number;
  completedFestivals: number[];
  unlockedTypes: string[];
  totalLaunches: number;
  highScores: number[];
  achievements: Record<string, Achievement>;
  dailyStreak: number;
  lastPlayDate: string;
  dailyChallengeProgress: number;
  dailyChallengeId: number;
}

export function loadGameState(): GameState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = localStorage.getItem('hanabi-master-state');
    if (!raw) return defaultState();
    const saved: SerializedState = JSON.parse(raw);
    const state = defaultState();
    state.currentFestival = saved.currentFestival ?? 0;
    state.completedFestivals = new Set(saved.completedFestivals ?? []);
    state.unlockedTypes = new Set((saved.unlockedTypes ?? ['kiku', 'botan', 'yanagi']) as FireworkType[]);
    state.totalLaunches = saved.totalLaunches ?? 0;
    state.highScores = saved.highScores ?? [];
    state.achievements = { ...ACHIEVEMENTS, ...(saved.achievements ?? {}) };
    state.dailyStreak = saved.dailyStreak ?? 0;
    state.lastPlayDate = saved.lastPlayDate ?? '';
    // デイリーチャレンジは日付でリセット
    const today = todayStr();
    if (saved.lastPlayDate === today) {
      state.dailyChallengeProgress = saved.dailyChallengeProgress ?? 0;
      state.dailyChallengeId = saved.dailyChallengeId ?? state.dailyChallengeId;
    }
    // ストリーク更新
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (saved.lastPlayDate === yesterday) {
      // ストリーク継続
    } else if (saved.lastPlayDate !== today && saved.lastPlayDate) {
      state.dailyStreak = 0;
    }
    return state;
  } catch {
    return defaultState();
  }
}

export function saveGameState(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized: SerializedState = {
      currentFestival: state.currentFestival,
      completedFestivals: Array.from(state.completedFestivals),
      unlockedTypes: Array.from(state.unlockedTypes),
      totalLaunches: state.totalLaunches,
      highScores: state.highScores,
      achievements: state.achievements,
      dailyStreak: state.dailyStreak,
      lastPlayDate: todayStr(),
      dailyChallengeProgress: state.dailyChallengeProgress,
      dailyChallengeId: state.dailyChallengeId,
    };
    localStorage.setItem('hanabi-master-state', JSON.stringify(serialized));
  } catch {
    // ignore
  }
}

// BPM 120 → 500ms ビート
export const BPM = 120;
export const BEAT_INTERVAL = 60000 / BPM; // ms

export function getTimingScore(launchTime: number, startTime: number): number {
  const elapsed = launchTime - startTime;
  const phase = elapsed % BEAT_INTERVAL;
  const deviation = Math.min(phase, BEAT_INTERVAL - phase);
  if (deviation < 50) return 100;
  if (deviation < 100) return 80;
  if (deviation < 150) return 60;
  if (deviation < 250) return 40;
  return 20;
}

export function getDiversityScore(recentTypes: FireworkType[]): number {
  const unique = new Set(recentTypes.slice(-10)).size;
  return Math.min(100, unique * 15);
}

export function getHarmonyScore(recentColors: string[]): number {
  if (recentColors.length < 2) return 50;
  // 簡易: 色相の多様性でスコア
  const colors = recentColors.slice(-6);
  const hues = colors.map(c => {
    const r = parseInt(c.slice(1, 3), 16) / 255;
    const g = parseInt(c.slice(3, 5), 16) / 255;
    const b = parseInt(c.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    if (d === 0) return 0;
    if (max === r) return ((g - b) / d) % 6;
    if (max === g) return (b - r) / d + 2;
    return (r - g) / d + 4;
  }).map(h => h * 60);

  // 補色ペアが多いほど高スコア
  let score = 50;
  for (let i = 0; i < hues.length; i++) {
    for (let j = i + 1; j < hues.length; j++) {
      const diff = Math.abs(hues[i] - hues[j]) % 360;
      if (diff > 150 && diff < 210) score += 10; // 補色
      else if (diff > 60 && diff < 120) score += 5; // 類似色
    }
  }
  return Math.min(100, score);
}
