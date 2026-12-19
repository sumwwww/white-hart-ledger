import type { Difficulty, Fx, LocKey, NpcDelta, NpcId, OriginId, SealKey } from './schema';

export const VERSION = '3.2.0';

export const CFG = {
  target: 60,
  ironTarget: 68,
  seasons: 10,
  ap: 3,
  nightAp: 1,
  startYear: 1362,
  start: { silver: 18, dignity: 58, infamy: 15, sanity: 78, pressure: 24, health: 86, heart: 55, poise: 65 },
  perSeason: { sanity: -5, sanityWinter: -9, infamy: -1, pressure: 9, healthWinter: -5 },
  check: { base: 50, k: 2, min: 5, max: 95, dazedAt: 30, dazedPenalty: 15, sickAt: 35, sickPenalty: 15 },
  crash: { sanity: 0, health: 0, infamy: 90, pressure: 100, dignity: 16, debtSeasons: 3, maxDebt: 48, poise: 5 },
  debtInterest: 0.35,
  slots: 5,
  heldSusGain: 2,
  stealAt: 90,
  rest: { sanity: 11, health: 10 },
  gift: { cost: 2, aff: 9, sus: -4 },
  gossip: { infamy: 3, aff: -6, sus: 8 },
  scheme: { cost: 3, base: 78, failSus: 15, failInfamy: 4, failAff: -5 }
} as const;

export const DIFFICULTIES: Record<Difficulty, { name: string; sub: string; target: number; upkeepMod: number; pressureMod: number }> = {
  chronicle: {
    name: '编年史模式',
    sub: '高难写实 · 目标 60 银先令 · 步步惊心但可破局',
    target: CFG.target,
    upkeepMod: 0,
    pressureMod: 0
  },
  ironblood: {
    name: '铁血乱世',
    sub: '极度残酷 · 目标 68 银先令 · 隐藏胜率 · 税压加剧',
    target: CFG.ironTarget,
    upkeepMod: 1,
    pressureMod: 2
  }
};

export const SEASONS = ['春', '夏', '秋', '冬'] as const;

export const STATS: Record<string, { name: string; short?: string; unit?: string; rule: string }> = {
  silver: { name: '银先令', short: '先令', rule: '十季终审前须凑齐目标银先令。若结账后为负，可借高利贷续命；若复利债务达 48 银先令或连欠 3 季，将签下《银坊债奴》或《债役契》提前崩盘。' },
  dignity: { name: '体面', rule: '体面 ≥70 每季酒馆多赚 2 银先令；低于 35 客流流失。降至 16 以下（或体面 ≤28 且恶名 ≥78）将遭《纸帽游街》没收寡妇产。' },
  infamy: { name: '恶名', rule: '恶名 ≥70 将引来教会宗教巡视；达到 90 将被宗教法庭判处《白衣苦修》提前崩盘。' },
  sanity: { name: '理智', rule: '换季自然消耗（冬日与染血负罪感加剧）。≤30 进入恍惚（检定胜算 −15%）；归零送入《疯妇塔》。' },
  pressure: { name: '压迫度', unit: '%', rule: '休伯特与河谷恶势力的夺产逼迫，每季递增。≥50/75 触发砸门与夺钥急报；达 100% 提前夺产。' },
  health: { name: '体魄', rule: '寒冬、挨饿、疫坑与殴打会损耗体魄。≤35 进入病弱状态（检定胜算 −15%）；归零将触发《冬疫枯骨》冻饿病毙。' },
  heart: { name: '心肠', rule: '良知与铁血的灵魂刻度（100 慈悲 ↔ 0 铁血）。行善往往昂贵且吃亏；冷血放贷、掺假、卖人来钱极快，心肠 ≤25 将烙下「铁石寡妇」印记并改写人物态度与结局。' },
  poise: { name: '自持', rule: '身体自由与欲海沉沦的撕裂轴（100 孤高自持 ↔ 0 纵欲沉沦）。放纵出卖身体可换取巨额银钱、免税与喘息，但自持 ≤30 会引爆权贵争食、孕事惊魂与恶名反噬，跌至 5 以下将触发《欲海撕裂》；死守自持（≥75）却会招致垂涎者恼羞成怒的全面报复（压迫加剧、孤寒耗心、失去庇护与温暖），考验这一切究竟值不值得坚守。' },
  aff: { name: '情谊', rule: '情谊越高人物台词越松弛，达 45~75 解锁专属深线、深夜剧场与终审结局。' },
  sus: { name: '戒心', rule: '持有某人把柄每季令其戒心 +2；戒心 ≥75 触发警觉台词，达 90 将暗中反噬偷回把柄。' }
};

/* ---------- 四档衣冠与生活水准（贫穷 vs 奢靡核心阶层系统） ---------- */
export interface TierDef {
  level: 0 | 1 | 2 | 3;
  name: string;
  tag: string;
  buyCost: number;
  upkeep: number;
  winterExtra: number;
  dignityPerSeason: number;
  healthPerSeason: number;
  sanityPerSeason: number;
  desc: string;
  accessNote: string;
}

export const TIERS: TierDef[] = [
  {
    level: 0,
    name: '褴褛乞食',
    tag: '极贫',
    buyCost: 0,
    upkeep: 0,
    winterExtra: 0,
    dignityPerSeason: -8,
    healthPerSeason: -10,
    sanityPerSeason: -4,
    desc: '啃锯末黑面包、烧湿柴熬夜，披着补丁麻布裙。一文不花，却在冷眼与饥寒中迅速凋枯。',
    accessNote: '仅限底层泥沼 · 上层见之驱逐'
  },
  {
    level: 1,
    name: '粗麻温饱',
    tag: '平民',
    buyCost: 0,
    upkeep: 3,
    winterExtra: 2,
    dignityPerSeason: 0,
    healthPerSeason: 0,
    sanityPerSeason: 0,
    desc: '粗羊毛裙、麦粥与干柴，勉强维持酒馆老板娘的体面，却永远隔着石墙仰望上层烛火。',
    accessNote: '底层自由通行 · 上层需贿赂或保人'
  },
  {
    level: 2,
    name: '呢绒体面',
    tag: '商贾',
    buyCost: 6,
    upkeep: 5,
    winterExtra: 2,
    dignityPerSeason: 3,
    healthPerSeason: 2,
    sanityPerSeason: 1,
    desc: '佛兰德斯染呢斗篷、银扣鞋与白面包热肉汤。门卫不再拿长矛拦你，银坊掌柜会替你拉椅子。',
    accessNote: '自由出入「主教行宫与银坊」'
  },
  {
    level: 3,
    name: '丝绒珠翠',
    tag: '奢靡',
    buyCost: 12,
    upkeep: 8,
    winterExtra: 2,
    dignityPerSeason: 6,
    healthPerSeason: 3,
    sanityPerSeason: 3,
    desc: '深绯天鹅绒长裙、貂皮领与珍珠头纱，一季开销抵得上流民全家三年嚼用。却让你推开贵族夜宴的大门。',
    accessNote: '自由出入「黑崖庄园宴厅」与上层豪赌'
  }
];

/* ---------- 永久特质与创伤烙印（Scars & Traits） ---------- */
export interface TraitDef {
  id: string;
  name: string;
  tone: 'scar' | 'dark' | 'mercy' | 'gilded';
  desc: string;
  effectText: string;
}

