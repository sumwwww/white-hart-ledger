import type { Difficulty, LocKey, SealKey } from '../data/schema';
import {
  BUFF_LABELS,
  CFG,
  DIFFICULTIES,
  ENDINGS,
  ITEMS,
  LOCS,
  NPCS,
  ORIGINS,
  PROOFS,
  SEALS,
  SEASONS,
  STATS,
  TIERS,
  TRAITS,
  UPGRADES,
  VENTURES,
  VERSION,
  type VentureDef
} from '../data/world';
import { getOriginProfile } from '../data/origins';
import { STORY_NODES } from '../data/storylets';
import * as E from '../engine/game';
import { getOriginTheaters, INK_THEATERS, InkSession } from '../engine/inkRunner';
import { imgSrc, renderLogo, renderPortrait, renderScene, renderSeal } from '../art/renderers';
import { sound } from '../audio/sound';

type Screen = 'title' | 'home' | 'event' | 'ink' | 'trial' | 'parish' | 'ledger' | 'settle';
type Modal =
  | null
  | 'origin'
  | 'settings'
  | 'codex'
  | 'confirmSettle'
  | 'outcome'
  | 'statRule'
  | 'upgrades'
  | 'ventures'
  | 'disaster';

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] ?? c));

export function mountApp(): void {
  const root = document.getElementById('game') as HTMLElement;
  const bar = document.getElementById('devbar');

  let st: E.GameState = E.fresh();
  let meta: E.MetaProfile = E.loadMeta();
  const prefs: E.Prefs = E.loadPrefs();
  sound.configure(prefs.bgm, prefs.sfx);

  let screen: Screen = 'title';
  let modal: Modal = null;
  let realmTab: 'low' | 'high' = 'low';
  let upgTab = 0; // 0=衣冠生活 1=酒馆经营 2=伦巴第银坊
  let venTab = 0; // 0=自由营生 1=深夜剧场
  let statRuleKey = 'silver';
  let npcIdx = 0;
  let ledgerTab = 0; // 0=把柄 1=旧物 2=编年手记
  let slotIdx = 0;
  let codexTab = 0; // 0=人物 1=徽印 2=秘闻 3=结局
  let originIdx = 1;
  let pickDiff: Difficulty = 'chronicle';
  let resetArmed = false;
  let smallMode = false;
  let inkSession: InkSession | null = null;
  let statFlash: Record<string, 'flash-up' | 'flash-down'> = {};
  let lastOutcome: {
    title: string;
    seal: SealKey;
    text: string;
    rolled?: { rate: number; pass: boolean } | null;
    fxText?: string;
  } | null = null;
  let toastTimer: number | undefined;
  let clickLock = 0;

  const showToast = (msg: string) => {
    window.clearTimeout(toastTimer);
    root.querySelector('.toast')?.remove();
    const d = document.createElement('div');
    d.className = 'toast';
    d.setAttribute('role', 'status');
    d.textContent = msg;
    root.appendChild(d);
    toastTimer = window.setTimeout(() => d.remove(), 2600);
  };

  const snapStats = () => ({
    silver: st.silver,
    dignity: st.dignity,
    infamy: st.infamy,
    sanity: st.sanity,
    pressure: st.pressure,
    health: st.health,
    heart: st.heart
  });

  const computeFlash = (before: ReturnType<typeof snapStats>) => {
    const f: Record<string, 'flash-up' | 'flash-down'> = {};
    if (st.silver !== before.silver) f.silver = st.silver > before.silver ? 'flash-up' : 'flash-down';
    if (st.dignity !== before.dignity) f.dignity = st.dignity > before.dignity ? 'flash-up' : 'flash-down';
    if (st.infamy !== before.infamy) f.infamy = st.infamy < before.infamy ? 'flash-up' : 'flash-down';
    if (st.sanity !== before.sanity) f.sanity = st.sanity > before.sanity ? 'flash-up' : 'flash-down';
    if (st.health !== before.health) f.health = st.health > before.health ? 'flash-up' : 'flash-down';
    if (st.heart !== before.heart) f.heart = st.heart > before.heart ? 'flash-up' : 'flash-down';
    statFlash = f;
  };

  const persist = () => {
    meta = E.syncMetaFromRun(st);
    if (screen !== 'title') E.saveGame(st);
  };

  const syncBgmMood = () => {
    if (screen === 'ink' && inkSession) {
      sound.setMood(inkSession.view.mood);
    } else if (screen === 'event' && st.activeEvent) {
      const n = STORY_NODES.find(x => x.id === st.activeEvent?.id);
      sound.setMood(n && LOCS[n.loc]?.realm === 'high' ? 'luxury' : 'dark');
    } else if (screen === 'home') {
      sound.setMood(realmTab === 'high' ? 'luxury' : 'dark');
    } else {
      sound.setMood('dark');
    }
  };

  function launchInkTheater(knotId: string, spendNightAp = false): void {
    if (spendNightAp) {
      if (st.nightAp <= 0) {
        showToast('本季深夜暗火已尽，换季后再赴深夜深戏。');
        return;
      }
      st.nightAp--;
    }
    const sess = new InkSession(knotId, st);
    const eff = sess.step();
    const applied = E.applyInkEffects(st, eff, sess.view.title);
    if (applied.fxText) sess.view.fxSummaries.push(applied.fxText);
    st.doneTheaters[knotId] = true;
    inkSession = sess;
    modal = null;
    screen = 'ink';
    persist();
    syncBgmMood();
    sound.play('door');
    render();
  }

  function viewTitle(): string {
    const saved = E.loadGame();
    const saveSub = saved ? `${E.dateText(saved)} · 银先令 ${saved.silver}` : '尚无已封存的账簿';
    const endCount = Object.keys(meta.endings).length;
    const totalEnds = Object.keys(ENDINGS).length;
    return `<section class="scr scr-title">
      <div class="title-bg">
        <img class="hero-img" src="${imgSrc('hero_widow')}" alt="年轻寡妇玛格丽特"/>
        <div class="hero-vignette"></div>
      </div>
      <div class="title-top">
        <span class="meta">圣裘德河谷 · 一三六二</span>
        <span class="meta">${endCount ? `结局 ${endCount}/${totalEnds}` : 'A.D. 1362 · ST. JUDE'}</span>
      </div>
      <div class="title-brand">${renderLogo(smallMode)}</div>
      <div class="title-menu">
        <button class="btn-main primary" data-a="openOrigin">
          ${renderSeal('hart', 28)}
          <span class="btn-txt"><b>开始游戏</b><small>择一身份与难度，启封新册</small></span>
        </button>
        <button class="btn-main" data-a="loadSave" ${saved ? '' : 'data-empty="1"'}>
          ${renderSeal('prism', 28)}
          <span class="btn-txt"><b>读取存档</b><small>${esc(saveSub)}</small></span>
        </button>
        <div class="title-subrow">
          <button class="btn-sub" data-a="openSettings">${renderSeal('scales', 24)}<span>游戏设置</span></button>
          <button class="btn-sub" data-a="openCodex">${renderSeal('rose', 24)}<span>收藏图鉴</span></button>
        </div>
      </div>
    </section>`;
  }

  function viewHome(): string {
    const prof = getOriginProfile(st.origin);
    const tgt = E.effectiveTarget(st);
    const rem = E.remSeasons(st);
    const dis = E.getDisaster(st);
    const tierDef = TIERS[st.tier];
    const isLux = realmTab === 'high';
    const candles = [0, 1, 2].map(i => `<i class="candle ${i < st.ap ? '' : 'out'}" aria-hidden="true"></i>`).join('');
    const nightCandle = `<i class="candle night ${st.nightAp > 0 ? '' : 'out'}" aria-hidden="true"></i>`;
    const stats = [
      { k: 'silver', n: '银先令', v: st.silver, cls: st.silver < 0 ? 'bad' : 'gold' },
      { k: 'dignity', n: '体面', v: st.dignity, cls: st.dignity <= 25 ? 'bad' : '' },
      { k: 'infamy', n: '恶名', v: st.infamy, cls: st.infamy >= 70 ? 'bad' : 'crimson' },
      { k: 'sanity', n: '理智', v: st.sanity, cls: st.sanity <= 30 ? 'bad' : '' }
    ];
    const pressureName = E.getStatMeta(st, 'pressure').name;
    const poiseName = E.getStatMeta(st, 'poise').name;
    const poiseTags = prof.poiseTags ?? { low: '沉沦', mid: '动摇', high: '孤高' };
    const heartTag = st.heart <= 25 ? '铁石' : st.heart >= 70 ? '慈悲' : '世故';
    const activeTraits = st.traits.map(t => TRAITS[t]).filter(Boolean);
    const activeBuffs = Object.keys(st.flags).filter(f => st.flags[f] && BUFF_LABELS[f]).map(f => BUFF_LABELS[f]);
    const earlyReady = E.canEarlyTrial(st);
    const lowLocs: LocKey[] = ['tavern', 'church', 'market', 'alley', 'slum'];
    const highLocs: LocKey[] = ['palace', 'manor'];
    const previewArt = isLux ? 'manor' : dis.id === 'second_plague' || dis.id === 'winter_famine' ? 'slum' : 'tavern';
    const previewCap = isLux ? `鎏金上层 · 烛火与丝绒` : `底层泥沼 · ${dis.name}`;
    const readyTheaters = getOriginTheaters(st.origin).filter(t => !st.doneTheaters[t.id] && t.canLaunch(st)).length;

    return `<section class="scr scr-home ${isLux ? 'realm-luxury' : ''}">
      <header class="hdr">
        <div>
          <div class="meta">${st.endless ? 'ENDLESS REIGN · 无尽暗斗' : st.difficulty === 'ironblood' ? prof.hudIronTag : prof.hudTag}</div>
          <h2>${E.dateText(st)}</h2>
        </div>
        <div class="hdr-r">
          <button class="pill btn-pill ${dis.id !== 'calm_spring' ? 'warn' : ''}" data-a="openDisaster" title="查看本季宏观灾变">${esc(dis.name)}</button>
          <button class="pill btn-pill ${earlyReady ? 'warn' : ''}" data-a="openUpgrades">${earlyReady ? '可终审' : '衣冠·银坊'}</button>
          <button class="icon-btn" data-a="goTitle" aria-label="返回主界面" title="主界面">☰</button>
        </div>
      </header>

      <button class="pressure-btn" data-a="rule:pressure" title="点击查看${esc(pressureName)}与目标">
        <span class="lbl">${esc(pressureName)} ${st.pressure}%</span>
        <div class="bar"><i style="width:${st.pressure}%"></i></div>
        <span class="lbl gold">${st.endless ? `第 ${st.season + 1} 季` : `剩 ${rem} 季 · 目标 ${tgt}`}</span>
      </button>

      <div class="stat-grid">
        ${stats.map(s => `<button class="stat-cell" data-a="rule:${s.k}">
          <span>${s.n}</span><b class="${s.cls} ${statFlash[s.k] ?? ''}">${s.v}</b>
        </button>`).join('')}
      </div>

      <div class="soul-strip">
        <button class="soul-chip ${st.health <= 35 ? 'warn' : ''}" data-a="rule:health">体魄 <b>${st.health}</b></button>
        <button class="soul-chip ${st.poise <= 30 ? 'warn' : st.poise >= 75 ? 'good' : ''}" data-a="rule:poise">${esc(poiseName)} <b>${st.poise}</b>·${st.poise <= 30 ? poiseTags.low : st.poise >= 75 ? poiseTags.high : poiseTags.mid}</button>
        <button class="soul-chip ${st.heart <= 25 ? 'dark' : st.heart >= 70 ? 'good' : ''}" data-a="rule:heart">心肠 <b>${st.heart}</b>·${heartTag}</button>
        <button class="soul-chip ${st.tier >= 2 ? 'gold' : st.tier === 0 ? 'warn' : ''}" data-a="openUpgrades">${esc(tierDef.name)}</button>
        ${st.debt > 0 ? `<button class="soul-chip warn" data-a="openBank">欠债 <b>${st.debt}</b></button>` : ''}
      </div>

      ${activeTraits.length || activeBuffs.length ? `<div class="buff-strip">
        ${activeTraits.map(t => `<span class="buff-tag trait-${t.tone}" title="${esc(t.effectText)}">印·${esc(t.name)}</span>`).join('')}
        ${activeBuffs.map(b => `<span class="buff-tag ${b.tone}">${esc(b.label)}</span>`).join('')}
      </div>` : ''}

      <div class="scene-frame">
        <div class="stamp-box">${renderScene(previewArt, st.season)}</div>
        <span class="scene-cap">${esc(previewCap)}</span>
        ${st.sanity <= CFG.check.dazedAt ? '<span class="scene-warn">理智恍惚 −15%</span>' : st.health <= CFG.check.sickAt ? '<span class="scene-warn">病弱缠身 −15%</span>' : ''}
      </div>

      ${st.ap <= 0 && st.nightAp <= 0 && !st.ending
        ? `<button class="btn-settle-cta" data-a="go:settle">${renderSeal('prism', 22)}<span>本季昼夜已尽 · 前往季节结算 →</span></button>`
        : `<div class="ap-row">
            <div class="ap-left" title="3 盏昼行烛火 + 1 盏深夜暗火">${candles}<span class="ap-sep">|</span>${nightCandle}<span>昼${st.ap}·夜${st.nightAp}</span></div>
            <div class="ap-btns">
              <button class="btn-quiet accent" data-a="openVentures">营生/剧场${readyTheaters ? ` <em class="dot">${readyTheaters}</em>` : ''}</button>
              <button class="btn-quiet" data-a="rest" ${st.ap <= 0 || st.ending ? 'disabled' : ''}>歇息</button>
            </div>
          </div>`
      }

      <div class="realm-tabs">
        <button class="realm-tab ${!isLux ? 'on' : ''}" data-a="realm:low">泥沼底层 · 5 处</button>
        <button class="realm-tab lux ${isLux ? 'on' : ''}" data-a="realm:high">鎏金上层 · 奢靡与银坊</button>
      </div>

      <div class="loc-grid ${isLux ? 'high-grid' : 'low-grid'}">
        ${(isLux ? highLocs : lowLocs).map(k => {
          const L = E.getLocMeta(st, k);
          const gate = E.canEnterLoc(st, k);
          const hasQueue = st.queued.some(q => {
            if (q.due > st.season) return false;
            const n = STORY_NODES.find(x => x.id === q.id);
            return !!n && E.nodeMatchesOrigin(n, st.origin) && n.loc === k && !st.done[n.id];
          });
          const sub = !gate.ok ? gate.reason : gate.needBribe ? `贿赂门卫 ${gate.bribeCost} 银先令可入` : L.hint;
          return `<button class="loc-btn ${k === 'alley' || k === 'slum' ? 'risk' : ''} ${L.realm === 'high' ? 'lux-card' : ''} ${k === 'slum' ? 'span2' : ''}" data-a="visit:${k}" ${(st.ap <= 0 && st.nightAp <= 0) || !gate.ok || st.ending ? 'disabled' : ''}>
            ${renderSeal(L.seal, 28)}
            <span><b>${L.name}${hasQueue ? ' <em class="dot">新</em>' : ''}</b><small>${esc(sub)}</small></span>
          </button>`;
        }).join('')}
        ${isLux ? `<button class="loc-btn lux-card theater-cta span2" data-a="openTheaters" ${st.nightAp <= 0 || st.ending ? 'disabled' : ''}>
          ${renderSeal('rose', 28)}
          <span><b>深夜深度剧场（开源 Ink 多回合深戏）${readyTheaters ? ` <em class="dot">${readyTheaters}</em>` : ''}</b><small>${st.nightAp > 0 ? '耗 1 深夜暗火 · 亲历夜宴、密室、血账与人性交锋' : '本季深夜暗火已尽'}</small></span>
        </button>` : ''}
      </div>
    </section>`;
  }

  function viewEvent(): string {
    const ae = st.activeEvent;
    const node = ae ? STORY_NODES.find(n => n.id === ae.id) : null;
    if (!node || !ae) {
      screen = 'home';
      return viewHome();
    }
    const loc = E.getLocMeta(st, node.loc);
    const isLux = loc.realm === 'high';
    return `<section class="scr scr-event ${isLux ? 'realm-luxury' : ''}">
      <header class="hdr">
        <div class="hdr-l">
          ${renderSeal(node.seal ?? loc.seal, 34)}
          <div>
            <div class="meta">${ae.crisis ? 'URGENT · 换季急报（不耗烛火）' : ae.beat ? 'CONTINUATION · 后续交锋' : `${loc.name} · ${loc.cat}`}</div>
            <h2>${esc(node.title)}</h2>
          </div>
        </div>
        ${ae.crisis || ae.beat ? '' : '<button class="btn-quiet" data-a="leaveEvent">暂退</button>'}
      </header>
      <div class="ev-art"><div class="stamp-box">${renderScene(loc.art, st.season)}</div></div>
      <article class="paper-card ev-body"><p>${esc(node.text)}</p></article>
      <div class="choice-list">
        ${node.choices.map((ch, i) => {
          const cs = E.choiceState(st, ch);
          const hints: string[] = [];
          if (cs.cost) hints.push(`消耗 ${cs.cost} 银先令${ch.veraPrice && st.flags.veraDiscount ? '（半价）' : ''}`);
          if (ch.check) hints.push(E.checkLabel(st, ch.check));
          if (!cs.ok) hints.push(cs.reason);
          else if (prefs.exactHints && st.difficulty !== 'ironblood') {
            const fxPreview = E.fmtFx(ch.ok.fx);
            if (!ch.check && fxPreview) hints.push(fxPreview);
            else if (ch.riskHint) hints.push(ch.riskHint);
          } else if (ch.riskHint) {
            hints.push(ch.riskHint);
          }
          return `<button class="choice-btn ${i === 0 ? 'cream' : ''}" data-a="choose:${i}" ${cs.ok ? '' : 'disabled'}>
            <span class="ch-title">${esc(ch.label)}</span>
            <small class="ch-hint">${esc(hints.join(' · ') || '落子无悔')}</small>
          </button>`;
        }).join('')}
      </div>
    </section>`;
  }

  function viewInk(): string {
    if (!inkSession) {
      screen = 'home';
      return viewHome();
    }
    const v = inkSession.view;
    const isLux = v.mood === 'luxury';
    return `<section class="scr scr-event scr-ink ${isLux ? 'realm-luxury' : ''}">
      <header class="hdr">
        <div class="hdr-l">
          ${renderSeal(v.seal, 34)}
          <div>
            <div class="meta">INK THEATER · 多回合深度剧场</div>
            <h2>${esc(v.title)}</h2>
          </div>
        </div>
        <span class="pill">${v.done ? '落幕' : '交锋中'}</span>
      </header>
      <div class="ev-art ink-art"><div class="stamp-box">${renderScene(v.scene, st.season)}</div></div>
      <article class="paper-card ev-body ink-body" id="inkBody">
        ${v.paragraphs.map((p, i) => `<p class="${i === v.paragraphs.length - 1 ? 'ink-latest' : 'ink-old'}">${esc(p)}</p>`).join('')}
        ${v.fxSummaries.length ? `<div class="trial-notes">${v.fxSummaries.map(s => `<div>✦ ${esc(s)}</div>`).join('')}</div>` : ''}
      </article>
      <div class="choice-list">
        ${v.done
          ? `<button class="btn-main primary sm" data-a="closeInk">合上剧场 · 回到账房</button>`
          : v.choices.map((c, i) => `<button class="choice-btn ${i === 0 ? 'cream' : ''}" data-a="inkChoose:${c.idx}">
              <span class="ch-title">${esc(c.text)}</span>
            </button>`).join('')
        }
      </div>
    </section>`;
  }

  function viewTrial(): string {
    if (!st.trial) {
      screen = st.ending ? 'settle' : 'home';
      return screen === 'settle' ? viewSettle() : viewHome();
    }
    const tv = E.getTrialView(st);
    const tgt = E.effectiveTarget(st);
    return `<section class="scr scr-event">
      <header class="hdr">
        <div class="hdr-l">
          ${renderSeal(tv.seal, 34)}
          <div>
            <div class="meta">THE FINAL RECKONING · 第 ${st.trial.round} / 3 幕</div>
            <h2>${esc(tv.title)}</h2>
          </div>
        </div>
        <span class="pill ${st.silver >= tgt ? '' : 'warn'}">${st.silver} / ${tgt} 银先令</span>
      </header>
      <div class="ev-art"><div class="stamp-box">${renderScene(st.origin === 'knight' ? 'palace' : 'church', st.season)}</div></div>
      <article class="paper-card ev-body">
        <p>${esc(tv.text)}</p>
        ${st.trial.notes.length ? `<div class="trial-notes">${st.trial.notes.map(n => `<div>• ${esc(n)}</div>`).join('')}</div>` : ''}
      </article>
      <div class="choice-list">
        ${tv.options.map((op, i) => `<button class="choice-btn ${i === 0 ? 'cream' : ''}" data-a="trial:${op.id}">
          <span class="ch-title">${esc(op.label)}</span>
          <small class="ch-hint">${esc(op.hint)}</small>
        </button>`).join('')}
      </div>
    </section>`;
  }

  function viewParish(): string {
    const p = E.getNpcMeta(st, NPCS[npcIdx].id);
    const ns = st.npc[p.id];
    const stt = E.npcStatus(st, p.id);
    const pf = PROOFS[p.proof];
    const hasProof = st.proofs.includes(p.proof);
    const schemeRate = Math.max(
      15,
      Math.min(95, CFG.scheme.base - Math.round(ns.sus * 0.5) + (st.flags.gossipEdge ? 15 : 0) + (st.traits.includes('slum_patron') ? 15 : 0))
    );

    let favorCost = p.favor.cost ?? 0;
    if (p.id === 'vera' && st.flags.veraDiscount) favorCost = 1;
    const favorDisabled =
      stt.gone ||
      st.ap <= 0 ||
      !!st.ending ||
      (favorCost > 0 && st.silver < favorCost) ||
      (p.favor.minAff != null && ns.aff < p.favor.minAff) ||
      (p.id === 'martin' && !!st.flags.taxBribed);

    return `<section class="scr scr-paper scr-parish">
      <header class="hdr paper-hdr">
        <div>
          <div class="meta">THE PARISH · 河谷人物志</div>
          <h2>教区关系网</h2>
        </div>
        <span class="pill dark">昼 ${st.ap} · 夜 ${st.nightAp}</span>
      </header>
      <div class="npc-tabs" id="npcTabs">
        ${NPCS.map((x, i) => {
          const xs = E.npcStatus(st, x.id);
          return `<button class="tab-btn ${i === npcIdx ? 'on' : ''} ${xs.gone ? 'gone' : ''}" data-a="npc:${i}">${x.name}${xs.gone ? ` · ${xs.badge}` : ` · 情谊 ${st.npc[x.id].aff}`}</button>`;
        }).join('')}
      </div>
      <div class="npc-card paper-card">
        <div class="npc-portrait ${stt.gone ? 'gone' : ''}">
          ${renderPortrait(p)}
          ${stt.gone ? `<span class="npc-gone-tag">${esc(stt.badge)}</span>` : ''}
        </div>
        <div class="npc-info">
          <div class="npc-title-row"><h3>${p.name}</h3>${renderSeal(p.seal, 28)}</div>
          <div class="npc-role">${p.role}${stt.gone ? `（${stt.badge}）` : ''}</div>
          <p class="npc-quote">${esc(E.npcLine(st, p.id))}</p>
        </div>
      </div>
      <div class="meter-pair">
        <div><div class="m-row"><span>情谊</span><b>${ns.aff} / 100</b></div><div class="meter"><i class="aff" style="width:${ns.aff}%"></i></div></div>
        <div><div class="m-row"><span>戒心</span><b>${ns.sus} / 100</b></div><div class="meter"><i class="sus" style="width:${ns.sus}%"></i></div></div>
      </div>
      <div class="secret-box">
        ${renderSeal('rose', 28)}
        <div>
          <b>${ns.dug ? (hasProof ? `已握把柄：${pf.name}` : `旧闻已处理：${pf.name}`) : '可探隐情'}</b>
          <p>${esc(ns.dug ? pf.desc : p.hint)}</p>
        </div>
      </div>
      <div class="choice-list">
        <button class="choice-btn dark" data-a="talk:gift" ${stt.gone || st.ap <= 0 || st.silver < CFG.gift.cost || st.ending ? 'disabled' : ''}>
          <span class="ch-title">赠酒缓和</span>
          <small class="ch-hint">${stt.gone ? '此人已退场，无法往来' : `消耗 ${CFG.gift.cost} 银先令 · 情谊 +${CFG.gift.aff} · 戒心 −${Math.abs(CFG.gift.sus)}`}</small>
        </button>
        <button class="choice-btn dark" data-a="talk:favor" ${favorDisabled ? 'disabled' : ''}>
          <span class="ch-title">专属交易：${esc(p.favor.name)}</span>
          <small class="ch-hint">${stt.gone ? '此人已退场，无法往来' : esc(p.favor.hint)}</small>
        </button>
        <button class="choice-btn dark" data-a="talk:scheme" ${stt.gone || st.ap <= 0 || ns.dug || st.silver < CFG.scheme.cost || st.proofs.length >= st.maxSlots || st.ending ? 'disabled' : ''}>
          <span class="ch-title">暗中设局</span>
          <small class="ch-hint">${stt.gone ? '此人已退场' : ns.dug ? '此人隐情已查明' : `消耗 ${CFG.scheme.cost} 银先令 · ${st.difficulty === 'ironblood' ? '成败难料' : `胜算 ${schemeRate}%`} · 留取把柄`}</small>
        </button>
      </div>
    </section>`;
  }

  function viewLedger(): string {
    const isItems = ledgerTab === 1;
    const isDiary = ledgerTab === 2;
    const list = isItems ? st.items : st.proofs;
    if (slotIdx >= list.length) slotIdx = Math.max(0, list.length - 1);
    const curId = list[slotIdx];
    const pf = !isItems && !isDiary && curId ? PROOFS[curId] : null;
    const it = isItems && curId ? ITEMS[curId] : null;

    return `<section class="scr scr-paper scr-ledger">
      <header class="hdr paper-hdr">
        <div><div class="meta">PRIVATE LEDGER · 暗账与回忆录</div><h2>白鹿私册</h2></div>
        <span class="pill dark">银先令 ${st.silver}${st.debt ? ` · 债 ${st.debt}` : ''}</span>
      </header>
      <div class="seg-tabs tri">
        <button class="tab-btn ${ledgerTab === 0 ? 'on' : ''}" data-a="ltab:0">把柄（${st.proofs.length}/${st.maxSlots}）</button>
        <button class="tab-btn ${ledgerTab === 1 ? 'on' : ''}" data-a="ltab:1">旧物（${st.items.length}）</button>
        <button class="tab-btn ${ledgerTab === 2 ? 'on' : ''}" data-a="ltab:2">编年手记</button>
      </div>
      ${isDiary
        ? `<div class="diary-scroll">
            ${st.traits.length ? `<div class="diary-traits"><b>灵魂烙印：</b>${st.traits.map(id => `<span>${esc(TRAITS[id]?.name)}</span>`).join('')}</div>` : ''}
            ${[...st.chronicle].reverse().map(c => `<article class="diary-card paper-card tone-${c.tone}">
              <div class="diary-top"><span>${esc(c.date)}</span><b>${esc(c.title)}</b></div>
              <p>${esc(c.text)}</p>
            </article>`).join('')}
          </div>`
        : `<div class="slot-grid">
            ${Array.from({ length: 6 }, (_, i) => {
              const locked = !isItems && i >= st.maxSlots;
              const id = list[i];
              const label = locked ? '封存' : id ? (isItems ? ITEMS[id]?.name : PROOFS[id]?.name) : '空位';
              const sealType: SealKey | null = locked ? null : id ? (isItems ? 'prism' : 'rose') : null;
              return `<button class="slot-btn ${i === slotIdx && id ? 'on' : ''} ${!id ? 'empty' : ''}" data-a="slot:${i}">
                ${sealType ? renderSeal(sealType, 28) : `<span class="slot-mark">${locked ? '×' : '·'}</span>`}
                <span>${esc(label)}</span>
              </button>`;
            }).join('')}
          </div>
          <div class="detail-box paper-card">
            <div class="detail-hdr"><h3>${esc(pf ? pf.name : it ? it.name : '此格为空')}</h3>${renderSeal(isItems ? 'prism' : 'rose', 28)}</div>
            <p>${esc(pf ? pf.desc : it ? it.desc : '尚未收存任何把柄或旧物。')}</p>
            ${pf ? `<div class="detail-risk">持有把柄每季令目标戒心 +${CFG.heldSusGain}；戒心达 ${CFG.stealAt} 将遭反噬失窃。</div>` : ''}
          </div>
          <div class="ledger-actions">
            ${isItems
              ? `<button class="choice-btn dark full" data-a="useItem" ${!it || !it.use || st.ending ? 'disabled' : ''}>
                  <span class="ch-title">${it?.use ? it.use.label : '随身保管（被动生效）'}</span>
                  <small class="ch-hint">${it?.use ? E.fmtFx(it.use.fx) : '无需消耗烛火'}</small>
                </button>`
              : (['reveal', 'sell', 'burn'] as const).map(act => {
                  const title = act === 'reveal' ? '当堂亮牌' : act === 'sell' ? `卖给${pf?.sell.to ?? '仇家'}` : '投入壁炉';
                  const fx = pf ? E.fmtFx(pf[act].fx, pf[act].npc) : '';
                  return `<button class="choice-btn dark tri" data-a="proof:${act}" ${!pf || st.ending ? 'disabled' : ''}>
                    <span class="ch-title">${esc(title)}</span>
                    <small class="ch-hint">${esc(fx || '不留凭据')}</small>
                  </button>`;
                }).join('')
            }
          </div>`
      }
    </section>`;
  }

  function viewSettle(): string {
    if (st.ending) return viewEnding();
    const ledger = E.calcLedger(st);
    const rem = E.remSeasons(st);
    const tgt = E.effectiveTarget(st);
    const dis = E.getDisaster(st);
    return `<section class="scr scr-settle">
      <header class="hdr">
        <div><div class="meta">SEASONAL ACCOUNTS · 季节结算</div><h2>${SEASONS[st.season % 4]}季收束</h2></div>
        <span class="pill">${st.endless ? '无尽暗斗' : `距终审 ${rem} 季`}</span>
      </header>
      <p class="settle-note">
        ${!st.endless && rem === 1
          ? `本季收束后即出席教区终审三幕对峙：当前银先令 ${st.silver}，目标 ${tgt} 银先令。`
          : `当季大势【${dis.name}】：${dis.effectSummary}。若银款见底可前往「衣冠·银坊」借高利贷续命。`}
      </p>
      <div class="paper-card bill">
        ${ledger.rows.map(r => `<div class="bill-row">
          <span>${esc(r.label)}${r.note ? ` <em>(${esc(r.note)})</em>` : ''}</span>
          <b class="${r.val < 0 ? 'neg' : 'pos'}">${r.val >= 0 ? '+' : '−'}${Math.abs(r.val)} 银先令</b>
        </div>`).join('')}
        <div class="bill-row total">
          <span>本季净结余</span>
          <b class="${ledger.net < 0 ? 'neg' : 'pos'}">${ledger.net >= 0 ? '+' : '−'}${Math.abs(ledger.net)} 银先令</b>
        </div>
      </div>
      <div class="chron-hdr"><span>本季纪要</span><span class="meta">CHRONICA</span></div>
      <div class="chron-list">${st.logs.map(l => `<div>· ${esc(l)}</div>`).join('')}</div>
      <button class="btn-main primary" data-a="advance">
        ${renderSeal(!st.endless && rem === 1 ? 'scales' : 'prism', 28)}
        <span class="btn-txt"><b>${!st.endless && rem === 1 ? '步入教堂前廊 · 出席教区终审' : `踏入下一季（${SEASONS[(st.season + 1) % 4]}季）`}</b></span>
      </button>
    </section>`;
  }

  function viewEnding(): string {
    const end = ENDINGS[st.ending ?? 'lose'] ?? ENDINGS.lose;
    const tgt = E.effectiveTarget(st);
    const badge = end.kind === 'win' ? '终审胜出' : end.kind === 'bitter' ? '代价之局' : end.kind === 'crash' ? '中途崩盘' : '终审失守';
    const unlockedEnds = Object.keys(meta.endings).length;
    const totalEnds = Object.keys(ENDINGS).length;
    return `<section class="scr scr-ending">
      <div class="end-seal">${renderSeal(end.seal, 76)}</div>
      <div class="meta">${badge} · ${E.dateText(st)} · 结局收录 ${unlockedEnds}/${totalEnds}</div>
      <h2>${esc(end.title)}</h2>
      <article class="paper-card end-card"><p>${esc(end.text)}</p></article>
      <div class="end-stats">
        <span>银先令 ${st.silver} / ${tgt}</span>
        <span>自持 ${st.poise}</span>
        <span>心肠 ${st.heart}</span>
        <span>体魄 ${st.health}</span>
        <span>恶名 ${st.infamy}</span>
        <span>衣冠·${TIERS[st.tier].name}</span>
      </div>
      ${end.kind === 'win' && !st.endless ? `<button class="btn-main" data-a="enterEndless">
        ${renderSeal('prism', 26)}
        <span class="btn-txt"><b>继续执掌圣裘德 · 无尽暗斗模式</b><small>保留现有账簿、人脉与烙印，继续向上爬或坠落</small></span>
      </button>` : ''}
      <button class="btn-main primary" data-a="restartFromEnd">
        ${renderSeal('hart', 26)}
        <span class="btn-txt"><b>另启一册</b><small>永久保留图鉴、剧场与结局收录，重开新局</small></span>
      </button>
    </section>`;
  }

  function viewNav(): string {
    const items: [Screen, string, string][] = [
      ['home', '账房', '⌂'],
      ['parish', '人物', '♙'],
      ['ledger', '私册', '✥'],
      ['settle', '结算', '◴']
    ];
    return `<nav class="nav" aria-label="主导航">
      ${items.map(([id, label, icon]) => `<button class="nav-btn ${screen === id ? 'on' : ''}" data-a="go:${id}">
        <i>${icon}</i><span>${label}</span>
        ${id === 'ledger' && st.proofs.length ? `<sup>${st.proofs.length}</sup>` : ''}
      </button>`).join('')}
    </nav>`;
  }

  function viewModal(): string {
    if (!modal) return '';

    if (modal === 'origin') {
      const cur = ORIGINS[originIdx];
      return `<div class="modal-bg" role="dialog" aria-modal="true" aria-label="选择开局身份与难度">
        <div class="modal-box">
          <div class="modal-hdr">
            <div><div class="meta">CHOOSE ORIGIN · v${VERSION}</div><h3>择定身份与难度</h3></div>
            <button class="icon-btn" data-a="closeModal" aria-label="关闭">✕</button>
          </div>
          <div class="origin-grid">
            ${ORIGINS.map((o, i) => `<button class="orig-card ${i === originIdx ? 'on' : ''} ${o.locked ? 'locked' : ''}" data-a="pickOrigin:${i}">
              <img src="${imgSrc(o.img)}" alt="${o.name}"/>
              <b>${o.name}</b><small>${o.locked ? 'Wave 3 解锁' : o.who}</small>
            </button>`).join('')}
          </div>
          <p class="orig-pitch">${esc(cur.pitch)}</p>
          <div class="diff-row">
            ${(['chronicle', 'ironblood'] as Difficulty[]).map(d => `<button class="diff-btn ${pickDiff === d ? 'on' : ''}" data-a="pickDiff:${d}">
              <b>${DIFFICULTIES[d].name}</b><small>${DIFFICULTIES[d].sub}</small>
            </button>`).join('')}
          </div>
          <button class="btn-main primary" data-a="startOrigin" ${cur.locked ? 'disabled' : ''}>
            ${renderSeal('hart', 26)}
            <span class="btn-txt"><b>${cur.locked ? '该身份将在 Wave 3 解锁' : `启封「${cur.name}」账簿`}</b></span>
          </button>
        </div>
      </div>`;
    }

    if (modal === 'upgrades') {
      const prof = getOriginProfile(st.origin);
      const early = E.canEarlyTrial(st);
      const tgt = E.effectiveTarget(st);
      let body = '';
      if (upgTab === 0) {
        body = TIERS.map(t => {
          const isCur = st.tier === t.level;
          const needBuy = t.level > st.maxTierEver ? t.buyCost : 0;
          return `<div class="upg-item ${isCur ? 'done' : ''}">
            <div class="upg-top"><b>${t.name}（${t.tag}）</b><span class="pill">${isCur ? '当前水准' : `每季 −${t.upkeep} 先令`}</span></div>
            <p>${esc(t.desc)}</p>
            <small>${esc(t.accessNote)} · 每季体面 ${t.dignityPerSeason >= 0 ? '+' : '−'}${Math.abs(t.dignityPerSeason)} · 体魄 ${t.healthPerSeason >= 0 ? '+' : '−'}${Math.abs(t.healthPerSeason)}</small>
            ${isCur ? '' : `<button class="btn-quiet" data-a="setTier:${t.level}" ${needBuy > st.silver ? 'disabled' : ''}>${needBuy ? `花 ${needBuy} 银先令置办并切换` : `切换至「${t.name}」`}</button>`}
          </div>`;
        }).join('');
      } else if (upgTab === 1) {
        body = UPGRADES.map(rawU => {
          const u = E.getUpgradeMeta(st, rawU.id);
          const owned = !!st.flags[u.flag];
          return `<div class="upg-item ${owned ? 'done' : ''}">
            <div class="upg-top"><b>${esc(u.name)}</b><span class="pill">${owned ? '已置办' : `${u.cost} 银先令`}</span></div>
            <p>${esc(u.desc)}</p>
            <small>${esc(u.effectText)}</small>
            ${owned ? '' : `<button class="btn-quiet" data-a="buyUpg:${u.id}" ${st.silver < u.cost ? 'disabled' : ''}>投入 ${u.cost} 银先令置办</button>`}
          </div>`;
        }).join('') + `<div class="upg-item">
          <div class="upg-top"><b>${esc(prof.earlyTrialTitle)}</b><span class="pill ${early ? '' : 'warn'}">${early ? '条件已齐' : '未满足'}</span></div>
          <p>${esc(prof.earlyTrialDesc)}（当前目标 ${tgt} 银先令）</p>
          <button class="btn-main primary sm" data-a="earlyTrial" ${early ? '' : 'disabled'}>${esc(prof.earlyTrialBtn)}</button>
        </div>`;
      } else {
        const nextInt = st.debt > 0 ? Math.max(1, Math.ceil(st.debt * CFG.debtInterest)) : 0;
        body = `<div class="upg-item">
          <div class="upg-top"><b>伦巴第银坊高利贷</b><span class="pill ${st.debt > 0 ? 'warn' : ''}">欠债 ${st.debt} / ${CFG.crash.maxDebt}</span></div>
          <p>山穷水尽时可向银坊借钱续命，但每季强扣 <b>35% 复利</b>（下季预计息 ${nextInt} 银先令）。债满 ${CFG.crash.maxDebt} 银先令即沦为《银坊债奴》。</p>
          <div class="modal-btns">
            <button class="btn-quiet" data-a="borrow:10" ${st.debt + 10 > CFG.crash.maxDebt ? 'disabled' : ''}>借入 10 银先令</button>
            <button class="btn-quiet" data-a="borrow:20" ${st.debt + 20 > CFG.crash.maxDebt ? 'disabled' : ''}>借入 20 银先令</button>
          </div>
          <div class="modal-btns">
            <button class="btn-quiet" data-a="repay:10" ${st.debt <= 0 || st.silver < Math.min(10, st.debt) ? 'disabled' : ''}>偿还 10 银先令</button>
            <button class="btn-main primary sm" data-a="repay:999" ${st.debt <= 0 || st.silver < st.debt ? 'disabled' : ''}>一次还清全债</button>
          </div>
        </div>`;
      }
      return `<div class="modal-bg" role="dialog" aria-modal="true" aria-label="衣冠经营与银坊">
        <div class="modal-box modal-tall">
          <div class="modal-hdr">
            <div><div class="meta">LIFESTYLE & BANK · 银先令 ${st.silver}</div><h3>衣冠 · 经营 · 银坊</h3></div>
            <button class="icon-btn" data-a="closeModal" aria-label="关闭">✕</button>
          </div>
          <div class="seg-tabs tri">
            <button class="tab-btn ${upgTab === 0 ? 'on' : ''}" data-a="utab:0">衣冠阶层</button>
            <button class="tab-btn ${upgTab === 1 ? 'on' : ''}" data-a="utab:1">${esc(prof.upgradeTabLabel)}</button>
            <button class="tab-btn ${upgTab === 2 ? 'on' : ''}" data-a="utab:2">银坊借贷</button>
          </div>
          <div class="codex-scroll">${body}</div>
        </div>
      </div>`;
    }

    if (modal === 'ventures') {
      const originTheaters = getOriginTheaters(st.origin);
      const body = venTab === 0
        ? VENTURES.map(rawV => {
            const v = E.getVentureMeta(st, rawV.id);
            const noAp = (v.apType === 'day' && st.ap <= 0) || (v.apType === 'night' && st.nightAp <= 0);
            const noMoney = v.cost > st.silver;
            const loanLock = v.id === 'usury_lend' && !!st.flags.loanOut;
            return `<div class="upg-item">
              <div class="upg-top"><b>${esc(v.name)}</b><span class="pill ${v.apType === 'night' ? 'warn' : ''}">${v.apType === 'night' ? '深夜行动' : '昼行行动'} · ${v.tag}</span></div>
              <p>${esc(v.desc)}</p>
              <small>${esc(v.hint)}</small>
              <button class="btn-quiet" data-a="venture:${v.id}" ${noAp || noMoney || loanLock || st.ending ? 'disabled' : ''}>${loanLock ? '本季已放出' : noAp ? '对应烛火已尽' : noMoney ? `需 ${v.cost} 银先令` : '立刻执行'}</button>
            </div>`;
          }).join('')
        : originTheaters.map(t => {
            const done = !!st.doneTheaters[t.id];
            const ok = !done && t.canLaunch(st) && st.nightAp > 0 && !st.ending;
            return `<div class="upg-item ${done ? 'done' : ''}">
              <div class="upg-top"><b>${esc(t.title)}</b><span class="pill ${t.mood === 'luxury' ? '' : 'warn'}">${done ? '已亲历' : t.mood === 'luxury' ? '上层奢靡' : '暗夜深戏'}</span></div>
              <p>${esc(t.sub)}</p>
              <small>${done ? '已收录于河谷卷宗' : esc(t.reqHint)}</small>
              ${done ? '' : `<button class="btn-main primary sm" data-a="launchInk:${t.id}" ${ok ? '' : 'disabled'}>${st.nightAp <= 0 ? '深夜暗火已尽' : t.canLaunch(st) ? '耗 1 深夜暗火 · 开启多回合剧场' : '条件尚未满足'}</button>`}
            </div>`;
          }).join('');

      return `<div class="modal-bg" role="dialog" aria-modal="true" aria-label="自由营生与深夜剧场">
        <div class="modal-box modal-tall">
          <div class="modal-hdr">
            <div><div class="meta">SANDBOX & INK THEATER · 昼 ${st.ap} · 夜 ${st.nightAp}</div><h3>自由营生与深夜剧场</h3></div>
            <button class="icon-btn" data-a="closeModal" aria-label="关闭">✕</button>
          </div>
          <div class="seg-tabs">
            <button class="tab-btn ${venTab === 0 ? 'on' : ''}" data-a="vtab:0">暗黑营生（5）</button>
            <button class="tab-btn ${venTab === 1 ? 'on' : ''}" data-a="vtab:1">Ink 深度剧场（${originTheaters.length}）</button>
          </div>
          <div class="codex-scroll">${body}</div>
        </div>
      </div>`;
    }

    if (modal === 'disaster') {
      const dis = E.getDisaster(st);
      return `<div class="modal-bg" role="dialog" aria-modal="true" aria-label="本季宏观历史大势">
        <div class="modal-box">
          <div class="modal-hdr">
            <div><div class="meta">MACRO HISTORY · ${esc(dis.yearTag)}</div><h3>${esc(dis.name)}</h3></div>
            ${renderSeal('prism', 34)}
          </div>
          <p class="orig-pitch">${esc(dis.desc)}</p>
          <div class="out-fx">${esc(dis.effectSummary)}</div>
          <button class="btn-main primary sm" data-a="closeModal">合上卷轴</button>
        </div>
      </div>`;
    }

    if (modal === 'statRule') {
      const info = E.getStatMeta(st, statRuleKey);
      return `<div class="modal-bg" role="dialog" aria-modal="true" aria-label="数值规则">
        <div class="modal-box">
          <div class="modal-hdr">
            <div><div class="meta">LEDGER RULES · 账簿法则</div><h3>${esc(info.name)}</h3></div>
            <button class="icon-btn" data-a="closeModal" aria-label="关闭">✕</button>
          </div>
          <p class="orig-pitch">${esc(info.rule)}</p>
          <button class="btn-main primary sm" data-a="closeModal">知晓</button>
        </div>
      </div>`;
    }

    if (modal === 'settings') {
      return `<div class="modal-bg" role="dialog" aria-modal="true" aria-label="游戏设置">
        <div class="modal-box">
          <div class="modal-hdr">
            <div><div class="meta">SETTINGS</div><h3>游戏设置</h3></div>
            <button class="icon-btn" data-a="closeModal" aria-label="关闭">✕</button>
          </div>
          <div class="set-row">
            <span>阅读字号</span>
            <div class="seg-mini">
              <button class="${prefs.font === 'std' ? 'on' : ''}" data-a="pref:font:std">标准</button>
              <button class="${prefs.font === 'lg' ? 'on' : ''}" data-a="pref:font:lg">偏大</button>
            </div>
          </div>
          <div class="set-row">
            <span>双层氛围配乐（底层/上层）</span>
            <button class="toggle-btn ${prefs.bgm ? 'on' : ''}" data-a="pref:bgm">${prefs.bgm ? '已开启' : '已关闭'}</button>
          </div>
          <div class="set-row">
            <span>实录交互音效</span>
            <button class="toggle-btn ${prefs.sfx ? 'on' : ''}" data-a="pref:sfx">${prefs.sfx ? '已开启' : '已关闭'}</button>
          </div>
          <div class="set-row">
            <span>精确数值剧透提示</span>
            <button class="toggle-btn ${prefs.exactHints ? 'on' : ''}" data-a="pref:exactHints">${prefs.exactHints ? '精确数字' : '沉浸风险'}</button>
          </div>
          <div class="set-row">
            <span>动态转场</span>
            <button class="toggle-btn ${prefs.motion ? 'on' : ''}" data-a="pref:motion">${prefs.motion ? '已开启' : '已关闭'}</button>
          </div>
          <div class="set-row">
            <span>存档备份与恢复</span>
            <div class="seg-mini">
              <button data-a="exportSave">导出存档码</button>
              <button data-a="importSave">导入存档码</button>
            </div>
          </div>
          <textarea class="save-io" id="saveIoBox" placeholder="导出或粘贴 JSON 存档码（跨设备续玩/防丢档）"></textarea>
          <div class="set-row danger-row">
            <span>单局本地存档</span>
            <button class="btn-danger" data-a="clearSave">${resetArmed ? '再次点击确认清除' : '清除当前进度'}</button>
          </div>
        </div>
      </div>`;
    }

    if (modal === 'codex') {
      const allNodes = STORY_NODES.filter(n => !n.fallback && !n.beat);
      const seenNodes = allNodes.filter(n => meta.codex[n.id] || st.codex[n.id]).length;
      const seenTheaters = INK_THEATERS.filter(t => meta.theaters[t.id] || st.doneTheaters[t.id]).length;
      const allEnds = Object.entries(ENDINGS);
      const seenEnds = allEnds.filter(([id]) => meta.endings[id]).length;
      let body = '';
      if (codexTab === 0) {
        body = `<div class="codex-grid">${NPCS.map(p => `<div class="cx-npc"><div class="cx-img">${renderPortrait(p)}</div><b>${p.name}</b><small>${p.role}</small></div>`).join('')}</div>`;
      } else if (codexTab === 1) {
        body = `<div class="codex-seals">${(Object.entries(SEALS) as [SealKey, (typeof SEALS)[SealKey]][]).map(([k, s]) => `<div class="cx-seal">${renderSeal(k, 64)}<div><b>${s.name}</b><small>${s.use}</small><em>${s.symbol}</em></div></div>`).join('')}</div>`;
      } else if (codexTab === 2) {
        body = `<div class="codex-notes"><div class="cx-prog">秘闻 ${seenNodes}/${allNodes.length} · 深度剧场 ${seenTheaters}/${INK_THEATERS.length}</div>${allNodes.map(n => {
          const ok = !!(meta.codex[n.id] || st.codex[n.id]);
          return `<div class="cx-note ${ok ? 'seen' : ''}"><b>${ok ? esc(n.title) : '未启封秘闻'}</b><small>${LOCS[n.loc].name}</small></div>`;
        }).join('')}</div>`;
      } else {
        body = `<div class="codex-notes"><div class="cx-prog">已达成结局：${seenEnds} / ${allEnds.length}（历史最高银先令 ${meta.bestSilver}）</div>${allEnds.map(([id, e]) => {
          const ok = !!meta.endings[id];
          return `<div class="cx-end ${ok ? 'seen' : ''}"><b>${ok ? esc(e.title) : '未解锁结局'}</b><span>${ok ? esc(e.text) : '在圣裘德河谷走出不同命运即可收录。'}</span></div>`;
        }).join('')}</div>`;
      }
      return `<div class="modal-bg" role="dialog" aria-modal="true" aria-label="收藏图鉴">
        <div class="modal-box modal-tall">
          <div class="modal-hdr"><div><div class="meta">CODEX · 跨周目永久卷宗</div><h3>河谷卷宗</h3></div><button class="icon-btn" data-a="closeModal" aria-label="关闭">✕</button></div>
          <div class="seg-tabs quad">
            <button class="tab-btn ${codexTab === 0 ? 'on' : ''}" data-a="ctab:0">人物</button>
            <button class="tab-btn ${codexTab === 1 ? 'on' : ''}" data-a="ctab:1">徽印</button>
            <button class="tab-btn ${codexTab === 2 ? 'on' : ''}" data-a="ctab:2">秘闻</button>
            <button class="tab-btn ${codexTab === 3 ? 'on' : ''}" data-a="ctab:3">结局</button>
          </div>
          <div class="codex-scroll">${body}</div>
        </div>
      </div>`;
    }

    if (modal === 'confirmSettle') {
      return `<div class="modal-bg" role="dialog" aria-modal="true"><div class="modal-box">
        <h3>本季仍有昼 ${st.ap} / 夜 ${st.nightAp} 行动未用</h3>
        <p class="orig-pitch">提前翻过这一季，未用完的昼夜行动不会留到下一季。确定结算？</p>
        <div class="modal-btns">
          <button class="btn-quiet" data-a="closeModal">暂不结算</button>
          <button class="btn-main primary sm" data-a="doAdvance">确认结算</button>
        </div>
      </div></div>`;
    }

    if (modal === 'outcome' && lastOutcome) {
      const o = lastOutcome;
      return `<div class="modal-bg" role="dialog" aria-modal="true"><div class="modal-box">
        <div class="modal-hdr">
          <div><div class="meta">${o.rolled ? (o.rolled.pass ? `检定通过（胜算 ${o.rolled.rate}%）` : `检定失手（胜算 ${o.rolled.rate}%）`) : '抉择结果'}</div><h3>${esc(o.title)}</h3></div>
          ${renderSeal(o.seal, 34)}
        </div>
        <p class="orig-pitch">${esc(o.text)}</p>
        ${o.fxText ? `<div class="out-fx">${esc(o.fxText)}</div>` : ''}
        <button class="btn-main primary sm" data-a="closeOutcome">合上这一页</button>
      </div></div>`;
    }
    return '';
  }

  function render(): void {
    const prevScroll = document.getElementById('npcTabs')?.scrollLeft || 0;
    root.classList.toggle('small', smallMode);
    root.classList.toggle('font-lg', prefs.font === 'lg');
    root.classList.toggle('no-motion', !prefs.motion);

    if (bar) {
      bar.innerHTML = `<b>白鹿账簿 v${VERSION}</b>
        <button data-a="devSize" class="${smallMode ? 'on' : ''}">${smallMode ? '360 × 667' : '390 × 844'} ⇄</button>
        <button data-a="goTitle">主界面</button>
        <button data-a="devJump:home">账房</button>
        <button data-a="devJump:parish">人物</button>
        <button data-a="devJump:ledger">私册</button>
        <button data-a="devJump:settle">结算</button>`;
    }

    const body =
      screen === 'title' ? viewTitle()
      : screen === 'home' ? viewHome()
      : screen === 'event' ? viewEvent()
      : screen === 'ink' ? viewInk()
      : screen === 'trial' ? viewTrial()
      : screen === 'parish' ? viewParish()
      : screen === 'ledger' ? viewLedger()
      : viewSettle();

    const showNav = screen !== 'title' && screen !== 'event' && screen !== 'ink' && screen !== 'trial' && !st.ending;
    root.innerHTML = body + (showNav ? viewNav() : '') + viewModal();
    statFlash = {};

    if (screen === 'parish') {
      const tabs = document.getElementById('npcTabs');
      if (tabs) {
        tabs.scrollLeft = prevScroll;
        tabs.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
    if (screen === 'ink') {
      const ib = document.getElementById('inkBody');
      if (ib) ib.scrollTop = ib.scrollHeight;
    }
  }

  function handle(a: string): void {
    if (!a) return;
    if (a === 'devSize') { smallMode = !smallMode; render(); return; }
    if (a.startsWith('devJump:')) {
      if (screen === 'title') { const sv = E.loadGame(); if (sv) st = sv; }
      screen = a.slice(8) as Screen; modal = null; syncBgmMood(); render(); return;
    }
    if (a === 'goTitle') { persist(); screen = 'title'; modal = null; syncBgmMood(); render(); return; }
    if (a === 'closeModal') { modal = null; resetArmed = false; render(); return; }
    if (a === 'openOrigin') { modal = 'origin'; sound.play('page'); render(); return; }
    if (a === 'openUpgrades') { upgTab = 0; modal = 'upgrades'; sound.play('page'); render(); return; }
    if (a === 'openBank') { upgTab = 2; modal = 'upgrades'; sound.play('page'); render(); return; }
    if (a === 'openVentures') { venTab = 0; modal = 'ventures'; sound.play('page'); render(); return; }
    if (a === 'openTheaters') { venTab = 1; modal = 'ventures'; sound.play('page'); render(); return; }
    if (a === 'openDisaster') { modal = 'disaster'; sound.play('page'); render(); return; }
    if (a === 'openSettings') { modal = 'settings'; resetArmed = false; sound.play('page'); render(); return; }
    if (a === 'openCodex') { meta = E.syncMetaFromRun(st); modal = 'codex'; sound.play('page'); render(); return; }
    if (a.startsWith('rule:')) { statRuleKey = a.slice(5); modal = 'statRule'; render(); return; }
    if (a.startsWith('ctab:')) { codexTab = +a.slice(5); render(); return; }
    if (a.startsWith('utab:')) { upgTab = +a.slice(5); render(); return; }
    if (a.startsWith('vtab:')) { venTab = +a.slice(5); render(); return; }
    if (a.startsWith('realm:')) { realmTab = a.slice(6) as 'low' | 'high'; syncBgmMood(); sound.play('page'); render(); return; }
    if (a.startsWith('pickOrigin:')) { originIdx = +a.slice(11); render(); return; }
    if (a.startsWith('pickDiff:')) { pickDiff = a.slice(9) as Difficulty; render(); return; }

    if (a === 'startOrigin') {
      const o = ORIGINS[originIdx];
      if (!o || o.locked) { showToast('该身份将在后续更新解锁。'); return; }
      st = E.fresh(undefined, pickDiff, o.id); E.saveGame(st); modal = null; realmTab = 'low'; screen = 'home';
      sound.startBgm('dark'); sound.play('open');
      render(); showToast(`已启封【${o.name}】（${DIFFICULTIES[pickDiff].name}）。在泥沼与丝绒间杀出血路。`); return;
    }
    if (a === 'loadSave') {
      const sv = E.loadGame();
      if (!sv) { showToast('尚无本地存档，请先开始游戏。'); return; }
      st = sv; modal = null;
      screen = st.ending ? 'settle' : st.trial ? 'trial' : st.activeEvent ? 'event' : 'home';
      sound.startBgm('dark'); sound.play('open');
      syncBgmMood(); render(); showToast('已续读旧账。'); return;
    }
    if (a.startsWith('pref:')) {
      const [, k, v] = a.split(':');
      if (k === 'font') prefs.font = v as 'std' | 'lg';
      else if (k === 'motion') prefs.motion = !prefs.motion;
      else if (k === 'bgm') { prefs.bgm = !prefs.bgm; sound.configure(prefs.bgm, prefs.sfx); if (prefs.bgm) syncBgmMood(); }
      else if (k === 'sfx') { prefs.sfx = !prefs.sfx; sound.configure(prefs.bgm, prefs.sfx); }
      else if (k === 'exactHints') prefs.exactHints = !prefs.exactHints;
      E.savePrefs(prefs); render(); return;
    }
    if (a === 'exportSave') {
      const box = document.getElementById('saveIoBox') as HTMLTextAreaElement | null;
      const sv = E.loadGame() ?? st;
      if (box) { box.value = E.serializeSave(sv); box.select(); }
      showToast('已生成 JSON 存档码，可复制备份。'); return;
    }
    if (a === 'importSave') {
      const box = document.getElementById('saveIoBox') as HTMLTextAreaElement | null;
      const parsed = box ? E.deserializeSave(box.value.trim()) : null;
      if (!parsed) { showToast('存档码格式无效，导入失败。'); return; }
      st = parsed; E.saveGame(st); modal = null;
      screen = st.ending ? 'settle' : st.trial ? 'trial' : 'home';
      syncBgmMood(); render(); showToast('存档码导入成功。'); return;
    }
    if (a === 'clearSave') {
      if (!resetArmed) { resetArmed = true; render(); return; }
      E.clearSave(); resetArmed = false; modal = null; st = E.fresh(); screen = 'title';
      render(); showToast('单局存档已清除（卷宗与结局谱永久保留）。'); return;
    }
    if (a.startsWith('setTier:')) {
      const before = snapStats();
      const res = E.setTier(st, +a.slice(8) as 0 | 1 | 2 | 3);
      if ('error' in res && res.error) { showToast(res.error); return; }
      computeFlash(before); persist(); sound.play('coin');
      render(); showToast((res as { msg: string }).msg); return;
    }
    if (a.startsWith('borrow:')) {
      const before = snapStats();
      const res = E.borrowLoan(st, +a.slice(7));
      if ('error' in res && res.error) { showToast(res.error); return; }
      computeFlash(before); persist(); sound.play('coin');
      render(); showToast((res as { msg: string }).msg); return;
    }
    if (a.startsWith('repay:')) {
      const before = snapStats();
      const res = E.repayDebt(st, +a.slice(6));
      if ('error' in res && res.error) { showToast(res.error); return; }
      computeFlash(before); persist(); sound.play('coin');
      render(); showToast((res as { msg: string }).msg); return;
    }
    if (a.startsWith('buyUpg:')) {
      const before = snapStats();
      const res = E.buyUpgrade(st, a.slice(7));
      if ('error' in res && res.error) { showToast(res.error); return; }
      computeFlash(before); persist(); sound.play('coin');
      render(); showToast((res as { msg: string }).msg); return;
    }
    if (a.startsWith('venture:')) {
      const before = snapStats();
      const res = E.runVenture(st, a.slice(8) as VentureDef['id']);
      if ('error' in res && res.error) { showToast(res.error); return; }
      const ok = res as { title: string; text: string; fxText: string; crash: string | null };
      computeFlash(before); persist(); sound.play('coin');
      lastOutcome = { title: ok.title, seal: 'rose', text: ok.text, fxText: ok.fxText };
      modal = 'outcome'; screen = ok.crash ? 'settle' : 'home'; render(); return;
    }
    if (a.startsWith('launchInk:')) {
      launchInkTheater(a.slice(10), true);
      return;
    }
    if (a.startsWith('inkChoose:')) {
      if (!inkSession) return;
      const before = snapStats();
      const eff = inkSession.choose(+a.slice(10));
      const applied = E.applyInkEffects(st, eff, inkSession.view.title);
      if (applied.fxText) inkSession.view.fxSummaries.push(applied.fxText);
      computeFlash(before); persist();
      sound.play(eff.fx.silver ? 'coin' : 'seal');
      if (applied.crash) {
        inkSession = null;
        screen = 'settle';
        syncBgmMood();
        render();
        return;
      }
      render(); return;
    }
    if (a === 'closeInk') {
      inkSession = null;
      screen = st.ending ? 'settle' : 'home';
      syncBgmMood();
      sound.play('page');
      render(); return;
    }
    if (a === 'earlyTrial') {
      if (!E.canEarlyTrial(st)) { showToast('尚未满足提前终审条件。'); return; }
      E.startTrial(st, true); modal = null; screen = 'trial';
      persist(); sound.play('bell'); render(); return;
    }
    if (a === 'enterEndless') {
      E.enterEndless(st); persist(); screen = 'home'; syncBgmMood(); sound.play('open');
      render(); showToast('已踏入无尽领地暗斗模式！'); return;
    }
    if (a.startsWith('go:')) { screen = a.slice(3) as Screen; syncBgmMood(); sound.play('page'); render(); return; }
    if (a.startsWith('npc:')) { npcIdx = +a.slice(4); render(); return; }
    if (a.startsWith('ltab:')) { ledgerTab = +a.slice(5); slotIdx = 0; render(); return; }
    if (a.startsWith('slot:')) {
      const i = +a.slice(5);
      if (ledgerTab === 0 && i >= st.maxSlots) { showToast('这一格尚在封存中。'); return; }
      slotIdx = i; render(); return;
    }
    if (a === 'rest') {
      const before = snapStats();
      if (E.rest(st)) { computeFlash(before); persist(); sound.play('page'); render(); showToast('理智 +10 · 体魄 +8，昼行烛火熄灭一盏。'); }
      return;
    }
    if (a.startsWith('visit:')) {
      const loc = a.slice(6) as LocKey;
      const useNight = st.ap <= 0 && st.nightAp > 0;
      const res = E.visit(st, loc, useNight);
      if (res.error || !res.node) { showToast(res.error ?? '此刻无事发生。'); return; }
      persist(); screen = 'event'; syncBgmMood(); sound.play('door');
      render();
      if (res.bribed) showToast(`已花 ${res.bribed} 银先令打点门卫入内。`);
      return;
    }
    if (a === 'leaveEvent') {
      if (st.activeEvent?.crisis || st.activeEvent?.beat) return;
      st.activeEvent = null; screen = 'home'; syncBgmMood(); persist(); render(); return;
    }
    if (a.startsWith('choose:')) {
      const before = snapStats();
      const res = E.resolveChoice(st, +a.slice(7));
      if (!res || 'error' in res) { showToast((res as { error?: string })?.error ?? '无法执行'); return; }
      computeFlash(before);
      persist();
      sound.play(res.rolled && !res.rolled.pass ? 'bad' : res.outcome.fx?.silver ? 'coin' : 'seal');
      if (res.launchInk) {
        launchInkTheater(res.launchInk, false);
        return;
      }
      if (res.chainedTo) {
        screen = 'event';
        render();
        showToast(res.outcome.text);
        return;
      }
      lastOutcome = {
        title: res.node.title,
        seal: res.node.seal ?? 'hart',
        text: res.outcome.text,
        rolled: res.rolled,
        fxText: E.fmtFx(res.outcome.fx, res.outcome.npc)
      };
      modal = 'outcome'; screen = res.crash ? 'settle' : 'home'; syncBgmMood(); render(); return;
    }
    if (a.startsWith('trial:')) {
      const res = E.chooseTrial(st, a.slice(6));
      persist();
      sound.play(res.done ? 'bell' : 'seal');
      if (res.done) {
        screen = 'settle';
        render();
        return;
      }
      render();
      showToast(res.note);
      return;
    }
    if (a === 'closeOutcome') {
      modal = null; lastOutcome = null; if (st.ending) screen = 'settle'; render(); return;
    }
    if (a.startsWith('talk:')) {
      const p = NPCS[npcIdx];
      const res = E.interactNpc(st, p.id, a.slice(5) as 'gift' | 'favor' | 'scheme');
      if ('error' in res && res.error) { showToast(res.error); return; }
      persist(); sound.play('pass' in res && res.pass === false ? 'bad' : 'coin');
      if ('crash' in res && res.crash) screen = 'settle';
      render(); showToast((res as { msg: string }).msg); return;
    }
    if (a.startsWith('proof:')) {
      const act = a.slice(6) as 'reveal' | 'sell' | 'burn';
      const res = E.useProof(st, slotIdx, act);
      if ('error' in res && res.error) { showToast(res.error); return; }
      persist(); sound.play(act === 'sell' ? 'coin' : 'seal');
      const ok = res as { msg: string; verb: string; pf: (typeof PROOFS)[string]; spec: (typeof PROOFS)[string]['reveal']; crash: string | null };
      lastOutcome = {
        title: `${ok.verb} · ${ok.pf.name}`,
        seal: act === 'reveal' ? 'scales' : act === 'sell' ? 'rose' : 'prism',
        text: ok.msg,
        fxText: E.fmtFx(ok.spec.fx, ok.spec.npc)
      };
      modal = 'outcome'; if (ok.crash) screen = 'settle'; render(); return;
    }
    if (a === 'useItem') {
      const before = snapStats();
      const res = E.useItem(st, slotIdx);
      if ('error' in res && res.error) { showToast(res.error); return; }
      computeFlash(before); persist(); sound.play('coin');
      if ('crash' in res && res.crash) screen = 'settle';
      render(); showToast((res as { msg: string }).msg); return;
    }
    if (a === 'advance') {
      if (st.ap > 0 || st.nightAp > 0) { modal = 'confirmSettle'; render(); return; }
      handle('doAdvance'); return;
    }
    if (a === 'doAdvance') {
      modal = null;
      const res = E.advanceSeason(st, true);
      persist(); sound.play('bell');
      if (res.ending) { screen = 'settle'; render(); return; }
      if (res.trial) { screen = 'trial'; render(); showToast('教区钟声敲响，第十季终审开庭！'); return; }
      if (res.crisis) { screen = 'event'; syncBgmMood(); render(); showToast('换季急报送达账房。'); return; }
      screen = 'home'; syncBgmMood(); render();
      const net = res.ledger?.net ?? 0;
      const disName = res.disaster?.name ?? '';
      showToast(`新季开启【${disName}】，净结余 ${net >= 0 ? '+' : '−'}${Math.abs(net)} 银先令。`); return;
    }
    if (a === 'restartFromEnd') {
      meta = E.syncMetaFromRun(st);
      E.clearSave(); st = E.fresh(undefined, pickDiff); screen = 'title'; modal = null; syncBgmMood(); render(); return;
    }
  }

  document.addEventListener('click', e => {
    const b = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('button[data-a]');
    if (!b || b.disabled) return;
    const a = b.dataset.a ?? '';
    const mutating = /^(choose:|inkChoose:|talk:|proof:|useItem|rest|advance|doAdvance|startOrigin|clearSave|buyUpg:|setTier:|borrow:|repay:|venture:|launchInk:|trial:|enterEndless)/.test(a);
    const now = performance.now();
    if (mutating && now < clickLock) return;
    if (mutating) clickLock = now + 180;
    handle(a);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal) { modal = null; resetArmed = false; render(); }
  });

  render();
}
