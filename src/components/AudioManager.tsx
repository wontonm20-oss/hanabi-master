'use client';

import { useRef, useCallback, useEffect } from 'react';
import { FireworkType } from '@/lib/fireworks';

// Web Audio APIで花火の効果音を生成

export function useAudio() {
  const ctxRef = useRef<AudioContext | null>(null);
  const bgmRef = useRef<OscillatorNode[]>([]);
  const bgmGainRef = useRef<GainNode | null>(null);
  const enabledRef = useRef(false);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      try {
        ctxRef.current = new AudioContext();
      } catch {
        return null;
      }
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const enable = useCallback(() => {
    enabledRef.current = true;
    getCtx();
  }, [getCtx]);

  // 打ち上げ音
  const playLaunch = useCallback((type: FireworkType) => {
    if (!enabledRef.current) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    gain.connect(ctx.destination);

    const osc = ctx.createOscillator();
    // 打ち上げ音: 上昇するピッチ
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(
      type === 'noboriKyokudou' ? 600 : 400,
      now + 0.5
    );
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.8);

    // ノイズ成分
    const bufferSize = ctx.sampleRate * 0.3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.3;
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.1, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    noiseSource.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSource.start(now);
  }, [getCtx]);

  // 爆発音
  const playExplosion = useCallback((type: FireworkType) => {
    if (!enabledRef.current) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;

    // メインの爆発
    const bufferSize = Math.floor(ctx.sampleRate * 1.5);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.4));
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;

    // 花火の種類ごとに異なる音色
    const filterFreq: Record<FireworkType, number> = {
      kiku: 800,
      botan: 600,
      yanagi: 1200,
      yashi: 900,
      kanmuriKiku: 750,
      kumo: 1500,
      katamono: 700,
      senrin: 2000,
      saishiki: 1000,
      noboriKyokudou: 1100,
    };

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq[type] ?? 800;
    filter.Q.value = 0.5;

    const gain = ctx.createGain();
    const volume = type === 'senrin' ? 0.08 : type === 'botan' ? 0.2 : 0.15;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noiseSource.start(now);

    // 余韻（キラキラ音）
    if (type === 'kiku' || type === 'saishiki' || type === 'senrin') {
      for (let i = 0; i < 3; i++) {
        const sparkGain = ctx.createGain();
        sparkGain.gain.setValueAtTime(0.05, now + i * 0.1);
        sparkGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.3);
        sparkGain.connect(ctx.destination);

        const sparkOsc = ctx.createOscillator();
        sparkOsc.type = 'sine';
        sparkOsc.frequency.value = 1000 + Math.random() * 2000;
        sparkOsc.connect(sparkGain);
        sparkOsc.start(now + i * 0.1);
        sparkOsc.stop(now + i * 0.1 + 0.3);
      }
    }
  }, [getCtx]);

  // 歓声
  const playCrowd = useCallback((intensity: number) => {
    if (!enabledRef.current) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 1.0);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(intensity * 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }, [getCtx]);

  // BGM (和風シンセサイザー)
  const startBGM = useCallback((festivalId: number) => {
    if (!enabledRef.current) return;
    const ctx = getCtx();
    if (!ctx) return;

    stopBGM();

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.05;
    masterGain.connect(ctx.destination);
    bgmGainRef.current = masterGain;

    // 和音の基音
    const scales = [
      [261.63, 293.66, 329.63, 392.00, 440.00], // C major pentatonic
      [277.18, 311.13, 349.23, 415.30, 466.16], // C# minor pentatonic
      [293.66, 329.63, 369.99, 440.00, 493.88], // D major
      [246.94, 277.18, 311.13, 369.99, 415.30], // B minor pentatonic
    ];
    const scale = scales[festivalId % scales.length];

    const notePatterns = [0, 2, 4, 1, 3, 4, 2, 0];
    let noteIdx = 0;

    const playNote = () => {
      if (!bgmGainRef.current) return;
      const freq = scale[notePatterns[noteIdx % notePatterns.length]];
      noteIdx++;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq * (Math.random() > 0.7 ? 2 : 1);

      const noteGain = ctx.createGain();
      const now = ctx.currentTime;
      noteGain.gain.setValueAtTime(0, now);
      noteGain.gain.linearRampToValueAtTime(0.3, now + 0.1);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

      osc.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1.0);
    };

    // 定期的にノートを演奏
    playNote();
    const intervalId = setInterval(playNote, 500);
    bgmRef.current = []; // interval IDを保存する代わりの参照

    return () => clearInterval(intervalId);
  }, [getCtx]);

  const stopBGM = useCallback(() => {
    bgmRef.current.forEach(osc => {
      try { osc.stop(); } catch { /* already stopped */ }
    });
    bgmRef.current = [];
  }, []);

  // タイミングビート音
  const playBeat = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 440;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }, [getCtx]);

  return {
    enable,
    playLaunch,
    playExplosion,
    playCrowd,
    startBGM,
    stopBGM,
    playBeat,
  };
}