export const TRAITS: Record<string, TraitDef> = {
  cold_heart: {
    id: 'cold_heart', name: '铁石寡妇', tone: 'dark',
    desc: '你的心肠在寒冬与算计里彻底冷透。穷人怕你，恶棍敬你。',
    effectText: '压迫度增速 −2% · 恶名/冷酷检定 +12% · 穷邻情谊难升'
  },
  mercy_wound: {
    id: 'mercy_wound', name: '心软的伤疤', tone: 'mercy',
    desc: '你在这吃人的世道里替不该救的人付过真金白银。恶人觉得你好捏，苦人却暗中记你恩情。',
    effectText: '体面每季 +2 · 压迫度增速 +1% · 解锁底层报恩暗线'
  },
  blood_ledger: {
    id: 'blood_ledger', name: '染血账本', tone: 'scar',
    desc: '账页缝里渗过人命。夜深时你总听见河水拍打尸骨的声响。',
    effectText: '压迫度增速 −2% · 每季理智额外 −2'
  },
  velvet_bait: {
    id: 'velvet_bait', name: '丝绒诱饵', tone: 'gilded',
    desc: '你在贵族宴厅的烛火与酒气里学会了拿眼神与手腕换取筹码。',
    effectText: '上层庄园/贵族检定 +15% · 每季恶名 +2'
  },
  plague_scar: {
    id: 'plague_scar', name: '冬疫伤肺', tone: 'scar',
    desc: '城外疫坑的寒毒钻进了肺腑，每逢入冬便咳出血丝。',
    effectText: '寒冬体魄额外 −5 · 需在后巷/行宫花重金根治'
  },
  usury_mark: {
    id: 'usury_mark', name: '银坊债印', tone: 'scar',
    desc: '伦巴第放贷人的红蜡印烫在你的借据上，全城债主都知道你在钢丝上走路。',
    effectText: '体面每季 −2 · 解锁银坊铁笼深夜剧场'
  },
  corrupted_altar: {
    id: 'corrupted_altar', name: '亵圣余温', tone: 'dark',
    desc: '告解室格栅后的低喘与黑袍下的颤抖，让你和司铎再也洗不清罪孽。',
    effectText: '托马斯深线与终审教会质询触发禁忌反转'
  },
  slum_patron: {
    id: 'slum_patron', name: '疫坑暗主', tone: 'dark',
    desc: '城外流民棚的剥尸贩与逃奴替你盯梢河谷风声，你成了泥沼里的地下庇护人。',
    effectText: '暗中设局胜算 +15% · 暗巷/疫坑收益提升'
  },
  gilded_envy: {
    id: 'gilded_envy', name: '由奢入俭之痛', tone: 'gilded',
    desc: '穿过丝绒与貂皮、尝过香料红酒后，再端起发馊的粗麦粥，屈辱感像刀子刮着骨头。',
    effectText: '衣冠低于「呢绒体面」时每季理智额外 −4'
  },
  iron_nerve: {
    id: 'iron_nerve', name: '冷血账房', tone: 'dark',
    desc: '在几次濒死危机里你连手都没抖过。如今满堂老爷的威吓也难动摇你半分。',
    effectText: '全检定胜算 +8% · 终审银款门槛 −4'
  },
  unbroken_will: {
    id: 'unbroken_will', name: '孤灯自持', tone: 'mercy',
    desc: '你一次次把伸向领口的脏手和满袋足银推了回去，代价是无休止的寒冬、排挤与孤绝。',
    effectText: '每季体面 +3 · 但压迫度增速 +2%、理智额外 −2（坚守自由的沉重代价）'
  },
  crimson_allure: {
    id: 'crimson_allure', name: '红烛纵欲', tone: 'gilded',
    desc: '你尝到了拿身体与欲念撬动钱袋和权力的甜头，却也闻见群狼在床榻边互相低吼的血腥味。',
    effectText: '权色周旋/上层检定 +15% · 但每季恶名 +3、随时引爆情敌争食与孕事惊魂'
  },
  scorned_prey: {
    id: 'scorned_prey', name: '众矢之的', tone: 'scar',
    desc: '接连拂了老爷、税吏与富商的兴致后，河谷男人们正默契地联手断你活路。',
    effectText: '酒馆每季毛利 −1 · 压迫度增速 +2%（不肯屈服的现实报复）'
  },
  oath_keeper: {
    id: 'oath_keeper', name: '铁誓野种', tone: 'mercy',
    desc: '你一个洗衣妇生出的私生子，偏偏死守着连真骑士都拿来擦靴的戒律。贵族视你为蠢驴，却又隐隐畏惧你绝不低头的眼神。',
    effectText: '每季体面 +3 · 但追杀增速 +2%、理智额外 −2（坚守骑士守则的孤寒代价）'
  },
  blood_hound: {
    id: 'blood_hound', name: '黑崖疯犬', tone: 'dark',
    desc: '你脱掉了那层虚伪的骑士皮，重新变回法兰西战壕里见血封喉的恶狼。恶徒怕你，仇家也在暗处磨刀。',
    effectText: '恶名/武力检定 +15% · 每季恶名 +2 · 随时引爆血仇反噬'
  },
  gilded_stallion: {
    id: 'gilded_stallion', name: '丝绒面首', tone: 'gilded',
    desc: '你在黑崖暖阁的红烛与香膏里学会了拿年轻躯体换取金币与门路。贵妇们爱你的伤疤，老爷们恨不得阉了你。',
    effectText: '上层庄园/贵族检定 +15% · 每季恶名 +2'
  }
};

/* ---------- 1362–1365 宏观历史灾变牌组 ---------- */
export interface DisasterDef {
  id: string;
  name: string;
  yearTag: string;
  desc: string;
  effectSummary: string;
  grossMod?: number;
  taxMod?: number;
  upkeepMod?: number;
  pressureMod?: number;
  healthMod?: number;
  infamyMod?: number;
  luxuryBonus?: number;
}

export const DISASTERS: DisasterDef[] = [
  {
    id: 'calm_spring', name: '河谷清丈', yearTag: '1362 春',
    desc: '瘟疫初歇，领主重新清丈地契与寡妇产。白鹿门板上的传票墨迹未干。',
    effectSummary: '常规开局 · 无额外天灾减益'
  },
  {
    id: 'great_wind', name: '圣毛鲁斯大风暴', yearTag: '史实飓风',
    desc: '百年罕见的黑风掀翻教堂铅顶与半数民居。贵族在石堡烤火取乐，泥屋瓦片却砸死了三个长工。',
    effectSummary: '酒馆修缮额外 −4 银先令 · 寒风损体魄 −4',
    upkeepMod: -4, healthMod: -4
  },
  {
    id: 'second_plague', name: '二次黑死病复发', yearTag: '童疫肆虐',
    desc: '1362 年「童疫」回潮，河谷再度竖起红十字封门桩。富商逃去高地行宫，酒馆客流腰斩，药价翻倍。',
    effectSummary: '酒馆毛利 −3 · 换季体魄 −6 · 黑市药价暴涨',
    grossMod: -3, healthMod: -6
  },
  {
    id: 'war_tax', name: '百年战争急征人头税', yearTag: '王室苛捐',
    desc: '爱德华三世筹措法兰西军费，税吏带长矛兵逐户敲门，交不出足银的农夫直接拉走耕牛。',
    effectSummary: '本季额外军税 −4 银先令',
    taxMod: -4
  },
  {
    id: 'winter_famine', name: '极寒黑麦绝收', yearTag: '大饥荒',
    desc: '连月冻雨烂光秋麦，城外疫坑出现啃树皮与抢尸衣的饥民；而黑崖庄园地窖里堆满陈年小麦。',
    effectSummary: '口粮柴薪暴涨 −4 银先令 · 体魄 −5',
    upkeepMod: -4, healthMod: -5
  },
  {
    id: 'free_company', name: '溃兵自由连队过境', yearTag: '兵祸劫掠',
    desc: '从法国撤回的雇佣兵团沿着河谷抢粮劫色，休伯特趁机勾结悍匪在白鹿门外叫嚣。',
    effectSummary: '本季压迫度额外 +6% · 暗巷暴利与血险并存',
    pressureMod: 6
  },
  {
    id: 'bishop_feast', name: '郡城主教大巡宴', yearTag: '朱门酒肉',
    desc: '主教仪仗披金挂银巡视河谷，底层被强征「迎驾捐」；而上层庄园与行宫彻夜豪宴，挥金如土。',
    effectSummary: '底层迎驾捐 −3 银先令 · 上层庄园/行宫收益大增',
    taxMod: -3, luxuryBonus: 4
  },
  {
    id: 'silver_debase', name: '劣币剪边风潮', yearTag: '金融动荡',
    desc: '市面流通大量被剪掉银边的轻币，银坊拒收散碎铜板，普通酒客却拿假币糊弄账台。',
    effectSummary: '酒馆毛利 −2 · 黑市倒卖套利暴涨',
    grossMod: -2
  },
  {
    id: 'witch_hunt', name: '教区异端严查', yearTag: '宗教恐慌',
    desc: '传唤吏挨家搜查草药、私生子与亵渎言论，人人互相告密换赏钱，孤身寡妇首当其冲。',
    effectSummary: '本季恶名额外 +5 · 高恶名者危在旦夕',
    infamyMod: 5
  },
  {
    id: 'reckoning_eve', name: '终审前夕铁锤将落', yearTag: '最后通牒',
    desc: '河谷钟楼已挂出终审名录。休伯特花重金买通证人，黑崖庄园与教堂都在等白鹿易主。',
    effectSummary: '压迫度额外 +6% · 决胜最后时刻',
    pressureMod: 6
  }
];

/* ---------- 自由生计 / 暗黑营生（沙盒主动玩法） ---------- */
export interface VentureDef {
  id: 'adulterate' | 'usury_lend' | 'dice_den' | 'smuggle_relic' | 'host_salon';
  name: string;
  tag: string;
  apType: 'day' | 'night';
  cost: number;
  desc: string;
  hint: string;
}

export const VENTURES: VentureDef[] = [
  {
    id: 'adulterate', name: '麦酒掺铅糖与苦艾', tag: '暴利脏活', apType: 'day', cost: 0,
    desc: '往快发酸的劣酒里加铅白提甜、苦艾提烈，糊弄底层雇工与醉汉。',
    hint: '耗 1 昼行 · 赚 5~7 银先令 · 心肠 −8 · 恶名 +6（有中毒丑闻风险）'
  },
  {
    id: 'usury_lend', name: '向穷邻私放印子钱', tag: '血汗复利', apType: 'day', cost: 5,
    desc: '趁饥荒把 5 银先令借给快交不起租的村邻，下季连本带利逼回 9 银先令。',
    hint: '投 5 银先令 · 下季收回 +9 · 心肠 −10 · 恶名 +5'
  },
  {
    id: 'dice_den', name: '暗巷地下骰局豪赌', tag: '刀口舔血', apType: 'night', cost: 5,
    desc: '提灯钻进暗巷地窖，与溃兵、马夫和落魄骑士掷骨骰。可凭狠辣手段出老千。',
    hint: '耗 1 深夜 · 押 5 银先令 · 赢赚 +11（输则血本无归）'
  },
  {
    id: 'smuggle_relic', name: '倒卖走私黑货与假圣骸', tag: '行情套利', apType: 'night', cost: 4,
    desc: '在封锁线与行宫阴影间倒手镀银猪骨、染血银器与禁药。灾变越重利润越高。',
    hint: '耗 1 深夜 · 投 4 银先令 · 赚 8~13 银先令（失手遭重罚）'
  },
  {
    id: 'host_salon', name: '楼上红酒密宴拉拢', tag: '权谋社交', apType: 'night', cost: 5,
    desc: '置办炙肉与加斯科涅红酒，深夜密邀一位河谷要人上楼私谈，借酒套话压势。',
    hint: '耗 1 深夜 · 耗 5 银先令 · 压迫度 −10% · 全员体面与关键情谊上升'
  }
];

