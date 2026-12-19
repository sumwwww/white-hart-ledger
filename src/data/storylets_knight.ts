import type { StoryNode } from './schema';

/**
 * 《白鹿账簿 v3.2 · Wave 3》私生佣兵 · 加文篇（36 个专属暗黑写实事件）
 * 涵盖 7 大地点主干/深线、5 桩换季急报、7 个地点兜底；聚焦血脉敕令、铁誓与兽性、贫穷与奢靡的极致拉扯。
 */
export const STORY_NODES_KNIGHT: StoryNode[] = [
  /* ===================== 白鹿马厩与酒厅（tavern） ===================== */
  {
    id: 'k_tav_shield_pawn', title: '磨坊债主的旧盾', loc: 'tavern', origin: ['knight'], seal: 'scales', weight: 15, once: true,
    text: '休伯特把你父亲那面刻着裂鹿纹章的旧橡木盾反扣在酒桌上当托盘，猪油和麦酒沫顺着家徽往下淌。「老骑士咽气前欠我八枚先令棺材钱，」他用肥指敲着盾面冷笑，「洗衣妇的儿子，要么拿八枚足银赎走，要么今晚替我去西村砸开老铁匠的门拖走耕牛，我就把盾还你。」',
    choices: [
      { label: '拍出八枚银先令，当众把父亲的盾擦干净抱走', cost: 8,
        ok: { fx: { dignity: 7, poise: 6, sanity: 4 }, set: ['kShieldBack'], chronicle: '花八枚足银从休伯特手里赎回父亲的旧纹章盾，没有替他沾血。', text: '银币砸在桌上叮当作响。你扯过一块粗麻布，当着满厅酒客的面把盾面上的猪油一点点擦净。休伯特脸色难看，却不敢再多嘴。' } },
      { label: '提剑去西村替他砸门抢牛，白拿旧盾再抽两枚红钱',
        ok: { fx: { silver: 2, heart: -10, poise: -8, infamy: 6 }, npc: { hubert: { aff: 12 } }, set: ['kShieldBack'], chronicle: '为了省下八枚银先令，你替休伯特砸碎老铁匠的门抢走耕牛，换回了父亲的盾。', text: '老铁匠跪在泥水里哭嚎着抱你的靴子，你一脚踹开他牵走了耕牛。天亮时旧盾挂回了你的马厩墙上，盾背却沾满干涸的泥浆。' } },
      { label: '按剑冷眼转身，暂不吃他这口激将法',
        ok: { fx: { poise: 3, sanity: -3 }, npc: { hubert: { sus: 6 } }, text: '厅里响起几声低低的嗤笑。你攥紧剑柄走回潮湿的马厩阁楼，暗暗记下休伯特那张油腻的脸。' } }
    ]
  },
  {
    id: 'k_tav_veteran_drink', title: '普瓦捷的残臂老兵', loc: 'tavern', origin: ['knight'], seal: 'moon', weight: 13, once: true,
    text: '酒厅角落坐着个袖管空荡的独臂老兵，正是当年普瓦捷战壕里替你包扎过箭伤的同袍汤姆。他面前只摆着半杯兑水馊酒，冻紫的手指连木杯都端不稳。「加文……罗兰那畜生吞了咱们整队的遣散银子，如今在黑崖吃烤天鹅，我却连件冬袄都买不起。」',
    choices: [
      { label: '掏出四枚银先令替他买炙肉、烈酒与厚毛毯', cost: 4,
        ok: { fx: { heart: 8, poise: 7, dignity: 4 }, set: ['kBrotherhood'], chronicle: '接济了普瓦捷断臂同袍，流落河谷的退伍老兵开始暗中为你通风报信。', text: '汤姆端起热酒碗的手剧烈发抖，哽咽着骂了句脏话：「老子虽少条胳膊，渡口和集市上还有十几个旧兄弟。往后谁想暗算你，先问过我们的匕首！」' } },
      { label: '拿两杯劣酒套出他藏在鞋底的罗兰贪饷证词，再一脚踢走',
        ok: { fx: { silver: 3, heart: -8, poise: -6, infamy: 4 }, npc: { roland: { sus: 8 } }, text: '汤姆灌醉后吐出了罗兰倒卖军粮的接货人，你顺手把接货人的封口费收进腰包，留他在门外寒风里吐了个昏天黑地。' } },
      { label: '只递过半块黑面包，各自保命',
        ok: { fx: { sanity: -2 }, text: '他默默接过硬邦邦的黑面包，没再抬头看你。退伍兵的命，在这片河谷里原本就比骡马贱。' } }
    ]
  },
  {
    id: 'k_tav_ines_poultice', title: '马厩阁楼的伤药与体温', loc: 'tavern', origin: ['knight'], seal: 'moon', weight: 13, once: true,
    req: { not: ['inesGone'] },
    text: '深夜雨打马厩屋顶，伊内丝提着半桶热水和烫热的艾草布爬上木梯。你肩头的旧箭伤又渗出血水，她跪在干草堆边替你解开潮湿的麻衣，指尖滚烫地擦过你肋下那道寸许长的法国刀疤。油灯晃动，她抬眼看你，呼吸轻得像随时会熄灭：「加文，若有一天你真当了老爷，还会记得这间漏风的阁楼吗？」',
    choices: [
      { label: '握住她冻红的手拉进怀里，在干草堆上许下带她远走的誓言',
        ok: { fx: { sanity: 10, health: 8, heart: 6 }, npc: { ines: { aff: 18, sus: -10 } }, set: ['kInesOath', 'hadIntimacy'], chronicle: '雨夜马厩阁楼，你与伊内丝在干草堆上紧紧相拥，许下凑足银钱便带她远走的约定。', text: '干草在身下沙沙作响，楼下酒客的喧哗隔了一层木板变得遥远。她把滚烫的脸埋进你颈窝，指甲抠进你伤疤旁的皮肉里，发出一声压抑已久的轻颤。' } },
      { label: '直白告诉她你要的是银马刺与黑崖封地，别把心押在野种身上',
        ok: { fx: { poise: 6, sanity: -4, heart: -4 }, npc: { ines: { aff: -6 } }, text: '她的手指顿了一瞬，随后面无表情地把绷带死死勒紧。油灯熄灭前，她冷冷丢下一句：「那你就抱着你的生锈锁甲睡到天亮吧。」' } },
      { label: '启动深夜剧场：在寒夜草堆与铁誓之间直面彼此的心意', req: { season: [1, 9] },
        ok: { ink: 'ink_k_ines_loft', text: '你吹灭半截蜡烛，拉住了正要转身下梯的伊内丝。' } }
    ]
  },
  {
    id: 'k_tav_drunk_squires', title: '酒厅里的真贵族侍从', loc: 'tavern', origin: ['knight'], seal: 'hart', weight: 12, once: true,
    text: '黑崖庄园的两名年轻侍从披着崭新绿呢斗篷闯进白鹿，一眼认出你腰间的生锈断剑，故意把半杯酸酒泼在你靴面上：「哟，这不是老黑崖和洗衣妇生出来的野种吗？听说你攒钱想买合法敕令？来，学两声狗叫，小爷赏你三枚银先令！」全厅酒客鸦雀无声。',
    choices: [
      { label: '拔出匕首把领头侍从的手背死死钉在木桌上，抢走他腰间钱袋', check: { stat: 'health', dc: 65 },
        ok: { fx: { silver: 7, poise: -8, infamy: 7, pressure: 6 }, npc: { roland: { sus: 10 } }, text: '惨叫声掀翻屋顶！你扯下他鼓囊囊的丝绸钱袋扔出一枚给酒保赔桌子，踩着碎瓷片扬长而去。全河谷都知道黑崖野种见血不眨眼。' },
        fail: { fx: { health: -12, dignity: -6, pressure: 8 }, text: '门口涌进四名庄园长矛手，你寡不敌众挨了一顿铁杆毒打，满嘴是血地被扔回马厩泥地。' } },
      { label: '按骑士决斗礼丢下旧铁手套，邀他出村按规矩空手较量', check: { stat: 'dignity', dc: 50 },
        ok: { fx: { dignity: 8, poise: 8, silver: 3 }, text: '那蠢货在众目睽睽下骑虎难下，被你三招摔进泥坑磕掉门牙。围观老匠人们齐声喝彩，庄园管家铁青着脸赔了三枚和解银。' },
        fail: { fx: { dignity: -5, poise: 4, health: -6 }, text: '侍从根本不讲什么骑士规矩，趁你行礼时一脚踹在你膝弯，哄笑着扬尘而去。守着没人认的礼数，真够狼狈的。' } },
      { label: '低头舔掉耻辱，拿三枚屈辱的赏银换今晚的麦粥与药钱',
        ok: { fx: { silver: 3, dignity: -10, sanity: -6, poise: -5 }, text: '三枚银币滚落泥污。你弯腰捡起塞进袖口，听着背后肆无忌惮的哄笑，指甲几乎掐穿掌心。' } }
    ]
  },
  {
    id: 'k_tav_fb', title: '马厩擦甲与散活', loc: 'tavern', origin: ['knight'], seal: 'moon', fallback: true,
    text: '酒厅里烟雾缭绕，几个过路商贩正缺人护送羊毛车过河，墙角也有地痞在招人去暗巷撑场子。',
    choices: [
      { label: '接一趟正规押车短活，老老实实赚工钱', ok: { fx: { silver: 2, health: -5, poise: 1 }, text: '顶着寒风护送两车湿羊毛过了石桥，商贩抠抠搜搜数给你两枚银先令。' } },
      { label: '替醉酒恶棍看门收保护费', ok: { fx: { silver: 4, infamy: 5, heart: -5, poise: -4 }, text: '靠一张带疤的凶脸吓退了三个讨债鬼，顺手分到四枚带着汗臭的先令。' } },
      { label: '在马厩擦拭锁甲、打磨断剑静心', ok: { fx: { sanity: 7, health: 4 }, text: '磨刀石发出沙沙轻响，你暂时忘掉了追杀与银钱。' } }
    ]
  },

  /* ===================== 教区教堂（church） ===================== */
  {
    id: 'k_chu_baptism_roll', title: '泛黄的洗礼副册', loc: 'church', origin: ['knight'], seal: 'chalice', weight: 15, once: true,
    req: { not: ['thomasFallen'] },
    text: '圣器室里弥漫着陈年蜂蜡与霉味。托马斯神父从铁箱最底层抽出一卷边缘虫蛀的羊皮纸：「1338 年圣马丁节，洗衣妇安娜所生男婴加文受洗，生父一栏被老黑崖骑士用朱砂画了隐秘家徽。这就是你去主教行宫买合法敕令的根基——不过，教会办事向来要先见油水。」',
    choices: [
      { label: '奉上六枚银先令，请托马斯加盖教区红蜡印抄录副本', cost: 6,
        ok: { fx: { dignity: 6, poise: 5 }, npc: { thomas: { aff: 12 } }, set: ['kBaptismProof'], chronicle: '重金从托马斯神父处取得盖印洗礼副册，奠定了购取合法敕令的血脉铁证。', text: '滚烫的红蜡落在羊皮纸角。托马斯收起银币低声道：「贴身藏好，罗兰若知道这卷纸还在，会连教堂一起烧了。」' } },
      { label: '趁他转身取蜡，拿匕首抵住他后腰逼他白交原件', check: { stat: 'infamy', dc: 25 },
        ok: { fx: { infamy: 7, poise: -7, heart: -5 }, npc: { thomas: { aff: -20, sus: 22 } }, set: ['kBaptismProof'], text: '托马斯吓得浑身哆嗦，乖乖盖上红印递过羊皮纸。他眼里燃起怨毒的火光，却不敢在尖刃下喊出半声。' },
        fail: { fx: { infamy: 9, dignity: -6 }, npc: { thomas: { aff: -25, sus: 25 } }, text: '神父猛撞翻铜烛台大喊捉贼，你被迫翻窗逃出教堂，只留下满城亵渎圣坛的骂名。' } },
      { label: '暂且记下册页编号，来日再凑银子来赎',
        ok: { fx: { sanity: -2 }, text: '你深深看了一眼那枚暗红的裂鹿家徽，把屈辱咽回肚子。' } }
    ]
  },
  {
    id: 'k_chu_vigil_oath', title: '寒石上的守夜铁誓', loc: 'church', origin: ['knight'], seal: 'chalice', weight: 12, once: true,
    text: '暴雨之夜，圣裘德教堂空无一人。祭坛前摆着一套贵族老爷寄放的镀银祈祷剑，几名躲雨的农妇缩在长椅下发抖。按古老仪轨，准骑士受封前须在冰冷石板上彻夜跪守剑锋——可你连受封的资格都还没买到。',
    choices: [
      { label: '脱下湿透斗篷盖在发抖的农妇身上，独自在石板前守夜擦剑',
        ok: { fx: { poise: 10, heart: 8, dignity: 6, health: -6 }, chronicle: '在圣裘德教堂冰冷石板上独自守夜，替素不相识的农妇挡风，重燃铁誓。', text: '寒气顺着膝盖钻进骨髓，你却在黎明钟声里感到久违的清明。农妇离去前把两枚攒下的硬麦饼塞在你剑鞘旁。' } },
      { label: '顺手撬走镀银祈祷剑柄上的三颗红榴石换黑钱',
        ok: { fx: { silver: 8, poise: -10, heart: -6, infamy: 8 }, text: '匕首轻挑，三颗血红宝石落入掌心。什么骑士守夜，能换八枚银先令才是真慈悲。' } },
      { label: '在长椅角落烤干靴子，天亮便走',
        ok: { fx: { health: 4, sanity: 3 }, text: '你枕着剑柄睡了半个安稳觉，不管圣坛上的木雕像怎么瞪着你。' } }
    ]
  },
  {
    id: 'k_chu_grave_mother', title: '教堂墙外的无碑土坟', loc: 'church', origin: ['knight'], seal: 'prism', weight: 11, once: true,
    req: { seasonMod: [2, 3] },
    text: '寒风卷着冻雨拍打教堂北墙——这里埋着不配进圣土的穷人、私生子生母和瘟疫死尸。你生母的土包连块木十字架都没有，而墙内不过十步，老黑崖骑士的石棺上却雕着昂贵的雪花石膏猎犬。',
    choices: [
      { label: '花三枚银先令请石匠刻一块端正的石碑立在母亲坟前', cost: 3,
        ok: { fx: { sanity: 10, heart: 8, poise: 6 }, text: '石凿敲击的脆响震落霜雪。哪怕父亲的姓氏一辈子不认她，这片冻土上终于刻下了她的名字。' } },
      { label: '趁夜撬开老骑士石棺旁陪葬的银十字架变现',
        ok: { fx: { silver: 9, infamy: 8, poise: -9, sanity: -6 }, text: '老东西活着不肯给母子俩半枚铜板，死了倒枕着纯银睡觉。你撬下银十字揣进怀里，冷笑一声消失在夜雾里。' } },
      { label: '在坟前倒半碗烈酒，静默片刻离去',
        ok: { fx: { sanity: 4 }, text: '麦酒渗进冻硬的黑泥，像她当年在洗衣房里冻裂的双手。' } }
    ]
  },
  {
    id: 'k_chu_fb', title: '教堂前廊听风', loc: 'church', origin: ['knight'], seal: 'chalice', fallback: true,
    text: '教堂前廊聚集着求赎罪的农夫与抄写敕令的教会书吏，钟声在阴沉的天空下回荡。',
    choices: [
      { label: '替教会马车卸下木柴与圣油桶换工钱', ok: { fx: { silver: 2, dignity: 1, health: -4 }, text: '干完粗活领了两枚银先令，书吏看你的眼神总算少了两分嫌恶。' } },
      { label: '在冷清侧廊静坐祷告，平复杀念', ok: { fx: { sanity: 7, poise: 2 }, text: '微弱的烛火稳住了你发抖的手腕。' } }
    ]
  },

  /* ===================== 泥泞集市（market） ===================== */
  {
    id: 'k_mkt_pit_fight', title: '屠场泥坑的地下黑拳', loc: 'market', origin: ['knight'], seal: 'scales', weight: 15, once: true,
    text: '集市后方的屠猪场围满赌徒。一个满身伤疤的爱尔兰退伍步兵正赤膊站在血泥里叫阵，庄家举着十枚亮晃晃的银先令喊价：「不戴头盔不穿甲，打断骨头才算赢！有胆的下来挣命钱！」',
    choices: [
      { label: '脱掉锁甲跳进血泥，往死里照他咽喉与旧伤狠打', check: { stat: 'health', dc: 60 },
        ok: { fx: { silver: 11, poise: -9, infamy: 6, health: -8 }, chronicle: '在屠场黑拳血泥中打碎对手下颌，捧走十一枚染血赌金。', text: '你一记肘击砸碎了他的鼻梁，又踩断他两根肋骨。赌徒们疯狂撒下银币，你吐出一口血沫，活像刚从战壕爬出来的恶鬼。' },
        fail: { fx: { health: -16, dignity: -5 }, text: '对方一记重锤砸在你肋骨上，你眼前发黑倒进猪血泥里，白白挨了一顿毒打。' } },
      { label: '按正规摔跤规矩点到为止，绝不往死里下黑手', check: { stat: 'health', dc: 72 },
        ok: { fx: { silver: 7, dignity: 6, poise: 6, health: -5 }, text: '你一个过肩摔把他按进泥里便收手拉他起身。庄家骂你不够血腥克扣了三枚赏金，人群里却响起一片敬服的口哨。' },
        fail: { fx: { health: -12, poise: 4 }, text: '你收手的那半息给了对手可乘之机，他狠狠一头撞裂你的眉骨。血泥里讲仁义，疼的是你自己。' } },
      { label: '押两枚银先令买爱尔兰老兵赢，冷眼看戏', cost: 2,
        ok: { fx: { silver: 5, heart: -3 }, text: '老兵三拳放倒了个蠢铁匠，你收起翻倍的五枚银先令转身挤出人群。' } },
      { label: '冷哼一声转身离去，不给老爷和赌徒当斗狗',
        ok: { fx: { poise: 4, sanity: 2 }, text: '你握紧剑柄走出屠场。哪怕穷得叮当响，也不给这群畜生卖命取乐。' } }
    ]
  },
  {
    id: 'k_mkt_tax_clamp', title: '流浪法烙铁与税吏刁难', loc: 'market', origin: ['knight'], seal: 'scales', weight: 14, once: true,
    text: '马丁税吏带着四名手持铁矛的法警在集市口拦住你，身边火盆里正烧着通红的「V」字流浪汉烙铁。「退伍兵，拿不出领主保书，按爱德华国王的《劳工法令》就得烙脸押去修堤！要么现在交四枚『暂居税』，要么帮我把逃税的织布匠拖出来示众。」',
    choices: [
      { label: '咬牙交出四枚银先令买一张暂居税票', cost: 4,
        ok: { fx: { pressure: -8, dignity: 2 }, npc: { martin: { aff: 8 } }, text: '马丁咬过银币成色，笑眯眯签了张暂居票。法警们收起长矛，火盆里的烙铁滋滋冒着黑烟。' } },
      { label: '替马丁冲进巷子揪出织布匠按上颈手枷，换他免你本季税单',
        ok: { fx: { silver: 2, heart: -10, poise: -7, infamy: 7, pressure: -10 }, npc: { martin: { aff: 14 } }, set: ['taxBribed'], text: '织布匠的妻儿扑在你腿边撕咬哭号。马丁大笑着拍拍你的铁肩，不仅免了你本季人头捐，还塞给你两枚赏钱。' } },
      { label: '亮出普瓦捷逃役名册一角，压低声音问马丁敢不敢惹黑崖的旧账', req: { proof: 'desert_roll' },
        ok: { fx: { pressure: -12, dignity: 5 }, npc: { martin: { sus: 10 } }, text: '马丁瞥见上面罗兰的花押，肥脸瞬间发白，干咳两声挥手放行：「误会，误会！原来是黑崖老骑士的旧部！」' } },
      { label: '挺胸直视烧红的烙铁，高声质问国王何时颁令把普瓦捷老兵当逃奴',
        ok: { fx: { poise: 6, dignity: 4, pressure: 6, health: -5 }, text: '围观的退伍弓手们纷纷围拢叫骂，马丁忌惮闹出民变，只让法警狠狠推搡了你两下便骂骂咧咧退走。' } }
    ]
  },
  {
    id: 'k_mkt_tourney_herald', title: '黑崖比武场的血红告示', loc: 'market', origin: ['knight'], seal: 'hart', weight: 14, once: true,
    req: { season: [1, 8] },
    text: '集市木桩上新钉着黑崖庄园的红蜡告示：男爵为取悦郡城贵客，明日在外场举办「无甲步战比武」，胜者独得十四枚银先令与庄园请柬。传令官瞥见你腰间断剑，嗤笑道：「私生子也配报名？正好缺个给罗兰爵士热身的沙包。」',
    choices: [
      { label: '撕下告示赴约：开启《黑崖比武场 · 泥血与绸带》深度剧场',
        ok: { ink: 'ink_k_tourney', text: '你一把撕下红蜡告示，踩着泥泞走向黑崖外围的木栅看台。' } },
      { label: '冷笑作罢，不替黑崖老爷在看台下卖血取乐',
        ok: { fx: { poise: 4, sanity: 3 }, text: '你转身挤进集市人流。贵族的赏金，向来要拿断骨和魂魄去换。' } }
    ]
  },
  {
    id: 'k_mkt_stolen_horse', title: '带伤的法兰西战马', loc: 'market', origin: ['knight'], seal: 'hart', weight: 11, once: true,
    text: '马贩子正拿带刺铁鞭抽打一匹跛腿的灰鬃战马，马臀上烫着熟悉的自由连队烙印——那是当年你战死袍泽的坐骑。马贩子骂道：「再卖不出五枚先令，今晚就宰了剥皮卖马肉！」',
    choices: [
      { label: '掏出五枚银先令买下战马，牵回白鹿马厩细心医治', cost: 5,
        ok: { fx: { heart: 8, poise: 7, dignity: 5 }, set: ['kBrotherhood'], text: '灰马认出你的气味，湿漉漉的鼻尖蹭着你的铁护腕。养好腿伤后，它让你在河谷护卫行当里声名大振。' } },
      { label: '直接拔剑吓跑马贩子，把马抢去邻镇黑市转卖赚差价',
        ok: { fx: { silver: 7, infamy: 6, poise: -7, heart: -7 }, text: '马贩子屁滚尿流地逃进泥巷。你连夜把灰马卖给邻镇屠户与商贩，数着七枚带着马血腥味的银先令。' } },
      { label: '别过头快步走开，你自己都快吃不上饭了',
        ok: { fx: { sanity: -4 }, text: '身后传来战马凄厉的嘶鸣和屠刀磨石的脆响。' } }
    ]
  },
  {
    id: 'k_mkt_fb', title: '集市杂役与兵器摊', loc: 'market', origin: ['knight'], seal: 'scales', fallback: true,
    text: '泥泞集市人声鼎沸，铁匠铺前堆着生锈的农具与旧矛头，酒馆伙计正在雇人搬运麦酒桶。',
    choices: [
      { label: '替商队搬运铁锭与酒桶，凭力气换实打实的银钱', ok: { fx: { silver: 2, health: -5 }, text: '累得肩头旧伤隐隐作痛，好歹挣回两枚干干净净的银先令。' } },
      { label: '帮铁匠修补旧甲片，顺便打听黑崖动静', ok: { fx: { silver: 1, pressure: -3, sanity: 2 }, text: '打铁炉火烤暖了僵硬的手指，铁匠悄悄告诉你今晚巡骑换防的时辰。' } }
    ]
  },

  /* ===================== 暗巷后院（alley） ===================== */
  {
    id: 'k_aly_vera_mother', title: '灶台灰里的生母遗物', loc: 'alley', origin: ['knight'], seal: 'rose', weight: 15, once: true,
    req: { not: ['veraGone'] },
    text: '后巷草药屋弥漫着苦艾与干乌头的辛辣味。独眼维拉婆婆拨开灶膛冷灰，摸出一只黑陶小罐和半张发黄的洗衣房欠条。「当年你娘难产血崩，老骑士只派家仆扔来半只银马刺便再没露面，」她浑浊的独眼盯着你，「这罐乌头涂刃油抹在剑锋上，见血封喉——留着捅穿罗兰的喉咙，还是拿去黑市换银子，随你。」',
    choices: [
      { label: '付三枚银先令买下乌头涂刃油，郑重收进贴身皮囊', cost: 3, veraPrice: true, req: { noItem: 'blade_venom' },
        ok: { gain: ['item:blade_venom'], npc: { vera: { aff: 12 } }, fx: { infamy: 3 }, chronicle: '从生母旧识维拉婆婆处购得见血封喉的乌头涂刃油。', text: '黑陶罐冰凉沉手。维拉咧嘴冷笑：「你娘太软弱才死在冷雨里，你可别学她。」' } },
      { label: '拒绝用毒——骑士的剑宁可生锈，也不涂下三滥的毒药',
        ok: { fx: { poise: 8, dignity: 4, sanity: 4 }, npc: { vera: { aff: 6 } }, text: '维拉哼了一声把罐子塞回灰堆：「臭脾气跟你娘一模一样。行吧，下回疗伤药算你便宜些。」' } },
      { label: '趁她熬药时顺手翻出灶台砖缝里的毒药收据当把柄', req: { noProof: 'forbidden_receipt', slot: true }, check: { stat: 'sanity', dc: 45 },
        ok: { gain: ['proof:forbidden_receipt'], fx: { heart: -6, poise: -5 }, npc: { vera: { sus: 18 } }, text: '你把那张庄园总管的买毒收据迅速揣进袖口，连母亲旧识的命门也成了你的筹码。' },
        fail: { fx: { health: -8, dignity: -4 }, npc: { vera: { aff: -20, sus: 25 } }, text: '一勺滚烫的苦药汁迎面泼来，维拉抓起剁草刀把你轰出了后巷。' } }
    ]
  },
  {
    id: 'k_aly_brothel_debt', title: '红灯暗巷的军饷旧账', loc: 'alley', origin: ['knight'], seal: 'rose', weight: 13, once: true,
    text: '暗巷深处的低矮娼寮里传出女人的尖叫与皮鞭抽打声。你推门一看，罗兰手下的两名庄园护卫正把一个欠债的暗娼按在烂草席上毒打，桌上散落着十几枚从黑崖库房流出来的银币和一叠赌据。',
    choices: [
      { label: '拔剑砍断皮鞭，把两名醉酒护卫打成残废并放走姑娘', check: { stat: 'health', dc: 62 },
        ok: { fx: { poise: 8, heart: 8, dignity: 5, pressure: 7 }, npc: { roland: { sus: 12 } }, text: '两个恶棍抱着断腕连滚带爬逃回庄园。姑娘泣不成声地塞给你一枚她偷藏的银戒，你摇摇头只收了她指认罗兰夜行路线的口信。' },
        fail: { fx: { health: -12, pressure: 9, poise: 4 }, text: '暗处又冲出两名打手，你护着姑娘冲出巷口，肩头却新添一道深可见骨的刀口。' } },
      { label: '反手插上门闩，趁护卫烂醉一刀抹了脖子，把银币与赌据搜刮一空',
        ok: { fx: { silver: 10, poise: -12, heart: -10, infamy: 9, sanity: -6 }, trait: ['blood_ledger'], chronicle: '在暗巷娼寮夜杀两名黑崖醉酒护卫，搜刮十枚血银。', text: '温热的血浸透了发霉的草席。你面无表情地在护卫斗篷上擦净匕首，把十枚染血银先令揣进腰包。姑娘缩在墙角吓得连哭都不敢出声。' } },
      { label: '收下护卫塞来的三枚封口银，默默退回雨巷',
        ok: { fx: { silver: 3, heart: -5, poise: -4, sanity: -3 }, text: '木门在眼前重新合上，里面的哭嚎很快被粗野的喘息淹没。你攥着三枚温热的先令，觉得手掌发烫。' } }
    ]
  },
  {
    id: 'k_aly_roland_ambush', title: '暗巷冷箭与血债清算', loc: 'alley', origin: ['knight'], seal: 'scales', weight: 14, once: true,
    req: { season: [3, 9], not: ['kRolandDead'] },
    text: '深夜浓雾锁巷，一支黑羽弩箭擦着你耳廓钉入砖墙！罗兰爵士未着重甲，只披着丝绒短披风提剑从雾里缓步走出，身后跟着两名持盾亲兵：「洗衣妇的野种，你查洗礼册、凑敕令钱，真当黑崖容得下第二个姓黑崖的骑士？今夜把命和逃役名册一并留下！」',
    choices: [
      { label: '亮出涂满乌头毒油的短剑，以命搏命直取罗兰咽喉', req: { item: 'blade_venom' },
        ok: { lose: ['item:blade_venom'], fx: { silver: 14, pressure: -32, infamy: 8, sanity: -6, poise: -6 }, set: ['kRolandDead'], trait: ['blood_ledger'], chronicle: '暗巷死斗中以乌头毒刃手刃罗兰爵士，夺回他随身携带的十四枚军饷血银。', text: '毒刃划开他的咽喉，罗兰难以置信地捂着喷血的脖子跪进泥水。两名亲兵魂飞魄散掉头狂奔，你从他冰冷的丝绒暗袋里摸出十四枚沉甸甸的银先令——普瓦捷的血债，今夜清了。' } },
      { label: '凭铁血战技正面格开长剑，硬杀出一条血路重创罗兰', check: { stat: 'health', dc: 72 },
        ok: { fx: { silver: 10, pressure: -26, dignity: 8, poise: 6, health: -10 }, set: ['kRolandDead'], chronicle: '在暗巷冷雾中以剑术正面斩杀贪饷旧主罗兰，洗雪普瓦捷旧恨。', text: '火星四溅！你用普瓦捷泥坑里练出的贴身短剑术挑断他的手筋，顺势贯穿胸膛。罗兰倒地气绝，你扯下他的钱袋踏着血泊走出暗巷。' },
        fail: { fx: { health: -18, pressure: 10, sanity: -5 }, text: '你拼死砍翻一名亲兵，肋下却挨了罗兰一记重劈，滚进排水沟才侥幸捡回一条命。' } },
      { label: '交出逃役名册换一条活路，低头退出暗巷', req: { proof: 'desert_roll' },
        ok: { lose: ['proof:desert_roll'], fx: { pressure: -18, dignity: -8, poise: -6 }, npc: { roland: { aff: 15, sus: -25 } }, text: '罗兰接过名册当场用火折烧成灰，居高临下冷笑：「早这么识相，何必吃苦头？」' } },
      { label: '踢翻炭炉借浓烟翻墙逃命',
        ok: { fx: { health: -8, pressure: 6, dignity: -4 }, text: '漫天火星挡住了弩箭视线，你翻过泥墙摔进猪圈，狼狈逃回白鹿马厩。' } }
    ]
  },
  {
    id: 'k_aly_fb', title: '暗巷销赃与巡夜', loc: 'alley', origin: ['knight'], seal: 'rose', fallback: true,
    text: '后巷阴湿发臭，黑市贩子在墙洞后低声招徕，几只野狗在垃圾堆里撕咬骨头。',
    choices: [
      { label: '替黑市走私客把风放哨半宿', ok: { fx: { silver: 3, infamy: 4, poise: -3 }, text: '蹲在屋檐下吹了半夜冷风，领到三枚没印记的散碎银币。' } },
      { label: '顺道探望药屋、买些止血草末包扎旧伤', ok: { fx: { health: 7, sanity: 2 }, text: '草末敷在旧疤上火辣辣地疼，夜里的寒意却退了不少。' } }
    ]
  },

  /* ===================== 城外疫坑（slum） ===================== */
  {
    id: 'k_slum_deserter_call', title: '疫坑废墟的自由连队旧部', loc: 'slum', origin: ['knight'], seal: 'prism', weight: 15, once: true,
    text: '城外瘟疫万人坑旁的破磨坊里亮着暗红篝火。十几个从法兰西溃散回来的老兵认出了你的声音，立刻提着生锈长矛把你围住。领头的独眼队长咧嘴露出黑牙：「加文，你小子脑子活！今晚咱们去烧黑崖的粮仓，抢完银子和女人就往北逃——干不干？」',
    choices: [
      { label: '走进火光与旧部正面摊牌：开启《疫坑废墟 · 自由连队的血债》剧场',
        ok: { ink: 'ink_k_deserter_camp', text: '你按着剑柄跨过门槛，火光照亮十几张饥饿而疯狂的旧面孔。' } },
      { label: '甩下两枚银先令买酒，冷声劝他们散伙莫把屠刀挥向英格兰农夫', cost: 2,
        ok: { fx: { poise: 6, heart: 5, dignity: 4 }, set: ['kBrotherhood'], text: '独眼队长呸了一声捡起银币：「还真当自己是骑白马的圣徒了？行，看在普瓦捷的交情，今晚先不动手。」' } },
      { label: '连夜密报黑崖护卫，拿昔日袍泽的人头换八枚赏金',
        ok: { fx: { silver: 8, pressure: -14, heart: -12, poise: -10, infamy: 7, sanity: -6 }, text: '拂晓时分骑兵踏平了破磨坊。你领到八枚冰冷的赏银，听见车轮碾过昔日战友尸骨的咯吱声。' } }
    ]
  },
  {
    id: 'k_slum_plague_loot', title: '红十字木门后的死人甲', loc: 'slum', origin: ['knight'], seal: 'prism', weight: 12, once: true,
    text: '疫坑边缘一栋画着血红十字的破屋无人敢近。屋里躺着一名刚咽气的郡城骑士扈从，身上还穿着半副完好的精钢护臂，腰间挂着沉甸甸的银袋——而他身旁缩着个咳血不止的瘦弱孤儿，正死死抱着半块发霉麦饼。',
    choices: [
      { label: '连银袋带精钢护臂一把扒光，任那孩子在腐臭里自生自灭',
        ok: { fx: { silver: 10, heart: -10, poise: -8, health: -6, infamy: 5 }, text: '死人的骨头已经发硬。你掰开他的手指扯走钱袋与护臂，十枚银先令沉甸甸地坠在腰间，指尖却染上挥之不去的尸臭。' } },
      { label: '只取走半数死人财，把剩下的银币和干粮留给孤儿并托付给教堂修女',
        ok: { fx: { silver: 4, heart: 7, poise: 5, health: -5 }, text: '你把孤儿抱出疫屋送到教堂外廊，自己肺里却呛进几口阴湿腐气。行善总要贴进去半条命。' } },
      { label: '画个十字转身离开，不碰沾疫的死人横财',
        ok: { fx: { poise: 4, sanity: 3 }, text: '你掩住口鼻退回大道。活着的人，不该跟疫鬼抢骨头。' } }
    ]
  },
  {
    id: 'k_slum_frozen_serf', title: '风雪逃奴与追猎铁犬', loc: 'slum', origin: ['knight'], seal: 'prism', weight: 12, once: true,
    req: { seasonMod: [2, 3] },
    text: '冻雨夹雪的荒坡上，黑崖庄园的猎犬正撕咬着一名赤脚逃奴的小腿。领队猎户认出你，高喊道：「加文！按住这贱民别让他跳河，男爵赏五枚银先令，还能替你在庄园美言两句！」',
    choices: [
      { label: '一脚踢开猎犬，拔剑逼退猎户护送逃奴钻进密林',
        ok: { fx: { poise: 8, heart: 9, dignity: 4, pressure: 7 }, trait: ['mercy_wound'], text: '猎户骂骂咧咧牵着哀嚎的恶犬退走。逃奴在林边单膝跪地吻了你沾泥的靴尖——只是明早黑崖的搜捕单上，你的罪名又多了一条。' } },
      { label: '一剑柄砸晕逃奴捆成肉粽交给猎户，顺手领走五枚赏银',
        ok: { fx: { silver: 5, pressure: -8, heart: -9, poise: -7, infamy: 4 }, text: '五枚银先令落进掌心，逃奴被拴在马尾后面拖过冻雪，留下一道长长的暗红血痕。' } },
      { label: '冷眼旁观，装作没听见呼救声径直走过',
        ok: { fx: { sanity: -3, heart: -3 }, text: '雪地里的惨叫很快被寒风吹散。在这吃人的世道，多管闲事死得最快。' } }
    ]
  },
  {
    id: 'k_slum_fb', title: '城外荒坡巡行', loc: 'slum', origin: ['knight'], seal: 'prism', fallback: true,
    text: '城外疫坑与荒林交界处烟雾惨淡，流民棚里传出咳嗽声，偶尔有劫道贼在官道阴影里窥视。',
    choices: [
      { label: '替过路盐贩驱赶劫道流民，收一笔护路费', ok: { fx: { silver: 2, heart: -3, health: -4 }, text: '你亮出断剑喝退了几个饿红眼的流民，盐贩扔给你两枚银先令匆匆赶车离去。' } },
      { label: '在荒林砍些干柴卖去集市，顺便活动筋骨', ok: { fx: { silver: 1, health: 2 }, text: '劈柴生火一身热汗，卖完柴火换回一枚薄银。' } }
    ]
  },

  /* ===================== 主教行宫与银坊（palace） ===================== */
  {
    id: 'k_pal_edict_broker', title: '行宫书吏的敕令暗价', loc: 'palace', origin: ['knight'], seal: 'chalice', weight: 15, once: true,
    text: '主教行宫彩绘玻璃将午后阳光滤成金红，香炉里烧着昂贵的阿拉伯乳香。掌管合法敕令卷宗的胖书吏捻着金戒指打量你：「洗衣妇的私生子想买『合法身份敕令』？十季终审本要六十枚足银——不过，主教大人最近急着买断一批黑崖走私账，若你能弄来男爵或主教情妇的密档，我立刻替你压价。」',
    choices: [
      { label: '花五枚银先令先塞进书吏袖口，买通内线获取行宫通行牌', cost: 5,
        ok: { fx: { dignity: 6, pressure: -6 }, set: ['palacePass'], chronicle: '重金打通主教行宫书吏关节，拿到自由出入鎏金圣殿的通行牌。', text: '胖书吏满意地把一块铜牌滑到你掌心：「有这块牌子，往后进出主教行宫与伦巴第银坊，门卫再不敢拿长矛拦你。」' } },
      { label: '趁书吏去后殿取酒，暗中拓印案角露出的主教私生子密录', req: { noProof: 'bishop_mistress', slot: true }, check: { stat: 'sanity', dc: 55 },
        ok: { gain: ['proof:bishop_mistress'], fx: { infamy: 5, poise: -4 }, text: '你借着烛火飞快抄下两座修道院情妇的名讳与账目——教会卖合法身份给别人，主教自己却养着一窝私生子。' },
        fail: { fx: { dignity: -8, infamy: 7, pressure: 6 }, text: '侍从突然推门撞破你的举动，你被卫兵持戟轰下大理石阶，颜面扫地。' } },
      { label: '冷冷拱手告辞，不沾教会脏水',
        ok: { fx: { poise: 4, dignity: 2 }, text: '你踏出熏香弥漫的长廊。连天主的慈悲都在明码标价，真是好笑。' } }
    ]
  },
  {
    id: 'k_pal_lombard_muscle', title: '伦巴第银坊的铁笼催债', loc: 'palace', origin: ['knight'], seal: 'scales', weight: 14, once: true,
    text: '伦巴第银坊的地窖里摆着三张镀铜天平，掌柜戴着丝绒小帽微笑着推来一只沉甸甸的钱袋：「加文，你有一双在法国杀过人的手。城西那个欠了我们三十枚银先令的破产骑士躲在乡下庄子，你今晚带人去拧断他一根手指逼他画押，这九枚银先令立刻归你。」',
    choices: [
      { label: '接下九枚银先令，连夜带人砸门逼那破产骑士画押',
        ok: { fx: { silver: 9, heart: -10, poise: -9, infamy: 6 }, set: ['palacePass'], chronicle: '替伦巴第银坊暴力催债，逼破产老骑士画押抵产，赚进九枚冷酷血银。', text: '那老骑士白发苍苍，曾在克雷西战场上立过战功。你按住他颤抖的手腕摁下红指印，收起九枚足银——荣耀救不了他，也救不了你。' } },
      { label: '当面把钱袋推回去，拒绝替放贷人折辱昔日战场前辈',
        ok: { fx: { poise: 9, dignity: 6, heart: 6, pressure: 4 }, text: '银坊掌柜脸上的笑意瞬间冷透：「呵，连饭都吃不饱的野种还装骑士道？慢走不送。」' } },
      { label: '暗中向那老骑士通风报信，只收他两枚谢礼',
        ok: { fx: { silver: 2, heart: 5, poise: 4 }, text: '老骑士连夜卷着家小逃出郡界，临走前把两枚旧金币和一句祝福塞进你手里。' } }
    ]
  },
  {
    id: 'k_pal_relic_guard', title: '金圣骨匣的深夜护送', loc: 'palace', origin: ['knight'], seal: 'chalice', weight: 12, once: true,
    text: '主教行宫要把一只镶满宝石的金圣骨匣秘密运往郡城大教堂，总管看中你的身手，出价八枚银先令雇你贴身护送。半途荒坡上，一名黑市商贩拦路低声报价：只要你「失手」漏出匣里那截假圣骨换给他，他当场付你十四枚银先令。',
    choices: [
      { label: '一剑喝退黑市商贩，寸步不离把圣骨匣完好送到郡城',
        ok: { fx: { silver: 8, dignity: 7, poise: 7 }, text: '行宫总管验过封蜡后赞不绝口，爽快数出八枚成色极佳的银先令。你的名声在体面人圈子里传开了。' } },
      { label: '配合商贩掉包成普通羊骨，吞下十四枚暴利脏银',
        ok: { fx: { silver: 14, poise: -10, infamy: 9, heart: -6 }, text: '十四枚银先令压沉了腰带。反正那匣子里原本装的也是猪骨头，主教老爷心里比谁都清楚。' } },
      { label: '索性两头通吃：收下商贩四枚定金再当场把他绑了送官',
        ok: { fx: { silver: 10, infamy: 4, heart: -5, poise: -4 }, text: '商贩被五花大绑塞进马车时骂得撕心裂肺，你则心安理得揣着两份银子领赏。' } }
    ]
  },
  {
    id: 'k_pal_fb', title: '行宫石阶与银坊大厅', loc: 'palace', origin: ['knight'], seal: 'chalice', fallback: true,
    text: '鎏金圣殿外车水马龙，贵妇的锦缎马车与银坊的运银马队往来不绝，与城外疫坑判若两世。',
    choices: [
      { label: '替银坊商队押运银箱至渡口，稳赚酬金', ok: { fx: { silver: 3, dignity: 1, health: -5 }, text: '手按剑柄一路无事，银坊掌柜付了三枚银先令。' } },
      { label: '在行宫外廊结交教会书吏，打探敕令风声', ok: { fx: { dignity: 3, pressure: -3 }, text: '几句得体的寒暄让你摸清了主教府最近的律法风向。' } }
    ]
  },

  /* ===================== 黑崖庄园宴厅（manor） ===================== */
  {
    id: 'k_man_lady_summons', title: '黑崖夫人的绯红丝帕', loc: 'manor', origin: ['knight'], seal: 'rose', weight: 16, once: true,
    text: '黑崖庄园的烤孔雀夜宴正酣，金箔烤乳猪与加斯科涅红酒香气熏得人发晕。老男爵醉倒在壁炉旁打鼾，年轻美艳的黑崖男爵夫人隔着烛火盯着你锁甲领口露出的伤疤，悄无声息让女仆递来一块浸满玫瑰香膏的绯红丝帕——上面只用炭笔写着三个字：「子夜，暖阁。」',
    choices: [
      { label: '收起丝帕赴子夜暖阁之约：开启《黑崖暖阁 · 丝绒下的项圈》剧场',
        ok: { ink: 'ink_k_lady_chamber', text: '你捏着那块温热发香的绯红丝帕，在烛火摇曳中走向暖阁暗门。' } },
      { label: '当着女仆的面把丝帕丢进壁炉炭火，冷冷回绝这桩屈辱买卖',
        ok: { fx: { poise: 9, dignity: 5, pressure: 6, sanity: -3 }, trait: ['scorned_prey'], text: '绯红丝绸瞬间蜷曲成灰。女仆脸色煞白地退下，看台上男爵夫人举杯的手微微一顿，眸底闪过一丝阴冷的怒意。' } },
      { label: '借女仆领路之机溜进书房，顺手摸走桌上那页黑崖走私账', req: { noProof: 'baron_ledger', slot: true }, check: { stat: 'sanity', dc: 52 },
        ok: { gain: ['proof:baron_ledger'], fx: { infamy: 4 }, set: ['manorPass'], text: '你没进暖阁的床榻，却把老男爵通敌走私黑麦的账页折叠塞进了铁护腕。' },
        fail: { fx: { dignity: -6, pressure: 8 }, text: '管家在走廊撞见鬼鬼祟祟的你，当场命护卫将你逐出庄园大门。' } }
    ]
  },
  {
    id: 'k_man_peacock_dice', title: '丝绒宴厅的骨骰豪赌', loc: 'manor', origin: ['knight'], seal: 'hart', weight: 14, once: true,
    text: '黑崖偏厅里，几个穿着貂皮领的贵族公子围着翠绿呢绒桌掷骨骰。他们把一整年的农奴地租当筹码随手乱扔，见你进来便起哄：「野种，敢不敢拿你那枚断银马刺押一把？赢了桌上十二枚银先令归你，输了你跪在地上替咱们擦干净马靴！」',
    choices: [
      { label: '把断银马刺拍上绿呢桌，凭军中听骰绝活狠赢一局', check: { stat: 'sanity', dc: 55 },
        ok: { fx: { silver: 12, dignity: 7, infamy: 3 }, set: ['manorPass'], chronicle: '在黑崖宴厅以断银马刺作赌赢走十二枚银先令，震慑满座贵族公子。', text: '骨骰落定，三个六点！贵族公子们脸色铁青，你慢条斯理扫走十二枚银先令，把断银马刺重新揣回怀里。' },
        fail: { fx: { silver: -4, dignity: -9, poise: -6, sanity: -5 }, text: '骰子偏偏歪了一点。在满堂刺耳的嘲笑声中，你付了四枚赎金才把马刺抢回来，屈辱感像火一样烧着喉咙。' } },
      { label: '冷笑掀翻赌桌，警告他们谁再喊「野种」就拿剑说话',
        ok: { fx: { poise: 7, dignity: 4, pressure: 8, infamy: 5 }, text: '红酒泼了领头公子一身。护卫拔剑把你围住，老男爵却饶有兴致地摆了摆手：「像老黑崖当年的疯劲，放他走。」' } },
      { label: '拱手退开，不拿生父遗物陪纨绔子弟玩命',
        ok: { fx: { poise: 3, sanity: 2 }, text: '身后传来哄堂大笑，你径直走向长桌自斟了一杯昂贵的加斯科涅红酒。' } }
    ]
  },
  {
    id: 'k_man_baron_hunt', title: '黑崖林场的血腥围猎', loc: 'manor', origin: ['knight'], seal: 'hart', weight: 13, once: true,
    text: '老男爵出猎遇上一头暴怒的野公猪，他的纯血战马受惊扬蹄，罗兰的护卫却被树丛绊住。野猪獠牙眼看就要挑穿老男爵的丝绒马裤——你手里正握着一柄锋利的猎矛。',
    choices: [
      { label: '纵身挡在马前，一矛刺穿野猪咽喉救下老男爵', check: { stat: 'health', dc: 60 },
        ok: { fx: { silver: 10, dignity: 9, pressure: -16, poise: 6, health: -6 }, set: ['manorPass', 'kBaronFeared'], chronicle: '黑崖围猎中单矛格杀暴怒野猪救下老男爵，获赐十枚银先令与庄园礼遇。', text: '滚烫的猪血溅满你的锁甲。老男爵惊魂未定地盯着你冷峻的脸，当场解下十枚银先令的钱袋扔来：「好小子，确实流着老黑崖的血！」' },
        fail: { fx: { health: -14, silver: 5, dignity: 4 }, text: '野猪獠牙划开你的大腿，好歹拖到护卫赶来。老男爵赏了五枚医药银，眼神却依旧高高在上。' } },
      { label: '故意慢上半息，等老男爵摔断肋骨后再出手，趁乱摸走他腰间珍珠胸针',
        ok: { gain: ['item:pearl_brooch'], fx: { poise: -8, heart: -7, infamy: 4, pressure: -6 }, text: '老男爵惨叫着滚进灌木丛，你顺手把滚落的南海珍珠胸针抄进袖口，再装模作样刺死野猪领了一份救驾人情。' } },
      { label: '冷眼站在树后不动，由得这群吃人的老爷自己去拼命',
        ok: { fx: { sanity: 3, heart: -3 }, text: '护卫最终乱箭射死了野猪，老男爵脸色惨白，谁也没注意树影里的你。' } }
    ]
  },
  {
    id: 'k_man_fb', title: '黑崖偏厅与比武看台', loc: 'manor', origin: ['knight'], seal: 'hart', fallback: true,
    text: '黑崖庄园灯火通明，贵族们在丝绒软垫上畅饮香料红酒，马厩外却是冻得发抖的农奴马夫。',
    choices: [
      { label: '替贵族老爷陪练剑术，赚取赏金', ok: { fx: { silver: 3, health: -6, dignity: 1 }, text: '故意放水让胖老爷赢了两招，他哈哈大笑赏给你三枚银先令。' } },
      { label: '在宴厅边缘冷眼观察权贵动向，结交管家', ok: { fx: { dignity: 3, pressure: -4 }, text: '杯酒寒暄之间，你又摸清了几条庄园里的暗流。' } }
    ]
  },

  /* ===================== 换季急报（crisis） ===================== */
  {
    id: 'k_cri_vagrant', title: '午夜砸门：流浪法搜捕队', loc: 'home', origin: ['knight'], seal: 'scales', crisis: true, once: false, cooldown: 3, priority: 9,
    req: { min: { pressure: 50 } },
    text: '子夜时分，马厩木门被长矛砸得震天响！马丁的法警和黑崖私兵举着火把围住白鹿后院，高喊着要拿《劳工法令》捉拿无主流浪逃兵，烧红的铁印在黑夜里亮得刺眼。',
    choices: [
      { label: '从窗户扔下五枚银先令打发领队法警滚蛋', cost: 5,
        ok: { fx: { pressure: -18 }, text: '领队掂了掂钱袋，骂了句「算你识相」便带人收队。买命的钱永远最贵。' } },
      { label: '亮出男爵夫人暗庇或庄园请柬，冷声喝退私兵', req: { flags: ['manorPass'] },
        ok: { fx: { pressure: -20, dignity: 5 }, text: '黑崖纹章牌在火光下寒光一闪，私兵队长立刻缩回脖子，带着法警灰溜溜退走。' } },
      { label: '拔剑踹开木门硬杀出重围，震慑搜捕队', check: { stat: 'health', dc: 65 },
        ok: { fx: { pressure: -14, infamy: 6, poise: -4, health: -6 }, text: '你一剑劈断领队的长矛杆，浑身杀气吓得法警连退三步。这夜没人敢再上前一步。' },
        fail: { fx: { health: -14, pressure: 6, dignity: -5 }, text: '你翻过屋顶逃进暗巷，左臂被铁钩划开一道血口，追杀的风声更紧了。' } }
    ]
  },
  {
    id: 'k_cri_deserters', title: '血仇上门：旧连队寻衅', loc: 'home', origin: ['knight'], seal: 'prism', crisis: true, once: false, cooldown: 3, priority: 8,
    req: { max: { poise: 38 } },
    text: '你在河谷里嗜血狠辣的名声招来了恶果——三名被你抢过财货的溃兵和欠债苦主趁夜摸进马厩，刀锋直指你的咽喉：「黑崖疯狗，今晚拿你的血祭我们死去的兄弟！」',
    choices: [
      { label: '甩出六枚银先令买和解，息事宁人', cost: 6,
        ok: { fx: { poise: 4, sanity: -2 }, text: '他们抓起沾汗的银币冷哼一声退进夜雾，临走前啐了一口：「下回没这么便宜。」' } },
      { label: '迎着刀锋反杀，把领头恶棍按在马槽里折断手腕', check: { stat: 'health', dc: 62 },
        ok: { fx: { poise: -8, infamy: 7, health: -6, pressure: -6 }, text: '惨叫声惊飞屋檐寒鸦。剩下的两人吓破胆逃入黑夜，你喘着粗气，手背溅满滚烫的血。' },
        fail: { fx: { health: -15, silver: -4, sanity: -6 }, text: '混战中你肋下挨了一刀，枕头底下四枚银先令也被趁乱抢走。' } }
    ]
  },
  {
    id: 'k_cri_arrow_wound', title: '普瓦捷旧箭伤溃烂', loc: 'home', origin: ['knight'], seal: 'prism', crisis: true, once: false, cooldown: 3, priority: 7,
    req: { max: { health: 45 } },
    text: '潮湿寒气钻进肩头陈年箭伤，伤口化脓发烫，你高烧得连剑柄都握不稳，眼前不断闪回法兰西泥泞战场上堆成山的断肢。',
    choices: [
      { label: '连夜花三枚银先令请维拉用烈酒与金创草膏刮骨疗毒', cost: 3, veraPrice: true, req: { not: ['veraGone'] },
        ok: { fx: { health: 20, sanity: 6 }, text: '烧红的匕首刮去腐肉，剧痛让你几乎咬碎木棍，但天亮时高烧总算退了下来。' } },
      { label: '灌下廉价烈麦酒硬扛到天明',
        ok: { fx: { health: 8, sanity: -5 }, text: '你在冷汗与噩梦里熬过整夜，好歹没真死在发霉的草堆里。' } }
    ]
  },
  {
    id: 'k_cri_lady_call', title: '子夜暗信：暖阁再召', loc: 'home', origin: ['knight'], seal: 'rose', crisis: true, once: true, priority: 7,
    req: { season: [4, 8], flags: ['kLadyPatron'] },
    text: '黑崖夫人的贴身女仆趁夜从门缝塞进一枚金扣与密信：「老男爵明夜赴郡城赴宴，夫人备好了温水浴桶与八枚足银，命你子夜翻墙入暖阁伺候。若敢推辞，夫人便收回庄园保书。」',
    choices: [
      { label: '吞下屈辱翻墙入暖阁，在丝绒与红烛间换取八枚银先令',
        ok: { fx: { silver: 8, poise: -10, infamy: 5, pressure: -10, sanity: -4 }, trait: ['gilded_stallion'], set: ['hadIntimacy'], text: '玫瑰香膏与酒气淹没了整夜。黎明前你攥着八枚滚烫的银先令跳出暖阁高墙，脖颈上留着她咬出的暗红齿痕。' } },
      { label: '当场折断金扣扔回门外，宁可失去庇护也不做她的笼中猎犬',
        ok: { fx: { poise: 10, dignity: 6, pressure: 10 }, clear: ['kLadyPatron'], text: '女仆脸色大变仓皇逃走。寒风灌进马厩，你终于重新站直了脊梁——哪怕明早黑崖的搜捕会加倍扑来。' } }
    ]
  },
  {
    id: 'k_cri_summons', title: '主教行宫敕令终审通牒', loc: 'home', origin: ['knight'], seal: 'scales', crisis: true, once: true, priority: 5,
    req: { season: [8, 8] },
    text: '主教行宫的红蜡通牒已张贴在圣裘德钟楼：下季收束日，在行宫石阶前公开验银颁布「合法身份敕令」并核定黑崖封地继承权。罗兰和黑崖法务官已重金疏通了教区书吏，誓要把洗衣妇的私生子彻底踩死在泥里。',
    choices: [
      { label: '花五枚银先令提前疏通主教府敕令书吏，砍掉冗费', cost: 5,
        ok: { set: ['hasAdvocate'], text: '书吏收下银子压低声音：「放心，终审门槛我替你硬生生压低六枚银先令，剩下的银子靠你自己凑齐。」' } },
      { label: '请退伍同袍与老街坊联名按印作保，壮大声势',
        ok: { fx: { dignity: 5, poise: 4, sanity: -3 }, set: ['kBrotherhood'], text: '十几个普瓦捷老兵披上旧战袍拍着胸脯立誓，终审那天一定扛着长矛给你压阵。' } },
      { label: '磨亮断剑与父亲旧盾，准备单枪匹马踏上石阶',
        ok: { fx: { poise: 6, sanity: 5 }, text: '铁刃泛着冷光。这一仗，从普瓦捷泥坑一直打到了圣裘德的石阶。' } }
    ]
  }
];
