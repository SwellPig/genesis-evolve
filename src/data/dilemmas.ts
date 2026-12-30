import type {
  DilemmaId,
  LocalizedText,
  RelicId,
  ResourceCost,
} from '../engine/types'

export interface RelicDef {
  id: RelicId
  name: LocalizedText
  desc: LocalizedText
}

export const RELIC_ORDER: RelicId[] = [
  'totem_primal',
  'astrolabe_star',
  'codex_lost',
  'ember_heart',
  'amber_crown',
  'seed_vault',
  'obsidian_lens',
  'helix_tablet',
  'titan_anvil',
  'chronicle_quill',
]

export const RELICS: Record<RelicId, RelicDef> = {
  totem_primal: {
    id: 'totem_primal',
    name: { zh: '原初兽骨图腾', en: 'Primal Bone Totem' },
    desc: { zh: '军队战力 +18%，基因原液产出 +20%。', en: '+18% Army rating and +20% Mutagen output.' },
  },
  astrolabe_star: {
    id: 'astrolabe_star',
    name: { zh: '星陨航海仪', en: 'Starfall Astrolabe' },
    desc: { zh: '领土探索费用 -20%，贸易吞吐效率 +20%。', en: '-20% Frontier exploration cost and +20% Trade efficiency.' },
  },
  codex_lost: {
    id: 'codex_lost',
    name: { zh: '失落黄金法典', en: 'Lost Golden Codex' },
    desc: { zh: '知识产速 +15%，知识上限 +15%。', en: '+15% Knowledge rate and +15% Knowledge cap.' },
  },
  ember_heart: {
    id: 'ember_heart',
    name: { zh: '古龙余烬核', en: 'Ancient Ember Heart' },
    desc: { zh: '冶炼与炼钢 +22%，免费提供 +3 MW 恒定能源。', en: '+22% Smelting & Steel output and +3 MW free Power.' },
  },
  amber_crown: {
    id: 'amber_crown',
    name: { zh: '太古琥珀王冠', en: 'Amber Sovereign Crown' },
    desc: { zh: '士气上限 +10%，资金与税收收益 +15%。', en: '+10% Morale cap and +15% Funds income.' },
  },
  seed_vault: {
    id: 'seed_vault',
    name: { zh: '冰封原种匣', en: 'Frozen Seed Vault' },
    desc: { zh: '食物产出 +22%，人口自然增长 +25%。', en: '+22% Food output and +25% population growth.' },
  },
  obsidian_lens: {
    id: 'obsidian_lens',
    name: { zh: '黑曜石透镜', en: 'Obsidian Lens' },
    desc: { zh: '工艺转化率 +18%，世界奇观成本 -10%。', en: '+18% Craft Efficiency and -10% Wonder cost.' },
  },
  helix_tablet: {
    id: 'helix_tablet',
    name: { zh: '双螺旋圣石板', en: 'Helix Monolith Tablet' },
    desc: { zh: '血脉突变费用 -20%，基因原液产出 +30%。', en: '-20% Mutation costs and +30% Mutagen output.' },
  },
  titan_anvil: {
    id: 'titan_anvil',
    name: { zh: '泰坦锻砧', en: 'Titan Anvil' },
    desc: { zh: '铜/铁/钢/钛产出 +16%，建筑递增 -0.004。', en: '+16% metal extraction and -0.004 building Cost Creep.' },
  },
  chronicle_quill: {
    id: 'chronicle_quill',
    name: { zh: '纪元史诗鹅毛笔', en: 'Epic Chronicle Quill' },
    desc: { zh: '全局全资源产能 +8%，立即赋予 +25 时代辉煌度。', en: '+8% global production across all resources.' },
  },
}

export interface DilemmaChoice {
  id: string
  label: LocalizedText
  effectSummary: LocalizedText
  cost?: ResourceCost // Optional real resource cost for premium choices!
  grantResources?: ResourceCost
  grantMutagen?: number
  grantEraScore?: number
  grantRandomRelic?: boolean
  orderLibertyDelta?: number
  harmonyDominionDelta?: number
  buff?: {
    name: LocalizedText
    target: 'all' | 'food' | 'science' | 'money'
    multiplier: number
    durationSeconds: number
  }
}

