import type { LocKey, NpcId, OriginId } from './schema';

export interface OriginNpcOverride {
  role?: string;
  init?: { aff: number; sus: number };
  hint?: string;
  favor?: { name: string; hint: string; cost?: number; minAff?: number };
  favorMsg?: string;
  lines: { low: string; mid: string; high: string; wary: string; ruthless?: string };
}

export interface OriginProfile {
  id: OriginId;
  name: string;
  heroImg: string;
  hudTag: string;
  hudIronTag: string;
  start: {
    silver: number;
    dignity: number;
    infamy: number;
    sanity: number;
    pressure: number;
    health: number;
    heart: number;
    poise: number;
    tier: 0 | 1 | 2 | 3;
    items: string[];
    proofs: string[];
  };
  startLogs: string[];
  openingChronicle: { title: string; text: string; tone: 'dark' | 'mercy' | 'luxury' | 'crisis' };
  endlessChronicle: { title: string; text: string };
  statOverrides?: Partial<Record<string, { name: string; rule: string }>>;
  poiseTags?: { low: string; mid: string; high: string };
  locOverrides?: Partial<Record<LocKey, { name?: string; hint?: string }>>;
  ledger: {
    grossLabel: string;
    grossItemKey: string;
    grossItemHasNote: string;
    grossItemLostNote: string;
    rentLabel: string;
    titheLabel: string;
    allureLabel: string;
    allureNote: string;
  };
  upgradeTabLabel: string;
  earlyTrialTitle: string;
  earlyTrialDesc: string;
  earlyTrialBtn: string;
  upgrades?: Partial<Record<string, { name: string; desc: string; effectText: string }>>;
  ventures?: Partial<Record<string, { name: string; tag: string; desc: string; hint: string }>>;
  npcOverrides?: Partial<Record<NpcId, OriginNpcOverride>>;
  restMsg?: string;
}

