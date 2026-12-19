import type { Check, Choice, Cond, Difficulty, Fx, LocKey, NpcDelta, NpcId, OriginId, Outcome, SealKey, StoryNode } from '../data/schema';
import {
  CFG,
  DIFFICULTIES,
  DISASTERS,
  ENDINGS,
  ITEMS,
  LOCS,
  NPCS,
  PROOFS,
  SEASONS,
  STATS,
  TIERS,
  TRAITS,
  UPGRADES,
  VENTURES,
  VERSION,
  type DisasterDef,
  type VentureDef
} from '../data/world';
import { getOriginProfile } from '../data/origins';
import { STORY_NODES } from '../data/storylets';
import type { InkParsedEffects } from './inkRunner';

export interface NpcState {
  aff: number;
  sus: number;
  dug: boolean;
}

export interface TrialState {
  round: 1 | 2 | 3;
  targetMod: number;
  notes: string[];
  early?: boolean;
}

export interface ChronicleEntry {
  season: number;
  date: string;
  title: string;
  text: string;
  tone: 'dark' | 'mercy' | 'luxury' | 'crisis';
}

export interface GameState {
  v: string;
  origin: OriginId;
  difficulty: Difficulty;
  seed: number;
  season: number;
  ap: number;
  nightAp: number;
  silver: number;
  dignity: number;
  infamy: number;
  sanity: number;
  pressure: number;
  health: number;
  heart: number;
  poise: number;
  tier: 0 | 1 | 2 | 3;
  maxTierEver: number;
  debt: number;
  traits: string[];
  disasterId: string;
  endless: boolean;
  maxSlots: number;
  debtSeasons: number;
  npc: Record<NpcId, NpcState>;
  proofs: string[];
  items: string[];
  flags: Record<string, boolean>;
  seen: Record<string, number>;
  done: Record<string, boolean>;
  doneTheaters: Record<string, boolean>;
  queued: { id: string; due: number }[];
  pendingLoc: Partial<Record<LocKey, string>>;
  codex: Record<string, boolean>;
  activeEvent: { id: string; crisis: boolean; beat?: boolean; night?: boolean } | null;
  trial: TrialState | null;
  logs: string[];
  chronicle: ChronicleEntry[];
  ending: string | null;
}

export interface Prefs {
  font: 'std' | 'lg';
  motion: boolean;
  bgm: boolean;
  sfx: boolean;
  exactHints: boolean;
}

