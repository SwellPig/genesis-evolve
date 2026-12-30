import type {
  CraftResourceId,
  Lang,
  LocalizedText,
  PrimordialResourceId,
  RawResourceId,
  ResourceId,
  SpeciesId,
} from '../engine/types'

export interface ResourceDef {
  id: ResourceId
  group: 'primordial' | 'raw' | 'craft'
  name: LocalizedText
  desc: LocalizedText
  baseCap: number
  basePrice?: number
  tradeable?: boolean
  crateBonus?: number
  containerBonus?: number
  craftRecipe?: Partial<Record<RawResourceId, number>>
  colorToken: string
}

export const PRIMORDIAL_RESOURCE_IDS: PrimordialResourceId[] = ['rna', 'dna']

export const RAW_RESOURCE_IDS: RawResourceId[] = [
  'money',
  'food',
  'lumber',
  'stone',
  'copper',
  'iron',
  'cement',
  'coal',
  'steel',
  'titanium',
  'aluminium',
  'oil',
  'uranium',
  'knowledge',
  'mutagen',
]

export const CRAFT_RESOURCE_IDS: CraftResourceId[] = [
  'plywood',
  'brick',
  'wrought_iron',
  'sheet_metal',
]

export const ALL_RESOURCE_IDS: ResourceId[] = [
  ...PRIMORDIAL_RESOURCE_IDS,
  ...RAW_RESOURCE_IDS,
  ...CRAFT_RESOURCE_IDS,
]

