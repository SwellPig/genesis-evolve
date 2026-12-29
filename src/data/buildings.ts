import type {
  BuildingCategory,
  BuildingId,
  Lang,
  LocalizedText,
  RawResourceId,
  ResourceCost,
  SpeciesId,
  TechId,
} from '../engine/types'
import { SPECIES } from './species'

export interface BuildingDef {
  id: BuildingId
  category: BuildingCategory
  name: LocalizedText
  desc: LocalizedText
  baseCost: ResourceCost
  creep: number
  requiresTech?: TechId
  onlySpecies?: SpeciesId[]
  excludeSpecies?: SpeciesId[]
  powerDraw?: number // MW consumed when running
  powerGen?: number // MW generated when fueled
  powerPriority?: number // lower number = kept powered first during brownout
  popCap?: number
  soldierCap?: number
  morale?: number
  moraleCap?: number
  storage?: Partial<Record<RawResourceId, number>>
  unlocksResource?: RawResourceId
  maxCount?: number
}

export const BUILDING_CATEGORY_ORDER: BuildingCategory[] = [
  'housing',
  'food_storage',
  'extraction',
  'industry',
  'science',
  'civic',
  'power',
  'military_trade',
  'nuclear',
]

export const BUILDING_ORDER: BuildingId[] = [
  // Housing
  'basic_housing',
  'cottage',
  'apartment',
  // Food & Storage
  'farm',
  'smokehouse',
  'compost_heap',
  'grain_silo',
  'shed',
  'storage_yard',
  'warehouse',
  'bank',
  // Extraction
  'lumber_yard',
  'sawmill',
  'rock_quarry',
  'mine',
  'coal_mine',
  'cement_plant',
  'metal_refinery',
  'oil_derrick',
  'uranium_mine',
  // Industry
  'foundry',
  'smelter',
  'factory',
  // Science
  'library',
  'university',
  'wardenclyffe',
  'biolab',
  // Civic
  'amphitheatre',
  'casino',
  'temple',
  // Power
  'windmill',
  'coal_power',
  'oil_power',
  'fission_reactor',
  // Military & Trade
  'barracks',
  'hospital',
  'boot_camp',
  'trade_post',
  'wharf',
  // Nuclear / Endgame
  'missile_silo',
]

