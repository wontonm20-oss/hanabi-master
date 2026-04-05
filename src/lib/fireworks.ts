// 花火の型定義と物理計算

export type FireworkType =
  | 'kiku'        // 菊
  | 'botan'       // 牡丹
  | 'yanagi'      // 柳
  | 'yashi'       // 椰子
  | 'kanmuriKiku' // 冠菊
  | 'kumo'        // 蜘蛛
  | 'katamono'    // 型物
  | 'senrin'      // 千輪
  | 'saishiki'    // 彩色
  | 'noboriKyokudou'; // 昇曲導

export interface FireworkInfo {
  type: FireworkType;
  nameJa: string;
  nameEn: string;
  description: string;
  unlockLevel: number;
  color: string[];
  particleCount: number;
  radius: number;
}

export const FIREWORK_INFO: Record<FireworkType, FireworkInfo> = {
  kiku: {
    type: 'kiku',
    nameJa: '菊',
    nameEn: 'Chrysanthemum',
    description: '星がまばゆく広がる最も基本的な花火。日本花火の象徴。',
    unlockLevel: 0,
    color: ['#FFD700', '#FFA500', '#FF8C00'],
    particleCount: 120,
    radius: 160,
  },
  botan: {
    type: 'botan',
    nameJa: '牡丹',
    nameEn: 'Peony',
    description: '密度の高い球状に広がる華やかな花火。色彩が豊か。',
    unlockLevel: 0,
    color: ['#FF69B4', '#FF1493', '#C71585'],
    particleCount: 160,
    radius: 180,
  },
  yanagi: {
    type: 'yanagi',
    nameJa: '柳',
    nameEn: 'Willow',
    description: '長い尾を引いて滝のように落ちる、繊細で美しい花火。',
    unlockLevel: 0,
    color: ['#98FB98', '#7CFC00', '#90EE90'],
    particleCount: 80,
    radius: 200,
  },
  yashi: {
    type: 'yashi',
    nameJa: '椰子',
    nameEn: 'Palm Tree',
    description: 'ヤシの木のように広がる独特のシルエットが印象的。',
    unlockLevel: 1,
    color: ['#FFE4B5', '#FFDAB9', '#F4A460'],
    particleCount: 60,
    radius: 220,
  },
  kanmuriKiku: {
    type: 'kanmuriKiku',
    nameJa: '冠菊',
    nameEn: 'Crown Chrysanthemum',
    description: '菊の上に別の模様が咲く二段構えの豪華な花火。',
    unlockLevel: 1,
    color: ['#FFD700', '#FF4500', '#FF6347'],
    particleCount: 200,
    radius: 190,
  },
  kumo: {
    type: 'kumo',
    nameJa: '蜘蛛',
    nameEn: 'Spider',
    description: '不規則に伸びる線が蜘蛛の巣のような幻想的な模様を描く。',
    unlockLevel: 1,
    color: ['#E0E0FF', '#B0C4DE', '#87CEEB'],
    particleCount: 40,
    radius: 240,
  },
  katamono: {
    type: 'katamono',
    nameJa: '型物',
    nameEn: 'Shape',
    description: '星形やハート形など、特定の形を描く職人技の花火。',
    unlockLevel: 2,
    color: ['#FF0000', '#FF69B4', '#FFD700'],
    particleCount: 100,
    radius: 170,
  },
  senrin: {
    type: 'senrin',
    nameJa: '千輪',
    nameEn: 'Thousand Rings',
    description: '無数の小さな輪が重なり合う、繊細で幻想的な花火。',
    unlockLevel: 2,
    color: ['#00CED1', '#20B2AA', '#48D1CC'],
    particleCount: 300,
    radius: 210,
  },
  saishiki: {
    type: 'saishiki',
    nameJa: '彩色',
    nameEn: 'Multicolor',
    description: '複数の色が変化しながら咲く最高級の花火。大曲の名物。',
    unlockLevel: 3,
    color: ['#FF0000', '#FF7700', '#FFFF00', '#00FF00', '#0000FF', '#8B00FF'],
    particleCount: 240,
    radius: 250,
  },
  noboriKyokudou: {
    type: 'noboriKyokudou',
    nameJa: '昇曲導',
    nameEn: 'Rising Serpentine',
    description: '曲がりながら昇る導火線が美しい軌跡を残す特殊な花火。',
    unlockLevel: 3,
    color: ['#7B68EE', '#9370DB', '#BA55D3'],
    particleCount: 50,
    radius: 180,
  },
};

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
  life: number;
  maxLife: number;
  trail: { x: number; y: number; alpha: number }[];
  hasTrail: boolean;
  gravity: number;
  drag: number;
  sparkle: boolean;
  glitter: boolean;
}

export interface FireworkShell {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  type: FireworkType;
  exploded: boolean;
  particles: Particle[];
  launchTime: number;
  trailParticles: { x: number; y: number; alpha: number; size: number }[];
  swipeAngle?: number;
}