export const RESOURCES: Record<ResourceId, ResourceDef> = {
  rna: {
    id: 'rna',
    group: 'primordial',
    name: { zh: 'RNA 链', en: 'RNA' },
    desc: {
      zh: '原始海洋中最早具备复制潜力的遗传分子。',
      en: 'Early self-replicating nucleic acid drifting in the primordial soup.',
    },
    baseCap: 100,
    colorToken: 'var(--res-bio)',
  },
  dna: {
    id: 'dna',
    group: 'primordial',
    name: { zh: 'DNA 双螺旋', en: 'DNA' },
    desc: {
      zh: '更稳定的遗传蓝图，驱动复杂细胞结构与人/兽生命分支演化。',
      en: 'Stable double-helix blueprint driving cellular complexity and evolution.',
    },
    baseCap: 50,
    colorToken: 'var(--res-science)',
  },
  money: {
    id: 'money',
    group: 'raw',
    name: { zh: '资金', en: 'Funds' },
    desc: {
      zh: '由税收、商港贸易与金融体系流通的通用货币。',
      en: 'General currency generated through taxation, trade, and finance.',
    },
    baseCap: 1000,
    tradeable: false,
    colorToken: 'var(--res-gold)',
  },
  food: {
    id: 'food',
    group: 'raw',
    name: { zh: '食物', en: 'Food' },
    desc: {
      zh: '维持公民生存与繁衍的基础口粮。食物耗尽将导致饥荒与士气暴跌。',
      en: 'Essential sustenance for citizens. Running out triggers famine and morale collapse.',
    },
    baseCap: 250,
    basePrice: 1.5,
    tradeable: true,
    crateBonus: 180,
    containerBonus: 650,
    colorToken: 'var(--res-bio)',
  },
  lumber: {
    id: 'lumber',
    group: 'raw',
    name: { zh: '木材', en: 'Lumber' },
    desc: {
      zh: '早期城建、造船与燃木冶炼的基础建材。',
      en: 'Timber used for early construction, plywood, and smelter fuel.',
    },
    baseCap: 220,
    basePrice: 1.8,
    tradeable: true,
    crateBonus: 180,
    containerBonus: 650,
    colorToken: 'var(--res-wood)',
  },
  stone: {
    id: 'stone',
    group: 'raw',
    name: { zh: '石材', en: 'Stone' },
    desc: {
      zh: '开采自岩层的坚固建材，也是奇观、水泥与砖石的原料。',
      en: 'Quarried rock used for wonders, masonry, cement, and heavy structures.',
    },
    baseCap: 220,
    basePrice: 2.0,
    tradeable: true,
    crateBonus: 180,
    containerBonus: 650,
    colorToken: 'var(--res-stone)',
  },
  copper: {
    id: 'copper',
    group: 'raw',
    name: { zh: '铜', en: 'Copper' },
    desc: {
      zh: '青铜工艺、电缆与早期精密设备的关键导电金属。',
      en: 'Conductive metal essential for wiring, metallurgy, and electronics.',
    },
    baseCap: 140,
    basePrice: 4.5,
    tradeable: true,
    crateBonus: 120,
    containerBonus: 450,
    colorToken: 'var(--res-copper)',
  },
  iron: {
    id: 'iron',
    group: 'raw',
    name: { zh: '铁', en: 'Iron' },
    desc: {
      zh: '工业文明的骨架金属，可锻造为锻铁或投入冶炼厂炼钢。',
      en: 'Backbone metal of industry, forged into wrought iron or smelted into steel.',
    },
    baseCap: 140,
    basePrice: 5.5,
    tradeable: true,
    crateBonus: 120,
    containerBonus: 450,
    colorToken: 'var(--res-metal)',
  },
  cement: {
    id: 'cement',
    group: 'raw',
    name: { zh: '水泥', en: 'Cement' },
    desc: {
      zh: '现代建筑与工业基座的核心胶凝材料，由石材烧制而成。',
      en: 'Industrial binding material processed from stone for large structures.',
    },
    baseCap: 120,
    basePrice: 6.5,
    tradeable: true,
    crateBonus: 110,
    containerBonus: 420,
    colorToken: 'var(--res-stone)',
  },
  coal: {
    id: 'coal',
    group: 'raw',
    name: { zh: '煤炭', en: 'Coal' },
    desc: {
      zh: '高热值化石燃料，用于高炉炼钢与燃煤发电。',
      en: 'Dense fossil fuel powering steel smelters and coal power plants.',
    },
    baseCap: 120,
    basePrice: 6.0,
    tradeable: true,
    crateBonus: 110,
    containerBonus: 420,
    colorToken: 'var(--res-dark)',
  },
  steel: {
    id: 'steel',
    group: 'raw',
    name: { zh: '钢', en: 'Steel' },
    desc: {
      zh: '在冶炼厂中由铁与煤精炼而成的高强度合金，也是制造集装箱的核心材料。',
      en: 'High-strength alloy smelted from iron and coal; vital for containers and industry.',
    },
    baseCap: 90,
    basePrice: 16.0,
    tradeable: true,
    crateBonus: 90,
    containerBonus: 340,
    colorToken: 'var(--res-steel)',
  },
  aluminium: {
    id: 'aluminium',
    group: 'raw',
    name: { zh: '铝', en: 'Aluminium' },
    desc: {
      zh: '由精炼厂提炼的轻质金属，可用于压制金属板与精密工程。',
      en: 'Lightweight refined metal used for sheet metal and advanced engineering.',
    },
    baseCap: 90,
    basePrice: 18.0,
    tradeable: true,
    crateBonus: 90,
    containerBonus: 340,
    colorToken: 'var(--res-steel)',
  },
  titanium: {
    id: 'titanium',
    group: 'raw',
    name: { zh: '钛', en: 'Titanium' },
    desc: {
      zh: '耐高温高强度特种金属，早期作为炼钢副产物少量产出，后期由工厂规模提炼。',
      en: 'High-grade metal obtained as steel byproduct and later factory-refined.',
    },
    baseCap: 70,
    basePrice: 36.0,
    tradeable: true,
    crateBonus: 70,
    containerBonus: 260,
    colorToken: 'var(--res-science)',
  },
  oil: {
    id: 'oil',
    group: 'raw',
    name: { zh: '石油', en: 'Oil' },
    desc: {
      zh: '现代化工、燃油发电与火箭推进剂的液体能源。',
      en: 'Liquid hydrocarbon fueling oil power plants, factories, and rockets.',
    },
    baseCap: 100,
    basePrice: 20.0,
    tradeable: true,
    crateBonus: 0,
    containerBonus: 180,
    colorToken: 'var(--res-dark)',
  },
  uranium: {
    id: 'uranium',
    group: 'raw',
    name: { zh: '铀', en: 'Uranium' },
    desc: {
      zh: '放射性重金属，驱动核裂变反应堆与最终核威慑计划。',
      en: 'Fissile heavy metal powering nuclear reactors and strategic deterrence.',
    },
    baseCap: 40,
    basePrice: 85.0,
    tradeable: true,
    crateBonus: 0,
    containerBonus: 60,
    colorToken: 'var(--res-nuclear)',
  },
  knowledge: {
    id: 'knowledge',
    group: 'raw',
    name: { zh: '知识', en: 'Knowledge' },
    desc: {
      zh: '文明集体智慧的结晶，用于解锁时代科技、奇观与基因奥秘。',
      en: 'Accumulated scientific insight required to unlock technologies and genetics.',
    },
    baseCap: 120,
    tradeable: false,
    colorToken: 'var(--res-science)',
  },
  mutagen: {
    id: 'mutagen',
    group: 'raw',
    name: { zh: '基因原液', en: 'Mutagen' },
    desc: {
      zh: '从领土基因泉眼、巨兽巢穴清剿与远古遗迹中获取的活体进化精华（无上限），用于局内【血脉演化工坊】实时解锁新突变与跨物种嫁接！',
      en: 'Uncapped evolutionary essence harvested from Gene Springs, Beast Lairs, and Ruins—spent in the live Mutation Lab!',
    },
    baseCap: Infinity,
    tradeable: false,
    colorToken: 'var(--res-mutagen)',
  },
  plywood: {
    id: 'plywood',
    group: 'craft',
    name: { zh: '胶合板', en: 'Plywood' },
    desc: {
      zh: '经工匠压制的复合板材，无仓储上限。',
      en: 'Laminated timber crafted by artisans. No storage cap.',
    },
    baseCap: Infinity,
    craftRecipe: { lumber: 40 },
    colorToken: 'var(--res-wood)',
  },
  brick: {
    id: 'brick',
    group: 'craft',
    name: { zh: '砖块', en: 'Brick' },
    desc: {
      zh: '窑烧成型的规整砖石，用于奇观与高阶建筑，无仓储上限。',
      en: 'Kiln-fired masonry blocks used in wonders and durable construction. No storage cap.',
    },
    baseCap: Infinity,
    craftRecipe: { cement: 25, stone: 30 },
    colorToken: 'var(--res-copper)',
  },
  wrought_iron: {
    id: 'wrought_iron',
    group: 'craft',
    name: { zh: '锻铁', en: 'Wrought Iron' },
    desc: {
      zh: '反复锤炼的韧性铁构件，用于精密设施与重型建筑，无仓储上限。',
      en: 'Malleable hand-forged iron components for advanced facilities. No storage cap.',
    },
    baseCap: Infinity,
    craftRecipe: { iron: 45 },
    colorToken: 'var(--res-metal)',
  },
  sheet_metal: {
    id: 'sheet_metal',
    group: 'craft',
    name: { zh: '金属板', en: 'Sheet Metal' },
    desc: {
      zh: '由铝材轧制的工业板材，沃登克里夫塔与尖端工程的关键瓶颈，无仓储上限。',
      en: 'Rolled aluminium sheeting crucial for Wardenclyffes and modern engineering.',
    },
    baseCap: Infinity,
    craftRecipe: { aluminium: 40 },
    colorToken: 'var(--res-steel)',
  },
}