export interface UpgradeDef {
  id: string;
  flag: string;
  name: string;
  cost: number;
  desc: string;
  effectText: string;
}

export const UPGRADES: UpgradeDef[] = [
  { id: 'rooms', flag: 'upgRooms', name: '修缮楼上雅间', cost: 14, desc: '换掉霉烂草垫、挂起厚呢窗帘吸引富商包房，却也会招来休伯特与恶棍更贪婪的窥视。', effectText: '每季毛利 +2 银先令 · 压迫度增速 +1%' },
  { id: 'guards', flag: 'upgGuards', name: '雇佣退伍长矛手', cost: 13, desc: '花重金雇两名在法国见过血的退伍佣兵守夜，磨坊地痞不敢轻易砸门。', effectText: '每季压迫度增速 −4%' },
  { id: 'advocate', flag: 'hasAdvocate', name: '预聘郡城老讼师', cost: 10, desc: '提前重金聘请熟悉习惯法漏洞的老讼师，终审时砍掉诉讼杂费。', effectText: '终审银先令门槛永久 −6' }
];

export const BUFF_LABELS: Record<string, { label: string; tone: 'good' | 'dark' | 'warn' }> = {
  upgRooms: { label: '雅间进账 +2', tone: 'good' },
  upgGuards: { label: '护卫压制', tone: 'good' },
  hasAdvocate: { label: '讼师门槛 −6', tone: 'good' },
  cellarRepaired: { label: '酒窖修缮 +1', tone: 'good' },
  inesPartner: { label: '伊内丝二掌柜', tone: 'good' },
  inesSaved: { label: '伊内丝死忠', tone: 'good' },
  cheapGrain: { label: '低价黑麦 +1', tone: 'good' },
  maltStock: { label: '下季麦芽 +5', tone: 'good' },
  loanOut: { label: '印子钱待收 +9', tone: 'dark' },
  martinLeashed: { label: '马丁免税', tone: 'good' },
  martinFavour: { label: '楼上免税契', tone: 'warn' },
  martinOwes: { label: '马丁人情减税', tone: 'good' },
  taxBribed: { label: '本季改账免税', tone: 'good' },
  rolandPatron: { label: '罗兰保书', tone: 'good' },
  rolandOwes: { label: '罗兰欠人情', tone: 'good' },
  rolandBetrothed: { label: '骑士铁手套', tone: 'dark' },
  rolandSpurned: { label: '罗兰记仇', tone: 'warn' },
  rolandEnemy: { label: '罗兰死敌', tone: 'warn' },
  veraPartner: { label: '黑药分成 +3', tone: 'dark' },
  veraDiscount: { label: '维拉半价药', tone: 'good' },
  thomasWitness: { label: '教区贞洁证', tone: 'good' },
  thomasBond: { label: '神父暗情', tone: 'dark' },
  grainWitness: { label: '卖谷人作保', tone: 'good' },
  seekWitness: { label: '街坊助讼人', tone: 'good' },
  hubertExposed: { label: '伪契已败露', tone: 'good' },
  hubertDoubted: { label: '地契遭疑', tone: 'good' },
  notaryDead: { label: '河底浮尸愧疚', tone: 'warn' },
  gossipEdge: { label: '设局胜算 +15%', tone: 'good' },
  manorPass: { label: '庄园请柬', tone: 'dark' },
  palacePass: { label: '银坊荐信', tone: 'good' },
  kShieldBack: { label: '父盾归位 +1', tone: 'good' },
  kBaptismProof: { label: '洗礼副册在手', tone: 'good' },
  kLadyPatron: { label: '男爵夫人暗庇', tone: 'dark' },
  kRolandDead: { label: '手刃罗兰', tone: 'dark' },
  kInesOath: { label: '阁楼之约', tone: 'good' },
  kBrotherhood: { label: '退伍同袍照应', tone: 'good' },
  kBaronFeared: { label: '震慑黑崖', tone: 'good' }
};

export interface LocDef {
  name: string;
  seal: SealKey;
  cat: string;
  hint: string;
  art: string;
  realm: 'low' | 'high';
  minTier?: number;
  bribeCost?: number;
}

export const LOCS: Record<LocKey, LocDef> = {
  tavern: { name: '白鹿酒馆', seal: 'moon', cat: '厅堂见闻', hint: '卖酒记账 · 楼上私话', art: 'tavern', realm: 'low' },
  church: { name: '教区教堂', seal: 'chalice', cat: '教区秘闻', hint: '告解赦免 · 圣坛黑账', art: 'church', realm: 'low' },
  market: { name: '泥泞集市', seal: 'scales', cat: '集市见闻', hint: '周转买卖 · 税吏绞架', art: 'market', realm: 'low' },
  alley: { name: '暗巷后院', seal: 'rose', cat: '暗巷密事', hint: '黑市禁药 · 高危血钱', art: 'alley', realm: 'low' },
  slum: { name: '城外疫坑', seal: 'prism', cat: '底层炼狱', hint: '锯末流民 · 死人财与人性拷问', art: 'slum', realm: 'low' },
  palace: { name: '主教行宫与银坊', seal: 'chalice', cat: '鎏金圣殿', hint: '赎罪拍卖 · 复利银秤与金圣皿', art: 'palace', realm: 'high', minTier: 2, bribeCost: 3 },
  manor: { name: '黑崖庄园宴厅', seal: 'hart', cat: '朱门奢宴', hint: '丝绒孔雀 · 贵族赌局与权色交易', art: 'manor', realm: 'high', minTier: 3, bribeCost: 6 },
  home: { name: '账房', seal: 'hart', cat: '急报', hint: '', art: 'tavern', realm: 'low' }
};

export const SEALS: Record<SealKey, { name: string; use: string; symbol: string }> = {
  hart: { name: '白鹿星盘印', use: '启封账簿 · 庄园权柄 · 身份徽记', symbol: '星盘 · 鹿角 · 冠冕' },
  rose: { name: '荆棘玫瑰印', use: '把柄密档 · 暗巷情欲与毒药', symbol: '蔷薇 · 丝带 · 荆棘' },
  scales: { name: '星秤裁决印', use: '恶意逼账 · 终审公堂 · 银坊放贷', symbol: '星秤 · 弯月 · 蚀环' },
  chalice: { name: '圣窗流光印', use: '教区教堂 · 主教行宫 · 告解暗室', symbol: '花窗 · 圣杯 · 流光' },
  moon: { name: '流云新月印', use: '白鹿雨夜 · 深夜密行 · 醉酒密谈', symbol: '山峦 · 弯月 · 流云' },
  prism: { name: '星云棱镜印', use: '城外疫坑 · 四季灾变 · 宿命烙印', symbol: '棱镜 · 星轨 · 丝云' }
};

export interface OriginDef {
  id: OriginId;
  name: string;
  who: string;
  img: string;
  locked: boolean;
  pitch: string;
}

export const ORIGINS: OriginDef[] = [
  { id: 'knight', name: '私生佣兵', who: '加文（Wave 3 · 血脉与铁誓篇）', img: 'id_knight', locked: false, pitch: '生锈锁甲与被吞没的法兰西血饷。在马厩泥泞、黑拳赌斗与黑崖夫人锦缎暖阁之间，十季凑齐目标银先令买下合法身份敕令——守住无人承认的骑士铁誓，或化身撕碎一切的疯犬。' },
  { id: 'widow', name: '年轻寡妇', who: '玛格丽特（旗舰完全体）', img: 'id_widow', locked: false, pitch: '瘟疫带走丈夫，小叔子带着伪契登门。在泥沼疫坑与黑崖庄园的撕裂深渊中，十季凑齐目标银先令——或者把良知典当殆尽，成为更狠的猎手。' },
  { id: 'monk', name: '抄写修士', who: '修道院抄书人 · 安塞尔姆', img: 'id_monk', locked: true, pitch: '【Wave 3 即将解锁】寒窗刮改羊皮纸遗嘱，在禁书、异端审讯与主教行宫酒肉间窃权脱籍。' },
  { id: 'merchant', name: '行脚黑商', who: '瘟疫封城间的走私客 · 巴托洛缪', img: 'id_merchant', locked: true, pitch: '【Wave 3 即将解锁】穿梭饥荒封城与郡城豪宅，倒卖假圣骸、走私丝绸与死人横财。' }
];

export interface NpcDef {
  id: NpcId;
  name: string;
  role: string;
  img: string;
  seal: SealKey;
  init: { aff: number; sus: number };
  proof: string;
  hint: string;
  favor: { name: string; hint: string; cost?: number; minAff?: number };
  lines: { low: string; mid: string; high: string; wary: string; ruthless?: string };
  gift: Fx;
  gossip: Fx;
}

