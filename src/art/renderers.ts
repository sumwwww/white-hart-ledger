import type { SealKey } from '../data/schema';
import { SEALS, type NpcDef } from '../data/world';
import logoPaths from './logoPaths.json';

import heroWidowUrl from '../assets/img/hero_widow.webp';
import idKnightUrl from '../assets/img/id_knight.webp';
import idWidowUrl from '../assets/img/id_widow.webp';
import idMonkUrl from '../assets/img/id_monk.webp';
import idMerchantUrl from '../assets/img/id_merchant.webp';
import npcHubertUrl from '../assets/img/npc_hubert.webp';
import npcMartinUrl from '../assets/img/npc_martin.webp';
import npcInesUrl from '../assets/img/npc_ines.webp';
import npcThomasUrl from '../assets/img/npc_thomas.webp';
import npcRolandUrl from '../assets/img/npc_roland.webp';
import npcVeraUrl from '../assets/img/npc_vera.webp';
import sceneTavernUrl from '../assets/img/scene_tavern.webp';
import sceneChurchUrl from '../assets/img/scene_church.webp';
import sceneMarketUrl from '../assets/img/scene_market.webp';
import sceneAlleyUrl from '../assets/img/scene_alley.webp';

const IMG_MAP: Record<string, string> = {
  hero_widow: heroWidowUrl,
  id_knight: idKnightUrl,
  id_widow: idWidowUrl,
  id_monk: idMonkUrl,
  id_merchant: idMerchantUrl,
  npc_hubert: npcHubertUrl,
  npc_martin: npcMartinUrl,
  npc_ines: npcInesUrl,
  npc_thomas: npcThomasUrl,
  npc_roland: npcRolandUrl,
  npc_vera: npcVeraUrl,
  scene_tavern: sceneTavernUrl,
  scene_church: sceneChurchUrl,
  scene_market: sceneMarketUrl,
  scene_alley: sceneAlleyUrl
};

export function imgSrc(key: string): string {
  return IMG_MAP[key] || `./img/${key}.webp`;
}

export function renderLogo(compact = false): string {
  const L = logoPaths as Record<'the' | 'hart' | 'ledger' | 'zh', { d: string; w: number }>;
  const cx = 190;
  const tx = (k: keyof typeof L) => (cx - L[k].w / 2).toFixed(1);
  const h = compact ? 114 : 124;
  return `<svg class="brand-logo" viewBox="0 0 380 ${h}" role="img" aria-label="THE WHITE HART LEDGER 白鹿账簿">
    <defs>
      <linearGradient id="whlGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fff6d4"/>
        <stop offset="36%" stop-color="#ebd08c"/>
        <stop offset="68%" stop-color="#b8893c"/>
        <stop offset="100%" stop-color="#f6dc9b"/>
      </linearGradient>
      <linearGradient id="whlGoldSub" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#b68b44"/>
        <stop offset="50%" stop-color="#f7e3ab"/>
        <stop offset="100%" stop-color="#b68b44"/>
      </linearGradient>
      <filter id="whlDrop" x="-10%" y="-14%" width="120%" height="134%">
        <feDropShadow dx="0" dy="1.8" stdDeviation="2.1" flood-color="#04070a" flood-opacity="0.95"/>
      </filter>
    </defs>
    <g stroke="url(#whlGoldSub)" stroke-width="0.72" opacity="0.86" fill="none">
      <path d="M56 17 H148 M232 17 H324"/>
      <path d="M148 17 l4 -3 4 3 -4 3z M224 17 l4 -3 4 3 -4 3z" fill="#dfb96d" stroke="none"/>
    </g>
    <path d="${L.the.d}" transform="translate(${tx('the')},21)" fill="url(#whlGoldSub)"/>
    <g filter="url(#whlDrop)">
      <path d="${L.hart.d}" transform="translate(${tx('hart')},63)" fill="url(#whlGold)" stroke="#5b3f16" stroke-width="0.48" paint-order="stroke"/>
    </g>
    <g stroke="url(#whlGoldSub)" stroke-width="0.72" opacity="0.88" fill="none">
      <path d="M38 80 H122 M258 80 H342"/>
      <path d="M62 83 H118 M262 83 H318" opacity="0.46"/>
      <path d="M124 80 l3 -3 3 3 -3 3z M250 80 l3 -3 3 3 -3 3z" fill="#e9c77e" stroke="none"/>
    </g>
    <path d="${L.ledger.d}" transform="translate(${tx('ledger')},85)" fill="url(#whlGoldSub)"/>
    <g filter="url(#whlDrop)">
      <path d="${L.zh.d}" transform="translate(${tx('zh')},${compact ? 111 : 118})" fill="#f2e6ca" stroke="#23190d" stroke-width="0.38" paint-order="stroke"/>
    </g>
  </svg>`;
}

