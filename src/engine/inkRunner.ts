import { Story } from 'inkjs';
import inkCompiled from '../data/inkCompiled.json';
import type { Fx, NpcDelta, NpcId, OriginId, SealKey } from '../data/schema';
import type { GameState } from './game';

export interface InkTheaterMeta {
  id: string;
  origin: OriginId;
  title: string;
  sub: string;
  scene: string;
  seal: SealKey;
  mood: 'dark' | 'luxury';
  reqHint: string;
  canLaunch: (st: GameState) => boolean;
}

export const INK_THEATERS: InkTheaterMeta[] = [
  {
    id: 'ink_manor_feast',
    origin: 'widow',
    title: '黑崖庄园 · 丝绒与骨髓夜宴',
    sub: '烤孔雀、红丝绒与被押上骨骰盘的农奴少女',
    scene: 'manor', seal: 'hart', mood: 'luxury',
    reqHint: '需衣冠 ≥ 丝绒珠翠，或持庄园请柬 / 罗兰情谊 ≥ 45',
    canLaunch: st => st.tier >= 3 || !!st.flags.manorPass || st.npc.roland.aff >= 45
  },
  {
    id: 'ink_hubert_midnight',
    origin: 'widow',
    title: '雨夜账房 · 门闩后的血账',
    sub: '子夜休伯特撬门行凶，短刀、毒酒与反杀抉择',
    scene: 'tavern', seal: 'scales', mood: 'dark',
    reqHint: '休伯特尚未倒台，且压迫度 ≥ 35% 或第 2 季后',
    canLaunch: st => !st.flags.hubertPoisoned && (st.pressure >= 35 || st.season >= 2)
  },
  {
    id: 'ink_thomas_confession',
    origin: 'widow',
    title: '告解室 · 隔栅后的失控',
    sub: '暴雨教堂与黑袍下失控的喘息，红蜡印的代价',
    scene: 'church', seal: 'chalice', mood: 'dark',
    reqHint: '托马斯未下狱，且情谊 ≥ 42',
    canLaunch: st => !st.flags.thomasFallen && st.npc.thomas.aff >= 42
  },
  {
    id: 'ink_roland_hearth',
    origin: 'widow',
    title: '壁炉与铁手套 · 猎手还是猎物',
    sub: '加斯科涅烈酒、十五枚足银与反客为主的权力博弈',
    scene: 'tavern', seal: 'hart', mood: 'luxury',
    reqHint: '未与罗兰决裂，且情谊 ≥ 35 或曾踏入黑崖庄园',
    canLaunch: st => !st.flags.rolandEnemy && (st.npc.roland.aff >= 35 || !!st.flags.manorPass)
  },
  {
    id: 'ink_slum_mercy',
    origin: 'widow',
    title: '城外疫坑 · 寒夜冻尸与活人价码',
    sub: '濒死母子、九枚银币的逃奴悬赏与人性底线拷问',
    scene: 'slum', seal: 'prism', mood: 'dark',
    reqHint: '随时可赴城外疫坑深夜触发',
    canLaunch: () => true
  },
  {
    id: 'ink_palace_auction',
    origin: 'widow',
    title: '主教行宫 · 赎罪券与银秤',
    sub: '金圣骨匣、饥荒囤粮入股与大主教隐秘情妇录',
    scene: 'palace', seal: 'chalice', mood: 'luxury',
    reqHint: '需衣冠 ≥ 呢绒体面，或体面 ≥ 62 / 持银坊荐信',
    canLaunch: st => st.tier >= 2 || st.dignity >= 62 || !!st.flags.palacePass
  },
  {
    id: 'ink_ines_reckoning',
    origin: 'widow',
    title: '楼上烛影 · 镜中的休伯特',
    sub: '伊内丝端来铜镜，直问你是否已活成自己最恨的怪物',
    scene: 'tavern', seal: 'moon', mood: 'dark',
    reqHint: '伊内丝仍在酒馆，且第 3 季后情谊 ≥ 48',
    canLaunch: st => !st.flags.inesGone && st.season >= 3 && st.npc.ines.aff >= 48
  },
  {
    id: 'ink_usury_cage',
    origin: 'widow',
    title: '银坊铁笼 · 复利绞索',
    sub: '伦巴第铁笼与马丁的油笑：借血债、卖邻契或屈辱抵息',
    scene: 'palace', seal: 'scales', mood: 'dark',
    reqHint: '存在债务或银先令 ≤ 8 时触发',
    canLaunch: st => st.debt > 0 || st.silver <= 8
  },
  {
    id: 'ink_velvet_price',
    origin: 'widow',
    title: '丝绒与喘息的价码',
    sub: '黑崖暖阁三方权贵竞价：放纵吞金还是砸杯逃入寒夜',
    scene: 'manor', seal: 'rose', mood: 'luxury',
    reqHint: '未与罗兰决裂，且自持 ≤ 55 或已踏入上层往来',
    canLaunch: st => !st.flags.rolandEnemy && (st.poise <= 55 || st.tier >= 2 || !!st.flags.manorPass || !!st.flags.martinFavour)
  },
  {
    id: 'ink_lonely_price',
    origin: 'widow',
    title: '寒夜孤灯 · 坚守到底值不值得？',
    sub: '断柴、孤立与伊内丝的泪：守身自由的终极灵魂拷问',
    scene: 'tavern', seal: 'moon', mood: 'dark',
    reqHint: '伊内丝仍在酒馆、第 2 季后，自持 ≥ 68 或承受孤寒重压',
    canLaunch: st => !st.flags.inesGone && st.season >= 2 && (st.poise >= 68 || st.traits.includes('unbroken_will') || st.traits.includes('scorned_prey'))
  },

  /* ---------- 私生佣兵 · 加文专属 Ink 深度剧场（Wave 3） ---------- */
  {
    id: 'ink_k_tourney',
    origin: 'knight',
    title: '黑崖比武场 · 泥血与绸带',
    sub: '无甲死斗、看台贵族的赌金与旧友断裂的膝骨',
    scene: 'manor', seal: 'scales', mood: 'luxury',
    reqHint: '第 1 季后随时可赴黑崖外围比武场触发',
    canLaunch: st => st.season >= 1
  },
  {
    id: 'ink_k_lady_chamber',
    origin: 'knight',
    title: '黑崖暖阁 · 丝绒下的项圈',
    sub: '男爵夫人深夜暗召：锦缎浴桶、烈酒与肉体换敕令的赤裸交易',
    scene: 'manor', seal: 'rose', mood: 'luxury',
    reqHint: '衣冠 ≥ 呢绒体面、或持庄园请柬 / 守则 ≤ 58',
    canLaunch: st => st.tier >= 2 || !!st.flags.manorPass || st.poise <= 58
  },
  {
    id: 'ink_k_deserter_camp',
    origin: 'knight',
    title: '疫坑废墟 · 自由连队的血债',
    sub: '法兰西旧部围住你：带头洗劫粮仓分赃，还是提他们的人头领赏',
    scene: 'slum', seal: 'prism', mood: 'dark',
    reqHint: '随时可赴城外疫坑深夜触发',
    canLaunch: () => true
  },
  {
    id: 'ink_k_ines_loft',
    origin: 'knight',
    title: '马厩阁楼 · 寒夜草堆与铁誓',
    sub: '伊内丝替你敷箭伤，底层最真实的体温与虚无姓氏的拉扯',
    scene: 'tavern', seal: 'moon', mood: 'dark',
    reqHint: '伊内丝仍在酒馆，且情谊 ≥ 48 或第 2 季后',
    canLaunch: st => !st.flags.inesGone && (st.npc.ines.aff >= 48 || st.season >= 2)
  }
];