export function isResourceDisabledForSpecies(
  resId: ResourceId,
  species: SpeciesId | null
): boolean {
  if (species === 'dryad' && (resId === 'lumber' || resId === 'plywood')) {
    return true
  }
  if (species === 'avian' && resId === 'cement') {
    return true
  }
  return false
}

export function getResourceName(
  resId: ResourceId,
  species: SpeciesId | null,
  lang: Lang
): string {
  if (species === 'dryad' && resId === 'stone') {
    return lang === 'zh' ? '琥珀' : 'Amber'
  }
  if (species === 'avian' && resId === 'stone') {
    return lang === 'zh' ? '黏土石' : 'Clay'
  }
  if (species === 'salamander' && resId === 'lumber') {
    return lang === 'zh' ? '岩纤' : 'Chrysotile'
  }
  return RESOURCES[resId].name[lang]
}

export function getCraftRecipeForSpecies(
  craftId: CraftResourceId,
  species: SpeciesId | null
): Partial<Record<RawResourceId, number>> {
  if (craftId === 'brick' && species === 'avian') {
    return { stone: 42 }
  }
  if (craftId === 'brick' && species === 'dryad') {
    return { cement: 22, stone: 28 }
  }
  return RESOURCES[craftId].craftRecipe ?? {}
}
