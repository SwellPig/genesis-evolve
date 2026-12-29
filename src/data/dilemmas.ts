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
    desc: { zh: '军队战力 +20%，基因原液产出 +25%。', en: '+20% Army rating and +25% Mutagen output.' },
  },
  astrolabe_star: {
    id: 'astrolabe_star',
    name: { zh: '星陨航海仪', en: 'Starfall Astrolabe' },
    desc: { zh: '领土探索费用 -25%，贸易吞吐效率 +25%。', en: '-25% Frontier exploration cost and +25% Trade efficiency.' },
  },
  codex_lost: {
    id: 'codex_lost',
    name: { zh: '失落黄金法典', en: 'Lost Golden Codex' },
    desc: { zh: '知识产速 +20%，知识上限 +18%。', en: '+20% Knowledge rate and +18% Knowledge cap.' },
  },
  ember_heart: {
    id: 'ember_heart',
    name: { zh: '古龙余烬核', en: 'Ancient Ember Heart' },
    desc: { zh: '冶炼与炼钢 +30%，免费提供 +4 MW 恒定能源。', en: '+30% Smelting & Steel output and +4 MW free Power.' },
  },
  amber_crown: {
    id: 'amber_crown',
    name: { zh: '太古琥珀王冠', en: 'Amber Sovereign Crown' },
    desc: { zh: '士气上限 +12%，资金与税收收益 +20%。', en: '+12% Morale cap and +20% Funds income.' },
  },
  seed_vault: {
    id: 'seed_vault',
    name: { zh: '冰封原种匣', en: 'Frozen Seed Vault' },
    desc: { zh: '食物产出 +35%，人口自然增长 +35%。', en: '+35% Food output and +35% population growth.' },
  },
  obsidian_lens: {
    id: 'obsidian_lens',
    name: { zh: '黑曜石透镜', en: 'Obsidian Lens' },
    desc: { zh: '工匠产速 +35%，世界奇观成本 -12%。', en: '+35% Artisan crafting speed and -12% Wonder cost.' },
  },
  helix_tablet: {
    id: 'helix_tablet',
    name: { zh: '双螺旋圣石板', en: 'Helix Monolith Tablet' },
    desc: { zh: '血脉突变费用 -25%，基因原液产出 +40%。', en: '-25% Mutation costs and +40% Mutagen output.' },
  },
  titan_anvil: {
    id: 'titan_anvil',
    name: { zh: '泰坦锻砧', en: 'Titan Anvil' },
    desc: { zh: '铜/铁/钢/钛产出 +22%，建筑递增 -0.005。', en: '+22% metal extraction and -0.005 building Cost Creep.' },
  },
  chronicle_quill: {
    id: 'chronicle_quill',
    name: { zh: '纪元史诗鹅毛笔', en: 'Epic Chronicle Quill' },
    desc: { zh: '全局全资源产能 +12%，立即赋予 +30 时代辉煌度。', en: '+12% global production across all resources.' },
  },
}