export function getOriginTheaters(origin: OriginId): InkTheaterMeta[] {
  return INK_THEATERS.filter(t => t.origin === origin);
}

export interface InkParsedEffects {
  title?: string;
  scene?: string;
  seal?: SealKey;
  mood?: 'dark' | 'luxury';
  fx: Fx;
  npc: Record<string, NpcDelta>;
  gain: string[];
  lose: string[];
  set: string[];
  clear: string[];
  trait: string[];
  loseTrait: string[];
  debtDelta: number;
  chronicle?: string;
}

export interface InkView {
  knotId: string;
  title: string;
  scene: string;
  seal: SealKey;
  mood: 'dark' | 'luxury';
  paragraphs: string[];
  choices: { idx: number; text: string }[];
  done: boolean;
  fxSummaries: string[];
}

export function parseInkTags(tags: string[]): InkParsedEffects {
  const res: InkParsedEffects = {
    fx: {},
    npc: {},
    gain: [],
    lose: [],
    set: [],
    clear: [],
    trait: [],
    loseTrait: [],
    debtDelta: 0
  };
  for (const raw of tags) {
    const sep = raw.indexOf(':');
    if (sep < 0) continue;
    const key = raw.slice(0, sep).trim().toLowerCase();
    const val = raw.slice(sep + 1).trim();
    if (key === 'title') res.title = val;
    else if (key === 'scene') res.scene = val;
    else if (key === 'seal') res.seal = val as SealKey;
    else if (key === 'mood' && (val === 'dark' || val === 'luxury')) res.mood = val;
    else if (key === 'chronicle') res.chronicle = val;
    else if (key === 'debt') res.debtDelta += Number(val) || 0;
    else if (key === 'fx') {
      for (const part of val.split(',')) {
        const [k, n] = part.split('=').map(s => s.trim());
        if (k && n != null) {
          const num = Number(n);
          if (!Number.isNaN(num)) (res.fx as Record<string, number>)[k] = ((res.fx as Record<string, number>)[k] ?? 0) + num;
        }
      }
    } else if (key === 'npc') {
      for (const part of val.split(',')) {
        const [lhs, n] = part.split('=').map(s => s.trim());
        if (!lhs || n == null) continue;
        const [id, field] = lhs.split('.') as [NpcId, 'aff' | 'sus'];
        const num = Number(n);
        if (!id || !field || Number.isNaN(num)) continue;
        res.npc[id] = res.npc[id] || {};
        res.npc[id][field] = (res.npc[id][field] ?? 0) + num;
      }
    } else if (key === 'gain') {
      for (const g of val.split(',').map(s => s.trim()).filter(Boolean)) res.gain.push(g);
    } else if (key === 'lose') {
      for (const l of val.split(',').map(s => s.trim()).filter(Boolean)) res.lose.push(l);
    } else if (key === 'set') {
      for (const f of val.split(',').map(s => s.trim()).filter(Boolean)) res.set.push(f);
    } else if (key === 'clear') {
      for (const f of val.split(',').map(s => s.trim()).filter(Boolean)) res.clear.push(f);
    } else if (key === 'trait') {
      for (const t of val.split(',').map(s => s.trim()).filter(Boolean)) res.trait.push(t);
    } else if (key === 'losetrait') {
      for (const t of val.split(',').map(s => s.trim()).filter(Boolean)) res.loseTrait.push(t);
    }
  }
  return res;
}

