import { Howl } from 'howler';

import sfxOpen from '../assets/audio/open.mp3';
import sfxPage from '../assets/audio/page.mp3';
import sfxSeal from '../assets/audio/seal.mp3';
import sfxCoin from '../assets/audio/coin.mp3';
import sfxDoor from '../assets/audio/door.mp3';
import sfxKnife from '../assets/audio/knife.mp3';
import sfxBell from '../assets/audio/bell.mp3';
import bgmDark from '../assets/audio/bgm_dark.mp3';

export type SfxKind = 'open' | 'page' | 'seal' | 'coin' | 'door' | 'bad' | 'bell';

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
 * 全平台音频管理器（v2.0）：
 * - 全部采用通用单声道 MP3（iOS Safari / Android WebView / 桌面浏览器 100% 原生解码）
 * - 7 个 Kenney CC0 中世纪实录音效 + 24 秒无缝循环 D-Dorian 暗黑大提琴/鲁特琴/微雨 BGM
 * - 支持 BGM 与交互音效独立开关
 */
class SoundManager {
  private bgmOn = true;
  private sfxOn = true;
  private howls: Partial<Record<SfxKind, Howl>> = {};
  private bgmHowl: Howl | null = null;

  configure(bgm: boolean, sfx: boolean): void {
    this.bgmOn = bgm;
    this.sfxOn = sfx;
    if (!bgm) this.stopBgm();
    else if (this.bgmHowl && !this.bgmHowl.playing()) this.bgmHowl.play();
  }

  startBgm(): void {
    if (!this.bgmOn) return;
    if (!this.bgmHowl) {
      this.bgmHowl = new Howl({
        src: [bgmDark],
        format: ['mp3'],
        loop: true,
        volume: 0.34,
        preload: true
      });
    }
    if (!this.bgmHowl.playing()) {
      this.bgmHowl.play();
    }
  }

  stopBgm(): void {
    if (this.bgmHowl && this.bgmHowl.playing()) {
      this.bgmHowl.pause();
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
