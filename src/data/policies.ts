import type { EraId, LocalizedText, PolicyId } from '../engine/types'

export interface PolicyDef {
  id: PolicyId
  name: LocalizedText
  desc: LocalizedText
  category: 'civic' | 'economy' | 'military' | 'evolution'
  minEra: EraId
  orderLibertyShift: number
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
      zh: '【利】每位公民额外产出 +0.16 知识/s；【弊】税收资金 -30%、伐木与采石 -10%。',
      en: '[+] +0.16 Knowledge/s per citizen; [-] -30% tax revenue, -10% wood & stone extraction.',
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
      zh: '【利】5×5 领土探索与占领费用 -30%，每格领土 +1% 全产；【弊】全局知识产速 -12%。',
      en: '[+] -30% Frontier scout/claim cost & +1% global/tile; [-] -12% Knowledge rate.',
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
      zh: '【利】军队战力 +35%、训练 +40%、清剿与掠夺收益 +25%；【弊】士气 -10%、人口增长 -25%。',
      en: '[+] +35% Army, +40% training, +25% loot; [-] -10% Morale, -25% pop growth.',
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
      zh: '【利】食物 +25%、基因原液 +25%、士气 +6%；【弊】冶炼/炼钢与工厂产出 -15%。',
      en: '[+] +25% Food, +25% Mutagen, +6% Morale; [-] -15% smelting & factory output.',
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
      zh: '【利】工艺转化率 +22%、工匠速度 +35%；【弊】原始伐木与采石产速 -10%。',
      en: '[+] +22% Craft Efficiency & +35% Artisan speed; [-] -10% raw Lumber & Stone.',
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
      zh: '【利】所有仓储上限 +22%、建筑成本递增 -0.004；【弊】税收资金 -10%、士气 -4%。',
      en: '[+] +22% global storage caps, -0.004 Cost Creep; [-] -10% Taxes, -4% Morale.',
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
      zh: '【利】自动贸易路线 +2、资金收入 +25%、贸易量 +20%；【弊】军队战力 -12%。',
      en: '[+] +2 Trade Routes, +25% Funds, +20% trade volume; [-] -12% Army rating.',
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
      zh: '【利】士气 +14%、士气上限 +10%（强效缓解人口拥挤）；【弊】公民粮食消耗 +22%。',
      en: '[+] +14% Morale & +10% Morale cap; [-] +22% citizen Food upkeep (watch Winter!).',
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
      zh: '【利】世界奇观成本 -18%、每座已建奇观 +5% 全产；【弊】税收资金 -15%。',
      en: '[+] -18% Wonder costs & +5% global per built Wonder; [-] -15% tax revenue.',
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
      zh: '【利】基因原液 +35%、突变消耗 -18%、每项突变 +2.5% 全产；【弊】士气 -6%、食物消耗 +10%。',
      en: '[+] +35% Mutagen, -18% Mutation cost, +2.5%/mutation; [-] -6% Morale, +10% Food upkeep.',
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
      zh: '【利】高炉炼钢、铝精炼与工厂产出 +35%；【弊】燃料消耗 +45%、士气 -8%。',
      en: '[+] +35% Steel, Aluminium & Factory output; [-] +45% fuel burn, -8% Morale.',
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
      zh: '【利】电网发电 +20%、矿业与工厂产速 +25%；【弊】士气 -12%、知识产速 -15%。',
      en: '[+] +20% Power generation & +25% mining/factories; [-] -12% Morale, -15% Science.',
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
