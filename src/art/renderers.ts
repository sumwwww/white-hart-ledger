import type { SealKey } from '../data/schema';
import type { NpcDef } from '../data/world';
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
import sceneSlumUrl from '../assets/img/scene_slum.webp';
import sceneManorUrl from '../assets/img/scene_manor.webp';
import scenePalaceUrl from '../assets/img/scene_palace.webp';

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
  scene_alley: sceneAlleyUrl,
  scene_slum: sceneSlumUrl,
  scene_manor: sceneManorUrl,
  scene_palace: scenePalaceUrl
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

/**
 * 六款无文字极细黑金鎏金微雕徽印（严格对齐截图4高定藏书票/塔罗烫金质感）：
 * - 零拉丁文/机械文字环，纯极细线雕、星轨、棱镜折射、流云与荆棘花纹层次交叠
 * - 适配 24px~76px：小尺寸自动加粗主笔保轮廓清晰，大尺寸绽放微雕星芒与暗纹层次
 */
let sealUid = 0;

function star4(cx: number, cy: number, r: number, fill = '#fff3cf'): string {
  const ir = (r * 0.24).toFixed(2);
  const o = r.toFixed(2);
  return `<path d="M${cx} ${(cy - r).toFixed(2)} L${(cx + +ir).toFixed(2)} ${(cy - +ir).toFixed(2)} L${(cx + +o).toFixed(2)} ${cy} L${(cx + +ir).toFixed(2)} ${(cy + +ir).toFixed(2)} L${cx} ${(cy + r).toFixed(2)} L${(cx - +ir).toFixed(2)} ${(cy + +ir).toFixed(2)} L${(cx - +o).toFixed(2)} ${cy} L${(cx - +ir).toFixed(2)} ${(cy - +ir).toFixed(2)} Z" fill="${fill}" stroke="none"/>`;
}

