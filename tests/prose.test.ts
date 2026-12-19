import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BAD_ABBR_RE } from '../src/data/schema';
import { STORY_NODES } from '../src/data/storylets';
import {
  DIFFICULTIES,
  DISASTERS,
  ENDINGS,
  ITEMS,
  LOCS,
  NPCS,
  ORIGINS,
  PROOFS,
  STATS,
  TIERS,
  TRAITS,
  UPGRADES,
  VENTURES
} from '../src/data/world';
import { ORIGIN_PROFILES } from '../src/data/origins';
import { INK_THEATERS } from '../src/engine/inkRunner';

const ANACHRONISM_RE =
  /零下|摄氏|人设|短线|爆冷|高赔率|这季压迫|帐外|立赚|暴赚|净赚暴利|少奋斗|一屁股债|推了推眼镜|救荒专款|中世纪/;

const CHINESE_PERIOD_RE =
  /活菩萨|香火钱|老鸨|断子绝孙|磕[^。！？\n]{0,6}头|窑子|茅坑|抓药|抓一剂|一盏茶|起五更|白眼狼/;

const AI_CLICHE_RE =
  /眼里的光瞬间熄灭|眼里最后一点天真彻底熄灭|淬着冰冷的恨意|像两根冰锥|像被抽走了脊梁|像一具听话的木偶|身体里某样东西永远死|嘴角勾起一抹/;

interface TextEntry {
  source: string;
  text: string;
}

const SKIP_KEYS = new Set(['id', 'loc', 'seal', 'npc', 'mood', 'scene', 'icon', 'key', 'kind', 'tag', 'tone', 'stat', 'unit', 'short', 'portrait', 'color']);

function walkStrings(val: unknown, prefix: string, out: TextEntry[]) {
  if (typeof val === 'string') {
    if (val.length >= 2) out.push({ source: prefix, text: val });
    return;
  }
  if (Array.isArray(val)) {
    val.forEach((item, i) => walkStrings(item, `${prefix}[${i}]`, out));
    return;
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (SKIP_KEYS.has(k) || typeof v === 'function') continue;
      walkStrings(v, `${prefix}.${k}`, out);
    }
  }
}

function collectAllText(): TextEntry[] {
  const entries: TextEntry[] = [];
  walkStrings(STORY_NODES, 'STORY_NODES', entries);
  walkStrings(ENDINGS, 'ENDINGS', entries);
  walkStrings(NPCS, 'NPCS', entries);
  walkStrings(PROOFS, 'PROOFS', entries);
  walkStrings(ITEMS, 'ITEMS', entries);
  walkStrings(TIERS, 'TIERS', entries);
  walkStrings(TRAITS, 'TRAITS', entries);
  walkStrings(DISASTERS, 'DISASTERS', entries);
  walkStrings(VENTURES, 'VENTURES', entries);
  walkStrings(UPGRADES, 'UPGRADES', entries);
  walkStrings(LOCS, 'LOCS', entries);
  walkStrings(ORIGINS, 'ORIGINS', entries);
  walkStrings(DIFFICULTIES, 'DIFFICULTIES', entries);
  walkStrings(STATS, 'STATS', entries);
  walkStrings(ORIGIN_PROFILES, 'ORIGIN_PROFILES', entries);
  walkStrings(INK_THEATERS, 'INK_THEATERS', entries);

  const inkRaw = fs
    .readFileSync(path.resolve('src/ink/theaters.ink'), 'utf8')
    .split('\n')
    .filter(line => !line.trim().startsWith('//'))
    .join('\n');
  entries.push({ source: 'ink:theaters.ink', text: inkRaw });

  return entries;
}