export const NPCS: NpcDef[] = [
  {
    id: 'hubert', name: '休伯特', role: '亡夫的弟弟', img: 'npc_hubert', seal: 'scales',
    init: { aff: 18, sus: 56 }, proof: 'forged_deed',
    hint: '他把那张地契贴在胸口，却死活不让人核对落款日期和公证人。',
    favor: { name: '放话搅黄债局', hint: '恶名 +2 · 压迫度 −7% · 休伯特戒心 +6' },
    lines: {
      low: '「嫂子，我哥入土都半年了，你腰间那串钥匙磨得发亮，夜里床板却凉得像停尸房。识相点，人和酒馆一起交出来，省得上公堂丢脸。」',
      mid: '「别拿你那双寡妇眼瞪我。你男人咽气前欠我三桶麦酒钱，还有替他打棺材的银子——你拿什么还？拿你这身细皮嫩肉？」',
      high: '「……你倒酒的手比我哥稳多了。行了，别那么看着我。今天我不是来催债的，我就坐这儿喝两杯。你要是愿意坐过来，也行。」',
      wary: '「你在背地里打听谁给我写的地契？骚蹄子，等终审把你扒干净赶出河谷，我看你还能冲谁笑。」',
      ruthless: '「啧，听说你放印子钱把鞋匠逼得吊了梁？……嫂子，我以前小瞧你了，你这副心肠比咱家老头子还黑。」'
    },
    gift: { pressure: -3 }, gossip: { pressure: -6 }
  },
  {
    id: 'martin', name: '马丁税吏', role: '教区收税人', img: 'npc_martin', seal: 'scales',
    init: { aff: 28, sus: 38 }, proof: 'double_tax',
    hint: '他那双沾满墨水的胖手总护着袖里的私账，公库收一半，他自己吞一半。',
    favor: { name: '塞钱暗改税单', hint: '消耗 2 银先令 · 本季免缴什一税 · 恶名 +2', cost: 2 },
    lines: {
      low: '「我只认蜡印和足银。寡妇哭得再好看，教区书记也不拿眼泪抵什一税。」',
      mid: '「账本是死的，人是活的嘛，玛格丽特。你要是肯把晚上的门留条缝，这季的麦酒税，我笔尖一抖就能少写两行。」',
      high: '「这季的催缴单我压在枕头底下了。别急着谢我——这河谷里，人情比高利贷利息重，慢慢还，有的是夜。」',
      wary: '「听说你在翻我的旧税票？去年有个磨坊主也爱多管闲事，后来喝醉了掉进水车底下，骨头捞出来都没拼全。」',
      ruthless: '「哈哈，现在河谷里骂你黑心的声音都快盖过骂我了！来来，同道中人，银坊那边有笔好生意正缺你这种狠角色。」'
    },
    gift: {}, gossip: { infamy: 1 }
  },
  {
    id: 'ines', name: '伊内丝', role: '酒馆女侍', img: 'npc_ines', seal: 'moon',
    init: { aff: 45, sus: 20 }, proof: 'silver_spoon',
    hint: '她总在客人烂醉脱衣时顺手摸走值钱的小玩意，围裙口袋永远鼓着。',
    favor: { name: '买楼上枕边情报', hint: '消耗 1 银先令 · 设局胜算 +15% · 情谊 +4', cost: 1 },
    lines: {
      low: '「工钱按季结清，酒鬼摸屁股我拿木勺敲，别的闲事别叫我沾手。在这破河谷，多长一只眼睛死得快。」',
      mid: '「楼上那帮老爷脱了裤子嘴就松。您想知道谁欠了赌债、谁睡了谁的老婆，给两个铜板，我连他们喘气的声儿都学给您听。」',
      high: '「这河谷的男人全是一个德行——白天在教堂装圣徒，夜里钻进酒馆当牲口。夫人，咱们俩要是把他们裤裆里那点脏事全攥在手里，还怕谁？」',
      wary: '「您翻过我床底下的木箱了？行啊，夫人。下回楼上客人在酒里下药还是藏刀，您自己上去听吧。」',
      ruthless: '「夫人……刚才那个被您赶出柴房冻僵的流民丫头，才十四岁。您坐在账台后拨算盘的样子，真叫我脊背发凉。」'
    },
    gift: {}, gossip: {}
  },
  {
    id: 'thomas', name: '托马斯神父', role: '圣裘德教区神父', img: 'npc_thomas', seal: 'chalice',
    init: { aff: 38, sus: 28 }, proof: 'pawned_chalice',
    hint: '圣坛上的银圣杯被人换成了镀锡假货，他最近总往河对岸的暗娼与当铺跑。',
    favor: { name: '私下告解洗名', hint: '消耗 2 银先令 · 恶名 −8 · 理智 +4', cost: 2 },
    lines: {
      low: '「天主宽恕一切肉体的软弱，但教区的什一税和亡灵弥撒费，一个便士也不能少。」',
      mid: '「你来告解，却从不说夜里的念头。玛格丽特，守寡的女人最容易被魔鬼钻空子……坐近些，格栅隔着，我听不清你的呼吸。」',
      high: '「黑死病那年我把两百具发黑的尸体推下土坑，那时我就知道天主早不管圣裘德河谷了。可你每次走进教堂，我这身黑袍下面还是会发烫……」',
      wary: '「圣器室和账房都是教会的私产。你再往里探头，我就向总铎禀报你与后巷巫婆私通，让你赤脚穿白衣游街。」',
      ruthless: '「你眼里已经没有忏悔，只有价码了……可悲的是，哪怕知道你是毒蛇，我依然想听你在黑暗里唤我的名字。」'
    },
    gift: { dignity: 1 }, gossip: {}
  },
  {
    id: 'roland', name: '罗兰爵士', role: '黑崖庄园骑士', img: 'npc_roland', seal: 'hart',
    init: { aff: 24, sus: 42 }, proof: 'desert_roll',
    hint: '普瓦捷之战前夜他收了黑钱放走十一名庄园征兵，还在法国烧过整座修道院。',
    favor: { name: '借骑士威势压阵', hint: '需情谊 ≥35 · 压迫度 −12% · 情谊 −4', minAff: 35 },
    lines: {
      low: '「雪前把地租送到庄园。领主不在乎死的是你丈夫还是村里的老母牛，地租少一枚先令，我就牵你的酒桶抵账。」',
      mid: '「休伯特这种货色，在法国连给我牵马都不配，一剑鞘就能砸烂他的牙。你只要开口求我——当然，你知道我不要口头的谢。」',
      high: '「在法国围城时，城里的女人比城墙先撑不住。你倒硬气，腰板直得像把剑。我喜欢折断硬东西，也喜欢把它留在床边。」',
      wary: '「你在打听普瓦捷的兵册？寡妇，我杀过的法国农妇比你倒过的麦酒还多。别逼我在你脖子上来一下。」',
      ruthless: '「好一副冷血肠子。你若穿上丝绒裙来黑崖庄园的夜宴，那些满嘴仁义的老爷怕是要被你生吞活剥。」'
    },
    gift: {}, gossip: { pressure: 3 }
  },
  {
    id: 'vera', name: '维拉婆婆', role: '后巷草药商', img: 'npc_vera', seal: 'rose',
    init: { aff: 35, sus: 30 }, proof: 'forbidden_receipt',
    hint: '她靠给老爷们的情妇和修道院女仆配落胎药与慢毒发财，收据全藏在灶台砖缝里。',
    favor: { name: '暗购安神药与疗伤膏', hint: '消耗 3 银先令（半价优惠 1 先令）· 体魄 +14 · 获安神苦药', cost: 3 },
    lines: {
      low: '「先见足银再配药。我这儿不管救人灵魂，只管让该睡的睡、该流的流干净、该闭嘴的永远闭嘴。」',
      mid: '「安神的麦角、助兴的斑蝥、落胎的芸香、还有让恶棍吐血像得肺痨的乌头——你一个年轻寡妇守着酒馆，迟早每样都得买一瓶。」',
      high: '「我年轻时也像你，男人死了，婆家想把我按在谷仓里逼嫁。后来我往他粥里撒了半勺曼陀罗，整条河谷都说他是喝醉冻死的。丫头，心不狠，活不到明年开春。」',
      wary: '「翻我的收据？好啊，你去告我行巫。等我上了火刑架，我就当着主教的面喊出你买过什么药——看看谁先烧成灰。」',
      ruthless: '「嘿嘿，好丫头，你现在眼神跟我当年煮曼陀罗时一模一样。要买真货就来后屋，管够。」'
    },
    gift: { sanity: 2, health: 3 }, gossip: {}
  }
];

export interface ProofActionSpec {
  to?: string;
  fx?: Fx;
  npc?: Record<string, NpcDelta>;
  set?: string[];
  trait?: string[];
  queue?: [string, number][];
  text: string;
}

export interface ProofDef {
  name: string;
  target: NpcId;
  desc: string;
  reveal: ProofActionSpec;
  sell: ProofActionSpec;
  burn: ProofActionSpec;
}