export const BUILDINGS: Record<BuildingId, BuildingDef> = {
  // === HOUSING ===
  basic_housing: {
    id: 'basic_housing',
    category: 'housing',
    name: { zh: '基础居所', en: 'Basic Housing' },
    desc: { zh: '人口上限 +2，并提供少量食物与木材存放空间。', en: '+2 Population cap and minor basic storage.' },
    baseCost: { lumber: 18, stone: 10 },
    creep: 1.18,
    popCap: 2,
    storage: { food: 25, lumber: 20, stone: 20 },
  },
  cottage: {
    id: 'cottage',
    category: 'housing',
    name: { zh: '民居', en: 'Cottage' },
    desc: { zh: '人口上限 +3，需要砖块与木材构筑更宽敞的社区。', en: '+3 Population cap with durable masonry construction.' },
    baseCost: { money: 140, lumber: 85, brick: 4 },
    creep: 1.17,
    requiresTech: 'housing',
    popCap: 3,
  },
  apartment: {
    id: 'apartment',
    category: 'housing',
    name: { zh: '现代公寓', en: 'Apartment' },
    desc: { zh: '人口上限 +6，消耗 1 MW 电力，大幅扩展都市人口容量。', en: '+6 Population cap (-1 MW power) for dense urban growth.' },
    baseCost: { money: 950, cement: 140, steel: 65, brick: 14 },
    creep: 1.18,
    requiresTech: 'urbanization',
    powerDraw: 1,
    powerPriority: 1,
    popCap: 6,
  },

  // === FOOD & STORAGE ===
  farm: {
    id: 'farm',
    category: 'food_storage',
    name: { zh: '农场', en: 'Farm' },
    desc: { zh: '提供 2 个农夫岗位，每座农场基础产粮 +0.8/s，食物上限 +40。', en: 'Adds 2 Farmer slots, +0.8/s base food, and +40 Food cap.' },
    baseCost: { lumber: 20, stone: 12 },
    creep: 1.16,
    excludeSpecies: ['feline', 'mycelian'],
    storage: { food: 40 },
  },
  smokehouse: {
    id: 'smokehouse',
    category: 'food_storage',
    name: { zh: '熏肉房', en: 'Smokehouse' },
    desc: { zh: '绒爪族专属：大幅降低肉食腐败率，食物上限 +120 并提升猎手产粮。', en: 'Cath exclusive: reduces food spoilage, +120 Food cap, boosts hunters.' },
    baseCost: { lumber: 24, stone: 18 },
    creep: 1.17,
    onlySpecies: ['feline'],
    storage: { food: 120 },
  },
  compost_heap: {
    id: 'compost_heap',
    category: 'food_storage',
    name: { zh: '堆肥池', en: 'Compost Heap' },
    desc: { zh: '菌裔专属：无需人工值守，每座被动稳定产出 +2.6 食物/s，食物上限 +90。', en: 'Mycelian exclusive: passively produces +2.6 Food/s with no workers; +90 Food cap.' },
    baseCost: { lumber: 18, stone: 22 },
    creep: 1.16,
    onlySpecies: ['mycelian'],
    storage: { food: 90 },
  },
  grain_silo: {
    id: 'grain_silo',
    category: 'food_storage',
    name: { zh: '粮仓', en: 'Grain Silo' },
    desc: { zh: '食物仓储上限 +360，抵御寒冬减产。', en: '+360 Food storage cap to weather winter shortages.' },
    baseCost: { lumber: 42, stone: 28 },
    creep: 1.17,
    requiresTech: 'storage',
    storage: { food: 360 },
  },
  shed: {
    id: 'shed',
    category: 'food_storage',
    name: { zh: '通用货棚', en: 'Shed' },
    desc: { zh: '大幅扩容木/石/铜/铁/水泥/煤/钢/铝/钛仓储上限。', en: 'Expands storage caps across all solid raw materials and metals.' },
    baseCost: { lumber: 55, stone: 45 },
    creep: 1.17,
    requiresTech: 'storage',
    storage: {
      lumber: 280,
      stone: 280,
      copper: 180,
      iron: 180,
      cement: 160,
      coal: 160,
      steel: 130,
      aluminium: 130,
      titanium: 95,
    },
  },
  storage_yard: {
    id: 'storage_yard',
    category: 'food_storage',
    name: { zh: '堆料场', en: 'Storage Yard' },
    desc: { zh: '每座提供 +4 个可自由分配的木质货箱，并使货箱容量 +10%。', en: 'Grants +4 free Crates and +10% Crate capacity each.' },
    baseCost: { money: 260, plywood: 6, stone: 110 },
    creep: 1.19,
    requiresTech: 'containerization',
  },
  warehouse: {
    id: 'warehouse',
    category: 'food_storage',
    name: { zh: '现代化仓库', en: 'Warehouse' },
    desc: { zh: '每座提供 +3 个高容量钢制集装箱，并使集装箱容量 +12%。', en: 'Grants +3 Steel Containers and +12% Container capacity each.' },
    baseCost: { money: 1400, steel: 110, cement: 140, wrought_iron: 12 },
    creep: 1.2,
    requiresTech: 'warehouses',
  },
  bank: {
    id: 'bank',
    category: 'food_storage',
    name: { zh: '银行', en: 'Bank' },
    desc: { zh: '资金上限 +2,400，解锁 1 名银行家岗位，强化税收效率。', en: '+2,400 Funds cap and unlocks 1 Banker slot.' },
    baseCost: { money: 220, stone: 120, brick: 5 },
    creep: 1.18,
    requiresTech: 'banking',
    storage: { money: 2400 },
  },

  // === EXTRACTION ===
  lumber_yard: {
    id: 'lumber_yard',
    category: 'extraction',
    name: { zh: '伐木场', en: 'Lumber Yard' },
    desc: { zh: '每座提升伐木工效率 +12%，并提供 +80 木材上限。', en: '+12% Lumberjack output and +80 Lumber cap.' },
    baseCost: { lumber: 24, stone: 14 },
    creep: 1.16,
    excludeSpecies: ['dryad'],
    storage: { lumber: 80 },
  },
  sawmill: {
    id: 'sawmill',
    category: 'extraction',
    name: { zh: '电动锯木厂', en: 'Sawmill' },
    desc: { zh: '消耗 1 MW 电力，大幅提升木材总产速 +20%。', en: '-1 MW power; boosts total Lumber production by +20%.' },
    baseCost: { money: 480, lumber: 190, iron: 95, plywood: 10 },
    creep: 1.19,
    requiresTech: 'sawmills',
    excludeSpecies: ['dryad'],
    powerDraw: 1,
    powerPriority: 4,
  },
  rock_quarry: {
    id: 'rock_quarry',
    category: 'extraction',
    name: { zh: '采石场', en: 'Rock Quarry' },
    desc: { zh: '每座提升采石工效率 +12%，并提供 +80 石材上限。', en: '+12% Quarry Worker output and +80 Stone cap.' },
    baseCost: { lumber: 22, stone: 20 },
    creep: 1.16,
    storage: { stone: 80 },
  },
  mine: {
    id: 'mine',
    category: 'extraction',
    name: { zh: '金属矿井', en: 'Mine' },
    desc: { zh: '解锁铜与铁开采，每座提供 2 个矿工岗位并增加铜/铁上限。', en: 'Unlocks Copper & Iron mining; +2 Miner slots and ore storage.' },
    baseCost: { lumber: 65, stone: 55 },
    creep: 1.17,
    requiresTech: 'mining',
    storage: { copper: 65, iron: 65 },
  },
  coal_mine: {
    id: 'coal_mine',
    category: 'extraction',
    name: { zh: '煤矿', en: 'Coal Mine' },
    desc: { zh: '解锁煤炭开采，每座提供 2 个煤矿工岗位，煤炭上限 +80。', en: 'Unlocks Coal; +2 Coal Miner slots and +80 Coal cap.' },
    baseCost: { money: 280, lumber: 120, iron: 65, plywood: 5 },
    creep: 1.18,
    requiresTech: 'coal_mining',
    storage: { coal: 80 },
    unlocksResource: 'coal',
  },
  cement_plant: {
    id: 'cement_plant',
    category: 'extraction',
    name: { zh: '水泥厂', en: 'Cement Plant' },
    desc: { zh: '提供 2 个水泥工岗位（消耗石材产出水泥），消耗 1 MW 电力时额外 +35% 效率。', en: '+2 Cement Worker slots (Stone → Cement); powered bonus at 1 MW.' },
    baseCost: { money: 320, stone: 150, iron: 75 },
    creep: 1.18,
    requiresTech: 'cement_tech',
    excludeSpecies: ['avian'],
    powerDraw: 1,
    powerPriority: 5,
    storage: { cement: 90 },
    unlocksResource: 'cement',
  },
  metal_refinery: {
    id: 'metal_refinery',
    category: 'extraction',
    name: { zh: '铝业精炼厂', en: 'Metal Refinery' },
    desc: { zh: '消耗 2 MW 电力，自动提炼 +1.35 铝/s（消耗石材），铝上限 +100。', en: '-2 MW power; refines +1.35 Aluminium/s from Stone; +100 Aluminium cap.' },
    baseCost: { money: 850, cement: 130, steel: 65, brick: 10 },
    creep: 1.19,
    requiresTech: 'metal_refining',
    powerDraw: 2,
    powerPriority: 3,
    storage: { aluminium: 100 },
    unlocksResource: 'aluminium',
  },
  oil_derrick: {
    id: 'oil_derrick',
    category: 'extraction',
    name: { zh: '抽油井', en: 'Oil Derrick' },
    desc: { zh: '消耗 1 MW 电力，每座开采 +0.85 石油/s，石油上限 +160。', en: '-1 MW power; extracts +0.85 Oil/s and +160 Oil cap.' },
    baseCost: { money: 1450, steel: 130, cement: 150, wrought_iron: 14 },
    creep: 1.2,
    requiresTech: 'oil_drilling',
    powerDraw: 1,
    powerPriority: 2,
    storage: { oil: 160 },
    unlocksResource: 'oil',
  },
  uranium_mine: {
    id: 'uranium_mine',
    category: 'extraction',
    name: { zh: '铀矿勘探站', en: 'Uranium Mine' },
    desc: { zh: '消耗 2 MW 电力，每座开采 +0.28 铀/s，铀上限 +45。', en: '-2 MW power; extracts +0.28 Uranium/s and +45 Uranium cap.' },
    baseCost: { money: 3400, steel: 280, titanium: 90, sheet_metal: 18 },
    creep: 1.22,
    requiresTech: 'uranium_mining',
    powerDraw: 2,
    powerPriority: 2,
    storage: { uranium: 45 },
    unlocksResource: 'uranium',
  },

  // === INDUSTRY ===
  foundry: {
    id: 'foundry',
    category: 'industry',
    name: { zh: '手工作坊', en: 'Foundry' },
    desc: { zh: '解锁 2 名工匠岗位，自动周期性打造胶合板、砖块、锻铁与金属板，并提升手工合成产出 +10%。', en: '+2 Artisan slots for automated crafting and +10% crafting yield.' },
    baseCost: { money: 120, lumber: 70, stone: 70, copper: 35 },
    creep: 1.19,
    requiresTech: 'foundry_tech',
  },
  smelter: {
    id: 'smelter',
    category: 'industry',
    name: { zh: '高炉冶炼厂', en: 'Smelter' },
    desc: { zh: '燃烧木材/煤炭/石油增产铁矿，并在研发炼钢后将铁与煤精炼为钢（副产少量钛）。', en: 'Burns fuel to boost Iron output and smelt Iron + Coal into Steel (with Titanium traces).' },
    baseCost: { money: 180, stone: 100, copper: 45, iron: 45 },
    creep: 1.18,
    requiresTech: 'metallurgy',
    storage: { iron: 60, steel: 60 },
  },
  factory: {
    id: 'factory',
    category: 'industry',
    name: { zh: '综合制造厂', en: 'Factory' },
    desc: { zh: '消耗 3 MW 电力，自动化产出 +0.9 钛/s 并使所有工匠合成效率 +18%。', en: '-3 MW power; produces +0.9 Titanium/s and boosts Artisan output +18%.' },
    baseCost: { money: 2400, steel: 180, aluminium: 140, cement: 220, sheet_metal: 12 },
    creep: 1.2,
    requiresTech: 'factories',
    powerDraw: 3,
    powerPriority: 3,
    storage: { titanium: 90 },
    unlocksResource: 'titanium',
  },

  // === SCIENCE ===
  library: {
    id: 'library',
    category: 'science',
    name: { zh: '藏书馆', en: 'Library' },
    desc: { zh: '知识上限 +180，提供 +0.35 知识/s，并强化教授与科学家效率 +5%。', en: '+180 Knowledge cap, +0.35 Knowledge/s, and +5% researcher output.' },
    baseCost: { lumber: 32, stone: 24 },
    creep: 1.17,
    storage: { knowledge: 180 },
  },
  university: {
    id: 'university',
    category: 'science',
    name: { zh: '大学', en: 'University' },
    desc: { zh: '知识上限 +820，提供 1 名教授与 1 名科学家岗位，知识产出 +8%。', en: '+820 Knowledge cap, +1 Professor & +1 Scientist slot, +8% Knowledge output.' },
    baseCost: { money: 360, brick: 10, wrought_iron: 5, stone: 120 },
    creep: 1.18,
    requiresTech: 'universities',
    storage: { knowledge: 820 },
  },
  wardenclyffe: {
    id: 'wardenclyffe',
    category: 'science',
    name: { zh: '沃登克里夫塔', en: 'Wardenclyffe' },
    desc: { zh: '消耗 2 MW 电力，知识上限 +3,200，产出 +5.2 知识/s，是跨入现代科技的关键瓶颈。', en: '-2 MW power; +3,200 Knowledge cap and +5.2 Knowledge/s.' },
    baseCost: { money: 2200, copper: 240, steel: 130, sheet_metal: 12 },
    creep: 1.18,
    requiresTech: 'wardenclyffe_tech',
    powerDraw: 2,
    powerPriority: 2,
    storage: { knowledge: 3200 },
  },
  biolab: {
    id: 'biolab',
    category: 'science',
    name: { zh: '基因生物实验室', en: 'Bio Lab' },
    desc: { zh: '消耗 3 MW 电力，知识上限 +7,500，产出 +11.5 知识/s，推动基因编辑与火箭突破。', en: '-3 MW power; +7,500 Knowledge cap and +11.5 Knowledge/s.' },
    baseCost: { money: 5400, titanium: 120, sheet_metal: 22, uranium: 10 },
    creep: 1.19,
    requiresTech: 'genetics',
    powerDraw: 3,
    powerPriority: 2,
    storage: { knowledge: 7500 },
  },

  // === CIVIC ===
  amphitheatre: {
    id: 'amphitheatre',
    category: 'civic',
    name: { zh: '露天剧场', en: 'Amphitheatre' },
    desc: { zh: '士气 +4%、士气上限 +4%，解锁 1 名艺人岗位。', en: '+4% Morale, +4% Morale cap, unlocks 1 Entertainer slot.' },
    baseCost: { money: 140, lumber: 80, stone: 90 },
    creep: 1.19,
    requiresTech: 'theatre',
    morale: 4,
    moraleCap: 4,
  },
  casino: {
    id: 'casino',
    category: 'civic',
    name: { zh: '娱乐城', en: 'Casino' },
    desc: { zh: '消耗 2 MW 电力，资金上限 +4,200，被动产出 +14 资金/s，士气 +6% / 上限 +6%。', en: '-2 MW power; +4,200 Funds cap, +14 Funds/s, +6% Morale & cap.' },
    baseCost: { money: 2200, cement: 220, steel: 90, brick: 18 },
    creep: 1.2,
    requiresTech: 'broadcasting',
    powerDraw: 2,
    powerPriority: 6,
    morale: 6,
    moraleCap: 6,
    storage: { money: 4200 },
  },
  temple: {
    id: 'temple',
    category: 'civic',
    name: { zh: '先祖神殿', en: 'Temple' },
    desc: { zh: '提供 1 名祭司岗位，每座使信仰全局增幅 +3%。', en: '+1 Priest slot and +3% Faith global bonus.' },
    baseCost: { money: 420, stone: 180, brick: 10, copper: 90 },
    creep: 1.2,
    requiresTech: 'theology',
  },

  // === POWER ===
  windmill: {
    id: 'windmill',
    category: 'power',
    name: { zh: '风力发电机', en: 'Windmill' },
    desc: { zh: '零燃料清洁供电 +2 MW（大风天气提升至 +3 MW）。', en: 'Clean fuel-free +2 MW power (+3 MW during Windy weather).' },
    baseCost: { money: 420, lumber: 140, iron: 90, plywood: 10 },
    creep: 1.18,
    requiresTech: 'electricity',
    powerGen: 2,
  },
  coal_power: {
    id: 'coal_power',
    category: 'power',
    name: { zh: '燃煤电厂', en: 'Coal Power Plant' },
    desc: { zh: '消耗 0.45 煤/s，稳定提供 +6 MW 电力。', en: 'Burns 0.45 Coal/s to generate +6 MW power.' },
    baseCost: { money: 680, cement: 140, steel: 65, brick: 12 },
    creep: 1.19,
    requiresTech: 'electricity',
    powerGen: 6,
  },
  oil_power: {
    id: 'oil_power',
    category: 'power',
    name: { zh: '燃油电厂', en: 'Oil Power Plant' },
    desc: { zh: '消耗 0.35 石油/s，稳定提供 +9 MW 电力。', en: 'Burns 0.35 Oil/s to generate +9 MW power.' },
    baseCost: { money: 1650, steel: 150, cement: 180, wrought_iron: 16 },
    creep: 1.2,
    requiresTech: 'oil_drilling',
    powerGen: 9,
  },
  fission_reactor: {
    id: 'fission_reactor',
    category: 'power',
    name: { zh: '核裂变反应堆', en: 'Fission Reactor' },
    desc: { zh: '消耗 0.12 铀/s，提供巨量 +18 MW 电力，彻底释放现代工业潜能。', en: 'Consumes 0.12 Uranium/s to generate +18 MW power.' },
    baseCost: { money: 4200, steel: 300, titanium: 110, cement: 320, sheet_metal: 20 },
    creep: 1.21,
    requiresTech: 'nuclear_fission',
    powerGen: 18,
  },

  // === MILITARY & TRADE ===
  barracks: {
    id: 'barracks',
    category: 'military_trade',
    name: { zh: '兵营', en: 'Barracks' },
    desc: { zh: '士兵上限 +3，解锁军事突袭与邻邦征伐。', en: '+3 Soldier capacity for raids and military campaigns.' },
    baseCost: { money: 160, lumber: 95, stone: 85, iron: 30 },
    creep: 1.19,
    requiresTech: 'diplomacy',
    soldierCap: 3,
  },
  hospital: {
    id: 'hospital',
    category: 'military_trade',
    name: { zh: '战地医院', en: 'Hospital' },
    desc: { zh: '伤兵康复速度 +25%，并使人口自然增长 +10%。', en: '+25% wounded soldier recovery and +10% population growth.' },
    baseCost: { money: 950, cement: 130, brick: 14, wrought_iron: 10 },
    creep: 1.2,
    requiresTech: 'medicine',
  },
  boot_camp: {
    id: 'boot_camp',
    category: 'military_trade',
    name: { zh: '新兵训练营', en: 'Boot Camp' },
    desc: { zh: '士兵训练速度 +30%，军队作战评分 +8%。', en: '+30% soldier training speed and +8% army combat rating.' },
    baseCost: { money: 1100, steel: 85, cement: 110, wrought_iron: 12 },
    creep: 1.2,
    requiresTech: 'military_drills',
  },
  trade_post: {
    id: 'trade_post',
    category: 'military_trade',
    name: { zh: '贸易站', en: 'Trade Post' },
    desc: { zh: '每座提供 +2 条自动贸易路线，资金上限 +800。', en: '+2 Trade Routes and +800 Funds cap.' },
    baseCost: { money: 180, lumber: 90, stone: 75 },
    creep: 1.19,
    requiresTech: 'trade_routes',
    storage: { money: 800 },
  },
  wharf: {
    id: 'wharf',
    category: 'military_trade',
    name: { zh: '深水码头', en: 'Wharf' },
    desc: { zh: '每座提供 +3 条自动贸易路线，资金上限 +3,500，全贸易量 +10%。', en: '+3 Trade Routes, +3,500 Funds cap, and +10% trade volume.' },
    baseCost: { money: 1250, plywood: 16, steel: 110, cement: 140 },
    creep: 1.2,
    requiresTech: 'industrialization',
    storage: { money: 3500 },
  },

  // === NUCLEAR / MAD ENDGAME ===
  missile_silo: {
    id: 'missile_silo',
    category: 'nuclear',
    name: { zh: '战略核导弹发射井', en: 'Missile Silo' },
    desc: {
      zh: '终局战略设施（建造 1 座即可部署威慑）：建成后可启动“相互保证毁灭 (MAD)”触发一层声望转生，收获质粒。',
      en: 'Endgame deterrence complex: once built, enables the Mutual Assured Destruction (MAD) prestige reset for Plasmids.',
    },
    baseCost: {
      money: 16000,
      steel: 650,
      titanium: 260,
      cement: 480,
      uranium: 60,
      sheet_metal: 36,
    },
    creep: 1.35,
    requiresTech: 'mad_protocol',
    powerDraw: 4,
    powerPriority: 1,
    maxCount: 1,
  },
}

