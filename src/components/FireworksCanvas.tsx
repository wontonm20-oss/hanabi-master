'use client';

import React, { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import type { FireworkShell } from '@/lib/fireworks';
import {
  FireworkType,
  createShell,
  updateShell,
  colorWithAlpha,
} from '@/lib/fireworks';

interface Props {
  selectedType: FireworkType;
  festivalTheme: 'local' | 'sumida' | 'nagaoka' | 'daichou';
  isPlaying: boolean;
  onLaunch: (x: number, y: number, type: FireworkType) => void;
  onAutoLaunch?: () => FireworkType;
  bgColor: string;
}

export interface FireworksCanvasHandle {
  launchAt: (x: number, y: number, type: FireworkType, targetY?: number, swipeAngle?: number) => void;
  clearAll: () => void;
}

const FireworksCanvas = forwardRef<FireworksCanvasHandle, Props>(
  ({ selectedType, festivalTheme, isPlaying, onLaunch, onAutoLaunch, bgColor }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const shellsRef = useRef<FireworkShell[]>([]);
    const animFrameRef = useRef<number>(0);
    const starsRef = useRef<{ x: number; y: number; size: number; alpha: number; twinkle: number }[]>([]);
    const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
    const chargeRef = useRef<{ x: number; y: number; charge: number; active: boolean }>({ x: 0, y: 0, charge: 0, active: false });
    const autoLaunchTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useImperativeHandle(ref, () => ({
      launchAt(x, y, type, targetY, swipeAngle) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const shell = createShell(x, canvas.height, type, targetY, swipeAngle);
        shellsRef.current.push(shell);
      },
      clearAll() {
        shellsRef.current = [];
      },
    }));

    // 星を初期化
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      starsRef.current = Array.from({ length: 150 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.7,
        size: Math.random() * 1.5 + 0.3,
        alpha: Math.random() * 0.5 + 0.5,
        twinkle: Math.random() * Math.PI * 2,
      }));
    }, []);

    // 背景描画
    const drawBackground = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, frame: number) => {
      // 空グラデーション
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      switch (festivalTheme) {
        case 'sumida':
          sky.addColorStop(0, '#00001a');
          sky.addColorStop(0.6, '#000530');
          sky.addColorStop(1, '#0a0520');
          break;
        case 'nagaoka':
          sky.addColorStop(0, '#000a1a');
          sky.addColorStop(0.6, '#001020');
          sky.addColorStop(1, '#050a15');
          break;
        case 'daichou':
          sky.addColorStop(0, '#05000a');
          sky.addColorStop(0.6, '#0a0015');
          sky.addColorStop(1, '#100020');
          break;
        default:
          sky.addColorStop(0, '#0a0015');
          sky.addColorStop(0.6, '#100025');
          sky.addColorStop(1, '#0f0020');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 星
      starsRef.current.forEach(star => {
        star.twinkle += 0.02;
        const a = star.alpha * (0.7 + 0.3 * Math.sin(star.twinkle));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,240,${a})`;
        ctx.fill();
      });

      // 月
      ctx.beginPath();
      ctx.arc(w * 0.85, h * 0.08, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,248,200,0.9)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w * 0.87, h * 0.07, 18, 0, Math.PI * 2);
      ctx.fillStyle = festivalTheme === 'nagaoka' ? '#000a1a' : (festivalTheme === 'sumida' ? '#00001a' : '#05000a');
      ctx.fill();

      // 地平線のシルエット
      drawSilhouette(ctx, w, h, festivalTheme);

      // 川面の反射（隅田川・長岡）
      if (festivalTheme === 'sumida' || festivalTheme === 'nagaoka') {
        const waterY = h * 0.82;
        const water = ctx.createLinearGradient(0, waterY, 0, h);
        water.addColorStop(0, 'rgba(0,5,30,0.8)');
        water.addColorStop(1, 'rgba(0,0,10,0.95)');
        ctx.fillStyle = water;
        ctx.fillRect(0, waterY, w, h - waterY);
        // さざ波
        for (let i = 0; i < 6; i++) {
          const y = waterY + (h - waterY) * (i / 6);
          ctx.beginPath();
          ctx.moveTo(0, y);
          for (let x = 0; x < w; x += 20) {
            ctx.lineTo(x, y + Math.sin((x + frame * 0.5) * 0.05) * 2);
          }
          ctx.strokeStyle = `rgba(40,60,120,${0.1 + i * 0.02})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }, [festivalTheme]);

    function drawSilhouette(ctx: CanvasRenderingContext2D, w: number, h: number, theme: string) {
      const groundY = h * 0.82;
      ctx.fillStyle = 'rgba(0,0,0,0.9)';

      if (theme === 'sumida') {
        // 東京タワー
        ctx.beginPath();
        const tx = w * 0.15;
        ctx.moveTo(tx, groundY);
        ctx.lineTo(tx - 20, groundY);
        ctx.lineTo(tx - 8, groundY - 80);
        ctx.lineTo(tx - 5, groundY - 120);
        ctx.lineTo(tx, groundY - 150);
        ctx.lineTo(tx + 5, groundY - 120);
        ctx.lineTo(tx + 8, groundY - 80);
        ctx.lineTo(tx + 20, groundY);
        ctx.fill();
        // ビル群
        const buildings = [
          { x: w * 0.05, w: 50, h: 60 },
          { x: w * 0.22, w: 60, h: 80 },
          { x: w * 0.35, w: 45, h: 55 },
          { x: w * 0.5, w: 70, h: 70 },
          { x: w * 0.65, w: 40, h: 50 },
          { x: w * 0.75, w: 55, h: 65 },
          { x: w * 0.88, w: 65, h: 75 },
        ];
        buildings.forEach(b => {
          ctx.fillRect(b.x, groundY - b.h, b.w, b.h);
        });
      } else if (theme === 'local') {
        // 神社の鳥居
        const toriiX = w * 0.5;
        ctx.strokeStyle = 'rgba(0,0,0,0.95)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(toriiX - 60, groundY);
        ctx.lineTo(toriiX - 60, groundY - 90);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(toriiX + 60, groundY);
        ctx.lineTo(toriiX + 60, groundY - 90);
        ctx.stroke();
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(toriiX - 75, groundY - 80);
        ctx.lineTo(toriiX + 75, groundY - 80);
        ctx.stroke();
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(toriiX - 65, groundY - 60);
        ctx.lineTo(toriiX + 65, groundY - 60);
        ctx.stroke();
        // 提灯
        for (let i = -3; i <= 3; i++) {
          const lx = w * 0.5 + i * 80;
          ctx.beginPath();
          ctx.ellipse(lx, groundY - 30, 10, 15, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(200,30,0,0.7)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.5)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      } else if (theme === 'nagaoka') {
        // 山と橋
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.bezierCurveTo(w * 0.2, groundY - 100, w * 0.35, groundY - 60, w * 0.5, groundY - 80);
        ctx.bezierCurveTo(w * 0.65, groundY - 100, w * 0.8, groundY - 50, w, groundY - 40);
        ctx.lineTo(w, groundY);
        ctx.closePath();
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.fill();
        // 橋
        ctx.fillStyle = 'rgba(20,20,30,0.9)';
        ctx.fillRect(w * 0.3, groundY - 15, w * 0.4, 8);
        for (let i = 0; i < 8; i++) {
          ctx.fillRect(w * 0.3 + i * (w * 0.05), groundY - 40, 4, 25);
        }
      } else {
        // 大曲: 大仙市の山並み
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        for (let i = 0; i <= 10; i++) {
          const xi = (i / 10) * w;
          const yi = groundY - 30 - Math.sin(i * 0.8) * 50 - Math.sin(i * 1.5) * 30;
          ctx.lineTo(xi, yi);
        }
        ctx.lineTo(w, groundY);
        ctx.closePath();
        ctx.fillStyle = 'rgba(0,0,0,0.9)';
        ctx.fill();
      }

      // 地面
      ctx.fillStyle = 'rgba(0,0,0,0.95)';
      ctx.fillRect(0, groundY, w, h - groundY);
    }

    // メインレンダリングループ
    const frameRef = useRef(0);
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize = () => {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        // 星を再初期化
        starsRef.current = Array.from({ length: 150 }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height * 0.7,
          size: Math.random() * 1.5 + 0.3,
          alpha: Math.random() * 0.5 + 0.5,
          twinkle: Math.random() * Math.PI * 2,
        }));
      };
      resize();
      window.addEventListener('resize', resize);

      const animate = () => {
        frameRef.current++;
        const w = canvas.width;
        const h = canvas.height;

        drawBackground(ctx, w, h, frameRef.current);

        // シェル更新・描画
        shellsRef.current = shellsRef.current.filter(shell => {
          const alive = updateShell(shell);
          if (!alive) return false;

          if (!shell.exploded) {
            // 導火線の軌跡
            shell.trailParticles.forEach(t => {
              ctx.beginPath();
              ctx.arc(t.x, t.y, t.size, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255,200,100,${t.alpha})`;
              ctx.fill();
            });
            // 先頭
            ctx.beginPath();
            ctx.arc(shell.x, shell.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,220,150,0.9)';
            ctx.fill();
          } else {
            // パーティクル描画
            shell.particles.forEach(p => {
              // トレイル
              if (p.hasTrail && p.trail.length > 1) {
                ctx.beginPath();
                ctx.moveTo(p.trail[0].x, p.trail[0].y);
                for (let i = 1; i < p.trail.length; i++) {
                  ctx.lineTo(p.trail[i].x, p.trail[i].y);
                }
                ctx.strokeStyle = colorWithAlpha(p.color, p.alpha * 0.4);
                ctx.lineWidth = p.size * 0.5;
                ctx.stroke();
              }

              // メイン粒子
              if (p.sparkle && Math.random() > 0.5) {
                // スパークル効果
                const s = p.size * (1 + Math.random());
                ctx.beginPath();
                ctx.arc(p.x, p.y, s, 0, Math.PI * 2);
                ctx.fillStyle = colorWithAlpha('#FFFFFF', p.alpha * 0.6);
                ctx.fill();
              }

              if (p.glitter) {
                // グリッター: 小さな輝き
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(Math.random() * Math.PI);
                ctx.fillStyle = colorWithAlpha(p.color, p.alpha);
                ctx.fillRect(-p.size / 2, -p.size * 2, p.size, p.size * 4);
                ctx.restore();
              } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = colorWithAlpha(p.color, p.alpha);
                ctx.fill();
              }

              // グロー効果
              if (p.alpha > 0.5) {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
                ctx.fillStyle = colorWithAlpha(p.color, p.alpha * 0.08);
                ctx.fill();
              }
            });
          }
          return true;
        });

        // チャージエフェクト
        if (chargeRef.current.active) {
          const charge = Math.min(chargeRef.current.charge / 60, 1);
          ctx.beginPath();
          ctx.arc(chargeRef.current.x, chargeRef.current.y, charge * 30, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255,200,100,${charge * 0.8})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          // 内部光
          ctx.beginPath();
          ctx.arc(chargeRef.current.x, chargeRef.current.y, charge * 15, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,200,50,${charge * 0.3})`;
          ctx.fill();
        }

        animFrameRef.current = requestAnimationFrame(animate);
      };

      animFrameRef.current = requestAnimationFrame(animate);

      return () => {
        cancelAnimationFrame(animFrameRef.current);
        window.removeEventListener('resize', resize);
      };
    }, [drawBackground]);

    // 自動演出（タイトル画面 or ゲーム中のAI）
    useEffect(() => {
      if (!isPlaying && onAutoLaunch) {
        autoLaunchTimerRef.current = setInterval(() => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const type = onAutoLaunch();
          const x = Math.random() * canvas.width;
          const shell = createShell(x, canvas.height, type);
          shellsRef.current.push(shell);
        }, 1200 + Math.random() * 800);
        return () => {
          if (autoLaunchTimerRef.current) clearInterval(autoLaunchTimerRef.current);
        };
      }
    }, [isPlaying, onAutoLaunch]);

    // タッチ/マウスイベント
    const getPos = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      if ('touches' in e) {
        const t = e.touches[0] || e.changedTouches[0];
        return { x: t.clientX - rect.left, y: t.clientY - rect.top };
      }
      return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
    };

    const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
      if (!isPlaying) return;
      e.preventDefault();
      const pos = getPos(e);
      touchStartRef.current = { x: pos.x, y: pos.y, time: Date.now() };
      chargeRef.current = { x: pos.x, y: pos.y, charge: 0, active: true };
    };

    const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
      if (!isPlaying || !touchStartRef.current) return;
      e.preventDefault();
      chargeRef.current.charge += 1;
    };

    const handleTouchEnd = (e: React.TouchEvent | React.MouseEvent) => {
      if (!isPlaying || !touchStartRef.current) return;
      e.preventDefault();
      const pos = getPos(e);
      const start = touchStartRef.current;
      const canvas = canvasRef.current!;
      const holdTime = Date.now() - start.time;
      const dx = pos.x - start.x;
      const dy = pos.y - start.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      chargeRef.current.active = false;
      touchStartRef.current = null;

      if (dist > 50) {
        // スワイプ: 昇曲導
        const swipeAngle = Math.atan2(dy, dx);
        const shell = createShell(start.x, canvas.height, 'noboriKyokudou', undefined, swipeAngle);
        shellsRef.current.push(shell);
        onLaunch(start.x, start.y, 'noboriKyokudou');
      } else if (holdTime > 400) {
        // 長押し: 溜め撃ち（高い位置）
        const chargeRatio = Math.min(holdTime / 2000, 1);
        const targetY = canvas.height * (0.3 - chargeRatio * 0.2);
        const shell = createShell(start.x, canvas.height, selectedType, targetY);
        shellsRef.current.push(shell);
        onLaunch(start.x, start.y, selectedType);
      } else {
        // タップ: 単発
        const shell = createShell(start.x, canvas.height, selectedType);
        shellsRef.current.push(shell);
        onLaunch(start.x, start.y, selectedType);
      }
    };

    return (
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none"
        style={{ cursor: isPlaying ? 'crosshair' : 'default' }}
        onMouseDown={handleTouchStart}
        onMouseMove={(e) => { if (e.buttons === 1) handleTouchMove(e); }}
        onMouseUp={handleTouchEnd}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
    );
  }
);

FireworksCanvas.displayName = 'FireworksCanvas';
export default FireworksCanvas;
