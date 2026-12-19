import * as v from 'valibot';

export const StatKeySchema = v.picklist(['silver', 'dignity', 'infamy', 'sanity', 'pressure']);
export const LocKeySchema = v.picklist(['tavern', 'church', 'market', 'alley', 'home']);
export const SealKeySchema = v.picklist(['hart', 'rose', 'scales', 'chalice', 'moon', 'prism']);
export const NpcIdSchema = v.picklist(['hubert', 'martin', 'ines', 'thomas', 'roland', 'vera']);

export const FxSchema = v.partial(
  v.object({
    silver: v.number(),
    dignity: v.number(),
    infamy: v.number(),
    sanity: v.number(),
    pressure: v.number()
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
    min: v.record(v.string(), v.number()),
    max: v.record(v.string(), v.number()),
    flags: v.array(v.string()),
    not: v.array(v.string()),
    proof: v.string(),
    proofAny: v.array(v.string()),
    noProof: v.string(),
    item: v.string(),
    noItem: v.string(),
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
  queue: v.optional(v.array(v.tuple([v.string(), v.number()])))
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
  req: v.optional(CondSchema),
  check: v.optional(CheckSchema),
  ok: OutcomeSchema,
  fail: v.optional(OutcomeSchema)
});

export const StoryNodeSchema = v.object({
  id: v.pipe(v.string(), v.minLength(2)),
  title: v.pipe(v.string(), v.minLength(1)),
  loc: LocKeySchema,
  seal: v.optional(SealKeySchema),
  weight: v.optional(v.number()),
  priority: v.optional(v.number()),
  once: v.optional(v.boolean()),
  cooldown: v.optional(v.number()),
  chain: v.optional(v.boolean()),
  crisis: v.optional(v.boolean()),
  fallback: v.optional(v.boolean()),
  deep: v.optional(NpcIdSchema),
  req: v.optional(CondSchema),
  text: v.pipe(v.string(), v.minLength(12)),
  choices: v.pipe(v.array(ChoiceSchema), v.minLength(2), v.maxLength(4))
});

export type StatKey = v.InferOutput<typeof StatKeySchema>;
export type LocKey = v.InferOutput<typeof LocKeySchema>;
export type SealKey = v.InferOutput<typeof SealKeySchema>;
export type NpcId = v.InferOutput<typeof NpcIdSchema>;
export type Fx = v.InferOutput<typeof FxSchema>;
export type NpcDelta = v.InferOutput<typeof NpcDeltaSchema>;
export type Cond = v.InferOutput<typeof CondSchema>;
export type Outcome = v.InferOutput<typeof OutcomeSchema>;
export type Check = v.InferOutput<typeof CheckSchema>;
export type Choice = v.InferOutput<typeof ChoiceSchema>;
export type StoryNode = v.InferOutput<typeof StoryNodeSchema>;

/** 严禁晦涩缩写正则：全局校验（Vitest 与构建期自动运行） */
export const BAD_ABBR_RE = /(?:^|[\s·])(?:心|银)\s*[+−-]\d|\b\d+s\b/;