let particleIdCounter = 0;

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickColor(colors: string[]): string {
  return colors[Math.floor(Math.random() * colors.length)];
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : { r: 255, g: 215, b: 0 };
}

export function colorWithAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function generateParticles(
  x: number,
  y: number,
  type: FireworkType,
  swipeAngle?: number
): Particle[] {
  const info = FIREWORK_INFO[type];
  const particles: Particle[] = [];
  const count = info.particleCount;
  const radius = info.radius;

  switch (type) {
    case 'kiku': {
      // 菊: 均等に広がる球形、長い尾
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const speed = randomBetween(2, radius / 40);
        const color = pickColor(info.color);
        particles.push({
          id: particleIdCounter++,
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          alpha: 1,
          size: randomBetween(2, 4),
          life: 1,
          maxLife: randomBetween(60, 100),
          trail: [],
          hasTrail: true,
          gravity: 0.04,
          drag: 0.97,
          sparkle: true,
          glitter: false,
        });
      }
      break;
    }
    case 'botan': {
      // 牡丹: 密度高い球形、短い尾
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = randomBetween(1, radius / 35) * (0.8 + Math.random() * 0.4);
        const color = pickColor(info.color);
        particles.push({
          id: particleIdCounter++,
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          alpha: 1,
          size: randomBetween(3, 6),
          life: 1,
          maxLife: randomBetween(50, 80),
          trail: [],
          hasTrail: false,
          gravity: 0.06,
          drag: 0.96,
          sparkle: false,
          glitter: true,
        });
      }
      break;
    }
    case 'yanagi': {
      // 柳: 上方向に飛び出し、重力で垂れ下がる
      for (let i = 0; i < count; i++) {
        const angle = randomBetween(-Math.PI / 3, -Math.PI * 2 / 3) + (Math.random() - 0.5) * 1.2;
        const speed = randomBetween(1, radius / 30);
        const color = pickColor(info.color);
        particles.push({
          id: particleIdCounter++,
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          alpha: 1,
          size: randomBetween(1.5, 3),
          life: 1,
          maxLife: randomBetween(100, 160),
          trail: [],
          hasTrail: true,
          gravity: 0.08,
          drag: 0.995,
          sparkle: true,
          glitter: false,
        });
      }
      break;
    }
    case 'yashi': {
      // 椰子: 太い幹から枝が広がる
      for (let i = 0; i < count; i++) {
        const branchAngle = (i / count) * Math.PI * 2;
        const speed = randomBetween(2, radius / 30);
        const color = pickColor(info.color);
        // 太い粒子
        const thick = i % 3 === 0;
        particles.push({
          id: particleIdCounter++,
          x, y,
          vx: Math.cos(branchAngle) * speed,
          vy: Math.sin(branchAngle) * speed - randomBetween(1, 3),
          color,
          alpha: 1,
          size: thick ? randomBetween(3, 6) : randomBetween(1.5, 3),
          life: 1,
          maxLife: randomBetween(80, 130),
          trail: [],
          hasTrail: thick,
          gravity: 0.12,
          drag: 0.985,
          sparkle: false,
          glitter: true,
        });
      }
      break;
    }
    case 'kanmuriKiku': {
      // 冠菊: 外輪 + 内輪の二層
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const isOuter = i < count * 0.6;
        const speed = isOuter ? randomBetween(3, radius / 35) : randomBetween(1, radius / 60);
        const colorSet = isOuter ? [info.color[0], info.color[1]] : [info.color[2]];
        const color = pickColor(colorSet);
        particles.push({
          id: particleIdCounter++,
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          alpha: 1,
          size: isOuter ? randomBetween(2, 4) : randomBetween(3, 6),
          life: 1,
          maxLife: randomBetween(70, 110),
          trail: [],
          hasTrail: isOuter,
          gravity: isOuter ? 0.05 : 0.02,
          drag: 0.97,
          sparkle: true,
          glitter: !isOuter,
        });
      }
      break;
    }
    case 'kumo': {
      // 蜘蛛: 少数の長い足
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const speed = randomBetween(3, radius / 20);
        const color = pickColor(info.color);
        // 各足から分枝
        for (let j = 0; j < 3; j++) {
          const branchAngle = angle + randomBetween(-0.3, 0.3);
          particles.push({
            id: particleIdCounter++,
            x, y,
            vx: Math.cos(branchAngle) * speed * (1 - j * 0.2),
            vy: Math.sin(branchAngle) * speed * (1 - j * 0.2),
            color,
            alpha: 1,
            size: randomBetween(1, 2.5),
            life: 1,
            maxLife: randomBetween(80, 140),
            trail: [],
            hasTrail: true,
            gravity: 0.03,
            drag: 0.99,
            sparkle: false,
            glitter: false,
          });
        }
      }
      break;
    }
    case 'katamono': {
      // 型物: ハート形
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        // ハート曲線
        const heartX = 16 * Math.pow(Math.sin(t), 3);
        const heartY = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const scale = radius / 300;
        const speed = Math.sqrt(heartX * heartX + heartY * heartY) * scale * 0.3;
        const angle = Math.atan2(heartY, heartX);
        const color = pickColor(info.color);
        particles.push({
          id: particleIdCounter++,
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          alpha: 1,
          size: randomBetween(2, 4),
          life: 1,
          maxLife: randomBetween(60, 90),
          trail: [],
          hasTrail: false,
          gravity: 0.04,
          drag: 0.975,
          sparkle: true,
          glitter: false,
        });
      }
      break;
    }
    case 'senrin': {
      // 千輪: 小さい菊が多数
      const ringCount = 8;
      const perRing = Math.floor(count / ringCount);
      for (let r = 0; r < ringCount; r++) {
        const ringRadius = randomBetween(0.3, 1.0);
        const color = pickColor(info.color);
        for (let i = 0; i < perRing; i++) {
          const angle = (i / perRing) * Math.PI * 2;
          const speed = randomBetween(1, radius / 50) * ringRadius;
          particles.push({
            id: particleIdCounter++,
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color,
            alpha: 1,
            size: randomBetween(1, 2.5),
            life: 1,
            maxLife: randomBetween(50, 80),
            trail: [],
            hasTrail: false,
            gravity: 0.05,
            drag: 0.97,
            sparkle: true,
            glitter: true,
          });
        }
      }
      break;
    }
    case 'saishiki': {
      // 彩色: 色変化する菊
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const speed = randomBetween(2, radius / 38);
        const colorIdx = Math.floor((i / count) * info.color.length);
        const color = info.color[colorIdx];
        particles.push({
          id: particleIdCounter++,
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          alpha: 1,
          size: randomBetween(2, 5),
          life: 1,
          maxLife: randomBetween(80, 120),
          trail: [],
          hasTrail: true,
          gravity: 0.04,
          drag: 0.972,
          sparkle: true,
          glitter: true,
        });
      }
      break;
    }
    case 'noboriKyokudou': {
      // 昇曲導: スワイプ方向に向かって螺旋
      const baseAngle = swipeAngle ?? -Math.PI / 2;
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 4;
        const spiralR = (i / count) * radius / 40;
        const angle = baseAngle + Math.sin(t * 0.5) * 0.8;
        const speed = randomBetween(2, 5);
        const color = pickColor(info.color);
        particles.push({
          id: particleIdCounter++,
          x: x + Math.cos(t + Math.PI / 2) * spiralR * 5,
          y: y + Math.sin(t + Math.PI / 2) * spiralR * 5,
          vx: Math.cos(angle) * speed + Math.cos(t) * spiralR,
          vy: Math.sin(angle) * speed,
          color,
          alpha: 1,
          size: randomBetween(2, 4),
          life: 1,
          maxLife: randomBetween(80, 140),
          trail: [],
          hasTrail: true,
          gravity: 0.02,
          drag: 0.99,
          sparkle: true,
          glitter: false,
        });
      }
      break;
    }
  }

  return particles;
}