let sealUid = 0;
export function renderSeal(type: SealKey, size = 44): string {
  const uid = 's' + (++sealUid);
  const info = SEALS[type] || SEALS.hart;
  const tiny = size <= 30;
  const isRed = type === 'rose' || type === 'scales';
  const bg1 = isRed ? '#38131a' : '#18222d';
  const bg2 = isRed ? '#14070a' : '#0a0f15';

  const motifs: Record<SealKey, string> = {
    hart: `
      <path d="M50 76 L50 56 M44 61 L50 56 L56 61" stroke="url(#g${uid})" stroke-width="${tiny ? 2.8 : 2}" fill="none" stroke-linecap="round"/>
      <path d="M50 57 C47 47 38 41 31 32 M38 39 L37 29 M43 45 L33 44
               M50 57 C53 47 62 41 69 32 M62 39 L63 29 M57 45 L67 44"
            stroke="url(#g${uid})" stroke-width="${tiny ? 2.6 : 1.9}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M40 30 L44 23 L50 28 L56 23 L60 30 Z" fill="url(#g${uid})"/>
      <path d="M50 59 L55 67 L50 75 L45 67 Z" fill="url(#g${uid})" opacity="0.9"/>
      <path d="M50 35 L51.8 40 L56.8 41.8 L51.8 43.6 L50 48.6 L48.2 43.6 L43.2 41.8 L48.2 40 Z" fill="#fff2cc"/>`,
    rose: `
      <g stroke="url(#g${uid})" fill="none" stroke-width="${tiny ? 2.2 : 1.6}">
        <circle cx="50" cy="46" r="15"/>
        <path d="M50 31 C56 36 56 44 50 46 C44 44 44 36 50 31
                 M64 41 C61 48 54 50 50 46 C52 40 59 38 64 41
                 M59 58 C52 57 48 51 50 46 C56 47 60 52 59 58
                 M41 58 C40 52 44 47 50 46 C52 51 48 57 41 58
                 M36 41 C41 38 48 40 50 46 C46 50 39 48 36 41" fill="url(#g${uid})" fill-opacity="0.22"/>
        <circle cx="50" cy="46" r="4.5" fill="url(#g${uid})"/>
        <path d="M32 64 Q50 58 68 64 L64 71 Q50 65 36 71 Z" fill="url(#g${uid})" fill-opacity="0.28"/>
        <path d="M38 68 L33 76 M62 68 L67 76" stroke-linecap="round"/>
      </g>`,
    scales: `
      <g stroke="url(#g${uid})" fill="none" stroke-width="${tiny ? 2.4 : 1.8}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M50 26 V73 M41 73 H59 M30 38 H70"/>
        <path d="M30 38 L24 54 H36 Z M70 38 L64 54 H76 Z"/>
        <path d="M23 54 Q30 61 37 54 M63 54 Q70 61 77 54" fill="url(#g${uid})" fill-opacity="0.3"/>
        <circle cx="50" cy="38" r="3" fill="#fff2cc" stroke="none"/>
        <path d="M46 29 L50 23 L54 29" fill="url(#g${uid})"/>
      </g>`,
    chalice: `
      <g stroke="url(#g${uid})" fill="none" stroke-width="${tiny ? 2.3 : 1.7}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M33 74 V46 Q33 27 50 23 Q67 27 67 46 V74" opacity="0.72"/>
        <path d="M39 40 H61 Q60 54 50 56 Q40 54 39 40 Z" fill="url(#g${uid})" fill-opacity="0.28"/>
        <path d="M50 56 V69 M41 70 Q50 66 59 70"/>
        <path d="M50 28 V36 M46 32 H54" stroke="#fff2cc" stroke-width="1.6"/>
      </g>`,
    moon: `
      <g stroke="url(#g${uid})" fill="none" stroke-width="${tiny ? 2.3 : 1.7}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M45 27 A18 18 0 1 0 65 51 A14 14 0 1 1 45 27 Z" fill="url(#g${uid})" fill-opacity="0.32"/>
        <path d="M47 46 H63 L60 58 Q55 61 50 58 Z" fill="url(#g${uid})" fill-opacity="0.32"/>
        <path d="M55 60 V71 M48 72 H62"/>
        <path d="M63 31 L64.5 35 L68.5 36.5 L64.5 38 L63 42 L61.5 38 L57.5 36.5 L61.5 35 Z" fill="#fff2cc" stroke="none"/>
      </g>`,
    prism: `
      <g stroke="url(#g${uid})" fill="none" stroke-width="${tiny ? 2.3 : 1.7}" stroke-linejoin="round">
        <path d="M50 24 L67 50 L50 76 L33 50 Z" fill="url(#g${uid})" fill-opacity="0.22"/>
        <path d="M50 32 L59 50 L50 68 L41 50 Z"/>
        <path d="M33 50 H67 M50 24 V76" opacity="0.6"/>
        <path d="M27 42 Q35 37 42 42 M58 58 Q65 63 73 58" stroke-linecap="round"/>
        <circle cx="50" cy="50" r="3.4" fill="#fff2cc" stroke="none"/>
      </g>`
  };

  let rays = '';
  if (!tiny) {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const x1 = (50 + Math.cos(a) * 32).toFixed(1), y1 = (50 + Math.sin(a) * 32).toFixed(1);
      const x2 = (50 + Math.cos(a) * 36.5).toFixed(1), y2 = (50 + Math.sin(a) * 36.5).toFixed(1);
      rays += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
  }

  return `<svg class="seal-svg" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <radialGradient id="b${uid}" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </radialGradient>
      <linearGradient id="g${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff4ce"/>
        <stop offset="45%" stop-color="#d7ae62"/>
        <stop offset="100%" stop-color="#9e7432"/>
      </linearGradient>
      ${tiny ? '' : `<path id="m${uid}" d="M50,50 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0"/>`}
    </defs>
    <circle cx="50" cy="50" r="47.5" fill="url(#b${uid})" stroke="url(#g${uid})" stroke-width="${tiny ? 3 : 1.8}"/>
    <circle cx="50" cy="50" r="44" fill="none" stroke="url(#g${uid})" stroke-width="${tiny ? 1.2 : 0.7}" opacity="0.65"/>
    ${tiny ? '' : `
      <circle cx="50" cy="50" r="37.2" fill="none" stroke="url(#g${uid})" stroke-width="0.65" stroke-dasharray="1.6 2.6" opacity="0.72"/>
      <g stroke="url(#g${uid})" stroke-width="0.55" opacity="0.35">${rays}</g>
      <text font-family="Georgia,serif" font-size="4.6" letter-spacing="1.4" fill="#d9b672" opacity="0.82">
        <textPath href="#m${uid}" startOffset="50%" text-anchor="middle">${info.motto}</textPath>
      </text>
    `}
    ${motifs[type]}
  </svg>`;
}

export function renderPortrait(npc: NpcDef): string {
  const src = IMG_MAP[npc.img] || imgSrc(npc.img);
  return `<img class="npc-img" src="${src}" alt="${npc.name}" loading="lazy"/>`;
}

export function renderScene(kind: string, seasonIdx: number): string {
  const key = `scene_${kind}`;
  const src = IMG_MAP[key] || IMG_MAP.scene_tavern;
  const seasonClass = ['s-spring', 's-summer', 's-autumn', 's-winter'][seasonIdx % 4];
  return `<img class="scene-img ${seasonClass}" src="${src}" alt="${kind}" loading="eager"/>`;
}
