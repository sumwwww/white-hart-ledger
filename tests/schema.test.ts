import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as v from 'valibot';
import { BAD_ABBR_RE, StoryNodeSchema } from '../src/data/schema';
import { STORY_NODES } from '../src/data/storylets';
import { ENDINGS, ITEMS, NPCS, PROOFS, TRAITS } from '../src/data/world';
import { INK_THEATERS, InkSession } from '../src/engine/inkRunner';
import * as E from '../src/engine/game';

describe('v3.0 全量 Storylet Schema、Ink 深度剧场与零死 Flag 校验', () => {
  it('全部 100+ 节点均通过 Valibot Schema 严格校验且无重复 ID', () => {
    const ids = new Set<string>();
    for (const node of STORY_NODES) {
      const res = v.safeParse(StoryNodeSchema, node);
      expect(res.success, `节点 ${node.id} Schema 失败: ${JSON.stringify(res.issues)}`).toBe(true);
      expect(ids.has(node.id), `重复节点 id: ${node.id}`).toBe(false);
      ids.add(node.id);
    }
    expect(STORY_NODES.length).toBeGreaterThanOrEqual(100);
  });

  it('所有引用的把柄、物品、特质、NPC、队列、next 续幕、Ink 剧场均存在，无晦涩缩写且零死 Flag', () => {
    const nodeIds = new Set(STORY_NODES.map(n => n.id));
    const theaterIds = new Set(INK_THEATERS.map(t => t.id));
    const npcIds = new Set(NPCS.map(n => n.id));
    const producedFlags = new Set<string>();
    const consumedFlags = new Set<string>();

    const scanCond = (c?: import('../src/data/schema').Cond) => {
      if (!c) return;
      for (const f of c.flags ?? []) consumedFlags.add(f);
      for (const f of c.not ?? []) consumedFlags.add(f);
      if (c.trait) expect(TRAITS[c.trait], `未知条件特质 ${c.trait}`).toBeDefined();
      if (c.noTrait) expect(TRAITS[c.noTrait], `未知条件特质 ${c.noTrait}`).toBeDefined();
    };

    for (const n of STORY_NODES) {
      expect(BAD_ABBR_RE.test(n.text), `${n.id} 正文含晦涩缩写`).toBe(false);
      expect(n.choices.some(c => !c.cost && !c.req), `${n.id} 缺少无门槛零花费保底选项（软锁风险）`).toBe(true);
      scanCond(n.req);
      for (const ch of n.choices) {
        expect(BAD_ABBR_RE.test(ch.label), `${n.id} 选项含晦涩缩写`).toBe(false);
        scanCond(ch.req);
        scanCond(ch.check?.auto);
        for (const out of [ch.ok, ch.fail].filter(Boolean)) {
          expect(BAD_ABBR_RE.test(out!.text), `${n.id} 结果含晦涩缩写`).toBe(false);
          for (const f of out!.set ?? []) producedFlags.add(f);
          if (out!.npc) {
            for (const k of Object.keys(out!.npc)) expect(npcIds.has(k as never)).toBe(true);
          }
          for (const g of out!.gain ?? []) {
            if (g.startsWith('proof:')) expect(PROOFS[g.slice(6)], `未知把柄 ${g}`).toBeDefined();
            if (g.startsWith('item:')) expect(ITEMS[g.slice(5)], `未知物品 ${g}`).toBeDefined();
          }
          for (const t of out!.trait ?? []) expect(TRAITS[t], `未知特质 ${t}`).toBeDefined();
          for (const t of out!.loseTrait ?? []) expect(TRAITS[t], `未知移除特质 ${t}`).toBeDefined();
          for (const [qid] of out!.queue ?? []) {
            expect(nodeIds.has(qid), `未知 queue 目标 ${qid}`).toBe(true);
          }
          if (out!.next) {
            expect(nodeIds.has(out!.next), `未知 next 续幕 ${out!.next}`).toBe(true);
          }
          if (out!.ink) {
            expect(theaterIds.has(out!.ink), `未知 Ink 剧场 ${out!.ink}`).toBe(true);
          }
        }
      }
    }

    for (const pf of Object.values(PROOFS)) {
      for (const act of [pf.reveal, pf.sell, pf.burn]) {
        for (const f of act.set ?? []) producedFlags.add(f);
      }
    }

    const engSrc = fs.readFileSync(path.resolve('src/engine/game.ts'), 'utf8');
    const uiSrc = fs.readFileSync(path.resolve('src/ui/app.ts'), 'utf8');
    const inkSrc = fs.readFileSync(path.resolve('src/engine/inkRunner.ts'), 'utf8');
    for (const m of (engSrc + uiSrc + inkSrc).matchAll(/flags\.([a-zA-Z0-9_]+)/g)) consumedFlags.add(m[1]);

    const deadFlags = [...producedFlags].filter(f => !consumedFlags.has(f));
    expect(deadFlags, `存在未兑现的死 Flag: ${deadFlags.join(', ')}`).toEqual([]);

    for (const orig of ['widow', 'knight'] as const) {
      for (const loc of ['tavern', 'church', 'market', 'alley', 'slum', 'manor', 'palace'] as const) {
        expect(
          STORY_NODES.some(n => E.nodeMatchesOrigin(n, orig) && n.loc === loc && n.fallback),
          `${orig}:${loc} 缺少兜底节点`
        ).toBe(true);
      }
    }
    expect(Object.keys(PROOFS).length).toBeGreaterThanOrEqual(16);
    expect(Object.keys(ENDINGS).length).toBeGreaterThanOrEqual(34);
  });

  it('全部 14 场开源 inkjs 多回合剧场（寡妇 10 + 私生佣兵 4）均可正常启动、选择并落幕', () => {
    expect(INK_THEATERS.length).toBe(14);
    for (const t of INK_THEATERS) {
      const st = E.fresh(1362, 'chronicle', t.origin);
      st.items.push('bitter_draught', 'blade_venom');
      st.proofs.push('forged_deed');
      const sess = new InkSession(t.id, st);
      let eff = sess.step();
      E.applyInkEffects(st, eff, sess.view.title);
      expect(sess.view.paragraphs.length, `剧场 ${t.id} 首段为空`).toBeGreaterThan(0);
      let steps = 0;
      while (!sess.view.done && steps++ < 15) {
        expect(sess.view.choices.length).toBeGreaterThan(0);
        eff = sess.choose(0);
        E.applyInkEffects(st, eff, sess.view.title);
      }
      expect(sess.view.done, `剧场 ${t.id} 未能正常结束`).toBe(true);
    }
  });
});