export const PROOFS: Record<string, ProofDef> = {
  forged_deed: {
    name: '伪造的地契', target: 'hubert',
    desc: '地契落款是圣米迦勒节，你丈夫那时早已烂在棺材里九天。上面的公证人印章，是从河对岸一个因伪造被砍去右手拇指的骗子那里买来的。',
    reveal: {
      fx: { pressure: -38, dignity: 7, infamy: 2 }, npc: { hubert: { aff: -35, sus: 35 } }, set: ['hubertExposed'],
      text: '你在教堂前廊当众念出落款日期和葬礼名册。哄笑像冷水浇在休伯特头上，他想扑上来撕你的嘴，被两个差役反拧着胳膊按进泥里。'
    },
    sell: {
      to: '马丁税吏', fx: { silver: 9, infamy: 5, pressure: -10, heart: -6 }, npc: { martin: { aff: 8 } },
      text: '马丁捏着那张假契笑得肥肉乱颤。他不会一次弄死休伯特——他会拿这张纸把休伯特榨干到只剩裤衩，顺便记住了你比他更毒。'
    },
    burn: {
      fx: { sanity: 3, pressure: -10, heart: 4 }, npc: { hubert: { aff: 18, sus: -22 } },
      text: '你当着休伯特的面把假契丢进壁炉。火光照着他通红的猪眼，他喉结滚了两下，第一次在白鹿里老老实实叫了声「嫂子」。'
    }
  },
  clerk_testimony: {
    name: '书记员的证词', target: 'hubert',
    desc: '主教府书记员按了指印的证词：圣米迦勒节前九日，他亲笔为你亡夫抄录葬礼名册，绝无可能死后立契。',
    reveal: {
      fx: { pressure: -16, dignity: 4 }, npc: { hubert: { aff: -12, sus: 16 } }, set: ['hubertDoubted'],
      text: '证词在集市传了一圈。虽还不足以送休伯特上颈手枷，但全河谷都开始背后骂他「掘亲哥坟头的鬣狗」。'
    },
    sell: {
      to: '休伯特', fx: { silver: 6, infamy: 3, heart: -4 }, npc: { hubert: { aff: 10 } },
      text: '休伯特数银币时肥手直抖，抢过纸片就塞进嘴里嚼烂吞了下去。他买的不是证词，是你闭嘴的价格。'
    },
    burn: { fx: { sanity: 2 }, npc: { hubert: { sus: -10 } }, text: '羊皮纸在炉火里卷成黑灰，发出一股焦腥味。' }
  },
  bloody_note: {
    name: '带血恐吓信', target: 'hubert',
    desc: '「交出钥匙，或者老子撬开你的门把你按在酒桶上办了。」字用猪血掺麦麸写成——磨坊一带地痞惯用的恐吓法。',
    reveal: {
      fx: { pressure: -12, dignity: 2 }, npc: { hubert: { sus: 14 } },
      text: '你把血书拍在庄园法庭案头。法警押着休伯特抽了十皮鞭，他背上的血透出粗布衣，回头盯你的眼神像要生吞活剥。'
    },
    sell: {
      to: '罗兰爵士', fx: { silver: 4 }, npc: { roland: { aff: 5 } },
      text: '罗兰扫了一眼，冷笑一声揣进铁手套：「威胁领主佃户？够把这蠢猪吊在橡树上晒三天了。」'
    },
    burn: { fx: { sanity: 2 }, text: '血腥与麦麸在炭火里噼啪作响，你端起烈酒一口咽下。' }
  },
  double_tax: {
    name: '双份税票', target: 'martin',
    desc: '同一季麦酒税，马丁开了阴阳两张票：公账记三先令，私下逼你交六先令，多余的三枚直接进了他的私囊。',
    reveal: {
      fx: { dignity: 5, infamy: 1, heart: 4 }, npc: { martin: { aff: -28, sus: 32 } }, set: ['martinLeashed'], queue: [['mkt_tax_revenge', 1]],
      text: '你把两张阴阳税票并排钉在教堂大门的告示板上。全村人围观唾骂，马丁被总铎罚扣半年俸禄，你的税单从此一片空白——你也多了一条咬人的疯狗。'
    },
    sell: {
      to: '罗兰爵士', fx: { silver: 8, infamy: 3, heart: -4 }, npc: { roland: { aff: 6 } },
      text: '罗兰掂着税票笑了：「领主早看这条老肥蛆不顺眼了。拿去，八枚先令。」'
    },
    burn: {
      fx: { sanity: 2 }, npc: { martin: { aff: 14, sus: -25 } }, set: ['martinOwes'],
      text: '你把税票按回他肥腻的掌心。马丁愣了两息，肥脸绽开油笑：「懂规矩的寡妇，才活得长久。」'
    }
  },
  silver_spoon: {
    name: '失窃的银匙', target: 'ines',
    desc: '庄头少爷醉宿楼上时被伊内丝顺走的纹章银匙。在 1362 年的英格兰，偷窃值十二便士以上就能判绞刑。',
    reveal: {
      fx: { dignity: 3, sanity: -7, heart: -14 }, npc: { ines: { aff: -45, sus: 45 } }, set: ['inesGone'],
      text: '庄头家丁把伊内丝反绑拖出后门，她在泥水里朝你吐了口带血的唾沫。三天后她被烙上盗贼火印赶出河谷，柜台后空了下来。'
    },
    sell: {
      to: '庄头', fx: { silver: 5, infamy: 2, heart: -6 }, npc: { ines: { sus: 22, aff: -14 } }, set: ['inesCold'],
      text: '庄头扔给你五枚银先令，没追问小偷是谁。伊内丝也没问，只是从此再不替你打听楼上的半句脏话。'
    },
    burn: {
      fx: { heart: 8 }, npc: { ines: { aff: 22, sus: -30 } },
      text: '你在铁砧上拿锤子把家徽砸烂，把碎银块扔回伊内丝怀里。她攥紧拳头，低声道：「这条命算欠您的，夫人。」'
    }
  },
  pawned_chalice: {
    name: '典当的圣杯', target: 'thomas',
    desc: '托马斯把圣裘德教堂的纯银圣杯押给河对岸的犹太当铺换钱嫖妓还赌债，当票上有他的拉丁文亲笔签押。',
    reveal: {
      fx: { infamy: -10, dignity: 6, heart: -6 }, npc: { thomas: { aff: -45, sus: 45 } }, set: ['thomasFallen'],
      text: '主教派来的教会差役剥了托马斯的法衣，押去主教牢房啃黑面包。新任神父刻板阴冷，布道时把全村骂了个遍——唯独夸你「检举有功」。'
    },
    sell: {
      to: '马丁税吏', fx: { silver: 8, infamy: 4, heart: -6 }, npc: { martin: { aff: 5 } },
      text: '马丁搓着手嘿嘿直笑：「圣器落难，我这个收税人自然该替主『保管』。」从此托马斯成了马丁的提线木偶。'
    },
    burn: {
      fx: { heart: 6 }, npc: { thomas: { aff: 18, sus: -28 } }, set: ['thomasOwes'],
      text: '你把当票凑到祭坛烛火前烧成灰。托马斯浑身发抖地跪倒在你裙边，亲吻你沾满酒渍的靴尖。'
    }
  },
  niece_secret: {
    name: '神父侄女的落胎方', target: 'thomas',
    desc: '维拉后屋那碗滚烫的芸香落胎药，是为托马斯神父的「侄女」配的——全后巷都知道那姑娘半夜总往司铎寝室钻。',
    reveal: {
      fx: { dignity: 2, infamy: 5, sanity: -5, heart: -10 }, npc: { thomas: { aff: -25, sus: 30 } },
      text: '流言一夜之间传遍河谷。那姑娘羞愤投河被救起后送去苦修院，托马斯在祭坛上发着抖念经，看你的眼神满是死灰与怨毒。'
    },
    sell: {
      to: '马丁税吏', fx: { silver: 6, infamy: 4, heart: -6 },
      text: '马丁把药方贴身收好：「教士裤裆里的脏水，比麦酒值钱十倍。」'
    },
    burn: { fx: { sanity: 2, heart: 4 }, npc: { thomas: { aff: 12 } }, text: '药方化作一缕苦烟。有些丑事烂在肚子里，比说出来更有用。' }
  },
  desert_roll: {
    name: '普瓦捷逃役名册', target: 'roland',
    desc: '普瓦捷之战前夜，罗兰收了每户两先令贿赂，私放十一名庄园弓手逃役，还把他们报作「阵亡」吃空饷。名册上有他的骑士花押。',
    reveal: {
      fx: { pressure: 12, dignity: 2 }, npc: { roland: { aff: -45, sus: 45 } }, set: ['rolandEnemy'],
      text: '领主罚了罗兰一年俸禄却仍留着他的剑。当夜，白鹿门口钉了一只被剥皮的野狗，休伯特院里停着一匹披甲战马。'
    },
    sell: {
      to: '逃役弓手的家人', fx: { silver: 11, infamy: 6, heart: -12 }, npc: { roland: { sus: 12 } },
      text: '十一户人家砸锅卖铁凑了十一枚银先令。他们当场把名册撕碎扔进粪坑——你卖给他们的，是全家不被绞死的命。'
    },
    burn: {
      fx: {}, npc: { roland: { aff: 18, sus: -22 } }, set: ['rolandOwes'],
      text: '你当着罗兰的面把名册烧成灰。他盯着跳动的火苗，忽然伸手挑起你的下巴：「够狠。这笔人情，我记在剑柄上。」'
    }
  },
  forbidden_receipt: {
    name: '落胎与毒药收据', target: 'vera',
    desc: '庄园总管为情妇买落胎药、又顺手买了一小包乌头粉的亲笔收据，维拉留着当护身符，如今落进你手里。',
    reveal: {
      fx: { dignity: 4, sanity: -6, heart: -12 }, npc: { vera: { aff: -45, sus: 45 } }, set: ['veraGone'],
      text: '差役抄了后巷药屋，把维拉以巫术罪锁上颈手枷，暴民朝她扔石头烂菜。她满脸是血，唯一那只好眼睛死死剐着人群里的你。'
    },
    sell: {
      to: '托马斯神父', fx: { silver: 6, infamy: 3, heart: -5 }, npc: { thomas: { aff: 5 } },
      text: '托马斯接过收据画了个十字，脸上浮出奇异的亢奋。你清楚他不是为了救赎灵魂，是为了拿捏庄园总管。'
    },
    burn: {
      fx: { heart: 4 }, npc: { vera: { aff: 18, sus: -22 } }, set: ['veraDiscount'],
      text: '维拉咧开缺牙的嘴笑了：「懂事的丫头。往后安神药、春药、断肠草，一律算你半价。」'
    }
  },
  fake_indulgence: {
    name: '伪造的阿维尼翁赎罪券', target: 'thomas',
    desc: '托马斯勾结流浪赦罪僧印的假赎罪券，用猪皮冒充小牛皮，把瘟疫幸存者最后的活命钱骗得精光。',
    reveal: {
      fx: { dignity: 6, infamy: -6, heart: 6 }, npc: { thomas: { aff: -30, sus: 30 } },
      text: '你在集市当众撕开假封蜡，露出里面发臭的猪油渣。怒不可遏的农夫差点把托马斯按进泥沟。'
    },
    sell: {
      to: '行脚赦罪僧', fx: { silver: 9, infamy: 6, heart: -10 },
      text: '那骗子连声称赞你识货，数出九枚染黑的银先令，连夜赶往下一个倒霉教区继续行骗。'
    },
    burn: { fx: { sanity: 3, heart: 4 }, npc: { thomas: { aff: 10, sus: -12 } }, text: '烧猪皮的焦臭熏得人作呕。教会的慈悲，大抵也就这个味道。' }
  },
  corpse_ring: {
    name: '疫坑死人戒', target: 'martin',
    desc: '1361 年疫坑掩埋记录里失踪的商贾金戒，马丁收殓尸体时硬生生掰断死人手指撸下来的。',
    reveal: {
      fx: { dignity: 5, infamy: -2, heart: 6 }, npc: { martin: { aff: -20, sus: 25 } },
      text: '商贾的遗孤认出了戒面刻纹，闹上庄园法庭。马丁赔了双倍抚恤，看你的眼神像淬了毒。'
    },
    sell: {
      to: '河岸黑市熔金匠', fx: { silver: 10, infamy: 7, sanity: -4, heart: -10 },
      text: '熔金匠把戒指扔进坩埚，连带上面干涸的黑血一起化成了金水。十枚银先令，烫手得很。'
    },
    burn: { fx: { sanity: 5, heart: 5 }, text: '你把戒指抛进圣裘德河底。有些横财，沾着死人的怨气。' }
  },
  bailiff_bribe: {
    name: '法警收贿凭条', target: 'hubert',
    desc: '休伯特提前塞给庄园法警的贿赂回执，约定终审当天驳回寡妇所有证人。',
    reveal: {
      fx: { pressure: -26, dignity: 6 }, npc: { hubert: { aff: -25, sus: 25 } }, set: ['hubertExposed'],
      text: '你在领主管家面前亮出凭条。法警当场挨了二十杖革职，休伯特苦心布下的局一夜崩塌。'
    },
    sell: {
      to: '庄园法警本人', fx: { silver: 9, infamy: 4, heart: -5 },
      text: '法警吓得冷汗浸透皮甲，凑出九枚银先令赎回凭条，赌咒发誓终审绝不偏袒休伯特。'
    },
    burn: { fx: { sanity: 2, pressure: -8 }, text: '凭条在烛火中化成黑蝶。法警从今往后见你都绕道走。' }
  },
  looted_silver: {
    name: '法国修道院劫掠银器', target: 'roland',
    desc: '罗兰从法国乡间修道院洗劫来的染血圣爵，上面还刻着法王纹章与干涸血渍。',
    reveal: {
      fx: { dignity: 4, infamy: -4, pressure: 8 }, npc: { roland: { aff: -30, sus: 35 } }, set: ['rolandEnemy'],
      text: '你把银器上交主教府，教会虽口头嘉奖，罗兰却派人在酒馆门口留下了一枚染血的马蹄铁。'
    },
    sell: {
      to: '行脚销赃商', fx: { silver: 12, infamy: 7, heart: -8 },
      text: '销赃商拿锤子把圣爵砸成银饼，数给你十二枚沉甸甸的银先令。'
    },
    burn: { fx: { sanity: 3 }, npc: { roland: { aff: 12, sus: -15 } }, text: '你把圣爵熔成无印银块还给罗兰。他大笑：「你比我手下那些蠢骑士会办事。」' }
  },
  summoner_writ: {
    name: '空白拉丁传票', target: 'thomas',
    desc: '主教传唤吏盖好红印却没填罪名的空白传票——谁不交封口钱，上面就填谁的名字。',
    reveal: {
      fx: { dignity: 6, infamy: -8, heart: 6 }, npc: { thomas: { aff: -15, sus: 15 } },
      text: '你把空白传票贴在集市木桩上，全教区哗然，教会差役灰头土脸撤离了圣裘德河谷。'
    },
    sell: {
      to: '马丁税吏', fx: { silver: 8, infamy: 5, heart: -8 }, npc: { martin: { aff: 8 } },
      text: '马丁看着空白传票两眼放光：「写上休伯特的名字，够他喝一壶！」'
    },
    burn: { fx: { sanity: 4, heart: 6 }, text: '你烧掉了这张能毁掉任何一户农家的脏纸。' }
  },
  baron_ledger: {
    name: '黑崖男爵走私账页', target: 'roland',
    desc: '在黑崖庄园私宴暗柜里偷抄的账页：男爵在饥荒年私囤三百袋黑麦转卖法兰西敌港，经手人正是罗兰。',
    reveal: {
      fx: { dignity: 10, pressure: -24, infamy: -4, heart: 8 }, npc: { roland: { aff: -40, sus: 45 } }, set: ['rolandEnemy'],
      text: '郡城钦差派人封查黑崖谷仓，虽被男爵用重金摆平，却彻底震慑了整个河谷的庄园恶仆。'
    },
    sell: {
      to: '伦巴第银坊', fx: { silver: 15, infamy: 6, heart: -10 },
      text: '银坊掌柜笑眯眯递来十五枚亮闪闪的银先令——这页纸能帮他们把黑崖男爵的借款利息再抬两成。'
    },
    burn: {
      fx: { pressure: -14 }, npc: { roland: { aff: 25, sus: -25 } }, set: ['rolandPatron', 'manorPass'],
      text: '你在黑崖壁炉前将账页化灰。罗兰沉默良久，摘下一枚纹章指环套进你手指：「从此黑崖门房见环如见我。」'
    }
  },
  bishop_mistress: {
    name: '主教私生子洗礼密录', target: 'thomas',
    desc: '主教行宫书房抄录的羊皮纸：郡城大主教在两座修道院各养着情妇，还拿济贫款购置威尼斯丝绸。',
    reveal: {
      fx: { dignity: 8, infamy: -12, sanity: -4 }, npc: { thomas: { aff: -20, sus: 25 } },
      text: '密录匿名贴上主教座堂大门，教会一时自顾不暇，再没人敢揪着你一个乡下寡妇的品行不放。'
    },
    sell: {
      to: '行宫总管', fx: { silver: 14, infamy: 5, heart: -8 }, set: ['palacePass'],
      text: '行宫总管脸色铁青地塞来十四枚银先令与一块银坊通行牌，低声警告你管好舌头。'
    },
    burn: {
      fx: { sanity: 4 }, npc: { thomas: { aff: 15, sus: -18 } }, set: ['thomasWitness'],
      text: '你烧毁了足以掀起教区地震的羊皮纸，换来了一张盖着主教大印的铁打贞洁保书。'
    }
  }
};

