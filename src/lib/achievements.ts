import type { FireworkType } from './fireworks';

export interface Achievement {
  id: string;
  nameJa: string;
  nameEn: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
}

export type AchievementId =
  | 'first_launch'
  | 'launch_100'
  | 'rainbow_combo'
  | 'perfect_timing'
  | 'audience_max'
  | 'codex_complete'
  | 'daichou_winner'
  | 'night_owl'
  | 'combo_10'
  | 'all_types'
  | 'yanagi_rain'
  | 'three_colors'
  | 'simultaneous_3'
  | 'festival_1'
  | 'festival_2'
  | 'festival_3'
  | 'festival_4'
  | 'launch_1000'
  | 'perfect_harmony'
  | 'daily_7';

export const ACHIEVEMENTS: Record<AchievementId, Achievement> = {
  first_launch: {
    id: 'first_launch',
    nameJa: '初打ち上げ',
    nameEn: 'First Launch',
    description: '最初の花火を打ち上げた',
    icon: '🎆',
    unlocked: false,
  },
  launch_100: {
    id: 'launch_100',
    nameJa: '百連発',
    nameEn: 'Century Shot',
    description: '花火を100回打ち上げた',
    icon: '💯',
    unlocked: false,
  },
  rainbow_combo: {
    id: 'rainbow_combo',
    nameJa: '虹色コンボ',
    nameEn: 'Rainbow Combo',
    description: '5種類以上の花火を連続で打ち上げた',
    icon: '🌈',
    unlocked: false,
  },
  perfect_timing: {
    id: 'perfect_timing',
    nameJa: '完璧なタイミング',
    nameEn: 'Perfect Timing',
    description: '10回連続でタイミングボーナスを獲得した',
    icon: '⏱️',
    unlocked: false,
  },
  audience_max: {
    id: 'audience_max',
    nameJa: '観客熱狂',
    nameEn: 'Crowd Frenzy',
    description: '観客メーターを最大にした',
    icon: '🎊',
    unlocked: false,
  },
  codex_complete: {
    id: 'codex_complete',
    nameJa: '図鑑コンプリート',
    nameEn: 'Codex Master',
    description: '全10種の花火を打ち上げた',
    icon: '📖',
    unlocked: false,
  },
  daichou_winner: {
    id: 'daichou_winner',
    nameJa: '大曲優勝',
    nameEn: 'Daichou Champion',
    description: '大曲全国花火競技大会で優勝した',
    icon: '🏆',
    unlocked: false,
  },
  night_owl: {
    id: 'night_owl',
    nameJa: '夜の職人',
    nameEn: 'Night Craftsman',
    description: '深夜0時以降に花火を打ち上げた',
    icon: '🦉',
    unlocked: false,
  },
  combo_10: {
    id: 'combo_10',
    nameJa: '10コンボ',
    nameEn: '10 Combo',
    description: '10コンボを達成した',
    icon: '🔥',
    unlocked: false,
  },
  all_types: {
    id: 'all_types',
    nameJa: '花火博士',
    nameEn: 'Fireworks Expert',
    description: '全種類の花火を1プレイで打ち上げた',
    icon: '🎓',
    unlocked: false,
  },
  yanagi_rain: {
    id: 'yanagi_rain',
    nameJa: '柳の雨',
    nameEn: 'Willow Rain',
    description: '柳を20回連続で打ち上げた',
    icon: '🌿',
    unlocked: false,
  },
  three_colors: {
    id: 'three_colors',
    nameJa: '三色の調和',
    nameEn: 'Three-Color Harmony',
    description: '3色のみで100秒間遊んだ',
    icon: '🎨',
    unlocked: false,
  },
  simultaneous_3: {
    id: 'simultaneous_3',
    nameJa: '三連同時打ち',
    nameEn: 'Triple Simultaneous',
    description: '3発を同時に打ち上げた',
    icon: '✨',
    unlocked: false,
  },
  festival_1: {
    id: 'festival_1',
    nameJa: '地元の夏',
    nameEn: 'Local Summer',
    description: '地元の夏祭りをクリアした',
    icon: '🏮',
    unlocked: false,
  },
  festival_2: {
    id: 'festival_2',
    nameJa: '隅田川の夜',
    nameEn: 'Sumida Night',
    description: '隅田川花火大会をクリアした',
    icon: '🌊',
    unlocked: false,
  },
  festival_3: {
    id: 'festival_3',
    nameJa: '長岡の誇り',
    nameEn: 'Nagaoka Pride',
    description: '長岡花火をクリアした',
    icon: '⛩️',
    unlocked: false,
  },
  festival_4: {
    id: 'festival_4',
    nameJa: '大曲の伝説',
    nameEn: 'Daichou Legend',
    description: '大曲全国花火競技大会をクリアした',
    icon: '👑',
    unlocked: false,
  },
  launch_1000: {
    id: 'launch_1000',
    nameJa: '千発の煙',
    nameEn: 'Thousand Shots',
    description: '累計1000発の花火を打ち上げた',
    icon: '💨',
    unlocked: false,
  },
  perfect_harmony: {
    id: 'perfect_harmony',
    nameJa: '完璧な調和',
    nameEn: 'Perfect Harmony',
    description: '調和スコア100点を獲得した',
    icon: '🎵',
    unlocked: false,
  },
  daily_7: {
    id: 'daily_7',
    nameJa: '7日連続',
    nameEn: '7-Day Streak',
    description: '7日連続でデイリーチャレンジをクリアした',
    icon: '📅',
    unlocked: false,
  },
};

export function checkAchievements(params: {
  totalLaunches: number;
  currentCombo: number;
  consecutiveTimingBonus: number;
  audienceMeter: number;
  unlockedTypes: Set<FireworkType>;
  currentSessionTypes: Set<FireworkType>;
  currentFestival: number;
  completedFestivals: Set<number>;
  consecutiveYanagi: number;
  dailyStreak: number;
  currentAchievements: Record<string, Achievement>;
}): AchievementId[] {
  const newly: AchievementId[] = [];

  const check = (id: AchievementId, condition: boolean) => {
    if (condition && !params.currentAchievements[id]?.unlocked) {
      newly.push(id);
    }
  };

  check('first_launch', params.totalLaunches >= 1);
  check('launch_100', params.totalLaunches >= 100);
  check('launch_1000', params.totalLaunches >= 1000);
  check('combo_10', params.currentCombo >= 10);
  check('perfect_timing', params.consecutiveTimingBonus >= 10);
  check('audience_max', params.audienceMeter >= 100);
  check('codex_complete', params.unlockedTypes.size >= 10);
  check('all_types', params.currentSessionTypes.size >= 10);
  check('rainbow_combo', params.currentSessionTypes.size >= 5 && params.currentCombo >= 5);
  check('yanagi_rain', params.consecutiveYanagi >= 20);
  check('festival_1', params.completedFestivals.has(0));
  check('festival_2', params.completedFestivals.has(1));
  check('festival_3', params.completedFestivals.has(2));
  check('festival_4', params.completedFestivals.has(3));
  check('daichou_winner', params.completedFestivals.has(3));
  check('night_owl', new Date().getHours() === 0 || new Date().getHours() <= 4);
  check('daily_7', params.dailyStreak >= 7);

  return newly;
}