let cachedStory: Story | null = null;

export class InkSession {
  public story: Story;
  public view: InkView;

  constructor(knotId: string, st: GameState) {
    if (!cachedStory) {
      cachedStory = new Story(inkCompiled as unknown as Record<string, unknown>);
    } else {
      cachedStory.ResetState();
    }
    this.story = cachedStory;
    const meta = INK_THEATERS.find(t => t.id === knotId);
    // 注入当前账簿状态给 Ink 变量，使剧情台词与隐藏选项实时响应季节、财力、心肠、自持与道具
    const vars: Record<string, number> = {
      silver: st.silver,
      dignity: st.dignity,
      infamy: st.infamy,
      sanity: st.sanity,
      pressure: st.pressure,
      health: st.health,
      heart: st.heart,
      poise: st.poise,
      tier: st.tier,
      debt: st.debt,
      season_mod: (st.season - 1) % 4,
      ines_here: st.flags.inesGone ? 0 : 1,
      had_intimacy: st.flags.hadIntimacy ? 1 : 0,
      has_manor: st.flags.manorPass ? 1 : 0,
      has_poison: st.items.includes('bitter_draught') ? 1 : 0,
      has_venom: st.items.includes('blade_venom') ? 1 : 0,
      has_spur: st.items.includes('father_spur') ? 1 : 0,
      has_deed: st.proofs.includes('forged_deed') || st.proofs.includes('clerk_testimony') ? 1 : 0,
      is_ruthless: st.heart <= 30 || st.traits.includes('cold_heart') ? 1 : 0,
      aff_hubert: st.npc.hubert.aff,
      aff_martin: st.npc.martin.aff,
      aff_ines: st.npc.ines.aff,
      aff_thomas: st.npc.thomas.aff,
      aff_roland: st.npc.roland.aff,
      aff_vera: st.npc.vera.aff
    };
    for (const [k, v] of Object.entries(vars)) {
      try {
        this.story.variablesState[k] = v;
      } catch {}
    }

    this.view = {
      knotId,
      title: meta?.title ?? '暗夜剧场',
      scene: meta?.scene ?? 'tavern',
      seal: meta?.seal ?? 'hart',
      mood: meta?.mood ?? 'dark',
      paragraphs: [],
      choices: [],
      done: false,
      fxSummaries: []
    };

    this.story.ChoosePathString(knotId);
  }

  public step(): InkParsedEffects {
    const collectedTags: string[] = [];
    while (this.story.canContinue) {
      const line = (this.story.Continue() ?? '').trim();
      if (line) this.view.paragraphs.push(line);
      if (this.story.currentTags?.length) {
        collectedTags.push(...this.story.currentTags);
      }
    }
    const parsed = parseInkTags(collectedTags);
    if (parsed.title) this.view.title = parsed.title;
    if (parsed.scene) this.view.scene = parsed.scene;
    if (parsed.seal) this.view.seal = parsed.seal;
    if (parsed.mood) this.view.mood = parsed.mood;

    this.view.choices = this.story.currentChoices.map((c, idx) => ({ idx, text: c.text }));
    this.view.done = !this.story.canContinue && this.story.currentChoices.length === 0;
    return parsed;
  }

  public choose(idx: number): InkParsedEffects {
    this.story.ChooseChoiceIndex(idx);
    return this.step();
  }
}
