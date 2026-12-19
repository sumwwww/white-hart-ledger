import * as v from 'valibot';

export const StatKeySchema = v.picklist([
  'silver',
  'dignity',
  'infamy',
  'sanity',
  'pressure',
  'health',
  'heart',
  'poise'
]);

export const LocKeySchema = v.picklist([
  'tavern',
  'church',
  'market',
  'alley',
  'slum',
  'manor',
  'palace',
  'home'
]);

export const SealKeySchema = v.picklist(['hart', 'rose', 'scales', 'chalice', 'moon', 'prism']);
export const NpcIdSchema = v.picklist(['hubert', 'martin', 'ines', 'thomas', 'roland', 'vera']);
export const DifficultySchema = v.picklist(['chronicle', 'ironblood']);
export const OriginIdSchema = v.picklist(['widow', 'knight', 'monk', 'merchant']);

export const FxSchema = v.partial(
  v.object({
    silver: v.number(),
    dignity: v.number(),
    infamy: v.number(),
    sanity: v.number(),
    pressure: v.number(),
    health: v.number(),
    heart: v.number(),
    poise: v.number()
  })
);

export const NpcDeltaSchema = v.partial(
  v.object({
    aff: v.number(),
    sus: v.number()
  })
);

export const CondSchema = v.partial(
  v.object({
    season: v.tuple([v.number(), v.number()]),
    seasonMod: v.array(v.number()),
    min: v.record(v.string(), v.number()),
    max: v.record(v.string(), v.number()),
    flags: v.array(v.string()),
    not: v.array(v.string()),
    proof: v.string(),
    proofAny: v.array(v.string()),
    noProof: v.string(),
    item: v.string(),
    noItem: v.string(),
    trait: v.string(),
    noTrait: v.string(),
    minTier: v.number(),
    maxTier: v.number(),
    night: v.boolean(),
    disaster: v.string(),
    minDebt: v.number(),
    slot: v.boolean()
  })
);

export const OutcomeSchema = v.object({
  text: v.pipe(v.string(), v.minLength(4)),
  fx: v.optional(FxSchema),
  npc: v.optional(v.record(v.string(), NpcDeltaSchema)),
  gain: v.optional(v.array(v.string())),
  lose: v.optional(v.array(v.string())),
  set: v.optional(v.array(v.string())),
  clear: v.optional(v.array(v.string())),
  trait: v.optional(v.array(v.string())),
  loseTrait: v.optional(v.array(v.string())),
  debt: v.optional(v.number()),
  queue: v.optional(v.array(v.tuple([v.string(), v.number()]))),
  next: v.optional(v.string()), // 多拍连贯对话：直接衔接下一幕节点（不额外扣烛火）
  ink: v.optional(v.string()),  // 切入开源 inkjs 多回合深度剧场
  chronicle: v.optional(v.string()) // 写入图文编年史的文学化手记
});

export const CheckSchema = v.object({
  stat: v.optional(StatKeySchema),
  npc: v.optional(NpcIdSchema),
  key: v.optional(v.picklist(['aff', 'sus'])),
  dc: v.number(),
  auto: v.optional(CondSchema)
});

export const ChoiceSchema = v.object({
  label: v.pipe(v.string(), v.minLength(2)),
  cost: v.optional(v.number()),
  veraPrice: v.optional(v.boolean()), // 维拉药价标记：持有 veraDiscount 自动半价
  riskHint: v.optional(v.string()),   // 叙事化风险提示
  req: v.optional(CondSchema),
  check: v.optional(CheckSchema),
  ok: OutcomeSchema,
  fail: v.optional(OutcomeSchema)
});

export const StoryNodeSchema = v.object({
  id: v.pipe(v.string(), v.minLength(2)),
  title: v.pipe(v.string(), v.minLength(1)),
  loc: LocKeySchema,
  origin: v.optional(v.array(OriginIdSchema)),
  seal: v.optional(SealKeySchema),
  weight: v.optional(v.number()),
  priority: v.optional(v.number()),
  once: v.optional(v.boolean()),
  cooldown: v.optional(v.number()),
  chain: v.optional(v.boolean()),
  beat: v.optional(v.boolean()), // 二段对话续幕（仅由前幕 next 触发，不入随机池）
  crisis: v.optional(v.boolean()),
  fallback: v.optional(v.boolean()),
  nightOnly: v.optional(v.boolean()),
  deep: v.optional(NpcIdSchema),
  req: v.optional(CondSchema),
  text: v.pipe(v.string(), v.minLength(12)),
  choices: v.pipe(v.array(ChoiceSchema), v.minLength(2), v.maxLength(4))
});

export type StatKey = v.InferOutput<typeof StatKeySchema>;
export type LocKey = v.InferOutput<typeof LocKeySchema>;
export type SealKey = v.InferOutput<typeof SealKeySchema>;
export type NpcId = v.InferOutput<typeof NpcIdSchema>;
export type Difficulty = v.InferOutput<typeof DifficultySchema>;
export type OriginId = v.InferOutput<typeof OriginIdSchema>;
export type Fx = v.InferOutput<typeof FxSchema>;
export type NpcDelta = v.InferOutput<typeof NpcDeltaSchema>;
export type Cond = v.InferOutput<typeof CondSchema>;
export type Outcome = v.InferOutput<typeof OutcomeSchema>;
export type Check = v.InferOutput<typeof CheckSchema>;
export type Choice = v.InferOutput<typeof ChoiceSchema>;
export type StoryNode = v.InferOutput<typeof StoryNodeSchema>;

/** 严禁晦涩缩写正则：全局校验 */
export const BAD_ABBR_RE = /(?:^|[\s·])(?:心|银)\s*[+−-]\d|\b\d+s\b/;
