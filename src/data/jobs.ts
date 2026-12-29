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
    desc: { zh: '在农田中耕作生产基础粮食（每位基础 +1.85 食物/s）。', en: 'Tills farmland for food (+1.85 Food/s base each).' },
    assignable: true,
    canBeDefault: true,
    excludeSpecies: ['feline', 'mycelian'],
  },
  lumberjack: {
    id: 'lumberjack',
    name: { zh: '伐木工', en: 'Lumberjack' },
    desc: { zh: '砍伐林木供应建材与冶炼燃料（每位基础 +1.35 木材/s）。', en: 'Harvests timber for construction and fuel (+1.35 Lumber/s base).' },
    assignable: true,
    canBeDefault: true,
    excludeSpecies: ['dryad'],
  },
  quarry_worker: {
    id: 'quarry_worker',
    name: { zh: '采石工', en: 'Quarry Worker' },
    desc: { zh: '开采坚石用于城建与水泥烧制（每位基础 +1.25 石材/s）。', en: 'Quarries rock for masonry and cement (+1.25 Stone/s base).' },
    assignable: true,
    canBeDefault: true,
  },
  miner: {
    id: 'miner',
    name: { zh: '矿工', en: 'Miner' },
    desc: { zh: '深入矿井同时开采铜（+0.65/s）与铁（+0.70/s）。', en: 'Extracts Copper (+0.65/s) and Iron (+0.70/s) simultaneously.' },
    assignable: true,
    canBeDefault: true,
  },
  coal_miner: {
    id: 'coal_miner',
    name: { zh: '煤矿工', en: 'Coal Miner' },
    desc: { zh: '开采工业煤炭供给高炉与燃煤电厂（每位基础 +0.75 煤炭/s）。', en: 'Mines Coal for smelters and power plants (+0.75 Coal/s base).' },
    assignable: true,
    canBeDefault: true,
  },
  cement_worker: {
    id: 'cement_worker',
    name: { zh: '水泥工', en: 'Cement Worker' },
    desc: { zh: '消耗石材（-1.1/s）烧制工业水泥（+0.78/s）。', en: 'Converts Stone (-1.1/s) into industrial Cement (+0.78/s).' },
    assignable: true,
    excludeSpecies: ['avian'],
  },
  artisan: {
    id: 'artisan',
    name: { zh: '工匠', en: 'Artisan' },
    desc: { zh: '在手工作坊按配比自动打造胶合板、砖块、锻铁与金属板（不消耗额外原料上限，直接凭技艺转化）。', en: 'Passively crafts Plywood, Brick, Wrought Iron, and Sheet Metal per allocation.' },
    assignable: true,
  },
  banker: {
    id: 'banker',
    name: { zh: '银行家', en: 'Banker' },
    desc: { zh: '经营金融体系，使全局税收收入 +10% 并直接提供 +1.4 资金/s。', en: 'Boosts global tax revenue +10% and generates +1.4 Funds/s.' },
    assignable: true,
  },
  entertainer: {
    id: 'entertainer',
    name: { zh: '艺人', en: 'Entertainer' },
    desc: { zh: '在剧场演出鼓舞人心，每位直接提升士气 +3.5%！', en: 'Performs in theatres to boost Morale by +3.5% each.' },
    assignable: true,
  },
  professor: {
    id: 'professor',
    name: { zh: '教授', en: 'Professor' },
    desc: { zh: '在大学授业钻研，产出 +1.45 知识/s。', en: 'Teaches and researches at Universities (+1.45 Knowledge/s base).' },
    assignable: true,
  },
  scientist: {
    id: 'scientist',
    name: { zh: '科学家', en: 'Scientist' },
    desc: { zh: '从事前沿课题攻关，产出 +3.2 知识/s（受大学与沃登克里夫塔巨幅加成）。', en: 'Conducts frontier research (+3.2 Knowledge/s base, scaled by science hubs).' },
    assignable: true,
  },
  priest: {
    id: 'priest',
    name: { zh: '祭司', en: 'Priest' },
    desc: { zh: '在神殿主持仪式，每位提升全局信仰产速 +2.5%。', en: 'Leads rituals at Temples for +2.5% global Faith multiplier each.' },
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
