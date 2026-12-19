import { Howl, Howler } from 'howler';

import sfxOpen from '../assets/audio/open.ogg';
import sfxPage from '../assets/audio/page.ogg';
import sfxSeal from '../assets/audio/seal.ogg';
import sfxCoin from '../assets/audio/coin.ogg';
import sfxDoor from '../assets/audio/door.ogg';
import sfxKnife from '../assets/audio/knife.ogg';
import sfxBell from '../assets/audio/bell.ogg';

export type SfxKind = 'open' | 'page' | 'seal' | 'coin' | 'door' | 'bad' | 'bell';

const AUDIO_SRC: Record<SfxKind, { url: string; vol: number }> = {
  open: { url: sfxOpen, vol: 0.65 },
  page: { url: sfxPage, vol: 0.5 },
  seal: { url: sfxSeal, vol: 0.65 },
  coin: { url: sfxCoin, vol: 0.55 },
  door: { url: sfxDoor, vol: 0.55 },
  bad: { url: sfxKnife, vol: 0.58 },
  bell: { url: sfxBell, vol: 0.68 }
};

/**
 * 音频管理器：使用 Howler.js 播放真实的 CC0 1.0 中世纪 RPG 实录音效包（Kenney RPG Audio & Impact Sounds），
 * 并在不支持 Ogg 的浏览器（如部分旧版 Safari）自动无感降级为 WebAudio 合成音；
 * 同时提供低通滤波的雨夜壁炉微噪作为持续氛围底音。
 */
class SoundManager {
  private enabled = true;
  private ctx: AudioContext | null = null;
  private rainNode: GainNode | null = null;
  private howls: Partial<Record<SfxKind, Howl>> = {};
  private failed = new Set<SfxKind>();

  setEnabled(on: boolean): void {
    this.enabled = on;
    Howler.mute(!on);
    if (!on) this.stopAmbient();
  }

  private getHowl(kind: SfxKind): Howl | null {
    if (this.failed.has(kind)) return null;
    if (!this.howls[kind]) {
      const cfg = AUDIO_SRC[kind];
      this.howls[kind] = new Howl({
        src: [cfg.url],
        format: ['ogg'],
        volume: cfg.vol,
        preload: true,
        onloaderror: () => {
          this.failed.add(kind);
        },
        onplayerror: () => {
          this.failed.add(kind);
          this.playFallback(kind);
        }
      });
    }
    return this.howls[kind] ?? null;
  }

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  startAmbient(): void {
    if (!this.enabled || this.rainNode) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    try {
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.035 * white) / 1.035;
        // 细微壁炉噼啪声叠加在雨声底噪上
        const crackle = Math.random() < 0.00018 ? (Math.random() - 0.5) * 0.45 : 0;
        data[i] = last * 1.65 + crackle;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;

      const gain = ctx.createGain();
      gain.gain.value = 0.032;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      this.rainNode = gain;
    } catch {}
  }

  stopAmbient(): void {
    if (this.rainNode) {
      try {
        this.rainNode.disconnect();
      } catch {}
      this.rainNode = null;
    }
  }

  private playFallback(kind: SfxKind): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = kind === 'seal' || kind === 'bell' ? 'triangle' : kind === 'bad' ? 'sawtooth' : 'sine';
      const f0 = kind === 'coin' ? 2400 : kind === 'bell' ? 196 : kind === 'bad' ? 125 : 260;
      o.frequency.setValueAtTime(f0, now);
      o.frequency.exponentialRampToValueAtTime(f0 * 0.65, now + 0.16);
      g.gain.setValueAtTime(0.035, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'bell' ? 0.8 : 0.16));
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + (kind === 'bell' ? 0.85 : 0.18));
    } catch {}
  }

  play(kind: SfxKind): void {
    if (!this.enabled) return;
    const h = this.getHowl(kind);
    if (h) {
      h.play();
      return;
    }
    this.playFallback(kind);
  }
}

export const sound = new SoundManager();
