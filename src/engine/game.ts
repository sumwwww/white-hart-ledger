import type { Check, Choice, Cond, Fx, LocKey, NpcDelta, NpcId, Outcome, StoryNode } from '../data/schema';
import { CFG, ENDINGS, ITEMS, NPCS, PROOFS, SEASONS, STATS, VERSION } from '../data/world';
import { STORY_NODES } from '../data/storylets';

export interface NpcState {
  aff: number;
  sus: number;
  dug: boolean;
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
  codex: Record<string, boolean>;
  activeEvent: { id: string; crisis: boolean } | null;
  logs: string[];
  ending: string | null;
}

export interface Prefs {
  font: 'std' | 'lg';
  motion: boolean;
  sound: boolean;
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
    codex: {},
    activeEvent: null,
    logs: ['酒窖里还剩六桶春酿，钥匙仍系在你腰间。', '休伯特把传票钉在了白鹿酒馆的门板上。'],
    ending: null
  };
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
  return CFG.target - (st.flags.hasAdvocate ? 5 : 0);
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
  if (chk.auto && testCond(st, chk.auto)) return '稳妥（已有凭据）';
  const rate = checkRate(st, chk);
  const statName = chk.npc
    ? `${NPCS.find(p => p.id === chk.npc)?.name ?? chk.npc}${STATS[chk.key ?? 'aff'].name}`
    : STATS[chk.stat ?? 'dignity'].name;
  return `${statName}检定 · 胜算 ${rate}%`;
}

export function choiceState(st: GameState, ch: Choice): { ok: boolean; reason: string } {
  if (st.ending) return { ok: false, reason: '账簿已封存' };
  if (ch.cost && st.silver < ch.cost) return { ok: false, reason: `需 ${ch.cost} 银先令` };
  if (ch.req && !testCond(st, ch.req)) {
    if (ch.req.slot && st.proofs.length >= st.maxSlots) return { ok: false, reason: '把柄暗格已满' };
    if (ch.req.proof) return { ok: false, reason: `需把柄「${PROOFS[ch.req.proof]?.name}」` };
    if (ch.req.proofAny) return { ok: false, reason: '缺少对应把柄' };
    return { ok: false, reason: '条件未满足' };
  }
  return { ok: true, reason: '' };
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
  const baseGross = 4 + (st.items.includes('cellar_key') ? 1 : 0) + (st.flags.inesPartner ? 1 : 0);
  rows.push({
    label: '白鹿酒馆毛利',
    val: baseGross,
    note: st.items.includes('cellar_key') ? '含酒窖钥匙' : '酒窖钥匙已失'
  });

  const dignityBonus = st.dignity >= 70 ? 2 : st.dignity < 35 ? -2 : 0;
  if (dignityBonus !== 0) {
    rows.push({ label: dignityBonus > 0 ? '熟客体面溢价' : '名声败坏客流流失', val: dignityBonus });
  }
  if (st.flags.maltStock) rows.push({ label: '囤积黑麦芽盈利', val: 5 });
  if (st.flags.cheapGrain) rows.push({ label: '黑麦熟客折让', val: 1 });
  if (st.flags.veraPartner) rows.push({ label: '后巷黑药代卖分成', val: 3 });

  const rent = st.flags.heriotAle ? 1 : 2;
  rows.push({ label: '麦田佃租进项', val: rent });

  let tithe = -3;
  if (st.flags.martinLeashed || st.flags.martinFavour) tithe = 0;
  else if (st.flags.martinSpurned) tithe = -4;
  else if (st.npc.martin.aff >= 60) tithe = -2;
  rows.push({ label: '教区什一税与酒税', val: tithe, note: tithe === 0 ? '已获宽限' : '' });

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
  if (st.dignity <= c.dignity) return (st.ending = 'disgrace');
  if (st.debtSeasons >= c.debtSeasons) return (st.ending = 'bondage');
  return null;
}

export function resolveFinalEnding(st: GameState): string {
  const tgt = effectiveTarget(st);
  if (st.silver >= tgt) {
    if (st.flags.inesPact) return 'win_ines';
    if (st.flags.thomasPact) return 'win_thomas';
    if (st.flags.hubertExposed) return 'win_exposed';
    if (st.flags.rolandBetrothed) return 'win_roland';
    if (st.dignity >= 65 && st.infamy <= 30) return 'win_clean';
    if (st.infamy >= 60) return 'win_dark';
    return 'win_plain';
  }
  if (st.silver >= tgt - 10 && (st.flags.hubertExposed || st.flags.thomasWitness || st.flags.grainWitness)) {
    return 'narrow_legal';
  }
  if (st.flags.rolandBetrothed || st.npc.roland.aff >= 75) return 'lose_roland';
  return 'lose';
}

export function pickStorylet(st: GameState, loc: LocKey): StoryNode | null {
  const qi = st.queued.findIndex(q => {
    if (q.due > st.season) return false;
    const node = STORY_NODES.find(n => n.id === q.id);
    return !!node && node.loc === loc && !st.done[node.id] && testCond(st, node.req);
  });
  if (qi >= 0) {
    const q = st.queued.splice(qi, 1)[0];
    return STORY_NODES.find(n => n.id === q.id) ?? null;
  }

  const pool = STORY_NODES.filter(n => {
    if (n.loc !== loc || n.fallback || n.crisis || n.chain) return false;
    if (n.once && st.done[n.id]) return false;
    if (n.cooldown && st.seen[n.id] != null && st.season - st.seen[n.id] < n.cooldown) return false;
    return testCond(st, n.req);
  });

  if (pool.length) {
    const total = pool.reduce((a, n) => a + (n.weight ?? 10), 0);
    let r = nextRand(st) * total;
    for (const n of pool) {
      r -= n.weight ?? 10;
      if (r <= 0) return n;
    }
    return pool[pool.length - 1];
  }

  return STORY_NODES.find(n => n.loc === loc && n.fallback) ?? null;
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
  if (st.ending || st.ap <= 0) return null;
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
  applyOutcome(st, out, ch.cost ?? 0);

  if (!st.activeEvent.crisis) st.ap = Math.max(0, st.ap - 1);
  st.seen[node.id] = st.season;
  if (node.once) st.done[node.id] = true;
  st.codex[node.id] = true;
  st.activeEvent = null;

  st.logs.push(`【${node.title}】${out.text}`);
  const crash = checkCrash(st);
  return { node, choice: ch, outcome: out, rolled, crash };
}

