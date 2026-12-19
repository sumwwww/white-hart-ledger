import type { StoryNode } from './schema';

/**
 * v3.1 扩展事件库（彻底去重 + 严密季节/衣冠/退场校验 + 历史语言精修）：
 * - 城外疫坑（slum）：泥沟分尸马、剥尸贩靴子、绞刑架狂欢、红漆十字封门、冻僵诗人、城外逃奴、假圣水、收婴产婆、雪夜剧场入口
 * - 黑崖庄园（manor）：烤孔雀与狗盆残羹、禁奢令（严格要求衣冠>=呢绒体面）、猎犬赔命契、男爵夫人毒药、马厩丑闻、夜宴剧场入口、比武外盘
 * - 主教行宫与银坊（palace）：纯金圣骨匣、伦巴第砍头息与催债、修院波尔多账外酒、拍卖剧场入口、赎罪价目表、抄写僧禁书
 * - 底层新增现实/成人/情感事件：体面求婚与夫权婚契（全新！）、醉汉抵妻、楼上贵公子丑闻、寒夜拆墓地十字架、假朝圣悍匪、三场剧场入口
 */
export const STORY_NODES_V3: StoryNode[] = [
  /* ===================== 一、城外疫坑与流民棚（slum） ===================== */
  {
    id: 'slum_dying_charger', title: '泥沟分尸马', loc: 'slum', seal: 'prism', weight: 14, once: true,
    text: '黑崖庄园一匹高大的战马在城外泥道失蹄折断前腿。随行骑士连看都没多看，卸下镶银马鞍便策马扬长而去。转眼间，二十几个饿得颧骨凸出的流民提着生锈菜刀与木棒扑了上去——马还没断气，温热的马血溅满冻泥，有人为了一块带毛的马腿肉互相咬破了喉咙。',
    choices: [
      {
        label: '花两枚银先令向最强壮的流民买下两整条好马腿，拉回后厨卤炖售卖',
        cost: 2, riskHint: '以低价收肉转卖获利 · 心肠渐硬',
        ok: { text: '你踩着泥血挑了两块最厚的马肉裹进麻布。当晚白鹿的浓香料炖肉汤卖了个精光，收回八枚足银——酒客谁也没问这肉是哪匹畜生身上割的。', fx: { silver: 8, heart: -6, infamy: 3 }, set: ['cheapGrain'], chronicle: '城外泥道上流民争食贵族弃马，你趁机买下两条好马腿炖汤售卖，净落六枚银先令。' }
      },
      {
        label: '掏出两枚银先令雇流民把马肉分给老弱妇孺，自己分文不取',
        cost: 2, riskHint: '耗银行善 · 良知与体面大升 · 易染疫坑寒气',
        ok: { text: '你挥刀威慑住最横的几个饿汉，亲手把肉块分进哭嚎孩童的破陶碗里。流民棚几个头目记住你是个肯给穷人留口气的女主人。', fx: { heart: 14, dignity: 5, sanity: 5, health: -4 }, trait: ['mercy_wound'], chronicle: '城外分食弃马的乱局里，你出钱压住争抢，替老弱流民留下一口活命热肉。' }
      },
      {
        label: '暗中拾起骑士慌忙间落进泥沟的一只银马刺，带回暗巷销赃',
        check: { stat: 'dignity', dc: 50 }, riskHint: '体面检定 · 顺走贵族遗物换银',
        ok: { text: '你借着人群遮挡把镀金银马刺揣进袖中，转手卖给行脚铁匠换回七枚足银。', fx: { silver: 7, heart: -4, infamy: 3 } },
        fail: { text: '骑士折返寻物时撞见你满手泥泞，一马鞭抽在你肩背上骂你贱民偷窃。', fx: { health: -10, dignity: -4 } }
      }
    ]
  },
  {
    id: 'slum_corpse_shoes', title: '剥尸贩的靴子', loc: 'slum', seal: 'prism', weight: 13, once: true,
    text: '疫坑边缘的冻土没埋深，昨晚冻毙的商队脚夫露出一双崭新的牛皮长靴。两个烂牙的剥尸贩正拿生锈短刀割他冻硬的脚踝，见你走近，嬉皮笑脸举起靴子和一枚沾满泥垢的银胸针：「夫人，这死鬼穿着好料子呢，三先令全拿去？」',
    choices: [
      {
        label: '花三枚银先令买下脏物，洗净后转手卖进集市',
        cost: 3, riskHint: '发死人财 · 转卖得九枚足银 · 染疫与良知代价',
        ok: { text: '你在酒窖拿烈酒泡去胸针上的尸水，次日卖给过路马商换回九枚足银。只是那晚夜咳总带着一股散不去的土腥味。', fx: { silver: 9, heart: -10, infamy: 4, health: -7, sanity: -4 }, trait: ['plague_scar'] }
      },
      {
        label: '冷眼喝止，花一枚银先令雇流民替死人多覆三锹冻土',
        cost: 1, riskHint: '耗一枚银先令 · 守住底线与心神',
        ok: { text: '剥尸贩骂骂咧咧吐了口浓痰溜走。你亲手盖上冻土，夜里总算少听见几声鬼叫。', fx: { heart: 10, sanity: 6, dignity: 3 } }
      },
      {
        label: '拿这群剥尸贩当眼线，打听马丁当年在疫坑摸过什么死人财',
        check: { stat: 'infamy', dc: 28 }, riskHint: '恶名检定 · 套取马丁疫坑把柄',
        ok: { text: '剥尸贩嘿嘿直笑，把当年亲眼见马丁掰断商贾手指撸金戒的事全盘托出，还交出一枚掉落的证物。', fx: { heart: -4 }, gain: ['proof:corpse_ring'] },
        fail: { text: '这帮饿鬼见你不好糊弄，转头钻进浓雾里，只留下一地腐臭。', fx: { sanity: -3 } }
      }
    ]
  },
  {
    id: 'slum_gibbet_carnival', title: '绞刑架下的狂欢', loc: 'slum', seal: 'scales', weight: 12, once: true,
    text: '庄园绞死了一名偷领主野兔的农奴。黑崖庄园的年轻侍从们骑着高头大马扔下几把发绿的铜便士看流民抢成一团，嘴里嚼着蜜饯大笑。绞索底下，死者的寡妻抱着刚断奶的婴孩木然站着，眼眶干得流不出一滴泪。',
    choices: [
      {
        label: '混进人群趁贵族侍从仰头大笑，割断他马鞍袋绳顺走赏金',
        check: { stat: 'infamy', dc: 35 }, riskHint: '恶名检定 · 刀口窃银，失手恐遭鞭打',
        ok: { text: '你手指比惯偷还稳，一刀挑开皮扣顺走七枚银先令。那群老爷骑回石堡都没察觉少了酒钱。', fx: { silver: 7, infamy: 5, sanity: 3 } },
        fail: { text: '侍从一马鞭抽在你肩上，皮开肉绽，满场流民只顾抢铜板，无一人敢伸手拦。', fx: { health: -14, dignity: -6 } }
      },
      {
        label: '把绞死者的寡妻领回白鹿后厨帮工，供母子一口热汤',
        cost: 2, riskHint: '耗两枚银先令 · 良知与酒馆名声大升',
        ok: { text: '那女人伏在泥地里吻了吻你的靴尖，进后厨干活比两个长工还拼命。酒客私下议论，白鹿的女主人比教区神父更配穿圣袍。', fx: { heart: 14, dignity: 6, sanity: 5 }, set: ['seekWitness'] }
      },
      {
        label: '趁她绝望，花两枚银先令买断她亡夫留下的全套木匠刨锯',
        cost: 2, riskHint: '趁火打劫 · 低收高卖净赚四枚银先令',
        ok: { text: '两枚银先令买断了这家最后能糊口的家什，转手卖给修道院木匠收进六枚。她眼神空洞，连看都没多看你一眼。', fx: { silver: 6, heart: -10, infamy: 3 } }
      }
    ]
  },
  {
    id: 'slum_red_cross', title: '红漆十字封门桩', loc: 'slum', seal: 'prism', weight: 12, once: true,
    text: '流民棚尽头一间土屋门上昨夜被人刷了鲜红的瘟疫十字，门外钉死木板不准活人踏出。屋里传出一名少女拼命拍门的哭喊：「我没长黑斑！我只是风寒发热！里头死的是我哥，求求你们放我出去！」',
    choices: [
      {
        label: '半夜撬开木板放她逃生，甘冒染疫与触怒教区的死险',
        riskHint: '极高体魄风险 · 良知大升 · 得疫坑死忠暗线',
        ok: { text: '你替她擦干冷汗，摸过她腋下并无肿块。她发誓一辈子替你跑腿盯梢。只是土屋里的尸气呛得你连咳三日。', fx: { heart: 16, health: -10, dignity: 4, sanity: 5 }, trait: ['slum_patron'], chronicle: '你顶着瘟疫封门令撬开红十字木屋，救出一名险些被活活封死的少女。' }
      },
      {
        label: '冷血走开，顺手提醒守门民兵加钉两根横木以防瘟毒外泄',
        riskHint: '保全自身 · 体面微升 · 心肠冷硬',
        ok: { text: '木槌砸进门板的闷响彻底盖住了屋里的尖叫。教区夸你识大体，夜里你却总疑心窗外有指甲刮木头的声响。', fx: { heart: -12, dignity: 4, sanity: -6 } }
      }
    ]
  },
  {
    id: 'slum_frozen_bard', title: '冻僵在雪沟的吟游诗人', loc: 'slum', seal: 'moon', weight: 12, once: true,
    req: { seasonMod: [2, 3] },
    text: '一名穿着破烂彩缎的法兰西流浪诗人冻僵在城墙雪沟里。他怀里死死护着一把镶象牙的旧鲁特琴和一卷写满讽刺大主教私生活的艳诗手稿——昨晚黑崖庄园嫌他唱得太刺耳，把他连人带琴扔进了冻雪。',
    choices: [
      {
        label: '拖回酒馆烤火灌姜酒救活他，留他在白鹿弹琴招客',
        cost: 2, riskHint: '耗两枚银先令 · 招揽酒客并获赏银',
        ok: { text: '诗人缓过一口气，在白鹿连唱七夜讥讽骑士与教士的俚歌，厅堂夜夜满座，赏钱分你一半。', fx: { silver: 6, heart: 8, dignity: 4, sanity: 6 } }
      },
      {
        label: '不管他死活，只抽走那把象牙鲁特琴与主教艳诗手稿',
        riskHint: '冷酷发死人财 · 得五枚银先令与主教把柄',
        ok: { text: '他在风雪里彻底没了鼻息。象牙琴卖给行脚商换了五枚银先令，艳诗手稿则成了拿捏教会的利刃。', fx: { silver: 5, heart: -14, infamy: 5, sanity: -5 }, gain: ['proof:bishop_mistress'] }
      }
    ]
  },
  {
    id: 'slum_runaway_serf', title: '城外破磨坊里的逃亡农奴', loc: 'slum', seal: 'rose', weight: 12, once: true,
    text: '一名脖子上还挂着半截断铁链的逃奴缩在城外废弃磨坊里。按英格兰旧律，农奴在自由镇躲满「一年零一天」便得自由；可黑崖庄园贴出告示：举报抓回者赏银七枚，窝藏者连坐鞭刑。',
    choices: [
      {
        label: '直接向庄园法警告密，领走七枚沾血的赏银',
        riskHint: '得七枚银先令 · 压迫度下降 · 良知重挫',
        ok: { text: '法警把逃奴套上铁笼拖走时，他回头吐了你一口血沫。你拿袖口拭净脸颊，把七枚冰凉的银币锁进钱箱。', fx: { silver: 7, heart: -16, pressure: -8, infamy: 5, sanity: -5 }, trait: ['cold_heart'] }
      },
      {
        label: '替他砸断铁链，塞给他干粮指明去郡城的夜路',
        cost: 2, riskHint: '耗两枚银先令 · 良知与心神上升',
        ok: { text: '铁链应声断裂。他把一枚藏在鞋底的银扣塞给你作谢礼，身影隐进河谷浓雾。', fx: { heart: 14, sanity: 6, dignity: 3 } }
      },
      {
        label: '以不告发相挟，逼他潜伏在暗处替你做脏活与盯梢',
        riskHint: '白得苦力 · 提升酒馆结余 · 心肠冷硬',
        ok: { text: '他别无退路，只能像拴着隐形铁链的牲口替你挑水修窖、盯梢休伯特。你发现自己越来越顺手这套庄园把戏。', fx: { heart: -10, pressure: -6 }, set: ['cellarRepaired'] }
      }
    ]
  },
  {
    id: 'slum_quack_water', title: '假圣水与盲眼疯婆', loc: 'slum', seal: 'chalice', weight: 10, once: true,
    text: '流民棚中央，一个自称来自罗马的江湖骗子拿沟渠浑水兑上白垩粉当「圣母抗疫圣水」售卖，两铜便士一小瓶。十几个咳血的穷人掏空最后一点家当跪着抢购，其中还有平日替你补靴的老鞋匠。',
    choices: [
      {
        label: '当众砸碎他的浑水坛，揪着衣领逼他吐出骗来的钱袋',
        check: { stat: 'dignity', dc: 52 }, riskHint: '体面检定 · 揭穿骗局，失手反遭狂热穷人围殴',
        ok: { text: '浑水泼了一地泥沙。骗子抱头逃窜，你把追回的铜便士分还穷人，私下扣下他腰带里四枚足银。', fx: { silver: 4, heart: 10, dignity: 5 } },
        fail: { text: '绝望的穷人宁愿信假神也不愿信真相，反而拿石块烂泥砸你，骂你断了他们的活路！', fx: { dignity: -5, health: -6, sanity: -4 } }
      },
      {
        label: '暗中与骗子合伙，拿白鹿的空酒瓶替他灌装分账',
        riskHint: '赚黑心钱八枚银先令 · 良知重挫 · 恶名大涨',
        ok: { text: '整整二十瓶白垩浑水一抢而空，你分到八枚还沾着汗渍的银先令。绝望，果然是乱世里最好卖的货物。', fx: { silver: 8, heart: -14, infamy: 7, sanity: -4 } }
      }
    ]
  },
  {
    id: 'slum_night_theater', title: '雪夜疫坑的呼救声', loc: 'slum', seal: 'prism', weight: 16, once: true,
    req: { seasonMod: [2, 3] },
    text: '北风卷着黑崖庄园飘来的烤肉甜香掠过城外泥沟。暗雾深处传来濒死妇人绝望的哭求，而石墙另一侧的阴影里，庄园捕奴人的铁链正叮当作响……',
    choices: [
      {
        label: '提灯走进疫坑深处（开启多回合深度剧场）',
        riskHint: '进入 Ink 剧场《雪夜冻尸与活人价码》',
        ok: { text: '你紧了紧粗毛披肩，踏进冻硬的泥泞深处。', ink: 'ink_slum_mercy' }
      },
      {
        label: '不沾这摊死人晦气，转身回白鹿闭门算账',
        riskHint: '保全自身 · 心肠微冷',
        ok: { text: '你捂紧耳朵快步回城，任由身后的哭嚎散在风雪里。', fx: { heart: -5, sanity: -2 } }
      }
    ]
  },
  {
    id: 'slum_orphan_trade', title: '收婴产婆与弃婴篮', loc: 'slum', seal: 'rose', weight: 11, once: true,
    text: '教堂育婴石槽早就满得塞不下，流民棚里有个专门替郡城贵妇处理私生子的收婴产婆，正拎着两只哭声微弱的襁褓讨价还价——出得起奶钱的送去庄园当童仆，没人接手的，今晚就会「不小心」闷死在草堆里。',
    choices: [
      {
        label: '出三枚银先令替一名女婴寻一户厚道农妇寄养',
        cost: 3, riskHint: '耗三枚银先令 · 良知与心神大升',
        ok: { text: '那农妇抱着女婴泣不成声。你省下了今年的新毛裙，夜里却少做了一场噩梦。', fx: { heart: 14, sanity: 8, dignity: 4 } }
      },
      {
        label: '花两枚银先令查清襁褓上绣着哪家纹章，匿名敲诈那位贵妇',
        cost: 2, riskHint: '以密挟财 · 得九枚银先令 · 恶名与心肠代价',
        ok: { text: '丝绸裹布角上绣着郡城法警夫人的纹章！一封匿名信送去，次日门缝里滑进九枚足银封口费。', fx: { silver: 9, heart: -12, infamy: 6 } }
      },
      {
        label: '囊中羞涩无力插手，咬紧牙关转身隐入寒雾',
        riskHint: '零花费离开 · 良知与理智隐痛',
        ok: { text: '微弱的婴啼渐渐被风雪吞没。你加快脚步走回城内，数不清这一年装过多少回聋子。', fx: { heart: -5, sanity: -4 } }
      }
    ]
  },
  {
    id: 'slum_fallback', title: '疫坑泥沼行', loc: 'slum', seal: 'prism', fallback: true,
    text: '城外寒风裹着焦木与腐土气息扑面而来。流民围着快熄灭的破炭盆烤发黑的芜菁，看见你腰间隐约露出的钱袋，一双双空洞的眼睛直勾勾盯了上来。',
    choices: [
      { label: '丢下一枚银先令换取城外最新风声', cost: 1, ok: { text: '流民抢成一团，老乞丐凑上来告诉你休伯特近来手头吃紧。', fx: { heart: 5, pressure: -5, health: -3 } } },
      { label: '趁机低价收走穷人抵命的旧铜器与麻布', ok: { text: '你以极低价码收了一捆旧货转卖获利，身后满是低声咒骂。', fx: { silver: 4, heart: -6, infamy: 2, health: -4 } } }
    ]
  },

  /* ===================== 二、黑崖庄园宴厅（manor） ===================== */
  {
    id: 'manor_peacock_scraps', title: '烤孔雀与狗盆残羹', loc: 'manor', seal: 'hart', weight: 15, once: true,
    text: '黑崖庄园午后宴罢，纯银大托盘上堆着几乎没动过的炙鹿肉、蜜渍无花果和插满蓝绿尾羽的烤孔雀。管家挥挥手命仆人把整盘肉倒进猎犬的铜食槽；铁门外，十几个面黄肌瘦的庄园佃农正扒着栏杆吞咽口水。',
    choices: [
      {
        label: '塞给管家两枚银先令，包下宴余残羹与陈酒拉回白鹿重煮售卖',
        cost: 2, riskHint: '耗两枚银先令 · 转手收十枚足银 · 良知微损',
        ok: { text: '管家笑纳了打赏。你在后厨把贵族剩下的烤肉加胡椒重煮成浓汤，卖给酒客收进十枚银先令——底层人连狗盆里漏出的油星都抢破头。', fx: { silver: 10, heart: -6, infamy: 3, dignity: 2 }, chronicle: '你买通黑崖管家包下贵族宴余残羹重煮售卖，一夜收进十枚银先令。' }
      },
      {
        label: '用亚麻帕包起两块炙鹿肉，悄悄塞过铁栏递给饿晕的农奴孩童',
        riskHint: '守住人性 · 易遭贵族女眷嗤笑',
        ok: { text: '孩子狼吞虎咽差点噎住。廊下的贵族小姐掩嘴讥笑你「到底脱不了乡下寡妇的小家子气」，你连眼皮也没抬。', fx: { heart: 12, dignity: -3, sanity: 6 } }
      },
      {
        label: '昂首与贵族女眷共饮香料蜜酒，顺势套出郡城酒税风声',
        check: { stat: 'dignity', dc: 58 }, riskHint: '体面检定 · 挤进上层圈子减免税压',
        ok: { text: '你举杯的仪态无可挑剔，男爵夫人赏识你的冷艳与分寸，随口免了白鹿下一季的庄园地租。', fx: { dignity: 6, pressure: -10 }, set: ['taxBribed', 'manorPass'] },
        fail: { text: '一位爵爷夫人故意撞翻红酒泼脏你的裙摆，满堂哄笑你连丝绒都穿不稳。', fx: { dignity: -6, sanity: -5 } }
      }
    ]
  },
  {
    id: 'manor_sumptuary_shame', title: '禁奢令的当众羞辱', loc: 'manor', seal: 'scales', weight: 14, once: true,
    req: { minTier: 2 },
    text: '王国刚颁下严苛《禁奢令》：庶民不得穿戴贵族毛皮与丝绸，违者充公！宴厅偏廊里，男爵表妹盯着你精心置办的精致衣料尖声发难：「一个卖麦酒的乡下寡妇，也配披爵爷夫人才穿得的染呢与绒边？来人，把她外袍扒下来！」',
    choices: [
      {
        label: '毫不退让摘下斗篷反讥：「夫人若喜欢这件旧衣，我折价十先令卖给您？」',
        check: { stat: 'dignity', dc: 60 }, riskHint: '体面检定 · 赢下全场震慑，失手则遭当众剥衣羞辱',
        ok: { text: '满堂贵族先是一愣，男爵大笑拍桌：「好一张利嘴！这件斗篷算本爵赏她的，谁敢再提禁奢令？」你稳稳站住了脚跟。', fx: { dignity: 10, sanity: 6, silver: 5 }, set: ['manorPass'], trait: ['iron_nerve'] },
        fail: { text: '侍女粗暴扯下你的外袍扔进壁炉火盆，你只穿着单薄衬裙在几十道肆无忌惮的目光中咬牙离场。', fx: { dignity: -12, sanity: -10, health: -5, poise: -6 } }
      },
      {
        label: '含笑朝阴影里的罗兰爵士投去一眼，借骑士威势压人',
        req: { min: { 'roland.aff': 40 }, not: ['rolandEnemy'] }, riskHint: '需罗兰情谊 ≥40 · 稳妥反制',
        ok: { text: '罗兰慢条斯理按着剑柄走出阴影：「我的斗篷披在谁肩上，轮不到表小姐多嘴。」大厅瞬间鸦雀无声。', fx: { dignity: 8, pressure: -8 }, npc: { roland: { aff: 8 } } }
      },
      {
        label: '俯身奉上五枚银先令「违令罚金」，换取继续留在骨骰桌的资格',
        cost: 5, riskHint: '花五枚银先令消灾 · 趁贵族轻敌在牌桌赢回十一枚',
        ok: { text: '你笑着交出罚金，顺势坐上男爵的骨骰桌，趁众人轻敌反手赢回十一枚足银。', fx: { silver: 11, dignity: -3, infamy: 2 } }
      }
    ]
  },
  {
    id: 'manor_hound_blood', title: '猎犬咬死农奴后的赔命价', loc: 'manor', seal: 'scales', weight: 12, once: true,
    text: '男爵心爱的爱尔兰猎狼犬在林边咬死了砍柴农奴的十岁独子。大厅里，贵族们正举杯争论要不要给那条沾血的恶犬赏块牛排压惊；男爵随手把两枚银先令扔在石阶上，叫管家打发跪在泥地里哭到吐血的农奴父亲。',
    choices: [
      {
        label: '冷眼旁观，顺手替管家起草一份「农奴擅闯猎场自毙」免责文书',
        riskHint: '投靠强权 · 得十枚银先令赏金 · 良知暴跌',
        ok: { text: '管家赞你识时务、字迹比修院抄写僧还工整，当场赏了你十枚银先令。走过门廊时，那农奴父亲跪在雪泥里抬头望了你一眼，浑浊的眼里什么也没剩。', fx: { silver: 10, heart: -16, infamy: 6, dignity: 3 }, trait: ['cold_heart'], chronicle: '你在黑崖庄园替贵族草拟了猎犬咬死农奴的免责文书，拿十枚足银换了一夜冷汗。' }
      },
      {
        label: '趁贵族无人留意，把男爵私囤黑麦卖敌国的马房账单塞进袖口',
        check: { stat: 'sanity', dc: 55 }, riskHint: '理智检定 · 暗窃贵族致命把柄',
        ok: { text: '既然人命在他们眼里不如一条狗，那就别怪你拿他们的命门换银子。你稳稳带走了黑崖男爵走私账页。', fx: { sanity: -3 }, gain: ['proof:baron_ledger'] },
        fail: { text: '巡逻骑士撞见你在马房鬼祟，当场罚走你四枚银先令才放你离开。', fx: { silver: -4, dignity: -4 } }
      }
    ]
  },
  {
    id: 'manor_lady_poison', title: '男爵夫人的秘密委托', loc: 'manor', seal: 'rose', weight: 12, once: true,
    req: { not: ['veraGone'] },
    text: '熏香浓得发腻的暖阁里，年轻貌美的男爵夫人屏退侍女，摘下一枚闪着柔光的南海珍珠胸针推到你面前。「听说白鹿的女主人认识后巷那个独眼草药婆，」她压低嗓音，捏着丝帕的指节因用力而泛白，「男爵在外头养的那个织布女怀了孕。替我弄一瓶神不知鬼不觉让胎儿化血的药，这颗珍珠归你，再加八枚足银。」',
    choices: [
      {
        label: '接下脏活，找维拉配好浓芸香毒药送进暖阁',
        req: { not: ['veraGone'] }, riskHint: '得八枚足银与珍珠胸针 · 心肠重挫 · 染血烙印',
        ok: { text: '三天后那织布女在血泊里一尸两命。男爵夫人戴着黑纱在弥撒上拭泪，散场后悄悄把沉甸甸的钱袋与珍珠胸针放进你掌心。上层人的体面，全是底下人的血泡出来的。', fx: { silver: 8, heart: -18, infamy: 8, sanity: -8 }, gain: ['item:pearl_brooch'], trait: ['blood_ledger'], chronicle: '你替黑崖男爵夫人牵线毒药害死情妇母子，换来八枚足银与南海珍珠胸针。' }
      },
      {
        label: '收下四枚定金却暗中把消息漏给那织布女，放她连夜逃出河谷',
        riskHint: '留一线良知 · 得四枚定金 · 惹怒夫人',
        ok: { text: '织布女连夜收拾细软乘船逃走。男爵夫人气急败坏却不敢声张，只能咽下这口哑巴亏。', fx: { silver: 4, heart: 12, dignity: 3, sanity: 4 } }
      },
      {
        label: '断然拒绝，并拿「这番话」当筹码逼夫人交出珍珠胸针与庄园请柬',
        check: { stat: 'dignity', dc: 60 }, riskHint: '体面检定 · 反客为主拿捏贵妇',
        ok: { text: '男爵夫人脸色骤变，咬牙摘下珍珠胸针塞给你：「管紧你的舌头，寡妇！」', fx: { heart: -6, infamy: 4 }, gain: ['item:pearl_brooch'], set: ['manorPass'] },
        fail: { text: '夫人反手叫来侍卫诬你偷窃首饰，护卫粗暴搜身将你赶出暖阁。', fx: { dignity: -8, health: -8 } }
      }
    ]
  },
  {
    id: 'manor_stable_tryst', title: '马厩暖草里的丑闻', loc: 'manor', seal: 'rose', weight: 11, once: true,
    text: '你从黑崖宴厅侧门出来透气，却撞见石槽后的干草堆里一阵剧烈喘息——教区总铎最得力的金发年轻书记员，正把男爵守寡的妹妹按在马鞍旁疯狂亲吻，颈间的银十字架撞得叮当乱响。',
    choices: [
      {
        label: '故意咳了一声拾起掉在地上的银扣，笑着索要十枚银先令封口费',
        riskHint: '以丑闻勒索十枚足银 · 恶名上升',
        ok: { text: '那书记员衣裤都没系好，抖着手从钱袋倒出整整十枚足银求你忘掉今晚。贵人们总爱把贞洁挂在嘴上，买起沉默来倒比谁都痛快。', fx: { silver: 10, heart: -8, infamy: 5 } }
      },
      {
        label: '不要银子，逼那教区书记员替你在终审案卷上销毁不利告密信',
        riskHint: '大幅洗清恶名 · 压迫度骤降',
        ok: { text: '次日一早，教区法庭里所有关于白鹿寡妇的恶意告密信全离奇失踪，总铎还夸你守寡端庄。', fx: { infamy: -14, dignity: 6, pressure: -10 }, set: ['thomasWitness'] }
      }
    ]
  },
  {
    id: 'manor_feast_theater', title: '猩红夜宴的请柬', loc: 'manor', seal: 'hart', weight: 16, once: true,
    text: '黑崖庄园主厅百支蜂蜡齐燃，烤孔雀与香料蜜酒的香气直冲廊道。罗兰倚在红丝绒门柱旁朝你举杯——今晚的骨骰盘上，押的不只是银子。',
    choices: [
      {
        label: '提裙踏入猩红烛光（开启多回合深度剧场）',
        riskHint: '进入 Ink 剧场《黑崖庄园·丝绒与骨髓夜宴》',
        ok: { text: '橡木大门缓缓合拢，你步入了鎏金与骨髓交织的夜宴。', ink: 'ink_manor_feast' }
      },
      {
        label: '只在外厅打点管家寒暄几句便抽身离去',
        riskHint: '稳妥积攒体面',
        ok: { text: '你收下几句客套赞美便提早离场，没卷进贵族酒后的疯局。', fx: { dignity: 4, sanity: 3 } }
      }
    ]
  },
  {
    id: 'manor_tourney_bet', title: '比武场的染血外盘', loc: 'manor', seal: 'scales', weight: 11, once: true,
    text: '庄园草场举办骑士长枪比武。看台上锦缎遮阳，贵妇们摇着孔雀羽扇下注；泥地里一名落魄无地骑士为了五枚银先令的赏钱，明知锁甲生锈仍策马冲向披全套米兰板甲的领主侄子。',
    choices: [
      {
        label: '押五枚银先令赌那落魄骑士搏命反杀，以小博大',
        cost: 5, check: { stat: 'sanity', dc: 52 }, riskHint: '押五枚银先令 · 胜则赢回十五枚足银',
        ok: { text: '落魄骑士冒死硬挨一枪，反手砸碎了贵族公子的面甲！你在一片贵妇尖叫声中收走十五枚染汗的银先令。', fx: { silver: 15, infamy: 3, sanity: 4 } },
        fail: { text: '长枪直接洞穿了落魄骑士的肩胛，鲜血喷在草地上。看台爆出一阵欢呼，你的五枚银先令打了水漂。', fx: { sanity: -5, heart: -3 } }
      },
      {
        label: '稳押板甲贵族公子小赢一笔，顺便结交庄园庄家',
        cost: 4, riskHint: '押四枚银先令 · 稳妥赢回七枚足银',
        ok: { text: '毫无悬念的碾压。贵族们喝着冰镇葡萄酒鼓掌，你不动声色收进三枚净利。', fx: { silver: 7, dignity: 3 } }
      },
      {
        label: '不押银子，只冷眼记下场边哪位贵族输红了眼欠下巨债',
        riskHint: '零花费观局 · 获后续设局优势',
        ok: { text: '看着泥地里溅出的鲜血与看台上的笑声，你记下两名急需借高利贷的落魄男爵名字。', fx: { sanity: -2 }, set: ['gossipEdge'] }
      }
    ]
  },
  {
    id: 'manor_fallback', title: '黑崖回廊应酬', loc: 'manor', seal: 'hart', fallback: true,
    text: '黑崖庄园的暖厅里永远燃着昂贵的肉桂熏香，贵妇们谈论着法兰西最新款的珍珠头饰，没人提墙外今年又冻死了多少农奴。',
    choices: [
      { label: '陪贵族打两圈骨骰，凭眼力小赚筹码', check: { stat: 'dignity', dc: 55 }, ok: { text: '你冷静控局赢下八枚银先令，顺便摸清了几位爵爷的酒癖。', fx: { silver: 8, dignity: 2 } }, fail: { text: '手气不顺输掉四枚银先令，好在没失了笑脸。', fx: { silver: -4, dignity: 2 } } },
      { label: '顺走酒桌上无人看管的香料盒并打听领主风声', ok: { text: '你压低身段套出法警近况，顺手带走一小袋东方肉桂换钱。', fx: { silver: 5, pressure: -6, infamy: 3 } } }
    ]
  },

  /* ===================== 三、主教行宫与银坊（palace） ===================== */
  {
    id: 'palace_golden_reliquary', title: '纯金圣骨匣与冻毙朝圣者', loc: 'palace', seal: 'chalice', weight: 15, once: true,
    text: '主教行宫礼拜堂正在炫耀新铸的纯金圣徒骨匣——上面镶着四十八颗红宝石，造价够买下半条河谷的麦田。就在大理石台阶外，一名走烂双脚来求医的朝圣农妇刚被修士轰出门外，手里只剩两枚发黑的铜便士。',
    choices: [
      {
        label: '花四枚银先令向行宫药师高价买下「威尼斯解毒香膏」备作救命底牌',
        cost: 4, riskHint: '耗四枚银先令 · 得珍稀解毒香膏（可根除冬疫伤肺）',
        ok: { text: '药师用银匙挖出浓郁辛香的秘膏封进釉瓶。这小小一盒，抵得上城外一户人家整年口粮。', fx: { dignity: 3 }, gain: ['item:theriac_balm'] }
      },
      {
        label: '趁主教诵经时与伦巴第银坊掮客私下倒手一批教会免税羊毛券',
        check: { stat: 'dignity', dc: 56 }, riskHint: '体面检定 · 赚取上层羊毛券差价',
        ok: { text: '掮客赞你眼光毒辣，一进一出让你净落十枚银先令，外加一张银坊荐信。', fx: { silver: 10, heart: -6, infamy: 3 }, set: ['palacePass'] },
        fail: { text: '掮客嫌你乡下口音太重，压低了回扣，反坑了你三枚先令中介费。', fx: { silver: -3, dignity: -3 } }
      },
      {
        label: '把三枚银先令塞给门外冻僵的朝圣农妇，并冷声当众质问修士',
        cost: 3, riskHint: '耗三枚银先令 · 良知与心神大增 · 恐触怒教会',
        ok: { text: '农妇哭着连连画十字。礼拜堂里的修士脸色铁青，却慑于围观香客不敢发作。', fx: { heart: 14, sanity: 8, dignity: 4, infamy: 3 } }
      }
    ]
  },
  {
    id: 'palace_lombard_deal', title: '伦巴第银坊的复利算盘', loc: 'palace', seal: 'scales', weight: 14, once: true,
    text: '银坊长案后，满手金戒的意大利放贷人正把黄铜天平擦得雪亮。他微笑着推过两张羊皮契：一张是十五先令借据（按行规先扣三先令砍头息，实到手十二枚，季息三成半），另一张则是雇你替他在圣裘德河谷催收三笔死账，每逼出一户分你四成抽头。',
    choices: [
      {
        label: '替银坊当冷血催债人，带着打手去抄走破产染匠的家当',
        riskHint: '得十一枚银先令抽头 · 心肠暴跌 · 恶名飙升',
        ok: { text: '染匠伏在泥水里哀求，他妻子抱着哭嚎的孩子高喊天主必降硫磺火罚你。你面不改色数清十一枚抽头银币，从此银坊把你当成了自己人。', fx: { silver: 11, heart: -16, infamy: 8, sanity: -6 }, set: ['palacePass'], trait: ['cold_heart'], chronicle: '你替伦巴第银坊抄没了破产染匠的家当，踏着哭嚎收进十一枚银先令。' }
      },
      {
        label: '按下指印签下借据：实得十二枚现银周转，背负十五枚复利债务',
        riskHint: '实得十二枚银先令 · 增加十五枚债务（季息 35%）',
        ok: { text: '十二枚足银哗啦倒进皮袋，红蜡印烫上了你的名字。你清楚这是饮鸩止渴，却不得不先活过这一季。', fx: { silver: 12 }, debt: 15, trait: ['usury_mark'] }
      },
      {
        label: '冷笑拒绝，顺手用三枚银先令买通银坊小伙计换取河谷密账',
        cost: 3, riskHint: '耗三枚银先令 · 获法警收贿凭据',
        ok: { text: '小伙计悄悄抄出休伯特向银坊借高利贷贿赂法警的回执！', fx: { dignity: 3 }, gain: ['proof:bailiff_bribe'] }
      }
    ]
  },
  {
    id: 'palace_wine_cellar', title: '修道院的陈年波尔多', loc: 'palace', seal: 'chalice', weight: 12, once: true,
    req: { seasonMod: [2, 3] },
    text: '寒冬粮贵，修道院院长竟在行宫地窖里窖藏着四十桶从波尔多海运来的顶级红酒，每桶够买十头肥牛。管窖修士满嘴酒气地偷偷问你，白鹿愿不愿意替他暗中销掉两桶「账外酒」。',
    choices: [
      {
        label: '花四枚银先令吃下两桶走私波尔多，高价转卖给过路富商与贵族',
        cost: 4, riskHint: '耗四枚银先令 · 转手收十二枚足银（净赚八枚）',
        ok: { text: '这等陈酿在乡间千金难求，过路羊毛商一口气拍出十二枚银先令抢走两桶，白鹿名声瞬间传到郡城。', fx: { silver: 12, dignity: 4, infamy: 3 } }
      },
      {
        label: '记下管窖修士的私卖账，转手威胁他替你压下教区恶名',
        riskHint: '洗清名声 · 体面上升',
        ok: { text: '肥修士吓得冷汗淋漓，不仅封口求饶，还在主教面前狠狠夸了你一番「虔诚济贫」。', fx: { infamy: -12, dignity: 6, heart: -4 } }
      }
    ]
  },
  {
    id: 'palace_auction_theater', title: '圣殿里的赎罪券拍卖', loc: 'palace', seal: 'chalice', weight: 16, once: true,
    text: '玫瑰花窗洒下血金光芒，伦巴第掌柜与马丁税吏正在金圣骨匣旁清点饥荒囤粮股金与赎罪券价码。马丁肥手一挥，朝你递来一支沾满红墨的鹅毛笔……',
    choices: [
      {
        label: '踏入大理石长廊入局（开启多回合深度剧场）',
        riskHint: '进入 Ink 剧场《主教行宫·赎罪券与银秤》',
        ok: { text: '你踩着冰凉的大理石花砖，走向那张沾满铜臭的丝绒圣桌。', ink: 'ink_palace_auction' }
      },
      {
        label: '在礼拜堂捐一枚银先令祈祷后悄然退去',
        cost: 1, riskHint: '耗一枚银先令安神洗名',
        ok: { text: '圣咏回荡在穹顶之上，你压下满心荒谬，借机洗去了几分恶名。', fx: { infamy: -6, sanity: 5 } }
      }
    ]
  },
  {
    id: 'palace_penance_tariff', title: '教会法庭的赎罪价目表', loc: 'palace', seal: 'scales', weight: 12, once: true,
    text: '教会书记员的案头摊着一张明码标价的拉丁文羊皮纸：通奸罚四先令免鞭刑、放高利贷罚六先令免逐出教会、殴打教士罚十先令——只要交足银子，哪怕犯下七宗罪也能穿着干净麻衣回家吃烤鸡。',
    choices: [
      {
        label: '干脆缴四枚银先令买一张「全年赦免红蜡证明」彻底洗白恶名',
        cost: 4, riskHint: '耗四枚银先令 · 恶名暴降 −18 · 体面 +6',
        ok: { text: '书记员头也不抬地盖上红印。你忽然笑出了声——原来灵魂的清白，只值四枚发凉的银币。', fx: { infamy: -18, dignity: 6, sanity: 3 } }
      },
      {
        label: '偷抄价目表并顺走一张盖好印的空白传票',
        check: { stat: 'sanity', dc: 50 }, riskHint: '理智检定 · 获空白拉丁传票把柄',
        ok: { text: '趁书记员去倒红酒的间隙，你顺走了一张盖着大印的空白传票。', fx: { infamy: 3 }, gain: ['proof:summoner_writ'] },
        fail: { text: '书记员撞见你的手，冷笑着罚了你三枚先令「渎职窥伺费」。', fx: { silver: -3, infamy: 5 } }
      }
    ]
  },
  {
    id: 'palace_heretic_book', title: '抄写僧的禁书暗卖', loc: 'palace', seal: 'prism', weight: 11, once: true,
    text: '行宫藏书廊角落，一个手指冻裂的瘦削抄写僧颤巍巍掏出一卷手抄拉丁禁书——里面记载着激进教士抨击教皇贪腐的言论，以及几页阿拉伯医书里的止血与瘟疫隔离术。',
    choices: [
      {
        label: '花三枚银先令买下阿拉伯医书残页，既救己身又高价转抄给医生',
        cost: 3, riskHint: '耗三枚银先令 · 体魄大补 +18 · 根除冬疫伤肺',
        ok: { text: '按残页里的烈酒煮沸与草药法调理后，你的旧疾大为好转，转抄给郡城药师还收进七枚足银。', fx: { silver: 7, health: 18, sanity: 5 }, loseTrait: ['plague_scar'] }
      },
      {
        label: '向总铎举报这名抄写僧藏匿异端禁书，换取教会赏银与清名',
        riskHint: '冷酷告密 · 得六枚银先令 · 恶名 −10 · 心肠重挫',
        ok: { text: '教会差役当场把年轻修士拖进地下刑讯室。总铎夸你虔诚护教，赏了六枚银币；你手里银钱发烫，耳朵里全是那修士的哀嚎。', fx: { silver: 6, infamy: -10, dignity: 5, heart: -16, sanity: -6 }, trait: ['cold_heart'] }
      }
    ]
  },
  {
    id: 'palace_fallback', title: '银坊行宫周旋', loc: 'palace', seal: 'chalice', fallback: true,
    text: '大理石廊柱间回荡着银秤与拉丁圣咏的奇异合鸣。在这里，虔诚与贪婪从来都是一张羊皮纸的两面。',
    choices: [
      { label: '在银坊借法兰西金币与英格兰银便士差价周转一笔', check: { stat: 'dignity', dc: 52 }, ok: { text: '你看准法兰西金埃居与英格兰银便士的折算差价，稳妥收进七枚银先令。', fx: { silver: 7 } }, fail: { text: '银坊掌柜算盘打得比你精，倒扣了你两枚验成色费。', fx: { silver: -2 } } },
      { label: '塞两枚银先令修院捐奉，请行宫修士替你压下恶名流言', cost: 2, ok: { text: '足银换来的圣洁最立竿见影，河谷风言风语顿时收敛。', fx: { infamy: -9, dignity: 3 } } }
    ]
  },

  /* ===================== 四、底层新增现实 / 情感 / 成人事件 ===================== */
  {
    id: 'mkt_suitor_trap', title: '体面的求婚与夫权婚契', loc: 'market', seal: 'scales', weight: 14, once: true,
    text: '亡夫生前的羊毛行会老友、刚丧妻两年的体面商贾理查在集市拦住了你。他递来一只温热的白麦面包，眼神里带着罕见的温和与怜惜：「玛格丽特，看你一个人顶着税吏、流言和小叔子，我心里难受。嫁给我吧——你的债我全替你清，休伯特不敢再碰白鹿半根柱子，你再不用半夜提心吊胆。」他笑着展开草拟好的婚约，可按英格兰习惯法「夫权兼并」，签下名字的那一刻，白鹿酒馆、每一枚银币乃至你这具身体，在律法上都将彻底归丈夫所有。',
    choices: [
      {
        label: '把温热的面包放回他掌心：「我宁愿在风雪里自己握着钥匙。」',
        riskHint: '守住财产与身体独立 · 却亲手推开最安稳温和的港湾（理智微跌）',
        ok: { text: '理查叹了口气，眼神从温柔渐渐变得疏离：「女人太要强，到头来只剩一身寒气。」你目送他宽厚的背影消失在人群里，手里攥紧冰冷的钥匙，第一次认真问自己：为了自由拒绝世上少有的体面与温暖，究竟是不是一种偏执？', fx: { poise: 12, dignity: 5, sanity: -6 }, trait: ['unbroken_will'], chronicle: '你拒绝了亡夫老友温和而体面的求婚——不愿让英格兰夫权吞并白鹿与你自己的名字。' }
      },
      {
        label: '不签婚契，却借他尚存的旧情与倾慕开口借钱周转',
        check: { stat: 'dignity', dc: 52 }, riskHint: '利用旧情周转八枚银先令 · 良知与自持暗暗动摇',
        ok: { text: '你垂眸轻声诉苦，指尖不经意擦过他袖口。理查红着耳根拿出八枚足银，只盼你「过完今冬再好好考虑」。你揣起银袋转身离去，心里清楚自己正在拿一个厚道人的真心当筹码。', fx: { silver: 8, heart: -8, poise: -6, sanity: -3 } },
        fail: { text: '理查听出你只想要银子不想嫁人，脸色骤冷收起钱袋离去，转身便在行会里说你工于心计。', fx: { dignity: -6, sanity: -4 } }
      },
      {
        label: '干脆挑明：婚可以不结，但今夜白鹿楼上的暖床可以留给他，换他替你摆平一季苛税',
        riskHint: '保住酒馆独立权 · 以身体换取免税与六枚银先令 · 彻底打破体面体统',
        ok: { text: '这位体面商贾愣了三息，喉结滚了滚，终究没抵住压抑两年的寂寞。当夜他在白鹿楼上颤抖着解开你的衣裙，既羞愧又痴迷；天亮后他替你结清了本季税账并留下六枚足银，从此再不敢提「娶你回家」四个字。', fx: { silver: 6, poise: -12, dignity: -4, infamy: 5, heart: -6 }, set: ['taxBribed', 'hadIntimacy'], trait: ['crimson_allure'] }
      }
    ]
  },
  {
    id: 'tav_wife_pledge', title: '醉汉拿活妻抵酒账', loc: 'tavern', seal: 'moon', weight: 13, once: true,
    text: '暴躁的马车夫在白鹿喝光了三桶麦酒，赊欠整整五枚银先令死活赖账。见你叫人拦门，他竟一把揪住身旁满脸淤青的年轻妻子头发推上柜台：「老子没钱！这女人还算水灵，抵押给你楼上接客抵账，够不够？」酒客们哄堂大笑，拍着橡木桌起哄。',
    choices: [
      {
        label: '抄起酒瓶砸在醉汉脑门上，逼他脱下皮靴与马鞭抵债并放走他妻子',
        check: { stat: 'dignity', dc: 50 }, riskHint: '体面检定 · 守住底线 · 得人心与部分抵债',
        ok: { text: '马车夫捂着流血的脑门连滚带爬逃出门。那妇人擦干血泪跪下来握住你的手，把缝在发髻里的三枚银先令塞给你，从此逢人便夸白鹿女主人刚烈。', fx: { silver: 3, heart: 14, dignity: 6, sanity: 5 } },
        fail: { text: '醉汉反手掀翻橡木桌砸伤你的胳膊，满堂看客竟无一人拉架。', fx: { health: -10, dignity: -3, heart: 8 } }
      },
      {
        label: '冷脸收下那女人留在白鹿后厨抵债干苦力，逼她替丈夫还清双倍利息',
        riskHint: '冷血收债 · 得八枚银先令 · 心肠重挫',
        ok: { text: '她没有退路，只能含泪在白鹿从早做到晚，连洗酒桶带陪醉客笑脸。你的钱箱鼓了起来，心里却像结了一层冷冰。', fx: { silver: 8, heart: -14, infamy: 6, sanity: -4 } }
      },
      {
        label: '趁马车夫烂醉，暗示伊内丝卸走他马车暗格里的走私锡锭',
        req: { not: ['inesGone'] }, riskHint: '暗中反制 · 不伤弱者且收七枚足银',
        ok: { text: '伊内丝眨眨眼溜进后院，神不知鬼不觉卸下两块足秤锡锭。你把那受虐妇人悄悄送去了修道院厨房，转手卖锡收进七枚足银。', fx: { silver: 7, heart: 4, infamy: 3 }, npc: { ines: { aff: 6 } } }
      }
    ]
  },
  {
    id: 'tav_noble_manservant', title: '楼上客房的撞破丑闻', loc: 'tavern', seal: 'rose', weight: 12, once: true,
    text: '深夜你提着热水壶推错了一间雅间房门，撞见来河谷巡视的郡城男爵嫡子正与一名俊俏男仆在羊毛毯上赤身纠缠——在圣座与王国的律法下，此罪与异端同刑，足以将两人送上火刑柱！男爵嫡子面无人色地抓起长剑，双手却抖得几乎握不住剑柄。',
    choices: [
      {
        label: '面不改色放下热水壶，轻声退出门外：「老爷，热水放这儿，门锁坏了我替您守着。」',
        riskHint: '体面封口 · 得十枚足银与庄园请柬',
        ok: { text: '次日拂晓离开前，那位苍白的贵族公子塞给你十枚崭新的银先令与一块黑崖庄园通行牌，连抬头看你的勇气都没有。', fx: { silver: 10, dignity: 4, infamy: 2 }, set: ['manorPass'], chronicle: '你撞破郡城贵公子的致命禁忌，以体面的沉默换来十枚足银与庄园请柬。' }
      },
      {
        label: '冷冷索要他腰间的传家珍珠胸针与十二枚足银买断今夜',
        check: { stat: 'sanity', dc: 55 }, riskHint: '贪婪勒索 · 极高收益，失手恐遭灭口血灾',
        ok: { text: '恐惧压垮了贵族的骄傲。他把钱袋与胸针全砸在地上，逼你对着十字架发誓守口如瓶。', fx: { silver: 12, heart: -10, infamy: 5 }, gain: ['item:pearl_brooch'] },
        fail: { text: '狗急跳墙的贵族挥剑划伤你手臂后连夜逃亡，白鹿雅间溅满血迹。', fx: { health: -15, dignity: -6, sanity: -6 } }
      }
    ]
  },
  {
    id: 'chu_grave_cross', title: '寒夜偷拆墓地十字架', loc: 'church', seal: 'chalice', weight: 12, once: true,
    req: { seasonMod: [2, 3] },
    text: '严寒夜里你路过教堂墓园，撞见村尾那名带着三个稚子的穷寡妇正哭着用生锈斧头劈砍新坟上的木十字架——家里断柴三天，最小的孩子脚趾已经冻得发黑。她看见你吓得扑通跪倒，浑身抖成一团。',
    choices: [
      {
        label: '替她把风，还从白鹿柴房送她两捆干橡木柴',
        cost: 2, riskHint: '耗两枚银先令 · 良知与心神大增',
        ok: { text: '她抱着柴火哭得几乎背过气去。你回头看了一眼冰冷的石教堂——天主从不替穷人烧火，活着的人只能彼此暖一暖。', fx: { heart: 15, sanity: 8, dignity: 3 } }
      },
      {
        label: '装作没看见转身离开，省得沾上亵渎墓地的教会重罪',
        riskHint: '冷漠自保 · 心肠微冷',
        ok: { text: '风雪很快盖住了斧头声。明早教区发现失窃时，你安稳坐在暖烘烘的柜台后记账。', fx: { heart: -6, sanity: -3 } }
      },
      {
        label: '敲响钟楼向托马斯举报她亵渎坟墓，换取教会免税赏赐',
        req: { not: ['thomasFallen'] }, riskHint: '极端冷血 · 减税赚名声 · 心肠与理智重挫',
        ok: { text: '那寡妇被拖上颈手枷冻了整整一天，她的三个孩子被塞进苦役坊。教区夸你护教有功，免了你本季什一税。', fx: { heart: -20, infamy: -8, dignity: 4, sanity: -10 }, set: ['taxBribed'], trait: ['cold_heart'] }
      }
    ]
  },
  {
    id: 'aly_fake_pilgrims', title: '披着圣袍的悍匪', loc: 'alley', seal: 'rose', weight: 12, once: true,
    text: '三个挂着圣地贝壳徽章的「朝圣者」钻进暗巷分赃——麻袋里滚出染血的银烛台、一枚割下来的贵族指环，还有一坛法国葡萄酒。他们看见你撞进来，拔出藏在圣袍下的短斧逼近：「老板娘，要么拿白鹿酒窖替我们藏三天货，要么把舌头留在这儿！」',
    choices: [
      {
        label: '镇定开价：收九枚银先令替他们藏货，绝不多问半句',
        riskHint: '高危藏赃 · 得九枚银先令 · 恶名上升',
        ok: { text: '匪首大笑拍着你的肩，甩下九枚沾血的银先令。三天后他们顺河溜走，白鹿酒窖里多了一股挥之不去的铁锈味。', fx: { silver: 9, heart: -10, infamy: 7, sanity: -4 } }
      },
      {
        label: '假意答应藏货，深夜在麦酒里掺入浓安眠药放倒三人独吞赃银',
        check: { stat: 'infamy', dc: 32 }, riskHint: '恶名检定 · 得十五枚惊天横财，失手惨遭砍伤',
        ok: { text: '三个悍匪鼾声如雷。你洗劫了整袋染血银币与赃物，连夜叫庄园巡逻兵来后门抓贼领赏——两头通吃！', fx: { silver: 15, heart: -14, dignity: 4, pressure: -8 }, trait: ['blood_ledger'], chronicle: '你用安眠药放倒三名伪装朝圣者的悍匪，洗劫赃银后又反手告官领赏。' },
        fail: { text: '匪首警觉没喝你的酒，一刀背砸昏了你，抢走四枚银先令扬长而去。', fx: { silver: -4, health: -16, sanity: -6 } }
      }
    ]
  },
  {
    id: 'tav_hubert_theater', title: '子夜门闩的撬动声', loc: 'tavern', seal: 'scales', weight: 15, once: true,
    req: { season: [2, 9], not: ['hubertPoisoned'] },
    text: '暴雨打得白鹿窗板噼啪作响，打烊后的后门忽然传来铁撬插入木缝的刺耳吱呀声——门外晃着休伯特醉醺醺的肥大身影与那张红蜡地契。',
    choices: [
      {
        label: '握紧柜台下的切肉刀迎上去（开启多回合深度剧场）',
        riskHint: '进入 Ink 剧场《雨夜账房·门闩后的血账》',
        ok: { text: '你吹低烛火，冷眼看着门闩在暴雨声中应声崩断。', ink: 'ink_hubert_midnight' }
      },
      {
        label: '从二楼窗口泼下一桶滚烫洗锅水将其吓退',
        riskHint: '稳妥驱离 · 压迫度微降',
        ok: { text: '休伯特被烫得杀猪般惨叫，连滚带爬骂着脏话逃回雨里。', fx: { pressure: -8, dignity: 2 } }
      }
    ]
  },
  {
    id: 'chu_thomas_theater', title: '午夜告解室的微光', loc: 'church', seal: 'chalice', weight: 15, once: true,
    req: { min: { 'thomas.aff': 42 }, not: ['thomasFallen'] },
    text: '大雨封路，圣裘德教堂只剩告解室里透出一线摇曳烛光。托马斯神父的身影在木格栅后剧烈起伏，像一头被困在圣坛牢笼里的野兽。',
    choices: [
      {
        label: '推开告解室窄门跪下（开启多回合深度剧场）',
        riskHint: '进入 Ink 剧场《告解室·隔栅后的失控》',
        ok: { text: '橡木门合上，隔绝了外头的冷雨，只剩彼此紧绷的呼吸。', ink: 'ink_thomas_confession' }
      },
      {
        label: '隔着远处的圣像默默退回雨夜',
        riskHint: '保持距离 · 心神微稳',
        ok: { text: '你没有跨过那道门槛，任由告解室的烛火在黑暗里独自燃尽。', fx: { sanity: 4 } }
      }
    ]
  },
  {
    id: 'tav_roland_theater', title: '楼上雅间的加斯科涅酒香', loc: 'tavern', seal: 'hart', weight: 15, once: true,
    req: { min: { 'roland.aff': 35 }, not: ['rolandEnemy'] },
    text: '罗兰爵士包下了白鹿楼上最大的雅间，壁炉里橡木炭烧得通红。他托人带话给你——桌上摆着十五枚足银与一坛法国烈酒，问你敢不敢独自推门。',
    choices: [
      {
        label: '独自上楼赴约（开启多回合深度剧场）',
        riskHint: '进入 Ink 剧场《壁炉与铁手套·猎手还是猎物》',
        ok: { text: '你理了理领口，踩着咯吱作响的木梯推开了壁炉房门。', ink: 'ink_roland_hearth' }
      },
      {
        label: '回话称账房脱不开身，婉拒独处',
        riskHint: '避免缠斗 · 保守周旋',
        ok: { text: '罗兰在楼上发出一声嗤笑，留下两枚酒钱便策马离开。', fx: { silver: 2, dignity: 2 }, npc: { roland: { aff: -4 } } }
      }
    ]
  }
];
