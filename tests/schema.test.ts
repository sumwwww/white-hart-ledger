import { describe, expect, it } from 'vitest';
import * as v from 'valibot';
import { BAD_ABBR_RE, StoryNodeSchema } from '../src/data/schema';
import { STORY_NODES } from '../src/data/storylets';
import { ENDINGS, ITEMS, NPCS, PROOFS } from '../src/data/world';

describe('STORY_NODES Valibot Schema & 完整性校验', () => {
  it('全部节点均通过 Valibot Schema 严格校验', () => {
    const ids = new Set<string>();
    for (const node of STORY_NODES) {
      const res = v.safeParse(StoryNodeSchema, node);
      expect(res.success, `节点 ${node.id} Schema 失败: ${JSON.stringify(res.issues)}`).toBe(true);
      expect(ids.has(node.id), `重复节点 id: ${node.id}`).toBe(false);
      ids.add(node.id);
    }
    expect(STORY_NODES.length).toBeGreaterThanOrEqual(55);
  });

  it('所有引用的把柄、物品、NPC、队列目标均存在且无晦涩缩写', () => {
    const nodeIds = new Set(STORY_NODES.map(n => n.id));
    const npcIds = new Set(NPCS.map(n => n.id));

    for (const n of STORY_NODES) {
      expect(BAD_ABBR_RE.test(n.text), `${n.id} 正文含晦涩缩写`).toBe(false);
      for (const ch of n.choices) {
        expect(BAD_ABBR_RE.test(ch.label), `${n.id} 选项含晦涩缩写`).toBe(false);
        for (const out of [ch.ok, ch.fail].filter(Boolean)) {
          expect(BAD_ABBR_RE.test(out!.text), `${n.id} 结果含晦涩缩写`).toBe(false);
          if (out!.npc) {
            for (const k of Object.keys(out!.npc)) expect(npcIds.has(k as never)).toBe(true);
          }
          for (const g of out!.gain ?? []) {
            if (g.startsWith('proof:')) expect(PROOFS[g.slice(6)], `未知把柄 ${g}`).toBeDefined();
            if (g.startsWith('item:')) expect(ITEMS[g.slice(5)], `未知物品 ${g}`).toBeDefined();
          }
          for (const [qid] of out!.queue ?? []) {
            expect(nodeIds.has(qid), `未知 queue 目标 ${qid}`).toBe(true);
          }
        }
      }
    }

    for (const loc of ['tavern', 'church', 'market', 'alley'] as const) {
      expect(STORY_NODES.some(n => n.loc === loc && n.fallback)).toBe(true);
    }
    expect(Object.keys(PROOFS).length).toBeGreaterThanOrEqual(14);
    expect(Object.keys(ENDINGS).length).toBeGreaterThanOrEqual(16);
  });
});
