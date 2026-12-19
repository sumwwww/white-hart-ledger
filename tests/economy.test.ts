import { describe, expect, it } from 'vitest';
import { STORY_NODES } from '../src/data/storylets';
import { ENDINGS } from '../src/data/world';
import * as E from '../src/engine/game';

describe('动态账单、存档容错与 900 局经济/结局平衡', () => {
  it('动态结算账单随钥匙、免税、黑药与季节实时变化', () => {
    const st = E.fresh(1362);
    expect(E.calcLedger(st).net).toBe(1);
    st.flags.martinLeashed = true;
    st.flags.veraPartner = true;
    expect(E.calcLedger(st).net).toBe(7);
    st.season = 3; // 冬日损耗 +1
    expect(E.calcLedger(st).net).toBe(6);
  });

  it('存档序列化、反序列化与损坏数据安全回退', () => {
    const st = E.fresh(42);
    st.silver = 47;
    st.flags.hubertExposed = true;
    const restored = E.deserializeSave(E.serializeSave(st));
    expect(restored?.silver).toBe(47);
    expect(restored?.flags.hubertExposed).toBe(true);
    expect(E.deserializeSave('{broken json')).toBeNull();
  });

  it('900 局蒙特卡洛策略模拟验证 10 季经济张力与多结局分布', () => {
    const run = (
      name: string,
      decide: (phase: 'choice' | 'ap', st: E.GameState, valid?: [import('../src/data/schema').Choice, number][]) => number | void
    ) => {
      let win = 0, crash = 0, lose = 0, sumSilver = 0;
      const counts: Record<string, number> = {};
      for (let r = 0; r < 300; r++) {
        const st = E.fresh(20000 + r * 41);
        let guard = 0;
        while (!st.ending && guard++ < 200) {
          if (st.activeEvent) {
            const node = STORY_NODES.find(n => n.id === st.activeEvent!.id)!;
            const valid = node.choices.map((c, i) => [c, i] as [typeof c, number]).filter(([c]) => E.choiceState(st, c).ok);
            const idx = decide('choice', st, valid) ?? valid[0][1];
            E.resolveChoice(st, idx);
          } else if (st.ap > 0) {
            decide('ap', st);
          } else {
            E.advanceSeason(st);
          }
        }
        const e = st.ending ?? 'lose';
        counts[e] = (counts[e] ?? 0) + 1;
        const kind = ENDINGS[e]?.kind;
        if (kind === 'win') win++;
        else if (kind === 'crash') crash++;
        else lose++;
        sumSilver += st.silver;
      }
      const top = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([k, v]) => `${ENDINGS[k]?.title ?? k}:${v}`)
        .join('，');
      console.log(`[${name}] 胜率 ${(win / 3).toFixed(1)}% | 崩盘 ${(crash / 3).toFixed(1)}% | 失守 ${(lose / 3).toFixed(1)}% | 均银 ${(sumSilver / 300).toFixed(1)} | ${top}`);
      return { win, crash, lose, avgSilver: sumSilver / 300 };
    };

    const steady = run('稳健理财流', (phase, st, valid) => {
      if (phase === 'choice' && valid) {
        return (valid.find(([c]) => (c.ok.fx?.silver ?? 0) > 0 && (c.ok.fx?.infamy ?? 0) <= 5) ?? valid[0])[1];
      }
      if (st.sanity <= 32) { E.rest(st); return; }
      if (st.pressure >= 75 && st.proofs.length) { E.useProof(st, 0, 'reveal'); return; }
      if (st.proofs.length >= 3) { E.useProof(st, 0, 'sell'); return; }
      E.visit(st, (['market', 'tavern', 'church'] as const)[(st.season + st.ap) % 3]);
    });

    const dark = run('暗黑投机流', (phase, st, valid) => {
      if (phase === 'choice' && valid) {
        return [...valid].sort((a, b) => (b[0].ok.fx?.silver ?? 0) - (a[0].ok.fx?.silver ?? 0))[0][1];
      }
      if (st.sanity <= 22) { E.rest(st); return; }
      if (st.proofs.length) { E.useProof(st, 0, 'sell'); return; }
      E.visit(st, (['alley', 'market', 'tavern'] as const)[(st.season + st.ap) % 3]);
    });

    const rand = run('随机探索流', (phase, st, valid) => {
      if (phase === 'choice' && valid) return valid[Math.floor(E.nextRand(st) * valid.length)][1];
      if (st.sanity <= 25 && E.nextRand(st) < 0.5) { E.rest(st); return; }
      E.visit(st, (['tavern', 'church', 'market', 'alley'] as const)[Math.floor(E.nextRand(st) * 4)]);
    });

    expect(steady.avgSilver).toBeGreaterThanOrEqual(55);
    expect(dark.win).toBeGreaterThan(150);
    expect(rand.crash).toBeGreaterThan(20);
  });
});
