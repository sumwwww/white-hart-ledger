import { Howl } from 'howler';

import sfxOpen from '../assets/audio/open.mp3';
import sfxPage from '../assets/audio/page.mp3';
import sfxSeal from '../assets/audio/seal.mp3';
import sfxCoin from '../assets/audio/coin.mp3';
import sfxDoor from '../assets/audio/door.mp3';
import sfxKnife from '../assets/audio/knife.mp3';
import sfxBell from '../assets/audio/bell.mp3';
import bgmDark from '../assets/audio/bgm_dark.mp3';
import bgmLuxury from '../assets/audio/bgm_luxury.mp3';

export type SfxKind = 'open' | 'page' | 'seal' | 'coin' | 'door' | 'bad' | 'bell';
export type BgmMood = 'dark' | 'luxury';

const AUDIO_SRC: Record<SfxKind, { url: string; vol: number }> = {
  open: { url: sfxOpen, vol: 0.65 },
  page: { url: sfxPage, vol: 0.48 },
  seal: { url: sfxSeal, vol: 0.65 },
  coin: { url: sfxCoin, vol: 0.56 },
  door: { url: sfxDoor, vol: 0.54 },
  bad: { url: sfxKnife, vol: 0.58 },
  bell: { url: sfxBell, vol: 0.7 }
};

/**
 * 全平台双层氛围音频管理器（v3.0）：
 * - 底层泥沼配乐（D-Dorian 寒雨大提琴）与上层奢靡配乐（G-Mixolydian 宫廷竖琴炉火）无缝切换
 * - 全部通用单声道 MP3，iOS Safari / Android WebView / 桌面浏览器全兼容
 */
class SoundManager {
  private bgmOn = true;
  private sfxOn = true;
  private mood: BgmMood = 'dark';
  private howls: Partial<Record<SfxKind, Howl>> = {};
  private bgmMap: Partial<Record<BgmMood, Howl>> = {};

  private getBgm(m: BgmMood): Howl {
    if (!this.bgmMap[m]) {
      this.bgmMap[m] = new Howl({
        src: [m === 'luxury' ? bgmLuxury : bgmDark],
        format: ['mp3'],
        loop: true,
        volume: m === 'luxury' ? 0.30 : 0.34,
        preload: true
      });
    }
    return this.bgmMap[m]!;
  }

  configure(bgm: boolean, sfx: boolean): void {
    this.bgmOn = bgm;
    this.sfxOn = sfx;
    if (!bgm) this.stopBgm();
    else this.startBgm(this.mood);
  }

  startBgm(mood?: BgmMood): void {
    if (mood) this.mood = mood;
    if (!this.bgmOn) return;
    const other: BgmMood = this.mood === 'luxury' ? 'dark' : 'luxury';
    const otherH = this.bgmMap[other];
    if (otherH && otherH.playing()) otherH.pause();
    const cur = this.getBgm(this.mood);
    if (!cur.playing()) cur.play();
  }

  setMood(mood: BgmMood): void {
    if (this.mood === mood) return;
    this.mood = mood;
    if (!this.bgmOn) return;
    this.startBgm(mood);
  }

  stopBgm(): void {
    for (const h of Object.values(this.bgmMap)) {
      if (h && h.playing()) h.pause();
    }
  }

  play(kind: SfxKind): void {
    if (!this.sfxOn) return;
    if (!this.howls[kind]) {
      const cfg = AUDIO_SRC[kind];
      this.howls[kind] = new Howl({
        src: [cfg.url],
        format: ['mp3'],
        volume: cfg.vol,
        preload: true
      });
    }
    this.howls[kind]!.play();
  }
}

export const sound = new SoundManager();
