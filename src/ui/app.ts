import type { LocKey, SealKey } from '../data/schema';
import { CFG, ENDINGS, ITEMS, LOCS, NPCS, ORIGINS, PROOFS, SEALS, SEASONS, VERSION } from '../data/world';
import { STORY_NODES } from '../data/storylets';
import * as E from '../engine/game';
import { imgSrc, renderLogo, renderPortrait, renderScene, renderSeal } from '../art/renderers';
import { sound } from '../audio/sound';

type Screen = 'title' | 'home' | 'event' | 'parish' | 'ledger' | 'settle';
type Modal = null | 'origin' | 'settings' | 'codex' | 'confirmSettle' | 'outcome';

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] ?? c));

export function mountApp(): void {
  const root = document.getElementById('game') as HTMLElement;
  const bar = document.getElementById('devbar');

  let st: E.GameState = E.fresh();
  const prefs: E.Prefs = E.loadPrefs();
  sound.setEnabled(prefs.sound);

  let screen: Screen = 'title';
  let modal: Modal = null;
  let npcIdx = 0;
  let ledgerTab = 0;
  let slotIdx = 0;
  let codexTab = 0;
  let originIdx = 1;
  let resetArmed = false;
  let smallMode = false;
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
    toastTimer = window.setTimeout(() => d.remove(), 2500);
  };

  const persist = () => {
    if (screen !== 'title') E.saveGame(st);
  };

  function viewTitle(): string {
    const saved = E.loadGame();
    const saveSub = saved ? `${E.dateText(saved)} · 银先令 ${saved.silver}` : '尚无已封存的账簿';
    return `<section class="scr scr-title">
      <div class="title-bg">
        <img class="hero-img" src="${imgSrc('hero_widow')}" alt="年轻寡妇玛格丽特"/>
        <div class="hero-vignette"></div>
      </div>
      <div class="title-top">
        <span class="meta">圣裘德河谷 · 一三六二</span>
        <span class="meta">A.D. 1362 · ST. JUDE</span>
      </div>
      <div class="title-brand">${renderLogo(smallMode)}</div>
      <div class="title-menu">
        <button class="btn-main primary" data-a="openOrigin">
          ${renderSeal('hart', 28)}
          <span class="btn-txt"><b>开始游戏</b><small>择一身份，启封新册</small></span>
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
    const tgt = E.effectiveTarget(st);
    const rem = E.remSeasons(st);
    const candles = [0, 1, 2].map(i => `<i class="candle ${i < st.ap ? '' : 'out'}" aria-hidden="true"></i>`).join('');
    const locKeys: LocKey[] = ['tavern', 'church', 'market', 'alley'];
    const seasonMood = ['春雨初歇', '薄暮起雾', '河风渐冷', '雪覆河岸'][st.season % 4];
    const stats = [
      { n: '银先令', v: st.silver, cls: st.silver < 0 ? 'bad' : 'gold' },
      { n: '体面', v: st.dignity, cls: st.dignity <= 20 ? 'bad' : '' },
      { n: '恶名', v: st.infamy, cls: st.infamy >= 70 ? 'bad' : 'crimson' },
      { n: '理智', v: st.sanity, cls: st.sanity <= 30 ? 'bad' : '' }
    ];
    return `<section class="scr scr-home">
      <header class="hdr">
        <div>
          <div class="meta">THE COUNTING HOUSE · 账房</div>
          <h2>${E.dateText(st)}</h2>
        </div>
        <div class="hdr-r">
          <span class="pill ${rem <= 2 ? 'warn' : ''}">距终审 ${rem} 季</span>
          <button class="icon-btn" data-a="goTitle" aria-label="返回主界面" title="主界面">☰</button>
        </div>
      </header>
      <div class="pressure-row">
        <span class="lbl">小叔子压迫度 ${st.pressure}%</span>
        <div class="bar"><i style="width:${st.pressure}%"></i></div>
        <span class="lbl gold">终审目标 ${tgt} 银先令</span>
      </div>
      <div class="stat-grid">
        ${stats.map(s => `<div class="stat-cell"><span>${s.n}</span><b class="${s.cls}">${s.v}</b></div>`).join('')}
      </div>
      <div class="scene-frame">
        <div class="stamp-box">${renderScene('tavern', st.season)}</div>
        <span class="scene-cap">白鹿酒馆 · ${seasonMood}</span>
        ${st.sanity <= CFG.check.dazedAt ? '<span class="scene-warn">理智恍惚 · 检定胜算 −15%</span>' : ''}
      </div>
      <div class="log-strip">
        ${st.logs.slice(-2).map(l => `<div>· ${esc(l)}</div>`).join('')}
      </div>
      <div class="ap-row">
        <div class="ap-left">${candles}<span>本季余 ${st.ap} 盏烛火</span></div>
        <button class="btn-quiet" data-a="rest" ${st.ap <= 0 || st.ending ? 'disabled' : ''}>熄灯歇息 · 理智 +10</button>
      </div>
      <div class="loc-grid">
        ${locKeys.map(k => {
          const L = LOCS[k];
          const hasQueue = st.queued.some(q => {
            if (q.due > st.season) return false;
            const n = STORY_NODES.find(x => x.id === q.id);
            return !!n && n.loc === k && !st.done[n.id];
          });
          return `<button class="loc-btn ${k === 'alley' ? 'risk' : ''}" data-a="visit:${k}" ${st.ap <= 0 || st.ending ? 'disabled' : ''}>
            ${renderSeal(L.seal, 30)}
            <span><b>${L.name}${hasQueue ? ' <em class="dot">新</em>' : ''}</b><small>${L.hint}</small></span>
          </button>`;
        }).join('')}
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
    const loc = LOCS[node.loc];
    return `<section class="scr scr-event">
      <header class="hdr">
        <div class="hdr-l">
          ${renderSeal(node.seal ?? loc.seal, 34)}
          <div>
            <div class="meta">${ae.crisis ? 'URGENT · 换季急报（不耗烛火）' : `${loc.name} · ${loc.cat}`}</div>
            <h2>${esc(node.title)}</h2>
          </div>
        </div>
        ${ae.crisis ? '' : '<button class="btn-quiet sm" data-a="leaveEvent">暂退</button>'}
      </header>
      <div class="ev-art"><div class="stamp-box">${renderScene(loc.art, st.season)}</div></div>
      <article class="paper-card ev-body"><p>${esc(node.text)}</p></article>
      <div class="choice-list">
        ${node.choices.map((ch, i) => {
          const cs = E.choiceState(st, ch);
          const hints: string[] = [];
          if (ch.cost) hints.push(`消耗 ${ch.cost} 银先令`);
          if (ch.check) hints.push(E.checkLabel(st, ch.check));
          if (!cs.ok) hints.push(cs.reason);
          else {
            const fxPreview = E.fmtFx(ch.ok.fx);
            if (!ch.check && fxPreview) hints.push(fxPreview);
          }
          return `<button class="choice-btn ${i === 0 ? 'cream' : ''}" data-a="choose:${i}" ${cs.ok ? '' : 'disabled'}>
            <span class="ch-title">${esc(ch.label)}</span>
            <small class="ch-hint">${esc(hints.join(' · ') || '做出抉择')}</small>
          </button>`;
        }).join('')}
      </div>
    </section>`;
  }

  function viewParish(): string {
    const p = NPCS[npcIdx];
    const ns = st.npc[p.id];
    const pf = PROOFS[p.proof];
    const hasProof = st.proofs.includes(p.proof);
    const schemeRate = Math.max(15, Math.min(95, CFG.scheme.base - Math.round(ns.sus * 0.5) + (st.flags.gossipEdge ? 15 : 0)));
    return `<section class="scr scr-paper scr-parish">
      <header class="hdr paper-hdr">
        <div>
          <div class="meta">THE PARISH · 河谷人物志</div>
          <h2>教区关系网</h2>
        </div>
        <span class="pill dark">余 ${st.ap} 盏烛火</span>
      </header>
      <div class="npc-tabs" id="npcTabs">
        ${NPCS.map((x, i) => `<button class="tab-btn ${i === npcIdx ? 'on' : ''}" data-a="npc:${i}">${x.name} · 情谊 ${st.npc[x.id].aff}</button>`).join('')}
      </div>
      <div class="npc-card paper-card">
        <div class="npc-portrait">${renderPortrait(p)}</div>
        <div class="npc-info">
          <div class="npc-title-row"><h3>${p.name}</h3>${renderSeal(p.seal, 28)}</div>
          <div class="npc-role">${p.role}</div>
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
        <button class="choice-btn dark" data-a="talk:gift" ${st.ap <= 0 || st.silver < CFG.gift.cost || st.ending ? 'disabled' : ''}>
          <span class="ch-title">赠酒缓和</span>
          <small class="ch-hint">消耗 ${CFG.gift.cost} 银先令 · 情谊 +${CFG.gift.aff} · 戒心 −${Math.abs(CFG.gift.sus)}</small>
        </button>
        <button class="choice-btn dark" data-a="talk:gossip" ${st.ap <= 0 || st.ending ? 'disabled' : ''}>
          <span class="ch-title">散播流言</span>
          <small class="ch-hint">恶名 +${CFG.gossip.infamy} · 情谊 −${Math.abs(CFG.gossip.aff)} · 戒心 +${CFG.gossip.sus}${p.id === 'hubert' ? ' · 压迫度 −6%' : ''}</small>
        </button>
        <button class="choice-btn dark" data-a="talk:scheme" ${st.ap <= 0 || ns.dug || st.silver < CFG.scheme.cost || st.proofs.length >= st.maxSlots || st.ending ? 'disabled' : ''}>
          <span class="ch-title">暗中设局</span>
          <small class="ch-hint">${ns.dug ? '此人隐情已查明' : `消耗 ${CFG.scheme.cost} 银先令 · 胜算 ${schemeRate}% · 留取把柄`}</small>
        </button>
      </div>
    </section>`;
  }

  function viewLedger(): string {
    const isItems = ledgerTab === 1;
    const list = isItems ? st.items : st.proofs;
    if (slotIdx >= list.length) slotIdx = Math.max(0, list.length - 1);
    const curId = list[slotIdx];
    const pf = !isItems && curId ? PROOFS[curId] : null;
    const it = isItems && curId ? ITEMS[curId] : null;
    return `<section class="scr scr-paper scr-ledger">
      <header class="hdr paper-hdr">
        <div><div class="meta">PRIVATE LEDGER · 暗账与把柄</div><h2>隐秘凭据</h2></div>
        <span class="pill dark">银先令 ${st.silver}</span>
      </header>
      <div class="seg-tabs">
        <button class="tab-btn ${!isItems ? 'on' : ''}" data-a="ltab:0">把柄暗格（${st.proofs.length}/${st.maxSlots}）</button>
        <button class="tab-btn ${isItems ? 'on' : ''}" data-a="ltab:1">随身旧物（${st.items.length}）</button>
      </div>
      <div class="slot-grid">
        ${Array.from({ length: 6 }, (_, i) => {
          const locked = !isItems && i >= st.maxSlots;
          const id = list[i];
          const label = locked ? '封存' : id ? (isItems ? ITEMS[id].name : PROOFS[id].name) : '空位';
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
      </div>
    </section>`;
  }

  function viewSettle(): string {
    if (st.ending) return viewEnding();
    const ledger = E.calcLedger(st);
    const rem = E.remSeasons(st);
    const tgt = E.effectiveTarget(st);
    return `<section class="scr scr-settle">
      <header class="hdr">
        <div><div class="meta">SEASONAL ACCOUNTS · 季节结算</div><h2>${SEASONS[st.season % 4]}季收束</h2></div>
        <span class="pill">距终审 ${rem} 季</span>
      </header>
      <p class="settle-note">
        ${rem === 1
          ? `本季收束后即出席教区终审：当前银先令 ${st.silver}，终审目标 ${tgt} 银先令。`
          : `换季将按动态账单结清银先令，并令理智自然消耗、小叔子压迫度递增。`}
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
      <div class="chron-hdr"><span>本季编年史</span><span class="meta">CHRONICA</span></div>
      <div class="chron-list">${st.logs.map(l => `<div>· ${esc(l)}</div>`).join('')}</div>
      <button class="btn-main primary" data-a="advance">
        ${renderSeal(rem === 1 ? 'scales' : 'prism', 28)}
        <span class="btn-txt"><b>${rem === 1 ? '出席教区终审' : `踏入下一季（${SEASONS[(st.season + 1) % 4]}季）`}</b></span>
      </button>
    </section>`;
  }

  function viewEnding(): string {
    const end = ENDINGS[st.ending ?? 'lose'] ?? ENDINGS.lose;
    const tgt = E.effectiveTarget(st);
    const badge = end.kind === 'win' ? '终审胜出' : end.kind === 'bitter' ? '代价之局' : end.kind === 'crash' ? '中途崩盘' : '终审失守';
    return `<section class="scr scr-ending">
      <div class="end-seal">${renderSeal(end.seal, 76)}</div>
      <div class="meta">${badge} · ${E.dateText(st)}</div>
      <h2>${esc(end.title)}</h2>
      <article class="paper-card end-card"><p>${esc(end.text)}</p></article>
      <div class="end-stats">
        <span>银先令 ${st.silver} / ${tgt}</span>
        <span>体面 ${st.dignity}</span>
        <span>恶名 ${st.infamy}</span>
        <span>理智 ${st.sanity}</span>
      </div>
      <button class="btn-main primary" data-a="restartFromEnd">
        ${renderSeal('hart', 28)}
        <span class="btn-txt"><b>另启一册</b><small>返回主界面重开新局</small></span>
      </button>
    </section>`;
  }

  function viewNav(): string {
    const items: [Screen, string, string][] = [
      ['home', '账房', '⌂'],
      ['parish', '人物', '♙'],
      ['ledger', '把柄', '✥'],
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
      return `<div class="modal-bg" role="dialog" aria-modal="true" aria-label="选择开局身份">
        <div class="modal-box">
          <div class="modal-hdr">
            <div><div class="meta">CHOOSE ORIGIN</div><h3>选择开局身份</h3></div>
            <button class="icon-btn" data-a="closeModal" aria-label="关闭">✕</button>
          </div>
          <div class="origin-grid">
            ${ORIGINS.map((o, i) => `<button class="orig-card ${i === originIdx ? 'on' : ''} ${o.locked ? 'locked' : ''}" data-a="pickOrigin:${i}">
              <img src="${imgSrc(o.img)}" alt="${o.name}"/>
              <b>${o.name}</b><small>${o.locked ? '规划中' : o.who}</small>
            </button>`).join('')}
          </div>
          <p class="orig-pitch">${esc(cur.pitch)}</p>
          <button class="btn-main primary" data-a="startOrigin" ${cur.locked ? 'disabled' : ''}>
            ${renderSeal('hart', 26)}
            <span class="btn-txt"><b>${cur.locked ? '该身份尚未解锁' : `以「${cur.who}」启封账簿`}</b></span>
          </button>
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
            <span>动态转场</span>
            <button class="toggle-btn ${prefs.motion ? 'on' : ''}" data-a="pref:motion">${prefs.motion ? '已开启' : '已关闭'}</button>
          </div>
          <div class="set-row">
            <span>雨夜氛围音与音效</span>
            <button class="toggle-btn ${prefs.sound ? 'on' : ''}" data-a="pref:sound">${prefs.sound ? '已开启' : '已关闭'}</button>
          </div>
          <div class="set-row">
            <span>存档备份与恢复</span>
            <div class="seg-mini">
              <button data-a="exportSave">导出存档码</button>
              <button data-a="importSave">导入存档码</button>
            </div>
          </div>
          <textarea class="save-io" id="saveIoBox" placeholder="导出或粘贴 JSON 存档码（防止清理浏览器丢档）"></textarea>
          <div class="set-row danger-row">
            <span>本地存档</span>
            <button class="btn-danger" data-a="clearSave">${resetArmed ? '再次点击确认清除' : '清除存档'}</button>
          </div>
        </div>
      </div>`;
    }
    if (modal === 'codex') {
      const totalNodes = STORY_NODES.filter(n => !n.fallback).length;
      const seenNodes = STORY_NODES.filter(n => !n.fallback && st.codex[n.id]).length;
      let body = '';
      if (codexTab === 0) {
        body = `<div class="codex-grid">${NPCS.map(p => `<div class="cx-npc"><div class="cx-img">${renderPortrait(p)}</div><b>${p.name}</b><small>${p.role}</small></div>`).join('')}</div>`;
      } else if (codexTab === 1) {
        body = `<div class="codex-seals">${(Object.entries(SEALS) as [SealKey, (typeof SEALS)[SealKey]][]).map(([k, s]) => `<div class="cx-seal">${renderSeal(k, 64)}<div><b>${s.name}</b><small>${s.use}</small><em>${s.motto}</em></div></div>`).join('')}</div>`;
      } else {
        body = `<div class="codex-notes"><div class="cx-prog">已收录秘闻：${seenNodes} / ${totalNodes}</div>${STORY_NODES.filter(n => !n.fallback).map(n => `<div class="cx-note ${st.codex[n.id] ? 'seen' : ''}"><b>${st.codex[n.id] ? esc(n.title) : '未启封秘闻'}</b><small>${LOCS[n.loc].name}</small></div>`).join('')}</div>`;
      }
      return `<div class="modal-bg" role="dialog" aria-modal="true" aria-label="收藏图鉴">
        <div class="modal-box modal-tall">
          <div class="modal-hdr"><div><div class="meta">CODEX · 收藏图鉴</div><h3>河谷卷宗</h3></div><button class="icon-btn" data-a="closeModal" aria-label="关闭">✕</button></div>
          <div class="seg-tabs">
            <button class="tab-btn ${codexTab === 0 ? 'on' : ''}" data-a="ctab:0">教区人物</button>
            <button class="tab-btn ${codexTab === 1 ? 'on' : ''}" data-a="ctab:1">烫金徽印</button>
            <button class="tab-btn ${codexTab === 2 ? 'on' : ''}" data-a="ctab:2">秘闻档案</button>
          </div>
          <div class="codex-scroll">${body}</div>
        </div>
      </div>`;
    }
    if (modal === 'confirmSettle') {
      return `<div class="modal-bg" role="dialog" aria-modal="true"><div class="modal-box">
        <h3>本季仍有 ${st.ap} 盏烛火未用</h3>
        <p class="orig-pitch">提前翻过这一季，未用完的烛火不会留到下一季。确定结算？</p>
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
        <button data-a="devJump:ledger">把柄</button>
        <button data-a="devJump:settle">结算</button>`;
    }

    const body =
      screen === 'title' ? viewTitle()
      : screen === 'home' ? viewHome()
      : screen === 'event' ? viewEvent()
      : screen === 'parish' ? viewParish()
      : screen === 'ledger' ? viewLedger()
      : viewSettle();

    const showNav = screen !== 'title' && screen !== 'event' && !st.ending;
    root.innerHTML = body + (showNav ? viewNav() : '') + viewModal();

    if (screen === 'parish') {
      const tabs = document.getElementById('npcTabs');
      if (tabs) {
        tabs.scrollLeft = prevScroll;
        tabs.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  }

  function handle(a: string): void {
    if (!a) return;
    if (a === 'devSize') { smallMode = !smallMode; render(); return; }
    if (a.startsWith('devJump:')) {
      if (screen === 'title') { const sv = E.loadGame(); if (sv) st = sv; }
      screen = a.slice(8) as Screen; modal = null; render(); return;
    }
    if (a === 'goTitle') { persist(); screen = 'title'; modal = null; render(); return; }
    if (a === 'closeModal') { modal = null; resetArmed = false; render(); return; }
    if (a === 'openOrigin') { modal = 'origin'; sound.play('page'); render(); return; }
    if (a === 'openSettings') { modal = 'settings'; resetArmed = false; sound.play('page'); render(); return; }
    if (a === 'openCodex') { modal = 'codex'; sound.play('page'); render(); return; }
    if (a.startsWith('ctab:')) { codexTab = +a.slice(5); render(); return; }
    if (a.startsWith('pickOrigin:')) { originIdx = +a.slice(11); render(); return; }

    if (a === 'startOrigin') {
      const o = ORIGINS[originIdx];
      if (!o || o.locked) { showToast('该身份尚在编纂中。'); return; }
      st = E.fresh(); E.saveGame(st); modal = null; screen = 'home';
      sound.startAmbient(); sound.play('open');
      render(); showToast('账簿已启封。十季之内，守住白鹿。'); return;
    }
    if (a === 'loadSave') {
      const sv = E.loadGame();
      if (!sv) { showToast('尚无本地存档，请先开始游戏。'); return; }
      st = sv; modal = null; screen = st.ending ? 'settle' : st.activeEvent ? 'event' : 'home';
      sound.startAmbient(); sound.play('open');
      render(); showToast('已续读旧账。'); return;
    }
    if (a.startsWith('pref:')) {
      const [, k, v] = a.split(':');
      if (k === 'font') prefs.font = v as 'std' | 'lg';
      else if (k === 'motion') prefs.motion = !prefs.motion;
      else if (k === 'sound') { prefs.sound = !prefs.sound; sound.setEnabled(prefs.sound); }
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
      st = parsed; E.saveGame(st); modal = null; screen = st.ending ? 'settle' : 'home';
      render(); showToast('存档码导入成功。'); return;
    }
    if (a === 'clearSave') {
      if (!resetArmed) { resetArmed = true; render(); return; }
      E.clearSave(); resetArmed = false; modal = null; st = E.fresh(); screen = 'title';
      render(); showToast('本地存档已彻底清除。'); return;
    }
    if (a.startsWith('go:')) { screen = a.slice(3) as Screen; sound.play('page'); render(); return; }
    if (a.startsWith('npc:')) { npcIdx = +a.slice(4); render(); return; }
    if (a.startsWith('ltab:')) { ledgerTab = +a.slice(5); slotIdx = 0; render(); return; }
    if (a.startsWith('slot:')) {
      const i = +a.slice(5);
      if (ledgerTab === 0 && i >= st.maxSlots) { showToast('这一格尚在封存中。'); return; }
      slotIdx = i; render(); return;
    }
    if (a === 'rest') {
      if (E.rest(st)) { persist(); sound.play('page'); render(); showToast('理智 +10，烛火熄灭一盏。'); }
      return;
    }
    if (a.startsWith('visit:')) {
      const loc = a.slice(6) as LocKey;
      if (!E.visit(st, loc)) { showToast('此刻无事发生。'); return; }
      persist(); screen = 'event'; sound.play('door'); render(); return;
    }
    if (a === 'leaveEvent') {
      if (st.activeEvent?.crisis) return;
      st.activeEvent = null; screen = 'home'; persist(); render(); return;
    }
    if (a.startsWith('choose:')) {
      const res = E.resolveChoice(st, +a.slice(7));
      if (!res || 'error' in res) { showToast((res as { error?: string })?.error ?? '无法执行'); return; }
      persist();
      sound.play(res.rolled && !res.rolled.pass ? 'bad' : res.outcome.fx?.silver ? 'coin' : 'seal');
      lastOutcome = {
        title: res.node.title,
        seal: res.node.seal ?? 'hart',
        text: res.outcome.text,
        rolled: res.rolled,
        fxText: E.fmtFx(res.outcome.fx, res.outcome.npc)
      };
      modal = 'outcome'; screen = res.crash ? 'settle' : 'home'; render(); return;
    }
    if (a === 'closeOutcome') {
      modal = null; lastOutcome = null; if (st.ending) screen = 'settle'; render(); return;
    }
    if (a.startsWith('talk:')) {
      const p = NPCS[npcIdx];
      const res = E.interactNpc(st, p.id, a.slice(5) as 'gift' | 'gossip' | 'scheme');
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
      const res = E.useItem(st, slotIdx);
      if ('error' in res && res.error) { showToast(res.error); return; }
      persist(); sound.play('coin');
      if ('crash' in res && res.crash) screen = 'settle';
      render(); showToast((res as { msg: string }).msg); return;
    }
    if (a === 'advance') {
      if (st.ap > 0) { modal = 'confirmSettle'; render(); return; }
      handle('doAdvance'); return;
    }
    if (a === 'doAdvance') {
      modal = null;
      const res = E.advanceSeason(st);
      persist(); sound.play('bell');
      if (res.ending) { screen = 'settle'; render(); return; }
      if (res.crisis) { screen = 'event'; render(); showToast('换季急报送达账房。'); return; }
      screen = 'home'; render();
      const net = res.ledger?.net ?? 0;
      showToast(`新季开启，本季净结余 ${net >= 0 ? '+' : '−'}${Math.abs(net)} 银先令。`); return;
    }
    if (a === 'restartFromEnd') {
      E.clearSave(); st = E.fresh(); screen = 'title'; modal = null; render(); return;
    }
  }

  document.addEventListener('click', e => {
    const b = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('button[data-a]');
    if (!b || b.disabled) return;
    const a = b.dataset.a ?? '';
    const mutating = /^(choose:|talk:|proof:|useItem|rest|advance|doAdvance|startOrigin|clearSave)/.test(a);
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