export function updateParticle(p: Particle): boolean {
  // 物理更新
  p.vy += p.gravity;
  p.vx *= p.drag;
  p.vy *= p.drag;
  p.x += p.vx;
  p.y += p.vy;
  p.life -= 1 / p.maxLife;

  if (p.hasTrail) {
    p.trail.push({ x: p.x, y: p.y, alpha: p.alpha * 0.5 });
    if (p.trail.length > 8) p.trail.shift();
  }

  p.alpha = Math.pow(p.life, 1.5);
  return p.life > 0;
}

let shellIdCounter = 0;

export function createShell(
  x: number,
  canvasHeight: number,
  type: FireworkType,
  targetY?: number,
  swipeAngle?: number
): FireworkShell {
  const ty = targetY ?? randomBetween(canvasHeight * 0.1, canvasHeight * 0.45);
  const dist = canvasHeight - ty;
  const launchSpeed = Math.sqrt(2 * 0.3 * dist) * 0.9;

  return {
    id: shellIdCounter++,
    x,
    y: canvasHeight,
    vx: 0,
    vy: -launchSpeed,
    targetY: ty,
    type,
    exploded: false,
    particles: [],
    launchTime: Date.now(),
    trailParticles: [],
    swipeAngle,
  };
}

export function updateShell(shell: FireworkShell): boolean {
  if (shell.exploded) {
    // パーティクル更新
    shell.particles = shell.particles.filter(updateParticle);
    return shell.particles.length > 0;
  }

  shell.vy += 0.3; // 重力
  shell.x += shell.vx;
  shell.y += shell.vy;

  // 導火線の軌跡
  shell.trailParticles.push({ x: shell.x, y: shell.y, alpha: 0.8, size: 2 });
  if (shell.trailParticles.length > 20) shell.trailParticles.shift();
  shell.trailParticles.forEach(t => { t.alpha *= 0.9; });

  // 頂点に達したら爆発
  if (shell.vy >= 0 || shell.y <= shell.targetY) {
    shell.exploded = true;
    shell.particles = generateParticles(shell.x, shell.y, shell.type, shell.swipeAngle);
  }

  return true;
}