export interface DilemmaChoice {
  id: string
  label: LocalizedText
  effectSummary: LocalizedText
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
      zh: '探险队在荒野深处掘出一座刻满双螺旋纹路的玄武岩方尖碑，碑体仍在微微脉动。议会就如何处置爆发激烈争论。',
      en: 'Explorers uncover a basalt obelisk carved with glowing double-helix glyphs pulsing beneath the moss.',
    },
    choices: [
      {
        id: 'extract_mutagen',
        label: { zh: '萃取碑体活性基因原液', en: 'Extract Living Mutagen' },
        effectSummary: { zh: '+32 基因原液，+15 时代辉煌度，思潮偏【共生】', en: '+32 Mutagen, +15 Era Score, shifts Harmony' },
        grantMutagen: 32,
        grantEraScore: 15,
        harmonyDominionDelta: -10,
      },
      {
        id: 'study_obelisk',
        label: { zh: '拓印碑文发掘失落圣物', en: 'Excavate & Preserve Relic' },
        effectSummary: { zh: '获得 1 件随机文明圣物，+90 知识，思潮偏【自由】', en: 'Gain 1 Random Relic, +90 Knowledge, shifts Liberty' },
        grantRandomRelic: true,
        grantResources: { knowledge: 90 },
        grantEraScore: 20,
        orderLibertyDelta: 10,
      },
      {
        id: 'quarry_obelisk',
        label: { zh: '拆解石碑投入帝国建设', en: 'Dismantle for Empire' },
        effectSummary: { zh: '+260 石材，+180 资金，全局产能 +20% (90s)，思潮偏【改造】', en: '+260 Stone, +180 Funds, +20% All Output (90s), shifts Dominion' },
        grantResources: { stone: 260, money: 180 },
        harmonyDominionDelta: 12,
        orderLibertyDelta: -6,
        buff: { name: { zh: '碑石兴工', en: 'Monolith Works' }, target: 'all', multiplier: 1.2, durationSeconds: 90 },
      },
    ],
  },
  foreign_caravan: {
    id: 'foreign_caravan',
    title: { zh: '异域商队叩关', en: 'Exotic Caravan at the Gates' },
    story: {
      zh: '一支满载珍稀矿石、古籍与异种标本的庞大商队抵达边境，请求以特许免税换取通商权。',
      en: 'A vast caravan laden with rare metals, ancient scrolls, and strange specimens requests tax-free entry.',
    },
    choices: [
      {
        id: 'welcome_trade',
        label: { zh: '赐予自由通商特许', en: 'Grant Free Trade Charter' },
        effectSummary: { zh: '+320 资金，资金产速 +40% (100s)，思潮偏【自由】', en: '+320 Funds, +40% Funds rate (100s), shifts Liberty' },
        grantResources: { money: 320 },
        orderLibertyDelta: 12,
        buff: { name: { zh: '商路大开', en: 'Open Trade Boom' }, target: 'money', multiplier: 1.4, durationSeconds: 100 },
      },
      {
        id: 'buy_curios',
        label: { zh: '收购其珍藏的远古圣物', en: 'Acquire Their Rare Relic' },
        effectSummary: { zh: '获得 1 件随机文明圣物，+18 基因原液，+15 时代辉煌度', en: 'Gain 1 Random Relic, +18 Mutagen, +15 Era Score' },
        grantRandomRelic: true,
        grantMutagen: 18,
        grantEraScore: 15,
      },
      {
        id: 'levy_tariff',
        label: { zh: '课以重税并扣留金属样品', en: 'Levy Heavy Tariffs' },
        effectSummary: { zh: '+160 铁，+160 铜，+120 资金，思潮偏【秩序】', en: '+160 Iron, +160 Copper, +120 Funds, shifts Order' },
        grantResources: { iron: 160, copper: 160, money: 120 },
        orderLibertyDelta: -12,
      },
    ],
  },
  deep_mine_vein: {
    id: 'deep_mine_vein',
    title: { zh: '深渊巨脉现世', en: 'Discovery of the Abyssal Vein' },
    story: {
      zh: '矿工在深层岩壁凿开了一处晶莹闪烁的富金属溶洞，洞底还流淌着奇异的荧光菌液。',
      en: 'Miners breach a glittering deep cavern rich in metal ore and luminescent bio-fluid.',
    },
    choices: [
      {
        id: 'strip_mine',
        label: { zh: '全力爆破开采矿脉', en: 'Blast & Strip-Mine the Vein' },
        effectSummary: { zh: '+220 铁，+220 铜，+140 煤炭，思潮偏【改造】', en: '+220 Iron, +220 Copper, +140 Coal, shifts Dominion' },
        grantResources: { iron: 220, copper: 220, coal: 140 },
        harmonyDominionDelta: 14,
      },
      {
        id: 'harvest_fluid',
        label: { zh: '封护洞穴采集荧光原液', en: 'Preserve & Harvest Bio-Fluid' },
        effectSummary: { zh: '+36 基因原液，+120 知识，思潮偏【共生】', en: '+36 Mutagen, +120 Knowledge, shifts Harmony' },
        grantMutagen: 36,
        grantResources: { knowledge: 120 },
        harmonyDominionDelta: -12,
      },
    ],
  },
  plague_outbreak: {
    id: 'plague_outbreak',
    title: { zh: '纪元瘟疫考验', en: 'The Crimson Fever' },
    story: {
      zh: '一场来历不明的烈性热病在集市蔓延。是强硬封城、广开药局，还是趁机提取抗体实现血脉免疫？',
      en: 'A fierce fever sweeps the markets. Quarantine by force, fund open clinics, or harvest antibodies?',
    },
    choices: [
      {
        id: 'harvest_antibodies',
        label: { zh: '提取幸存者抗体进化免疫', en: 'Evolve Natural Antibodies' },
        effectSummary: { zh: '+30 基因原液，+20 时代辉煌度，思潮偏【共生】', en: '+30 Mutagen, +20 Era Score, shifts Harmony' },
        grantMutagen: 30,
        grantEraScore: 20,
        harmonyDominionDelta: -8,
      },
      {
        id: 'medical_research',
        label: { zh: '号召学者联合攻关病理', en: 'Mobilize Medical Scholars' },
        effectSummary: { zh: '知识产速 +45% (100s)，+140 知识，思潮偏【自由】', en: '+45% Knowledge rate (100s), +140 Knowledge, shifts Liberty' },
        grantResources: { knowledge: 140 },
        orderLibertyDelta: 10,
        buff: { name: { zh: '医学突破', en: 'Medical Breakthrough' }, target: 'science', multiplier: 1.45, durationSeconds: 100 },
      },
      {
        id: 'strict_quarantine',
        label: { zh: '铁腕宵禁维持生产秩序', en: 'Enforce Strict Quarantine' },
        effectSummary: { zh: '全局产速 +18% (90s)，+180 食物，思潮偏【秩序】', en: '+18% All output (90s), +180 Food, shifts Order' },
        grantResources: { food: 180 },
        orderLibertyDelta: -12,
        buff: { name: { zh: '铁腕秩序', en: 'Iron Discipline' }, target: 'all', multiplier: 1.18, durationSeconds: 90 },
      },
    ],
  },
  beast_stampede: {
    id: 'beast_stampede',
    title: { zh: '荒野巨兽迁徙潮', en: 'Great Beast Migration' },
    story: {
      zh: '数以百计的远古巨兽踏过边疆原野。这是千载难逢的围猎盛事，抑或是驯化良机？',
      en: 'Hundreds of primordial beasts thunder across the frontier—a legendary hunt or a chance to tame them.',
    },
    choices: [
      {
        id: 'grand_hunt',
        label: { zh: '发起全族大围猎', en: 'Launch the Grand Hunt' },
        effectSummary: { zh: '+34 基因原液，+280 食物，+15 时代辉煌度', en: '+34 Mutagen, +280 Food, +15 Era Score' },
        grantMutagen: 34,
        grantResources: { food: 280 },
        grantEraScore: 15,
        harmonyDominionDelta: 8,
      },
      {
        id: 'domesticate_herd',
        label: { zh: '温和引导驯化兽群', en: 'Domesticate the Herd' },
        effectSummary: { zh: '食物产速 +45% (120s)，思潮偏【共生】', en: '+45% Food rate (120s), shifts Harmony' },
        harmonyDominionDelta: -12,
        buff: { name: { zh: '驯兽丰饶', en: 'Tamed Herds' }, target: 'food', multiplier: 1.45, durationSeconds: 120 },
      },
    ],
  },
  prophets_vs_scholars: {
    id: 'prophets_vs_scholars',
    title: { zh: '先知与学者大辩论', en: 'Debate of Prophets & Scholars' },
    story: {
      zh: '城邦广场上，先祖祭司与自然哲学家围绕“文明源自天命还是理性”展开七日大辩论。',
      en: 'In the grand plaza, ancestral priests and natural philosophers debate destiny versus reason.',
    },
    choices: [
      {
        id: 'back_scholars',
        label: { zh: '支持理性学派与经验科学', en: 'Champion Empirical Reason' },
        effectSummary: { zh: '+220 知识，知识产速 +35% (100s)，思潮偏【自由/改造】', en: '+220 Knowledge, +35% Science (100s), Liberty/Dominion' },
        grantResources: { knowledge: 220 },
        orderLibertyDelta: 12,
        harmonyDominionDelta: 6,
        buff: { name: { zh: '理性曙光', en: 'Age of Reason' }, target: 'science', multiplier: 1.35, durationSeconds: 100 },
      },
      {
        id: 'back_prophets',
        label: { zh: '尊崇先祖血脉与古老启示', en: 'Honor Ancestral Bloodlines' },
        effectSummary: { zh: '获得 1 件随机文明圣物，+22 基因原液，思潮偏【秩序/共生】', en: 'Gain 1 Random Relic, +22 Mutagen, Order/Harmony' },
        grantRandomRelic: true,
        grantMutagen: 22,
        orderLibertyDelta: -10,
        harmonyDominionDelta: -8,
      },
    ],
  },
  alchemist_manuscript: {
    id: 'alchemist_manuscript',
    title: { zh: '失落的炼金手稿', en: 'The Lost Alchemist Codex' },
    story: {
      zh: '旧城地窖中翻出一册以未知合金装订的密卷，记载着高炉提纯与生物催化秘术。',
      en: 'A vault yields an alloy-bound codex detailing metallurgical purification and bio-catalysis.',
    },
    choices: [
      {
        id: 'decode_relic',
        label: { zh: '完整修复并纳入圣物馆', en: 'Restore & Enshrine Relic' },
        effectSummary: { zh: '获得 1 件随机文明圣物，+20 时代辉煌度', en: 'Gain 1 Random Relic, +20 Era Score' },
        grantRandomRelic: true,
        grantEraScore: 20,
      },
      {
        id: 'apply_metallurgy',
        label: { zh: '立即应用于锻造与炼金', en: 'Apply to Forges Immediately' },
        effectSummary: { zh: '+280 资金，+120 铁，+20 砖块，+15 锻铁', en: '+280 Funds, +120 Iron, +20 Brick, +15 Wrought Iron' },
        grantResources: { money: 280, iron: 120, brick: 20, wrought_iron: 15 },
        harmonyDominionDelta: 10,
      },
    ],
  },
  geothermal_surge: {
    id: 'geothermal_surge',
    title: { zh: '地脉热泉喷涌', en: 'Subterranean Thermal Surge' },
    story: {
      zh: '大陆地壳短暂震颤后，数处富含矿物质与原初活性的热泉喷薄而出。',
      en: 'After a gentle tremor, mineral-rich thermal springs burst across the heartland.',
    },
    choices: [
      {
        id: 'tap_mutagen',
        label: { zh: '引流泉水提炼基因原液', en: 'Channel into Mutagen Vats' },
        effectSummary: { zh: '+40 基因原液，思潮偏【共生】', en: '+40 Mutagen, shifts Harmony' },
        grantMutagen: 40,
        harmonyDominionDelta: -10,
      },
      {
        id: 'harness_industry',
        label: { zh: '驱动涡轮引爆工业热潮', en: 'Harness for Industrial Boom' },
        effectSummary: { zh: '全局产速 +25% (90s)，+200 石材，思潮偏【改造】', en: '+25% All Output (90s), +200 Stone, shifts Dominion' },
        grantResources: { stone: 200 },
        harmonyDominionDelta: 12,
        buff: { name: { zh: '地热沸腾', en: 'Geothermal Boom' }, target: 'all', multiplier: 1.25, durationSeconds: 90 },
      },
    ],
  },
  artisan_petition: {
    id: 'artisan_petition',
    title: { zh: '大工匠行会请愿', en: 'Petition of the Master Artisans' },
    story: {
      zh: '城中手工业行会联名上书，希望获得自治权与原料优先配给，以换取精工产量大增。',
      en: 'City guilds petition for autonomy and priority materials in exchange for masterwork output.',
    },
    choices: [
      {
        id: 'grant_guild',
        label: { zh: '批准行会自治并重赏工匠', en: 'Grant Guild Autonomy' },
        effectSummary: { zh: '+24 胶合板/砖块，+18 锻铁，全局产速 +15% (90s)，思潮偏【自由】', en: '+24 Brick/Plywood, +18 Wrought Iron, +15% All (90s), Liberty' },
        grantResources: { brick: 24, wrought_iron: 18 },
        orderLibertyDelta: 12,
        buff: { name: { zh: '匠魂鼎盛', en: 'Guild Golden Age' }, target: 'all', multiplier: 1.15, durationSeconds: 90 },
      },
      {
        id: 'state_workshops',
        label: { zh: '收归国有推行标准化量产', en: 'Nationalize Standard Workshops' },
        effectSummary: { zh: '+380 资金，+220 铁，思潮偏【秩序】', en: '+380 Funds, +220 Iron, shifts Order' },
        grantResources: { money: 380, iron: 220 },
        orderLibertyDelta: -12,
      },
    ],
  },
  meteor_night: {
    id: 'meteor_night',
    title: { zh: '陨星坠野之夜', en: 'Night of the Falling Star' },
    story: {
      zh: '一颗拖着青金色尾焰的陨石坠落在边境山谷，灼热的陨铁与外星结晶散发着不可思议的能量。',
      en: 'A pale-gold meteorite strikes the border valley, scattering star-iron and strange crystalline dust.',
    },
    choices: [
      {
        id: 'claim_star_relic',
        label: { zh: '锻造星陨圣物永传后世', en: 'Forge a Starfall Relic' },
        effectSummary: { zh: '获得 1 件随机文明圣物，+25 时代辉煌度', en: 'Gain 1 Random Relic, +25 Era Score' },
        grantRandomRelic: true,
        grantEraScore: 25,
      },
      {
        id: 'absorb_star_gene',
        label: { zh: '以星陨辐射诱导血脉跃迁', en: 'Induce Bloodline Mutation' },
        effectSummary: { zh: '+48 基因原液，+160 知识', en: '+48 Mutagen, +160 Knowledge' },
        grantMutagen: 48,
        grantResources: { knowledge: 160 },
      },
    ],
  },
}