export function getBuildingName(
  id: BuildingId,
  species: SpeciesId | null,
  lang: Lang
): string {
  if (id === 'basic_housing' && species) {
    return SPECIES[species].housingName[lang]
  }
  if (id === 'rock_quarry' && species === 'dryad') {
    return lang === 'zh' ? '树汁采坊' : 'Sap Collector'
  }
  if (id === 'lumber_yard' && species === 'salamander') {
    return lang === 'zh' ? '岩纤矿场' : 'Chrysotile Pit'
  }
  return BUILDINGS[id].name[lang]
}

export function isBuildingAvailableForSpecies(
  id: BuildingId,
  species: SpeciesId | null
): boolean {
  const def = BUILDINGS[id]
  if (def.onlySpecies && (!species || !def.onlySpecies.includes(species))) {
    return false
  }
  if (def.excludeSpecies && species && def.excludeSpecies.includes(species)) {
    return false
  }
  return true
}

/**
 * Remaps base costs cleanly for species with unique resource chains
 * (e.g., Dryad has no Lumber/Plywood; Avian has no Cement; Salamander discounts Lumber).
 */
export function remapCostForSpecies(
  rawCost: ResourceCost,
  species: SpeciesId | null
): ResourceCost {
  const out: ResourceCost = {}
  const add = (k: keyof ResourceCost, v: number) => {
    out[k] = (out[k] ?? 0) + v
  }

  for (const [key, val] of Object.entries(rawCost) as [keyof ResourceCost, number][]) {
    if (!val || val <= 0) continue

    if (species === 'dryad') {
      if (key === 'lumber') {
        add('stone', Math.round(val * 0.9))
        continue
      }
      if (key === 'plywood') {
        add('brick', Math.max(1, Math.round(val * 0.75)))
        continue
      }
    }

    if (species === 'avian') {
      if (key === 'cement') {
        add('stone', Math.round(val * 1.15))
        continue
      }
      if (key === 'stone' || key === 'brick') {
        add(key, Math.max(1, Math.round(val * 0.85)))
        continue
      }
    }

    if (species === 'salamander' && key === 'lumber') {
      add('lumber', Math.max(1, Math.round(val * 0.75)))
      continue
    }

    add(key, val)
  }

  return out
}