export interface ItemDef {
  name: string;
  desc: string;
  use: null | { label: string; fx: Fx; consume: boolean; loseTrait?: string[]; text: string };
}

export const ITEMS: Record<string, ItemDef> = {
  cellar_key: { name: '酒窖钥匙', desc: '钥匙柄上的鹿角早已磨亮。只要它还在你腰间，每季白鹿酒馆被动毛利多 1 银先令。', use: null },
  dowry_ring: { name: '陪嫁银戒', desc: '亡母留下的银戒。当铺愿出 6 银先令，可整个教区都会立刻传遍「白鹿的寡妇穷得连娘家嫁妆都当了」。', use: { label: '送去典当', fx: { silver: 6, dignity: -4 }, consume: true, text: '当铺老板把银戒丢进黑木抽屉「咔哒」锁死。走出门时，三个长舌妇正盯着你的空手指窃笑。' } },
  calm_vial: { name: '安神苦药', desc: '维拉用罂粟壳和缬草熬的苦药。喝下不耗烛火，能压住夜里的幻听并稍复体魄。', use: { label: '一饮而尽', fx: { sanity: 20, health: 8 }, consume: true, text: '苦涩呛得眼泪直流，随之而来的是沉沉的麻木。今晚门外就算有鬼敲门，你也听不见了。' } },
  sleep_draught: { name: '芸香安眠水', desc: '维拉特调的浓芸香，既能治失眠，也能让不该有的孽种无声流掉。', use: { label: '饮下安神', fx: { sanity: 25, health: -4 }, consume: true, text: '小腹一阵绞痛后，紧绷的神经终于松了下来。你睡了一整夜，没梦见死去的丈夫。' } },
  bitter_draught: { name: '无标乌头毒瓶', desc: '维拉给的无标记黑陶瓶。混进烈酒里尝不出苦味，喝下的人会在两旬内咳血枯瘦，大夫只会当成旧疫复发。', use: null },
  relic_bone: { name: '假圣徒指骨', desc: '从流浪骗子手里扣下的镀银猪趾骨，塞进锦盒里连乡下农妇都分辨不出。可卖给狂热信徒换钱。', use: { label: '暗中脱手', fx: { silver: 7, infamy: 5, dignity: -3, heart: -6 }, consume: true, text: '一个患了疥疮的磨坊妇人倾家荡产买下了它，跪在地上亲吻猪骨。你数着七枚温热的先令，没敢抬头看十字架。' } },
  ergot_tincture: { name: '黑麦角致幻酊', desc: '维拉用受潮发黑的麦角提炼的剧烈酊剂。卖给追求疯癫迷幻的城里老爷，能换一笔暴利。', use: { label: '黑市脱手', fx: { silver: 9, infamy: 6, sanity: -3, heart: -5 }, consume: true, text: '城里来的花花公子一口气买走整瓶，当夜在旅店裸奔高喊见到了圣母。你掂着九枚银先令，关紧了百叶窗。' } },
  theriac_balm: { name: '威尼斯解毒香膏', desc: '主教行宫药师才用得起的昂贵香料秘膏，可根除「冬疫伤肺」并大补体魄。', use: { label: '敷服根治', fx: { health: 32, sanity: 8 }, loseTrait: ['plague_scar'], consume: true, text: '辛辣暖香顺着喉管化开，纠缠整冬的肺腑寒毒终于散去。穷人拿命硬扛的病，贵人一盒香膏便能买命。' } },
  pearl_brooch: { name: '庄园珍珠胸针', desc: '从黑崖庄园奢靡夜宴赢来或顺走的南海珍珠胸针。留着撑场面，或变现 11 银先令。', use: { label: '暗中变现', fx: { silver: 11, dignity: -2 }, consume: true, text: '银坊掌柜对着烛火验过珠光，爽快数出十一枚银先令——这颗珠子抵得上城外十户流民一整年的口粮。' } },
  rusty_mail: { name: '生锈锁甲', desc: '从普瓦捷泥坑穿回来的旧锁子甲，肩头还留着箭镞崩裂的缺口。只要穿在身上，每季护卫散活多赚 1 银先令。', use: null },
  father_spur: { name: '断银马刺', desc: '老黑崖骑士偷偷塞给洗衣妇的半只银马刺。当铺愿出 6 银先令，但卖掉它等于亲手卖掉血脉凭证。', use: { label: '送去典当', fx: { silver: 6, dignity: -5 }, consume: true, text: '当铺老板拿牙咬过银刺成色，随手扔进杂铁盒。河谷酒客很快传开：「那个野种穷得连亲爹的马刺都卖了。」' } },
  blade_venom: { name: '乌头涂刃油', desc: '维拉用乌头根与腐蛇胆熬成的浓黑毒膏。抹在短剑刃口见血封喉，也可高价转卖给暗巷刺客。', use: { label: '黑市脱手', fx: { silver: 8, infamy: 5, heart: -6 }, consume: true, text: '暗巷里一个缺耳杀手数出八枚银先令，拿鹿皮包好黑陶罐迅速隐进浓雾。' } }
};

