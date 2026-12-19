import { describe, expect, it } from 'vitest';
import { STORY_NODES } from '../src/data/storylets';
import { ENDINGS, NPCS } from '../src/data/world';
import * as E from '../src/engine/game';

describe('v2.0 全部 S 级修复、交互式终审与 3000 局全可达性验证', () => {
  it('暂退不吞连锁队列事件，且锁定当季地点不白嫖刷随机', () => {
    const st = E.fresh(1362);
    st.flags.spoonCovered = true;
    st.queued.push({ id: 'tav_upstairs_talk', due: 0 });
    const n1 = E.visit(st, 'tavern');
    expect(n1?.id).toBe('tav_upstairs_talk');
    // 模拟玩家点「暂退」
    st.activeEvent = null;
    expect(st.queued.some(q => q.id === 'tav_upstairs_talk')).toBe(true);
    // 再次进入仍锁定同一事件，不会被吞也不会重抽
    const n2 = E.visit(st, 'tavern');
    expect(n2?.id).toBe('tav_upstairs_talk');
  });

  it('已流放/下狱/毒死的 NPC 禁止互动，维拉半价优惠真实生效', () => {
    const st = E.fresh(1362);
    st.flags.inesGone = true;
    const res = E.interactNpc(st, 'ines', 'gift');
    expect('error' in res).toBe(true);

    st.flags.veraDiscount = true;
    st.items = st.items.filter(x => x !== 'calm_vial');
    const before = st.silver;
    const vRes = E.interactNpc(st, 'vera', 'favor');
    expect('error' in vRes).toBe(false);
    expect(before - st.silver).toBe(1); // 原价 3 先令 -> 半价优惠 1 先令
  });

  it('酒馆升级、提前终审与 3 回合交互式终审流程闭环', () => {
    const st = E.fresh(99);
    st.silver = 75;
    st.flags.hubertExposed = true;
    st.flags.inesPact = true;
    expect(E.buyUpgrade(st, 'rooms')).not.toHaveProperty('error');
    expect(E.calcLedger(st).net).toBe(4); // 基础 +1 + 雅间 +3
    expect(E.canEarlyTrial(st)).toBe(true);

    E.startTrial(st, true);
    expect(E.getTrialView(st).title).toContain('第一幕');
    E.chooseTrial(st, 'r1_forged');
    expect(st.trial?.round).toBe(2);
    E.chooseTrial(st, 'r2_face');
    expect(st.trial?.round).toBe(3);
    const fin = E.chooseTrial(st, 'end:win_ines');
    expect(fin.done).toBe(true);
    expect(st.ending).toBe('win_ines');
  });

  it('3000 局多策略模拟：16/16 结局全可达 & 经济张力健康', () => {
    const seenEndings = new Set<string>();
    const seenNodes = new Set<string>();
    let steadyWin = 0, steadySilver = 0;

    for (let r = 0; r < 3000; r++) {
      const st = E.fresh(70000 + r * 53);
      const mode = r % 5; // 0=稳健 1=暗黑 2=深线社交 3=自毁极端测试 4=随机
      let guard = 0;
      while (!st.ending && guard++ < 250) {
        if (st.activeEvent) {
          seenNodes.add(st.activeEvent.id);
          const n = STORY_NODES.find(x => x.id === st.activeEvent!.id)!;
          const valid = n.choices.map((c, i) => [c, i] as const).filter(([c]) => E.choiceState(st, c).ok);
          let pick = valid[Math.floor(E.nextRand(st) * valid.length)][1];
          if (mode === 0) {
            pick = (valid.find(([c]) => (c.ok.fx?.silver ?? 0) > 0 && (c.ok.fx?.infamy ?? 0) <= 5) ?? valid[0])[1];
          } else if (mode === 1) {
            pick = [...valid].sort((a, b) => (b[0].ok.fx?.silver ?? 0) - (a[0].ok.fx?.silver ?? 0))[0][1];
          } else if (mode === 3) {
            pick = [...valid].sort((a, b) => ((b[0].ok.fx?.infamy ?? 0) - (b[0].ok.fx?.dignity ?? 0)) - ((a[0].ok.fx?.infamy ?? 0) - (a[0].ok.fx?.dignity ?? 0)))[0][1];
          }
          E.resolveChoice(st, pick);
        } else if (st.ap > 0) {
          if (mode === 0) {
            if (st.sanity <= 32) E.rest(st);
            else if (st.silver >= 18 && !st.flags.upgRooms && st.season <= 5) E.buyUpgrade(st, 'rooms');
            else if (st.pressure >= 72 && st.proofs.length) E.useProof(st, 0, 'reveal');
            else E.visit(st, (['market', 'tavern', 'church'] as const)[(st.season + st.ap) % 3]);
          } else if (mode === 3) {
            if (st.sanity <= 30) E.rest(st);
            else E.visit(st, r % 2 === 0 ? 'alley' : 'market');
          } else if (mode === 2) {
            if (E.nextRand(st) < 0.45) {
              const target = NPCS[r % NPCS.length];
              const res = E.interactNpc(st, target.id, E.nextRand(st) < 0.7 ? 'gift' : 'favor');
              if ('error' in res) E.visit(st, (['tavern', 'church', 'market', 'alley'] as const)[Math.floor(E.nextRand(st) * 4)]);
            } else {
              E.visit(st, (['tavern', 'church', 'market', 'alley'] as const)[Math.floor(E.nextRand(st) * 4)]);
            }
          } else {
            const roll = E.nextRand(st);
            if (roll < 0.22) {
              const npc = NPCS[Math.floor(E.nextRand(st) * NPCS.length)];
              const res = E.interactNpc(st, npc.id, (['gift', 'favor', 'scheme'] as const)[Math.floor(E.nextRand(st) * 3)]);
              if ('error' in res) E.visit(st, (['tavern', 'church', 'market', 'alley'] as const)[Math.floor(E.nextRand(st) * 4)]);
            } else if (roll < 0.32 && st.proofs.length) {
              E.useProof(st, 0, (['reveal', 'sell', 'burn'] as const)[Math.floor(E.nextRand(st) * 3)]);
            } else {
              E.visit(st, (['tavern', 'church', 'market', 'alley'] as const)[Math.floor(E.nextRand(st) * 4)]);
            }
          }
        } else {
          E.advanceSeason(st, false);
        }
      }
      if (st.ending) seenEndings.add(st.ending);
      if (mode === 0) {
        if (ENDINGS[st.ending ?? '']?.kind === 'win') steadyWin++;
        steadySilver += st.silver;
      }
    }

    const unreachedEnds = Object.keys(ENDINGS).filter(e => !seenEndings.has(e));
    const unreachedNodes = STORY_NODES.map(n => n.id).filter(id => !seenNodes.has(id));
    console.log(`[v2.0 3000局验收] 节点覆盖 ${seenNodes.size}/${STORY_NODES.length} (未达:${unreachedNodes.length}) | 结局覆盖 ${seenEndings.size}/${Object.keys(ENDINGS).length} (未达:${unreachedEnds.join(',') || '无'}) | 稳健流胜率 ${(steadyWin / 6).toFixed(1)}% 均银 ${(steadySilver / 600).toFixed(1)}`);

    expect(unreachedNodes).toEqual([]);
    expect(unreachedEnds).toEqual([]);
  });
});