export function rest(st: GameState) {
  if (st.ending || st.ap <= 0) return null;
  st.ap--;
  st.sanity = cap(st.sanity + CFG.rest.sanity);
  const msg = '插上门闩熄灯歇息，难得睡了一个无梦的安稳觉。';
  st.logs.push(msg);
  return { msg };
}

export function interactNpc(st: GameState, id: NpcId, action: 'gift' | 'gossip' | 'scheme') {
  if (st.ending || st.ap <= 0) return { error: '本季烛火已尽' };
  const p = NPCS.find(x => x.id === id);
  const ns = st.npc[id];
  if (!p || !ns) return { error: '未知人物' };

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

  if (action === 'gossip') {
    st.infamy = cap(st.infamy + CFG.gossip.infamy);
    ns.aff = cap(ns.aff + CFG.gossip.aff);
    ns.sus = cap(ns.sus + CFG.gossip.sus);
    applyOutcome(st, { fx: p.gossip });
    st.ap--;
    const msg = `关于${p.name}的腌臜流言在集市和酒馆传开了。`;
    st.logs.push(msg);
    return { msg, crash: checkCrash(st) };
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
  if (st.ending) return { error: '账簿已封存' };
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
  if (st.ending) return { error: '账簿已封存' };
  const iid = st.items[idx];
  const it = ITEMS[iid];
  if (!it) return { error: '此格为空' };
  if (!it.use) return { msg: it.desc, passive: true };
  if (it.use.consume) st.items.splice(idx, 1);
  applyOutcome(st, it.use);
  st.logs.push(`【${it.name}】${it.use.text}`);
  return { msg: it.use.text, crash: checkCrash(st) };
}

export function advanceSeason(st: GameState) {
  if (st.ending) return { ending: st.ending };
  const oldDate = dateText(st);
  const ledger = calcLedger(st);
  st.silver += ledger.net;
  delete st.flags.maltStock;

  if (st.silver < 0) st.debtSeasons++;
  else st.debtSeasons = 0;

  const isWinter = st.season % 4 === 3;
  let sanDelta = isWinter ? CFG.perSeason.sanityWinter : CFG.perSeason.sanity;
  if (st.flags.martinFavour) sanDelta -= 3;
  if (st.flags.veraPartner) st.infamy = cap(st.infamy + 2);
  st.sanity = cap(st.sanity + sanDelta);
  st.infamy = cap(st.infamy + CFG.perSeason.infamy);

  let pDelta: number = CFG.perSeason.pressure;
  if (st.flags.hubertExposed) pDelta = 0;
  else if (st.flags.hubertPoisoned) pDelta = 2;
  else if (st.flags.rolandPatron) pDelta = 3;
  else if (st.npc.hubert.aff >= 60) pDelta = 4;
  if (st.flags.rolandEnemy) pDelta += 3;
  st.pressure = cap(st.pressure + pDelta);

  const stolen: string[] = [];
  for (let i = st.proofs.length - 1; i >= 0; i--) {
    const pf = PROOFS[st.proofs[i]];
    if (!pf) continue;
    const t = st.npc[pf.target];
    if (!t) continue;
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
    st.ending = resolveFinalEnding(st);
    return { ledger, ending: st.ending };
  }

  st.logs = [
    `翻过 ${oldDate} 的账页，本季净结余 ${ledger.net >= 0 ? '+' : '−'}${Math.abs(ledger.net)} 银先令。`,
    stolen.length ? `暗格被人撬开，「${stolen.join('、')}」不翼而飞。` : '新季开张，柜台上的三盏烛火重新点亮。'
  ];

  const crisis = pickCrisis(st);
  if (crisis) {
    st.activeEvent = { id: crisis.id, crisis: true };
    st.codex[crisis.id] = true;
  }
  return { ledger, crisis, stolen };
}

export function npcLine(st: GameState, id: NpcId): string {
  const p = NPCS.find(x => x.id === id);
  const ns = st.npc[id];
  if (!p || !ns) return '';
  if (ns.sus >= 75) return p.lines.wary;
  if (ns.aff >= 70) return p.lines.high;
  if (ns.aff >= 40) return p.lines.mid;
  return p.lines.low;
}

/* ---------- 存档适配器（预留 Capacitor Filesystem 替换点 + 存档码导入导出） ---------- */
const SAVE_KEY = 'whl_save_v15';
const PREF_KEY = 'whl_prefs_v15';

export function serializeSave(st: GameState): string {
  return JSON.stringify(st);
}

export function deserializeSave(raw: string): GameState | null {
  try {
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object' || typeof obj.season !== 'number' || !obj.npc) return null;
    const base = fresh(obj.seed);
    const merged: GameState = { ...base, ...obj, npc: { ...base.npc, ...obj.npc } };
    return merged;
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

export function loadPrefs(): Prefs {
  const def: Prefs = { font: 'std', motion: true, sound: true };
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