export interface MetaProfile {
  codex: Record<string, boolean>;
  endings: Record<string, boolean>;
  theaters: Record<string, boolean>;
  runs: number;
  wins: number;
  bestSilver: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const cap = (v: number) => clamp(Math.round(v), 0, 100);

export function nextRand(st: GameState): number {
  let t = (st.seed = (st.seed + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function getDisaster(st: GameState): DisasterDef {
  return DISASTERS.find(d => d.id === st.disasterId) ?? DISASTERS[0];
}

export function pickSeasonDisaster(st: GameState): DisasterDef {
  if (st.season === 0) return DISASTERS[0];
  if (st.season === 9) return DISASTERS.find(d => d.id === 'reckoning_eve') ?? DISASTERS[0];
  // 按季节气候加权抽取历史灾变，避免连续两季完全重复
  const isWinter = st.season % 4 === 3;
  const pool = DISASTERS.filter(d => d.id !== 'calm_spring' && d.id !== 'reckoning_eve' && d.id !== st.disasterId);
  if (isWinter && nextRand(st) < 0.45) {
    const wf = pool.find(d => d.id === 'winter_famine');
    if (wf) return wf;
  }
  return pool[Math.floor(nextRand(st) * pool.length)] ?? DISASTERS[1];
}

export function fresh(seed?: number, difficulty: Difficulty = 'chronicle', origin: OriginId = 'widow'): GameState {
  const prof = getOriginProfile(origin);
  const npc = {} as Record<NpcId, NpcState>;
  for (const p of NPCS) {
    const ov = prof.npcOverrides?.[p.id]?.init;
    npc[p.id] = { aff: ov?.aff ?? p.init.aff, sus: ov?.sus ?? p.init.sus, dug: false };
  }
  return {
    v: VERSION,
    origin,
    difficulty,
    seed: ((seed ?? 0) >>> 0) || (Date.now() & 0x7fffffff) || 1362,
    season: 0,
    ap: CFG.ap,
    nightAp: CFG.nightAp,
    silver: prof.start.silver,
    dignity: prof.start.dignity,
    infamy: prof.start.infamy,
    sanity: prof.start.sanity,
    pressure: prof.start.pressure,
    health: prof.start.health,
    heart: prof.start.heart,
    poise: prof.start.poise,
    tier: prof.start.tier,
    maxTierEver: prof.start.tier,
    debt: 0,
    traits: [],
    disasterId: 'calm_spring',
    endless: false,
    maxSlots: CFG.slots,
    debtSeasons: 0,
    npc,
    proofs: [...prof.start.proofs],
    items: [...prof.start.items],
    flags: {},
    seen: {},
    done: {},
    doneTheaters: {},
    queued: [],
    pendingLoc: {},
    codex: {},
    activeEvent: null,
    trial: null,
    logs: [...prof.startLogs],
    chronicle: [
      {
        season: 0,
        date: '1362 年 · 春季',
        title: prof.openingChronicle.title,
        text: prof.openingChronicle.text,
        tone: prof.openingChronicle.tone
      }
    ],
    ending: null
  };
}

export function getStatMeta(st: GameState, key: string): { name: string; short?: string; unit?: string; rule: string } {
  const base = STATS[key] ?? STATS.silver;
  const ov = getOriginProfile(st.origin).statOverrides?.[key];
  return ov ? { ...base, name: ov.name, rule: ov.rule } : base;
}

export function getLocMeta(st: GameState, loc: LocKey) {
  const base = LOCS[loc];
  const ov = getOriginProfile(st.origin).locOverrides?.[loc];
  return ov ? { ...base, name: ov.name ?? base.name, hint: ov.hint ?? base.hint } : base;
}

export function getNpcMeta(st: GameState, id: NpcId) {
  const base = NPCS.find(x => x.id === id)!;
  const ov = getOriginProfile(st.origin).npcOverrides?.[id];
  if (!ov) return base;
  return {
    ...base,
    role: ov.role ?? base.role,
    hint: ov.hint ?? base.hint,
    favor: ov.favor ?? base.favor,
    lines: ov.lines ?? base.lines
  };
}

export function getUpgradeMeta(st: GameState, id: string) {
  const base = UPGRADES.find(x => x.id === id)!;
  const ov = getOriginProfile(st.origin).upgrades?.[id];
  return ov ? { ...base, ...ov } : base;
}

export function getVentureMeta(st: GameState, id: VentureDef['id']): VentureDef {
  const base = VENTURES.find(x => x.id === id)!;
  const ov = getOriginProfile(st.origin).ventures?.[id];
  return ov ? { ...base, ...ov } : base;
}

export function nodeMatchesOrigin(node: StoryNode, origin: OriginId): boolean {
  if (!node.origin || node.origin.length === 0) return origin === 'widow';
  return node.origin.includes(origin);
}

export function addChronicle(st: GameState, title: string, text: string, tone: ChronicleEntry['tone'] = 'dark'): void {
  st.chronicle.push({ season: st.season, date: dateText(st), title, text, tone });
  if (st.chronicle.length > 60) st.chronicle.shift();
}

export function addTrait(st: GameState, id: string): void {
  if (!TRAITS[id]) return;
  if (!st.traits.includes(id)) st.traits.push(id);
}

export function removeTrait(st: GameState, id: string): void {
  st.traits = st.traits.filter(x => x !== id);
}

/* ---------- 人物在场/退场状态 ---------- */
export function npcStatus(st: GameState, id: NpcId): { gone: boolean; badge: string; epitaph: string } {
  if (id === 'ines' && st.flags.inesGone) {
    return { gone: true, badge: '已遭流放', epitaph: '「柜台后空了下来，只剩墙角那只她摔碎的陶碗。再无人替你听楼上的梦话。」' };
  }
  if (id === 'thomas' && st.flags.thomasFallen) {
    return { gone: true, badge: '革职下狱', epitaph: '「法衣已被教会差役剥去，人在主教地牢里啃黑面包。新任神父冰冷刻板，从不看你。」' };
  }
  if (id === 'vera' && st.flags.veraGone) {
    return { gone: true, badge: '枷锁示众', epitaph: '「后巷药屋已贴上教会封条，草药味散尽。她被锁上集市颈手枷那天，只用那只好眼死剐着你。」' };
  }
  if (id === 'hubert' && st.flags.hubertPoisoned) {
    return { gone: true, badge: '卧床/已故', epitaph: '「他再没力气提着传票来砸门了。河谷里都在传，这是黑死病旧疫索了他的命。」' };
  }
  if (id === 'roland' && st.flags.kRolandDead) {
    return { gone: true, badge: '横尸黑崖', epitaph: '「普瓦捷的血债终于清了。他穿着丝绒衬衣倒在泥地里，再也没法骑着战马在河谷耀武扬威。」' };
  }
  return { gone: false, badge: '', epitaph: '' };
}

export function fmtDelta(k: string, d?: number): string {
  if (!d) return '';
  const s = STATS[k];
  if (!s) return '';
  const sign = d > 0 ? '+' : '−';
  const n = Math.abs(d);
  if (s.unit) return `${s.name} ${sign}${n}${s.unit}`;
  return `${s.name} ${sign}${n}`;
}

export function fmtFx(fx?: Fx, npcFx?: Record<string, NpcDelta>): string {
  const out: string[] = [];
  if (fx) {
    for (const k of ['silver', 'dignity', 'infamy', 'sanity', 'pressure', 'health', 'heart', 'poise'] as const) {
      if (fx[k]) out.push(fmtDelta(k, fx[k]));
    }
  }
  if (npcFx) {
    for (const [id, d] of Object.entries(npcFx)) {
      const p = NPCS.find(x => x.id === id);
      const name = p ? p.name : id;
      if (d.aff) out.push(`${name}情谊 ${d.aff > 0 ? '+' : '−'}${Math.abs(d.aff)}`);
      if (d.sus) out.push(`${name}戒心 ${d.sus > 0 ? '+' : '−'}${Math.abs(d.sus)}`);
    }
  }
  return out.join(' · ');
}

export function dateText(st: GameState): string {
  const y = CFG.startYear + Math.floor(st.season / 4);
  return `${y} 年 · ${SEASONS[st.season % 4]}季`;
}

export function remSeasons(st: GameState): number {
  if (st.endless) return 0;
  return Math.max(0, CFG.seasons - st.season);
}

export function effectiveTarget(st: GameState): number {
  const baseTarget = DIFFICULTIES[st.difficulty]?.target ?? CFG.target;
  const advMod = st.flags.hasAdvocate ? -6 : 0;
  const nerveMod = st.traits.includes('iron_nerve') ? -4 : 0;
  const mod = st.trial ? st.trial.targetMod : 0;
  return Math.max(36, baseTarget + advMod + nerveMod + mod);
}

export function choiceCost(st: GameState, ch: Choice): number {
  if (!ch.cost) return 0;
  if (ch.veraPrice && st.flags.veraDiscount) return Math.max(1, Math.floor(ch.cost / 2));
  return ch.cost;
}

/* ---------- 双层地图进入门槛（贫穷 vs 奢靡壁垒） ---------- */
export function canEnterLoc(st: GameState, loc: LocKey): { ok: boolean; needBribe: boolean; bribeCost: number; reason: string } {
  const L = LOCS[loc];
  if (!L || L.realm === 'low') return { ok: true, needBribe: false, bribeCost: 0, reason: '' };
  if (loc === 'palace') {
    if (st.tier >= 2 || st.dignity >= 65 || st.flags.palacePass) {
      return { ok: true, needBribe: false, bribeCost: 0, reason: '' };
    }
    if (st.tier === 0) return { ok: false, needBribe: false, bribeCost: 0, reason: '衣衫褴褛被卫兵持矛轰出（需先置办衣冠）' };
    const bribe = L.bribeCost ?? 3;
    if (st.silver >= bribe) return { ok: true, needBribe: true, bribeCost: bribe, reason: `未达呢绒衣冠 · 贿赂门卫 ${bribe} 银先令可入` };
    return { ok: false, needBribe: false, bribeCost: bribe, reason: `需「呢绒体面」衣冠、体面 ≥65 或 ${bribe} 银先令打点门卫` };
  }
  if (loc === 'manor') {
    if (st.tier >= 3 || st.npc.roland.aff >= 50 || st.flags.manorPass) {
      return { ok: true, needBribe: false, bribeCost: 0, reason: '' };
    }
    if (st.tier === 0) return { ok: false, needBribe: false, bribeCost: 0, reason: '褴褛贱民不得靠近黑崖庄园半步' };
    const bribe = L.bribeCost ?? 6;
    if (st.silver >= bribe) return { ok: true, needBribe: true, bribeCost: bribe, reason: `未着丝绒珠翠 · 打点管家 ${bribe} 银先令混入偏厅` };
    return { ok: false, needBribe: false, bribeCost: bribe, reason: `需「丝绒珠翠」衣冠、庄园请柬、罗兰情谊 ≥50 或 ${bribe} 银先令` };
  }
  return { ok: true, needBribe: false, bribeCost: 0, reason: '' };
}

function getVal(st: GameState, key: string): number {
  if (key.includes('.')) {
    const [id, field] = key.split('.') as [NpcId, 'aff' | 'sus'];
    return st.npc[id] ? st.npc[id][field] : 0;
  }
  return (st as unknown as Record<string, number>)[key] ?? 0;
}

export function testCond(st: GameState, cond?: Cond): boolean {
  if (!cond) return true;
  if (cond.season && (st.season < cond.season[0] || st.season > cond.season[1])) return false;
  if (cond.seasonMod && !cond.seasonMod.includes(st.season % 4)) return false;
  if (cond.min) {
    for (const [k, v] of Object.entries(cond.min)) if (getVal(st, k) < v) return false;
  }
  if (cond.max) {
    for (const [k, v] of Object.entries(cond.max)) if (getVal(st, k) > v) return false;
  }
  if (cond.flags && !cond.flags.every(f => !!st.flags[f])) return false;
  if (cond.not && cond.not.some(f => !!st.flags[f])) return false;
  if (cond.proof && !st.proofs.includes(cond.proof)) return false;
  if (cond.proofAny && !cond.proofAny.some(p => st.proofs.includes(p))) return false;
  if (cond.noProof && st.proofs.includes(cond.noProof)) return false;
  if (cond.item && !st.items.includes(cond.item)) return false;
  if (cond.noItem && st.items.includes(cond.noItem)) return false;
  if (cond.trait && !st.traits.includes(cond.trait)) return false;
  if (cond.noTrait && st.traits.includes(cond.noTrait)) return false;
  if (cond.minTier != null && st.tier < cond.minTier) return false;
  if (cond.maxTier != null && st.tier > cond.maxTier) return false;
  if (cond.disaster && st.disasterId !== cond.disaster) return false;
  if (cond.minDebt != null && st.debt < cond.minDebt) return false;
  if (cond.slot && st.proofs.length >= st.maxSlots) return false;
  return true;
}

export function checkRate(st: GameState, chk?: Check): number {
  if (!chk) return 100;
  if (chk.auto && testCond(st, chk.auto)) return 100;
  const val = chk.npc
    ? st.npc[chk.npc]?.[chk.key ?? 'aff'] ?? 0
    : chk.stat
      ? st[chk.stat]
      : 0;
  let pct = CFG.check.base + (val - chk.dc) * CFG.check.k;
  if (st.sanity <= CFG.check.dazedAt && chk.stat !== 'sanity') pct -= CFG.check.dazedPenalty;
  if (st.health <= CFG.check.sickAt && chk.stat !== 'health') pct -= CFG.check.sickPenalty;
  if (st.traits.includes('iron_nerve')) pct += 8;
  if (st.traits.includes('cold_heart') && chk.stat === 'infamy') pct += 12;
  if (st.traits.includes('velvet_bait') && (chk.npc === 'roland' || chk.stat === 'dignity')) pct += 12;
  if (st.traits.includes('crimson_allure') && (chk.npc === 'roland' || chk.npc === 'martin' || chk.stat === 'dignity')) pct += 15;
  if (st.traits.includes('blood_hound') && (chk.stat === 'infamy' || chk.stat === 'health')) pct += 15;
  if (st.traits.includes('gilded_stallion') && (chk.npc === 'roland' || chk.stat === 'dignity')) pct += 15;
  return clamp(Math.round(pct), CFG.check.min, CFG.check.max);
}

export function checkLabel(st: GameState, chk?: Check): string {
  if (!chk) return '';
  if (chk.auto && testCond(st, chk.auto)) return '稳妥（已有凭据/人情）';
  const rate = checkRate(st, chk);
  const statName = chk.npc
    ? `${NPCS.find(p => p.id === chk.npc)?.name ?? chk.npc}${STATS[chk.key ?? 'aff'].name}`
    : getStatMeta(st, chk.stat ?? 'dignity').name;
  if (st.difficulty === 'ironblood') {
    const band = rate >= 75 ? '较有把握' : rate >= 50 ? '胜负难料' : '凶多吉少';
    return `${statName}检定 · ${band}`;
  }
  return `${statName}检定 · 胜算 ${rate}%`;
}

export function choiceState(st: GameState, ch: Choice): { ok: boolean; reason: string; cost: number } {
  const cost = choiceCost(st, ch);
  if (st.ending) return { ok: false, reason: '账簿已封存', cost };
  if (cost && st.silver < cost) return { ok: false, reason: `需 ${cost} 银先令`, cost };
  if (ch.req && !testCond(st, ch.req)) {
    if (ch.req.slot && st.proofs.length >= st.maxSlots) return { ok: false, reason: '把柄暗格已满', cost };
    if (ch.req.proof) return { ok: false, reason: `需把柄「${PROOFS[ch.req.proof]?.name}」`, cost };
    if (ch.req.proofAny) return { ok: false, reason: '缺少对应把柄', cost };
    if (ch.req.minTier != null) return { ok: false, reason: `需衣冠「${TIERS[ch.req.minTier]?.name}」`, cost };
    return { ok: false, reason: '条件未满足', cost };
  }
  return { ok: true, reason: '', cost };
}

function syncHeartTraits(st: GameState): void {
  if (st.heart <= 25 && !st.traits.includes('cold_heart')) {
    addTrait(st, 'cold_heart');
    addChronicle(st, '心肠彻底冷硬', '你已不再为穷人的哭嚎动容。在圣裘德河谷，活下来的往往是最冷酷的那一个。', 'dark');
  }
  if (st.origin === 'knight') {
    if (st.poise <= 30 && !st.traits.includes('blood_hound')) {
      addTrait(st, 'blood_hound');
      addChronicle(st, '黑崖疯犬', '你扯下了那层无人承认的骑士皮。刀口舔血与暖阁纵欲换来了成堆银币，暗处仇家的刀锋也越逼越近。', 'dark');
    }
    if (st.poise >= 80 && !st.traits.includes('oath_keeper')) {
      addTrait(st, 'oath_keeper');
      addChronicle(st, '铁誓野种', '面对漫天羞辱与饥寒逼迫，你没有违背过一条骑士戒律。贵族嘲笑你愚蠢，追杀与孤寒如铁般压在肩头。', 'mercy');
    }
    return;
  }
  if (st.poise <= 30 && !st.traits.includes('crimson_allure')) {
    addTrait(st, 'crimson_allure');
    addChronicle(st, '欲海浮沉', '你一次次用身体与红烛撬开男人的钱袋与特权，却隐约听见暗处群狼互咬的喘息。', 'luxury');
  }
  if (st.poise >= 80 && !st.traits.includes('unbroken_will')) {
    addTrait(st, 'unbroken_will');
    addChronicle(st, '孤灯自持', '面对漫天觊觎与寒冬压迫，你没有交出一寸自由之身。代价沉重如铁，前路一片孤寒。', 'mercy');
  }
}

function applyOutcome(st: GameState, out: Partial<Outcome>, cost = 0): void {
  if (cost) st.silver -= cost;
  if (out.fx) {
    if (out.fx.silver) st.silver += out.fx.silver;
    if (out.fx.dignity) st.dignity = cap(st.dignity + out.fx.dignity);
    if (out.fx.infamy) st.infamy = cap(st.infamy + out.fx.infamy);
    if (out.fx.sanity) st.sanity = cap(st.sanity + out.fx.sanity);
    if (out.fx.pressure) st.pressure = cap(st.pressure + out.fx.pressure);
    if (out.fx.health) st.health = cap(st.health + out.fx.health);
    if (out.fx.heart) st.heart = cap(st.heart + out.fx.heart);
    if (out.fx.poise) st.poise = cap(st.poise + out.fx.poise);
  }
  if (out.debt) st.debt = Math.max(0, st.debt + out.debt);
  if (out.npc) {
    for (const [id, d] of Object.entries(out.npc)) {
      const ns = st.npc[id as NpcId];
      if (!ns) continue;
      if (d.aff) ns.aff = cap(ns.aff + d.aff);
      if (d.sus) ns.sus = cap(ns.sus + d.sus);
    }
  }
  if (out.gain) {
    for (const g of out.gain) {
      if (g === 'slot') st.maxSlots = Math.min(6, st.maxSlots + 1);
      else if (g.startsWith('proof:')) {
        const pid = g.slice(6);
        if (!st.proofs.includes(pid) && st.proofs.length < st.maxSlots) st.proofs.push(pid);
      } else if (g.startsWith('item:')) {
        const iid = g.slice(5);
        if (!st.items.includes(iid)) st.items.push(iid);
      }
    }
  }
  if (out.lose) {
    for (const l of out.lose) {
      if (l.startsWith('item:')) st.items = st.items.filter(x => x !== l.slice(5));
      else if (l.startsWith('proof:')) st.proofs = st.proofs.filter(x => x !== l.slice(6));
    }
  }
  if (out.set) for (const f of out.set) st.flags[f] = true;
  if (out.clear) for (const f of out.clear) delete st.flags[f];
  if (out.trait) for (const t of out.trait) addTrait(st, t);
  if (out.loseTrait) for (const t of out.loseTrait) removeTrait(st, t);
  if (out.queue) {
    for (const [nid, delay] of out.queue) {
      if (!st.done[nid] && !st.queued.some(q => q.id === nid)) {
        st.queued.push({ id: nid, due: st.season + (delay || 0) });
      }
    }
  }
  if (out.chronicle) {
    const tone = (out.fx?.heart ?? 0) >= 8 ? 'mercy' : (out.fx?.heart ?? 0) <= -8 ? 'dark' : 'luxury';
    addChronicle(st, '河谷手记', out.chronicle, tone);
  }
  syncHeartTraits(st);
}

export function applyInkEffects(st: GameState, eff: InkParsedEffects, title: string): { fxText: string; crash: string | null } {
  applyOutcome(st, {
    fx: eff.fx,
    npc: eff.npc,
    gain: eff.gain,
    lose: eff.lose,
    set: eff.set,
    clear: eff.clear,
    trait: eff.trait,
    loseTrait: eff.loseTrait,
    debt: eff.debtDelta || undefined,
    chronicle: eff.chronicle
  });
  const fxText = fmtFx(eff.fx, eff.npc) + (eff.debtDelta ? `${fmtFx(eff.fx, eff.npc) ? ' · ' : ''}债务 ${eff.debtDelta > 0 ? '+' : '−'}${Math.abs(eff.debtDelta)}` : '');
  if (fxText) st.logs.push(`【剧场 · ${title}】${fxText}`);
  const crash = checkCrash(st);
  return { fxText, crash };
}

/* ---------- 衣冠/生活水准切换与高利贷借还 ---------- */
export function setTier(st: GameState, level: 0 | 1 | 2 | 3) {
  if (st.ending || st.trial) return { error: '账簿已封存' };
  const target = TIERS[level];
  if (!target) return { error: '未知衣冠档位' };
  if (st.tier === level) return { error: '当前已是此水准' };
  const isUp = level > st.tier;
  const needBuy = isUp && level > st.maxTierEver ? target.buyCost : 0;
  if (needBuy > 0 && st.silver < needBuy) return { error: `初次置办需 ${needBuy} 银先令` };
  if (needBuy > 0) st.silver -= needBuy;
  const prev = st.tier;
  st.tier = level;
  if (level > st.maxTierEver) st.maxTierEver = level;
  if (prev >= 3 && level <= 1) {
    addTrait(st, 'gilded_envy');
    st.sanity = cap(st.sanity - 8);
    addChronicle(st, '由奢入俭之痛', '脱下丝绒貂皮换回粗麻旧裙，冷风瞬间刺透骨髓。尝过上层酒肉再跌回泥沼，比从未拥有更折磨人。', 'dark');
  }
  const msg = needBuy
    ? `耗费 ${needBuy} 银先令置办「${target.name}」：${target.accessNote}。`
    : `生活水准调整为「${target.name}」（每季维持 −${target.upkeep} 银先令）。`;
  st.logs.push(msg);
  return { msg, tier: target };
}

export function borrowLoan(st: GameState, principal: number) {
  if (st.ending || st.trial) return { error: '账簿已封存' };
  if (principal <= 0) return { error: '金额无效' };
  if (st.debt + principal > CFG.crash.maxDebt) return { error: '银坊嫌你债台高筑，拒绝再借' };
  st.silver += principal;
  st.debt += principal;
  addTrait(st, 'usury_mark');
  const msg = `向伦巴第银坊借入 ${principal} 银先令救命（当前总债 ${st.debt}，每季复利 35%）。`;
  st.logs.push(msg);
  addChronicle(st, '按下银坊红指印', msg, 'crisis');
  return { msg };
}

export function repayDebt(st: GameState, amount: number) {
  if (st.ending || st.trial) return { error: '账簿已封存' };
  if (st.debt <= 0) return { error: '当前并无高利贷债务' };
  const pay = Math.min(st.debt, amount);
  if (st.silver < pay) return { error: `银先令不足（需 ${pay}）` };
  st.silver -= pay;
  st.debt -= pay;
  if (st.debt === 0) removeTrait(st, 'usury_mark');
  const msg = st.debt === 0 ? `还清最后 ${pay} 银先令高利贷，撕毁了伦巴第银坊借据！` : `偿还 ${pay} 银先令债务，尚余 ${st.debt} 银先令。`;
  st.logs.push(msg);
  return { msg };
}

/* ---------- 自由生计 / 暗黑营生（沙盒主动玩法） ---------- */
export function runVenture(st: GameState, id: VentureDef['id']) {
  if (st.ending || st.trial) return { error: '账簿已封存' };
  const v = getVentureMeta(st, id);
  if (!v) return { error: '未知营生' };
  if (v.apType === 'day' && st.ap <= 0) return { error: '本季昼行烛火已尽' };
  if (v.apType === 'night' && st.nightAp <= 0) return { error: '本季深夜暗火已尽' };
  if (v.cost > 0 && st.silver < v.cost) return { error: `需 ${v.cost} 银先令本钱` };
  if (id === 'usury_lend' && st.flags.loanOut) return { error: '本季血钱已放出，静待下季催收' };

  if (v.apType === 'day') st.ap--;
  else st.nightAp--;
  if (v.cost > 0) st.silver -= v.cost;

  const isK = st.origin === 'knight';
  const title = v.name;
  let text = '';
  let fx: Fx = {};
  const roll = nextRand(st);

  if (id === 'adulterate') {
    const gain = 5 + Math.floor(roll * 3);
    if (roll < 0.28) {
      fx = { silver: gain, heart: -10, infamy: 9, dignity: -4, sanity: -3, ...(isK ? { poise: -4 } : {}) };
      text = isK
        ? `你提剑砸开欠债佃户的木门拖走耕牛，抽成 ${gain} 银先令。老农扑上来死抱牛角，被你剑柄砸裂额骨，骂声传遍全村。`
        : `你往馊麦酒里多加了半勺铅白与苦艾，赚进 ${gain} 银先令。当夜两个老泥瓦匠腹痛吐血倒在巷口，流言瞬间炸开。`;
      addChronicle(st, isK ? '血手催债' : '铅糖毒酒', isK ? '替放贷恶棍砸门抢牛，打伤老农换来几枚脏银。' : '为了几枚银币在劣酒中掺入过量铅糖，两名雇工吐血倒地。', 'dark');
    } else {
      fx = { silver: gain, heart: -8, infamy: 5, ...(isK ? { poise: -3 } : {}) };
      text = isK
        ? `你按着剑柄往欠债人门槛上一站，那户人家吓得立刻交出藏在草垛底下的麦袋与银币。你分得 ${gain} 银先令抽成。`
        : `掺了铅糖与苦艾的烈酒甜得发腻，醉汉们喝得东倒西歪竟连呼过瘾。钱箱里悄然多出 ${gain} 银先令。`;
    }
  } else if (id === 'usury_lend') {
    st.flags.loanOut = true;
    fx = { heart: -10, infamy: 5, dignity: -2, ...(isK ? { poise: -3 } : {}) };
    text = isK
      ? '你投下五枚银先令与渡口地痞合伙设卡抽头，过河的盐贩与农夫咬牙切齿地交出买路契。下季连本带利收回九枚。'
      : '你把五枚银先令放给交不起租的村邻，让他按指印承诺下季连本带利还回九枚。他屈膝画着十字道谢，抬眼时眸底却满是绝望的恨意。';
    addChronicle(st, isK ? '渡口抽血' : '私放印子钱', isK ? '与地痞合伙在渡口强收护路血钱。' : '你趁乱向走投无路的邻居放了八成季息的印子钱。', 'dark');
  } else if (id === 'dice_den') {
    const winRate = clamp(46 + (st.infamy >= 45 ? 12 : 0) + (st.traits.includes('iron_nerve') || st.traits.includes('blood_hound') ? 8 : 0), 25, 78);
    if (roll * 100 <= winRate) {
      fx = { silver: 11, infamy: 4, sanity: 3 };
      text = '暗巷地窖烟雾缭绕，你盯着醉醺醺的雇佣兵袖口连赢三把，一把搂回十一枚染汗的银先令（净赚 6 银先令）！';
    } else {
      fx = { infamy: 3, sanity: -5, health: -4 };
      text = '对面溃兵使了灌铅骨骰，你五枚先令本钱眨眼输光，争执时还挨了一记重拳。';
    }
  } else if (id === 'smuggle_relic') {
    const bonus = st.disasterId === 'second_plague' || st.disasterId === 'bishop_feast' || st.disasterId === 'silver_debase' ? 4 : 0;
    const okRate = clamp(62 + (st.traits.includes('slum_patron') ? 14 : 0) - Math.round(st.infamy * 0.2), 30, 88);
    if (roll * 100 <= okRate) {
      const gross = 8 + bonus + Math.floor(nextRand(st) * 2);
      fx = { silver: gross, infamy: 5, heart: -6 };
      text = isK
        ? `趁着夜雾与${getDisaster(st).name}行情波动，你把一批法兰西劫掠银器与私盐高价销赃，收回 ${gross} 银先令！`
        : `趁着夜雾和${getDisaster(st).name}行情波动，你把一批镀银猪骨与走私草药高价出手，收回 ${gross} 银先令！`;
    } else {
      fx = { infamy: 8, dignity: -5, health: -6 };
      text = '半路撞上教会巡逻队，四枚本钱货全被扣下，你钻进污水沟才没当场被按上枷锁。';
    }
  } else if (id === 'host_salon') {
    fx = { pressure: -10, dignity: 5, sanity: 4 };
    for (const p of NPCS) {
      if (!npcStatus(st, p.id).gone && p.id !== (isK ? 'roland' : 'hubert')) {
        st.npc[p.id].aff = cap(st.npc[p.id].aff + 4);
      }
    }
    text = isK
      ? '你在白鹿酒厅包下整桶烈麦酒与烤羊腿，请退伍老兵与河谷要人痛饮。刀剑碰杯声响彻半条街，黑崖搜捕队一时不敢轻举妄动。'
      : '楼上雅间烛火通明，炙羊肉与加斯科涅红酒香气四溢。几位河谷要人在酒酣耳热间替你压住了休伯特的气焰。';
  }

  applyOutcome(st, { fx });
  st.logs.push(`【${title}】${text}`);
  const crash = checkCrash(st);
  return { title, text, fxText: fmtFx(fx), crash };
}

export interface LedgerRow {
  label: string;
  val: number;
  note?: string;
}

export function calcLedger(st: GameState): { rows: LedgerRow[]; net: number; debtInterest: number } {
  const rows: LedgerRow[] = [];
  const prof = getOriginProfile(st.origin);
  const dis = getDisaster(st);
  const diff = DIFFICULTIES[st.difficulty];
  const isWinter = st.season % 4 === 3;
  const tierDef = TIERS[st.tier];
  const hasKeyItem = st.items.includes(prof.ledger.grossItemKey);

  const baseGross =
    (st.origin === 'knight' ? 5 : 6) +
    (hasKeyItem ? 1 : 0) +
    (st.flags.inesPartner && !st.flags.inesGone ? 1 : 0) +
    (st.flags.inesSaved && !st.flags.inesGone ? 1 : 0) +
    (st.flags.cellarRepaired ? 1 : 0) +
    (st.flags.kShieldBack ? 1 : 0) +
    (st.flags.kBrotherhood ? 1 : 0) +
    (st.traits.includes('scorned_prey') ? -1 : 0) +
    (st.traits.includes('oath_keeper') ? -1 : 0) +
    (dis.grossMod ?? 0);
  rows.push({
    label: prof.ledger.grossLabel,
    val: Math.max(0, baseGross),
    note: dis.grossMod ? `受「${dis.name}」冲击` : st.traits.includes('scorned_prey') ? '遭众权贵联合刁难 −1' : st.traits.includes('oath_keeper') ? '死守铁誓遭权贵冷落 −1' : hasKeyItem ? prof.ledger.grossItemHasNote : prof.ledger.grossItemLostNote
  });

  if (st.flags.upgRooms) rows.push({ label: st.origin === 'knight' ? '良马精甲护卫溢价' : '楼上雅间包房', val: 2 });
  if (st.traits.includes('crimson_allure') || st.traits.includes('blood_hound') || st.traits.includes('gilded_stallion') || st.poise <= 35) {
    rows.push({ label: prof.ledger.allureLabel, val: 2, note: prof.ledger.allureNote });
  }

  const dignityBonus = st.dignity >= 70 ? 2 : st.dignity < 35 ? -2 : 0;
  if (dignityBonus !== 0) {
    rows.push({ label: dignityBonus > 0 ? '名望体面溢价' : '名声败坏活计流失', val: dignityBonus });
  }
  if (st.flags.maltStock) rows.push({ label: '囤积黑麦芽盈利', val: 5 });
  if (st.flags.loanOut) rows.push({ label: st.origin === 'knight' ? '渡口血钱连本带利' : '私放印子钱连本带利', val: 9, note: '血汗高息' });
  if (st.flags.cheapGrain) rows.push({ label: '低价黑麦折让', val: 1 });
  if (st.flags.veraPartner && !st.flags.veraGone) rows.push({ label: '后巷黑药代卖分成', val: 3 });

  const rent = st.origin === 'knight' ? 1 : st.flags.heriotAle ? 1 : 2;
  rows.push({ label: prof.ledger.rentLabel, val: rent });

  let tithe = -3 - diff.upkeepMod;
  if (st.flags.martinLeashed || st.flags.martinFavour || st.flags.taxBribed) tithe = 0;
  else if (st.flags.martinSpurned) tithe = -4 - diff.upkeepMod;
  else if (st.flags.martinOwes || st.npc.martin.aff >= 60) tithe = -2;
  if (dis.taxMod) tithe += dis.taxMod;
  rows.push({
    label: prof.ledger.titheLabel,
    val: tithe,
    note: dis.taxMod ? `含「${dis.name}」加征` : tithe === 0 ? '已获宽限/改账' : ''
  });

  const lifeCost = -(tierDef.upkeep + (isWinter ? tierDef.winterExtra : 0) + Math.abs(dis.upkeepMod ?? 0));
  rows.push({
    label: `生活衣冠与柴薪（${tierDef.name}）`,
    val: lifeCost,
    note: isWinter ? '寒冬加耗' : dis.upkeepMod ? dis.name : ''
  });

  const debtInterest = st.debt > 0 ? Math.max(1, Math.ceil(st.debt * CFG.debtInterest)) : 0;
  if (debtInterest > 0) {
    rows.push({
      label: '伦巴第高利贷季息（35%）',
      val: -debtInterest,
      note: `本金 ${st.debt} 滚息`
    });
  }

  const net = rows.reduce((a, r) => a + r.val, 0);
  return { rows, net, debtInterest };
}

export function checkCrash(st: GameState): string | null {
  if (st.ending) return st.ending;
  const c = CFG.crash;
  if (st.origin === 'knight') {
    if (st.poise <= c.poise) return (st.ending = 'k_mad_dog');
    if (st.pressure >= c.pressure) return (st.ending = 'k_branded_vagrant');
  } else {
    if (st.flags.hubertBride) return (st.ending = 'hubert_bride');
    if (st.poise <= c.poise) return (st.ending = 'torn_apart');
    if (st.pressure >= c.pressure) return (st.ending = 'seizure');
  }
  if (st.health <= c.health) return (st.ending = 'plague_death');
  if (st.sanity <= c.sanity) return (st.ending = 'madness');
  if (st.infamy >= c.infamy) return (st.ending = 'heresy');
  if (st.dignity <= c.dignity || (st.dignity <= 28 && st.infamy >= 78)) return (st.ending = 'disgrace');
  if (st.debt >= c.maxDebt) return (st.ending = 'usury_slave');
  if (st.debtSeasons >= c.debtSeasons) return (st.ending = 'bondage');
  return null;
}

export function resolveFinalEnding(st: GameState): string {
  const tgt = effectiveTarget(st);
  if (st.origin === 'knight') {
    if (st.silver >= tgt) {
      if (st.flags.kRolandDead) return 'k_win_blood';
      if (st.flags.kInesOath && !st.flags.inesGone && st.npc.ines.aff >= 68) return 'k_win_ines';
      if (st.traits.includes('gilded_stallion') || (st.flags.kLadyPatron && st.tier >= 2)) return 'k_win_sire';
      if (st.poise >= 82 && st.dignity >= 60 && st.traits.includes('oath_keeper')) return 'k_win_oath';
      if (st.poise <= 42 && (st.heart <= 38 || st.traits.includes('blood_hound'))) return 'k_win_warlord';
      return 'k_win_plain';
    }
    if (st.flags.kLadyPatron || st.traits.includes('gilded_stallion')) return 'k_collar_hound';
    return 'k_oath_corpse';
  }
  if (st.silver >= tgt) {
    if (st.tier >= 3 && (st.traits.includes('velvet_bait') || st.flags.manorPass)) return 'win_velvet';
    if (st.poise <= 28 && (st.heart <= 42 || st.traits.includes('crimson_allure'))) return 'win_siren';
    if (st.heart <= 25 && (st.traits.includes('cold_heart') || st.traits.includes('blood_ledger'))) return 'win_tyrant';
    if (st.dignity >= 62 && st.infamy <= 38 && st.heart >= 52 && (!st.traits.includes('unbroken_will') || st.poise < 92)) return 'win_clean';
    if (st.poise >= 80 && st.traits.includes('unbroken_will')) return 'win_unbroken';
    if (st.flags.inesPact) return 'win_ines';
    if (st.flags.thomasPact) return 'win_thomas';
    if (st.flags.rolandBetrothed) return 'win_roland';
    if (st.flags.hubertExposed) return 'win_exposed';
    if (st.infamy >= 55 || st.heart <= 35) return 'win_dark';
    return 'win_plain';
  }
  const hasLegalEdge =
    st.flags.hubertExposed ||
    st.flags.hubertDoubted ||
    st.flags.thomasWitness ||
    st.flags.grainWitness ||
    st.flags.seekWitness;
  if (st.silver >= tgt - 10 && hasLegalEdge) {
    return 'narrow_legal';
  }
  if (st.flags.rolandBetrothed || st.npc.roland.aff >= 70) return 'lose_roland';
  if (st.poise >= 78 || st.traits.includes('unbroken_will')) return 'frozen_martyr';
  return 'lose';
}

export function enterEndless(st: GameState): void {
  const prof = getOriginProfile(st.origin);
  st.ending = null;
  st.trial = null;
  st.endless = true;
  st.ap = CFG.ap;
  st.nightAp = CFG.nightAp;
  st.pressure = Math.min(st.pressure, 40);
  addChronicle(st, prof.endlessChronicle.title, prof.endlessChronicle.text, 'luxury');
}

/* ---------- 锁定抽取：peek 队列不删除 ---------- */
export function pickStorylet(st: GameState, loc: LocKey): StoryNode | null {
  const lockedId = st.pendingLoc[loc];
  if (lockedId) {
    const locked = STORY_NODES.find(n => n.id === lockedId && nodeMatchesOrigin(n, st.origin));
    if (locked && !st.done[locked.id]) return locked;
    delete st.pendingLoc[loc];
  }

  const qItem = st.queued.find(q => {
    if (q.due > st.season) return false;
    const node = STORY_NODES.find(n => n.id === q.id);
    return !!node && nodeMatchesOrigin(node, st.origin) && node.loc === loc && !st.done[node.id] && testCond(st, node.req);
  });
  if (qItem) {
    const node = STORY_NODES.find(n => n.id === qItem.id) ?? null;
    if (node) st.pendingLoc[loc] = node.id;
    return node;
  }

  const pool = STORY_NODES.filter(n => {
    if (!nodeMatchesOrigin(n, st.origin)) return false;
    if (n.loc !== loc || n.fallback || n.crisis || n.chain || n.beat) return false;
    if (n.once && st.done[n.id]) return false;
    if (n.cooldown && st.seen[n.id] != null && st.season - st.seen[n.id] < n.cooldown) return false;
    return testCond(st, n.req);
  });

  if (pool.length) {
    const total = pool.reduce((a, n) => a + (n.weight ?? 10), 0);
    let r = nextRand(st) * total;
    let picked = pool[pool.length - 1];
    for (const n of pool) {
      r -= n.weight ?? 10;
      if (r <= 0) {
        picked = n;
        break;
      }
    }
    st.pendingLoc[loc] = picked.id;
    return picked;
  }

  const fb = STORY_NODES.find(n => nodeMatchesOrigin(n, st.origin) && n.loc === loc && n.fallback) ?? null;
  if (fb) st.pendingLoc[loc] = fb.id;
  return fb;
}

export function pickCrisis(st: GameState): StoryNode | null {
  const list = STORY_NODES.filter(n => {
    if (!nodeMatchesOrigin(n, st.origin)) return false;
    if (!n.crisis) return false;
    if (n.once && st.done[n.id]) return false;
    if (n.cooldown && st.seen[n.id] != null && st.season - st.seen[n.id] < n.cooldown) return false;
    return testCond(st, n.req);
  }).sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  return list[0] ?? null;
}

export function visit(st: GameState, loc: LocKey, night = false): { node?: StoryNode; error?: string; bribed?: number } {
  if (st.ending || st.trial) return { error: '账簿已封存' };
  if (night && st.nightAp <= 0) return { error: '本季深夜暗火已尽' };
  if (!night && st.ap <= 0) return { error: '本季昼行烛火已尽' };

  const gate = canEnterLoc(st, loc);
  if (!gate.ok) return { error: gate.reason };

  const node = pickStorylet(st, loc);
  if (!node) return { error: '此刻无事发生' };
  let bribed = 0;
  if (gate.needBribe && gate.bribeCost > 0) {
    st.silver -= gate.bribeCost;
    bribed = gate.bribeCost;
    st.logs.push(`打点门卫花费 ${bribed} 银先令，得以踏入${LOCS[loc].name}。`);
  }
  st.activeEvent = { id: node.id, crisis: false, night };
  st.codex[node.id] = true;
  return { node, bribed };
}

export function resolveChoice(st: GameState, idx: number) {
  if (!st.activeEvent || st.ending) return null;
  const node = STORY_NODES.find(n => n.id === st.activeEvent?.id);
  if (!node) return null;
  const ch = node.choices[idx];
  if (!ch) return null;
  const cs = choiceState(st, ch);
  if (!cs.ok) return { error: cs.reason };

  let passed = true;
  let rolled: { rate: number; pass: boolean } | null = null;
  if (ch.check) {
    const rate = checkRate(st, ch.check);
    const r = Math.floor(nextRand(st) * 100) + 1;
    passed = r <= rate;
    rolled = { rate, pass: passed };
  }
  const out = passed ? ch.ok : ch.fail ?? ch.ok;
  applyOutcome(st, out, cs.cost);

  const wasCrisis = st.activeEvent.crisis;
  const wasBeat = !!st.activeEvent.beat;
  const wasNight = !!st.activeEvent.night;

  if (!wasCrisis && !wasBeat) {
    if (wasNight) st.nightAp = Math.max(0, st.nightAp - 1);
    else st.ap = Math.max(0, st.ap - 1);
  }
  st.seen[node.id] = st.season;
  if (node.once) st.done[node.id] = true;
  st.codex[node.id] = true;
  st.queued = st.queued.filter(q => q.id !== node.id);
  if (st.pendingLoc[node.loc] === node.id) delete st.pendingLoc[node.loc];

  st.logs.push(`【${node.title}】${out.text}`);
  const crash = checkCrash(st);

  if (!crash && out.ink) {
    st.activeEvent = null;
    return { node, choice: ch, outcome: out, rolled, crash: null, chainedTo: null, launchInk: out.ink };
  }

  if (!crash && out.next) {
    const nextNode = STORY_NODES.find(n => n.id === out.next);
    if (nextNode) {
      st.activeEvent = { id: nextNode.id, crisis: wasCrisis, beat: true, night: wasNight };
      st.codex[nextNode.id] = true;
      return { node, choice: ch, outcome: out, rolled, crash: null, chainedTo: nextNode, launchInk: null };
    }
  }

  st.activeEvent = null;
  return { node, choice: ch, outcome: out, rolled, crash, chainedTo: null, launchInk: null };
}

export function rest(st: GameState) {
  if (st.ending || st.trial || st.ap <= 0) return null;
  st.ap--;
  st.sanity = cap(st.sanity + CFG.rest.sanity);
  st.health = cap(st.health + CFG.rest.health);
  const msg = getOriginProfile(st.origin).restMsg ?? '插上门闩熄灯歇息，喝下一碗热麦粥，难得睡了一个安稳觉（理智 +11 · 体魄 +10）。';
  st.logs.push(msg);
  return { msg };
}

/* ---------- 经营升级与提前终审 ---------- */
export function buyUpgrade(st: GameState, upgradeId: string) {
  if (st.ending || st.trial) return { error: '账簿已封存' };
  const u = getUpgradeMeta(st, upgradeId);
  if (!u) return { error: '未知项目' };
  if (st.flags[u.flag]) return { error: '此项已置办完成' };
  if (st.silver < u.cost) return { error: `需 ${u.cost} 银先令` };
  st.silver -= u.cost;
  st.flags[u.flag] = true;
  const msg = `投入 ${u.cost} 银先令完成「${u.name}」：${u.effectText}。`;
  st.logs.push(msg);
  return { msg, upgrade: u };
}

export function canEarlyTrial(st: GameState): boolean {
  if (st.ending || st.trial || st.endless) return false;
  const tgt = effectiveTarget(st);
  if (st.origin === 'knight') {
    return st.silver >= tgt && (!!st.flags.kRolandDead || !!st.flags.kBaronFeared || !!st.flags.kBaptismProof);
  }
  return st.silver >= tgt && (!!st.flags.hubertExposed || !!st.flags.hubertPoisoned);
}

/* ---------- 人物互动 ---------- */
export function interactNpc(st: GameState, id: NpcId, action: 'gift' | 'favor' | 'gossip' | 'scheme') {
  if (st.ending || st.trial || st.ap <= 0) return { error: '本季昼行烛火已尽' };
  const p = NPCS.find(x => x.id === id);
  const ns = st.npc[id];
  if (!p || !ns) return { error: '未知人物' };
  const status = npcStatus(st, id);
  if (status.gone) return { error: `${p.name}已${status.badge}，无法往来` };
  const ov = getOriginProfile(st.origin).npcOverrides?.[id];

  if (action === 'gift') {
    if (st.silver < CFG.gift.cost) return { error: `需 ${CFG.gift.cost} 银先令` };
    st.silver -= CFG.gift.cost;
    const affBoost = st.traits.includes('mercy_wound') && (id === 'ines' || id === 'thomas') ? CFG.gift.aff + 3 : CFG.gift.aff;
    ns.aff = cap(ns.aff + affBoost);
    ns.sus = cap(ns.sus + CFG.gift.sus);
    applyOutcome(st, { fx: p.gift });
    st.ap--;
    const msg = `你给${p.name}斟了一大杯陈酿麦酒，试探着缓和气氛。`;
    st.logs.push(msg);
    return { msg, crash: checkCrash(st) };
  }

  if (action === 'favor' || action === 'gossip') {
    if (id === 'hubert') {
      st.infamy = cap(st.infamy + 2);
      st.pressure = cap(st.pressure - 7);
      ns.sus = cap(ns.sus + 6);
      ns.aff = cap(ns.aff - 4);
      st.ap--;
      const msg = ov?.favorMsg ?? '你暗中放话给休伯特的债主，逼得他焦头烂额，压迫度 −7%。';
      st.logs.push(msg);
      return { msg, crash: checkCrash(st) };
    }
    if (id === 'martin') {
      if (st.flags.taxBribed) return { error: '本季税单已改妥' };
      if (st.silver < 2) return { error: '需 2 银先令' };
      st.silver -= 2;
      st.flags.taxBribed = true;
      st.infamy = cap(st.infamy + 2);
      ns.aff = cap(ns.aff + 4);
      st.ap--;
      const msg = ov?.favorMsg ?? '两枚银先令滑进马丁袖筒，他提笔划掉了白鹿本季的什一税。';
      st.logs.push(msg);
      return { msg, crash: checkCrash(st) };
    }
    if (id === 'ines') {
      if (st.silver < 1) return { error: '需 1 银先令' };
      st.silver -= 1;
      st.flags.gossipEdge = true;
      ns.aff = cap(ns.aff + 4);
      st.ap--;
      const msg = ov?.favorMsg ?? '伊内丝凑到你耳边吐出楼上客人的醉话——下次暗中设局胜算 +15%。';
      st.logs.push(msg);
      return { msg, crash: checkCrash(st) };
    }
    if (id === 'thomas') {
      if (st.silver < 2) return { error: '需 2 银先令' };
      st.silver -= 2;
      st.infamy = cap(st.infamy - 8);
      st.sanity = cap(st.sanity + 4);
      ns.aff = cap(ns.aff + 3);
      st.ap--;
      const msg = ov?.favorMsg ?? '你在告解室塞下两枚「赎罪捐」，托马斯替你在教区妇人间压下了恶名流言。';
      st.logs.push(msg);
      return { msg, crash: checkCrash(st) };
    }
    if (id === 'roland') {
      if (ns.aff < 35) return { error: '需罗兰情谊 ≥35' };
      st.pressure = cap(st.pressure - 12);
      ns.aff = cap(ns.aff - 4);
      ns.sus = cap(ns.sus + 4);
      st.ap--;
      const msg = ov?.favorMsg ?? '罗兰派两名亲兵骑马绕了休伯特院子三圈，小叔子压迫度骤降 12%。';
      st.logs.push(msg);
      return { msg, crash: checkCrash(st) };
    }
    if (id === 'vera') {
      const price = st.flags.veraDiscount ? 1 : 3;
      if (st.silver < price) return { error: `需 ${price} 银先令` };
      st.silver -= price;
      st.health = cap(st.health + 14);
      if (!st.items.includes('calm_vial')) st.items.push('calm_vial');
      ns.aff = cap(ns.aff + 3);
      st.ap--;
      const msg = ov?.favorMsg ?? `以 ${price} 银先令从维拉处购得疗伤草膏与「安神苦药」（体魄 +14）${st.flags.veraDiscount ? '（已享半价）' : ''}。`;
      st.logs.push(msg);
      return { msg, crash: checkCrash(st) };
    }
  }

  if (ns.dug) return { error: '此人隐情已查明' };
  if (st.silver < CFG.scheme.cost) return { error: `需 ${CFG.scheme.cost} 银先令` };
  if (st.proofs.length >= st.maxSlots) return { error: '把柄暗格已满' };
  st.silver -= CFG.scheme.cost;
  st.ap--;
  const rate = clamp(
    CFG.scheme.base - Math.round(ns.sus * 0.5) + (st.flags.gossipEdge ? 15 : 0) + (st.traits.includes('slum_patron') ? 15 : 0),
    15,
    95
  );
  delete st.flags.gossipEdge;
  const pass = Math.floor(nextRand(st) * 100) + 1 <= rate;
  if (pass) {
    ns.dug = true;
    ns.sus = cap(ns.sus + 8);
    if (!st.proofs.includes(p.proof)) st.proofs.push(p.proof);
    const pname = PROOFS[p.proof]?.name ?? p.proof;
    const msg = `暗中设局得手，你攥住了${p.name}的把柄「${pname}」。`;
    st.logs.push(msg);
    return { msg, pass: true, rate, crash: checkCrash(st) };
  }
  ns.sus = cap(ns.sus + CFG.scheme.failSus);
  ns.aff = cap(ns.aff + CFG.scheme.failAff);
  st.infamy = cap(st.infamy + CFG.scheme.failInfamy);
  const msg = `打探走漏了风声，${p.name}对你起了重重戒心。`;
  st.logs.push(msg);
  return { msg, pass: false, rate, crash: checkCrash(st) };
}

export function useProof(st: GameState, idx: number, action: 'reveal' | 'sell' | 'burn') {
  if (st.ending || st.trial) return { error: '账簿已封存' };
  const pid = st.proofs[idx];
  const pf = PROOFS[pid];
  if (!pf) return { error: '此格为空' };
  const spec = pf[action];
  st.proofs.splice(idx, 1);
  applyOutcome(st, spec);
  const verb = action === 'reveal' ? '当堂亮牌' : action === 'sell' ? `卖给${spec.to ?? '仇家'}` : '投入壁炉';
  st.logs.push(`【${verb} · ${pf.name}】${spec.text}`);
  return { msg: spec.text, verb, pf, spec, crash: checkCrash(st) };
}

export function useItem(st: GameState, idx: number) {
  if (st.ending || st.trial) return { error: '账簿已封存' };
  const iid = st.items[idx];
  const it = ITEMS[iid];
  if (!it) return { error: '此格为空' };
  if (!it.use) return { msg: it.desc, passive: true };
  if (it.use.consume) st.items.splice(idx, 1);
  applyOutcome(st, it.use);
  st.logs.push(`【${it.name}】${it.use.text}`);
  return { msg: it.use.text, crash: checkCrash(st) };
}

/* ---------- 交互式教区终审大戏（3 回合公堂对峙） ---------- */
export interface TrialOption {
  id: string;
  label: string;
  hint: string;
  disabled?: boolean;
}

export function startTrial(st: GameState, early = false): TrialState {
  st.activeEvent = null;
  st.trial = { round: 1, targetMod: 0, notes: [], early };
  return st.trial;
}

function getKnightTrialView(st: GameState): { title: string; seal: SealKey; text: string; options: TrialOption[] } {
  const tr = st.trial!;
  const tgt = effectiveTarget(st);

  if (tr.round === 1) {
    const text = st.flags.kRolandDead
      ? '主教行宫前廊肃杀如冰。罗兰的尸体早在黑崖泥地里凉透，黑崖男爵的法务官黑着脸展开封地继承卷宗：「洗衣妇的私生子加文，你凭什么证明自己流着老黑崖骑士的血？」'
      : '主教行宫石阶前挤满贵族护卫与看客。罗兰爵士按剑冷笑，冲着书吏高声道：「一个不知爹是谁的退伍逃兵，也配站在圣裘德的石阶上妄想买下骑士姓氏？」';
    const opts: TrialOption[] = [];
    if (st.proofs.includes('desert_roll') || st.flags.kRolandDead) {
      opts.push({ id: 'kr1_desert', label: '拍出普瓦捷逃役与贪饷名册，当堂揭穿罗兰老底', hint: '终审银款门槛 −10 · 震慑黑崖' });
    }
    if (st.proofs.includes('baron_ledger') || st.flags.kBaronFeared) {
      opts.push({ id: 'kr1_baron', label: '亮出黑崖男爵走私黑麦账页，迫使法务官闭嘴', hint: '终审银款门槛 −12 · 满堂死寂' });
    }
    if (st.items.includes('father_spur') || st.flags.kBaptismProof) {
      opts.push({ id: 'kr1_blood', label: '呈上断银马刺与生母洗礼副册，铁证血脉', hint: '终审银款门槛 −6 · 体面 +6' });
    }
    opts.push({ id: 'r1_endure', label: '不费口舌，直接按规矩接受教会品行质询', hint: '进入第二回合：骑士品行质询' });
    return { title: '敕令终审第一幕 · 血脉质证', seal: 'scales', text, options: opts };
  }

  if (tr.round === 2) {
    const text = `血脉质证暂落，主教府总铎敲响银铃冷声盘问：「私生子购取『合法身份敕令』须经教会品行审查。${
      st.infamy >= 55 ? '河谷人人皆知你在集市打黑拳、放血债、出入暖阁——你拿什么洗清这身血污？' : '你既是法兰西归来的自由连队旧卒，可有教区保人或勋证？'
    }」`;
    const opts: TrialOption[] = [];
    if (st.flags.kBaptismProof || st.npc.thomas.aff >= 55) {
      opts.push({ id: 'r2_thomas', label: '呈上托马斯神父亲笔签署的「悔过骑士保书」', hint: '免除教会附加罚金 · 终审门槛 −5' });
    }
    if (st.proofs.includes('bishop_mistress')) {
      opts.push({ id: 'r2_bishop', label: '暗中将主教私生子密录滑到总铎案前', hint: '总铎冷汗直流当庭撤诉 · 门槛 −8 · 恶名 −12' });
    }
    if (st.flags.kLadyPatron) {
      opts.push({ id: 'kr2_lady', label: '亮出黑崖男爵夫人亲手绣制的绯红纹章丝帕', hint: '庄园看台施压 · 终审门槛 −6' });
    }
    if (st.silver >= 5) {
      opts.push({ id: 'r2_pay', label: '当场缴纳 5 银先令「圣坛赎罪捐」堵住众口', hint: '消耗 5 银先令 · 平安过关' });
    }
    opts.push({
      id: 'r2_face',
      label: st.dignity >= 58 || st.poise >= 75 ? '昂首按剑直视总铎，凭铁誓与体面硬顶质询' : '咬牙硬扛满堂讥笑与苛罚',
      hint: st.dignity >= 58 || st.poise >= 75 ? '体面或铁誓充足，无损过关' : '恶名偏高，将被加收 5 银先令敕令杂费'
    });
    return { title: '敕令终审第二幕 · 教会质询', seal: 'chalice', text, options: opts };
  }

  const enough = st.silver >= tgt;
  const text = enough
    ? `沉甸甸的 ${st.silver} 银先令压过 ${tgt} 银先令的红线！主教书吏颤抖着捧出盖有绯红蜡印的「合法身份敕令」。洗衣妇的私生子站到了黑崖石阶的顶端——现在由你亲手决定这双沾血的手该如何握剑。`
    : `铜秤高高翘起：秤盘上只有 ${st.silver} 银先令，仍差 ${tgt - st.silver} 银先令才够敕令与封地继承金。石阶下传来贵族护卫冷酷的嗤笑……`;
  const opts: TrialOption[] = [];

  if (enough) {
    if (st.flags.kRolandDead) {
      opts.push({ id: 'end:k_win_blood', label: '佩回父亲纹章盾与宽剑：《血债血偿 · 染红的马刺》', hint: '复仇结局：讨回普瓦捷血饷，手刃罗兰' });
    }
    if (st.flags.kInesOath && !st.flags.inesGone && st.npc.ines.aff >= 68) {
      opts.push({ id: 'end:k_win_ines', label: '把断银马刺扔回秤盘，拉起廊下伊内丝的手：《解甲归尘》', hint: '私奔结局：弃虚无姓氏，奔赴自由体温' });
    }
    if (st.poise >= 82 && st.dignity >= 60 && st.traits.includes('oath_keeper')) {
      opts.push({ id: 'end:k_win_oath', label: '单膝跪领敕令，扣上银马刺：《铁誓真骑士》', hint: '坚守结局：以铁誓赢回尊严与合法血脉' });
    }
    if (st.traits.includes('gilded_stallion') || (st.flags.kLadyPatron && st.tier >= 2)) {
      opts.push({ id: 'end:k_win_sire', label: '接下看台抛来的绯红丝帕：《丝绒面首 · 权榻上位》', hint: '奢靡结局：凭暖阁权色踏上黑崖宴厅' });
    }
    if (st.poise <= 42 && (st.heart <= 38 || st.traits.includes('blood_hound'))) {
      opts.push({ id: 'end:k_win_warlord', label: '冷笑接过敕令，率弩手接管渡口：《黑崖新狼主》', hint: '暴戾结局：屠龙者终成更凶残的恶狼' });
    }
    opts.push({ id: 'end:k_win_plain', label: '收起带蜡印的敕令，系紧生锈的银马刺', hint: '结局：带锈的银马刺' });
  } else {
    if (st.flags.kLadyPatron || st.traits.includes('gilded_stallion')) {
      opts.push({ id: 'end:k_collar_hound', label: '接受男爵夫人隔帘补齐的银袋与无形银链', hint: '代价结局：锦缎猎犬' });
    }
    opts.push({ id: 'end:k_oath_corpse', label: '抱着断银马刺转身走入石阶外的寒风', hint: '失守结局：无名冻骨' });
  }

  return { title: '敕令终审第三幕 · 银秤落定', seal: enough ? 'hart' : 'scales', text, options: opts };
}

export function getTrialView(st: GameState): { title: string; seal: SealKey; text: string; options: TrialOption[] } {
  if (st.origin === 'knight') return getKnightTrialView(st);
  const tr = st.trial!;
  const tgt = effectiveTarget(st);

  if (tr.round === 1) {
    const text = st.flags.hubertPoisoned
      ? '圣裘德教堂前廊挤满河谷街坊。休伯特已卧床不起/身亡，但他的磨坊债主与庄园法警仍举着那份旧地契要求清账查封白鹿。书记员敲响木槌：「玛格丽特，关于地契真伪，你可有异议？」'
      : st.flags.hubertExposed
        ? '休伯特虽早因伪契名声扫地，仍厚着脸皮站在庄园书记员身侧死咬欠款不放。教堂前廊冷风呼啸，所有人的目光都钉在你身上。'
        : `圣裘德教堂前廊钟声沉沉。休伯特得意洋洋把盖着红蜡的旧地契拍在铜秤旁：「书记员大人，我哥死前立契，白鹿今日起该换姓了！」${st.flags.notaryFled ? '（那名逃走的废公证人终究没能出庭。）' : ''}`;
    const opts: TrialOption[] = [];
    if (st.proofs.includes('forged_deed') || st.flags.hubertExposed) {
      opts.push({ id: 'r1_forged', label: '拍出伪造地契铁证，当堂撕毁休伯特的诉状', hint: '终审银款门槛 −10 · 彻底钉死休伯特' });
    }
    if (st.proofs.includes('bailiff_bribe')) {
      opts.push({ id: 'r1_bribe', label: '抖出法警收贿凭条，震慑公堂', hint: '终审银款门槛 −8 · 体面 +6' });
    }
    if (st.proofs.includes('baron_ledger')) {
      opts.push({ id: 'r1_baron', label: '亮出黑崖男爵走私账页，迫使庄园书记低头', hint: '终审银款门槛 −12 · 满堂死寂' });
    }
    if (st.proofs.includes('clerk_testimony') || st.flags.hubertDoubted) {
      opts.push({ id: 'r1_clerk', label: '宣读主教府葬礼名册日期，质疑死人立契', hint: '终审银款门槛 −5 · 确立伪契疑点' });
    }
    opts.push({ id: 'r1_endure', label: '不争文书，直接以足银与规矩见分晓', hint: '进入第二回合：教区品行质询' });
    return { title: '终审第一幕 · 地契质证', seal: 'scales', text, options: opts };
  }

  if (tr.round === 2) {
    const text = `地契争执暂落，教区总铎的书记员起身翻开案卷，冷声发难：「按庄园习惯法，寡妇守产须『守寡且贞洁』。${
      st.infamy >= 55 ? '如今河谷流言沸腾，说你放高利贷、私通、出入奢靡夜宴——你拿什么证明清白？' : '既要续掌白鹿，请出示教区品行担保或宣誓助讼人。'
    }${st.traits.includes('cold_heart') ? '堂下几个破产穷邻正死死盯着你的鞋尖低声诅咒。' : ''}」`;
    const opts: TrialOption[] = [];
    if (st.flags.thomasWitness || st.flags.thomasBond || st.traits.includes('corrupted_altar')) {
      opts.push({ id: 'r2_thomas', label: '呈上托马斯神父亲笔盖印的「守寡贞洁证明」', hint: '免除教会附加罚金 · 终审门槛 −5' });
    }
    if (st.proofs.includes('bishop_mistress')) {
      opts.push({ id: 'r2_bishop', label: '暗中将主教私生子密录滑到总铎案前', hint: '总铎冷汗直流当庭撤诉 · 门槛 −8 · 恶名 −12' });
    }
    if (st.flags.grainWitness || st.flags.seekWitness) {
      opts.push({ id: 'r2_witness', label: '请老卖谷人与河谷街坊齐声宣誓助讼', hint: '全村作保，化解流言 · 体面 +5' });
    }
    if (st.proofs.includes('summoner_writ')) {
      opts.push({ id: 'r2_writ', label: '反手亮出空白拉丁勒索传票，喝退教会书记', hint: '当堂震慑总铎 · 恶名 −10' });
    }
    if (st.silver >= 5) {
      opts.push({ id: 'r2_pay', label: '当场缴纳 5 银先令「教会慈善捐」堵住悠悠众口', hint: '消耗 5 银先令 · 平安过关' });
    }
    opts.push({
      id: 'r2_face',
      label: st.dignity >= 60 ? '昂首直视总铎，凭高体面硬顶质询' : '咬牙硬扛满堂窃笑与污蔑',
      hint: st.dignity >= 60 ? '体面充足，无损过关' : '恶名偏高，将被加收 5 银先令诉讼费'
    });
    return { title: '终审第二幕 · 教区质询', seal: 'chalice', text, options: opts };
  }

  const enough = st.silver >= tgt;
  const text = enough
    ? `铜秤在教堂石阶上稳稳停住——你交出的 ${st.silver} 银先令足数盖过了 ${tgt} 银先令的终审门槛！休伯特脸色惨白如死尸，整片圣裘德河谷屏息看着你。钥匙保住了，现在由你亲手决定白鹿与自己的余生归宿。`
    : `书记员反复数过两遍：秤盘上只有 ${st.silver} 银先令，仍差 ${tgt - st.silver} 银先令才够 ${tgt} 的门槛。休伯特已狞笑着伸手来扯你腰间的酒窖钥匙……`;
  const opts: TrialOption[] = [];

  if (enough) {
    if (st.poise >= 80 && st.traits.includes('unbroken_will')) {
      opts.push({ id: 'end:win_unbroken', label: '孤灯不屈，握紧完完整整只属于自己的钥匙：《孤灯与自由之身》', hint: '坚守结局：历经万难未曾屈身，真正赢回自由' });
    }
    if (st.poise <= 28 && (st.heart <= 38 || st.traits.includes('crimson_allure'))) {
      opts.push({ id: 'end:win_siren', label: '红烛摇曳，将众狼踩在丝绒裙下：《红烛女皇 · 驯狼者》', hint: '反噬结局：以欲望作饵驯服整条河谷' });
    }
    if (st.heart <= 25 && (st.traits.includes('cold_heart') || st.traits.includes('blood_ledger'))) {
      opts.push({ id: 'end:win_tyrant', label: '披上貂皮冷笑接过地契：《镜中的休伯特》', hint: '铁血异化结局：屠龙者终成恶龙' });
    }
    if (st.tier >= 3 && (st.traits.includes('velvet_bait') || st.flags.manorPass)) {
      opts.push({ id: 'end:win_velvet', label: '举杯踏向黑崖庄园石阶：《丝绒与白骨》', hint: '阶层跃迁结局：踏碎底层踏入奢靡上层' });
    }
    if (st.flags.inesPact) {
      opts.push({ id: 'end:win_ines', label: '朝廊下的伊内丝颔首：执掌《双姝暗账》', hint: '结局：双姝暗账（地下情报女王）' });
    }
    if (st.flags.thomasPact) {
      opts.push({ id: 'end:win_thomas', label: '接过托马斯递来的教区总册红印：《祭坛与暗室》', hint: '结局：祭坛与暗室（司铎禁忌羁绊）' });
    }
    if (st.flags.rolandBetrothed) {
      opts.push({ id: 'end:win_roland', label: '在白鹿门楣挂上骑士纹章：《铁手套下的白鹿》', hint: '结局：铁手套下的白鹿（骑士庇护）' });
    }
    if (st.flags.hubertExposed) {
      opts.push({ id: 'end:win_exposed', label: '命法警将休伯特押上颈手枷：《颈手枷上的休伯特》', hint: '结局：大仇得报，逐出河谷' });
    }
    const defWin = st.dignity >= 62 && st.infamy <= 38 && st.heart >= 52 ? 'win_clean' : st.infamy >= 55 || st.heart <= 35 ? 'win_dark' : 'win_plain';
    opts.push({ id: `end:${defWin}`, label: '独自收起传票与钥匙，今夜照常点灯开张', hint: `结局：${ENDINGS[defWin].title}` });
  } else {
    const hasLegal = st.flags.hubertExposed || st.flags.hubertDoubted || st.flags.thomasWitness || st.flags.grainWitness || st.flags.seekWitness;
    if (st.silver >= tgt - 10 && hasLegal) {
      opts.push({ id: 'end:narrow_legal', label: '援引伪契与证人证词，强迫法庭改判分期缓缴', hint: '险胜结局：伪契破局' });
    }
    if (st.flags.rolandBetrothed || st.npc.roland.aff >= 70) {
      opts.push({ id: 'end:lose_roland', label: '接下罗兰砸上秤盘的沉重聘礼钱袋', hint: '代价结局：聘礼与锁链' });
    }
    if (st.poise >= 78 || st.traits.includes('unbroken_will')) {
      opts.push({ id: 'end:frozen_martyr', label: '宁折不弯交出钥匙，在雪夜里叩问坚守的代价', hint: '悲剧结局：孤寒殉道者' });
    }
    opts.push({ id: 'end:lose', label: '摘下腰间酒窖钥匙，放在旧账簿上', hint: '失守结局：交出白鹿的钥匙' });
  }

  return { title: '终审第三幕 · 铜秤落定', seal: enough ? 'hart' : 'scales', text, options: opts };
}

export function chooseTrial(st: GameState, optId: string): { done: boolean; ending?: string; note: string } {
  const tr = st.trial!;
  if (optId.startsWith('end:')) {
    const endId = optId.slice(4);
    st.ending = ENDINGS[endId] ? endId : resolveFinalEnding(st);
    st.trial = null;
    return { done: true, ending: st.ending, note: ENDINGS[st.ending].title };
  }

  if (tr.round === 1) {
    let note = '你沉住气直面过秤。';
    if (optId === 'r1_forged') {
      st.proofs = st.proofs.filter(x => x !== 'forged_deed');
      st.flags.hubertExposed = true;
      tr.targetMod -= 10;
      note = '伪契当堂撕毁，满堂哗然，终审银款门槛直降 10 银先令！';
    } else if (optId === 'r1_bribe') {
      st.proofs = st.proofs.filter(x => x !== 'bailiff_bribe');
      st.flags.hubertExposed = true;
      st.dignity = cap(st.dignity + 6);
      tr.targetMod -= 8;
      note = '法警收贿凭条震慑全场，终审银款门槛直降 8 银先令！';
    } else if (optId === 'r1_baron' || optId === 'kr1_baron') {
      st.proofs = st.proofs.filter(x => x !== 'baron_ledger');
      st.flags.hubertExposed = true;
      st.flags.kBaronFeared = true;
      tr.targetMod -= 12;
      note = '黑崖男爵走私账页令庄园书记冷汗直流，终审门槛暴降 12 银先令！';
    } else if (optId === 'r1_clerk') {
      st.proofs = st.proofs.filter(x => x !== 'clerk_testimony');
      st.flags.hubertDoubted = true;
      tr.targetMod -= 5;
      note = '葬礼名册日期令休伯特支吾失措，终审银款门槛降低 5 银先令。';
    } else if (optId === 'kr1_desert') {
      st.proofs = st.proofs.filter(x => x !== 'desert_roll');
      st.flags.kBaronFeared = true;
      tr.targetMod -= 10;
      note = '普瓦捷逃役与贪饷名册当堂宣读，黑崖护卫哗然退后，终审门槛直降 10 银先令！';
    } else if (optId === 'kr1_blood') {
      st.dignity = cap(st.dignity + 6);
      tr.targetMod -= 6;
      note = '断银马刺与洗礼副册互为铁证，书吏无可辩驳，终审门槛降低 6 银先令。';
    }
    tr.notes.push(note);
    tr.round = 2;
    return { done: false, note };
  }

  if (tr.round === 2) {
    let note = '品行质询落幕。';
    if (optId === 'r2_thomas') {
      tr.targetMod -= 5;
      note = '教区保书盖印清晰，总铎无可挑剔，门槛再降 5 银先令。';
    } else if (optId === 'r2_bishop') {
      st.proofs = st.proofs.filter(x => x !== 'bishop_mistress');
      st.infamy = cap(st.infamy - 12);
      tr.targetMod -= 8;
      note = '主教密录让总铎当场失声，门槛再降 8 银先令！';
    } else if (optId === 'kr2_lady') {
      tr.targetMod -= 6;
      note = '黑崖男爵夫人亲手绣制的绯红丝帕震住了行宫书吏，敕令门槛再降 6 银先令！';
    } else if (optId === 'r2_witness') {
      st.dignity = cap(st.dignity + 5);
      note = '老卖谷人与街坊齐声发誓作保，教会流言不攻自破。';
    } else if (optId === 'r2_writ') {
      st.proofs = st.proofs.filter(x => x !== 'summoner_writ');
      st.infamy = cap(st.infamy - 10);
      note = '空白勒索传票曝光，教会书记员灰头土脸退坐一旁。';
    } else if (optId === 'r2_pay') {
      st.silver -= 5;
      note = '五枚银先令塞进教会钱箱，质询瞬间草草收场。';
    } else if (st.dignity < 60 && st.infamy >= 45 && !(st.origin === 'knight' && st.poise >= 75)) {
      tr.targetMod += 5;
      note = '教会书记借流言发难，当庭加收 5 银先令诉讼罚金！';
    } else {
      note = '你寸步不让顶住了总铎的盘问，满堂鸦雀无声。';
    }
    tr.notes.push(note);
    tr.round = 3;
    return { done: false, note };
  }

  st.ending = resolveFinalEnding(st);
  st.trial = null;
  return { done: true, ending: st.ending, note: ENDINGS[st.ending].title };
}

/* ---------- 换季结算（含灾变牌、生活阶层、体魄、复利债务） ---------- */
export function advanceSeason(st: GameState, interactiveTrial = false) {
  if (st.ending) return { ending: st.ending };
  const oldDate = dateText(st);
  const dis = getDisaster(st);
  const diff = DIFFICULTIES[st.difficulty];
  const tierDef = TIERS[st.tier];
  const isWinter = st.season % 4 === 3;

  const ledger = calcLedger(st);
  st.silver += ledger.net;
  // 若有债务且结余后仍无力清偿，复利本金亦可能滚入债务压力
  if (st.debt > 0 && st.silver < 0) {
    st.debt += Math.min(8, Math.abs(st.silver));
  }

  delete st.flags.maltStock;
  delete st.flags.taxBribed;
  delete st.flags.loanOut;
  st.pendingLoc = {};

  if (st.silver < 0) st.debtSeasons++;
  else st.debtSeasons = 0;

  // 理智结算
  let sanDelta = (isWinter ? CFG.perSeason.sanityWinter : CFG.perSeason.sanity) + tierDef.sanityPerSeason;
  if (st.flags.martinFavour) sanDelta -= 3;
  if (st.flags.notaryDead) sanDelta -= 1;
  if (st.flags.thomasBond) sanDelta += 1;
  if (st.traits.includes('blood_ledger')) sanDelta -= 2;
  if (st.traits.includes('gilded_envy') && st.tier <= 1) sanDelta -= 4;
  if (st.traits.includes('unbroken_will') || st.traits.includes('oath_keeper')) sanDelta -= 2;
  if (st.poise <= 30) sanDelta -= 3;
  st.sanity = cap(st.sanity + sanDelta);

  // 体魄结算
  let hpDelta = tierDef.healthPerSeason + (isWinter ? CFG.perSeason.healthWinter : 0) + (dis.healthMod ?? 0);
  if (st.traits.includes('plague_scar') && isWinter) hpDelta -= 5;
  st.health = cap(st.health + hpDelta);

  // 体面 & 恶名结算
  let digDelta = tierDef.dignityPerSeason;
  if (st.infamy >= 60) digDelta -= 4;
  if (st.traits.includes('mercy_wound')) digDelta += 2;
  if (st.traits.includes('unbroken_will') || st.traits.includes('oath_keeper')) digDelta += 3;
  if (st.traits.includes('usury_mark')) digDelta -= 2;
  st.dignity = cap(st.dignity + digDelta);

  let infDelta = CFG.perSeason.infamy + (dis.infamyMod ?? 0);
  if (st.flags.veraPartner && !st.flags.veraGone) infDelta += 2;
  if (st.traits.includes('velvet_bait') || st.traits.includes('gilded_stallion')) infDelta += 2;
  if (st.traits.includes('crimson_allure') || st.traits.includes('blood_hound') || st.poise <= 30) infDelta += 2;
  st.infamy = cap(st.infamy + infDelta);

  // 压迫度/追杀结算
  let pDelta: number = CFG.perSeason.pressure + diff.pressureMod + (dis.pressureMod ?? 0);
  if (st.flags.hubertExposed || st.flags.kRolandDead) pDelta = Math.max(0, (dis.pressureMod ?? 0));
  else if (st.flags.hubertPoisoned || st.flags.kBaronFeared) pDelta = 2 + (dis.pressureMod ?? 0);
  else if (st.flags.rolandPatron || st.flags.kLadyPatron) pDelta = 3 + (dis.pressureMod ?? 0);
  else if (st.flags.rolandOwes) pDelta = 4 + (dis.pressureMod ?? 0);
  else if (st.npc.hubert.aff >= 60) pDelta = 4 + (dis.pressureMod ?? 0);
  if (st.flags.upgRooms) pDelta += 1;
  if (st.flags.upgGuards) pDelta = Math.max(0, pDelta - 4);
  if (st.traits.includes('cold_heart')) pDelta = Math.max(0, pDelta - 2);
  if (st.traits.includes('blood_ledger')) pDelta = Math.max(0, pDelta - 2);
  if (st.traits.includes('mercy_wound')) pDelta += 1;
  if (st.traits.includes('unbroken_will') || st.traits.includes('oath_keeper')) pDelta += 2;
  if (st.traits.includes('scorned_prey')) pDelta += 2;
  if (st.flags.rolandEnemy && !st.flags.kRolandDead) pDelta += 3;
  else if (st.flags.rolandSpurned) pDelta += 2;
  st.pressure = cap(st.pressure + pDelta);

  // 把柄反噬失窃
  const stolen: string[] = [];
  for (let i = st.proofs.length - 1; i >= 0; i--) {
    const pf = PROOFS[st.proofs[i]];
    if (!pf) continue;
    const t = st.npc[pf.target];
    if (!t || npcStatus(st, pf.target).gone) continue;
    t.sus = cap(t.sus + CFG.heldSusGain);
    if (t.sus >= CFG.stealAt) {
      stolen.push(pf.name);
      st.proofs.splice(i, 1);
    }
  }

  st.season++;
  st.ap = CFG.ap;
  st.nightAp = CFG.nightAp;

  const crash = checkCrash(st);
  if (crash) return { ledger, ending: crash };

  if (!st.endless && st.season >= CFG.seasons) {
    if (interactiveTrial) {
      startTrial(st, false);
      return { ledger, trial: st.trial };
    }
    st.ending = resolveFinalEnding(st);
    return { ledger, ending: st.ending };
  }

  // 翻开新一季历史灾变牌
  const nextDis = pickSeasonDisaster(st);
  st.disasterId = nextDis.id;
  addChronicle(st, `${dateText(st)} · ${nextDis.name}`, nextDis.desc, 'crisis');

  st.logs = [
    `翻过 ${oldDate}，净结余 ${ledger.net >= 0 ? '+' : '−'}${Math.abs(ledger.net)} 银先令；新季大势【${nextDis.name}】。`,
    stolen.length
      ? `暗格被人撬开，「${stolen.join('、')}」不翼而飞。`
      : st.debt > 0
        ? `银坊复利债务尚余 ${st.debt} 银先令，三盏昼火与一盏深夜暗火已燃起。`
        : '新季开张，三盏昼火与一盏深夜暗火已点亮。'
  ];

  const crisis = pickCrisis(st);
  if (crisis) {
    st.activeEvent = { id: crisis.id, crisis: true };
    st.codex[crisis.id] = true;
  }
  return { ledger, crisis, stolen, disaster: nextDis };
}

export function npcLine(st: GameState, id: NpcId): string {
  const stt = npcStatus(st, id);
  if (stt.gone) return stt.epitaph;
  const p = getNpcMeta(st, id);
  const ns = st.npc[id];
  if (!p || !ns) return '';
  if (st.origin === 'widow' && id === 'roland' && st.flags.rolandSpurned && ns.aff < 50) {
    return '「泥地里的手套我还没忘，寡妇。终审前河谷的风雪大得很，好自为之。」';
  }
  if (ns.sus >= 75) return p.lines.wary;
  if ((st.heart <= 28 || st.traits.includes('cold_heart') || st.traits.includes('blood_hound')) && p.lines.ruthless) {
    return p.lines.ruthless;
  }
  if (ns.aff >= 70) return p.lines.high;
  if (ns.aff >= 40) return p.lines.mid;
  return p.lines.low;
}

/* ---------- 持久化（v3.0 单局存档 + 永久元档案 + 偏好） ---------- */
const SAVE_KEY = 'whl_save_v30';
const META_KEY = 'whl_meta_v30';
const PREF_KEY = 'whl_prefs_v30';

export function serializeSave(st: GameState): string {
  return JSON.stringify(st);
}

export function deserializeSave(raw: string): GameState | null {
  try {
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object' || typeof obj.season !== 'number' || !obj.npc) return null;
    const orig: OriginId = obj.origin === 'knight' || obj.origin === 'monk' || obj.origin === 'merchant' ? obj.origin : 'widow';
    const base = fresh(obj.seed, obj.difficulty === 'ironblood' ? 'ironblood' : 'chronicle', orig);
    return {
      ...base,
      ...obj,
      origin: orig,
      npc: { ...base.npc, ...obj.npc },
      pendingLoc: obj.pendingLoc || {},
      traits: Array.isArray(obj.traits) ? obj.traits : [],
      chronicle: Array.isArray(obj.chronicle) ? obj.chronicle : base.chronicle,
      doneTheaters: obj.doneTheaters || {}
    };
  } catch {
    return null;
  }
}

export function saveGame(st: GameState): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(SAVE_KEY, serializeSave(st));
    return true;
  } catch {
    return false;
  }
}

export function loadGame(): GameState | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? deserializeSave(raw) : null;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(SAVE_KEY);
  } catch {}
}

