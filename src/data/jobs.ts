import type { JobId, Lang, LocalizedText, SpeciesId } from '../engine/types'

export interface JobDef {
  id: JobId
  name: LocalizedText
  desc: LocalizedText
  assignable: boolean
  canBeDefault?: boolean
  excludeSpecies?: SpeciesId[]
}

export const JOB_ORDER: JobId[] = [
  'unemployed',
  'farmer',
  'lumberjack',
  'quarry_worker',
  'miner',
  'coal_miner',
  'cement_worker',
  'artisan',
  'banker',
  'entertainer',
  'professor',
  'scientist',
  'priest',
]

export const JOBS: Record<JobId, JobDef> = {
  unemployed: {
    id: 'unemployed',
    name: { zh: '闲置公民', en: 'Unemployed' },
    desc: {
      zh: '尚未分配岗位的居民；绒爪族的闲置公民会自动成为猎手持续产粮。',
      en: 'Unassigned citizens. For Cath, idle citizens automatically hunt for food.',
    },
    assignable: false,
  },
  farmer: {
    id: 'farmer',
    name: { zh: '农夫', en: 'Farmer' },
    desc: { zh: '耕作产粮（基础 +1.25 食物/s，冬季骤降 -60%！需提前囤粮过冬）。', en: 'Tills farmland (+1.25 Food/s base; drops -60% in Winter!).' },
    assignable: true,
    canBeDefault: true,
    excludeSpecies: ['feline', 'mycelian'],
  },
  lumberjack: {
    id: 'lumberjack',
    name: { zh: '伐木工', en: 'Lumberjack' },
    desc: { zh: '砍伐林木供应城建、工匠压板与高炉燃料（基础 +0.55 木材/s）。', en: 'Harvests timber for buildings, artisans, and fuel (+0.55 Lumber/s base).' },
    assignable: true,
    canBeDefault: true,
    excludeSpecies: ['dryad'],
  },
  quarry_worker: {
    id: 'quarry_worker',
    name: { zh: '采石工', en: 'Quarry Worker' },
    desc: { zh: '开采坚石供应城建、水泥烧制与砖块（基础 +0.48 石材/s）。', en: 'Quarries stone for construction, cement, and bricks (+0.48 Stone/s base).' },
    assignable: true,
    canBeDefault: true,
  },
  miner: {
    id: 'miner',
    name: { zh: '矿工', en: 'Miner' },
    desc: { zh: '深入矿井同时开采铜（+0.22/s）与铁（+0.26/s）。', en: 'Extracts Copper (+0.22/s) and Iron (+0.26/s) simultaneously.' },
    assignable: true,
    canBeDefault: true,
  },
  coal_miner: {
    id: 'coal_miner',
    name: { zh: '煤矿工', en: 'Coal Miner' },
    desc: { zh: '开采煤炭供给高炉炼钢与燃煤电厂（基础 +0.28 煤炭/s）。', en: 'Mines Coal for steel smelters and power plants (+0.28 Coal/s base).' },
    assignable: true,
    canBeDefault: true,
  },
  cement_worker: {
    id: 'cement_worker',
    name: { zh: '水泥工', en: 'Cement Worker' },
    desc: { zh: '消耗石材（-0.85/s）烧制工业水泥（+0.36/s）。', en: 'Consumes Stone (-0.85/s) to produce Cement (+0.36/s).' },
    assignable: true,
    excludeSpecies: ['avian'],
  },
  artisan: {
    id: 'artisan',
    name: { zh: '工匠', en: 'Artisan' },
    desc: {
      zh: '真实消耗木材/石材/铁/铝，按配比自动打造精炼材料（产出受手工作坊工艺转化率加成；原料低于 5% 仓容时自动暂停以防断供）。',
      en: 'Consumes real raw inputs (Lumber/Stone/Iron/Alum) per weights (boosted by Foundry craft ratio; pauses below 5% raw stock).',
    },
    assignable: true,
  },
  banker: {
    id: 'banker',
    name: { zh: '银行家', en: 'Banker' },
    desc: { zh: '经营金融体系，使税收收入 +8% 并直接提供 +0.50 资金/s。', en: 'Boosts global tax revenue +8% and generates +0.50 Funds/s.' },
    assignable: true,
  },
  entertainer: {
    id: 'entertainer',
    name: { zh: '艺人', en: 'Entertainer' },
    desc: { zh: '在剧场演出鼓舞人心，每位直接提升士气 +3%，对抗人口拥挤惩罚！', en: 'Performs in theatres for +3% Morale each to offset crowding!' },
    assignable: true,
  },
  professor: {
    id: 'professor',
    name: { zh: '教授', en: 'Professor' },
    desc: { zh: '在藏书馆与大学钻研，产出 +0.58 知识/s（受藏书馆与大学加成）。', en: 'Researches at academies (+0.58 Knowledge/s base).' },
    assignable: true,
  },
  scientist: {
    id: 'scientist',
    name: { zh: '科学家', en: 'Scientist' },
    desc: { zh: '从事前沿课题攻关，产出 +1.45 知识/s（受大学与沃登克里夫塔显著加成）。', en: 'Conducts frontier science (+1.45 Knowledge/s base).' },
    assignable: true,
  },
  priest: {
    id: 'priest',
    name: { zh: '祭司', en: 'Priest' },
    desc: { zh: '在神殿主持仪式，每位提升全局信仰产速 +2%。', en: 'Leads rituals at Temples for +2% global Faith multiplier each.' },
    assignable: true,
  },
}

export function getJobName(jobId: JobId, species: SpeciesId | null, lang: Lang): string {
  if (jobId === 'unemployed' && species === 'feline') {
    return lang === 'zh' ? '猎手（闲置）' : 'Hunter (Idle)'
  }
  if (jobId === 'quarry_worker' && species === 'dryad') {
    return lang === 'zh' ? '采汁工' : 'Sap Tapper'
  }
  if (jobId === 'lumberjack' && species === 'salamander') {
    return lang === 'zh' ? '岩纤矿工' : 'Chrysotile Miner'
  }
  return JOBS[jobId].name[lang]
}

export function isJobAvailableForSpecies(jobId: JobId, species: SpeciesId | null): boolean {
  const def = JOBS[jobId]
  if (def.excludeSpecies && species && def.excludeSpecies.includes(species)) {
    return false
  }
  return true
}