export interface DilemmaDef {
  id: DilemmaId
  title: LocalizedText
  story: LocalizedText
  choices: DilemmaChoice[]
}

export const DILEMMA_ORDER: DilemmaId[] = [
  'ancient_obelisk',
  'foreign_caravan',
  'deep_mine_vein',
  'plague_outbreak',
  'beast_stampede',
  'prophets_vs_scholars',
  'alchemist_manuscript',
  'geothermal_surge',
  'artisan_petition',
  'meteor_night',
]

export const DILEMMAS: Record<DilemmaId, DilemmaDef> = {
  ancient_obelisk: {
    id: 'ancient_obelisk',
    title: { zh: '远古基因方尖碑', en: 'The Ancient Helix Obelisk' },
    story: {
      zh: '探险队在荒野深处掘出一座刻满双螺旋纹路的玄武岩方尖碑。要安全发掘内部遗珍需要投入补给，否则只能粗暴拆解。',
      en: 'Explorers uncover a basalt obelisk carved with double-helix glyphs. Safe excavation requires real supplies.',
    },
    choices: [
      {
        id: 'extract_mutagen',
        label: { zh: '投入粮草与石材安全萃取原液', en: 'Fund Safe Mutagen Extraction' },
        effectSummary: { zh: '消耗 80 食物 + 60 石材 → 获 +26 基因原液、+15 辉煌度，偏【共生】', en: 'Pay 80 Food + 60 Stone → +26 Mutagen, +15 Era, Harmony' },
        cost: { food: 80, stone: 60 },
        grantMutagen: 26,
        grantEraScore: 15,
        harmonyDominionDelta: -10,
      },
      {
        id: 'study_obelisk',
        label: { zh: '投入科研与石料发掘失落圣物', en: 'Excavate & Preserve Relic' },
        effectSummary: { zh: '消耗 60 知识 + 80 石材 → 必得 1 件圣物，+20 辉煌度，偏【自由】', en: 'Pay 60 Know + 80 Stone → 1 Random Relic, +20 Era, Liberty' },
        cost: { knowledge: 60, stone: 80 },
        grantRandomRelic: true,
        grantEraScore: 20,
        orderLibertyDelta: 10,
      },
      {
        id: 'quarry_obelisk',
        label: { zh: '零成本粗暴拆解取石（保底）', en: 'Quarry the Stone (No Cost)' },
        effectSummary: { zh: '无消耗 → +90 石材，产能 +10% (60s)，思潮偏【改造/秩序】', en: 'Free → +90 Stone, +10% Output (60s), Dominion/Order' },
        grantResources: { stone: 90 },
        harmonyDominionDelta: 12,
        orderLibertyDelta: -6,
        buff: { name: { zh: '碑石兴工', en: 'Monolith Works' }, target: 'all', multiplier: 1.1, durationSeconds: 60 },
      },
    ],
  },
  foreign_caravan: {
    id: 'foreign_caravan',
    title: { zh: '异域商队叩关', en: 'Exotic Caravan at the Gates' },
    story: {
      zh: '一支满载珍稀矿石与古籍的远方商队抵达边境。你可以花钱买下珍宝、以粮换铁，或开放免税通商。',
      en: 'A foreign caravan arrives with relics and rare ores. Buy their prize, barter food, or tax them.',
    },
    choices: [
      {
        id: 'buy_curios',
        label: { zh: '重金收购其压箱底的远古圣物', en: 'Purchase Their Rare Relic' },
        effectSummary: { zh: '消耗 260 资金 → 必得 1 件圣物，+12 基因原液，+15 辉煌度', en: 'Pay 260 Funds → 1 Random Relic, +12 Mutagen, +15 Era' },
        cost: { money: 260 },
        grantRandomRelic: true,
        grantMutagen: 12,
        grantEraScore: 15,
      },
      {
        id: 'barter_metal',
        label: { zh: '以余粮换购精矿', en: 'Barter Food for Ore' },
        effectSummary: { zh: '消耗 110 食物 → +70 铁、+70 铜，偏【秩序】', en: 'Pay 110 Food → +70 Iron & +70 Copper, Order' },
        cost: { food: 110 },
        grantResources: { iron: 70, copper: 70 },
        orderLibertyDelta: -8,
      },
      {
        id: 'welcome_trade',
        label: { zh: '开放自由通商特许（保底）', en: 'Open Free Trade (No Cost)' },
        effectSummary: { zh: '无消耗 → 资金产速 +25% (90s)，思潮偏【自由】', en: 'Free → +25% Funds rate (90s), Liberty' },
        orderLibertyDelta: 12,
        buff: { name: { zh: '商路大开', en: 'Open Trade Boom' }, target: 'money', multiplier: 1.25, durationSeconds: 90 },
      },
    ],
  },
  deep_mine_vein: {
    id: 'deep_mine_vein',
    title: { zh: '深渊巨脉现世', en: 'Discovery of the Abyssal Vein' },
    story: {
      zh: '矿工在深层岩壁凿开了一处晶莹闪烁的富金属溶洞，洞底还流淌着奇异的荧光菌液。加固支护还是直接强采？',
      en: 'Miners breach a deep cavern of metal veins and glowing mutagen fluid. Shore it up or strip-mine?',
    },
    choices: [
      {
        id: 'harvest_fluid',
        label: { zh: '耗木加固坑道，精细采集基因原液', en: 'Timber-Brace & Harvest Mutagen' },
        effectSummary: { zh: '消耗 90 木材 → +28 基因原液，+60 知识，偏【共生】', en: 'Pay 90 Lumber → +28 Mutagen, +60 Know, Harmony' },
        cost: { lumber: 90 },
        grantMutagen: 28,
        grantResources: { knowledge: 60 },
        harmonyDominionDelta: -12,
      },
      {
        id: 'strip_mine',
        label: { zh: '无防护强行爆破抢采矿石（保底）', en: 'Strip-Mine Ore (No Cost)' },
        effectSummary: { zh: '无消耗 → +85 铁、+85 铜、+50 煤，但产能 -8% (45s)，偏【改造】', en: 'Free → +85 Iron/Copper, +50 Coal, -8% Output (45s), Dominion' },
        grantResources: { iron: 85, copper: 85, coal: 50 },
        harmonyDominionDelta: 14,
        buff: { name: { zh: '矿难震荡', en: 'Mine Tremors' }, target: 'all', multiplier: 0.92, durationSeconds: 45 },
      },
    ],
  },
  plague_outbreak: {
    id: 'plague_outbreak',
    title: { zh: '纪元瘟疫考验', en: 'The Crimson Fever' },
    story: {
      zh: '一场烈性热病在集市蔓延。拿出存粮与资金救治隔离，还是放任自然筛选？',
      en: 'A fierce fever spreads through the city. Spend reserves to contain it, or endure natural selection?',
    },
    choices: [
      {
        id: 'harvest_antibodies',
        label: { zh: '消耗粮草研究幸存者抗体', en: 'Fund Antibody Research' },
        effectSummary: { zh: '消耗 100 食物 → +24 基因原液，+15 辉煌度，偏【共生】', en: 'Pay 100 Food → +24 Mutagen, +15 Era, Harmony' },
        cost: { food: 100 },
        grantMutagen: 24,
        grantEraScore: 15,
        harmonyDominionDelta: -8,
      },
      {
        id: 'medical_research',
        label: { zh: '拨款组织学者联合攻关病理', en: 'Fund Medical Scholars' },
        effectSummary: { zh: '消耗 180 资金 → 知识产速 +30% (100s)，偏【自由】', en: 'Pay 180 Funds → +30% Science (100s), Liberty' },
        cost: { money: 180 },
        orderLibertyDelta: 10,
        buff: { name: { zh: '医学突破', en: 'Medical Breakthrough' }, target: 'science', multiplier: 1.3, durationSeconds: 100 },
      },
      {
        id: 'strict_quarantine',
        label: { zh: '铁腕封城（无消耗，但短期减产）', en: 'Lockdown Quarantine (No Cost)' },
        effectSummary: { zh: '无消耗 → 全产能 -12% (50s)，思潮偏【秩序】', en: 'Free → -12% Output (50s), Order' },
        orderLibertyDelta: -12,
        buff: { name: { zh: '封城宵禁', en: 'City Quarantine' }, target: 'all', multiplier: 0.88, durationSeconds: 50 },
      },
    ],
  },
  beast_stampede: {
    id: 'beast_stampede',
    title: { zh: '荒野巨兽迁徙潮', en: 'Great Beast Migration' },
    story: {
      zh: '大批远古巨兽踏过边疆原野。投入资源构筑陷阱大围猎，还是温和驱离？',
      en: 'Primordial beasts cross the frontier. Build hunting traps or gently guide them away?',
    },
    choices: [
      {
        id: 'grand_hunt',
        label: { zh: '耗木设陷发起全族大围猎', en: 'Build Traps for Grand Hunt' },
        effectSummary: { zh: '消耗 85 木材 → +26 基因原液、+150 食物、+12 辉煌度', en: 'Pay 85 Lumber → +26 Mutagen, +150 Food, +12 Era' },
        cost: { lumber: 85 },
        grantMutagen: 26,
        grantResources: { food: 150 },
        grantEraScore: 12,
        harmonyDominionDelta: 8,
      },
      {
        id: 'domesticate_herd',
        label: { zh: '顺势引导兽群（保底）', en: 'Guide the Herd (No Cost)' },
        effectSummary: { zh: '无消耗 → 食物产速 +25% (100s)，思潮偏【共生】', en: 'Free → +25% Food rate (100s), Harmony' },
        harmonyDominionDelta: -12,
        buff: { name: { zh: '驯兽丰饶', en: 'Tamed Herds' }, target: 'food', multiplier: 1.25, durationSeconds: 100 },
      },
    ],
  },
  prophets_vs_scholars: {
    id: 'prophets_vs_scholars',
    title: { zh: '先知与学者大辩论', en: 'Debate of Prophets & Scholars' },
    story: {
      zh: '城邦广场上，先祖祭司与自然哲学家围绕“天命血脉”与“经验理性”展开七日大辩论。',
      en: 'Ancestral priests and natural philosophers debate destiny versus empirical reason.',
    },
    choices: [
      {
        id: 'back_prophets',
        label: { zh: '资助先祖神殿整理古圣物', en: 'Sponsor Ancestral Reliquary' },
        effectSummary: { zh: '消耗 200 资金 + 80 石材 → 必得 1 件圣物，+15 原液，偏【秩序/共生】', en: 'Pay 200 Funds + 80 Stone → 1 Relic, +15 Mutagen' },
        cost: { money: 200, stone: 80 },
        grantRandomRelic: true,
        grantMutagen: 15,
        orderLibertyDelta: -10,
        harmonyDominionDelta: -8,
      },
      {
        id: 'back_scholars',
        label: { zh: '公开支持理性学派（保底）', en: 'Champion Reason (No Cost)' },
        effectSummary: { zh: '无消耗 → 知识产速 +25% (90s)，思潮偏【自由/改造】', en: 'Free → +25% Science (90s), Liberty/Dominion' },
        orderLibertyDelta: 12,
        harmonyDominionDelta: 6,
        buff: { name: { zh: '理性曙光', en: 'Age of Reason' }, target: 'science', multiplier: 1.25, durationSeconds: 90 },
      },
    ],
  },
  alchemist_manuscript: {
    id: 'alchemist_manuscript',
    title: { zh: '失落的炼金手稿', en: 'The Lost Alchemist Codex' },
    story: {
      zh: '旧城地窖中翻出一册以未知合金装订的密卷，修复它需耗费知识与精材，亦可直接转卖换资。',
      en: 'An alloy-bound alchemist codex turns up in old vaults. Restore it or auction its pages?',
    },
    choices: [
      {
        id: 'decode_relic',
        label: { zh: '投入知识与铜料完整破译圣物', en: 'Decode & Restore Relic' },
        effectSummary: { zh: '消耗 120 知识 + 60 铜 → 必得 1 件圣物，+20 辉煌度', en: 'Pay 120 Know + 60 Copper → 1 Random Relic, +20 Era' },
        cost: { knowledge: 120, copper: 60 },
        grantRandomRelic: true,
        grantEraScore: 20,
      },
      {
        id: 'apply_metallurgy',
        label: { zh: '摘抄基础锻造配方（保底）', en: 'Apply Basic Recipes (No Cost)' },
        effectSummary: { zh: '无消耗 → +140 资金、+55 铁、+6 砖块', en: 'Free → +140 Funds, +55 Iron, +6 Brick' },
        grantResources: { money: 140, iron: 55, brick: 6 },
        harmonyDominionDelta: 8,
      },
    ],
  },
  geothermal_surge: {
    id: 'geothermal_surge',
    title: { zh: '地脉热泉喷涌', en: 'Subterranean Thermal Surge' },
    story: {
      zh: '地壳短暂震颤后，数处富含矿物质与原初活性的热泉喷薄而出。',
      en: 'Mineral-rich thermal springs burst across the heartland after a tremor.',
    },
    choices: [
      {
        id: 'tap_mutagen',
        label: { zh: '耗石砌槽收集基因原液', en: 'Build Vats to Collect Mutagen' },
        effectSummary: { zh: '消耗 100 石材 → +30 基因原液，偏【共生】', en: 'Pay 100 Stone → +30 Mutagen, Harmony' },
        cost: { stone: 100 },
        grantMutagen: 30,
        harmonyDominionDelta: -10,
      },
      {
        id: 'harness_industry',
        label: { zh: '顺势引蒸汽提速工坊（保底）', en: 'Channel Steam (No Cost)' },
        effectSummary: { zh: '无消耗 → 全局产能 +16% (80s)，偏【改造】', en: 'Free → +16% Output (80s), Dominion' },
        harmonyDominionDelta: 12,
        buff: { name: { zh: '地热沸腾', en: 'Geothermal Surge' }, target: 'all', multiplier: 1.16, durationSeconds: 80 },
      },
    ],
  },
  artisan_petition: {
    id: 'artisan_petition',
    title: { zh: '大工匠行会请愿', en: 'Petition of the Master Artisans' },
    story: {
      zh: '城中手工业行会联名请愿，希望政府拨款免税以激励大师工艺。',
      en: 'Master artisans petition for subsidies and autonomy to boost craft output.',
    },
    choices: [
      {
        id: 'grant_guild',
        label: { zh: '拨款资助行会换取精工产出', en: 'Subsidize the Guilds' },
        effectSummary: { zh: '消耗 180 资金 → +14 砖块、+10 锻铁、全产能 +15% (90s)，偏【自由】', en: 'Pay 180 Funds → +14 Brick, +10 Wrought Iron, +15% Output (90s)' },
        cost: { money: 180 },
        grantResources: { brick: 14, wrought_iron: 10 },
        orderLibertyDelta: 12,
        buff: { name: { zh: '匠魂鼎盛', en: 'Guild Golden Age' }, target: 'all', multiplier: 1.15, durationSeconds: 90 },
      },
      {
        id: 'state_workshops',
        label: { zh: '驳回请愿并加征商税（保底）', en: 'Reject & Tax (No Cost)' },
        effectSummary: { zh: '无消耗 → +160 资金，但短期产能 -6% (45s)，偏【秩序】', en: 'Free → +160 Funds, -6% Output (45s), Order' },
        grantResources: { money: 160 },
        orderLibertyDelta: -12,
        buff: { name: { zh: '行会怠工', en: 'Guild Unrest' }, target: 'all', multiplier: 0.94, durationSeconds: 45 },
      },
    ],
  },
  meteor_night: {
    id: 'meteor_night',
    title: { zh: '陨星坠野之夜', en: 'Night of the Falling Star' },
    story: {
      zh: '一颗青金色陨石坠落边境山谷。派远征队抢救完整星陨核，或就地收集散落星尘？',
      en: 'A pale-gold meteorite strikes the border valley. Mount an expedition for the core?',
    },
    choices: [
      {
        id: 'claim_star_relic',
        label: { zh: '派补给远征队回收完整圣物', en: 'Mount Expedition for Star Relic' },
        effectSummary: { zh: '消耗 120 食物 + 160 资金 → 必得 1 件圣物，+25 辉煌度', en: 'Pay 120 Food + 160 Funds → 1 Random Relic, +25 Era' },
        cost: { food: 120, money: 160 },
        grantRandomRelic: true,
        grantEraScore: 25,
      },
      {
        id: 'absorb_star_gene',
        label: { zh: '采集散落星陨辐射（保底）', en: 'Collect Star Dust (No Cost)' },
        effectSummary: { zh: '无消耗 → +18 基因原液、+75 知识', en: 'Free → +18 Mutagen, +75 Knowledge' },
        grantMutagen: 18,
        grantResources: { knowledge: 75 },
      },
    ],
  },
}