export function loadMeta(): MetaProfile {
  const def: MetaProfile = { codex: {}, endings: {}, theaters: {}, runs: 0, wins: 0, bestSilver: 0 };
  try {
    if (typeof localStorage === 'undefined') return def;
    const obj = JSON.parse(localStorage.getItem(META_KEY) || '{}');
    return {
      codex: obj.codex || {},
      endings: obj.endings || {},
      theaters: obj.theaters || {},
      runs: obj.runs || 0,
      wins: obj.wins || 0,
      bestSilver: obj.bestSilver || 0
    };
  } catch {
    return def;
  }
}

export function saveMeta(m: MetaProfile): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(META_KEY, JSON.stringify(m));
  } catch {}
}

export function syncMetaFromRun(st: GameState): MetaProfile {
  const m = loadMeta();
  for (const id of Object.keys(st.codex)) m.codex[id] = true;
  for (const id of Object.keys(st.doneTheaters)) m.theaters[id] = true;
  if (st.silver > m.bestSilver) m.bestSilver = st.silver;
  if (st.ending && !m.endings[st.ending]) {
    m.endings[st.ending] = true;
    m.runs++;
    if (ENDINGS[st.ending]?.kind === 'win') m.wins++;
  }
  saveMeta(m);
  return m;
}

export function loadPrefs(): Prefs {
  const def: Prefs = { font: 'std', motion: true, bgm: true, sfx: true, exactHints: false };
  try {
    if (typeof localStorage === 'undefined') return def;
    return { ...def, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') };
  } catch {
    return def;
  }
}

export function savePrefs(p: Prefs): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(PREF_KEY, JSON.stringify(p));
  } catch {}
}

export { ENDINGS };