export interface EndingDef {
  title: string;
  kind: 'win' | 'bitter' | 'crash' | 'lose';
  seal: SealKey;
  origin?: OriginId;
  text: string;
}

export const ENDINGS: Record<string, EndingDef> = {
  madness: { title: '疯妇塔', kind: 'crash', seal: 'prism', text: '他们说你半夜光脚在酒窖里翻土，把账本上的数字念成亡夫和疫坑死人的名字。修女与差役拿麻绳捆走你那天，休伯特笑眯眯地替你拔走了腰间的钥匙，顺手摸走了你枕头下最后两枚铜板。' },
  plague_death: { title: '冬疫枯骨', kind: 'crash', seal: 'prism', text: '寒潮和肺腑里的黑血终究带走了你。那天黑崖庄园正烤着第三只裹金箔的孔雀，圣裘德钟声为贵族的婚礼敲响；你的尸身被裹进一张旧麻袋，和城外疫坑里的乞丐叠在一起草草埋进冻土。' },
  usury_slave: { title: '银坊债奴', kind: 'crash', seal: 'scales', text: '复利像雪球一样滚垮了整间白鹿。伦巴第银坊连人带契把你押进郡城地牢抵债，马丁笑着买断了你三年的劳役契约。你再也没见过天光下的圣裘德河，只听见上面银秤叮当永不停歇。' },
  heresy: { title: '白衣苦修', kind: 'crash', seal: 'chalice', text: '教会法庭列了你十三条罪状：放贷、私通、私藏落胎毒药、亵渎告解室。你一条也没认，酷刑室里的铁钳却替你认了。你穿着透湿的白麻衣赤脚绕教堂七周，任由暴民朝你脸上砸烂泥，白鹿被教会没收抵作罚金。' },
  seizure: { title: '门闩换了手', kind: 'crash', seal: 'scales', text: '天还没亮，休伯特带着庄园恶仆砸断了门闩。他们没等终审，直接把你拖下床扔进泥雨里。你的旧账簿被踩烂在猪粪中，休伯特居高临下啐了一口：「早就说过，这间酒馆轮不到臭娘们当家。」' },
  disgrace: { title: '纸帽游街', kind: 'crash', seal: 'rose', text: '在圣裘德河谷，寡妇的名声比猪命还贱。庄园法庭宣判你违背「守寡且贞洁」的习惯法，当庭没收寡妇产。你被戴上画着淫妇字样的纸帽绑上浸水椅，全村男人的哄笑和口水浇透了你的衣领。' },
  bondage: { title: '债役契', kind: 'crash', seal: 'scales', text: '连着数季交不出欠款，马丁笑着替你垫了钱，然后把一份债役契按在你的拇指上：白鹿照开，利钱全归他，夜里的床榻也归他。每当他喘着粗气推开房门，你只能盯着天花板上的霉斑数到天亮。' },
  torn_apart: { title: '丝绒囚笼 · 欲海撕裂', kind: 'crash', seal: 'rose', text: '你本以为自己在玩弄这群垂涎你的野狼，用红烛、绸裙与一夜喘息换取活路。可当罗兰的铁手套、马丁的免税契、男爵的银链和托马斯疯狂的祷告同时缠上你的脖颈时，他们不再争你的心，而是像分食一头鹿一样瓜分了白鹿与你的身体。你在锦缎暖阁里戴着珍珠项圈醒来，钱箱满溢，镜子里却早已找不到「玛格丽特」。' },
  hubert_bride: { title: '账簿换了笔迹', kind: 'bitter', seal: 'hart', text: '你最终嫁给了亡夫的弟弟。教会法明禁叔嫂成婚，但马丁和神父收了封口酒，婚礼上没人敢放屁。你仍是白鹿的老板娘，只是账簿换成了他歪斜的狗爬字，夜里身上压着一具浑身酒臭与蒜味的肥硕身躯。' },
  win_unbroken: { title: '孤灯与自由之身', kind: 'win', seal: 'hart', text: '你没有向任何一双伸向你衣领的手低头。这十季里，你挨过最冷的冬、咽过最毒的谣言、承受过挚友的动摇与权贵的联合围剿——可当足银落盘、传票撕碎的那一刻，你的钥匙、酒馆与这具伤痕累累的身体，完完整整只属于你自己。夜风很冷，但灯是你亲手点的，再也没人配替你吹熄。' },
  win_siren: { title: '红烛女皇 · 驯狼者', kind: 'win', seal: 'rose', text: '既然这世道只把寡妇当成一块肥肉，你便成了沾毒的蜜饵。从黑崖庄园的骑士到主教行宫的税吏，人人以为自己占了你的便宜，到头来却统统被你捏着把柄与欲望牵在掌心。终审落幕后，白鹿楼上夜夜笙歌——你没守住世人所谓的贞洁，却把所有垂涎你的人踩成了脚下的丝绒踏垫。' },
  win_tyrant: { title: '镜中的休伯特', kind: 'win', seal: 'scales', text: '银币堆满铜秤，白鹿保住了，连休伯特都得跪着叫你一声夫人。可当你穿上貂皮坐回账台、面无表情把交不起高利贷的孤儿寡母轰进雪夜时，铜镜里映出的那双眼睛冷得像刀——你打败了休伯特，然后活成了比他更凶残十倍的吃人怪物。' },
  win_velvet: { title: '丝绒与白骨', kind: 'win', seal: 'hart', text: '终审只是你踏进上层世界的垫脚石。你穿着绯红丝绒长裙举杯走进黑崖庄园，脚下是疫坑与泥沼铺就的阶梯。贵族称你「白鹿女主人」，城外流民隔着铁栅栏咒骂你的奢靡——可在圣裘德河谷的寒土上，只有吃肉的人才有资格活过下一个冬天。' },
  win_clean: { title: '白鹿仍是白鹿', kind: 'win', seal: 'hart', text: '足额银先令哗啦落上铜秤，教堂前廊鸦雀无声。在吃人的乱世里你竟还守住了最后一点人心。休伯特灰溜溜钻进人群，傍晚你点起白鹿门前的松脂火把，酒客进门时第一次没人敢对你吹口哨，甚至有老工匠朝你摘下了毡帽。' },
  win_dark: { title: '黑账上的女主人', kind: 'win', seal: 'rose', text: '银币一枚不少，沾着走私羊毛的河泥、假赎罪券的猪油和死人的寒气。终审庭上没人敢问钱从哪来——从税吏到神父，整条河谷的肮脏秘密都锁在你柜台下的暗格里。白鹿保住了，你是这片烂泥地里最毒的一朵黑玫瑰。' },
  win_exposed: { title: '颈手枷上的休伯特', kind: 'win', seal: 'scales', text: '银款点清，伪契当庭撕碎。休伯特被法警锁进集市颈手枷示众三天，你提了一桶馊麦糟亲自浇在他秃顶上。第四天他像条丧家野狗逃出河谷，再没人敢打白鹿的主意。' },
  win_roland: { title: '铁手套下的白鹿', kind: 'win', seal: 'hart', text: '你凑齐了钱，也接下了骑士的铁手套。终审那天罗兰按剑立在你身后，领主和教士都识趣地闭了嘴。白鹿门楣挂上了他的纹章，账仍由你记，只是每个月圆夜，你得备好烈酒、账册和一床干净被褥等马蹄声响起。' },
  win_ines: { title: '双姝暗账', kind: 'win', seal: 'rose', text: '银款落盘，白鹿归你，而整条圣裘德河谷的耳目归你和伊内丝。楼上醉汉的梦话、庄园主的情妇、修道院的脏账全汇进你们共管的铁箱。那晚打烊后你们碰了杯麦酒——从今往后，这片河谷再没有男人能骑在你们头上。' },
  win_thomas: { title: '祭坛与暗室', kind: 'win', seal: 'chalice', text: '银款点清，托马斯亲手在教区总册上为你盖下不可撤销的红蜡印。白天他是圣坛上口诵拉丁经的司铎，你是前排低眉顺眼的虔诚寡妇；每逢雨夜，教堂后门总有一道黑影推开白鹿的酒窖，把沾着烛油的颤抖手指探进你的衣领。' },
  win_plain: { title: '血染的钥匙', kind: 'win', seal: 'prism', text: '钱刚好够数。书记员验过两遍成色，把传票退了回来。你独自走回酒馆，松开一直死攥着的拳头，才发现酒窖钥匙的锯齿早已把掌心硌得血肉模糊。' },
  narrow_legal: { title: '伪契破局', kind: 'win', seal: 'scales', text: '现银差了几枚，但伪契与证词足以把休伯特钉死在耻辱柱上。庄园法庭裁定旧契作废，余债分五年缓缴。你保住了白鹿，也学会了在这吃人的世道里，律法从来只向手里攥着刀子的人低头。' },
  lose_roland: { title: '聘礼与锁链', kind: 'bitter', seal: 'hart', text: '银款差了一截。罗兰当众把沉甸甸的钱袋砸上秤盘——那不是借款，是买断你的聘礼。白鹿没落进休伯特手里，却挂上了骑士的旗号；你仍住在楼上，只是门闩的钥匙从此挂在了他的剑带上。' },
  frozen_martyr: { title: '孤寒殉道者', kind: 'lose', seal: 'prism', text: '你至死没让一个男人碰过你的衣襟，没签过一张屈辱的暗契。可代价是白鹿被查封、柴火烧尽、昔日熟人怕受牵连纷纷闭门。风雪夜里你抱着空包袱站在河桥上，听着身后酒馆换了新主人的哄笑，喉咙里涌上一股腥甜——这具干净得像雪一样的自由身，到底值不值得？' },
  lose: { title: '交出白鹿的钥匙', kind: 'lose', seal: 'scales', text: '书记员冷着脸把不足数的秤盘推回来。休伯特得意地一把扯下你腰间的酒窖钥匙，连你的旧账簿一起搂进怀里。暮色降临，你提着一只破包袱站在雨里，听见白鹿里传来新主人的划拳与狂笑。' },

  /* ---------- 私生佣兵 · 加文专属结局（Wave 3） ---------- */
  k_mad_dog: { title: '疯犬绞架', kind: 'crash', seal: 'scales', origin: 'knight', text: '你丢掉了最后一点骑士戒律，像条嗜血的野犬咬断了沿途每一个债主、战友和佃农的喉咙。直到那个阴冷的黎明，罗兰的骑兵、马丁的法警和被你毁掉家业的村妇一起围住了马厩。他们没给你拔剑的机会，直接把你光着身子吊上集市橡树——临断气前，你听见人群欢呼着庆祝河谷终于宰了这条疯狗。' },
  k_branded_vagrant: { title: '铁印贱奴', kind: 'crash', seal: 'prism', origin: 'knight', text: '黑崖的搜捕网终于收紧。天没亮，罗兰的私兵踹碎马厩木门，按《劳工法令》把你定为逃兵与无主流浪汉。烧红的铁印「V」字按在你额骨上冒出焦烟，你被套上铁脚镣押去领主采石场服苦役。父亲的纹章盾被休伯特劈成柴火，烧得连灰都不剩。' },
  k_collar_hound: { title: '锦缎猎犬', kind: 'bitter', seal: 'rose', origin: 'knight', text: '敕令银款终究差了一截。黑崖男爵夫人隔着丝绒帷幔轻笑一声，替你补齐了缺口——代价是你交出断剑与姓氏，彻底住进庄园暖阁的暗间。你穿上最软的丝绸，喝着加斯科涅红酒，脖颈上却套着看不见的银链：每当老男爵外出打猎，你就是她床榻上随叫随到的年轻猎犬。' },
  k_oath_corpse: { title: '无名冻骨', kind: 'lose', seal: 'prism', origin: 'knight', text: '十季里你没杀一个无辜者，没向贵妇折腰，没拿过一枚带血的脏银。终审秤盘前，你差着那几枚冰冷的银先令被书吏轰下石阶。风雪灌进生锈的锁甲，你抱着断银马刺倒在城外泥沟里，临死前都在想：洗衣妇的儿子死守着连真骑士都不屑一顾的铁誓，究竟图什么？' },
  k_win_oath: { title: '铁誓真骑士', kind: 'win', seal: 'hart', origin: 'knight', text: '足额银先令压沉铜秤，主教行宫的红蜡合法敕令在教堂钟声里展开。你没有出卖袍泽，没有沦为贵妇禁脔，硬生生用伤痕和铁誓挣回了父亲的姓氏与纹章盾。当你单膝跪在石阶上扣好银马刺，曾经唾骂你「野种」的庄园骑士们纷纷垂下视线——整个圣裘德河谷终于知道，谁才配叫骑士。' },
  k_win_warlord: { title: '黑崖新狼主', kind: 'win', seal: 'scales', origin: 'knight', text: '敕令到手那天，你脚下的皮靴还沾着逃兵与债户的血。你用黑拳、放贷和法兰西学来的残酷手段买下了合法姓氏，随即带着退伍弩手接管了半片河谷的税卡与渡口。贵族畏惧你的狠毒，穷人听到你的马蹄声便紧闭门窗——你打倒了罗兰，然后成了圣裘德河谷最凶暴的新狼主。' },
  k_win_sire: { title: '丝绒面首 · 权榻上位', kind: 'win', seal: 'rose', origin: 'knight', text: '什么血脉与铁誓，不过是老男爵骗穷小子卖命的废话。你凭着黑崖暖阁里的红烛、香膏与赤裸交易换来敕令足银与庄园密账，终审那天男爵夫人亲自在看台为你掷下绯红丝帕。你戴上崭新的银马刺踏入宴厅，全河谷都在背后嚼舌根，却再没人敢当面少喊你一声「爵士」。' },
  k_win_ines: { title: '解甲归尘', kind: 'win', seal: 'moon', origin: 'knight', text: '足银明明已经凑齐，主教府的合法敕令就摆在铜秤边。你却看着廊下冻红双手的伊内丝，突然大笑一声把断银马刺扔回秤盘，转身扯下生锈锁甲丢进泥里。当夜你们牵着一匹挽马、揣着沉甸甸的银袋离开圣裘德河谷——去他娘的贵族姓氏与血债，今夜马车里只有热麦酒和她的体温。' },
  k_win_blood: { title: '血债血偿 · 染红的马刺', kind: 'win', seal: 'hart', origin: 'knight', text: '罗兰的尸体早已凉透在黑崖泥地里，普瓦捷那笔被贪墨的遣散血饷终于连本带利讨了回来。终审庭上没人敢直视你腰间那柄重新磨亮的宽剑，主教书吏颤抖着盖下红蜡大印。你拿回了父亲的纹章盾，也把法兰西战场的亡魂一并安葬进了圣裘德的冻土。' },
  k_win_plain: { title: '带锈的银马刺', kind: 'win', seal: 'prism', origin: 'knight', text: '银币刚好压过红线。主教书吏冷淡地将合法敕令递到你满是茧子的掌心，仿佛只是卖出一头老牛。你把断银马刺重新系上靴跟，走出教堂时冷雨正密。封地瘦瘠、仇家仍在暗处，但至少从今天起，洗衣妇的儿子不必再低头看任何人的靴尖。' }
};
