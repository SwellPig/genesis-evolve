import type { EraId, LocalizedText, PolicyId } from '../engine/types'

export interface PolicyDef {
  id: PolicyId
  name: LocalizedText
  desc: LocalizedText
  category: 'civic' | 'economy' | 'military' | 'evolution'
  minEra: EraId
  orderLibertyShift: number // shift when enacted
  harmonyDominionShift: number
}

export const POLICY_ORDER: PolicyId[] = [
  'enlightenment_act',
  'frontier_charter',
  'conscription_act',
  'ecological_harmony',
  'artisan_guild',
  'central_granaries',
  'mercantile_guild',
  'bread_and_circuses',
  'wonder_patronage',
  'eugenics_program',
  'overclock_furnace',
  'total_mobilization',
]

export const POLICIES: Record<PolicyId, PolicyDef> = {
  enlightenment_act: {
    id: 'enlightenment_act',
    name: { zh: '全民启蒙律', en: 'Universal Enlightenment' },
    desc: {
      zh: '税收资金 -20%，但每位公民直接额外产出 +0.25 知识/s！（前期冲科技神卡）',
      en: '-20% tax income, but every citizen generates +0.25 Knowledge/s!',
    },
    category: 'civic',
    minEra: 'tribal',
    orderLibertyShift: 8,
    harmonyDominionShift: 0,
  },
  frontier_charter: {
    id: 'frontier_charter',
    name: { zh: '边疆拓荒宪章', en: 'Frontier Charter' },
    desc: {
      zh: '5×5 领土勘探与占领费用 -30%，每占领 1 格领土额外提供 +1.5% 全局产速！',
      en: '-30% Frontier scout/claim cost, and +1.5% global output per claimed tile!',
    },
    category: 'economy',
    minEra: 'tribal',
    orderLibertyShift: 6,
    harmonyDominionShift: -4,
  },
  conscription_act: {
    id: 'conscription_act',
    name: { zh: '战时征发令', en: 'Wartime Conscription' },
    desc: {
      zh: '士气 -6%，但军队战力 +35%、士兵训练速度 +50%、清剿与掠夺收益 +30%。',
      en: '-6% Morale; +35% Army rating, +50% training speed, +30% raid & beast loot.',
    },
    category: 'military',
    minEra: 'bronze',
    orderLibertyShift: -10,
    harmonyDominionShift: 6,
  },
  ecological_harmony: {
    id: 'ecological_harmony',
    name: { zh: '自然共生法典', en: 'Ecological Harmony' },
    desc: {
      zh: '食物 +30%、基因原液 +35%、士气 +8%；重工业炼钢与工厂 -8%。',
      en: '+30% Food, +35% Mutagen, +8% Morale; -8% heavy industry.',
    },
    category: 'evolution',
    minEra: 'tribal',
    orderLibertyShift: 4,
    harmonyDominionShift: -12,
  },
  artisan_guild: {
    id: 'artisan_guild',
    name: { zh: '大工匠行会特许', en: 'Artisan Guild Charter' },
    desc: {
      zh: '工匠自动打造速度 +55%，手工合成产出 +30%。',
      en: '+55% Artisan passive crafting rate and +30% manual crafting yield.',
    },
    category: 'economy',
    minEra: 'bronze',
    orderLibertyShift: 4,
    harmonyDominionShift: 4,
  },
  central_granaries: {
    id: 'central_granaries',
    name: { zh: '国家储备统筹法', en: 'Central Reserve Act' },
    desc: {
      zh: '所有资源仓储上限 +25%，建筑成本递增 -0.004。',
      en: '+25% global storage caps and -0.004 building Cost Creep.',
    },
    category: 'economy',
    minEra: 'bronze',
    orderLibertyShift: -8,
    harmonyDominionShift: 0,
  },
  mercantile_guild: {
    id: 'mercantile_guild',
    name: { zh: '重商航海条例', en: 'Mercantile Charter' },
    desc: {
      zh: '自动贸易路线 +2，全资金收入 +30%，贸易吞吐效率 +20%。',
      en: '+2 Trade Routes, +30% Funds income, and +20% trade throughput.',
    },
    category: 'economy',
    minEra: 'iron',
    orderLibertyShift: 8,
    harmonyDominionShift: 4,
  },
  bread_and_circuses: {
    id: 'bread_and_circuses',
    name: { zh: '面包与大竞技场', en: 'Bread & Circuses' },
    desc: {
      zh: '士气 +15%、士气上限 +12%，但公民食物消耗 +15%。',
      en: '+15% Morale & +12% Morale cap at +15% citizen Food consumption.',
    },
    category: 'civic',
    minEra: 'iron',
    orderLibertyShift: -4,
    harmonyDominionShift: -2,
  },
  wonder_patronage: {
    id: 'wonder_patronage',
    name: { zh: '皇家奇观赞助', en: 'Royal Wonder Patronage' },
    desc: {
      zh: '世界奇观建造成本 -20%，且每建成 1 座奇观永久赋予本局 +7% 全局产能！',
      en: '-20% World Wonder cost, plus +7% global production per built Wonder!',
    },
    category: 'civic',
    minEra: 'bronze',
    orderLibertyShift: -5,
    harmonyDominionShift: 4,
  },
  eugenics_program: {
    id: 'eugenics_program',
    name: { zh: '定向血脉催化', en: 'Directed Evolution' },
    desc: {
      zh: '基因原液产速 +50%，血脉突变消耗 -20%，每激活 1 项突变全局产能 +3%！',
      en: '+50% Mutagen rate, -20% Mutation cost, and +3% global output per active Mutation!',
    },
    category: 'evolution',
    minEra: 'iron',
    orderLibertyShift: -4,
    harmonyDominionShift: -6,
  },
  overclock_furnace: {
    id: 'overclock_furnace',
    name: { zh: '超频高炉协议', en: 'Overclocked Furnaces' },
    desc: {
      zh: '冶炼厂炼钢、铝精炼与制造厂产出 +45%，但高炉与电厂燃料消耗 +30%。',
      en: '+45% Steel, Aluminium & Factory output; +30% fuel consumption.',
    },
    category: 'economy',
    minEra: 'industrial',
    orderLibertyShift: -6,
    harmonyDominionShift: 12,
  },
  total_mobilization: {
    id: 'total_mobilization',
    name: { zh: '工业总动员', en: 'Total Mobilization' },
    desc: {
      zh: '电网总发电 +20%，所有矿业与工厂产速 +28%，但士气 -8%。',
      en: '+20% Power Grid generation and +28% mining/factory output; -8% Morale.',
    },
    category: 'military',
    minEra: 'industrial',
    orderLibertyShift: -12,
    harmonyDominionShift: 12,
  },
}

const ERA_RANK: Record<EraId, number> = {
  primordial: 0,
  tribal: 1,
  bronze: 2,
  iron: 3,
  medieval: 4,
  renaissance: 5,
  industrial: 6,
  modern: 7,
  atomic: 8,
}

export function isPolicyUnlockedInEra(policyId: PolicyId, era: EraId): boolean {
  return ERA_RANK[era] >= ERA_RANK[POLICIES[policyId].minEra]
}

export function getMaxPolicySlotsForEra(era: EraId): number {
  const rank = ERA_RANK[era]
  if (rank <= 2) return 2
  if (rank <= 4) return 3
  if (rank <= 6) return 4
  return 5
}
