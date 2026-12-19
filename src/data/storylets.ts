import type { StoryNode } from './schema';
import { M1_EXPANSION_NODES } from './storylets_m1';
import { STORY_NODES_V3 } from './storylets_v3';
import { STORY_NODES_DESIRE } from './storylets_desire';
import { STORY_NODES_KNIGHT } from './storylets_knight';

/**
 * 白鹿账簿 v3.0 — 103 个成人向暗黑中世纪 Storylet + 10 场开源 inkjs 多回合深度剧场
 */
const BASE_NODES: StoryNode[] = [
  /* ===================== 酒馆厅堂（tavern） ===================== */
  {
    id: 'tav_dead_signature', title: '死人的签名', loc: 'tavern', seal: 'scales', weight: 14, once: true,
    text: '暴雨拍窗，厅堂里全是湿羊毛和臭脚丫味。主教府的书记员灌下第三杯劣质麦酒，指着大门上休伯特钉的传票抄本嗤笑：「圣米迦勒节签字画押？你男人那时早在疫坑边烂了九天！葬礼名册是我亲手抄的，错不了。」说完他酒醒了半截，眼神惊慌地往门缝瞟。',
    choices: [
      { label: '拍出三枚先令，逼他写下证词按印', cost: 3, req: { noProof: 'clerk_testimony', slot: true },
        ok: { gain: ['proof:clerk_testimony'], text: '他哆嗦着把葬礼日期抄在羊皮纸边角，按上红印，一把抓起银币塞进裤裆逃进雨里：「这事跟我没关系，别说见过我！」' } },
      { label: '往他杯里兑烈酒，等他烂醉扒他怀里的名册', req: { noProof: 'clerk_testimony', slot: true }, check: { stat: 'sanity', dc: 45 },
        ok: { gain: ['proof:clerk_testimony'], fx: { infamy: 3 }, text: '他吐了一桌酸水后鼾声如雷。你解开他油腻的衣领摸出名册，拿削鹅毛笔的小刀齐根割下那一页。' },
        fail: { fx: { dignity: -6 }, npc: { hubert: { sus: 10 } }, text: '他半夜惊醒死抓着你的手腕大喊捉贼，惊动了整条街。天没亮，休伯特就听说了你在翻旧账。' } },
      { label: '轰他滚蛋，装作什么都没听见',
        ok: { fx: { sanity: -3 }, text: '你一脚把他踹进泥雨里插上门闩。回到柜台后，你的手抖得连账本都翻不开。' } }
    ]
  },
  {
    id: 'tav_silver_spoon', title: '杯底的银匙', loc: 'tavern', seal: 'moon', weight: 12, once: true,
    req: { not: ['inesGone'] },
    text: '收拾隔夜酒桌时，你在满是残渣的锡杯底摸出一把刻着庄头家徽的纯银匙。伊内丝在楼梯转角探出半张脸，嘴唇紧抿。昨夜庄头那个好色的蠢儿子在楼上宿醉，今早光着膀子骂娘说丢了贴身银器，扬言要叫法警绞死小偷。',
    choices: [
      { label: '不动声色塞回伊内丝围裙里',
        ok: { npc: { ines: { aff: 12, sus: -10 } }, set: ['spoonCovered'], queue: [['tav_upstairs_talk', 1]], text: '她的手指冰得像铁，攥住银匙低声道：「那少爷昨晚摸我大腿时嘴松得很，把您小叔子欠债造假的老底全漏出来了。下季我找机会细说给您听。」' } },
      { label: '擦干净锁进暗格，拿捏她的命门', req: { noProof: 'silver_spoon', slot: true },
        ok: { gain: ['proof:silver_spoon'], npc: { ines: { sus: 12 } }, text: '你把银匙锁进柜台底下的暗抽屉。伊内丝盯着钥匙孔看了三息，从此端酒擦桌时再没敢顶过一句嘴。' } },
      { label: '亲手送还庄头，赚一份体面赏钱',
        ok: { fx: { dignity: 5, silver: 2 }, npc: { ines: { aff: -18, sus: 18 } }, text: '庄头扔给你两枚银先令，夸白鹿「到底懂法度」。伊内丝在后厨砸碎了三只陶碗，看你的眼神像淬了冰。' } }
    ]
  },
  {
    id: 'tav_cloak', title: '解开的披风', loc: 'tavern', seal: 'moon', weight: 12, once: true,
    req: { season: [1, 9], not: ['rolandEnemy'] },
    text: '打烊熄灯后，罗兰爵士没走。他解下渗着雨水与马汗味的重披风，直接搭在你丈夫生前常坐的扶手椅上，双腿大马金刀敞开在壁炉前。「庄园缺个会算账的管家娘子，也缺个暖床的女人，」他摘下铁手套，指节满是旧刀疤，「你只要今夜留我上楼，明天休伯特连白鹿的门槛都不敢踩。」',
    choices: [
      { label: '俯身替他烤干披风，顺势靠近他膝边',
        ok: { fx: { dignity: -4, sanity: -2 }, npc: { roland: { aff: 12 } }, text: '他滚烫的大手按在你后颈上停了很久，力道重得像攥着缰绳，却没急着撕破衣服。临走时他哑着嗓子笑：「我不急。等你撑不住，自己会来敲庄园的门。」' } },
      { label: '把披风扔回他怀里，请他滚出去',
        ok: { fx: { dignity: 4 }, npc: { roland: { aff: -6, sus: 8 } }, text: '他接住披风大笑，露出狼一样的白牙：「烈马骑起来才带劲。寡妇的门闩，迟早自己烂断。」' } },
      { label: '冷着脸要他先签一张盖印的庄园保书', check: { stat: 'dignity', dc: 55 },
        ok: { npc: { roland: { aff: 5 } }, set: ['rolandPatron'], text: '他上下打量你片刻，抽出匕首割下一块红蜡，用剑柄压出领主暗印：「你比你那窝囊男人更像个买卖人。」' },
        fail: { npc: { roland: { aff: -5, sus: 10 } }, text: '「先落印再上床？」他慢条斯理戴回手套，「小寡妇，你还不够格跟我谈先付后货。」' } }
    ]
  },
  {
    id: 'tav_deserter', title: '溃兵与法国银币', loc: 'tavern', seal: 'moon', weight: 10, once: true,
    req: { season: [1, 8] },
    text: '两个刚从法国战线溜回来的长弓手踹开门，锁甲上全是干黑的血痂和泥巴。他们把一把带血的法国金银币哗啦倒在桌上，眼里冒着饿狼似的绿光：「老板娘，好酒好肉，再叫楼上那丫头下来陪陪爷们——这儿离巴黎远着呢，谁管得着？」',
    choices: [
      { label: '收下他们的血钱，在酒里掺足蒙汗药汁', check: { stat: 'sanity', dc: 48 },
        ok: { fx: { silver: 7, infamy: 4 }, text: '等两头畜生口吐白沫瘫在长凳上，你和伊内丝把他们兜里的法国银币全掏干净，拖出去扔进了猪圈。' },
        fail: { fx: { silver: -4, sanity: -8, dignity: -4 }, text: '老兵尝出了药味，拔刀砍碎了柜台木板，抢走钱匣里四枚先令才扬长而去。' } },
      { label: '照价卖酒，让伊内丝上楼锁门避风头',
        ok: { fx: { silver: 4, sanity: -3 }, npc: { ines: { aff: 6 } }, text: '你独自顶着两人的污言秽语倒满六大壶劣酒，直到他们骂骂咧咧滚出门。伊内丝在楼梯口攥着菜刀站了一整夜。' } },
      { label: '暗中派人叫罗兰爵士带兵来拿逃兵', req: { not: ['rolandEnemy'] },
        ok: { fx: { dignity: 3 }, npc: { roland: { aff: 8 } }, text: '罗兰带骑兵踹门而入，当场打断了一个溃兵的鼻梁押走。临走时他把桌上两枚带血的法国币弹进你领口：「赏你的。」' } }
    ]
  },
  {
    id: 'tav_upstairs_talk', title: '楼上的梦话', loc: 'tavern', seal: 'rose', weight: 0, once: true, chain: true,
    req: { flags: ['spoonCovered'], not: ['inesGone'] },
    text: '伊内丝把你拽进散发酸麦臭的储物间，贴着你耳朵飞快地说：庄头少爷醉后吹牛，说休伯特欠了磨坊和赌坊整整两冬烂账，许诺「到手就把白鹿典给庄头，顺便把嫂子送去暖屋」。那张地契是河对岸暗巷里一个断指废公证人伪造的。',
    choices: [
      { label: '赏她两枚银先令买牢她的嘴', cost: 2,
        ok: { npc: { ines: { aff: 8 } }, set: ['knowsNotary'], queue: [['aly_notary', 0]], text: '她把银币顺进胸衣，冲你狡黠一笑：「往后楼上哪个老爷裤腰带松了，我都替您记在小本子上。」' } },
      { label: '冷声警告她别想两头卖情报',
        ok: { npc: { ines: { sus: 8 } }, set: ['knowsNotary'], queue: [['aly_notary', 0]], text: '她敛了笑，垂眼称是。但那个断指公证人的窝点，你已经死死刻进脑子里。' } },
      { label: '连夜去磨坊捅破休伯特的欠债底细',
        ok: { fx: { infamy: 3, pressure: -10 }, npc: { hubert: { sus: 10 } }, set: ['knowsNotary'], text: '天刚亮磨坊主就带着棍棒堵了休伯特的门。休伯特半夜跑来猛砸你的百叶窗骂街，倒让全村都知道他快破产了。' } }
    ]
  },
  {
    id: 'tav_poison', title: '磨坊的酒桶', loc: 'tavern', seal: 'moon', weight: 0, once: true, chain: true,
    req: { item: 'bitter_draught' },
    text: '磨坊订的橡木大酒桶立在后门口，明早装车。休伯特每晚都在磨坊后屋喝白鹿的麦酒直到烂醉。口袋里那只无标记黑陶瓶冰得发沉——半瓶乌头液，够让他像染了旧疫一样咳血枯死。',
    choices: [
      { label: '撬开木塞，把乌头毒液全倒进去',
        ok: { fx: { pressure: -45, infamy: 10, sanity: -18 }, lose: ['item:bitter_draught'], set: ['hubertPoisoned'], queue: [['aly_cough', 1]], text: '毒液融进暗红麦酒里连泡都没冒。你敲紧木塞，手稳得可怕。那一夜你梦见亡夫满脸黑斑坐在柜台后，朝你鼓掌。' } },
      { label: '终究下不去死手，把毒瓶沉进河底',
        ok: { fx: { sanity: 5 }, lose: ['item:bitter_draught'], text: '黑陶瓶咕嘟沉入圣裘德河的黑水里。你蹲在河岸干呕了半晌，庆幸自己手上还没沾人命。' } },
      { label: '再留一季，等绝路再用',
        ok: { fx: { sanity: -3 }, text: '你把毒瓶藏进床板夹缝。每次翻身，都能听见它在木头底下轻轻磕碰。' } }
    ]
  },
  {
    id: 'tav_levirate', title: '叔就嫂', loc: 'tavern', seal: 'hart', weight: 30, once: true, deep: 'hubert',
    req: { min: { 'hubert.aff': 55 }, not: ['hubertExposed', 'hubertPoisoned'] },
    text: '休伯特破天荒洗净了脸上的猪油，换了件紧绷的旧礼服坐到亡夫的位子上。「我哥死得早，按乡下老理，兄弟接嫂子过门天经地义。你点个头，明儿就把传票烧了，床还是你的床，酒馆还是白鹿——只是钥匙和账本归我。」他的肥手在桌下死攥着，眼神既贪婪又发虚。',
    choices: [
      { label: '咬牙应下这桩屈辱婚事',
        ok: { fx: { sanity: -10, pressure: -100 }, set: ['hubertBride'], text: '他一把攥住你冰凉的手腕笑出了猪叫。那一刻你忽然明白，他自己也被烂账逼到了悬崖边。' } },
      { label: '当众搬出教会法：姻亲四等禁婚', check: { stat: 'dignity', dc: 50 },
        ok: { fx: { pressure: -14, dignity: 4 }, npc: { hubert: { aff: -12 } }, text: '「叔娶寡嫂是乱伦重罪，你要拉我一起挨主教鞭子？」厅堂酒客哄堂大笑，休伯特脸涨成猪肝色摔门滚了。' },
        fail: { fx: { pressure: 8 }, npc: { hubert: { aff: -10, sus: 10 } }, text: '他嗤笑一声：「少拿拉丁经吓唬老子，给神父塞两桶酒，乱伦也能念成善缘！」' } },
      { label: '端起滚烫的麦酒泼他一脸',
        ok: { fx: { pressure: 10, sanity: 6, dignity: -2 }, npc: { hubert: { aff: -25 } }, text: '酒沫顺着他红肿的眼皮往下淌。他没擦，抹了把下巴阴森森地说：「好，臭娘们，这杯酒我拿你的皮肉讨回来。」' } }
    ]
  },
  {
    id: 'tav_hidden_niche', title: '楼梯下的暗格', loc: 'tavern', seal: 'rose', weight: 30, once: true, deep: 'ines',
    req: { min: { 'ines.aff': 60 }, not: ['inesGone', 'inesCold'] },
    text: '打烊后，伊内丝撬开楼梯下发潮的橡木板，拖出一只铁皮箱：里面全是楼上客人的私信、带血手帕和偷配的钥匙。「老板活着时就拿这儿勒索乡绅，后来换我攒着。」她抬头直视你的眼睛，「我替您听了一年墙根。给我二掌柜的名分和分成，这箱脏货归您。」',
    choices: [
      { label: '立契封她做白鹿二掌柜，共享暗账',
        ok: { gain: ['slot'], npc: { ines: { aff: 12 } }, set: ['inesPartner'], text: '她舔了舔拇指在纸角按下泥印，笑得像只分到肉的母狐狸。暗格多出一格，往后每季酒馆毛利也多出一笔进账。' } },
      { label: '扔给她三枚银先令，独吞暗格', cost: 3,
        ok: { gain: ['slot'], npc: { ines: { sus: 12 } }, text: '她把银币在牙间咬了咬，皮笑肉不笑：「夫人到底比老板还会做主子。」' } },
      { label: '把暗格里的脏东西全烧掉，钉死木板',
        ok: { fx: { dignity: 3 }, npc: { ines: { aff: -16, sus: 16 } }, text: '钉子一根根砸进木头。伊内丝冷眼旁观，嘴角挂着讥讽：「在这河谷装圣女，死得最难看。」' } }
    ]
  },
  {
    id: 'tav_routine', title: '寻常的烂醉夜', loc: 'tavern', seal: 'moon', weight: 1, fallback: true,
    text: '没有惊天秘闻，只有满地吐酸、泥靴和粗鲁的调笑。炉火快灭，酒桶见底，角落里的皮匠正盯着你的腰身嘿嘿直笑。',
    choices: [
      { label: '忍着恶心守柜台到鸡叫', ok: { fx: { silver: 3, sanity: -4 }, text: '熬到天亮数完钱匣，腰像折了一般，袖口还沾着醉汉溅上的呕吐物。' } },
      { label: '让伊内丝陪几个阔佬多灌几轮烈酒', req: { not: ['inesGone'] },
        ok: { fx: { silver: 4, infamy: 4 }, npc: { ines: { aff: -5 } }, text: '伊内丝挨了几把油手，换来满盘银币。打烊时她把沾酒的围裙摔在你脸上，转身上了楼。' } },
      { label: '提前插闩打烊，留自己一口喘息', ok: { fx: { sanity: 5 }, text: '你吹灭松脂灯，把满街的肮脏锁在门外。' } }
    ]
  },

  /* ===================== 教区教堂（church） ===================== */
  {
    id: 'chu_empty_niche', title: '空着的圣龛', loc: 'church', seal: 'chalice', weight: 14, once: true,
    req: { not: ['thomasFallen'] },
    text: '弥撒时，祭坛上那只纯银圣杯换成了一只掉漆的锡杯，全村农夫伏在冰冷石阶上低头祈祷，竟没一人敢抬头看。散场后你在圣器室堵住托马斯神父，他法衣袖口蹭着当铺特有的蓝封蜡和廉价脂粉味。他抢先压低声音：「瘟疫年教会亏空太大，银器送去修补了。」',
    choices: [
      { label: '递上一枚银先令，装傻充楞替他圆场', cost: 1,
        ok: { fx: { dignity: 4 }, npc: { thomas: { aff: 7 } }, text: '他迅速把银币攥进掌心，手心全是冷汗。「天主保佑你，玛格丽特。」' } },
      { label: '花两枚先令顺着蓝封蜡去河对岸当铺查底', cost: 2, req: { noProof: 'pawned_chalice', slot: true },
        ok: { gain: ['proof:pawned_chalice'], npc: { thomas: { sus: 8 } }, text: '当铺老板拿你的银子换了句痛快话，顺手卖给你一张抄本：银圣杯早被托马斯典去填赌债和暗娼账了。' } },
      { label: '贴近他耳边轻笑：神父，您袖口的脂粉味好重',
        ok: { fx: { sanity: 2 }, npc: { thomas: { sus: 14, aff: -5 } }, text: '他浑身僵硬，脸刷地惨白，咬着牙挤出一句：「寡妇还是先管好自己的裙摆吧。」' } }
    ]
  },
  {
    id: 'chu_grille', title: '格栅后的粗重呼吸', loc: 'church', seal: 'chalice', weight: 12, once: true,
    req: { season: [1, 9], not: ['thomasFallen'] },
    text: '告解室里黑得伸手不见五指，木格栅那头传来托马斯神父压抑而急促的喘息。他问你守寡以来，夜里是否「抚摸过自己的身子、幻想过哪个男人的皮肤」。他问得又慢又脏，念珠在他指间绞得咯吱作响。',
    choices: [
      { label: '冷冷照实应付，一字不让他占便宜',
        ok: { fx: { sanity: -4, dignity: 3 }, npc: { thomas: { aff: 4 } }, text: '格栅后陷入死寂。良久他嗓音干哑地给了你最轻的补赎：三遍《圣母经》。' } },
      { label: '贴着格栅反问：神父，您昨夜在当铺后屋又是怎么补赎的？', check: { stat: 'sanity', dc: 50 },
        ok: { gain: ['proof:pawned_chalice'], npc: { thomas: { aff: 6, sus: 12 } }, text: '他的呼吸骤停，像被掐住喉咙的鸭子，崩溃地吐出典当圣杯和私会暗娼的全部丑事，哭求你替他瞒着。你一口答应，回家就把每个字写进暗账。' },
        fail: { fx: { infamy: 5 }, npc: { thomas: { sus: 16 } }, text: '「滚出去，淫妇！」他恼羞成怒拍案大骂。次日全教区都在传你在告解室里勾引神父未遂。' } },
      { label: '推门就走，把门板摔得震天响',
        ok: { fx: { sanity: 3 }, npc: { thomas: { sus: 5 } }, text: '身后传来拳头狠砸木格栅的闷响，像一头困在笼里的畜生。' } }
    ]
  },
  {
    id: 'chu_pardoner', title: '猪骨圣骸与假赎罪券', loc: 'church', seal: 'chalice', weight: 11, once: true,
    req: { season: [2, 8], not: ['thomasFallen'] },
    text: '教堂廊柱下挤满了嚎哭的农妇。一个满脸脓疮的流浪赦罪僧正高举锦盒叫卖「圣裘德的指骨」和「阿维尼翁教皇亲签赎罪券」，三先令一张，免下地狱。你一眼就认出锦盒里是根抹了猪油的猪趾骨，而托马斯神父正躲在屏风后跟他暗中分赃。',
    choices: [
      { label: '暗中摸走一张假赎罪券留作托马斯的把柄', req: { noProof: 'fake_indulgence', slot: true }, check: { stat: 'sanity', dc: 45 },
        ok: { gain: ['proof:fake_indulgence'], text: '趁农妇们挤成一团哭嚎，你顺手牵走桌上盖着猪油蜡印的假券和托马斯的分成纸条。' },
        fail: { fx: { dignity: -4, infamy: 3 }, npc: { thomas: { sus: 10 } }, text: '赦罪僧尖叫着抓住了你的袖子，诬赖你偷窃圣物，引来一片咒骂。' } },
      { label: '花两枚先令私下买断那盒「假圣骸」转卖', cost: 2,
        ok: { gain: ['item:relic_bone'], fx: { infamy: 3 }, text: '赦罪僧冲你挤眉弄眼：「同行啊！」他收了钱，把镀银猪骨塞进你袖口。' } },
      { label: '冷眼旁观，顺便在散场时提醒农妇们别上当',
        ok: { fx: { dignity: 5, infamy: -3 }, npc: { thomas: { aff: -8, sus: 8 } }, text: '几个清醒的妇人拉住了口袋。托马斯在屏风后阴冷地盯了你一眼。' } }
    ]
  },
  {
    id: 'chu_penance', title: '圣坛下的堕落', loc: 'church', seal: 'chalice', weight: 30, once: true, deep: 'thomas',
    req: { min: { 'thomas.aff': 55 }, not: ['thomasFallen'] },
    text: '暴雨夜空荡荡的教堂里，托马斯攥着一张未署名的贞洁证明拦住你，眼里满是红血丝。「终审需要教区证明你『守寡且贞洁』，我可以盖印。」他一步步把你逼到圣洗池边，声音发颤，「瘟疫那年我埋了两百具臭尸，上帝早死了。玛格丽特，今夜救救我，我就救你的白鹿。」',
    choices: [
      { label: '稳住他，让他先落印签字再谈其他',
        ok: { fx: { sanity: -3 }, npc: { thomas: { aff: 10 } }, set: ['thomasWitness', 'thomasOwes'], text: '他哆嗦着写下「dum sola et casta」盖上教区火漆。墨迹未干，你已把证明揣进怀里转身离开，留他在圣像下失魂落魄。' } },
      { label: '不再躲闪，任由他滚烫颤抖的手解开你的斗篷扣',
        ok: { fx: { sanity: 5, infamy: 6 }, npc: { thomas: { aff: 18 } }, set: ['thomasBond', 'thomasWitness'], text: '石阶冰凉，烛火在圣像脚下疯狂摇晃。事后他像个罪人般把证明塞进你衣襟，而门缝外，扫地老妇的扫帚声早就停了。' } },
      { label: '反手掏出圣杯旧事勒索他五枚先令',
        ok: { fx: { silver: 5, infamy: 3 }, npc: { thomas: { aff: -14, sus: 20 } }, text: '他眼里的火瞬间熄灭，死人般走到捐款箱前，一枚一枚抠出五枚银先令丢在你脚边。' } }
    ]
  },
  {
    id: 'chu_routine', title: '晚祷后的长舌妇', loc: 'church', seal: 'chalice', weight: 1, fallback: true,
    text: '晚祷散场，劣质牛油蜡烛冒着呛人黑烟。村里的长舌妇们挤在最后一排，唾沫横飞地嚼着谁家女儿未婚先孕、谁家偷宰了领主的羊。',
    choices: [
      { label: '买支蜡烛摆出虔诚寡妇的模样', cost: 1, ok: { fx: { dignity: 3, sanity: 4 }, text: '你低眉顺眼跪了半个时辰，长舌妇们点头赞叹：「倒还像个守本分的。」' } },
      { label: '凑过去套她们嘴里的肮脏秘闻', ok: { fx: { sanity: -2 }, set: ['gossipEdge'], text: '你听见了三桩私通、两笔黑账和一扇半夜不闩的后门。下回暗中设局，胜算大增。' } },
      { label: '替教堂浆洗沾满烛油的祭坛布', ok: { fx: { dignity: 4, sanity: -3 }, text: '碱水泡得十指发红脱皮，好歹换回几句体面评语。' } }
    ]
  },

  /* ===================== 庄园集市（market） ===================== */
  {
    id: 'mkt_lead_weight', title: '秤砣底下的铅块', loc: 'market', seal: 'scales', weight: 14, once: true,
    text: '老卖谷人刚把最后一袋发潮的黑麦扛上木秤，马丁税吏就一巴掌按住秤盘：「庄园市税，少一个铜板就扣粮！」秤砣底死死粘着一块黑铅，满街人都看见了，却没一个敢放屁——去年顶嘴的铁匠被抽烂了脊梁。老卖谷人绝望地望向你。',
    choices: [
      { label: '替老卖谷人补上两枚先令差额', cost: 2,
        ok: { fx: { dignity: 4 }, npc: { martin: { sus: 5 } }, set: ['grainDebt'], queue: [['mkt_grain_return', 2]], text: '老人含泪攥住你的手背。马丁眯着眼把你上下扫了一遍，嘴角挂着阴笑。' } },
      { label: '顺水推舟替马丁帮腔，事后与他平分黑钱',
        ok: { fx: { silver: 5, infamy: 5, dignity: -3 }, npc: { martin: { aff: 10 } }, text: '马丁把五枚先令塞进你掌心，肥厚的手指顺势在你手腕内侧来回摩挲：「这才对嘛，跟老子合伙，比当善人肥得多。」' } },
      { label: '众目睽睽下一把掀翻木秤抠出黑铅', check: { stat: 'dignity', dc: 60 },
        ok: { fx: { dignity: 7 }, npc: { martin: { aff: -12, sus: 14 } }, text: '铅块「咣当」砸在青石板上！人群爆出一阵哄笑与嘘声，马丁气得满脸肥肉直颤，却不敢当众发作。' },
        fail: { fx: { dignity: -5, infamy: 3 }, npc: { martin: { sus: 16 } }, text: '马丁反咬一口说铅块是你栽赃的，围观农夫全缩着脖子不敢作证，反倒被差役推搡了个踉跄。' } }
    ]
  },
  {
    id: 'mkt_appraisal', title: '当街估价', loc: 'market', seal: 'scales', weight: 12, once: true,
    req: { season: [1, 9], not: ['hubertBride'] },
    text: '休伯特喝得满嘴喷粪，踩在集市牲口石台上像卖母猪一样吆喝白鹿酒馆：「六桶麦酒、两间破房，外加一个屁股还算结实的年轻寡妇——谁出价高，老子连人带铺一起让！」满街醉汉和屠夫哄笑吹哨。休伯特瞥见人群里的你，嗓门更浪了：「嫂子，大伙说你值几个钱？」',
    choices: [
      { label: '笑着反唇相讥，顺势替白鹿吆喝生意',
        ok: { fx: { silver: 4, sanity: -6, dignity: -3, pressure: -5 }, text: '你扬声笑道：「白鹿的酒再酸，也比小叔子裤裆里的软货有劲！今晚进门头杯半价！」哄笑瞬间倒戈，当晚酒馆爆满，可你在后厨吐得胆汁都出来了。' } },
      { label: '当众揭他欠磨坊和赌坊两冬烂账的老底', check: { stat: 'dignity', dc: 50, auto: { flags: ['knowsNotary'] } },
        ok: { fx: { pressure: -12, dignity: 4 }, npc: { hubert: { aff: -12, sus: 14 } }, text: '笑声戛然而止。磨坊主抱着胳膊冷笑着挤到台前，休伯特吓得一脚踩空滚下石台，啃了一嘴马粪。' },
        fail: { fx: { dignity: -5, pressure: 5 }, text: '「空口无凭！」休伯特反手骂你发疯撒泼，围观闲汉只当看泼妇骂街。' } },
      { label: '攥紧指甲扭头离开',
        ok: { fx: { dignity: -2, pressure: 4, sanity: 2 }, text: '身后下流的哄笑与口哨一直追着你两条街。' } }
    ]
  },
  {
    id: 'mkt_pillory', title: '疫坑戒指与颈手枷', loc: 'market', seal: 'scales', weight: 11, once: true,
    req: { season: [2, 8] },
    text: '集市角落的颈手枷里锁着一个满脸淤青的掘墓匠，罪名是「盗掘 1361 年疫坑」。他朝路过的你嘶声喊道：「那枚金戒指不是老子偷的！是马丁税吏自己掰断死人手指撸下来的，老子只捡了双烂靴子！」周围差役骂骂咧咧拿鞭子抽他的嘴。',
    choices: [
      { label: '趁夜拿两枚先令买通狱卒，从掘墓匠嘴里套出藏戒处', cost: 2, req: { noProof: 'corpse_ring', slot: true },
        ok: { gain: ['proof:corpse_ring'], fx: { sanity: -3 }, text: '你在教堂墙根的鼠洞里挖出了那枚沾着干黑血污的金戒——马丁藏赃的老地方，连刻纹都清清楚楚。' } },
      { label: '随手丢给他半块黑面包和一碗水',
        ok: { fx: { dignity: 4, sanity: 2 }, text: '他狼吞虎咽连泥渣一起咽下，嘶声道：「好心的夫人，马丁那畜生早晚烂穿肠子。」' } },
      { label: '当作马丁的人情，去差役那儿替他作伪证压下此事',
        ok: { fx: { silver: 4, infamy: 5, dignity: -4 }, npc: { martin: { aff: 10 } }, text: '掘墓匠被割掉一只耳朵赶出河谷。马丁赏了你四枚先令，夸你「嘴严手黑」。' } }
    ]
  },
  {
    id: 'mkt_grain_return', title: '还麦', loc: 'market', seal: 'prism', weight: 0, once: true, chain: true,
    req: { flags: ['grainDebt'] },
    text: '老卖谷人推着吱呀作响的独轮车停在白鹿后门，车上是半车饱满黑麦。「去年您没让税吏逼死我全家，」他脱帽低声道，「我认得几个字，终审那天要是缺人发誓作保，我敢当众站出来。」',
    choices: [
      { label: '收下黑麦，以后按低价进货', ok: { set: ['cheapGrain'], text: '往后每季白鹿酿酒的麦芽本钱都省下一截。' } },
      { label: '折成五枚现银先令', ok: { fx: { silver: 5 }, text: '老人把五枚磨亮的银币一枚枚数清放进你掌心。' } },
      { label: '请他终审日出庭做宣誓助讼人', ok: { set: ['grainWitness'], fx: { dignity: 3 }, text: '他重重点头。在这人人自危的河谷，一个肯发毒誓替你作证的活人比金子难找。' } }
    ]
  },
  {
    id: 'mkt_tax_revenge', title: '税房的报复', loc: 'market', seal: 'scales', weight: 0, once: true, chain: true,
    req: { flags: ['martinLeashed'] },
    text: '马丁带着两个酒糟鼻品酒官气势汹汹冲进摊位。「按《面包与麦酒法令》，白鹿的麦酒必须当众验！」他舀起一勺吐在地上，狞笑道：「掺了河水！把这黑心寡妇拖上浸水椅！」',
    choices: [
      { label: '捏着鼻子交三枚银先令罚金息事宁人', cost: 3, ok: { fx: { dignity: -2 }, text: '你把银币砸进马丁手里。他阴笑着收队，算是先讨回了一口恶气。' } },
      { label: '逼老品酒官当着全街面再尝一口', check: { stat: 'dignity', dc: 55 },
        ok: { fx: { dignity: 6 }, npc: { martin: { aff: -6 } }, text: '老品酒官抿了两口皱眉道：「醇度够格，没掺水。」马丁当众下不来台，恨恨摔了木勺。' },
        fail: { fx: { dignity: -8, infamy: 4 }, text: '品酒官早收了马丁的钱，一口咬定你掺水。你被绑上浸水椅按进臭水沟浸了三次，浑身滴着绿藻爬上岸。' } },
      { label: '当众高喊他阴阳税票的旧丑',
        ok: { fx: { infamy: 4, pressure: -3 }, npc: { martin: { sus: 12 } }, text: '围观人群哄笑起哄，马丁脸色铁青带着人灰溜溜撤了，梁子结得更死。' } }
    ]
  },
  {
    id: 'mkt_glove', title: '铁手套与买断', loc: 'market', seal: 'hart', weight: 30, once: true, deep: 'roland',
    req: { min: { 'roland.aff': 60 }, not: ['rolandEnemy', 'rolandBetrothed', 'hubertBride'] },
    text: '罗兰勒住高头黑马拦在集市口，居高临下摘下一只皮铁手套抛向你——在庄园惯例里，这是骑士下聘宣示所有权。「终审我替你压场，白鹿挂我的纹章，你还管账，」他盯着你的胸口和眼眸，「代价是你归我，不准再让别的野狗沾边。」',
    choices: [
      { label: '接过铁手套，押上自由换生路',
        ok: { fx: { pressure: -18, dignity: 4, sanity: -6 }, set: ['rolandBetrothed', 'rolandPatron'], text: '手套里残留着他掌心的汗与铁锈味。当晚休伯特就吓得缩了头，而你摸着冷硬的铁片，整夜合不上眼。' } },
      { label: '压住心跳请他宽限一季再答复', check: { stat: 'dignity', dc: 55 },
        ok: { npc: { roland: { aff: 3 } }, text: '他收回手套冷笑：「一季。别把我的耐性当软弱。」' },
        fail: { npc: { roland: { aff: -10, sus: 10 } }, text: '「拖延？」他一夹马腹险些擦倒你，「在法国，不肯开城的镇子最后都烧成了焦炭。」' } },
      { label: '当众把铁手套扔回泥地',
        ok: { fx: { pressure: 8, dignity: 3 }, npc: { roland: { aff: -22, sus: 15 } }, set: ['rolandSpurned'], text: '全场死寂。罗兰弯腰捡起手套掸去泥点，目光像看一具死尸：「很好。等着瞧吧。」' } }
    ]
  },
  {
    id: 'mkt_remission', title: '楼上的对账', loc: 'market', seal: 'scales', weight: 30, once: true, deep: 'martin',
    req: { min: { 'martin.aff': 45 }, not: ['martinLeashed', 'martinFavour', 'martinSpurned'] },
    text: '税房暗室里，马丁把一张免税令推过桌面，又拿油腻的胖指头按住纸角。「每季三先令什一税，我大笔一挥就能全免，」他舔了舔嘴唇，眼神肆无忌惮地扫过你的领口与腰线，「条件简单：每季收账夜，你锁好白鹿的门，在楼上陪老子单独『对账』。」',
    choices: [
      { label: '吞下屈辱收下免税令，用身体换喘息',
        ok: { npc: { martin: { aff: 12 } }, set: ['martinFavour'], fx: { sanity: -6 }, text: '纸很轻，压在心口却像墓碑。从此每季那一晚，你会数着通往楼上的十四级木阶，任由他满身蒜臭压下来，脑子里只反复默念着六十银先令。' } },
      { label: '反手甩出双份税票拍在他肥脸上', req: { proof: 'double_tax' },
        ok: { npc: { martin: { aff: -18, sus: 28 } }, set: ['martinLeashed'], text: '他脸上的淫笑瞬间僵死，额头渗出冷汗，乖乖把免税令推到你手边：「免税……不用上楼。」' } },
      { label: '冷笑着把免税令推回去',
        ok: { fx: { dignity: 3 }, npc: { martin: { aff: -12, sus: 12 } }, set: ['martinSpurned'], text: '他恼羞成怒嗤了一声：「装什么贞洁烈妇！等税房把你榨干，我看你跪不跪着求老子！」' } }
    ]
  },
  {
    id: 'mkt_routine', title: '集日喧嚣', loc: 'market', seal: 'scales', weight: 1, fallback: true,
    text: '集日泥泞不堪，猪粪、咸鱼和羊毛膻味熏天。绞刑架就在广场尽头晃荡，底下的小贩照样扯着嗓子讨价还价。',
    choices: [
      { label: '拉一桶陈酿去摊位硬卖', ok: { fx: { silver: 3, sanity: -3 }, text: '你跟奸商唇枪舌剑扯了一下午，嗓子冒烟，总算多抠出几枚铜板。' } },
      { label: '趁麦价低谷囤一批黑麦芽', cost: 3, req: { not: ['maltStock'] }, ok: { set: ['maltStock'], text: '麻袋扛进酒窖，下季结算这笔本钱就能连本带利翻回来。' } },
      { label: '在河边独自坐一会儿避开人群', ok: { fx: { sanity: 4 }, text: '听着圣裘德河水奔流，暂时忘了传票和满嘴污秽的男人。' } }
    ]
  },

  /* ===================== 暗巷后院（alley） ===================== */
  {
    id: 'aly_third_knock', title: '第三声敲门', loc: 'alley', seal: 'moon', weight: 14, once: true,
    text: '子夜黑雨，后门响起三短一长的暗号——你亡夫生前干私活的接头声。门外三个蒙面走私客拖着浸湿的麻包，领头的亮出腰间短刀：「你男人生前拿酒窖西墙第三块砖替咱们藏货，还欠我们一趟过路账。开门放货，六枚先令归你；不开，老子砸了你的锁。」',
    choices: [
      { label: '开门收下走私羊毛，赚这笔刀头血钱',
        ok: { fx: { silver: 7, infamy: 6, sanity: -4 }, set: ['smuggleDeal'], queue: [['aly_raid', 2]], text: '未纳税的走私羊毛塞满地窖暗洞。领头的丢下七枚冰冷先令，临走阴测测笑道：「船上了岸，可就别想下船了。」' } },
      { label: '隔着门链亮出切肉刀，逼他们先结亡夫旧账', check: { stat: 'sanity', dc: 50 },
        ok: { fx: { silver: 8, infamy: 3 }, text: '双方隔着门缝对峙了半盏茶。那恶汉见你眼都不眨，骂了声「毒妇」，塞进八枚先令才拖货另找下家。' },
        fail: { fx: { sanity: -9, dignity: -2 }, text: '他们一脚踹断门链冲进酒窖乱翻一通，临走砸烂了两只酒桶，还朝你脸上啐了口浓痰。' } },
      { label: '死顶门栓装死不开',
        ok: { fx: { sanity: -3 }, text: '门外传来几声低骂。天亮开门时，一把沾着干血的剥皮小刀死死插在门框上。' } }
    ]
  },
  {
    id: 'aly_loose_laces', title: '松开的系带与血盆', loc: 'alley', seal: 'rose', weight: 12, once: true,
    req: { season: [1, 9], not: ['veraGone'] },
    text: '维拉婆婆后屋飘出浓烈的苦艾、焦炭和鲜血腥味。一个脸色惨白、裙摆系带松散的年轻姑娘捂着小腹扶墙踉跄而出——竟是托马斯神父屋里那个所谓的「侄女」，裙角还渗着暗红血点。维拉端着一盆血水泼进臭水沟，冲你阴森一笑：「撞见了？正好，帮我在白鹿偷偷代卖『安神助兴水』，三七分账。」',
    choices: [
      { label: '答应合伙卖黑药，每季坐收分成',
        ok: { fx: { infamy: 4 }, npc: { vera: { aff: 12 } }, set: ['veraPartner'], text: '她递来一筐蜡封黑陶瓶：「有钱老爷找刺激，穷鬼买安眠，卖出去全是足银，别问死活。」' } },
      { label: '替颤抖的姑娘付清药钱，换走她的亲笔药方', cost: 2, req: { slot: true, noProof: 'niece_secret' },
        ok: { gain: ['proof:niece_secret'], text: '姑娘哭得几乎昏死，攥着你的裙摆伏地哭求。你扶起她，顺手把那张写着司铎屋号的药方折进了袖袋。' } },
      { label: '捂住口鼻扭头快走',
        ok: { npc: { vera: { sus: 7 } }, text: '维拉在血雾后咯咯怪笑：「装什么干净！这河谷的女人，迟早都得进老娘这扇后门。」' } }
    ]
  },
  {
    id: 'aly_blood_note', title: '门缝里的血字条', loc: 'alley', seal: 'rose', weight: 12, once: true,
    req: { min: { pressure: 35 }, not: ['hubertBride'] },
    text: '清晨推门，一张浸满暗红猪血的粗纸压在门槛石下：「臭寡妇，再不交出钥匙，老子半夜撬门把你剥光绑在酒桶上让全磨坊伙计轮流尝鲜！」字里掺着粗麦麸——磨坊地痞的脏手段。伊内丝瞥了一眼说昨晚休伯特就在磨坊请恶汉喝酒。',
    choices: [
      { label: '把血书直接递给罗兰爵士', req: { not: ['rolandEnemy'] },
        ok: { fx: { pressure: -8 }, npc: { roland: { aff: 6 } }, text: '罗兰眼里掠过一丝暴戾，将血书塞进铁手套：「磨坊那帮杂碎欠收拾了。」次日两个地痞被人打断了腿扔进沟里。' } },
      { label: '忍着恶寒收进暗格留作证物', req: { slot: true },
        ok: { gain: ['proof:bloody_note'], fx: { sanity: -4 }, text: '每次翻看账簿，那行恶毒肮脏的血字都在刺你的眼。' } },
      { label: '扔进炉灶烧成灰，把门栓加粗三道',
        ok: { fx: { sanity: -6, pressure: 4 }, text: '纸烧完了，那股生猪血味却在屋里散了整整三天。' } }
    ]
  },
  {
    id: 'aly_statute_labour', title: '违法的工钱', loc: 'alley', seal: 'rose', weight: 10, once: true,
    req: { season: [1, 8] },
    text: '黑死病后壮丁死绝，国王颁下《劳工法》严禁私涨工钱，违者坐牢罚款。暗巷墙根下，三个外乡逃亡泥瓦匠压低帽檐找你谈条件：领主只给旧价一便士，他们宁愿黑夜里替你抢修漏雨的酒窖顶，但要现结两倍工钱且绝不声张。',
    choices: [
      { label: '违法高价雇他们连夜修窖，换后几季多产好酒', cost: 4,
        ok: { fx: { infamy: 3 }, set: ['cellarRepaired'], text: '一夜工夫酒窖滴水不漏，霉味全消。他们拿钱消失在晨雾里，而你从此每季都能多卖出一桶好酒。' } },
      { label: '压价敲竹杠：不干我就告你们违反《劳工法》', check: { stat: 'dignity', dc: 52 }, riskHint: '失手将遭流民抢劫与羞辱',
        ok: { fx: { silver: 3, infamy: 5 }, text: '领头的泥瓦匠咬碎了牙，掏出三枚先令买你闭嘴，恶狠狠啐了口唾沫连夜逃离河谷。' },
        fail: { fx: { dignity: -4, sanity: -4 }, text: '三个人把你堵进死胡同抢走了钱袋里的零钱，还推你摔进了一滩烂泥。' } },
      { label: '直接向庄园法警举报领赏',
        ok: { fx: { silver: 3, dignity: 2, sanity: -3 }, text: '法警拖走三个流民戴上脚镣送去服苦役，赏了你三枚沾血的银先令。' } }
    ]
  },
  {
    id: 'aly_notary', title: '断指废公证人', loc: 'alley', seal: 'rose', weight: 0, once: true, chain: true,
    req: { flags: ['knowsNotary'] },
    text: '暗巷尽头漏风的破棚里，那个因造假被砍断右手拇指的老公证人正用残掌夹着鹅毛笔写艳诗。一听「休伯特」和「圣米迦勒节」，他干瘪的嘴角咧开漏风的黄牙：「那蠢猪给了我六枚先令。现在你想买我的真话？先掏五枚银先令，不然滚。」',
    choices: [
      { label: '掏出五枚银先令买他亲笔自白与伪印拓样', cost: 5, req: { noProof: 'forged_deed', slot: true },
        ok: { gain: ['proof:forged_deed'], text: '他拿残指蘸着红蜡按上手印，狞笑道：「这张纸够把休伯特送上颈手枷，也够把老子送上绞架——老子反正活够了。」' } },
      { label: '拿尖刀抵住他喉咙威胁立刻送官', check: { stat: 'dignity', dc: 50 }, riskHint: '失手老骗子会逃离河谷，断掉伪契线索', req: { noProof: 'forged_deed', slot: true },
        ok: { gain: ['proof:forged_deed'], fx: { infamy: 3 }, text: '老骗子尿湿了破裤裆，颤抖着把伪造经过写得一清二楚。' },
        fail: { set: ['notaryFled'], fx: { sanity: -3 }, text: '他抓起一把草木灰扬进你眼里翻窗逃跑，从此在河谷人间蒸发。' } },
      { label: '转头把老骗子的躲藏处卖给休伯特灭口', riskHint: '沾染人命，余下每季都将心神不宁',
        ok: { fx: { silver: 7, infamy: 6, sanity: -10, pressure: -6 }, npc: { hubert: { aff: 14 } }, set: ['notaryDead'], text: '三天后圣裘德河捞起一具喉咙被割开的浮尸。你在账本记下七枚银先令，墨水晕开像一滩暗血。' } }
    ]
  },
  {
    id: 'aly_raid', title: '抄家搜查', loc: 'alley', seal: 'scales', weight: 0, once: true, chain: true,
    req: { flags: ['smuggleDeal'] },
    text: '马丁带着四个凶神恶煞的庄园打手闯进白鹿，铁棍直敲酒窖西墙。「有人举报你私藏走私羊毛！」马丁一把攥住你的胳膊，满嘴烂牙喷着酒气，「搜查可以抄得你倾家荡产，也可以草草收兵——就看寡妇肯拿钱买，还是肯上楼陪老子快活。」',
    choices: [
      { label: '咬牙塞给他六枚银先令打发瘟神', cost: 6, ok: { npc: { martin: { aff: 5 } }, fx: { infamy: 2 }, text: '银币落进他油腻的皮袋，打手们象征性敲了两下墙砖，拎走一壶酒扬长而去。' } },
      { label: '冷着脸带他上楼，用肉体换西墙不破', riskHint: '理智重创、体面受损，马丁大为受用',
        ok: { fx: { sanity: -14, dignity: -5 }, npc: { martin: { aff: 16 } }, text: '楼梯十四级，每一级都像踩在碎玻璃上。他喘息着从你身上滚下去后，楼下打手喝完了一桶麦酒，西墙一块砖都没动。' } },
      { label: '冷笑一声：尽管拆墙，拆不出东西就上公堂', check: { stat: 'dignity', dc: 55 }, riskHint: '高风险：搜出脏货将遭重罚与恶名暴涨',
        ok: { fx: { dignity: 3 }, text: '他们抡锤砸裂了三块砖竟空无一物——你亡夫设的假夹层深在地下三尺。马丁骂骂咧咧收兵。' },
        fail: { fx: { silver: -6, infamy: 12, dignity: -8 }, text: '夹层被铁撬掘开，未税羊毛滚落一地。你被当场搜走六枚先令罚金，丑闻传遍整个教区。' } }
    ]
  },
  {
    id: 'aly_cough', title: '咳血的冬天', loc: 'alley', seal: 'rose', weight: 18, once: true,
    req: { flags: ['hubertPoisoned'] },
    text: '休伯特没立刻咽气，却在一旬内瘦得脱相，整夜呕黑血。城里来的放血庸医胡诌是「黑胆汁淤积」。暗巷口，维拉婆婆把玩着一只空陶瓶，浑浊的独眼闪着精光：「放血大夫是蠢猪，老娘不是。四枚封口银，不然我就告诉法警他喝了谁家的酒。」',
    choices: [
      { label: '塞给她四枚先令封住她的臭嘴', cost: 4, ok: { npc: { vera: { aff: 6 } }, text: '她咬了咬银币塞进破袍：「放心，死人不会说话，老娘的嘴比棺材板还严。」' } },
      { label: '冷笑反咬：卖毒药的巫婆上了火刑架可比我烧得旺', check: { stat: 'sanity', dc: 50 }, riskHint: '失手将引爆投毒流言，恶名飙升',
        ok: { npc: { vera: { sus: 12 } }, text: '她死盯你良久，忽然桀桀怪笑：「好毒的丫头，比老娘当年还狠！」从此谁也没再提那瓶乌头。' },
        fail: { fx: { infamy: 16 }, npc: { vera: { aff: -18 } }, text: '三天后全河谷疯传白鹿的寡妇在酒里下巫毒害死亲夫与小叔，连醉鬼都不敢轻易进门。' } },
      { label: '提着灯去磨坊后屋看他咽气前的模样', ok: { fx: { sanity: -9, pressure: -6 }, npc: { hubert: { aff: 10 } }, text: '他躺在发臭的草席上吐着血沫，认出你时竟露出几分恐惧与哀求。你静静看了一刻钟，转身吹灭了油灯。' } }
    ]
  },
  {
    id: 'aly_rue', title: '芸香与断肠乌头', loc: 'alley', seal: 'rose', weight: 30, once: true, deep: 'vera',
    req: { min: { 'vera.aff': 50 }, not: ['veraGone', 'hubertPoisoned', 'hubertBride'] },
    text: '炭盆映得维拉满脸沟壑像老树皮。她推来两只黑陶瓶：左边是浓芸香，「治失眠、落孽种，喝了还能活」；右边无字无印，「乌头慢毒，混进麦酒尝不出味，半月吐血而亡，连教士都当是旧疫复发。休伯特每晚都在磨坊喝白鹿的酒，丫头，你自己选。」',
    choices: [
      { label: '买下芸香安眠水', cost: 3, veraPrice: true, ok: { gain: ['item:sleep_draught'], text: '「留着吧，」维拉沙哑地说，「终审前那几夜，人最容易疯。」' } },
      { label: '买下那瓶无标乌头毒', cost: 6, veraPrice: true, riskHint: '开启下毒暗线，高恶名与良心反噬',
        ok: { gain: ['item:bitter_draught'], fx: { infamy: 3 }, npc: { vera: { aff: 6 } }, queue: [['tav_poison', 0]], text: '她一声不吭，用沾油的麻布把黑陶瓶缠了三层递给你。你的指尖冰得像摸到了死尸。' } },
      { label: '摇头拒绝：我还没到买毒杀人的地步', ok: { fx: { sanity: 2 }, npc: { vera: { aff: -5 } }, text: '「都这么说，」她把毒瓶收回暗格，「被逼到墙角时，个个跑得比野狗还快。」' } }
    ]
  },
  {
    id: 'aly_routine', title: '暗巷脏活', loc: 'alley', seal: 'rose', weight: 1, fallback: true,
    text: '夜巷没有圣像，只有老鼠啃腐肉的沙沙声、低贱的喘息和不见光的交易。',
    choices: [
      { label: '帮私枭把一包来路不明的脏货渡过河', riskHint: '快钱，但恶名大幅上涨', ok: { fx: { silver: 3, infamy: 10, sanity: -4 }, text: '包裹渗着不明腥气，你死死忍住没拆。拿回三枚染污银币时，两只靴子全泡烂了。' } },
      { label: '躲在粪堆后偷听暗巷密谈', ok: { fx: { sanity: -2 }, set: ['gossipEdge'], text: '浑身沾满臭气，却听见了一桩够人坐牢的丑事。下回暗中设局胜算大涨。' } },
      { label: '快步离开这是非之地', ok: { fx: { sanity: 4 }, text: '你绕开巷口那具冻僵的乞丐尸体，头也不回走回白鹿。' } }
    ]
  },

  /* ===================== 账房急报（换季强制，不耗烛火） ===================== */
  {
    id: 'cri_plague_heriot', title: '死手税与疫账', loc: 'home', seal: 'prism', crisis: true, once: true, priority: 5,
    req: { season: [3, 3] },
    text: '庄园总管带着恶仆踹开大门：按领主惯例，佃户死后须缴「死手税」——领主牵走最好牲口，教会拿走次好。你丈夫死于 1361 年那场「儿童瘟疫」，白鹿没有牛羊，总管的脏手直接拍上了酒窖大门。',
    choices: [
      { label: '咬牙折现交出四枚银先令', cost: 4, ok: { text: '总管在羊皮名册上划掉你亡夫的名字。他在人世间最后一点痕迹，被四枚银子买断了。' } },
      { label: '忍痛交出亡夫生前封存的最好一桶陈酿', riskHint: '后续每季佃租小幅减少', ok: { fx: { dignity: 2, sanity: -3 }, set: ['heriotAle'], text: '恶仆笑着把橡木桶滚出门槛，木桶砸在青石板上咚咚作响，像极了下葬时的棺材。' } },
      { label: '搬出罗兰爵士压阵', check: { npc: 'roland', key: 'aff', dc: 45, auto: { flags: ['rolandOwes'] } }, riskHint: '失手将被总管强罚六枚先令', req: { not: ['rolandEnemy'] },
        ok: { npc: { roland: { aff: 4 } }, text: '罗兰派亲兵传了一句话，总管立刻陪笑合册滚蛋。你知道这份人情终究要连本带利还给骑士。' },
        fail: { fx: { silver: -6 }, npc: { roland: { sus: 5 } }, text: '罗兰压根没理会。总管冷笑一声，强抢走六枚先令当作「延误罚金」。' } }
    ]
  },
  {
    id: 'cri_door', title: '半夜砸门', loc: 'home', seal: 'scales', crisis: true, once: true, priority: 8,
    req: { min: { pressure: 50 }, not: ['hubertBride'] },
    text: '午夜，休伯特带着三个醉醺醺的磨坊恶汉拿铁锤猛砸白鹿大门！「骚寡妇开门！老子来查我哥的酒窖，顺便暖暖被窝！」门闩咯吱欲裂，伊内丝抓着菜刀在楼梯口发抖，楼上客人都躲在房里不敢出声。',
    choices: [
      { label: '从门缝塞出五枚银先令破财消灾', cost: 5, ok: { fx: { pressure: -10 }, text: '外面响起恶汉们分赃的狂笑，骂骂咧咧拎着钱走了。' } },
      { label: '叫伊内丝翻后墙去庄园搬罗兰救兵', check: { npc: 'roland', key: 'aff', dc: 40, auto: { flags: ['rolandOwes'] } }, riskHint: '失手将损理智并加剧压迫', req: { not: ['inesGone', 'rolandEnemy'] },
        ok: { fx: { pressure: -9 }, npc: { roland: { aff: 4 } }, text: '铁蹄声踏碎黑夜，罗兰连马都没下，一马鞭抽烂了休伯特的额角，把几条野狗赶得抱头鼠窜。' },
        fail: { fx: { pressure: 5, sanity: -7 }, text: '伊内丝空手哭着跑回来。铁锤砸裂了门板，直到鸡叫他们才骂着散去。' } },
      { label: '拎着滚油锅死顶门闩跟他们拼命', riskHint: '拼掉大片理智，但能立住硬骨头名声', ok: { fx: { sanity: -10, dignity: 3 }, text: '你隔着门缝泼出一勺滚烫猪油，烫得一个恶汉杀猪般惨叫。天亮时他们终于撤了，你肩膀青紫一片，全村却传开了「白鹿寡妇不好惹」。' } }
    ]
  },
  {
    id: 'cri_key', title: '夺钥临时令', loc: 'home', seal: 'scales', crisis: true, once: true, priority: 9,
    req: { min: { pressure: 75 }, item: 'cellar_key', not: ['hubertBride'] },
    text: '休伯特带着庄园法警举着一纸临时扣押令登门：宣称你「挥霍亡夫产业」，终审前酒窖须交由亲属代管。法警伸出粗糙大手，直指你腰间那把黄铜酒窖钥匙。',
    choices: [
      { label: '被迫交出酒窖钥匙', riskHint: '每季酒馆被动毛利永久减少', ok: { fx: { pressure: -10, sanity: -7 }, lose: ['item:cellar_key'], text: '钥匙被硬生生扯下腰带，休伯特得意地在你面前晃得叮当响。从此每季少一笔安稳进账。' } },
      { label: '暗中往法警袖子里塞进八枚银先令', cost: 8, ok: { fx: { pressure: -6 }, text: '法警掂了掂分量，板起脸宣布「印章模糊，改日重审」，把气急败坏的休伯特拦在门外。' } },
      { label: '当众抖出伪造地契的铁证反将一军', req: { proofAny: ['forged_deed', 'clerk_testimony', 'bailiff_bribe'] },
        ok: { fx: { pressure: -22, dignity: 4 }, text: '你冷笑着念出亡夫葬礼日期。法警脸色一变立刻收起扣押令，休伯特像挨了一记闷棍，灰溜溜滚出了街口。' } }
    ]
  },
  {
    id: 'cri_visitation', title: '总铎宗教巡视', loc: 'home', seal: 'chalice', crisis: true, once: true, priority: 7,
    req: { min: { infamy: 70 } },
    text: '主教派来的总铎亲临巡视，教会法庭的召唤吏把一纸拉丁传票拍在你脸上：「玛格丽特，流言指你放贷、私通、勾结巫婆。按教会法，你须缴赎罪罚金、请宣誓助讼人洗清罪名，否则穿白衣赤脚游街苦修！」',
    choices: [
      { label: '破财交出十枚银先令「慈善捐款」消灾', cost: 10, ok: { fx: { infamy: -22 }, text: '书记员收钱落笔，把你的罪名划去。教会宽恕一切罪孽，只要银子足数。' } },
      { label: '请托马斯神父当堂发誓担保你的清白', check: { npc: 'thomas', key: 'aff', dc: 50, auto: { flags: ['thomasOwes'] } }, riskHint: '失手将遭教会加罪与损体面', req: { not: ['thomasFallen'] },
        ok: { fx: { infamy: -16 }, npc: { thomas: { sus: 10 } }, text: '托马斯按着《圣经》满头大汗地发誓你是贞洁良妇，说完连十字都不敢画圆。' },
        fail: { fx: { infamy: 6, dignity: -6 }, text: '托马斯撇清关系说「不敢妄证」。总铎冷哼一声，在你的案卷上添了重重一笔。' } },
      { label: '屈辱接受白衣赤脚绕教堂苦修三周', riskHint: '大幅折损体面与理智以洗去恶名', ok: { fx: { infamy: -18, dignity: -12, sanity: -9 }, text: '碎石割破脚掌，冰雨浇透单薄白麻衣。暴民的唾沫与秽语泼满你的脸，三周走完，罪名消了，体面也烂透了。' } }
    ]
  },
  {
    id: 'cri_well', title: '后院井里的数钱声', loc: 'home', seal: 'prism', crisis: true, once: false, cooldown: 3, priority: 6,
    req: { max: { sanity: 25 } },
    text: '深夜，后院枯井底下传来亡夫嘶哑的数钱声：「四十八、四十九……」然后是一声湿漉漉的咳血，再从头数起。你抓着伊内丝的肩膀问她听见没有，她惊恐地盯着你发青的眼圈摇头。',
    choices: [
      { label: '连夜找维拉买一剂猛安神药', cost: 3, veraPrice: true, req: { not: ['veraGone'] }, ok: { fx: { sanity: 16 }, text: '浓重的罂粟苦汁灌下喉咙，耳边的鬼声终于被死沉的麻木压了下去。' } },
      { label: '跑去教堂在冰冷石板上跪到天明', ok: { fx: { sanity: 8, dignity: 1 }, text: '膝盖冻得失去知觉，祷词全忘了，好歹没再听见那声音。' } },
      { label: '提着松脂火把亲自下井看个究竟', check: { stat: 'sanity', dc: 30 }, riskHint: '高风险：失手理智大跌且遭街坊议论发疯',
        ok: { fx: { silver: 6, sanity: 6 }, text: '潮湿砖缝里竟真塞着一只发霉皮袋——六枚亡夫生前藏的私房先令！你在井底失声狂笑。' },
        fail: { fx: { sanity: -11, dignity: -5 }, text: '清晨邻居发现你浑身烂泥抱在井沿上喃喃自语，整个集市都传「白鹿寡妇撞了鬼快疯了」。' } }
    ]
  },
  {
    id: 'cri_summons', title: '终审传票与英语法庭', loc: 'home', seal: 'scales', crisis: true, once: true, priority: 4,
    req: { season: [8, 8] },
    text: '庄园书记员钉下最后一张红蜡传票：下季收束日，在圣裘德教堂前廊当众清账终审。依国王 1362 年新颁《诉讼用语法》，今年起法庭改用英语审案，休伯特没法再拿法语拉丁文糊弄你——但他花血本从郡城请了一名吃人不吐骨头的讼师。',
    choices: [
      { label: '花五枚先令也请一位郡城老讼师拆招', cost: 5, ok: { set: ['hasAdvocate'], text: '讼师收钱露出一口黄牙：「放心，我能把利息和诉讼费硬生生砍掉五枚先令，剩下的银子您自己凑齐。」' } },
      { label: '挨家挨户奔走拉拢宣誓助讼人', ok: { fx: { dignity: 4, sanity: -4 }, set: ['seekWitness'], text: '吃了一鼻子闭门羹与白眼，总算有三个老街坊肯签字出庭作保。' } },
      { label: '拔下传票反手钉死在休伯特家门板上', ok: { fx: { pressure: 5, sanity: 4, infamy: 2 }, text: '铁钉砸进木头的脆响痛快极了。这很鲁莽，但你今晚终于能睡个痛快觉。' } }
    ]
  }
];

export const STORY_NODES: StoryNode[] = [
  ...BASE_NODES,
  ...M1_EXPANSION_NODES,
  ...STORY_NODES_V3,
  ...STORY_NODES_DESIRE,
  ...STORY_NODES_KNIGHT
];
