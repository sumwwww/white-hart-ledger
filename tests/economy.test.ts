import { describe, expect, it } from 'vitest';
import { STORY_NODES } from '../src/data/storylets';
import { ENDINGS, NPCS } from '../src/data/world';
import { getOriginTheaters, InkSession } from '../src/engine/inkRunner';
import * as E from '../src/engine/game';

describe('v3.0 双层世界、欲海/自持拉扯、高利贷与 3600 局残酷度平衡验收', () => {
  it('双层地图门槛、衣冠阶层由奢入俭之痛与伦巴第高利贷闭环', () => {
    const st = E.fresh(1362);
    expect(E.canEnterLoc(st, 'manor').needBribe).toBe(true);
    expect(E.setTier(st, 3)).not.toHaveProperty('error');
    expect(E.canEnterLoc(st, 'manor').needBribe).toBe(false);
    expect(E.setTier(st, 1)).not.toHaveProperty('error');
    expect(st.traits.includes('gilded_envy')).toBe(true);

    expect(E.borrowLoan(st, 20)).not.toHaveProperty('error');
    expect(st.debt).toBe(20);
    expect(st.traits.includes('usury_mark')).toBe(true);
    expect(E.calcLedger(st).debtInterest).toBe(7);
    expect(E.repayDebt(st, 20)).not.toHaveProperty('error');
    expect(st.debt).toBe(0);
    expect(st.traits.includes('usury_mark')).toBe(false);
  });

  it('自持/沉沦撕裂轴：放纵过度触发《丝绒囚笼 · 欲海撕裂》，孤高胜出触发《孤灯与自由之身》', () => {
    const s1 = E.fresh(7);
    s1.poise = 4;
    expect(E.checkCrash(s1)).toBe('torn_apart');

    const s2 = E.fresh(8);
    s2.silver = 75;
    s2.poise = 86;
    E.addTrait(s2, 'unbroken_will');
    expect(E.resolveFinalEnding(s2)).toBe('win_unbroken');

    const s3 = E.fresh(9);
    s3.silver = 30;
    s3.poise = 85;
    E.addTrait(s3, 'unbroken_will');
    expect(E.resolveFinalEnding(s3)).toBe('frozen_martyr');
  });

  it('无尽暗斗模式可突破十季上限继续执掌圣裘德河谷', () => {
    const st = E.fresh(42);
    st.season = 10;
    st.silver = 75;
    st.ending = 'win_clean';
    E.enterEndless(st);
    expect(st.endless).toBe(true);
    expect(st.ending).toBeNull();
    const res = E.advanceSeason(st, true);
    expect(res.trial).toBeUndefined();
    expect(st.season).toBe(11);
  });

  it('3600 局六大流派模拟：全非兜底节点可达、全 24 结局可达、真实硬核胜率区间校验', () => {
    const seenEndings = new Set<string>();
    const seenNodes = new Set<string>();
    let steadyWin = 0, steadySilver = 0, steadyCount = 0;
    let desireWin = 0, desireCrash = 0, desireCount = 0;
    let ironWin = 0, ironCount = 0;

    const allLocs = ['tavern', 'church', 'market', 'alley', 'slum', 'palace', 'manor'] as const;

    for (let r = 0; r < 3600; r++) {
      const mode = r % 6; // 0=稳健守身 1=放纵欲海(懂洗名) 2=铁血掠夺 3=上层奢靡/高利贷 4=单人深线专攻 5=铁血难度随机/极端
      const st = E.fresh(90000 + r * 67, mode === 5 ? 'ironblood' : 'chronicle');
      const focusNpc = NPCS[Math.floor(r / 6) % NPCS.length];
      let guard = 0;

      while (!st.ending && guard++ < 260) {
        if (st.activeEvent) {
          seenNodes.add(st.activeEvent.id);
          const n = STORY_NODES.find(x => x.id === st.activeEvent!.id)!;
          const valid = n.choices.map((c, i) => [c, i] as const).filter(([c]) => E.choiceState(st, c).ok);
          let pick = valid[Math.floor(E.nextRand(st) * valid.length)][1];

          if (mode === 0) {
            pick = (valid.find(([c]) => (c.ok.fx?.silver ?? 0) > 0 && (c.ok.fx?.poise ?? 0) >= 0 && (c.ok.fx?.infamy ?? 0) <= 5)
              ?? valid.find(([c]) => (c.ok.fx?.poise ?? 0) >= 0 && (c.ok.fx?.silver ?? 0) >= 0)
              ?? valid[0])[1];
          } else if (mode === 1) {
            pick = [...valid].sort((a, b) => ((b[0].ok.fx?.silver ?? 0) - (b[0].ok.fx?.poise ?? 0) * 0.6) - ((a[0].ok.fx?.silver ?? 0) - (a[0].ok.fx?.poise ?? 0) * 0.6))[0][1];
          } else if (mode === 2) {
            pick = [...valid].sort((a, b) => ((b[0].ok.fx?.silver ?? 0) - (b[0].ok.fx?.heart ?? 0)) - ((a[0].ok.fx?.silver ?? 0) - (a[0].ok.fx?.heart ?? 0)))[0][1];
          }

          const res = E.resolveChoice(st, pick);
          if (res && !('error' in res) && res.launchInk) {
            const sess = new InkSession(res.launchInk, st);
            let eff = sess.step();
            E.applyInkEffects(st, eff, sess.view.title);
            let k = 0;
            while (!sess.view.done && !st.ending && k++ < 12) {
              const ci = Math.floor(E.nextRand(st) * sess.view.choices.length);
              eff = sess.choose(ci);
              E.applyInkEffects(st, eff, sess.view.title);
            }
          }
        } else if (st.ap > 0) {
          if (mode === 0) {
            if (st.health <= 40 || st.sanity <= 32) E.rest(st);
            else if (st.infamy >= 62 && st.silver >= 2 && !st.flags.thomasFallen) E.interactNpc(st, 'thomas', 'favor');
            else if (st.pressure >= 72 && st.proofs.length) E.useProof(st, 0, 'reveal');
            else if (st.silver >= 20 && !st.flags.upgRooms && st.season <= 4) E.buyUpgrade(st, 'rooms');
            else if (st.silver >= 18 && !st.flags.upgGuards && st.season <= 5) E.buyUpgrade(st, 'guards');
            else {
              const targetLoc = (['tavern', 'market', 'church', 'palace'] as const)[(st.season + st.ap) % 4];
              if (E.visit(st, targetLoc, false).error) E.visit(st, 'tavern', false);
            }
          } else if (mode === 1) {
            if (st.health <= 38 || st.sanity <= 30) E.rest(st);
            else if (st.infamy >= 64 && st.silver >= 2 && !st.flags.thomasFallen) E.interactNpc(st, 'thomas', 'favor');
            else if (st.silver >= 16 && st.tier < 3 && st.season <= 5) E.setTier(st, 3);
            else {
              const pool = (['manor', 'tavern', 'alley', 'palace', 'market'] as const);
              const pickLoc = pool[Math.floor(E.nextRand(st) * pool.length)];
              if (E.visit(st, pickLoc, false).error) E.visit(st, 'tavern', false);
            }
          } else if (mode === 2) {
            if (st.health <= 36) E.rest(st);
            else if (E.nextRand(st) < 0.35) {
              const v = E.nextRand(st) < 0.5 ? 'adulterate' : 'usury_lend';
              if ('error' in E.runVenture(st, v)) E.visit(st, 'slum', false);
            } else {
              const l = (['slum', 'alley', 'market', 'palace'] as const)[Math.floor(E.nextRand(st) * 4)];
              if (E.visit(st, l, false).error) E.visit(st, 'alley', false);
            }
          } else if (mode === 3) {
            if (st.silver < 6 && st.debt < 25) E.borrowLoan(st, 15);
            else if (st.tier < 2 && st.silver >= 8) E.setTier(st, 2);
            else if (st.tier < 3 && st.silver >= 16) E.setTier(st, 3);
            else {
              const l = allLocs[Math.floor(E.nextRand(st) * allLocs.length)];
              if (E.visit(st, l, false).error) E.visit(st, 'market', false);
            }
          } else if (mode === 4) {
            if (st.npc[focusNpc.id].aff < 62 && st.silver >= 2 && E.nextRand(st) < 0.65) {
              if ('error' in E.interactNpc(st, focusNpc.id, 'gift')) E.visit(st, 'tavern', false);
            } else {
              const l = focusNpc.id === 'vera' ? 'alley' : focusNpc.id === 'hubert' ? 'tavern' : allLocs[Math.floor(E.nextRand(st) * allLocs.length)];
              if (E.visit(st, l, false).error) E.visit(st, 'tavern', false);
            }
          } else {
            if (r % 12 === 5 && st.tier > 0) E.setTier(st, 0);
            if (r % 18 === 11 && st.debt < 35) E.borrowLoan(st, 20);
            const roll = E.nextRand(st);
            if (roll < 0.16 && st.proofs.length) {
              E.useProof(st, 0, (['reveal', 'sell', 'burn'] as const)[Math.floor(E.nextRand(st) * 3)]);
            } else {
              const l = allLocs[Math.floor(E.nextRand(st) * allLocs.length)];
              if (E.visit(st, l, false).error) E.visit(st, (['slum', 'alley', 'tavern'] as const)[r % 3], false);
            }
          }
        } else if (st.nightAp > 0) {
          const availT = getOriginTheaters('widow').filter(t => !st.doneTheaters[t.id] && t.canLaunch(st));
          if (availT.length && E.nextRand(st) < 0.42) {
            const t = availT[Math.floor(E.nextRand(st) * availT.length)];
            st.nightAp--;
            st.doneTheaters[t.id] = true;
            const sess = new InkSession(t.id, st);
            let eff = sess.step();
            E.applyInkEffects(st, eff, sess.view.title);
            let k = 0;
            while (!sess.view.done && !st.ending && k++ < 12) {
              const ci = Math.floor(E.nextRand(st) * sess.view.choices.length);
              eff = sess.choose(ci);
              E.applyInkEffects(st, eff, sess.view.title);
            }
          } else {
            const nv = (['dice_den', 'smuggle_relic', 'host_salon'] as const)[Math.floor(E.nextRand(st) * 3)];
            if ('error' in E.runVenture(st, nv)) {
              const l = allLocs[Math.floor(E.nextRand(st) * 5)];
              E.visit(st, l, true);
            }
          }
        } else {
          E.advanceSeason(st, false);
        }
      }

      if (st.ending) seenEndings.add(st.ending);
      if (mode === 0) {
        steadyCount++;
        if (ENDINGS[st.ending ?? '']?.kind === 'win') steadyWin++;
        steadySilver += st.silver;
      } else if (mode === 1) {
        desireCount++;
        if (ENDINGS[st.ending ?? '']?.kind === 'win') desireWin++;
        if (ENDINGS[st.ending ?? '']?.kind === 'crash') desireCrash++;
      } else if (mode === 5) {
        ironCount++;
        if (ENDINGS[st.ending ?? '']?.kind === 'win') ironWin++;
      }
    }

    const nonFallbackIds = STORY_NODES.filter(n => E.nodeMatchesOrigin(n, 'widow') && !n.fallback).map(n => n.id);
    const unreachedNodes = nonFallbackIds.filter(id => !seenNodes.has(id));
    const widowEnds = Object.entries(ENDINGS).filter(([, e]) => !e.origin || e.origin === 'widow').map(([k]) => k);
    const unreachedEnds = widowEnds.filter(e => !seenEndings.has(e));
    const steadyRate = (steadyWin / steadyCount) * 100;
    const desireRate = (desireWin / desireCount) * 100;
    const ironRate = (ironWin / ironCount) * 100;

    console.log(
      `[寡妇篇 3600局验收] 非兜底节点 ${nonFallbackIds.length - unreachedNodes.length}/${nonFallbackIds.length} (未达:${unreachedNodes.join(',') || '无'}) | 结局 ${widowEnds.length - unreachedEnds.length}/${widowEnds.length} (未达:${unreachedEnds.join(',') || '无'}) | 稳健守身胜率 ${steadyRate.toFixed(1)}% (均银 ${(steadySilver / steadyCount).toFixed(1)}) | 放纵欲海胜率 ${desireRate.toFixed(1)}% (崩盘 ${((desireCrash / desireCount) * 100).toFixed(1)}%) | 铁血随机胜率 ${ironRate.toFixed(1)}%`
    );

    expect(unreachedNodes).toEqual([]);
    expect(unreachedEnds).toEqual([]);
    expect(steadyRate).toBeGreaterThanOrEqual(25);
    expect(steadyRate).toBeLessThanOrEqual(68);
  }, 30000);

  it('Wave 3 私生佣兵（加文篇）2400 局模拟：全节点与全 10 专属结局可达、铁誓/疯犬/暖阁数值平衡验收', () => {
    const seenEndings = new Set<string>();
    const seenNodes = new Set<string>();
    let steadyWin = 0, steadySilver = 0, steadyCount = 0;
    let savageCrash = 0, savageCount = 0;
    let ironWin = 0, ironCount = 0;

    const allLocs = ['tavern', 'church', 'market', 'alley', 'slum', 'palace', 'manor'] as const;

    for (let r = 0; r < 2400; r++) {
      const mode = r % 5; // 0=铁誓稳健 1=嗜血疯犬 2=丝绒暖阁 3=复仇/伊内丝深线 4=铁血乱世随机
      const st = E.fresh(70000 + r * 53, mode === 4 ? 'ironblood' : 'chronicle', 'knight');
      let guard = 0;

      while (!st.ending && guard++ < 260) {
        if (st.activeEvent) {
          seenNodes.add(st.activeEvent.id);
          const n = STORY_NODES.find(x => x.id === st.activeEvent!.id)!;
          const valid = n.choices.map((c, i) => [c, i] as const).filter(([c]) => E.choiceState(st, c).ok);
          let pick = valid[Math.floor(E.nextRand(st) * valid.length)][1];

          if (mode === 0) {
            pick = (valid.find(([c]) => (c.ok.fx?.silver ?? 0) > 0 && (c.ok.fx?.poise ?? 0) >= 0)
              ?? valid.find(([c]) => (c.ok.fx?.poise ?? 0) >= 0)
              ?? valid[0])[1];
          } else if (mode === 1) {
            pick = [...valid].sort((a, b) => ((b[0].ok.fx?.silver ?? 0) - (b[0].ok.fx?.poise ?? 0)) - ((a[0].ok.fx?.silver ?? 0) - (a[0].ok.fx?.poise ?? 0)))[0][1];
          } else if (mode === 2) {
            pick = (valid.find(([c]) => c.ok.ink === 'ink_k_lady_chamber' || c.ok.set?.includes('kLadyPatron'))
              ?? valid[Math.floor(E.nextRand(st) * valid.length)])[1];
          } else if (mode === 3) {
            pick = (valid.find(([c]) => c.ok.set?.includes('kRolandDead') || c.ok.set?.includes('kInesOath') || c.ok.gain?.includes('item:blade_venom'))
              ?? valid[Math.floor(E.nextRand(st) * valid.length)])[1];
          }

          const res = E.resolveChoice(st, pick);
          if (res && !('error' in res) && res.launchInk) {
            const sess = new InkSession(res.launchInk, st);
            let eff = sess.step();
            E.applyInkEffects(st, eff, sess.view.title);
            let k = 0;
            while (!sess.view.done && !st.ending && k++ < 12) {
              const ci = Math.floor(E.nextRand(st) * sess.view.choices.length);
              eff = sess.choose(ci);
              E.applyInkEffects(st, eff, sess.view.title);
            }
          }
        } else if (st.ap > 0) {
          if (mode === 0) {
            if (st.health <= 42 || st.sanity <= 32) E.rest(st);
            else if (st.infamy >= 62 && st.silver >= 2 && !st.flags.thomasFallen) E.interactNpc(st, 'thomas', 'favor');
            else if (st.pressure >= 70 && st.silver >= 2) E.interactNpc(st, 'hubert', 'favor');
            else if (st.silver >= 18 && !st.flags.upgGuards && st.season <= 5) E.buyUpgrade(st, 'guards');
            else {
              const targetLoc = (['tavern', 'market', 'church', 'palace', 'slum'] as const)[(st.season + st.ap) % 5];
              if (E.visit(st, targetLoc, false).error) E.visit(st, 'tavern', false);
            }
          } else if (mode === 1) {
            if (st.health <= 38 || st.sanity <= 28) E.rest(st);
            else if (st.infamy >= 65 && st.silver >= 2 && !st.flags.thomasFallen) E.interactNpc(st, 'thomas', 'favor');
            else if (st.pressure >= 72 && st.silver >= 2) E.interactNpc(st, 'hubert', 'favor');
            else if (E.nextRand(st) < 0.3 && st.poise > 18) {
              const v = E.nextRand(st) < 0.5 ? 'adulterate' : 'usury_lend';
              if ('error' in E.runVenture(st, v)) E.visit(st, 'alley', false);
            } else {
              const l = allLocs[Math.floor(E.nextRand(st) * allLocs.length)];
              if (E.visit(st, l, false).error) E.visit(st, 'slum', false);
            }
          } else if (mode === 2) {
            if (st.tier < 2 && st.silver >= 8) E.setTier(st, 2);
            else if (st.tier < 3 && st.silver >= 16) E.setTier(st, 3);
            else {
              const l = (['manor', 'palace', 'tavern', 'market'] as const)[Math.floor(E.nextRand(st) * 4)];
              if (E.visit(st, l, false).error) E.visit(st, 'tavern', false);
            }
          } else if (mode === 3) {
            if (st.npc.ines.aff < 72 && st.silver >= 2 && E.nextRand(st) < 0.35) {
              if ('error' in E.interactNpc(st, 'ines', 'gift')) E.visit(st, 'alley', false);
            } else {
              const l = (['alley', 'tavern', 'church', 'manor', 'slum'] as const)[Math.floor(E.nextRand(st) * 5)];
              if (E.visit(st, l, false).error) E.visit(st, 'alley', false);
            }
          } else {
            const l = allLocs[Math.floor(E.nextRand(st) * allLocs.length)];
            if (E.visit(st, l, false).error) E.visit(st, 'tavern', false);
          }
        } else if (st.nightAp > 0) {
          const availT = getOriginTheaters('knight').filter(t => !st.doneTheaters[t.id] && t.canLaunch(st));
          if (availT.length && E.nextRand(st) < 0.5) {
            const t = availT[Math.floor(E.nextRand(st) * availT.length)];
            st.nightAp--;
            st.doneTheaters[t.id] = true;
            const sess = new InkSession(t.id, st);
            let eff = sess.step();
            E.applyInkEffects(st, eff, sess.view.title);
            let k = 0;
            while (!sess.view.done && !st.ending && k++ < 12) {
              const ci = Math.floor(E.nextRand(st) * sess.view.choices.length);
              eff = sess.choose(ci);
              E.applyInkEffects(st, eff, sess.view.title);
            }
          } else {
            const nv = (['dice_den', 'smuggle_relic', 'host_salon'] as const)[Math.floor(E.nextRand(st) * 3)];
            if ('error' in E.runVenture(st, nv)) E.visit(st, 'tavern', true);
          }
        } else {
          E.advanceSeason(st, false);
        }
      }

      if (st.ending) seenEndings.add(st.ending);
      if (mode === 0) {
        steadyCount++;
        if (ENDINGS[st.ending ?? '']?.kind === 'win') steadyWin++;
        steadySilver += st.silver;
      } else if (mode === 1) {
        savageCount++;
        if (ENDINGS[st.ending ?? '']?.kind === 'crash') savageCrash++;
      } else if (mode === 4) {
        ironCount++;
        if (ENDINGS[st.ending ?? '']?.kind === 'win') ironWin++;
      }
    }

    const knightNonFb = STORY_NODES.filter(n => E.nodeMatchesOrigin(n, 'knight') && !n.fallback).map(n => n.id);
    const unreachedNodes = knightNonFb.filter(id => !seenNodes.has(id));
    const knightEnds = Object.entries(ENDINGS).filter(([, e]) => e.origin === 'knight').map(([k]) => k);
    const unreachedEnds = knightEnds.filter(e => !seenEndings.has(e));
    const steadyRate = (steadyWin / steadyCount) * 100;
    const savageCrashRate = (savageCrash / savageCount) * 100;
    const ironRate = (ironWin / ironCount) * 100;

    console.log(
      `[私生佣兵篇 2400局验收] 非兜底节点 ${knightNonFb.length - unreachedNodes.length}/${knightNonFb.length} (未达:${unreachedNodes.join(',') || '无'}) | 专属结局 ${knightEnds.length - unreachedEnds.length}/${knightEnds.length} (未达:${unreachedEnds.join(',') || '无'}) | 铁誓稳健胜率 ${steadyRate.toFixed(1)}% (均银 ${(steadySilver / steadyCount).toFixed(1)}) | 嗜血疯犬崩盘 ${savageCrashRate.toFixed(1)}% | 铁血随机胜率 ${ironRate.toFixed(1)}%`
    );

    expect(unreachedNodes).toEqual([]);
    expect(unreachedEnds).toEqual([]);
    expect(steadyRate).toBeGreaterThanOrEqual(25);
    expect(steadyRate).toBeLessThanOrEqual(68);
  }, 30000);
});
