import type { Check, Choice, Cond, Fx, LocKey, NpcDelta, NpcId, Outcome, SealKey, StoryNode } from '../data/schema';
import { CFG, ENDINGS, ITEMS, NPCS, PROOFS, SEASONS, STATS, UPGRADES, VERSION } from '../data/world';
import { STORY_NODES } from '../data/storylets';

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

export interface GameState {
  v: string;
  seed: number;
  season: number;
  ap: number;
  silver: number;
  dignity: number;
  infamy: number;
  sanity: number;
  pressure: number;
  maxSlots: number;
  debtSeasons: number;
  npc: Record<NpcId, NpcState>;
  proofs: string[];
  items: string[];
  flags: Record<string, boolean>;
  seen: Record<string, number>;
  done: Record<string, boolean>;
  queued: { id: string; due: number }[];
  pendingLoc: Partial<Record<LocKey, string>>; // 锁定本季各地点已抽事件，杜绝暂退白嫖与吞队列
  codex: Record<string, boolean>;
  activeEvent: { id: string; crisis: boolean; beat?: boolean } | null;
  trial: TrialState | null;
  logs: string[];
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

export function fresh(seed?: number): GameState {
  const npc = {} as Record<NpcId, NpcState>;
  for (const p of NPCS) npc[p.id] = { aff: p.init.aff, sus: p.init.sus, dug: false };
  return {
    v: VERSION,
    seed: ((seed ?? 0) >>> 0) || (Date.now() & 0x7fffffff) || 1362,
    season: 0,
    ap: CFG.ap,
    silver: CFG.start.silver,
    dignity: CFG.start.dignity,
    infamy: CFG.start.infamy,
    sanity: CFG.start.sanity,
    pressure: CFG.start.pressure,
    maxSlots: CFG.slots,
    debtSeasons: 0,
    npc,
    proofs: ['double_tax'],
    items: ['cellar_key', 'dowry_ring', 'calm_vial'],
    flags: {},
    seen: {},
    done: {},
    queued: [],
    pendingLoc: {},
    codex: {},
    activeEvent: null,
    trial: null,
    logs: ['酒窖里还剩六桶春酿，钥匙仍系在你腰间。', '休伯特把传票钉在了白鹿酒馆的门板上。'],
    ending: null
  };
}

/* ---------- 人物在场/退场状态（彻底杜绝死人/流放者仍能喝酒） ---------- */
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
    return { gone: true, badge: '卧床/已故', epitaph: '「他再没力气提着传票来砸白鹿的门了。河谷里都在传，这是黑死病旧疫索了他的命。」' };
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
    for (const k of ['silver', 'dignity', 'infamy', 'sanity', 'pressure'] as const) {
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
  return Math.max(0, CFG.seasons - st.season);
}

export function effectiveTarget(st: GameState): number {
  const base = CFG.target - (st.flags.hasAdvocate ? 5 : 0);
  const mod = st.trial ? st.trial.targetMod : 0;
  return Math.max(30, base + mod);
}

export function choiceCost(st: GameState, ch: Choice): number {
  if (!ch.cost) return 0;
  if (ch.veraPrice && st.flags.veraDiscount) return Math.max(1, Math.floor(ch.cost / 2));
  return ch.cost;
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
  return clamp(Math.round(pct), CFG.check.min, CFG.check.max);
}

export function checkLabel(st: GameState, chk?: Check): string {
  if (!chk) return '';
  if (chk.auto && testCond(st, chk.auto)) return '稳妥（已有凭据/人情）';
  const rate = checkRate(st, chk);
  const statName = chk.npc
    ? `${NPCS.find(p => p.id === chk.npc)?.name ?? chk.npc}${STATS[chk.key ?? 'aff'].name}`
    : STATS[chk.stat ?? 'dignity'].name;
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
    return { ok: false, reason: '条件未满足', cost };
  }
  return { ok: true, reason: '', cost };
}