describe('v3.2 全文本清洗、时代考据与多身份逻辑因果铁律校验', () => {
  const allTexts = collectAllText();

  it('全游戏叙事文本零时代错乱词与现代网文词（含禁用游戏内"中世纪"跳戏词）', () => {
    const hits: string[] = [];
    for (const e of allTexts) {
      const m = e.text.match(ANACHRONISM_RE);
      if (m) hits.push(`${e.source} => "${m[0]}"`);
    }
    expect(hits, `发现时代错乱/跳戏词:\n${hits.join('\n')}`).toEqual([]);
  });

  it('全游戏叙事文本零中式古装串味词（活菩萨/香火钱/老鸨/窑子/磕头/抓药等）', () => {
    const hits: string[] = [];
    for (const e of allTexts) {
      const m = e.text.match(CHINESE_PERIOD_RE);
      if (m) hits.push(`${e.source} => "${m[0]}"`);
    }
    expect(hits, `发现中式古装串味词:\n${hits.join('\n')}`).toEqual([]);
  });

  it('全游戏叙事文本零 AI 模板套话与晦涩缩写', () => {
    const hits: string[] = [];
    for (const e of allTexts) {
      const c = e.text.match(AI_CLICHE_RE);
      if (c) hits.push(`[AI套话] ${e.source} => "${c[0]}"`);
      const a = e.text.match(BAD_ABBR_RE);
      if (a) hits.push(`[晦涩缩写] ${e.source} => "${a[0]}"`);
    }
    expect(hits, `发现套话或缩写:\n${hits.join('\n')}`).toEqual([]);
  });

  it('关键事件标题无重复，且因果/季节/衣冠逻辑硬门禁全部生效', () => {
    const seenTitles = new Map<string, string>();
    const dupTitles: string[] = [];
    for (const n of STORY_NODES) {
      if (seenTitles.has(n.title)) {
        dupTitles.push(`"${n.title}" (${seenTitles.get(n.title)} vs ${n.id})`);
      } else {
        seenTitles.set(n.title, n.id);
      }
    }
    expect(dupTitles, `存在重复事件标题: ${dupTitles.join(', ')}`).toEqual([]);

    const byId = new Map(STORY_NODES.map(n => [n.id, n]));

    // 妊娠恐慌与群狼修罗场必须以实际发生亲密交易为前提
    expect(byId.get('cri_pregnancy_scare')?.req?.flags).toContain('hadIntimacy');
    expect(byId.get('cri_jealous_clash')?.req?.flags).toContain('hadIntimacy');

    // 禁奢法貂皮羞辱必须要求衣冠 >= 2
    expect(byId.get('manor_sumptuary_shame')?.req?.minTier).toBeGreaterThanOrEqual(2);

    // 涉及积雪/严寒的节点必须受限于秋冬 (seasonMod 不得包含 0 春 / 1 夏)
    for (const winterId of [
      'des_baron_bath',
      'slum_frozen_bard',
      'slum_night_theater',
      'palace_wine_cellar',
      'chu_grave_cross',
      'k_chu_grave_mother',
      'k_slum_frozen_serf'
    ]) {
      const mods = byId.get(winterId)?.req?.seasonMod;
      expect(mods, `${winterId} 缺少 seasonMod 季节门禁`).toBeDefined();
      expect(mods!.every(m => m === 2 || m === 3), `${winterId} 的 seasonMod 包含春夏: ${mods}`).toBe(true);
    }

    // 角色退场后不得复活（维拉/伊内丝/休伯特/托马斯/罗兰）
    expect(byId.get('manor_lady_poison')?.req?.not).toContain('veraGone');
    expect(byId.get('tav_wife_pledge')?.choices[2]?.req?.not).toContain('inesGone');
    expect(byId.get('chu_grave_cross')?.choices[2]?.req?.not).toContain('thomasFallen');
    expect(byId.get('tav_roland_theater')?.req?.not).toContain('rolandEnemy');
    expect(byId.get('cri_lonely_question')?.req?.not).toContain('inesGone');
    expect(byId.get('des_bailiff_bed')?.req?.not).toContain('hubertPoisoned');
    expect(byId.get('des_drunk_mercenary')?.req?.not).toContain('inesGone');
    expect(byId.get('cri_jealous_clash')?.req?.not).toContain('rolandEnemy');
    expect(byId.get('k_aly_roland_ambush')?.req?.not).toContain('kRolandDead');
    expect(byId.get('k_tav_ines_poultice')?.req?.not).toContain('inesGone');
    expect(byId.get('k_chu_baptism_roll')?.req?.not).toContain('thomasFallen');
    expect(byId.get('k_aly_vera_mother')?.req?.not).toContain('veraGone');
  });
});
