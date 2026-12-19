import type { StoryNode } from './schema';

/**
 * M1 完整内容扩展包（+18 个暗黑写实中世纪事件与 6 人多幕深线，使总节点达 55 个）
 */
export const M1_EXPANSION_NODES: StoryNode[] = [
  /* ===== 休伯特深线（2-3幕） ===== */
  {
    id: 'tav_hubert_debt', title: '磨坊债主与湿毯', loc: 'tavern', seal: 'scales', weight: 15, once: true, deep: 'hubert',
    req: { season: [2, 8], not: ['hubertExposed', 'hubertPoisoned', 'hubertBride'] },
    text: '休伯特满脸血污撞开白鹿大门——磨坊主的打手刚在泥沟里打掉他半颗门牙。他喘着粗气摸出皱巴巴的借据拍在柜台上：「嫂子，替我还五枚先令！不然磨坊主今晚就要连白鹿的酒桶一起砸了！」',
    choices: [
      { label: '替他垫五枚先令，条件是让他签一张私下弃权字据', cost: 5,
        ok: { fx: { pressure: -18 }, npc: { hubert: { aff: 10, sus: -8 } }, text: '他捂着流血的腮帮子胡乱画了押。钱拿去喂了磨坊主，而你的压迫度狠狠松了一大截。' } },
      { label: '反锁后厨冷笑：磨坊主砸的是你的骨头，关白鹿屁事',
        ok: { fx: { sanity: 3, pressure: -6 }, npc: { hubert: { aff: -12, sus: 10 } }, text: '他骂着最脏的粗口一瘸一拐逃进夜雨，三天没敢露面。' } },
      { label: '偷偷给追来的磨坊主打手塞两枚先令，指路休伯特藏身处', cost: 2,
        ok: { fx: { pressure: -15, infamy: 4 }, npc: { hubert: { aff: -20, sus: 15 } }, text: '当夜谷仓里传来杀猪般的惨叫。休伯特躺了半个月才下得了床。' } }
    ]
  },
  {
    id: 'mkt_hubert_bribe', title: '法警的价码', loc: 'market', seal: 'scales', weight: 16, once: true, deep: 'hubert',
    req: { season: [4, 9], not: ['hubertExposed', 'hubertPoisoned'] },
    text: '集市酒棚后，你撞见休伯特正把一袋银币塞进庄园法警的护腕里。法警狞笑着拍胸脯保证：「放心，终审那天老子把寡妇找的证人全拦在门外！」两人走后，法警醉醺醺掉了张收条在烂泥里。',
    choices: [
      { label: '俯身捡起沾泥的收贿凭条锁进暗格', req: { noProof: 'bailiff_bribe', slot: true },
        ok: { gain: ['proof:bailiff_bribe'], text: '纸上泥印和法警的画押清清楚楚。这下休伯特连公堂上的黑手也废了。' } },
      { label: '干脆花四枚先令买通法警反咬休伯特一口', cost: 4,
        ok: { fx: { pressure: -18, infamy: 3 }, text: '法警见钱眼开，立刻换了副嘴脸承诺「终审时谁出钱多就帮谁说话」。' } },
      { label: '记在心里，不打草惊蛇',
        ok: { fx: { sanity: -2 }, set: ['gossipEdge'], text: '你摸清了法警贪财怕死的底细，下回设局更有把握。' } }
    ]
  },

  /* ===== 马丁税吏深线（2-3幕） ===== */
  {
    id: 'mkt_martin_tally', title: '刻痕木筹的死穴', loc: 'market', seal: 'scales', weight: 14, once: true, deep: 'martin',
    req: { season: [2, 8], not: ['martinLeashed'] },
    text: '马丁手下那个瘦得像干柴的记账学徒躲在货车后拉住你的裙角：他挨了马丁一顿毒打，愿意拿三枚银先令卖给你一对劈开的榛木税筹——一扇交官府，一扇留马丁手里，上面的刻痕差着整整十二先令。',
    choices: [
      { label: '花三枚先令买下假木筹', cost: 3, req: { noProof: 'double_tax', slot: true },
        ok: { gain: ['proof:double_tax'], text: '两半木筹拼在一起，多刻出来的那几刀白碴刺眼得很。马丁的命门就在你手里了。' } },
      { label: '顺手多给学徒两枚先令，叫他继续替你盯死税房', cost: 2,
        ok: { fx: { silver: 4 }, npc: { martin: { sus: 6 } }, text: '学徒报复心极重，把税房接下来两季的查税日期全透给了你，你提前藏酒省下四枚先令。' } },
      { label: '把学徒告密的事转手卖给马丁换免税人情',
        ok: { fx: { infamy: 4, sanity: -5 }, npc: { martin: { aff: 15, sus: -10 } }, text: '第二天学徒被打断了一根手指撵出税房。马丁拍着你的肩膀大笑：「好女人，懂事！」' } }
    ]
  },
  {
    id: 'tav_martin_feast', title: '税吏的私宴', loc: 'tavern', seal: 'moon', weight: 18, once: true, deep: 'martin',
    req: { season: [3, 9], min: { 'martin.aff': 45 } },
    text: '马丁包下白鹿整层楼上，宴请两位从郡城来的教区督察。肉香与劣质葡萄酒气冲天，三个肥头大耳的男人已经喝红了眼。马丁敞开领口把你拉进包厢：「玛格丽特，今晚把两位大人伺候舒坦了，你下半年的酒税老子全包！」',
    choices: [
      { label: '端起最烈的麦酒陪笑灌酒，趁机听清他们的贪墨黑账', check: { stat: 'sanity', dc: 52 },
        ok: { fx: { silver: 6, dignity: -4 }, npc: { martin: { aff: 8 } }, set: ['gossipEdge'], text: '你躲开几双咸猪手，硬是把两个督察灌得吐了满地，白赚六枚先令酒钱还套出了一堆肮脏勾当。' },
        fail: { fx: { sanity: -10, dignity: -6, silver: 3 }, npc: { martin: { aff: 6 } }, text: '督察借酒撒疯扯裂了你的袖口，你忍着屈辱挣脱下楼，手心里只攥着三枚打赏铜银。' } },
      { label: '在他们酒壶里掺入少量泻药草根',
        ok: { fx: { infamy: 3, sanity: 4 }, npc: { martin: { aff: -8, sus: 8 } }, text: '不到半个时辰，三个大人捂着肚子抢着冲向后院污渠，体面扫地。你在柜台后笑出了声。' } },
      { label: '冷着脸把酒壶墩在桌上：白鹿只卖酒，不卖人',
        ok: { fx: { dignity: 5 }, npc: { martin: { aff: -10, sus: 8 } }, text: '屋里气氛瞬间僵冷。马丁骂了声「扫兴」，摔下两枚酒钱草草散场。' } }
    ]
  },

  /* ===== 伊内丝深线（2-3幕） ===== */
  {
    id: 'tav_ines_past', title: '烙铁疤痕与逃奴赏金', loc: 'tavern', seal: 'moon', weight: 16, once: true, deep: 'ines',
    req: { season: [2, 8], not: ['inesGone'] },
    text: '两个牵着猎犬的邻郡捕奴恶汉闯进白鹿，把一张画着女子侧脸的悬赏羊皮纸拍在柜台上：「逃跑的农奴贱婢，左肩有烙印，交人赏六枚先令！」伊内丝端着木盘僵在楼梯口，脸色惨白——她衣领滑落半寸，左肩赫然露出一块焦黑烙痕。',
    choices: [
      { label: '面不改色花三枚先令打发恶汉：白鹿没见过这人', cost: 3,
        ok: { npc: { ines: { aff: 22, sus: -20 } }, set: ['inesSaved'], text: '恶汉收钱骂骂咧咧走了。打烊后伊内丝死死抱住你的腰哭了一声，又迅速擦干眼泪：「夫人，从今往后我的命归您。」' } },
      { label: '当场指认她领走六枚先令悬赏',
        ok: { fx: { silver: 6, infamy: 6, sanity: -10 }, npc: { ines: { aff: -60 } }, set: ['inesGone'], text: '恶汉拿铁链套住伊内丝的脖子拖出门。她没求饶，只死死盯着你吐出一句诅咒：「愿休伯特把你吃得骨头都不剩。」' } },
      { label: '趁恶汉喝醉，和伊内丝联手敲晕他们扒光盘缠扔出村', check: { stat: 'sanity', dc: 50 },
        ok: { fx: { silver: 5, infamy: 5 }, npc: { ines: { aff: 18, sus: -15 } }, set: ['inesSaved'], text: '伊内丝抡起橡木酒槌比你更狠。两人扒出五枚银先令，把两个昏死恶汉拖上过路粪车送出十里地。' },
        fail: { fx: { silver: -4, sanity: -6 }, npc: { ines: { aff: 10 } }, text: '恶汉反应极快拔出短棍，你被迫掏出四枚先令封口才保住伊内丝没被拖走。' } }
    ]
  },
  {
    id: 'aly_ines_pact', title: '双姝暗账', loc: 'alley', seal: 'rose', weight: 32, once: true, deep: 'ines',
    req: { min: { 'ines.aff': 75 }, flags: ['inesPartner'], not: ['inesGone'] },
    text: '深秋雨夜，伊内丝锁死后院木门，把一册抄满河谷权贵脏事的黑皮小本摊在油灯下。「夫人，休伯特、马丁、骑士老爷——他们全以为女人只能靠裤裆活命。」她眼里烧着野火，「终审过了，咱们把白鹿做成全郡最大的地下情报窟，利润对半分，您坐东家，我跑暗线。」',
    choices: [
      { label: '把小刀推过桌面，听她细说分工与誓约',
        ok: { next: 'aly_ines_pact_2', text: '伊内丝没有犹豫，拿起小刀在油灯火苗上炙了炙。' } },
      { label: '拍拍她的手：先活过终审再谈天下',
        ok: { fx: { sanity: 4 }, npc: { ines: { aff: 6 } }, text: '她笑了笑收起黑皮本：「好，先拿六十枚银先令砸烂休伯特的狗头。」' } }
    ]
  },
  {
    id: 'aly_ines_pact_2', title: '双姝暗账 · 血印', loc: 'alley', seal: 'rose', beat: true, once: true,
    text: '「账簿归您，暗哨归我，」伊内丝利落地在指腹划出一道细口，把血珠按在黑皮册扉页，「往后谁敢动白鹿一根指头，咱们就把他家里的腌臜事贴满教堂大门。夫人，您敢不敢跟我把圣裘德河谷翻过来？」',
    choices: [
      { label: '割破指尖并排按印，结下生死暗盟',
        ok: { fx: { sanity: 8, infamy: 4 }, npc: { ines: { aff: 15 } }, set: ['inesPact'], text: '两道淡红血印并排落在暗账扉页。你们喝干了一整壶黑麦烈酒，窗外风雨仿佛再也吹不进白鹿。' } },
      { label: '只按墨印不沾血：做买卖可以，命各自留着',
        ok: { fx: { sanity: 4, dignity: 2 }, npc: { ines: { aff: 6 } }, text: '伊内丝挑眉一笑：「到底还是夫人算得精。」她仍把账本交给了你。' } }
    ]
  },

  /* ===== 托马斯神父深线（2-3幕） ===== */
  {
    id: 'chu_thomas_flagellants', title: '鞭笞者进村', loc: 'church', seal: 'chalice', weight: 14, once: true, deep: 'thomas',
    req: { season: [2, 8], not: ['thomasFallen'] },
    text: '一队光着上身、背脊血肉模糊的苦行鞭笞者高唱末日圣歌闯进圣裘德河谷。带头的狂热布道者拿带铁钩的皮鞭抽得自己鲜血四溅，指着教堂和白鹿怒吼：「瘟疫是天主降罚！惩罚贪婪淫乱的神父与卖酒勾魂的寡妇！」围观农夫红了眼蠢蠢欲动。',
    choices: [
      { label: '花三枚先令请托马斯当众分发黑面包安抚暴民', cost: 3,
        ok: { fx: { dignity: 6, infamy: -6 }, npc: { thomas: { aff: 10 } }, text: '饿极的农夫抢着面包散开了，鞭笞者骂了几句悻悻离村。托马斯劫后余生般向你致谢。' } },
      { label: '混在人群里高喊：圣坛银圣杯都不见了，先查查神父！',
        ok: { fx: { infamy: -4 }, npc: { thomas: { aff: -25, sus: 25 } }, text: '狂热人群瞬间涌向圣器室，托马斯吓得反锁钟楼躲到半夜，对你恨之入骨。' } },
      { label: '趁混乱潜入教堂后院，顺手摸走传唤吏落下的文书包', req: { noProof: 'summoner_writ', slot: true }, check: { stat: 'sanity', dc: 48 }, riskHint: '失手将遭鞭笞者抽打并损体面',
        ok: { gain: ['proof:summoner_writ'], fx: { infamy: 2 }, text: '包里竟然夹着一张盖好红印的空白拉丁传票——教会勒索良民的脏工具。' },
        fail: { fx: { dignity: -5, sanity: -4 }, text: '一个鞭笞者认出你，甩手一鞭抽破了你的斗篷，你狼狈逃回酒馆。' } }
    ]
  },
  {
    id: 'chu_thomas_vow', title: '破戒之夜', loc: 'church', seal: 'chalice', weight: 32, once: true, deep: 'thomas',
    req: { min: { 'thomas.aff': 72 }, not: ['thomasFallen'] },
    text: '子夜礼拜堂，托马斯脱下沉重的黑色法衣扔在冰冷石阶上，脸色病态潮红。他手里攥着圣裘德教区的红蜡总印：「只要我把白鹿的地产归属重新抄进教区总册，休伯特的传票就是废纸。玛格丽特，我为你背叛了天主——今夜别再把我推开。」',
    choices: [
      { label: '步步逼近圣坛，先看他如何落印',
        ok: { next: 'chu_thomas_vow_2', text: '他浑身发抖地摊开厚重的教区总册，红蜡在烛火上融成滴落的血珠。' } },
      { label: '冷声提醒他：拿印来换，别拿神父的痴心来压我',
        ok: { fx: { dignity: 4, pressure: -8 }, npc: { thomas: { aff: -8, sus: 10 } }, text: '他眼里闪过绝望的羞辱，仍颤抖着盖了半份副印才仓皇逃进侧门。' } }
    ]
  },
  {
    id: 'chu_thomas_vow_2', title: '破戒之夜 · 烛灭', loc: 'church', seal: 'chalice', beat: true, once: true,
    text: '鲜红滚烫的教区总印落在了你的名字旁，羊皮纸发出微焦的气息。托马斯扔下印章，颤抖冰凉的十指捧住你的脸颊，像溺水之人抓住最后一根浮木：「我把灵魂押给你了……现在，熄灯。」',
    choices: [
      { label: '吹灭祭坛最后一支蜡烛，接下这段禁忌羁绊',
        ok: { fx: { pressure: -22, infamy: 6, sanity: 5 }, npc: { thomas: { aff: 15 } }, set: ['thomasPact', 'thomasWitness', 'thomasBond'], text: '黑暗吞没了十字架。次日清晨，教区总册上你的名字旁留着一枚不可撤销的司铎红印。' } },
      { label: '收起盖好印的证明转身就走，留他在冷石阶上发抖',
        ok: { fx: { pressure: -15, dignity: 3 }, npc: { thomas: { aff: -12, sus: 15 } }, set: ['thomasWitness'], text: '你吹灭蜡烛只是为了掩盖脚步声。门合上时，黑暗里传来压抑的呜咽。' } }
    ]
  },

  /* ===== 罗兰爵士深线（2-3幕） ===== */
  {
    id: 'mkt_roland_chevauchee', title: '法国战利品', loc: 'market', seal: 'hart', weight: 15, once: true, deep: 'roland',
    req: { season: [2, 8], not: ['rolandEnemy'] },
    text: '罗兰在马厩暗影里掀开一只油布包：一只刻着法王百合徽章、沾着干涸黑血的纯银圣爵，还有一件撕裂领口的法国贵妇蓝绸裙。「在法国乡下修道院顺手拿的，」他漫不经心擦着剑刃，「替我经白鹿的黑商脱手，你抽三成。」',
    choices: [
      { label: '替他暗中销赃，赚取丰厚回扣',
        ok: { fx: { silver: 7, infamy: 5 }, npc: { roland: { aff: 10 } }, text: '河岸黑商连夜收走脏银，罗兰痛快分给你七枚银先令，眼神越发炙热。' } },
      { label: '私下截留染血圣爵作为反制罗兰的把柄', req: { noProof: 'looted_silver', slot: true }, check: { stat: 'sanity', dc: 55 }, riskHint: '失手将彻底激怒罗兰',
        ok: { gain: ['proof:looted_silver'], npc: { roland: { sus: 12 } }, text: '你谎称买家压价拖延，暗中把染血圣爵藏进地窖——这可是够上教会法庭的铁证。' },
        fail: { fx: { sanity: -6 }, npc: { roland: { aff: -15, sus: 18 } }, text: '罗兰一眼看穿你的小算盘，铁手套掐住你的下巴冷笑：「小寡妇，别在狼嘴里偷肉。」' } },
      { label: '摇头拒接染血的死人财',
        ok: { fx: { dignity: 3 }, npc: { roland: { aff: -4 } }, text: '他合上油布包冷嗤一声：「装什么清白，这河谷哪枚银币没沾过血？」' } }
    ]
  },
  {
    id: 'tav_roland_duel', title: '骑士的清算', loc: 'tavern', seal: 'hart', weight: 28, once: true, deep: 'roland',
    req: { season: [5, 9], min: { 'roland.aff': 55 }, not: ['rolandEnemy', 'hubertPoisoned', 'hubertExposed'] },
    text: '深冬寒夜，罗兰把沾雪的长剑横拍在柜台上。「休伯特今晚在磨坊喝得像死猪，回村必过河岸独木桥。」他盯着你，语气平淡得像谈宰杀一头肥羊，「你只要点一下头，明天河里就会多一具淹死的醉鬼——代价是终审后白鹿门口挂我的旗。」',
    choices: [
      { label: '替他倒满一壶烈酒，问清他的条件',
        ok: { next: 'tav_roland_duel_2', text: '罗兰一口灌下烈酒，铁手套重重按在你手背上。' } },
      { label: '按住他的剑鞘：我要在公堂上亲手撕碎他，不要暗杀',
        ok: { fx: { dignity: 5, pressure: -10 }, npc: { roland: { aff: 6 } }, text: '罗兰眯眼笑了一声收剑入鞘：「够种。终审那天我亲自去替你压阵。」' } }
    ]
  },
  {
    id: 'tav_roland_duel_2', title: '骑士的清算 · 独木桥', loc: 'tavern', seal: 'hart', beat: true, once: true,
    text: '「很简单，」罗兰俯身靠近，雪气混着铁锈味扑面而来，「白鹿归你管，银账你留七成，领主那头我挡着。但从此以后，我是白鹿和你的唯一庇护人——休伯特那蠢猪，今晚就让他喂鱼。」',
    choices: [
      { label: '轻轻点头，默许独木桥上的「意外」',
        ok: { fx: { pressure: -50, infamy: 8, sanity: -12 }, npc: { roland: { aff: 18 } }, set: ['rolandBetrothed', 'rolandPatron', 'hubertPoisoned'], text: '次日拂晓，河滩芦苇里捞起休伯特浮肿发青的尸体。全村都说他贪杯跌河，只有你看见罗兰马鞍上擦不净的泥印。' } },
      { label: '抽回手：不要他的命，只要你终审当天替我站台',
        ok: { fx: { pressure: -18, dignity: 2 }, npc: { roland: { aff: 10 } }, set: ['rolandBetrothed', 'rolandPatron'], text: '罗兰大笑起身：「仁慈的寡妇。记住你今晚应下的铁手套。」' } }
    ]
  },

  /* ===== 维拉婆婆深线（2-3幕） ===== */
  {
    id: 'aly_vera_ergot', title: '麦角毒面包', loc: 'alley', seal: 'rose', weight: 14, once: true, deep: 'vera',
    req: { season: [2, 8], not: ['veraGone'] },
    text: '连绵阴雨泡坏了酒窖半袋黑麦，麦粒上长满紫黑色毒麦角——农夫误食会患上「圣安东尼之火」，四肢溃烂发疯。维拉婆婆闻着味找上门，独眼发亮：「别倒粪坑！黑麦角提炼的致幻酊，郡城那些腻味了酒色的贵族老爷花大钱抢着买！」',
    choices: [
      { label: '请维拉提炼黑麦角酊剂留作暴利买卖', cost: 2, veraPrice: true,
        ok: { gain: ['item:ergot_tincture'], fx: { infamy: 3 }, npc: { vera: { aff: 10 } }, text: '三日后她递给你一只紫黑色小琉璃瓶：「一滴见鬼神，三滴送西天，卖给阔佬最赚钱。」' } },
      { label: '把发霉毒麦直接贱卖给维拉换现银',
        ok: { fx: { silver: 5, infamy: 4 }, npc: { vera: { aff: 8 } }, text: '她痛快掏出五枚先令扛走毒麦。至于这些黑麦最后进了谁的肚子，你没敢问。' } },
      { label: '当场烧成灰埋进土坑，绝不祸害街坊',
        ok: { fx: { dignity: 4, sanity: 3 }, npc: { vera: { aff: -6 } }, text: '焦烟弥漫后院。维拉吐了口痰骂你「假善人」，扭头走了。' } }
    ]
  },
  {
    id: 'aly_vera_heir', title: '后巷暗窖与毒药秘方', loc: 'alley', seal: 'rose', weight: 30, once: true, deep: 'vera',
    req: { min: { 'vera.aff': 70 }, not: ['veraGone'] },
    text: '维拉掀开灶台下的地窖活门，底下摆满贴着拉丁草药名的陶罐：催产、落胎、致聋、断肠。「老婆子活不过几个冬天了，」她把一串锈钥匙拍进你手里，「这河谷表面归领主和教会管，夜里生生死死其实归这口地窖管。丫头，接不接？」',
    choices: [
      { label: '收下暗窖钥匙，接管后巷草药与秘药网络',
        ok: { gain: ['slot'], fx: { infamy: 5 }, npc: { vera: { aff: 15 } }, set: ['veraPartner', 'veraDiscount'], text: '多出一格绝密暗格，每季稳收黑药分成。你在圣裘德河谷彻底站稳了暗处半边天。' } },
      { label: '只抄下几张安神与解毒方子，婉拒毒药生意',
        ok: { fx: { sanity: 10, dignity: 3 }, npc: { vera: { aff: 5 } }, text: '维拉冷哼一声没再强求，临别塞给你两包上好安神干草。' } }
    ]
  },

  /* ===== 新增 6 个 1362 真实乱象与人心冷暖事件 ===== */
  {
    id: 'tav_empty_benches', title: '冷清的长凳', loc: 'tavern', seal: 'moon', weight: 14, once: true,
    req: { season: [2, 9] },
    text: '傍晚点起松脂火把，往日挤满长凳的老熟客却只来了零星三个。端木碗的补鞋匠低着头不敢看你，临走才压低嗓音透了底：「夫人，休伯特和税房都在放风，说谁常来白鹿喝酒，今冬收税就先拿谁开刀……大家都是糊口度日，实在担不起这份晦气。」炉火烧得旺，满厅却冷得像停尸房。',
    choices: [
      { label: '咬牙降价半便士并免费送热麦汤，硬把老熟客拉回门里', cost: 3,
        ok: { fx: { dignity: 6, heart: 6, sanity: 4 }, set: ['seekWitness'], text: '热汤香气飘过半条街，几个挨冻的工匠终究推门坐回了长凳。钱箱薄了些，炉火旁好歹又有了人声。' } },
      { label: '冷着脸熄掉半排松脂火把：怕沾晦气的，今后也别登白鹿的门',
        ok: { fx: { poise: 8, sanity: -6, heart: -4, silver: -2 }, text: '你独自擦亮一整排空锡杯，听见门外风吹着白鹿木招牌吱呀作响。原来孤直的代价，不只是没钱，而是连一句闲话都没人敢陪你讲。' } },
      { label: '换上体面衣裙亲自去集市拉拢过路行商与庄园管事填满雅间', check: { stat: 'dignity', dc: 55 },
        ok: { fx: { silver: 6, dignity: 4 }, text: '既然乡邻胆小怕事，便赚过路客与体面人的足银。当晚两桌外乡毛纺商填满了厅堂。' },
        fail: { fx: { dignity: -5, sanity: -4 }, text: '外乡商人听完街坊风言风语连连摆手，你的热脸贴了一鼻子冷灰。' } }
    ]
  },
  {
    id: 'tav_brawl_corpse', title: '楼梯口的断颈醉汉', loc: 'tavern', seal: 'moon', weight: 12, once: true,
    req: { season: [3, 9] },
    text: '楼上掷骰子耍赖引发血斗，一名羊毛剪工被醉酒雇佣兵一脚踹下木梯，脑袋诡异地扭向背后断了气！雇佣兵吓醒酒连夜跳窗逃窜。按庄园法，酒馆出命案不仅要被查封，店主还得赔一笔天价「血偿金」。',
    choices: [
      { label: '趁四下无人，和伊内丝把尸体拖到河岸假装醉酒落水', check: { stat: 'sanity', dc: 52 },
        ok: { fx: { infamy: 5, sanity: -6 }, text: '冷雨冲刷掉楼梯血迹。次日河岸发现浮尸，法警草草按醉酒溺亡结案，白鹿逃过一劫。' },
        fail: { fx: { silver: -6, infamy: 8, dignity: -5 }, text: '半路撞见巡夜守更人，你被迫塞出六枚先令封口才没被锁进大牢。' } },
      { label: '如实报官并交五枚先令打点法警免封铺', cost: 5,
        ok: { fx: { dignity: 3 }, text: '法警收了银子只把案子记在逃跑佣兵头上，白鹿照常开门营业。' } },
      { label: '先搜光死人怀里的钱袋再连夜报官',
        ok: { fx: { silver: 4, infamy: 6, sanity: -5 }, text: '死人腰包里摸出四枚沾血先令，法警来收尸时只骂凶手连死人财都抢。' } }
    ]
  },
  {
    id: 'chu_charnel_house', title: '骸骨窖的金牙', loc: 'church', seal: 'chalice', weight: 11, once: true,
    req: { season: [2, 8] },
    text: '墓地爆满，教堂掘墓人正把老坟枯骨起出来堆进阴森的骸骨窖，腾地方给新死的瘟疫亡魂。掘墓人鬼鬼祟祟捧出一把从头骨上撬下来的旧银扣与镶金假牙：「夫人，教会不让私藏，您给两先令收走，转手卖给熔金匠能翻三倍！」',
    choices: [
      { label: '花两枚先令买下这批死人财转手熔卖', cost: 2,
        ok: { fx: { silver: 6, infamy: 6, sanity: -5 }, text: '净赚四枚先令。熔金炉冒出刺鼻焦臭时，你觉得自己和秃鹫没什么两样。' } },
      { label: '严厉斥责掘墓人亵渎亡魂，逼他放回骸骨窖',
        ok: { fx: { dignity: 5, sanity: 3 }, text: '掘墓人吓得缩了脖子。路过的老修女看见这一幕，逢人便夸你心存敬畏。' } },
      { label: '把掘墓人盗尸的事捅给托马斯神父换个人情',
        ok: { fx: { dignity: 2 }, npc: { thomas: { aff: 8 } }, text: '托马斯当场没收了银扣——至于最后进了教堂捐箱还是进了当铺，天知地知。' } }
    ]
  },
  {
    id: 'aly_leper_bell', title: '麻风摇铃人的遗书', loc: 'alley', seal: 'rose', weight: 11, once: true,
    req: { season: [1, 8] },
    text: '后院雨桶旁传来清脆刺耳的木梆声——那是被驱逐出村的麻风病人警示路人避让的响板。浑身裹满渗脓破布的麻风汉子哑声乞求一碗热麦酒，用缠布的断指递出一封在路沟里捡到的红蜡密信：「听说是主教传唤吏掉的。」',
    choices: [
      { label: '端给他一大碗热酒和半块黑面包，接过密信', req: { noProof: 'summoner_writ', slot: true },
        ok: { gain: ['proof:summoner_writ'], fx: { dignity: 3, sanity: -3 }, text: '他捧着热碗泣不成声，连夜消失在雾里。拆开蜡封，竟是一张空白拉丁勒索传票。' } },
      { label: '隔空丢给他两枚铜板叫他滚远点别染病给酒馆',
        ok: { fx: { sanity: 2 }, text: '木梆声渐渐远去。在这刚经历黑死病的年月，同情心往往比瘟疫更致命。' } },
      { label: '直接把密信卖给路过的行脚商换现钱',
        ok: { fx: { silver: 5, infamy: 3 }, text: '行脚商看清封蜡立刻拍出五枚先令买走，笑称这东西到郡城能敲一笔大竹杠。' } }
    ]
  },
  {
    id: 'mkt_famine_bread', title: '锯末面包与饥民暴动', loc: 'market', seal: 'scales', weight: 13, once: true,
    req: { season: [3, 9] },
    text: '寒潮减产，面包师往黑麦粉里掺了一半木屑和白垩土。饿红眼的几十个佃农砸烂了面包摊，举着草叉和木棒冲上集市嘶吼。有人看见白鹿的酒车，眼神立刻转向了你。',
    choices: [
      { label: '立刻舀出两桶廉价麦酒免费分喝，顺势高喊「休伯特囤着全磨坊的面粉！」',
        ok: { fx: { pressure: -16, infamy: 5, silver: -1 }, npc: { hubert: { aff: -18, sus: 15 } }, text: '饥民灌下烈酒怒火直冲休伯特家院门，砸烂了他半堵墙。你花一先令酒钱，借刀拆了仇家半条命。' } },
      { label: '趁粮荒高价兜售酒馆囤积的麦芽与陈酿',
        ok: { fx: { silver: 7, infamy: 7, dignity: -5 }, text: '绝望的城里商贾掏出七枚银先令抢光库存。饥民们在泥地里朝你破口大骂「吸血寡妇」。' } },
      { label: '把白鹿囤的余粮平价分卖给老街坊',
        ok: { fx: { silver: 2, dignity: 7, infamy: -4 }, text: '赚得不多，但十几个老街坊记住这份救命饭，逢人便替白鹿说好话。' } }
    ]
  },
  {
    id: 'chu_summoner_extort', title: '主教传唤吏的敲诈', loc: 'church', seal: 'chalice', weight: 13, once: true,
    req: { season: [4, 9] },
    text: '满脸酒糟鼻与疥疮的主教传唤吏晃着铜铃堵在教堂门口，像秃鹫盯上腐肉般冲你咧嘴：「玛格丽特寡妇，有人密告你私通、放高利贷、周日不守安息日。塞五枚先令『撤诉费』，这张拉丁传票老子当场撕了；不给，下周穿白衣游街！」',
    choices: [
      { label: '花五枚先令买平安，咽下这口恶气', cost: 5,
        ok: { fx: { infamy: -6, sanity: -4 }, text: '他舔着银币得意洋洋走了。教会法庭的勒索，比强盗还理直气壮。' } },
      { label: '亮出空白传票或托马斯神父的把柄反呛他敲诈勒索', req: { proofAny: ['summoner_writ', 'pawned_chalice', 'fake_indulgence'] },
        ok: { fx: { dignity: 6, infamy: -8 }, text: '传唤吏见你手里竟捏着教会的脏底，顿时变了脸色，骂骂咧咧收起传票夹着尾巴滚了。' } },
      { label: '当众撕烂假传票，请全村街坊评理', check: { stat: 'dignity', dc: 58 },
        ok: { fx: { dignity: 7, infamy: -5 }, text: '街坊们早恨透了敲诈勒索的传唤吏，众人齐声起哄把他轰出了教区。' },
        fail: { fx: { infamy: 12, dignity: -6 }, text: '传唤吏反手给你扣上「暴力抗拒圣教会」的大帽，你的恶名一夜暴涨。' } }
    ]
  }
];