function applyOutcome(st: GameState, out: Partial<Outcome>, cost = 0): void {
  if (cost) st.silver -= cost;
  if (out.fx) {
    if (out.fx.silver) st.silver += out.fx.silver;
    if (out.fx.dignity) st.dignity = cap(st.dignity + out.fx.dignity);
    if (out.fx.infamy) st.infamy = cap(st.infamy + out.fx.infamy);
    if (out.fx.sanity) st.sanity = cap(st.sanity + out.fx.sanity);
    if (out.fx.pressure) st.pressure = cap(st.pressure + out.fx.pressure);
  }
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
  if (out.queue) {
    for (const [nid, delay] of out.queue) {
      if (!st.done[nid] && !st.queued.some(q => q.id === nid)) {
        st.queued.push({ id: nid, due: st.season + (delay || 0) });
      }
    }
  }
}

export interface LedgerRow {
  label: string;
  val: number;
  note?: string;
}

export function calcLedger(st: GameState): { rows: LedgerRow[]; net: number } {
  const rows: LedgerRow[] = [];
  const baseGross =
    4 +
    (st.items.includes('cellar_key') ? 1 : 0) +
    (st.flags.inesPartner && !st.flags.inesGone ? 1 : 0) +
    (st.flags.inesSaved && !st.flags.inesGone ? 1 : 0) +
    (st.flags.cellarRepaired ? 1 : 0);
  rows.push({
    label: '白鹿酒馆毛利',
    val: baseGross,
    note: st.items.includes('cellar_key') ? '含酒窖钥匙' : '酒窖钥匙已失'
  });

  if (st.flags.upgRooms) rows.push({ label: '楼上雅间包房净赚', val: 3 });

  const dignityBonus = st.dignity >= 70 ? 2 : st.dignity < 35 ? -2 : 0;
  if (dignityBonus !== 0) {
    rows.push({ label: dignityBonus > 0 ? '熟客体面溢价' : '名声败坏客流流失', val: dignityBonus });
  }
  if (st.flags.maltStock) rows.push({ label: '囤积黑麦芽盈利', val: 5 });
  if (st.flags.cheapGrain) rows.push({ label: '黑麦熟客折让', val: 1 });
  if (st.flags.veraPartner && !st.flags.veraGone) rows.push({ label: '后巷黑药代卖分成', val: 3 });

  const rent = st.flags.heriotAle ? 1 : 2;
  rows.push({ label: '麦田佃租进项', val: rent });

  let tithe = -3;
  if (st.flags.martinLeashed || st.flags.martinFavour || st.flags.taxBribed) tithe = 0;
  else if (st.flags.martinSpurned) tithe = -4;
  else if (st.flags.martinOwes || st.npc.martin.aff >= 60) tithe = -2;
  rows.push({
    label: '教区什一税与酒税',
    val: tithe,
    note: tithe === 0 ? '已获宽限/改账' : st.flags.martinOwes ? '马丁人情折让' : ''
  });

  const upkeep = st.season % 4 === 3 ? -4 : -3;
  rows.push({ label: st.season % 4 === 3 ? '冬日柴薪与酒水损耗' : '柴薪与酒水损耗', val: upkeep });

  const net = rows.reduce((a, r) => a + r.val, 0);
  return { rows, net };
}

export function checkCrash(st: GameState): string | null {
  if (st.ending) return st.ending;
  const c = CFG.crash;
  if (st.flags.hubertBride) return (st.ending = 'hubert_bride');
  if (st.sanity <= c.sanity) return (st.ending = 'madness');
  if (st.infamy >= c.infamy) return (st.ending = 'heresy');
  if (st.pressure >= c.pressure) return (st.ending = 'seizure');
  if (st.dignity <= c.dignity || (st.dignity <= 38 && st.infamy >= 70)) return (st.ending = 'disgrace');
  if (st.debtSeasons >= c.debtSeasons) return (st.ending = 'bondage');
  return null;
}