export function renderSeal(type: SealKey, size = 44): string {
  const uid = 's' + (++sealUid);
  const tiny = size <= 28;
  const fine = tiny ? 1.45 : 0.72;
  const main = tiny ? 2.05 : 1.15;
  const hair = tiny ? 0.9 : 0.48;

  const isCrimson = type === 'rose' || type === 'scales';
  const bg1 = isCrimson ? '#230d11' : '#151412';
  const bg2 = isCrimson ? '#0c0507' : '#080809';

  const motifs: Record<SealKey, string> = {
    /* 1. 白鹿星盘印：鹿角星轨 + 纤细棱面冠冕 + 流云光丝 */
    hart: `
      <g clip-path="url(#c${uid})" stroke="url(#g${uid})" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <!-- 底层星盘细轨与暗面棱镜 -->
        <circle cx="50" cy="50" r="33" stroke-width="${hair}" stroke-dasharray="1.2 2.4" opacity="0.62"/>
        <ellipse cx="50" cy="52" rx="37" ry="13" transform="rotate(-24 50 52)" stroke-width="${hair}" opacity="0.45"/>
        <ellipse cx="50" cy="52" rx="37" ry="13" transform="rotate(24 50 52)" stroke-width="${hair}" opacity="0.45"/>
        <polygon points="50,18 68,50 50,82 32,50" fill="url(#f${uid})" stroke-width="${hair}" opacity="0.52"/>
        <!-- 流云山脊剪影 -->
        <path d="M12 69 Q28 60 40 67 T68 65 T88 70" stroke-width="${fine}" opacity="0.7"/>
        <path d="M16 74 Q36 68 50 75 T84 74" stroke-width="${hair}" opacity="0.48"/>
        <!-- 白鹿纤细鹿角与星冠 -->
        <path d="M50 77 L50 53 M45 58 L50 52 L55 58" stroke-width="${main}"/>
        <path d="M50 55 C46 43 35 38 25 27 M34 36 L33 24 M39 42 L26 41 M43 47 L33 49
                 M50 55 C54 43 65 38 75 27 M66 36 L67 24 M61 42 L74 41 M57 47 L67 49" stroke-width="${main}"/>
        <!-- 鹿头菱形圣面 -->
        <polygon points="50,53 56.5,64 50,76 43.5,64" fill="url(#g${uid})" fill-opacity="0.28" stroke-width="${fine}"/>
        <path d="M50 53 V76 M43.5 64 H56.5" stroke-width="${hair}" opacity="0.72"/>
        <!-- 鹿角间纤细日冕冠与星芒 -->
        <path d="M40 31 L44 21 L50 28 L56 21 L60 31 Q50 28.5 40 31 Z" fill="url(#g${uid})" fill-opacity="0.4" stroke-width="${fine}"/>
        <path d="M50 15 V46 M35 37 H65" stroke-width="${hair}" opacity="0.42"/>
        ${star4(50, 38.5, tiny ? 5.5 : 5.2)}
        ${tiny ? '' : `${star4(27, 56, 2.4)}${star4(73, 56, 2.4)}${star4(50, 15, 2.2)}`}
      </g>`,

    /* 2. 荆棘玫瑰印：多层线雕蔷薇 + 缠绕流丝 + 暗面星棱 */
    rose: `
      <g clip-path="url(#c${uid})" stroke="url(#g${uid})" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="50,14 78,50 50,86 22,50" fill="url(#f${uid})" stroke-width="${hair}" opacity="0.42"/>
        <circle cx="50" cy="46" r="28" stroke-width="${hair}" stroke-dasharray="1 2.2" opacity="0.58"/>
        <!-- 飘逸丝带与荆棘藤蔓 -->
        <path d="M16 58 C24 44 38 68 50 61 C62 54 76 74 85 56" stroke-width="${fine}" opacity="0.85"/>
        <path d="M18 65 C30 57 42 74 50 68 C58 62 72 78 83 63" stroke-width="${hair}" opacity="0.55"/>
        <path d="M34 72 Q50 82 66 72 M42 66 L36 79 M58 66 L64 79" stroke-width="${fine}"/>
        <!-- 极细多层蔷薇花瓣 -->
        <g stroke-width="${main}">
          <path d="M50 24 C60 30 62 41 50 46 C38 41 40 30 50 24 Z" fill="url(#g${uid})" fill-opacity="0.22"/>
          <path d="M70 39 C67 51 56 54 50 46 C53 36 64 33 70 39 Z" fill="url(#g${uid})" fill-opacity="0.18"/>
          <path d="M63 62 C52 62 46 54 50 46 C59 46 66 53 63 62 Z" fill="url(#g${uid})" fill-opacity="0.22"/>
          <path d="M37 62 C34 53 41 46 50 46 C54 54 48 62 37 62 Z" fill="url(#g${uid})" fill-opacity="0.18"/>
          <path d="M30 39 C36 33 47 36 50 46 C44 54 33 51 30 39 Z" fill="url(#g${uid})" fill-opacity="0.22"/>
        </g>
        <circle cx="50" cy="46" r="9.5" stroke-width="${fine}" opacity="0.85"/>
        <path d="M50 40 A6 6 0 1 1 44 46 A4 4 0 1 1 50 42" stroke-width="${fine}"/>
        <!-- 细棘刺 -->
        <path d="M28 53 L24 49 M72 55 L76 51 M39 74 L35 72 M61 74 L65 72" stroke-width="${hair}"/>
        ${star4(50, 46, tiny ? 4.4 : 4.0)}
        ${tiny ? '' : `${star4(26, 28, 2.5)}${star4(74, 29, 2.3)}${star4(50, 17, 2.2)}`}
      </g>`,

    /* 3. 星秤裁决印：天文星盘天平 + 月牙秤盘 + 交叠日蚀环 */
    scales: `
      <g clip-path="url(#c${uid})" stroke="url(#g${uid})" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="50" cy="42" r="26" stroke-width="${hair}" opacity="0.45"/>
        <circle cx="50" cy="54" r="26" stroke-width="${hair}" stroke-dasharray="1.4 2.4" opacity="0.5"/>
        <path d="M20 72 Q36 64 50 70 T80 68" stroke-width="${hair}" opacity="0.55"/>
        <!-- 中轴剑针与顶星 -->
        <path d="M50 18 V78 M39 78 Q50 72 61 78 M44 78 H56" stroke-width="${main}"/>
        <polygon points="50,18 54,28 50,35 46,28" fill="url(#g${uid})" fill-opacity="0.34" stroke-width="${fine}"/>
        <!-- 纤细雕花横梁 -->
        <path d="M23 38 Q36 33 50 38 Q64 43 77 38" stroke-width="${main}"/>
        <path d="M26 38 L50 31 L74 38" stroke-width="${hair}" opacity="0.65"/>
        <!-- 左右悬链与弯月秤盘 -->
        <path d="M25 38 L18 56 M25 38 L25 58 M25 38 L32 56" stroke-width="${hair}"/>
        <path d="M75 38 L68 56 M75 38 L75 58 M75 38 L82 56" stroke-width="${hair}"/>
        <path d="M16 56 Q25 65 34 56 Q25 60 16 56 Z" fill="url(#g${uid})" fill-opacity="0.38" stroke-width="${fine}"/>
        <path d="M66 56 Q75 65 84 56 Q75 60 66 56 Z" fill="url(#g${uid})" fill-opacity="0.38" stroke-width="${fine}"/>
        <!-- 左右棱晶砝码 -->
        <polygon points="25,49 28.5,55 25,58 21.5,55" fill="url(#f${uid})" stroke-width="${hair}"/>
        <polygon points="75,49 78.5,55 75,58 71.5,55" fill="url(#f${uid})" stroke-width="${hair}"/>
        ${star4(50, 38, tiny ? 4.8 : 4.5)}
        ${tiny ? '' : `${star4(25, 25, 2.3)}${star4(75, 25, 2.3)}${star4(50, 68, 2.2)}`}
      </g>`,

    /* 4. 圣窗流光印：哥特尖拱花窗 + 细茎圣杯 + 光芒细丝 */
    chalice: `
      <g clip-path="url(#c${uid})" stroke="url(#g${uid})" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <!-- 哥特玫瑰花窗与尖拱框 -->
        <path d="M25 82 V46 Q25 22 50 15 Q75 22 75 46 V82" stroke-width="${fine}" opacity="0.82"/>
        <path d="M30 82 V48 Q30 27 50 21 Q70 27 70 48 V82" stroke-width="${hair}" opacity="0.52"/>
        <circle cx="50" cy="34" r="11" stroke-width="${hair}" opacity="0.62"/>
        <path d="M50 23 V45 M39 34 H61 M42 26 L58 42 M58 26 L42 42" stroke-width="${hair}" opacity="0.45"/>
        <!-- 圣杯光晕放射丝 -->
        <path d="M50 34 L22 28 M50 34 L78 28 M50 34 L18 46 M50 34 L82 46" stroke-width="${hair}" opacity="0.35"/>
        <!-- 纤细哥特圣杯 -->
        <path d="M36 45 H64 C63 57 56 61 50 61 C44 61 37 57 36 45 Z" fill="url(#g${uid})" fill-opacity="0.28" stroke-width="${main}"/>
        <path d="M39 49 H61" stroke-width="${hair}" opacity="0.72"/>
        <path d="M50 61 V75 M46 67 L50 64 L54 67 L50 70 Z" fill="url(#g${uid})" fill-opacity="0.3" stroke-width="${main}"/>
        <path d="M37 77 Q50 72 63 77 L66 80 H34 Z" fill="url(#g${uid})" fill-opacity="0.24" stroke-width="${fine}"/>
        ${star4(50, 34, tiny ? 5.2 : 4.8)}
        ${tiny ? '' : `${star4(34, 24, 2.1)}${star4(66, 24, 2.1)}${star4(20, 62, 2.0)}${star4(80, 62, 2.0)}`}
      </g>`,

    /* 5. 流云新月印：直接呼应图4左图——流云峰峦 + 折射弯月 + 星芒细丝 */
    moon: `
      <g clip-path="url(#c${uid})" stroke="url(#g${uid})" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <!-- 远景星云轨线 -->
        <circle cx="50" cy="50" r="35" stroke-width="${hair}" stroke-dasharray="1.1 2.5" opacity="0.52"/>
        <path d="M16 40 Q34 26 52 38 T86 35" stroke-width="${hair}" opacity="0.5"/>
        <!-- 层叠棱面山峦剪影（图4左图精髓） -->
        <polygon points="15,72 34,43 52,72" fill="url(#f${uid})" stroke-width="${fine}" opacity="0.65"/>
        <polygon points="34,43 44,58 36,72" fill="url(#g${uid})" fill-opacity="0.2" stroke-width="${hair}"/>
        <polygon points="44,74 64,37 85,74" fill="url(#f${uid})" stroke-width="${fine}" opacity="0.72"/>
        <polygon points="64,37 72,56 62,74" fill="url(#g${uid})" fill-opacity="0.22" stroke-width="${hair}"/>
        <!-- 纤细弯月与细茎酒盏 -->
        <path d="M46 21 A16 16 0 1 0 65 42 A12.5 12.5 0 1 1 46 21 Z" fill="url(#g${uid})" fill-opacity="0.34" stroke-width="${main}"/>
        <!-- 飘逸云带缠绕山腰 -->
        <path d="M12 64 C24 56 38 70 51 62 C64 54 76 68 88 60" stroke-width="${main}" opacity="0.92"/>
        <path d="M16 70 C30 64 42 75 56 68 C68 62 78 73 86 68" stroke-width="${hair}" opacity="0.62"/>
        <!-- 星芒连线 -->
        <path d="M62 24 L74 30 L68 42" stroke-width="${hair}" opacity="0.65"/>
        ${star4(62, 24, tiny ? 4.8 : 4.4)}
        ${tiny ? '' : `${star4(74, 30, 2.4)}${star4(26, 30, 2.5)}${star4(50, 77, 2.2)}`}
      </g>`,

    /* 6. 星云棱镜印：直接呼应图4右图——交错折射棱镜 + 丝云轨线 + 满天微星 */
    prism: `
      <g clip-path="url(#c${uid})" stroke="url(#g${uid})" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <!-- 交错天文圆环与丝云流线 -->
        <circle cx="50" cy="50" r="34" stroke-width="${hair}" opacity="0.45"/>
        <ellipse cx="50" cy="50" rx="38" ry="15" transform="rotate(-32 50 50)" stroke-width="${hair}" opacity="0.58"/>
        <ellipse cx="50" cy="50" rx="38" ry="15" transform="rotate(32 50 50)" stroke-width="${hair}" opacity="0.58"/>
        <!-- 柔美丝云弧线穿过棱镜 -->
        <path d="M12 52 C24 38 38 64 50 50 C62 36 76 62 88 46" stroke-width="${fine}" opacity="0.82"/>
        <path d="M16 61 C30 50 40 72 55 58 C68 46 78 65 86 56" stroke-width="${hair}" opacity="0.56"/>
        <!-- 双层交错晶面棱镜（图4右图核心意象） -->
        <polygon points="50,15 70,50 50,85 30,50" fill="url(#f${uid})" stroke-width="${main}"/>
        <polygon points="50,24 62,50 50,76 38,50" fill="url(#g${uid})" fill-opacity="0.16" stroke-width="${fine}"/>
        <polygon points="22,42 50,32 78,42 50,68" fill="url(#f${uid})" stroke-width="${hair}" opacity="0.65"/>
        <!-- 棱镜内部折射光丝 -->
        <path d="M50 15 V85 M30 50 H70 M38 36 L62 64 M62 36 L38 64" stroke-width="${hair}" opacity="0.55"/>
        ${star4(50, 50, tiny ? 5.6 : 5.4)}
        ${tiny ? '' : `${star4(30, 26, 2.8)}${star4(72, 28, 2.6)}${star4(26, 70, 2.3)}${star4(74, 72, 2.5)}`}
      </g>`
  };

  // 极细天文星点外圈（无任何文字！）
  let ticks = '';
  if (!tiny) {
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18;
      const major = i % 9 === 0;
      const r1 = major ? 40.5 : 42.8;
      const r2 = 45.2;
      const x1 = (50 + Math.cos(a) * r1).toFixed(1);
      const y1 = (50 + Math.sin(a) * r1).toFixed(1);
      const x2 = (50 + Math.cos(a) * r2).toFixed(1);
      const y2 = (50 + Math.sin(a) * r2).toFixed(1);
      ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${major ? 0.85 : 0.42}" opacity="${major ? 0.88 : 0.45}"/>`;
    }
  }

  return `<svg class="seal-svg" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <radialGradient id="b${uid}" cx="38%" cy="30%" r="72%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </radialGradient>
      <linearGradient id="g${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff5d2"/>
        <stop offset="38%" stop-color="#e2be74"/>
        <stop offset="72%" stop-color="#b4883e"/>
        <stop offset="100%" stop-color="#f3d896"/>
      </linearGradient>
      <linearGradient id="f${uid}" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stop-color="#f5dda0" stop-opacity="0.22"/>
        <stop offset="55%" stop-color="#b88c40" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#fff1c4" stop-opacity="0.16"/>
      </linearGradient>
      <clipPath id="c${uid}"><circle cx="50" cy="50" r="42.5"/></clipPath>
    </defs>
    <!-- 曜石黑/暗绯红底盘与极细双圈鎏金滚边（无文字） -->
    <circle cx="50" cy="50" r="48" fill="url(#b${uid})" stroke="url(#g${uid})" stroke-width="${tiny ? 2.4 : 1.15}"/>
    <circle cx="50" cy="50" r="45.6" fill="none" stroke="url(#g${uid})" stroke-width="${tiny ? 0.9 : 0.48}" opacity="0.72"/>
    ${tiny ? '' : `
      <circle cx="50" cy="50" r="42.4" fill="none" stroke="url(#g${uid})" stroke-width="0.45" opacity="0.55"/>
      <g stroke="url(#g${uid})">${ticks}</g>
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