export const ORIGIN_PROFILES: Record<OriginId, OriginProfile> = {
  widow: {
    id: 'widow',
    name: '年轻寡妇 · 玛格丽特',
    heroImg: 'hero_widow',
    hudTag: 'THE COUNTING HOUSE · 账房',
    hudIronTag: 'IRONBLOOD · 铁血账房',
    start: {
      silver: 18,
      dignity: 58,
      infamy: 15,
      sanity: 78,
      pressure: 24,
      health: 86,
      heart: 55,
      poise: 65,
      tier: 1,
      items: ['cellar_key', 'dowry_ring', 'calm_vial'],
      proofs: ['double_tax']
    },
    startLogs: [
      '酒窖里还剩六桶春酿，钥匙仍系在你腰间。',
      '休伯特把传票钉在了白鹿酒馆的门板上。'
    ],
    openingChronicle: {
      title: '启封白鹿账簿',
      text: '瘟疫刚从圣裘德河谷退潮，亡夫尸骨未寒，小叔子便带着伪造地契堵上了门。十季之内，我必须在这泥沼与丝绒撕裂的世道里活下来。',
      tone: 'crisis'
    },
    endlessChronicle: {
      title: '踏入无尽暗斗',
      text: '十季终审已过，白鹿保住了钥匙。但圣裘德河谷的权力、瘟疫与饥荒远未停歇，真正的长夜才刚开始。'
    },
    ledger: {
      grossLabel: '白鹿酒馆毛利',
      grossItemKey: 'cellar_key',
      grossItemHasNote: '含酒窖钥匙',
      grossItemLostNote: '酒窖钥匙已失',
      rentLabel: '麦田佃租进项',
      titheLabel: '教区什一税与苛捐',
      allureLabel: '红烛酒客与贵客打赏',
      allureNote: '欲海诱利'
    },
    upgradeTabLabel: '酒馆经营',
    earlyTrialTitle: '提前发起教区终审',
    earlyTrialDesc: '凑齐目标银先令且休伯特伪契败露或倒台时，可直接要求提前开庭终审。',
    earlyTrialBtn: '立即赴教堂终审'
  },

  knight: {
    id: 'knight',
    name: '私生佣兵 · 加文',
    heroImg: 'id_knight',
    hudTag: 'THE STABLE LOFT · 马厩阁楼',
    hudIronTag: 'IRONBLOOD · 染血兵册',
    start: {
      silver: 14,
      dignity: 52,
      infamy: 18,
      sanity: 76,
      pressure: 28,
      health: 86,
      heart: 52,
      poise: 62,
      tier: 1,
      items: ['rusty_mail', 'father_spur', 'calm_vial'],
      proofs: ['desert_roll']
    },
    startLogs: [
      '《布勒丁尼和约》遣散了法兰西自由连队，罗兰吞了整队的血饷，把你踢回圣裘德河谷。',
      '生父老黑崖骑士新丧无嗣——十季之内凑齐目标银先令，向主教行宫买下合法敕令与封地继承金，或者像野狗一样死在泥沟里。'
    ],
    openingChronicle: {
      title: '锈甲归乡',
      text: '法兰西的泥血还没洗净，生父便咽了气。休伯特扣押着他的纹章盾，罗兰坐稳了黑崖庄园的骑士位。洗衣妇生出的私生子若想披上父亲的姓氏，唯有在十季内凑齐足银买下教会敕令——要么守着无人承认的骑士铁誓，要么放纵兽性咬碎所有挡路人。',
      tone: 'crisis'
    },
    endlessChronicle: {
      title: '铁血长夜未央',
      text: '敕令已颁，银马刺重新扣上靴跟。可圣裘德河谷的刀剑、黑账与血仇远未落幕，真正的领主之争才刚刚开场。'
    },
    statOverrides: {
      pressure: {
        name: '追杀通缉',
        rule: '黑崖男爵与罗兰的搜捕、军饷旧账以及《劳工法令》流浪烙铁的步步紧逼。≥50/75 触发围捕急报；达 100% 将被按上铁印拖去绞架。'
      },
      poise: {
        name: '守则',
        rule: '骑士誓言与野兽嗜血的撕裂轴（100 铁誓守则 ↔ 0 暴戾兽性）。放纵杀戮、打黑拳、爬上贵妇暖榻换赏金来钱极快，但守则 ≤30 会烙下「黑崖疯犬」并引爆仇杀反噬，跌至 5 以下将触发《疯犬绞架》；死守私生子本就不配拥有的骑士戒律（≥75）却会招来真贵族的践踏与断粮孤立，拷问这份荣誉究竟值不值得用命去扛。'
      }
    },
    poiseTags: { low: '嗜血', mid: '动摇', high: '铁誓' },
    locOverrides: {
      tavern: { name: '白鹿马厩与酒厅', hint: '退伍散兵 · 阁楼暖火' },
      church: { name: '教区教堂', hint: '洗礼旧册 · 合法敕令线' },
      market: { name: '泥泞集市', hint: '黑拳赌斗 · 税吏搜捕' },
      alley: { name: '暗巷后院', hint: '涂刃毒药 · 生母旧识' },
      slum: { name: '城外疫坑', hint: '溃兵残营 · 血债与分赃' },
      palace: { name: '主教行宫与银坊', hint: '敕令拍卖 · 银秤与血贷' },
      manor: { name: '黑崖庄园宴厅', hint: '比武看台 · 男爵夫人暖阁' }
    },
    ledger: {
      grossLabel: '护卫散活与押镖工钱',
      grossItemKey: 'rusty_mail',
      grossItemHasNote: '含生锈锁甲',
      grossItemLostNote: '锁甲已典当',
      rentLabel: '旧袍泽暗中分润',
      titheLabel: '流浪人头捐与过路税',
      allureLabel: '黑拳抽红与贵妇暗赏',
      allureNote: '嗜血/暖阁暗利'
    },
    upgradeTabLabel: '战备与人脉',
    earlyTrialTitle: '提前递交合法敕令请愿',
    earlyTrialDesc: '凑齐目标银先令且罗兰军饷黑幕败露或休伯特退让时，可直接赴主教行宫前廊举行承袭终审。',
    earlyTrialBtn: '立即赴终审领敕令',
    upgrades: {
      rooms: {
        name: '整修锁甲与购置挽马',
        desc: '花重金换掉断环、配上健马，商队与庄园护卫活计的酬劳立刻涨上一截，却也更引罗兰忌惮。',
        effectText: '每季护卫毛利 +2 银先令 · 追杀增速 +1%'
      },
      guards: {
        name: '收编两名法国退伍弩手',
        desc: '把两个流落河谷的昔日弓弩同袍养在马厩暗处，黑崖私兵与地痞不敢再夜半摸上门。',
        effectText: '每季追杀增速 −4%'
      },
      advocate: {
        name: '重金打点主教府敕令书吏',
        desc: '提前把银币塞进教会文书官袖口，终审颁布合法身份敕令时可免去大半冗费。',
        effectText: '终审银先令门槛永久 −6'
      }
    },
    ventures: {
      adulterate: {
        name: '替恶棍与庄头暴力催债',
        tag: '脏手打手',
        desc: '提着钝剑替放贷人砸开欠债农夫的门板，把耕牛和麦袋硬生生拖出来抽成。',
        hint: '耗 1 昼行 · 赚 5~7 银先令 · 心肠 −8 · 恶名 +6（有失手闹出人命风险）'
      },
      usury_lend: {
        name: '河口渡船强收护路血钱',
        tag: '刀口抽成',
        desc: '带人卡住集市通往渡口的泥桥，放五枚银先令做本钱与地痞合伙抽头，下季连本带利收回九枚。',
        hint: '投 5 银先令 · 下季收回 +9 · 心肠 −10 · 恶名 +5'
      },
      dice_den: {
        name: '暗巷兵营骨骰豪赌',
        tag: '刀口舔血',
        desc: '提灯钻进暗巷地窖，与溃兵、马夫和庄园护卫掷骨骰，凭军中老千手法翻盘。',
        hint: '耗 1 深夜 · 押 5 银先令 · 赢赚 +11（输则血本无归且挨黑拳）'
      },
      smuggle_relic: {
        name: '销赃法兰西战利品与私盐',
        tag: '行情套利',
        desc: '把从战场死人堆里扒来的银圣爵、私盐与铁箭头在封锁线间倒手。世道越乱利润越厚。',
        hint: '耗 1 深夜 · 投 4 银先令 · 赚 8~13 银先令（撞上巡逻队则货财两空）'
      },
      host_salon: {
        name: '酒厅请老兵同袍痛饮立威',
        tag: '江湖人脉',
        desc: '买下整桶烈麦酒与炙肉，深夜宴请河谷里的退伍佣兵与要人，借刀剑声势震慑追杀。',
        hint: '耗 1 深夜 · 耗 5 银先令 · 追杀 −10% · 关键情谊上升'
      }
    },
    restMsg: '在马厩阁楼的干草堆里卸下锁甲，用烈酒擦净肩头旧箭伤，沉沉睡了一夜（理智 +11 · 体魄 +10）。',
    npcOverrides: {
      hubert: {
        role: '磨坊债主 · 扣盾恶棍',
        init: { aff: 16, sus: 52 },
        hint: '他借口垫付了老骑士的棺材钱，把刻着家徽的旧橡木盾锁在磨坊库房里当质押。',
        favor: { name: '带刀堵门搅黄放贷', hint: '恶名 +2 · 追杀 −7% · 休伯特戒心 +6' },
        favorMsg: '你按着剑柄堵在磨坊门口盯了他半个下午，几个债户趁机溜走，追杀威压 −7%。',
        lines: {
          low: '「洗衣妇肚皮里爬出来的野种，也敢盯着老骑士的纹章盾？凑不齐银子，我明天就拿它劈柴烧水。」',
          mid: '「别拿在法国杀农夫那套瞪我，加文。这河谷认的是钱袋和领主印，不是你腰间那截生锈铁片。」',
          high: '「行了，收起那副要吃人的架势。你帮我办过两桩脏事，那面旧盾我替你擦干净留着——价钱好商量。」',
          wary: '「你在打听磨坊的假借据？野种，等罗兰爵士的巡骑一到，我就指认你私藏劫掠军械！」',
          ruthless: '「啧，连昔日战友的腿都说打断就打断……加文，你小子比黑崖那群穿丝绒的还狠，合该跟我合伙放贷。」'
        }
      },
      martin: {
        role: '教区税吏 · 流浪法稽查',
        init: { aff: 26, sus: 40 },
        hint: '他手里攥着《劳工法令》的流浪汉名册，没领主保书的退伍佣兵随时能被他按上火印。',
        favor: { name: '塞钱买通行免税票', hint: '消耗 2 银先令 · 本季免缴苛捐 · 恶名 +2', cost: 2 },
        favorMsg: '两枚银先令滑进马丁袖筒，他提笔把你从本季流浪汉清查与人头捐名册上划掉了。',
        lines: {
          low: '「退伍兵？没领主保书，在英格兰律法里就是流浪汉！交不出人头捐，我就叫法警拿烧红的铁印烫你额头。」',
          mid: '「别总把手按在剑柄上，加文。刀剑砍不断税册——塞两枚足银，我就能把你写成『庄园在册雇工』。」',
          high: '「你的名字我从黑崖搜捕单上悄悄抹掉了。记住，这河谷里救命的从来不是骑士誓言，是银子和墨水。」',
          wary: '「你在翻我的双份税票？去年有个退伍长弓手也爱多管闲事，如今骨头早泡烂在圣裘德河底了。」',
          ruthless: '「哈哈，听说你在集市一拳打裂了税警的鼻梁还能全身而退！好汉子，银坊催债正缺你这种煞星。」'
        }
      },
      ines: {
        role: '白鹿酒馆女侍',
        init: { aff: 48, sus: 18 },
        hint: '她每晚替你留一碗热麦粥在马厩楼梯口，眼神比酒馆里任何人都亮。',
        favor: { name: '打听厅堂醉客风声', hint: '消耗 1 银先令 · 设局胜算 +15% · 情谊 +4', cost: 1 },
        favorMsg: '伊内丝借送热水的工夫溜上马厩阁楼，把庄园护卫醉后漏出的布防口风全告诉了你——下次暗中设局胜算 +15%。',
        lines: {
          low: '「锁甲脱在门外，别把泥血滴到刚擦干净的木地板上。马厩阁楼漏风，冻死了我可不替你收尸。」',
          mid: '「肩头的箭伤又渗血了？坐下别动，拿布咬住嘴。……真搞不懂你们男人，为了一个连亲爹都不肯认的姓氏，非要把命搭进去。」',
          high: '「加文，楼下那群老爷把你当野狗使唤，可对我来说，你比教堂里所有镀金圣像都真。要是哪天你不想拼了……带我离开这条烂泥河谷吧。」',
          wary: '「连我的银匙都要拿去换赏钱？行啊，『爵士老爷』，您离黑崖那群畜生果然只差一件丝绒披风。」',
          ruthless: '「你靴子上溅的不是法国人的血，是渡口老船夫的……加文，你到底想当骑士，还是想当罗兰的影子？」'
        }
      },
      thomas: {
        role: '圣裘德教区神父',
        init: { aff: 34, sus: 30 },
        hint: '只有他知道如何把私生子的洗礼记录送进主教行宫换取「合法身份敕令」。',
        favor: { name: '缴纳赎罪捐压下通缉流言', hint: '消耗 2 银先令 · 恶名 −8 · 理智 +4', cost: 2 },
        favorMsg: '你在告解室塞下两枚「赎罪捐」，托马斯替你在教区宣讲你乃「悔过归乡的十字军旧卒」，恶名流言顿时压下。',
        lines: {
          low: '「私生子在圣经里本就不得入圣会。想要主教府的合法敕令？先拿足银洗净你在法兰西造下的杀孽。」',
          mid: '「你在普瓦捷杀过多少人，加文？别急着跪。主教行宫只看羊皮纸上的红蜡印和银秤上的分量，不看你的忏悔。」',
          high: '「我翻出了你生母当年的洗礼副册……老骑士临终前确实来教堂忏悔过。只要银子够数，我冒死替你把敕令呈文递上去。」',
          wary: '「你在打探圣杯当票？退伍兵，我可以明天就在布道坛上宣布你是焚毁法国修道院的异端！」',
          ruthless: '「你手上的血气连乳香都盖不住了。可悲的是，主教行宫偏偏最喜欢拿沾血的银子铸圣杯。」'
        }
      },
      roland: {
        role: '黑崖骑士 · 贪饷旧主',
        init: { aff: 18, sus: 58 },
        hint: '普瓦捷之战后他私吞了自由连队的遣散血饷，最怕你把逃役与贪饷名册捅到男爵面前。',
        favor: { name: '替黑崖办一桩暗活换喘息', hint: '需情谊 ≥35 · 追杀 −12% · 情谊 −4', minAff: 35 },
        favorMsg: '你替罗兰递了句狠话吓退了闹事的庄园佃户，他冷笑一声撤回了今晚巡查白鹿马厩的骑兵（追杀 −12%）。',
        lines: {
          low: '「洗衣妇的野种，居然真从法国泥坑里爬回来了？怎么，还惦记那几枚遣散银子？跪下来舔干净我的马刺，我赏你半枚。」',
          mid: '「别跟我扯什么骑士守则，加文。在普瓦捷你替我挡那一箭时，我就知道你是条好狗——只要别咬主人，黑崖永远有你的骨头啃。」',
          high: '「……呵，整个河谷里，只有你我见过法兰西烧成白地的修道院。收起那套可笑的清高吧，跟着我把黑崖男爵吃干抹净，封地分你一半。」',
          wary: '「那份普瓦捷逃役名册还在你怀里？野种，天亮之前把纸交出来，否则我把你钉在黑崖橡树上喂乌鸦。」',
          ruthless: '「好一条咬断铁链的疯犬！男爵夫人都在宴厅里打听你的名字了——来吧，看看最后是谁踩着谁的尸体穿上银马刺。」'
        }
      },
      vera: {
        role: '后巷草药商 · 生母旧识',
        init: { aff: 42, sus: 24 },
        hint: '当年是你母亲临盆时的接生婆，也是唯一见过老骑士偷偷塞给洗衣妇那枚断银马刺的人。',
        favor: { name: '购置金创草膏与安神苦药', hint: '消耗 3 银先令（半价优惠 1 先令）· 体魄 +14 · 获安神苦药', cost: 3 },
        favorMsg: '维拉替你刮净箭伤腐肉、敷上辛辣草膏，又塞给你一瓶「安神苦药」（体魄 +14）。',
        lines: {
          low: '「你娘死在洗衣房那晚，老骑士连半根蜡烛都没送来。如今你倒拼了命想买回他的姓氏——先把药钱放桌上。」',
          mid: '「箭伤、刀口、毒药、还有让贵妇人在暖阁里发疯的斑蝥酒，我这儿样样都有。野小子，你比你娘命硬，但也别蠢得真信什么骑士荣誉。」',
          high: '「我接生你那天，你哭得像头小狼崽。你娘咽气前攥着我的手说：『别让他给老爷当狗。』……加文，拿好这瓶药，活下去才配谈体面。」',
          wary: '「连老太婆的灶台砖缝都敢撬？滚出去！下回你中了罗兰的冷箭，就烂在马厩里吧。」',
          ruthless: '「嘿嘿，好小子，这股杀气像极了当年的老黑崖。乌头涂刃油在灶台底下，抹在匕首上，见血封喉。」'
        }
      }
    }
  },

  monk: {
    id: 'monk',
    name: '抄写修士 · 安塞尔姆',
    heroImg: 'id_monk',
    hudTag: 'THE SCRIPTORIUM · 抄经室',
    hudIronTag: 'IRONBLOOD · 禁书密档',
    start: { silver: 16, dignity: 60, infamy: 12, sanity: 80, pressure: 22, health: 80, heart: 58, poise: 66, tier: 1, items: ['calm_vial'], proofs: ['fake_indulgence'] },
    startLogs: ['抄经室的鹅毛笔已经削好。'],
    openingChronicle: { title: '启封抄经室', text: '羊皮纸刮痕之下，藏着圣裘德河谷最肮脏的遗嘱。', tone: 'crisis' },
    endlessChronicle: { title: '暗夜长卷', text: '墨水未干，新的一季开始了。' },
    ledger: { grossLabel: '抄经与文书佣金', grossItemKey: 'cellar_key', grossItemHasNote: '', grossItemLostNote: '', rentLabel: '教区津贴', titheLabel: '修道院上缴', allureLabel: '禁书暗利', allureNote: '秘闻交易' },
    upgradeTabLabel: '密室筹备',
    earlyTrialTitle: '提前发起终审',
    earlyTrialDesc: '条件齐备时可提前终审。',
    earlyTrialBtn: '立即终审'
  },

  merchant: {
    id: 'merchant',
    name: '行脚黑商 · 巴托洛缪',
    heroImg: 'id_merchant',
    hudTag: 'THE SMUGGLER DEN · 货栈',
    hudIronTag: 'IRONBLOOD · 走私黑账',
    start: { silver: 20, dignity: 48, infamy: 22, sanity: 76, pressure: 26, health: 84, heart: 48, poise: 60, tier: 1, items: ['calm_vial'], proofs: ['corpse_ring'] },
    startLogs: ['河岸货船在雾里下了锚。'],
    openingChronicle: { title: '启封黑货账', text: '瘟疫封城线就是发横财的黄金闸口。', tone: 'crisis' },
    endlessChronicle: { title: '商路无尽', text: '银币滚滚，暗流未止。' },
    ledger: { grossLabel: '黑货转运毛利', grossItemKey: 'cellar_key', grossItemHasNote: '', grossItemLostNote: '', rentLabel: '货栈分红', titheLabel: '关卡买路税', allureLabel: '走私暗利', allureNote: '险中求财' },
    upgradeTabLabel: '商路扩张',
    earlyTrialTitle: '提前发起终审',
    earlyTrialDesc: '条件齐备时可提前终审。',
    earlyTrialBtn: '立即终审'
  }
};

export function getOriginProfile(origin: OriginId): OriginProfile {
  return ORIGIN_PROFILES[origin] ?? ORIGIN_PROFILES.widow;
}