export function resolveFinalEnding(st: GameState): string {
  const tgt = effectiveTarget(st);
  if (st.silver >= tgt) {
    if (st.flags.inesPact) return 'win_ines';
    if (st.flags.thomasPact) return 'win_thomas';
    if (st.flags.rolandBetrothed) return 'win_roland';
    if (st.flags.hubertExposed) return 'win_exposed';
    if (st.dignity >= 65 && st.infamy <= 30) return 'win_clean';
    if (st.infamy >= 60) return 'win_dark';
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
  return 'lose';
}

/* ---------- 锁定抽取：peek 队列不删除，暂退不会丢事件也不会刷 RNG ---------- */
export function pickStorylet(st: GameState, loc: LocKey): StoryNode | null {
  const lockedId = st.pendingLoc[loc];
  if (lockedId) {
    const locked = STORY_NODES.find(n => n.id === lockedId);
    if (locked && !st.done[locked.id]) return locked;
    delete st.pendingLoc[loc];
  }

  // 1. 优先查看已到期的连锁队列（只 peek，解决后才 splice）
  const qItem = st.queued.find(q => {
    if (q.due > st.season) return false;
    const node = STORY_NODES.find(n => n.id === q.id);
    return !!node && node.loc === loc && !st.done[node.id] && testCond(st, node.req);
  });
  if (qItem) {
    const node = STORY_NODES.find(n => n.id === qItem.id) ?? null;
    if (node) st.pendingLoc[loc] = node.id;
    return node;
  }

  // 2. 常规候选池（排除 fallback / crisis / chain / beat）
  const pool = STORY_NODES.filter(n => {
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

  const fb = STORY_NODES.find(n => n.loc === loc && n.fallback) ?? null;
  if (fb) st.pendingLoc[loc] = fb.id;
  return fb;
}

export function pickCrisis(st: GameState): StoryNode | null {
  const list = STORY_NODES.filter(n => {
    if (!n.crisis) return false;
    if (n.once && st.done[n.id]) return false;
    if (n.cooldown && st.seen[n.id] != null && st.season - st.seen[n.id] < n.cooldown) return false;
    return testCond(st, n.req);
  }).sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  return list[0] ?? null;
}

export function visit(st: GameState, loc: LocKey): StoryNode | null {
  if (st.ending || st.trial || st.ap <= 0) return null;
  const node = pickStorylet(st, loc);
  if (!node) return null;
  st.activeEvent = { id: node.id, crisis: false };
  st.codex[node.id] = true;
  return node;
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

  if (!wasCrisis && !wasBeat) st.ap = Math.max(0, st.ap - 1);
  st.seen[node.id] = st.season;
  if (node.once) st.done[node.id] = true;
  st.codex[node.id] = true;
  st.queued = st.queued.filter(q => q.id !== node.id);
  if (st.pendingLoc[node.loc] === node.id) delete st.pendingLoc[node.loc];

  st.logs.push(`【${node.title}】${out.text}`);
  const crash = checkCrash(st);

  // 多拍续幕（不额外扣烛火，不弹中断）
  if (!crash && out.next) {
    const nextNode = STORY_NODES.find(n => n.id === out.next);
    if (nextNode) {
      st.activeEvent = { id: nextNode.id, crisis: wasCrisis, beat: true };
      st.codex[nextNode.id] = true;
      return { node, choice: ch, outcome: out, rolled, crash: null, chainedTo: nextNode };
    }
  }

  st.activeEvent = null;
  return { node, choice: ch, outcome: out, rolled, crash, chainedTo: null };
}

export function rest(st: GameState) {
  if (st.ending || st.trial || st.ap <= 0) return null;
  st.ap--;
  st.sanity = cap(st.sanity + CFG.rest.sanity);
  const msg = '插上门闩熄灯歇息，难得睡了一个无梦的安稳觉。';
  st.logs.push(msg);
  return { msg };
}

/* ---------- 经营升级与提前终审 ---------- */
export function buyUpgrade(st: GameState, upgradeId: string) {
  if (st.ending || st.trial) return { error: '账簿已封存' };
  const u = UPGRADES.find(x => x.id === upgradeId);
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
  if (st.ending || st.trial) return false;
  const tgt = effectiveTarget(st);
  return st.silver >= tgt && (!!st.flags.hubertExposed || !!st.flags.hubertPoisoned);
}

/* ---------- 人物互动：gift / favor (6人专属) / scheme ---------- */
export function interactNpc(st: GameState, id: NpcId, action: 'gift' | 'favor' | 'gossip' | 'scheme') {
  if (st.ending || st.trial || st.ap <= 0) return { error: '本季烛火已尽' };
  const p = NPCS.find(x => x.id === id);
  const ns = st.npc[id];
  if (!p || !ns) return { error: '未知人物' };
  const status = npcStatus(st, id);
  if (status.gone) return { error: `${p.name}已${status.badge}，无法往来` };

  if (action === 'gift') {
    if (st.silver < CFG.gift.cost) return { error: `需 ${CFG.gift.cost} 银先令` };
    st.silver -= CFG.gift.cost;
    ns.aff = cap(ns.aff + CFG.gift.aff);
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
      const msg = '你暗中放话给休伯特的债主，逼得他焦头烂额，压迫度 −7%。';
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
      const msg = '两枚银先令滑进马丁袖筒，他提笔划掉了白鹿本季的什一税。';
      st.logs.push(msg);
      return { msg, crash: checkCrash(st) };
    }
    if (id === 'ines') {
      if (st.silver < 1) return { error: '需 1 银先令' };
      st.silver -= 1;
      st.flags.gossipEdge = true;
      ns.aff = cap(ns.aff + 4);
      st.ap--;
      const msg = '伊内丝凑到你耳边吐出楼上客人的醉话——下次暗中设局胜算 +15%。';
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
      const msg = '你在告解室塞下两枚「赎罪捐」，托马斯替你在教区妇人间压下了恶名流言。';
      st.logs.push(msg);
      return { msg, crash: checkCrash(st) };
    }
    if (id === 'roland') {
      if (ns.aff < 35) return { error: '需罗兰情谊 ≥35' };
      st.pressure = cap(st.pressure - 12);
      ns.aff = cap(ns.aff - 4);
      ns.sus = cap(ns.sus + 4);
      st.ap--;
      const msg = '罗兰派两名亲兵骑马绕了休伯特院子三圈，小叔子压迫度骤降 12%。';
      st.logs.push(msg);
      return { msg, crash: checkCrash(st) };
    }
    if (id === 'vera') {
      const price = st.flags.veraDiscount ? 1 : 3;
      if (st.silver < price) return { error: `需 ${price} 银先令` };
      if (st.items.includes('calm_vial')) return { error: '随身已有安神苦药' };
      st.silver -= price;
      st.items.push('calm_vial');
      ns.aff = cap(ns.aff + 3);
      st.ap--;
      const msg = `以 ${price} 银先令从维拉处暗购了一瓶「安神苦药」${st.flags.veraDiscount ? '（已享半价优惠）' : ''}。`;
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
    CFG.scheme.base - Math.round(ns.sus * 0.5) + (st.flags.gossipEdge ? 15 : 0),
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

export function getTrialView(st: GameState): { title: string; seal: SealKey; text: string; options: TrialOption[] } {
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
    if (st.proofs.includes('clerk_testimony') || st.flags.hubertDoubted) {
      opts.push({ id: 'r1_clerk', label: '宣读主教府葬礼名册日期，质疑死人立契', hint: '终审银款门槛 −5 · 确立伪契疑点' });
    }
    opts.push({ id: 'r1_endure', label: '不争文书，直接以足银与规矩见分晓', hint: '进入第二回合：教区品行质询' });
    return { title: '终审第一幕 · 地契质证', seal: 'scales', text, options: opts };
  }

  if (tr.round === 2) {
    const text = `地契争执暂落，教区总铎的书记员却起身翻开案卷，冷声发难：「按庄园习惯法，寡妇守产须『守寡且贞洁』。${
      st.infamy >= 55 ? '如今河谷流言沸腾，说你放贷、私通、勾结后巷巫婆——你拿什么证明清白？' : '既要续掌白鹿，请出示教区品行担保或宣誓助讼人。'
    }${st.flags.notaryDead ? '暗地里还有人窃窃私语河里那具断指浮尸。' : ''}」`;
    const opts: TrialOption[] = [];
    if (st.flags.thomasWitness || st.flags.thomasBond) {
      opts.push({ id: 'r2_thomas', label: '呈上托马斯神父亲笔盖印的「守寡贞洁证明」', hint: '免除教会附加罚金 · 终审门槛 −4' });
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

  // Round 3: 过秤点银与最终归宿拍板
  const enough = st.silver >= tgt;
  const text = enough
    ? `铜秤在教堂石阶上稳稳停住——你交出的 ${st.silver} 银先令足数盖过了 ${tgt} 银先令的终审门槛！休伯特脸色惨白如死尸，整片圣裘德河谷屏息看着你。钥匙保住了，现在由你亲手决定白鹿与自己的余生归宿。`
    : `书记员反复数过两遍：秤盘上只有 ${st.silver} 银先令，仍差 ${tgt - st.silver} 银先令才够 ${tgt} 的门槛。休伯特已狞笑着伸手来扯你腰间的酒窖钥匙……`;
  const opts: TrialOption[] = [];

  if (enough) {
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
    const defWin = st.dignity >= 65 && st.infamy <= 30 ? 'win_clean' : st.infamy >= 60 ? 'win_dark' : 'win_plain';
    opts.push({ id: `end:${defWin}`, label: '独自收起传票与钥匙，今夜照常点灯开张', hint: `结局：${ENDINGS[defWin].title}` });
  } else {
    const hasLegal = st.flags.hubertExposed || st.flags.hubertDoubted || st.flags.thomasWitness || st.flags.grainWitness || st.flags.seekWitness;
    if (st.silver >= tgt - 10 && hasLegal) {
      opts.push({ id: 'end:narrow_legal', label: '援引伪契与证人证词，强迫法庭改判分期缓缴', hint: '险胜结局：伪契破局' });
    }
    if (st.flags.rolandBetrothed || st.npc.roland.aff >= 70) {
      opts.push({ id: 'end:lose_roland', label: '接下罗兰砸上秤盘的沉重聘礼钱袋', hint: '代价结局：聘礼与锁链' });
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
    } else if (optId === 'r1_clerk') {
      st.proofs = st.proofs.filter(x => x !== 'clerk_testimony');
      st.flags.hubertDoubted = true;
      tr.targetMod -= 5;
      note = '葬礼名册日期令休伯特支吾失措，终审银款门槛降低 5 银先令。';
    }
    tr.notes.push(note);
    tr.round = 2;
    return { done: false, note };
  }

  if (tr.round === 2) {
    let note = '品行质询落幕。';
    if (optId === 'r2_thomas') {
      tr.targetMod -= 4;
      note = '教区贞洁证明盖印清晰，总铎无可挑剔，门槛再降 4 银先令。';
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
    } else if (st.dignity < 60 && st.infamy >= 45) {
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

/* ---------- 换季结算 ---------- */
export function advanceSeason(st: GameState, interactiveTrial = false) {
  if (st.ending) return { ending: st.ending };
  const oldDate = dateText(st);
  const ledger = calcLedger(st);
  st.silver += ledger.net;
  delete st.flags.maltStock;
  delete st.flags.taxBribed;
  st.pendingLoc = {}; // 新一季清空地点锁定

  if (st.silver < 0) st.debtSeasons++;
  else st.debtSeasons = 0;

  const isWinter = st.season % 4 === 3;
  let sanDelta = isWinter ? CFG.perSeason.sanityWinter : CFG.perSeason.sanity;
  if (st.flags.martinFavour) sanDelta -= 3;
  if (st.flags.notaryDead) sanDelta -= 1;
  if (st.flags.thomasBond) sanDelta += 1;
  if (st.flags.veraPartner && !st.flags.veraGone) st.infamy = cap(st.infamy + 2);
  if (st.infamy >= 60) st.dignity = cap(st.dignity - 4);
  st.sanity = cap(st.sanity + sanDelta);
  st.infamy = cap(st.infamy + CFG.perSeason.infamy);

  let pDelta: number = CFG.perSeason.pressure;
  if (st.flags.hubertExposed) pDelta = 0;
  else if (st.flags.hubertPoisoned) pDelta = 2;
  else if (st.flags.rolandPatron) pDelta = 3;
  else if (st.flags.rolandOwes) pDelta = 4;
  else if (st.npc.hubert.aff >= 60) pDelta = 4;
  if (st.flags.upgGuards) pDelta = Math.max(0, pDelta - 4);
  if (st.flags.rolandEnemy) pDelta += 3;
  else if (st.flags.rolandSpurned) pDelta += 2;
  st.pressure = cap(st.pressure + pDelta);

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

  const crash = checkCrash(st);
  if (crash) return { ledger, ending: crash };

  if (st.season >= CFG.seasons) {
    if (interactiveTrial) {
      startTrial(st, false);
      return { ledger, trial: st.trial };
    }
    st.ending = resolveFinalEnding(st);
    return { ledger, ending: st.ending };
  }

  st.logs = [
    `翻过 ${oldDate} 的账页，本季净结余 ${ledger.net >= 0 ? '+' : '−'}${Math.abs(ledger.net)} 银先令。`,
    stolen.length
      ? `暗格被人撬开，「${stolen.join('、')}」不翼而飞。`
      : st.flags.notaryDead
        ? '夜里仍梦见河里那具断指浮尸（理智 −1），新季三盏烛火已点亮。'
        : '新季开张，柜台上的三盏烛火重新点亮。'
  ];

  const crisis = pickCrisis(st);
  if (crisis) {
    st.activeEvent = { id: crisis.id, crisis: true };
    st.codex[crisis.id] = true;
  }
  return { ledger, crisis, stolen };
}

export function npcLine(st: GameState, id: NpcId): string {
  const stt = npcStatus(st, id);
  if (stt.gone) return stt.epitaph;
  const p = NPCS.find(x => x.id === id);
  const ns = st.npc[id];
  if (!p || !ns) return '';
  if (id === 'roland' && st.flags.rolandSpurned && ns.aff < 50) {
    return '「泥地里的手套我还没忘，寡妇。终审前河谷的风雪大得很，好自为之。」';
  }
  if (ns.sus >= 75) return p.lines.wary;
  if (ns.aff >= 70) return p.lines.high;
  if (ns.aff >= 40) return p.lines.mid;
  return p.lines.low;
}

/* ---------- 持久化（单局存档 + 跨周目永久元档案 + 偏好） ---------- */
const SAVE_KEY = 'whl_save_v20';
const META_KEY = 'whl_meta_v20';
const PREF_KEY = 'whl_prefs_v20';

export function serializeSave(st: GameState): string {
  return JSON.stringify(st);
}

export function deserializeSave(raw: string): GameState | null {
  try {
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object' || typeof obj.season !== 'number' || !obj.npc) return null;
    const base = fresh(obj.seed);
    return { ...base, ...obj, npc: { ...base.npc, ...obj.npc }, pendingLoc: obj.pendingLoc || {} };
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
  const def: MetaProfile = { codex: {}, endings: {}, runs: 0, wins: 0, bestSilver: 0 };
  try {
    if (typeof localStorage === 'undefined') return def;
    const obj = JSON.parse(localStorage.getItem(META_KEY) || '{}');
    return {
      codex: obj.codex || {},
      endings: obj.endings || {},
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
